# Guide : publier un site statique sur GitHub Pages, installable et jouable hors ligne

Recette tirée des Chatons Multiplicateurs (version 0.5.0), pour la reproduire sur un autre projet HTML/CSS/JavaScript sans compilation.

Résultat obtenu :

- GitHub Pages ne publie que les fichiers utiles au site, pas les documents, tests ou images sources.
- Le site s'installe sur l'écran d'accueil d'un téléphone et se lance sans connexion après une première visite.
- Chaque déploiement déclenche la mise à jour sur les téléphones, visible au lancement suivant.

Fichiers de référence dans ce dépôt : [tools/build_site.py](../../tools/build_site.py), [sw.js](../../sw.js), [src/pwa.js](../../src/pwa.js), [manifest.webmanifest](../../manifest.webmanifest), [.github/workflows/pages.yml](../../.github/workflows/pages.yml).

## Prérequis

- Site statique servi en HTTPS. GitHub Pages convient. Un service worker ne s'active qu'en HTTPS ou sur `localhost`.
- Une icône PNG de 192 px et une de 512 px.
- Un `CHANGELOG.md` dont les sections commencent par `## X.Y.Z` (facultatif, sert au numéro de version du cache).
- Dans les réglages du dépôt GitHub : Settings > Pages > Source : « GitHub Actions ».

## Étape 1 : le manifeste

`manifest.webmanifest` à la racine. Il rend le site installable.

```json
{
  "name": "Nom complet du site",
  "short_name": "Nom court",
  "lang": "fr",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#ffffff",
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

`start_url` et `scope` en `./` : le site fonctionne aussi dans un sous-dossier (`https://compte.github.io/depot/`). Ajouter `"orientation": "portrait"` pour un jeu mobile.

Dans le `<head>` de `index.html` :

```html
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<script defer src="src/pwa.js"></script>
```

## Étape 2 : enregistrer le service worker

`src/pwa.js` :

```js
(function () {
  "use strict";
  const host = window.location.hostname;
  const isSecure = window.location.protocol === "https:" || host === "localhost" || host === "127.0.0.1";
  if (!("serviceWorker" in navigator) || !isSecure) return;

  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function (error) {
      console.warn("Mode hors ligne indisponible :", error);
    });
  });
})();
```

Le test `isSecure` évite une erreur quand on ouvre `index.html` directement depuis le disque.

## Étape 3 : le service worker

`sw.js` à la racine, obligatoirement : il ne contrôle que les pages de son dossier et des sous-dossiers.

```js
"use strict";

// Remplacés par le script de construction. "dev" = serveur local non construit.
const SITE_VERSION = "dev";
const SITE_FILES = [];

const CACHE_PREFIX = "monsite-";
const CACHE_NAME = CACHE_PREFIX + SITE_VERSION;

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        // cache: "reload" contourne le cache HTTP (10 minutes sur GitHub Pages).
        return cache.addAll(SITE_FILES.map(function (file) { return new Request(file, { cache: "reload" }); }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (names) {
        return Promise.all(names
          .filter(function (name) { return name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME; })
          .map(function (name) { return caches.delete(name); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const key = request.mode === "navigate" && !request.url.endsWith(".html") ? "index.html" : request;

  event.respondWith(caches.open(CACHE_NAME).then(function (cache) {
    function fromNetwork() {
      return fetch(request).then(function (response) {
        if (response.ok) cache.put(key, response.clone());
        return response;
      });
    }
    function fromCache() {
      return cache.match(key, { ignoreSearch: true });
    }
    if (SITE_VERSION === "dev") {
      return fromNetwork().catch(function (error) {
        return fromCache().then(function (cached) { if (cached) return cached; throw error; });
      });
    }
    return fromCache().then(function (cached) { return cached || fromNetwork(); });
  }));
});
```

Choix retenus :

| Choix | Raison |
|---|---|
| Liste complète des fichiers mise en cache à l'installation | Tout le site marche hors ligne, même les écrans pas encore visités |
| Cache d'abord en production | Lancement instantané, même avec un mauvais réseau |
| Réseau d'abord en `dev` | Sur `localhost`, les modifications s'affichent sans vider le cache |
| `skipWaiting` + `clients.claim` | Sur mobile, une application installée n'est presque jamais « fermée » : sans eux, la mise à jour peut attendre indéfiniment |
| Un cache par version, les anciens supprimés à l'activation | Pas de mélange de fichiers entre deux versions, pas d'espace perdu |
| Navigation servie par `index.html` | `./`, `./?x=1` et `./index.html` donnent la même page hors ligne |

Limite : la page déjà ouverte au moment de la mise à jour garde ses scripts chargés ; la nouvelle version s'affiche au lancement suivant. Pour un site où cela pose problème, afficher un bandeau « Nouvelle version, recharger » à l'événement `controllerchange`.

## Étape 4 : le script de construction

`tools/build_site.py` copie les fichiers publiés dans `_site` et inscrit la liste et la version dans `sw.js`. Version complète dans ce dépôt ; l'essentiel :

