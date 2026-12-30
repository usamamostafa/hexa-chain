"""Generate Android launcher icons (legacy + adaptive) from store-assets/app-icon-1024x1024.png.

Usage: python3 scripts/android-icons.py [res_dir]   (default: android/app/src/main/res)

Adaptive icons (Android 8+) are 108dp layers; launchers crop them with a mask that only
guarantees the centre 66dp. The artwork is therefore placed inside that safe zone on the
foreground layer (with a soft round edge), over a radial gradient of the artwork's backdrop colour.
"""
import os
import sys

from PIL import Image, ImageDraw

SRC = "store-assets/app-icon-1024x1024.png"
RES = sys.argv[1] if len(sys.argv) > 1 else "android/app/src/main/res"

# density folder: (legacy 48dp size, adaptive 108dp size)
DENSITIES = {
    "mipmap-mdpi": (48, 108),
    "mipmap-hdpi": (72, 162),
    "mipmap-xhdpi": (96, 216),
    "mipmap-xxhdpi": (144, 324),
    "mipmap-xxxhdpi": (192, 432),
}
SAFE_ZONE = 66 / 108  # ~61%

ADAPTIVE_XML = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
"""


def feathered_circle(size, inner=0.84, outer=1.0):
    """Alpha mask: opaque up to `inner` of the radius, fading to 0 at `outer`."""
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    steps = 24
    r = size / 2
    for i in range(steps, -1, -1):
        f = inner + (outer - inner) * i / steps
        alpha = round(255 * (1 - i / steps))
        rr = r * f
        draw.ellipse((r - rr, r - rr, r + rr, r + rr), fill=alpha)
    return mask


def corner_color(img):
    """Average colour of the four corners = the artwork's backdrop."""
    w, h = img.size
    k = max(4, w // 32)
    px = [
        img.crop((x0, y0, x0 + k, y0 + k)).convert("RGB").resize((1, 1), Image.Resampling.BOX).getpixel((0, 0))
        for x0, y0 in ((0, 0), (w - k, 0), (0, h - k), (w - k, h - k))
    ]
    return tuple(sum(c[i] for c in px) // len(px) for i in range(3))


def radial_background(size, edge):
    centre = tuple(min(255, round(c * 1.45 + 6)) for c in edge)
    grad = Image.radial_gradient("L").resize((size, size), Image.Resampling.BICUBIC)
    return Image.composite(Image.new("RGB", (size, size), edge), Image.new("RGB", (size, size), centre), grad)


def main():
    src = Image.open(SRC).convert("RGBA")
    edge = corner_color(src)
    for folder, (legacy, adaptive) in DENSITIES.items():
        out = os.path.join(RES, folder)
        os.makedirs(out, exist_ok=True)

        # Legacy icons (Android 7.1 and older)
        icon = src.resize((legacy, legacy), Image.Resampling.LANCZOS)
        icon.save(os.path.join(out, "ic_launcher.png"))
        round_mask = Image.new("L", (legacy, legacy), 0)
        ImageDraw.Draw(round_mask).ellipse((0, 0, legacy - 1, legacy - 1), fill=255)
        rounded = Image.new("RGBA", (legacy, legacy), (0, 0, 0, 0))
        rounded.paste(icon, (0, 0), round_mask)
        rounded.save(os.path.join(out, "ic_launcher_round.png"))

        # Adaptive background: the artwork's own dark backdrop as a soft radial gradient
        radial_background(adaptive, edge).save(os.path.join(out, "ic_launcher_background.png"))

        # Adaptive foreground: artwork inside the 66/108 safe zone, soft round edge
        inner = round(adaptive * SAFE_ZONE)
        art = src.resize((inner, inner), Image.Resampling.LANCZOS)
        art.putalpha(feathered_circle(inner))
        fg = Image.new("RGBA", (adaptive, adaptive), (0, 0, 0, 0))
        offset = (adaptive - inner) // 2
        fg.paste(art, (offset, offset), art)
        fg.save(os.path.join(out, "ic_launcher_foreground.png"))

    anydpi = os.path.join(RES, "mipmap-anydpi-v26")
    os.makedirs(anydpi, exist_ok=True)
    for name in ("ic_launcher.xml", "ic_launcher_round.xml"):
        with open(os.path.join(anydpi, name), "w", encoding="utf-8") as f:
            f.write(ADAPTIVE_XML)

    # Capacitor's template may also ship a vector foreground that would shadow the PNG
    for stale in ("drawable/ic_launcher_foreground.xml", "drawable-v24/ic_launcher_foreground.xml"):
        path = os.path.join(RES, stale)
        if os.path.exists(path):
            os.remove(path)
    print(f"Android icons written to {RES}")


if __name__ == "__main__":
    main()
