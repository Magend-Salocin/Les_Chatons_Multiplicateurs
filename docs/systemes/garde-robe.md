# Garde-robe du chaton

Le chaton du joueur est dessiné en SVG à partir de pièces : pelage, visage, vêtements, chapeau, objet. L'enfant les change dans l'onglet Chaton, « Ma garde-robe ». Les pièces sont décoratives : l'équipement de combat et la compétence du métier ne changent pas.

## Règles

- Un nouveau chaton reçoit la tenue de son métier (`JOB_LOOKS`). Ses pièces lui sont offertes, même quand elles sont payantes pour les autres.
- Une sauvegarde plus ancienne garde l'image de son métier jusqu'au premier changement, ou jusqu'à « Adopter ce style ».
- Une pièce payante s'essaie avant l'achat. Achetée, elle est portée tout de suite et reste dans la garde-robe.
- `player.look` contient l'apparence et `player.wardrobe` les achats (`"hat:pirate"`). Les deux suivent la sauvegarde exportée.

## Fichiers de `src/chaton/`

| Fichier | Rôle |
|---|---|
| `catalog.js` | Pièces, prix, tenues des métiers, contrôle d'une apparence |
| `base.js` | Couleurs, traits effilés, formes ombrées |
| `fur.js`, `face.js`, `clothes.js`, `gear.js` | Dessin des pièces |
| `drawings.js` | Assemblage, orientations et animations |
| `sprites.js` | Images pour `<img>` et canvas |
| `wardrobe.js` | Possession, essai et achat |
| `view.js`, `styles.css` | Page « Ma garde-robe » |

## Ajouter une pièce

1. Ajouter le choix dans `FIELDS` (`catalog.js`), avec `price` si elle se vend.
2. Ajouter son dessin sous le même identifiant : `HATS`, `HELD` ou `SHIELDS` dans `gear.js`, `COSTUMES`, `CAPES`, `NECKS` ou `SHOES` dans `clothes.js`.
3. Vérifier les quatre orientations dans [l'éditeur](../../tools/editeur-chaton/index.html). `turn(kit, …)` entoure un détail du devant : il disparaît de dos.

Un nouveau champ se place à la fin de `FIELDS` : `encode()` dépend de l'ordre.

## Reprendre le chaton dans un mini-jeu

`KittenDrawing.draw(look, options)` renvoie une image SVG.

| Option | Valeurs |
|---|---|
| `view` | `droite`, `face`, `gauche`, `dos` |
| `animation` | `idle`, `walk`, `attack`, `hurt`, `cheer`, `eat`, `cook`, `angry`, `sad` |
| `mood` | `happy`, `eating`, `sad`, `angry` : yeux et bouche passagers. Une animation choisit déjà la sienne |
| `prop` | Objet prêté par le mini-jeu, tenu à la place du sien : `cuillere` (`PROPS` dans `gear.js`) |
| `crop` | `bust` pour un personnage assis derrière une table |
| `pose.step` | De -1 à 1 : étape d'une course dessinée image par image |
| `tints`, `heldAngle` | Couleurs et inclinaison imposées par le jeu |
| `fragment` | Seulement le contenu, à placer dans un autre SVG |
| `parts` | Pièces d'un autre animal, de trois quarts seulement : utilisé par [l'outil des cartes](cartes-catalogue.md#dessin-dune-carte) |

- **SVG** : la Patrouille insère un fragment et déplace `.kitten-leg` et `.kitten-arm--held`.
- **Canvas** : la Livraison dessine les images de `KittenSprites.runFrames(look, "dos", 8)`.
- **HTML** : `GameViews.common.heroPortrait(player, options)` donne l'adresse d'une image, avec l'image du métier en secours.
- **Réactions** : `renderHero(player, animation)` pose le chaton dans la page, `reactHero(page, player, animation, durée)` le fait réagir puis reprendre son attitude. Les Croquettes et les Mosaïques s'en servent.
- **Page autonome** : ajouter `showsKitten: true` dans `launcher.js`. L'apparence arrive dans l'adresse (`chaton=`) et se lit avec `KittenCatalog.decode`.

## Autres personnages

Les clients et les employés de la Taverne sont dessinés avec les mêmes pièces. Leur tenue (`look`, dans `src/minijeux/taverne/data.js`) reste proche de leur portrait illustré. Les portraits illustrés des PNJ, ailleurs dans le jeu, ne changent pas.
