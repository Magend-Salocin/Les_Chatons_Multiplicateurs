"""Construit le site publié sur GitHub Pages : seulement les fichiers chargés par le jeu.

Usage : python tools/build_site.py [dossier_cible] [identifiant_de_commit]
Par défaut : _site, sans identifiant. Le dossier cible est vidé puis recréé.

Le service worker (sw.js) reçoit la liste des fichiers copiés et un numéro de version
(version du CHANGELOG + commit) : chaque déploiement crée un nouveau cache sur les téléphones.
Un fichier listé ci-dessous qui manque arrête la construction.
"""

import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Fichiers et motifs copiés tels quels. Un nouveau fichier chargé par le jeu doit être couvert ici.
SITE_FILES = [
    "index.html",
    "a-propos.html",
    "styles.css",
    "manifest.webmanifest",
    "sw.js",
    "src/**/*.js",
    "src/chaton/*.css",
    "src/minijeux/**/*.css",
    "src/minijeux/*/index.html",
    "build/icon.svg",
    "build/icon.ico",
    "build/icon-180.png",
    "build/icon-192.png",
    "build/icon.png",
    "assets/visuel/game/atlas-metiers/*.webp",
    "src/minijeux/mosaique/images/*.webp",
    "src/minijeux/*/images/*.svg",
    "assets/visuel/game/donjon/Salle_ (1).webp",
    "assets/visuel/game/donjon/salle-epave.webp",
    "assets/visuel/game/donjon/donjon-items-atlas.webp",
    "assets/visuel/game/donjon/jardin-items-atlas.webp",
    "assets/visuel/game/village/*.webp",
    "assets/visuel/game/village/*.svg",
    "assets/visuel/game/pnj/*.webp",
    "assets/visuel/game/ennemis/*.webp",
]


def collect_files():
    files = []
    for pattern in SITE_FILES:
        matches = sorted(p for p in ROOT.glob(pattern) if p.is_file())
        if not matches:
            sys.exit(f"Fichier introuvable : {pattern}")
        files.extend(matches)
    return files


def changelog_version():
    changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    match = re.search(r"^## (\d+\.\d+\.\d+)", changelog, re.MULTILINE)
    if not match:
        sys.exit("Version introuvable dans CHANGELOG.md")
    return match.group(1)


def write_service_worker(site_dir, files, version):
    sw_path = site_dir / "sw.js"
    source = sw_path.read_text(encoding="utf-8")
    paths = [f.relative_to(ROOT).as_posix() for f in files if f.name != "sw.js"]
    replacements = {
        'const SITE_VERSION = "dev";': f"const SITE_VERSION = {json.dumps(version)};",
        "const SITE_FILES = [];": f"const SITE_FILES = {json.dumps(paths, ensure_ascii=False)};",
    }
    for placeholder, value in replacements.items():
        if source.count(placeholder) != 1:
            sys.exit(f"Marqueur absent de sw.js : {placeholder}")
        source = source.replace(placeholder, value)
    sw_path.write_text(source, encoding="utf-8", newline="\n")


def build(site_dir, commit=""):
    if site_dir == ROOT or site_dir in ROOT.parents:
        sys.exit(f"Dossier cible refusé : {site_dir}")
    files = collect_files()
    if site_dir.exists():
        shutil.rmtree(site_dir)
    for source in files:
        target = site_dir / source.relative_to(ROOT)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
    version = changelog_version() + (f"-{commit[:7]}" if commit else "")
    write_service_worker(site_dir, files, version)
    size_mb = sum(f.stat().st_size for f in files) / 1_000_000
    print(f"Site {version} : {len(files)} fichiers, {size_mb:.1f} Mo dans {site_dir}")


if __name__ == "__main__":
    target_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "_site"
    build(target_dir.resolve(), sys.argv[2] if len(sys.argv) > 2 else "")
