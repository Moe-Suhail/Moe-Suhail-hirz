# Builds the iOS app icon and launch image from the same pieces as the Android ones.
# Run from the repo root: python3 scripts/ios-icons.py
import importlib.util
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("android_icons", ROOT / "scripts/android-icons.py")
art = importlib.util.module_from_spec(spec)
spec.loader.exec_module(art)

ASSETS = ROOT / "ios/App/App/Assets.xcassets"

# App Store and home screen icon: one 1024 px square, no transparency. iOS rounds the corners itself.
icon = art.patterned(1024, round(1024 / 2.2), 34, 0.6)
icon.alpha_composite(art.placed(1024, 0.66))
icon_dir = ASSETS / "AppIcon.appiconset"
for old in icon_dir.glob("*.png"):
    old.unlink()
icon.convert("RGB").save(icon_dir / "AppIcon-1024.png", optimize=True)
(icon_dir / "Contents.json").write_text(json.dumps({
    "images": [{"filename": "AppIcon-1024.png", "idiom": "universal", "platform": "ios", "size": "1024x1024"}],
    "info": {"author": "xcode", "version": 1}
}, indent=2) + "\n")

# Launch image: cream square with the logo in the middle. The storyboard fills the screen with it.
splash_dir = ASSETS / "Splash.imageset"
for old in splash_dir.glob("*.png"):
    old.unlink()
side = 2732
splash = Image.new("RGBA", (side, side), art.CREAM)
logo = art.placed(round(side * 0.17), 1.0)
splash.alpha_composite(logo, ((side - logo.width) // 2, (side - logo.height) // 2))
splash.convert("RGB").save(splash_dir / "splash.png", optimize=True)
(splash_dir / "Contents.json").write_text(json.dumps({
    "images": [{"filename": "splash.png", "idiom": "universal", "scale": s} for s in ("1x", "2x", "3x")],
    "info": {"author": "xcode", "version": 1}
}, indent=2) + "\n")
