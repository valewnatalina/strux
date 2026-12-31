#!/usr/bin/env python3
"""Verify STRUX static distribution offline. Never executes game scripts."""
import argparse
import gzip
import hashlib
import io
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

MAX_PARTS = 32
MAX_COMPRESSED = 256 * 1024 * 1024
MAX_DECOMPRESSED = 256 * 1024 * 1024
JS_TYPES = {"", "text/javascript", "application/javascript", "module"}


class VerificationError(Exception):
    pass


class ScriptParser(HTMLParser):
    """Only executable inline scripts; ignore JSON, external and other script types."""

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.active = False
        self.current = []
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            attrs = dict(attrs)
            script_type = (attrs.get("type") or "").strip().lower()
            self.active = "src" not in attrs and script_type in JS_TYPES
            self.module = script_type == "module"
            self.current = []

    def handle_data(self, text):
        if self.active:
            self.current.append(text)

    def handle_endtag(self, tag):
        if tag == "script" and self.active:
            self.scripts.append(("".join(self.current), self.module))
            self.active = False
            self.current = []


def find_unique(pattern, source, name):
    values = re.findall(pattern, source)
    if len(values) != 1:
        raise VerificationError(f"{name}: esperado exatamente um registro")
    return values[0]


def manifest(portal):
    raw = find_unique(r"(?m)^const GAME_PARTS=(\[.*?\]);\s*$", portal, "GAME_PARTS")
    try:
        parts = json.loads(raw)
    except ValueError as exc:
        raise VerificationError("Manifesto GAME_PARTS não é JSON válido") from exc
    if not isinstance(parts, list) or not 0 < len(parts) <= MAX_PARTS:
        raise VerificationError("Quantidade de partes inválida")
    seen = set()
    for part in parts:
        if not isinstance(part, dict):
            raise VerificationError("Entrada do manifesto inválida")
        filename, size, sha = part.get("file"), part.get("size"), part.get("sha")
        if not isinstance(filename, str) or not re.fullmatch(r"jogo-[a-z0-9-]+\.bin", filename):
            raise VerificationError("Nome de arquivo do manifesto inválido")
        if filename in seen:
            raise VerificationError("Parte duplicada no manifesto")
        seen.add(filename)
        if type(size) is not int or size <= 0 or size > MAX_COMPRESSED:
            raise VerificationError("Tamanho declarado inválido")
        if not isinstance(sha, str) or not re.fullmatch(r"[0-9a-f]{64}", sha):
            raise VerificationError("SHA-256 declarado inválido")
    if sum(p["size"] for p in parts) > MAX_COMPRESSED:
        raise VerificationError("Pacote ultrapassa limite de auditoria")
    full_sha = find_unique(r"shaHex\(bytes\)!=='([0-9a-f]{64})'", portal, "SHA do pacote")
    return parts, full_sha


def package(root, parts, full_sha):
    chunks = []
    for part in parts:
        path = root / part["file"]
        if not path.is_file() or path.is_symlink():
            raise VerificationError(f"Parte ausente ou link inesperado: {part['file']}")
        if path.stat().st_size != part["size"]:
            raise VerificationError(f"Tamanho divergente: {part['file']}")
        data = path.read_bytes()
        if hashlib.sha256(data).hexdigest() != part["sha"]:
            raise VerificationError(f"SHA-256 divergente: {part['file']}")
        chunks.append(data)
    blob = b"".join(chunks)
    if hashlib.sha256(blob).hexdigest() != full_sha:
        raise VerificationError("SHA-256 do pacote concatenado divergente")
    try:
        with gzip.GzipFile(fileobj=io.BytesIO(blob)) as handle:
            html_bytes = handle.read(MAX_DECOMPRESSED + 1)
    except (OSError, EOFError) as exc:
        raise VerificationError("Pacote gzip inválido") from exc
    if len(html_bytes) > MAX_DECOMPRESSED:
        raise VerificationError("Pacote descompactado ultrapassa limite de auditoria")
    try:
        html = html_bytes.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise VerificationError("HTML descompactado não é UTF-8") from exc
    if not html.startswith("<!doctype html>") or "strux-online-bridge" not in html:
        raise VerificationError("Contrato mínimo do HTML do jogo ausente")
    return html, len(blob), len(html_bytes)


def syntax(source, label):
    parser = ScriptParser()
    parser.feed(source)
    parser.close()
    if parser.active:
        raise VerificationError(f"{label}: script inline sem fechamento")
    if not parser.scripts:
        raise VerificationError(f"{label}: nenhum script executável inline encontrado")
    for index, (script, module) in enumerate(parser.scripts, start=1):
        args = ["node", "--check"]
        if module:
            args.append("--input-type=module")
        args.append("-")
        # Do not print source or Node stderr: public CI must not leak game
        # answers or configuration. Index is sufficient to locate the script.
        try:
            result = subprocess.run(args, input=script, text=True, capture_output=True, timeout=45)
        except (OSError, subprocess.TimeoutExpired) as exc:
            raise VerificationError(f"{label}: verificação de sintaxe indisponível") from exc
        if result.returncode:
            raise VerificationError(f"{label}: sintaxe inválida no script executável inline #{index}")
    return len(parser.scripts)


def verify(root):
    portal = (root / "index.html").read_text(encoding="utf-8")
    parts, full_sha = manifest(portal)
    inner, compressed, decompressed = package(root, parts, full_sha)
    portal_count = syntax(portal, "portal")
    inner_count = syntax(inner, "jogo")
    return {"parts": len(parts), "compressed_bytes": compressed,
            "decompressed_bytes": decompressed, "portal_scripts": portal_count,
            "game_scripts": inner_count}


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    args = cli.parse_args()
    try:
        result = verify(args.root)
    except (OSError, ValueError, VerificationError) as exc:
        print(f"FALHA: {exc}", file=sys.stderr)
        return 1
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
