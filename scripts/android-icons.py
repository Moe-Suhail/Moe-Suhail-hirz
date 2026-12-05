# Builds the Android launcher icons and splash images from the site logo.
# Run from the repo root: python3 scripts/android-icons.py
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android/app/src/main/res"
LOGO = Image.open(ROOT / "public/assets/branding/hirz-symbol.png").convert("RGBA")
LOGO = LOGO.crop(LOGO.getbbox())
CREAM = (244, 240, 232, 255)  # --bg on the site
DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}


def placed(size, share, bg=(0, 0, 0, 0), nudge=0.0):
    """Logo centred on a square canvas, its longest side = share * size."""
    canvas = Image.new("RGBA", (size, size), bg)
    scale = share * size / max(LOGO.size)
    w, h = round(LOGO.width * scale), round(LOGO.height * scale)
    logo = LOGO.resize((w, h), Image.LANCZOS)
    canvas.alpha_composite(logo, ((size - w) // 2, (size - h) // 2 + round(nudge * size)))
    return canvas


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


for name, d in DENSITIES.items():
    folder = RES / f"mipmap-{name}"
    fg = round(108 * d)
    # Adaptive icon layers: the safe zone is the middle 66 of 108 dp.
    placed(fg, 0.56).save(folder / "ic_launcher_foreground.png")
    mono = placed(fg, 0.56)
    alpha = mono.getchannel("A")
    white = Image.new("RGBA", mono.size, (255, 255, 255, 255))
    white.putalpha(alpha)
    white.save(folder / "ic_launcher_monochrome.png")
    # Legacy icons for launchers without adaptive icon support.
    legacy = round(48 * d)
    base = placed(legacy * 4, 0.7, CREAM)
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
