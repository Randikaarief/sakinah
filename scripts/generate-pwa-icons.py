"""Generate crisp supersampled PNG icons for Android WebAPK and iOS Home Screen."""

from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "icons"

EMERALD = (15, 92, 77, 255)      # #0F5C4D
GOLD = (226, 185, 111, 255)      # #E2B96F
IVORY = (250, 247, 242, 255)     # #FAF7F2


def draw_icon(size: int, rounded: bool = True) -> Image.Image:
    scale = 4
    s = size * scale
    img = Image.new("RGBA", (s, s), EMERALD if not rounded else (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    if rounded:
        radius = int(s * 0.226)
        draw.rounded_rectangle([(0, 0), (s - 1, s - 1)], radius=radius, fill=EMERALD)

    cx = cy = s / 2.0
    stroke = max(4, int(s * 0.024))

    # Octagonal star (two squares, one rotated 45 deg)
    half = s * 0.258
    sq1 = [
        (cx - half, cy - half),
        (cx + half, cy - half),
        (cx + half, cy + half),
        (cx - half, cy + half),
    ]
    draw.polygon(sq1, outline=GOLD, width=stroke)

    import math
    diag = half * math.sqrt(2)
    sq2 = [
        (cx, cy - diag),
        (cx + diag, cy),
        (cx, cy + diag),
        (cx - diag, cy),
    ]
    draw.polygon(sq2, outline=GOLD, width=stroke)

    # Crescent moon
    r_outer = s * 0.165
    moon_cx = cx - s * 0.015
    moon_cy = cy + s * 0.01
    draw.ellipse(
        [
            (moon_cx - r_outer, moon_cy - r_outer),
            (moon_cx + r_outer, moon_cy + r_outer),
        ],
        fill=IVORY,
    )
    r_inner = s * 0.135
    cut_cx = moon_cx + s * 0.068
    cut_cy = moon_cy - s * 0.032
    draw.ellipse(
        [
            (cut_cx - r_inner, cut_cy - r_inner),
            (cut_cx + r_inner, cut_cy + r_inner),
        ],
        fill=EMERALD,
    )

    # Small star dot
    star_cx = cx + s * 0.135
    star_cy = cy - s * 0.125
    star_r = s * 0.03
    draw.ellipse(
        [
            (star_cx - star_r, star_cy - star_r),
            (star_cx + star_r, star_cy + star_r),
        ],
        fill=GOLD,
    )

    return img.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    draw_icon(192, rounded=True).save(OUT_DIR / "icon-192.png")
    draw_icon(512, rounded=True).save(OUT_DIR / "icon-512.png")
    draw_icon(512, rounded=False).save(OUT_DIR / "icon-maskable-512.png")
    draw_icon(180, rounded=False).save(OUT_DIR / "apple-touch-icon.png")
    print("Generated PNG PWA icons in", OUT_DIR)

    # Also update Android launcher icons if android/ res folder exists
    res_dir = Path(__file__).resolve().parent.parent / "android" / "app" / "src" / "main" / "res"
    if res_dir.exists():
        densities = {
            "mipmap-mdpi": (48, 108),
            "mipmap-hdpi": (72, 162),
            "mipmap-xhdpi": (96, 216),
            "mipmap-xxhdpi": (144, 324),
            "mipmap-xxxhdpi": (192, 432),
        }
        for folder, (legacy_sz, fg_sz) in densities.items():
            d = res_dir / folder
            d.mkdir(parents=True, exist_ok=True)
            draw_icon(legacy_sz, rounded=True).save(d / "ic_launcher.png")
            draw_icon(legacy_sz, rounded=True).save(d / "ic_launcher_round.png")
            draw_icon(fg_sz, rounded=False).save(d / "ic_launcher_foreground.png")
        print("Updated Android launcher mipmap icons in", res_dir)


if __name__ == "__main__":
    main()
