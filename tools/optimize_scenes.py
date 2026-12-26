"""Convertit les décors PNG d'un dossier en WebP 1024 × 640 pour le jeu.

Usage : python tools/optimize_scenes.py [dossier]
Par défaut : assets/visuel/game/village. Le jeu charge les .webp, environ 20 fois plus légers ;
les PNG ne sont pas conservés dans le dépôt : les supprimer après conversion.
"""

import sys
from pathlib import Path

from PIL import Image, ImageOps

DEFAULT_DIR = Path(__file__).resolve().parent.parent / "assets" / "visuel" / "game" / "village"
SCENE_SIZE = (1024, 640)
WEBP_QUALITY = 82


def optimize(source):
    target = source.with_suffix(".webp")
    with Image.open(source) as image:
        scene = ImageOps.fit(image.convert("RGB"), SCENE_SIZE, Image.LANCZOS)
        scene.save(target, "WEBP", quality=WEBP_QUALITY, method=6)
    print(f"{source.name} -> {target.name} ({target.stat().st_size // 1024} Ko)")


def main():
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_DIR
    sources = sorted(folder.glob("*.png"))
    if not sources:
        sys.exit(f"Aucun PNG dans {folder}")
    for source in sources:
        optimize(source)


if __name__ == "__main__":
    main()
