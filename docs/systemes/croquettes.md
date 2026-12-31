# La Pluie de Croquettes

Jeu classique de pièces qui tombent, où chaque carré est une croquette. Il se joue dans deux villages :

- la Réserve de Croquettes (Village des Chatons), tenue par Mamie Mitaine, ouverte dès le début ;
- le Grenier du Moulin (Collines des Moulins), tenu par Gustave, plus rapide.

Le code fait foi : règles dans [rules.js](../../src/minijeux/croquettes/rules.js), partie en cours dans [play.js](../../src/minijeux/croquettes/play.js), dessin dans [board.js](../../src/minijeux/croquettes/board.js), écrans dans [view.js](../../src/minijeux/croquettes/view.js).

## Règles

| Élément | Règle |
|---|---|
| Gamelle | 10 colonnes, 20 lignes, plus 2 lignes cachées en haut où arrivent les pièces |
| Pièces | Les 7 pièces de 4 croquettes, tirées d'un sac mélangé : chacune sort une fois avant qu'une autre revienne |
| Rotation | Rotation standard (SRS) : contre un mur ou une croquette, la pièce se décale si une place est libre |
| Pose | 0,5 s après avoir touché le fond. Bouger la pièce relance ce délai, 15 fois au plus |
| Ligne pleine | Un chat la mange (0,38 s), puis les lignes du dessus descendent |
| Réserve | Met la pièce de côté ou l'échange, une fois par pièce |
| Aides | Contour de l'endroit où la pièce va tomber, trois prochaines pièces affichées |
| Points | 100, 300, 500 ou 800 pour 1 à 4 lignes, multipliés par la vitesse. +1 par ligne descendue, +2 par ligne lâchée |
| Défaite | La pièce suivante n'a plus de place, ou une pièce se pose entièrement au-dessus de la gamelle |

Chaque pièce a sa couleur et sa forme de croquette (poisson, cœur, étoile, feuille, anneau, triangle, trèfle) : la couleur n'est jamais le seul repère.

Il n'y a pas de calcul à résoudre. L'écran de fin rappelle seulement la multiplication : « 15 lignes × 10 croquettes = 150 croquettes mangées ».

## Commandes

| Action | Doigt | Clavier |
|---|---|---|
| Déplacer | Glisser sur la gamelle, ou pattes ← → | ← → |
| Tourner | Toucher la gamelle, ou patte ↻ | ↑ ou X (Z ou W dans l'autre sens) |
| Descendre | Glisser lentement vers le bas, ou patte ↓ | ↓ |
| Lâcher | Geste rapide vers le bas, ou patte ⤓ | Espace |
| Réserve | Toucher « Réserve » | C ou Maj |
| Pause | Bouton « Pause » | P ou Échap |

Changer d'onglet ou d'application met la partie en pause.

## Niveaux

Le premier niveau de chaque village est ouvert, les autres s'ouvrent un par un. La partie sans fin est toujours ouverte. La vitesse est fixe pendant un niveau : 1 s par ligne à la vitesse 1, environ 0,35 s à la vitesse 5.

| Village des Chatons | Objectif | Vitesse |
|---|---|---|
| La première gamelle | 5 lignes | 1 |
| Le goûter des chatons | 8 lignes | 1 |
| Les croquettes brûlées | Nettoyer 3 lignes brûlées | 1 |
| Deux d'un coup | 3 fois 2 lignes d'un coup | 2 |
| Les souris farceuses | 10 lignes, souris toutes les 10 pièces | 2 |
| Le grand bol | 15 lignes | 3 |
| La fournée ratée | Nettoyer 5 lignes brûlées | 3 |
| Le banquet du village | 20 lignes | 4 |
| La gamelle sans fond | Sans fin | 1, puis +1 toutes les 10 lignes (12 au plus) |

| Collines des Moulins | Objectif | Vitesse |
|---|---|---|
| Le sac de farine | 12 lignes | 3 |
| Le four trop chaud | Nettoyer 6 lignes brûlées | 3 |
| Trois d'un coup | 2 fois 3 lignes d'un coup | 3 |
| Les souris du grenier | 14 lignes, souris toutes les 8 pièces | 3 |
| Le vent dans les ailes | 20 lignes | 5 |
| La cheminée bouchée | Nettoyer 8 lignes brûlées | 4 |
| Quatre d'un coup | 1 fois 4 lignes d'un coup | 4 |
| Le Grand Silo | 30 lignes, souris toutes les 12 pièces | 5 |
| Le silo sans fond | Sans fin | 4, puis +1 toutes les 10 lignes (12 au plus) |

- Lignes brûlées : elles attendent au fond, avec un seul trou chacune, et se mangent comme les autres.
- Souris : elles poussent une ligne brûlée par en dessous, et tout le reste monte d'un cran.
- « D'un coup » : faire plus de lignes que demandé compte aussi.

## Or, quête et sauvegarde

- Niveau réussi : 10 pièces + 2 par numéro de niveau dans la liste des deux villages (12 pour le premier, 44 pour le Grand Silo), + 5 avec 4 lignes d'un coup. Moitié moins ensuite, arrondi au-dessus.
- Partie sans fin : 1 pièce toutes les 2 lignes, 25 au plus.
- Défaite : pas d'or, mais le record compte.
- Quête du jour « Croquettes du jour » : réussir un niveau, dans l'un ou l'autre village.
- `player.completedCroquettes` compte les réussites et `player.croquettesBest` garde le meilleur score de chaque niveau. Une partie en cours n'est pas sauvegardée.

## Vérification automatique

`node --test tests/croquettes.test.js` : sac, rotations, lignes, pose, réserve, objectifs, souris, vitesse, ouverture des niveaux et or. Un robot termine chaque niveau de lignes ou de croquettes brûlées avec trois tirages. Il pose les pièces sans limite de temps : il prouve que les niveaux sont faisables, pas qu'ils sont faciles à leur vitesse.
