"""Crop the recorded try-on run into review-sized detail tiles.

The output is a set of retina crops of `/examples/tryon-after.jpg` (675x900) — the same picture the
case card shows — plus a 1200x630 social card built from the three references. A crop is labelled by
what it makes the reader check, so no tile can be mistaken for a second run.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'public/examples'
OUT = SRC / 'tryon-20261202'
OUT.mkdir(parents=True, exist_ok=True)

# (name, box in the 675x900 source) — every box is 4:3, so the three tiles line up on the page.
CROPS = [
    ('detail-collar', (252, 148, 396, 256)),
    ('detail-cuff', (196, 386, 300, 464)),
    ('detail-hem', (262, 392, 412, 504)),
]


def crop(name: str, box: tuple[int, int, int, int], width: int = 640) -> None:
    image = Image.open(SRC / 'tryon-after.jpg').convert('RGB')
    tile = image.crop(box)
    tile = tile.resize((width, round(tile.height * width / tile.width)), Image.LANCZOS)
    tile.save(OUT / f'{name}.jpg', quality=88, optimize=True, progressive=True)
    print(f'{name}: box {box} -> {tile.width}x{tile.height}')


def social() -> None:
    """The og:image: person + garment -> result, on the site's own background."""
    canvas = Image.new('RGB', (1200, 630), (10, 10, 11))
    # All three sources are 3:4, so one height fits them: 345 px wide, three tiles, two gaps.
    height, x = 460, 40
    for name in ('tryon-person.jpg', 'tryon-garment.jpg', 'tryon-after.jpg'):
        image = Image.open(SRC / name).convert('RGB')
        width = round(image.width * height / image.height)
        canvas.paste(image.resize((width, height), Image.LANCZOS), (x, 85))
        x += width + 30
    canvas.save(OUT / 'social.jpg', quality=90, optimize=True, progressive=True)
    print(f'social: {canvas.width}x{canvas.height}')


if __name__ == '__main__':
    for name, box in CROPS:
        crop(name, box)
    social()
