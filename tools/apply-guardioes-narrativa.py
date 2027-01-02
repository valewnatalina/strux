#!/usr/bin/env python3
"""Apply the guarded narrative patch to the current STRUX checkout."""
import argparse
import json
import os
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "tools" / "guardioes-narrativa-patch.json"

def transform(source, manifest):
    total = 0
    for group in manifest["groups"]:
        start, end = group["start"], group["end"]
        if source.count(start) != 1:
            raise ValueError(f"Marcador de início ausente ou ambíguo: {start}")
        a = source.index(start)
        b = source.find(end, a + len(start))
        if b < 0:
            raise ValueError(f"Marcador final ausente: {end}")
        section = source[a:b]
        for old, new in group["pairs"]:
            if section.count(old) != 1:
                raise ValueError(f"Alteração incompatível ou já aplicada: {old[:100]}")
            section = section.replace(old, new, 1)
            total += 1
        source = source[:a] + section + source[b:]
    return source, total

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Valida os pontos sem escrever.")
    parser.add_argument("--target", type=Path, default=ROOT / "index.html")
    args = parser.parse_args()
    path = args.target.resolve()
    raw = path.read_bytes()
    source = raw.decode("utf-8")
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    result, total = transform(source, manifest)
    if args.check:
        print(f"{total} pontos compatíveis; nenhum arquivo alterado.")
        return
    if path.read_bytes() != raw:
        raise RuntimeError("O arquivo mudou durante a validação; tente novamente.")
    tmp = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
            tmp = Path(f.name)
            f.write(result.encode("utf-8"))
        os.chmod(tmp, path.stat().st_mode & 0o777)
        os.replace(tmp, path)
    finally:
        if tmp and tmp.exists():
            tmp.unlink()
    print(f"{total} alterações aplicadas a {path}.")

if __name__ == "__main__":
    main()
