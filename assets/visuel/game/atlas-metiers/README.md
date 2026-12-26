# Atlas des métiers des chatons

## Fichiers

- `planche-NN-position-metier.webp` : image individuelle d'un personnage et de son métier.

Les découpes proviennent des quatre quadrants des planches originales (haut gauche, haut droite, bas gauche, bas droite). Elles sont recadrées autour du personnage avec jusqu'à 24 pixels de marge de sécurité afin de réduire les espaces blancs variables. Les planches originales ne sont plus dans le dépôt depuis la version 0.77.0 ; elles restent récupérables dans l'historique git (dossier `assets/pnj/`).

Les découpes `planche-*.webp` ont un fond transparent, obtenu avec [tools/detour_cutouts.py](../../../../tools/detour_cutouts.py) : le blanc relié aux bords devient transparent, les grains de papier isolés sont retirés et les blancs intérieurs du dessin (yeux, reflets) sont conservés. Les zones crème peintes dans le dessin, comme l'intérieur de l'arc de l'archer, restent visibles. Pour une nouvelle découpe sur fond blanc :

```sh
python tools/detour_cutouts.py dossier/source assets/visuel/game/atlas-metiers
```

## Métiers proposés

Les noms ci-dessous décrivent les costumes et accessoires visibles. Ils servent de repères provisoires et ne définissent pas encore le canon des personnages.

| Planche | Haut gauche | Haut droite | Bas gauche | Bas droite |
| --- | --- | --- | --- | --- |
| `planche-01` | Épéiste | Mage | Archer | Guerrier à la hache |
| `planche-02` | Alchimiste | Clerc | Voleur éclaireur | Chevalier |
| `planche-03` | Épéiste | Pirate | Barde | Explorateur |
| `planche-04` | Apothicaire | Tavernier | Barde | Chevalier aux potions |
| `planche-05` | Cartographe | Cuisinier | Forgeron | Apothicaire aventurier |

## Utilisation provisoire dans le prototype

Les huit portraits jouables utilisent pour l'instant les huit premières découpes ci-dessous, dans l'ordre. Cette correspondance est un choix de présentation temporaire ; elle n'établit pas l'identité canonique des personnages. Les métiers servent uniquement de costumes et de descriptions, sans effet ni compétence en jeu.

| Portrait | Découpe provisoire |
| --- | --- |
| Chaton 1 | Épéiste |
| Chaton 2 | Mage |
| Chaton 3 | Archer |
| Chaton 4 | Guerrier à la hache |
| Chaton 5 | Alchimiste |
| Chaton 6 | Clerc |
| Chaton 7 | Voleur éclaireur |
| Chaton 8 | Chevalier |
