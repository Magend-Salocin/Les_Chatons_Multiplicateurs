# Plans des villages et du royaume

L'onglet Carte montre le plan du village. « Voyager » ouvre la carte du royaume, d'où partent tous les trajets.

| Fichier | Rôle |
|---|---|
| [map-drawings.js](../../src/views/map-drawings.js) | Outils de dessin SVG, bâtiments communs, décor du Village des Chatons, royaume |
| [map-villages.js](../../src/views/map-villages.js) | Bâtiments et décor des six autres villages, emplacement des lieux et chemins des sept villages |
| [map-walk.js](../../src/views/map-walk.js) | Marche du chaton le long des chemins |
| [village.js](../../src/views/village.js) | Plan du village (`renderVillageMap`) |
| [world-map.js](../../src/views/world-map.js) | Carte du royaume et fiche du village touché |

## Plan du village

1. Le premier toucher sur un lieu y envoie le chaton : il suit les chemins, avec un bruit de pattes (`pattes`).
2. À l'arrivée, une bulle s'affiche sur le lieu : « On entre ? », « On joue ? », « On explore ? » ou « On part ? ».
3. Le deuxième toucher ouvre le lieu.

- Le chaton attend devant le dernier lieu visité, ou sur la place. Ce lieu s'ouvre au premier toucher.
- Pendant la marche, les autres touchers sur la carte ne font rien.
- Si les animations sont réduites sur l'appareil, le chaton arrive tout de suite, sans bruit de pattes.
- Un lieu fermé n'apparaît pas.

## Modifier un village

Dans `map-villages.js` :

- `LAYOUTS` : la place centrale, puis pour chaque lieu `[x, y, largeur, chemin]`. `x` et `y` sont le pied du bâtiment sur une carte de 400 × 700. `chemin` (facultatif) donne les points de passage depuis la place. L'enseigne s'affiche sous le pied : laisser environ 30 unités avant le bâtiment du dessous.
- `BUILDINGS` : les bâtiments propres au village. À défaut, ceux de `map-drawings.js` sont utilisés. Une image de `PLACE_IMAGES` (`village.js`) passe avant les deux. Ces bâtiments servent aussi aux cartes de la place.
- `DRAWINGS` : le décor. Les chemins sont dessinés à partir de `LAYOUTS`. Ceux du Village des Chatons sont dessinés à part (`ROADS` dans `map-drawings.js`).

Un test vérifie que chaque lieu possible d'un village, même s'il ouvre plus tard, a son emplacement et un chemin vers tous les autres.

## Carte du royaume

- Toucher un village affiche sa fiche : lieux ouverts, nombre de lieux à découvrir, donjon (✓ s'il est terminé) et bouton « Partir ».
- Un village fermé est sous les nuages ; sa fiche dit comment l'ouvrir.
- Au départ, le chaton suit la route jusqu'au village avec son bruit de pattes, puis le village s'ouvre. Si les animations sont réduites sur l'appareil, le départ est immédiat.

La géographie suit [00-royaume.svg](../lore/map/00-royaume.svg).
