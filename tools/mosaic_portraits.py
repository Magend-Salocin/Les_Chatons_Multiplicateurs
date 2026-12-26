"""Prépare les portraits cachés sous les mosaïques de l'Atelier : WebP carrés 400 × 400 sur fond crème.

Usage : python tools/mosaic_portraits.py
Lit les portraits nommés dans src/minijeux/mosaique/rules.js (PORTRAITS + "nom.webp") et les fabrique à partir
des découpes assets/visuel/game/atlas-metiers/nom.webp. Le carré permet de découper le portrait
en 10 × 10 cases exactes, une par pixel de la mosaïque.
"""

import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "assets" / "visuel" / "game" / "atlas-metiers"
TARGETS = ROOT / "src" / "minijeux" / "mosaique" / "images"
SIZE = 400
MARGIN = 12
BACKGROUND = (251, 244, 230)
WEBP_QUALITY = 82


def square_portrait(source, target):
    with Image.open(source) as image:
        portrait = image.convert("RGBA")
        portrait.thumbnail((SIZE - 2 * MARGIN, SIZE - 2 * MARGIN), Image.LANCZOS)
        canvas = Image.new("RGBA", (SIZE, SIZE), BACKGROUND + (255,))
        canvas.alpha_composite(portrait, ((SIZE - portrait.width) // 2, (SIZE - portrait.height) // 2))
        canvas.convert("RGB").save(target, "WEBP", quality=WEBP_QUALITY, method=6)
    print(f"{source.name} -> {target.name} ({target.stat().st_size // 1024} Ko)")


def main():
    names = re.findall(r'PORTRAITS \+ "([^"]+)\.webp"', (ROOT / "src" / "minijeux" / "mosaique" / "rules.js").read_text(encoding="utf-8"))
    if not names:
        sys.exit("Aucun portrait trouvé dans src/minijeux/mosaique/rules.js")
    TARGETS.mkdir(parents=True, exist_ok=True)
    for name in names:
        square_portrait(SOURCES / f"{name}.webp", TARGETS / f"{name}.webp")


if __name__ == "__main__":
    main()
