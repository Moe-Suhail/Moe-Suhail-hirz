# Builds the Android launcher icons and splash images from the site logo.
# Run from the repo root: python3 scripts/android-icons.py
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android/app/src/main/res"
LOGO = Image.open(ROOT / "public/assets/branding/hirz-symbol.png").convert("RGBA")
LOGO = LOGO.crop(LOGO.getbbox())
CREAM = (244, 240, 232, 255)  # --bg on the site
GOLD = (199, 160, 82)
GIRIH = ROOT / "public/ornaments/girih.svg"
DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}


def placed(size, share, bg=(0, 0, 0, 0), nudge=0.0):
    """Logo centred on a square canvas, its longest side = share * size."""
    canvas = Image.new("RGBA", (size, size), bg)
    scale = share * size / max(LOGO.size)
    w, h = round(LOGO.width * scale), round(LOGO.height * scale)
    logo = LOGO.resize((w, h), Image.LANCZOS)
    canvas.alpha_composite(logo, ((size - w) // 2, (size - h) // 2 + round(nudge * size)))
    return canvas


def girih_tile(px, stroke):
    """The site's girih tile (public/ornaments/girih.svg, 64 units) drawn at px pixels."""
    import re
    svg = GIRIH.read_text()
    ss = 4
    k = px * ss / 64
    tile = Image.new("L", (px * ss, px * ss), 0)
    d = ImageDraw.Draw(tile)
    w = max(1, round(stroke * ss))
    for path in re.findall(r'<path d="([^"]+)"', svg):
        for part in re.findall(r"M[^M]+", path):
            nums = list(map(float, re.findall(r"-?\d+(?:\.\d+)?", part)))
            if "V" in part or "H" in part:
                # "M32 14V0" style segments
                for seg in re.findall(r"M(-?[\d.]+) (-?[\d.]+)([VH])(-?[\d.]+)", part):
                    x, y, kind, v = float(seg[0]), float(seg[1]), seg[2], float(seg[3])
                    end = (x, v) if kind == "V" else (v, y)
                    d.line([(x * k, y * k), (end[0] * k, end[1] * k)], fill=255, width=w)
                continue
            pts = [(nums[i] * k, nums[i + 1] * k) for i in range(0, len(nums), 2)]
            d.line(pts + [pts[0]], fill=255, width=w, joint="curve")
    for cx, cy, r in re.findall(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"', svg):
        cx, cy, r = float(cx) * k, float(cy) * k, float(r) * k
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=255, width=w)
    return tile.resize((px, px), Image.LANCZOS)


def patterned(size, tile_px, stroke, strength):
    """Cream square with the girih pattern in faint gold, as on the site."""
    bg = Image.new("RGBA", (size, size), CREAM)
    tile = girih_tile(tile_px, stroke)
    alpha = Image.new("L", (size, size), 0)
    off = (size // 2) % tile_px - tile_px // 2
    for y in range(off - tile_px, size, tile_px):
        for x in range(off - tile_px, size, tile_px):
            alpha.paste(tile, (x, y))
    alpha = alpha.point(lambda v: round(v * strength))
    # Quieter behind the logo so the pattern stays a backdrop.
    fade = Image.new("L", (size, size), 0)
    r = size * 0.36
    ImageDraw.Draw(fade).ellipse((size / 2 - r, size / 2 - r, size / 2 + r, size / 2 + r), fill=110)
    from PIL import ImageFilter, ImageChops
    fade = fade.filter(ImageFilter.GaussianBlur(size * 0.08))
    alpha = ImageChops.subtract(alpha, ImageChops.multiply(alpha, fade))
    gold = Image.new("RGBA", (size, size), GOLD)
    gold.putalpha(alpha)
    bg.alpha_composite(gold)
    return bg


def masked(img, radius_ratio):
    mask = Image.new("L", img.size, 0)
    s = img.width
    if radius_ratio >= 0.5:
        ImageDraw.Draw(mask).ellipse((0, 0, s - 1, s - 1), fill=255)
    else:
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, s - 1, s - 1), round(s * radius_ratio), fill=255)
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    out.paste(img, mask=mask)
    return out


def notification_icons():
    """Small status-bar icon: the logo as a plain white silhouette, 24 dp."""
    for name, d in DENSITIES.items():
        folder = RES / f"drawable-{name}"
        folder.mkdir(exist_ok=True)
        side = round(24 * d)
        mono = placed(side * 4, 0.86)
        white = Image.new("RGBA", mono.size, (255, 255, 255, 255))
        white.putalpha(mono.getchannel("A"))
        white.resize((side, side), Image.LANCZOS).save(folder / "ic_stat_hirz.png")


if __name__ == "__main__":
    for name, d in DENSITIES.items():
        folder = RES / f"mipmap-{name}"
        fg = round(108 * d)
        # Adaptive icon layers: the safe zone is the middle 66 of 108 dp.
        placed(fg, 0.56).save(folder / "ic_launcher_foreground.png")
        patterned(fg, round(fg / 3), 1.7 * d, 0.6).convert("RGB").save(folder / "ic_launcher_background.png")
        mono = placed(fg, 0.56)
        alpha = mono.getchannel("A")
        white = Image.new("RGBA", mono.size, (255, 255, 255, 255))
        white.putalpha(alpha)
        white.save(folder / "ic_launcher_monochrome.png")
        # Legacy icons for launchers without adaptive icon support.
        legacy = round(48 * d)
        base = patterned(legacy * 4, round(legacy * 4 / 2.2), 6.4 * d, 0.6)
        base.alpha_composite(placed(legacy * 4, 0.7))
        masked(base, 0.18).resize((legacy, legacy), Image.LANCZOS).save(folder / "ic_launcher.png")
        masked(base, 0.5).resize((legacy, legacy), Image.LANCZOS).save(folder / "ic_launcher_round.png")

    # Android 12+ splash icon: 240 dp canvas, shown inside a 160 dp circle.
    placed(960, 0.42).save(RES / "drawable/splash_logo.png")

    # Full-screen splash for older Android versions.
    for orient, (w, h) in {"port": (1080, 1920), "land": (1920, 1080)}.items():
        for name, d in DENSITIES.items():
            sw, sh = round(w * d / 3), round(h * d / 3)
            img = Image.new("RGBA", (sw, sh), CREAM)
            side = round(min(sw, sh) * 0.34)
            logo = placed(side, 1.0)
            img.alpha_composite(logo, ((sw - side) // 2, (sh - side) // 2))
            img.convert("RGB").save(RES / f"drawable-{orient}-{name}/splash.png", optimize=True)
            if orient == "port" and name == "xxhdpi":
                img.convert("RGB").save(RES / "drawable/splash.png", optimize=True)
    notification_icons()