```python
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Fichiers et motifs publiés. Tout fichier chargé par le site doit être couvert.
SITE_FILES = [
    "index.html",
    "styles.css",
    "manifest.webmanifest",
    "sw.js",
    "src/**/*.js",
    "icons/*.png",
    "assets/images/*.webp",
]

def collect_files():
    files = []
    for pattern in SITE_FILES:
        matches = sorted(p for p in ROOT.glob(pattern) if p.is_file())
        if not matches:
            sys.exit(f"Fichier introuvable : {pattern}")  # bloque le déploiement
        files.extend(matches)
    return files

def changelog_version():
    text = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    return re.search(r"^## (\d+\.\d+\.\d+)", text, re.MULTILINE).group(1)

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
    paths = [f.relative_to(ROOT).as_posix() for f in files if f.name != "sw.js"]
    sw = site_dir / "sw.js"
    source = sw.read_text(encoding="utf-8")
    for placeholder, value in {
        'const SITE_VERSION = "dev";': f"const SITE_VERSION = {json.dumps(version)};",
        "const SITE_FILES = [];": f"const SITE_FILES = {json.dumps(paths, ensure_ascii=False)};",
    }.items():
        if source.count(placeholder) != 1:
            sys.exit(f"Marqueur absent de sw.js : {placeholder}")
        source = source.replace(placeholder, value)
    sw.write_text(source, encoding="utf-8", newline="\n")
    print(f"Site {version} : {len(files)} fichiers dans {site_dir}")

if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "_site"
    build(target.resolve(), sys.argv[2] if len(sys.argv) > 2 else "")
```

Pourquoi le commit dans la version : le navigateur ne met à jour le service worker que si `sw.js` change d'un octet. Avec le commit, chaque déploiement change `sw.js`, même sans nouvelle version dans le CHANGELOG.

Pour trouver les fichiers à lister, chercher les chemins dans le code, y compris ceux construits dynamiquement :

```bash
grep -rhoE "(assets|icons)/[^\"'\` )]+" index.html styles.css src | sort -u
```

Ajouter `_site/` au `.gitignore`.

## Étape 5 : le workflow GitHub Pages

`.github/workflows/pages.yml` :

```yaml
name: Pages

on:
  push:
    branches: [main]
    paths:
      - 'index.html'
      - 'styles.css'
      - 'manifest.webmanifest'
      - 'sw.js'
      - 'src/**'
      - 'assets/**'
      - 'icons/**'
      - 'CHANGELOG.md'
      - 'tools/build_site.py'
      - '.github/workflows/pages.yml'
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  deployer:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deploiement.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - name: Préparer le site
        run: python3 tools/build_site.py _site "$GITHUB_SHA"
      - uses: actions/upload-pages-artifact@v3
        with:
          path: _site
      - id: deploiement
        uses: actions/deploy-pages@v4
```

Le filtre `paths` évite un déploiement quand seuls les documents changent. `workflow_dispatch` permet de relancer à la main depuis l'onglet Actions.

## Étape 6 : vérifier

En local :

```bash
python tools/build_site.py
python -m http.server 8000 --directory _site
```

Puis dans Chrome, sur `http://localhost:8000` :

1. Outils de développement > Application > Service workers : état « activated and is running ».
2. Application > Cache storage : un cache `monsite-X.Y.Z` avec tous les fichiers.
3. Couper le serveur, recharger : le site s'affiche.
4. Application > Manifest : pas d'erreur, icônes visibles.
5. Reconstruire avec un autre commit (`python tools/build_site.py _site test2`), relancer le serveur, recharger deux fois : un seul cache, le nouveau.

Un test automatisé utile : vérifier que les marqueurs de `sw.js` sont présents dans `sw.js` et dans le script de construction, et que les icônes du manifeste existent. Exemple dans [tests/game.test.js](../../tests/game.test.js), test « the game is installable… ».

Sur téléphone, après déploiement : ouvrir le site une fois en ligne, l'installer, passer en mode avion, le relancer.

## Points d'attention

- **iPhone** : l'application installée a un stockage séparé de Safari. Ce qui est en `localStorage` dans Safari (sauvegardes, réglages) n'apparaît pas dans l'application installée. Safari peut effacer les données d'un site non installé et non visité depuis 7 jours ; l'installation les protège.
- **Android** : stockage partagé entre Chrome et l'application installée.
- **Nouveau dossier de fichiers** : l'ajouter à `SITE_FILES`, sinon il n'est ni publié ni mis en cache. Un motif qui ne trouve rien arrête la construction.
- **Noms de fichiers avec espaces** : acceptés, mais à éviter.
- **Taille** : le cache télécharge tout au premier lancement. Convertir les grandes images en WebP et ne publier que celles-là (ici, 30 Mo au lieu de plus de 100 Mo).
- **Ressources externes** (polices, CDN) : non mises en cache par ce service worker, qui ignore les autres origines. Les héberger dans le dépôt pour le hors ligne.
- **Page légale** : mentionner que le site stocke ses fichiers dans le cache du navigateur pour fonctionner hors ligne.
