#!/usr/bin/env python3
"""Integrate the scoped STRUX CSS without changing the rest of index.html."""
import argparse
import os
from pathlib import Path
import re
import tempfile

ROOT = Path(__file__).resolve().parent.parent
START = b'<style id="strux-ux-foundation-20270101">'
END = b'</style>'
ANCHOR = b'</body></html>'

def integrate(original: bytes, css: bytes) -> bytes:
    if re.search(rb'</?style\b', css, re.I):
        raise ValueError("Unexpected style tag in CSS source")
    block = START + b'\n' + css.rstrip() + b'\n' + END + b'\n'
    # Fail closed on malformed or alternate declarations of the module rather
    # than insert a duplicate or consume an unrelated following style block.
    declarations = re.findall(rb'<style\b[^>]*\bid\s*=\s*["\']strux-ux-foundation-20270101["\'][^>]*>', original, re.I)
    count = original.count(START)
    if len(declarations) != count:
        raise ValueError("Noncanonical UX module declaration; inspect before applying")
    if count > 1:
        raise ValueError("Duplicate UX module; inspect before applying")
    if count == 1:
        start = original.index(START)
        end = original.find(END, start + len(START))
        if end < 0 or re.search(rb'<style\b', original[start+len(START):end], re.I):
            raise ValueError("Malformed UX module; inspect before applying")
        end += len(END)
        if original[end:end+1] == b'\n':
            end += 1
        return original[:start] + block + original[end:]
    position = original.rfind(ANCHOR)
    if position < 0 or original[position+len(ANCHOR):].strip():
        raise ValueError("Unexpected HTML ending; inspect before applying")
    return original[:position] + block + original[position:]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report if integration is current, without writing")
    args = parser.parse_args()
    html = ROOT / "index.html"
    css = (ROOT / "design" / "strux-ux-foundation.css").read_bytes()
    original = html.read_bytes()
    updated = integrate(original, css)
    if integrate(updated, css) != updated:
        raise RuntimeError("Integration is not idempotent")
    if updated == original:
        print("STRUX UX module is current.")
        return 0
    if args.check:
        print("STRUX UX module is not yet integrated.")
        return 1
    temp = None
    try:
        with tempfile.NamedTemporaryFile(dir=html.parent, delete=False) as handle:
            temp = Path(handle.name)
            handle.write(updated)
        os.chmod(temp, html.stat().st_mode & 0o777)
        if html.read_bytes() != original:
            raise RuntimeError("index.html changed concurrently; rerun on latest version")
        os.replace(temp, html)
    finally:
        if temp is not None:
            temp.unlink(missing_ok=True)
    print("STRUX UX module integrated. Review git diff before committing.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
