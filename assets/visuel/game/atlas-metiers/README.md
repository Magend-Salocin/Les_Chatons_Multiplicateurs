# Atlas des métiers des chatons

## Fichiers

- `atlas-metiers-chatons.png` : planche contact légendée des 20 découpes.
- `planche-NN-position-metier.png` : image individuelle d'un personnage et de son métier.

Les découpes proviennent des quatre quadrants des planches originales (haut gauche, haut droite, bas gauche, bas droite). Elles sont recadrées autour du personnage avec jusqu'à 24 pixels de marge de sécurité afin de réduire les espaces blancs variables. Les sources n'ont pas été modifiées.

Les découpes `planche-*.png` ont un fond transparent, obtenu avec [tools/detour_cutouts.py](../../../../tools/detour_cutouts.py) : le blanc relié aux bords devient transparent, les grains de papier isolés sont retirés et les blancs intérieurs du dessin (yeux, reflets) sont conservés. Les zones crème peintes dans le dessin, comme l'intérieur de l'arc de l'archer, restent visibles. Pour une nouvelle découpe sur fond blanc :

```sh
python tools/detour_cutouts.py dossier/source assets/visuel/game/atlas-metiers
```

`atlas-metiers-chatons.png` garde son fond papier.

## Métiers proposés

Les noms ci-dessous décrivent les costumes et accessoires visibles. Ils servent de repères provisoires et ne définissent pas encore le canon des personnages.

| Planche source | Haut gauche | Haut droite | Bas gauche | Bas droite |
| --- | --- | --- | --- | --- |
| `ChatGPT Image 7 oct. 2025, 13_22_55.png` | Épéiste | Mage | Archer | Guerrier à la hache |
| `ChatGPT Image 7 oct. 2025, 13_23_59.png` | Alchimiste | Clerc | Voleur éclaireur | Chevalier |
| `ChatGPT Image 7 oct. 2025, 13_30_54.png` | Épéiste | Pirate | Barde | Explorateur |
| `ChatGPT Image 13 oct. 2025, 12_33_46.png` | Apothicaire | Tavernier | Barde | Chevalier aux potions |
| `ChatGPT Image 13 oct. 2025, 12_44_15.png` | Cartographe | Cuisinier | Forgeron | Apothicaire aventurier |

`Chat_001.png` est une copie exacte de la planche `ChatGPT Image 7 oct. 2025, 13_30_54.png`; elle n'est donc pas répétée.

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
