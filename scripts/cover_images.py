"""Make cover derivatives from the supplied artwork; keep the master outside public."""
from PIL import Image, ImageDraw, ImageFont, ImageOps


def star(draw, center, radius, color):
    x, y = center
    small = radius // 4
    points = [(x, y - radius), (x + small, y - small), (x + radius, y),
              (x + small, y + small), (x, y + radius), (x - small, y + small),
              (x - radius, y), (x - small, y - small)]
    draw.polygon(points, fill=color)


def build_cover(root):
    folder = root / "public/media/cover"
    folder.mkdir(parents=True, exist_ok=True)
    with Image.open(root / "photo-inbox/cover-art.webp") as original:
        cover = original.convert("RGB")
    for width in (320, 480, 500, 550, 640, 768, 900):
        if width <= cover.width:
            height = round(width * cover.height / cover.width)
            cover.resize((width, height), Image.Resampling.LANCZOS).save(
                folder / f"cover-{width}.webp", quality=66, method=6)

    # Keep the full-size clippings as sources; browsers select smaller derivatives.
    clippings = root / "public/media/illustrations"
    for name in ("tiara", "lip-gloss", "diary"):
        with Image.open(clippings / f"{name}.webp") as source:
            for width in (104, 160, 208, 308):
                height = round(width * source.height / source.width)
                source.resize((width, height), Image.Resampling.LANCZOS).save(
                    clippings / f"{name}-{width}.webp", quality=68, method=6)

    icon = Image.new("RGB", (180, 180), "#390e29")
    star(ImageDraw.Draw(icon), (90, 90), 69, "#ffabc8")
    icon.save(folder / "apple-touch-icon.png")

    # Both photographs are reduced for this landscape invitation.
    with Image.open(root / "public/media/desk-art.webp") as desk:
        card = ImageOps.fit(desk.convert("RGB"), (1200, 630))
    cover.thumbnail((390, 520), Image.Resampling.LANCZOS)
    card.paste(cover, (60, 55))
    draw = ImageDraw.Draw(card)
    cream, pink, ink = "#fff4de", "#f6b0c5", "#390e29"
    draw.rounded_rectangle((477, 94, 1150, 535), 12, fill=ink, outline=pink, width=3)
    draw.line((523, 188, 1093, 188), fill=pink, width=2)
    draw.text((525, 133), "NORTH SHORE HIGH SCHOOL", font=ImageFont.load_default(size=24), fill=pink)
    draw.text((515, 210), "North Shore", font=ImageFont.load_default(size=80), fill=cream)
    draw.text((515, 301), "Yearbook", font=ImageFont.load_default(size=80), fill=cream)
    draw.text((525, 437), "Mean Girls  /  Class of 2004", font=ImageFont.load_default(size=30), fill=pink)
    star(draw, (1076, 444), 20, pink)
    card.save(folder / "social.jpg", quality=88, optimize=True)
