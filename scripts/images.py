"""Build responsive prints from local frames. Originals are never modified."""
import hashlib
import sys
import json
from pathlib import Path
from PIL import Image, ImageOps
from cover_images import build_cover

root = Path(__file__).resolve().parents[1]
film = root / "public/media/film"
credits = json.loads((film / "credits.json").read_text("utf-8"))
sources = {}
for folder in [root / "photo-inbox", film]:
    for path in sorted(folder.glob("*/*")):
        if path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
            continue
        key = path.parent.name + "/" + path.stem
        if key in sources:
            raise SystemExit(f"Two originals match {key}. Keep one source per slot.")
        sources[key] = path
for key, entry in credits.items():
    if "original" in entry:
        sources.setdefault(key, root / "public" / entry["original"])

manifest = {}
report = ["| Frame | Original pixels | Largest export | Display width at 2× | Assessment |",
          "|---|---:|---:|---:|---|"]
for key, path in sorted(sources.items()):
    entry = credits.get(key, {})
    if not entry.get("credit"):
        print(f"Missing credit: {key}. Fill public/media/film/credits.json.")
        continue
    portrait = key.endswith("/portrait")
    target = 1000 if portrait else 1600
    with Image.open(path) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")
    w, h = image.size
    output = film / "optimized" / key
    output.mkdir(parents=True, exist_ok=True)
    # Encoding settings are part of the URL, so deployed caches pick up new files.
    original_bytes = path.read_bytes()
    variants = []
    for width in sorted({min(size, w) for size in [192, 256, 320, 400, 480, 640, 800, target]}):
        # Compact prints need fewer bytes; preserve higher-resolution quality.
        quality = 76 if width <= 640 else 84
        encoding = f"webp-q{quality}-m4".encode()
        version = hashlib.sha256(encoding + original_bytes).hexdigest()[:12]
        height = max(1, round(h * width / w))
        dest = output / f"{version}-{width}.webp"
        if not dest.exists():
            image.resize((width, height), Image.Resampling.LANCZOS).save(dest, quality=quality, method=4)
        variants.append(dict(width=width, height=height, bytes=dest.stat().st_size,
                             src="/" + dest.relative_to(root / "public").as_posix()))
    manifest[key] = dict(variants=variants, credit=entry["credit"], url=entry.get("url",""),
                         alt=entry.get("alt",""), hotspots=entry.get("hotspots",{}))
    if "objectPosition" in entry:
        manifest[key]["objectPosition"] = entry["objectPosition"]
    good = (w >= 800 and h >= 1000) if portrait else (w >= 1600 and h >= 900)
    report.append(f"| {key} | {w} × {h} | {variants[-1]['width']} × {variants[-1]['height']} | {variants[-1]['width']//2} CSS px | {'Recommended dimensions' if good else 'Compact print; higher-resolution original recommended'} |")
# A supplied slot always wins over an explicitly credited scene reuse.
original_count = len(manifest)
for key, entry in credits.items():
    source = manifest.get(entry.get("useExisting"))
    if key not in sources and source:
        manifest[key] = {**source, "hotspots": entry.get("existingTargets", {})}
for path, content in [(root / "src/data/film-manifest.json",json.dumps(manifest,indent=2)),
                      (root / "PHOTO_QUALITY.md","\n".join(report))]:
    temp = path.with_suffix(".tmp")
    temp.write_text(content+"\n",encoding="utf-8")
    temp.replace(path)
print(f"{original_count} credited originals processed. See PHOTO_QUALITY.md.")

# The same command also rebuilds the book cover, sharing card and touch icon.
if "--film-only" not in sys.argv:
    build_cover(root)
