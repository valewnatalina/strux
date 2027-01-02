#!/usr/bin/env python3
"""Prepare STRUX profile PNGs from versioned originals."""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "docs/assets/characters-manifest.json"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Generate derived PNG profiles")
    args = parser.parse_args()
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    size = manifest["policy"]["target_size"]
    errors = 0
    for item in manifest["profiles"]:
        if not item["source"]:
            print(f"PENDING {item['id']}: approved source needed")
            continue
        source = ROOT / item["source"]
        target = ROOT / item["profile"]
        try:
            if source.resolve() == target.resolve():
                raise ValueError("Source and target must differ")
            with Image.open(source) as original:
                original.load()
                art = ImageOps.exif_transpose(original).convert("RGBA")
                art.thumbnail((size, size), Image.Resampling.LANCZOS)
                canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
                canvas.alpha_composite(art, ((size-art.width)//2, (size-art.height)//2))
                print(f"{'WRITE' if args.write else 'CHECK'} {item['id']}: {original.format} {original.size} -> {target.relative_to(ROOT)}")
                if args.write:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    canvas.save(target, "PNG", optimize=True)
        except (OSError, ValueError) as exc:
            errors += 1
            print(f"ERROR {item['id']}: {exc}")
    return int(errors > 0)

if __name__ == "__main__":
    raise SystemExit(main())
