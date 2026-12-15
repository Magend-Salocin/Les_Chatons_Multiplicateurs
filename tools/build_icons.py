"""Exporte build/icon.svg en PNG (plusieurs tailles) et en icon.ico.

Usage : python tools/build_icons.py [chemin/vers/chrome.exe]
Le rendu SVG passe par Chrome ou Edge en mode headless ; Pillow redimensionne et produit le .ico.
"""

import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

BUILD_DIR = Path(__file__).resolve().parent.parent / "build"
SOURCE_SVG = BUILD_DIR / "icon.svg"
MASTER_SIZE = 1024
PNG_SIZES = [16, 32, 48, 64, 128, 180, 192, 256]
ICO_SIZES = [16, 24, 32, 48, 64, 128, 256]
BROWSER_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "google-chrome",
    "chromium",
]


def find_browser(explicit_path=None):
    candidates = ([explicit_path] if explicit_path else []) + BROWSER_CANDIDATES
    for candidate in candidates:
        if Path(candidate).is_file() or shutil.which(candidate):
            return candidate
    sys.exit("Chrome ou Edge introuvable : passe son chemin en argument.")


def render_master_png(browser, output_path):
    """Affiche le SVG sur fond transparent à MASTER_SIZE px et en fait une capture."""
    with tempfile.TemporaryDirectory() as work_dir:
        page = Path(work_dir) / "icon.html"
        page.write_text(
            "<!doctype html><html><body style='margin:0;background:transparent'>"
            f"<img src='{SOURCE_SVG.as_uri()}' width='{MASTER_SIZE}' height='{MASTER_SIZE}' style='display:block'>"
            "</body></html>",
            encoding="utf-8",
        )
        subprocess.run(
            [
                browser,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--default-background-color=00000000",
                f"--user-data-dir={Path(work_dir) / 'profile'}",
                f"--window-size={MASTER_SIZE},{MASTER_SIZE}",
                f"--screenshot={output_path}",
                page.as_uri(),
            ],
            check=True,
            capture_output=True,
        )


def main():
    browser = find_browser(sys.argv[1] if len(sys.argv) > 1 else None)
    with tempfile.TemporaryDirectory() as work_dir:
        master_path = Path(work_dir) / "master.png"
        render_master_png(browser, master_path)
        master = Image.open(master_path).convert("RGBA")

    for size in PNG_SIZES:
        master.resize((size, size), Image.LANCZOS).save(BUILD_DIR / f"icon-{size}.png", optimize=True)
    master.resize((512, 512), Image.LANCZOS).save(BUILD_DIR / "icon.png", optimize=True)
    master.save(BUILD_DIR / "icon.ico", sizes=[(size, size) for size in ICO_SIZES])
    print(f"Icônes exportées dans {BUILD_DIR}")


if __name__ == "__main__":
    main()
