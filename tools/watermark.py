"""Stamp docs/images/RSxeroLogo.jpeg, semi-transparent, in the bottom-left corner of every page screenshot.

Always stamps from the clean original kept in git (commit ORIGINALS), so running it again never doubles the logo.
Run from the repo root:  python tools/watermark.py
"""
import io
import subprocess
from pathlib import Path

from PIL import Image, ImageChops

ORIGINALS = "006cda6"        # commit that holds the unwatermarked screenshots
IMAGES = Path("docs/images")
LOGO = IMAGES / "RSxeroLogo.jpeg"
WIDTH_SHARE = 0.07           # logo width as a share of the screenshot width
OPACITY = 0.45               # 0 = invisible, 1 = solid
MARGIN_SHARE = 0.006         # gap from the left and bottom edges


def logo_with_transparency():
    """The logo is a JPEG on white: turn the white into transparency and crop to the artwork."""
    logo = Image.open(LOGO).convert("RGB")
    # Alpha = how far each pixel is from white, so the white box disappears and edges stay smooth.
    darkness = ImageChops.invert(logo.convert("L"))
    alpha = darkness.point(lambda v: 0 if v < 12 else min(255, int(v * 2.2)))
    logo.putalpha(alpha)
    return logo.crop(alpha.getbbox())


def main():
    logo = logo_with_transparency()
    for path in sorted(IMAGES.glob("[0-9][0-9] *.jpg")):
        original = subprocess.run(["git", "show", f"{ORIGINALS}:{path.as_posix()}"],
                                  check=True, capture_output=True).stdout
        page = Image.open(io.BytesIO(original)).convert("RGBA")
        w = int(page.width * WIDTH_SHARE)
        mark = logo.resize((w, int(logo.height * w / logo.width)), Image.LANCZOS)
        mark.putalpha(mark.getchannel("A").point(lambda v: int(v * OPACITY)))
        margin = int(page.width * MARGIN_SHARE)
        page.alpha_composite(mark, (margin, page.height - mark.height - margin))
        page.convert("RGB").save(path, "JPEG", quality=92)
        print("stamped", path.name)


if __name__ == "__main__":
    main()
