# Icônes du jeu

`icon.svg` est la source : tête de chaton et badge ×, aux couleurs de `styles.css`. Les autres fichiers en sont exportés et ne doivent pas être retouchés à la main.

| Fichier | Usage |
| --- | --- |
| `icon.svg` | Favicon des navigateurs récents |
| `icon.ico` | Favicon de secours et icône Windows (16 à 256 px) |
| `icon-180.png` | Icône d'écran d'accueil iOS (`apple-touch-icon`) |
| `icon-192.png`, `icon.png` (512 px) | Icône de l'application installée ([manifest.webmanifest](../manifest.webmanifest)) |
| `icon-16.png` à `icon-256.png` | Autres tailles |

Après une modification du SVG, régénérer les exports (Chrome ou Edge et Pillow requis) :

```
python tools/build_icons.py
```
