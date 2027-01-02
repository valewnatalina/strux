#!/usr/bin/env python3
"""Reconcile the two reviewed Flexao patches with a pinned upstream HTML.
Reject missing or ambiguous anchors. Never rewrite other upstream content.
Used only for the V19 integration; the historical patches are not reapplied to an already patched file.
"""
import pathlib
import re
import subprocess
import sys

if len(sys.argv) != 3:
    raise SystemExit("usage: reconcile-flexao-v19.py UPSTREAM OUTPUT")
upstream, output = sys.argv[1:]
source = subprocess.check_output(["git", "show", f"{upstream}:index.html"]).decode("utf-8")
patches = ("flexao-chapter-map-navigation.patch", "flexao-classic-layout-parity.patch")
expected_hunks = (7, 3)
count = 0
for patch, expected in zip(patches, expected_hunks):
    text = pathlib.Path("patches", patch).read_text(encoding="utf-8")
    hunks = re.split(r"^@@ ", text, flags=re.M)[1:]
    if len(hunks) != expected:
        raise SystemExit(f"{patch}: unexpected hunk count")
    for hunk in hunks:
        lines = hunk.splitlines()[1:]
        old = "\n".join(line[1:] for line in lines if line.startswith("-"))
        new = "\n".join(line[1:] for line in lines if line.startswith("+"))
        if old == "</style>":
            if not new.startswith("</style>\n<style id=") or not new.endswith("</style>"):
                raise SystemExit("unexpected stylesheet hunk")
            css = new[len("</style>\n"):]
            style_id = re.match(r'<style id="([^"]+)">', css).group(1)
            if source.count(f'id="{style_id}"'):
                raise SystemExit(f"stylesheet already present: {style_id}")
            pos = source.rfind("</body></html>")
            if pos < 0:
                raise SystemExit("missing document end")
            source = source[:pos] + css + "\n" + source[pos:]
        else:
            if not old or source.count(old) != 1:
                raise SystemExit(f"missing/ambiguous anchor: {old[:100]}")
            source = source.replace(old, new, 1)
        count += 1
        print(f"{patch}: verified hunk {count}", flush=True)
pathlib.Path(output).write_bytes(source.encode("utf-8"))
print(f"Combined HTML built from upstream; {count} hunks verified.")
