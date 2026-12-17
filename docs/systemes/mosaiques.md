# La Grande Dépixelisation

Mini-jeu de l'Atelier des Mosaïques, au Village des Chatons, tenu par Rouille-Poil. Le code fait foi : règles dans [src/mosaic.js](../../src/mosaic.js), écran dans [src/views/mosaic.js](../../src/views/mosaic.js). Prototype d'origine : [poc/depixelisation_poc.html](../poc/depixelisation_poc.html).

## Principe

Sous chaque mosaïque se cache le portrait d'un habitant. Le chaton envoie des souris colorées qui mangent une croquette par pixel effacé. Chaque souris de la réserve affiche sa charge sous forme de multiplication : « 2 × 8 » porte 16 croquettes. Le calcul se fait au moment du choix : « il reste 32 pixels rouges, j'envoie 2 × 8 et 2 × 8 ».

## Règles

| Élément | Règle |
|---|---|
| Mosaïque | 10 × 10 pixels, entourée d'un anneau de terriers vides où circulent les souris |
| Réserve | Propre à chaque mosaïque : 2 à 4 souris par couleur, chacune avec sa charge `a × b`, triées de la plus petite à la plus grande |
| Terriers | 4 au plus sur le plateau. Une souris entre par le coin de son terrier |
| Envoi | À tout moment, même pendant que les autres travaillent, s'il reste un terrier libre et des pixels de sa couleur |
| Déplacement | Automatique, une case par tour, uniquement sur les cases vides. Tout pixel bloque le passage, même de sa couleur |
| Cible | Le pixel de sa couleur le plus proche par un chemin libre |
| Action | Un pixel retiré par tour, depuis une case voisine, contre une croquette |
| Après un pixel | La souris reste sur place et cherche le suivant (règle A) |
| Retour | Une souris rentre pour de bon quand elle n'a plus de croquette, ou quand sa couleur est terminée. Les croquettes qu'elle porte encore sont alors gaspillées |
| Plus de souris | Si toutes les souris sont rentrées et qu'il reste des pixels, la partie se met en pause : le chaton envoie la suite |
| Blocage | Si aucune souris du plateau ne peut agir, la partie se met en pause. Le chaton rappelle une souris qui attend |
| Rappel | En pause seulement. La souris retourne dans la réserve avec ses croquettes (« reste 5 ») et pourra ressortir |
| Victoire | Tous les pixels sont retirés : le portrait apparaît en entier |

Les souris agissent pendant le même tour, l'une après l'autre. Un tour dure 280 ms. Pendant la partie, l'écran indique pour chaque couleur les pixels restants et les croquettes en route, et pour chaque terrier la charge, le reste et l'action de la souris.

On ne peut pas perdre : chaque couleur a assez de croquettes dans sa réserve, et seules les croquettes d'une couleur terminée sont gaspillées. L'enjeu est la précision, récompensée en or.

## Portrait caché

Chaque case effacée dévoile sa part du portrait, découpé en 10 × 10 carrés. Les cases sans pixel restent couvertes jusqu'à la fin, pour ne pas révéler le dessin. Une mosaïque terminée affiche son portrait dans la liste des mosaïques.

Les portraits sont des WebP carrés 400 × 400 sur fond crème, fabriqués depuis les découpes de `assets/visuel/game/atlas-metiers` par [tools/mosaic_portraits.py](../../tools/mosaic_portraits.py), qui lit les noms dans `src/mosaic.js`. Après un changement de portrait :

```sh
python tools/mosaic_portraits.py
```

## Les 10 mosaïques

Chaque mosaïque est une liste de blocs rectangulaires sans chevauchement. Pour chaque couleur, la réserve contient au moins une combinaison exacte. La plupart des souris utilisent la table du niveau ; quelques petites couleurs (6 ou 9 pixels) utilisent d'autres tables.

| # | Mosaïque | Table | Couleurs | Portrait caché | Particularité |
|---|---|---|---|---|---|
| 1 | Le Coussin | 2 | 3 | Tavernier Moustache | Le centre jaune attend qu'un côté s'ouvre |
| 2 | La Pelote de Milo | 3 | 3 | Milo le tricoteur | Le centre rouge est entouré |
| 3 | Le Poisson de Mina | 4 | 4 | Mina la poissonnière | Couleurs groupées |
| 4 | La Tasse de lait | 5 | 4 | l'Apothicaire | Couleurs groupées |
| 5 | Le Chapeau perdu | 6 | 4 | Professeure Miaouline | Bandes de couleurs mêlées |
| 6 | La Clochette | 7 | 4 | le Barde | Le jaune est enfermé |
| 7 | Le Fromage | 8 | 4 | l'Explorateur | Deux zones séparées |
| 8 | Le Blason du village | 9 | 4 | Brindille la forgeronne | Toutes les couleurs sont des multiples de 9 |
| 9 | La Carte du Port | 10 | 5 | Bernique la marchande | Le violet est enfermé : l'envoyer trop tôt bloque un terrier |
| 10 | Le Portrait du Roi des Souris | Révision | 5 | Capitaine Barbe-Grise | Tables mélangées |

Ouverture : une mosaïque s'ouvre quand sa table est gagnée (classe ou Trésor Royal). Le portrait du Roi s'ouvre après la Carte du Port.

## Or

| Part | Montant |
|---|---|
| Base | 10 + 2 × numéro de la mosaïque (12 à 30) |
| Croquettes pile | +2 par couleur terminée sans croquette gaspillée (jusqu'à +10) |
| Souris jamais bloquées | +5 |
| Mosaïque déjà terminée | Total divisé par deux, arrondi au-dessus, comme l'or des donjons |

Exemple : Le Coussin réussi la première fois avec 2 × 8 + 2 × 8 en rouge, 2 × 8 en bleu, 2 × 4 + 2 × 4 en jaune, sans blocage : 12 + 6 + 5 = 23 pièces. Rejoué : 12 pièces.

La quête du jour « Mosaïque du jour » (15 pièces) demande de terminer une mosaïque.

## Sauvegarde

`player.completedMosaics` compte les réussites par mosaïque. Une partie en cours n'est pas sauvegardée : quitter l'atelier l'abandonne.

## Vérification automatique

Les tests vérifient pour chaque mosaïque que les blocs ne se chevauchent pas, que le portrait existe, que chaque couleur a une combinaison exacte, que la moitié au moins des souris utilise la table du niveau, et qu'une partie jouée avec les combinaisons exactes se termine sans croquette gaspillée. D'autres tests couvrent les croquettes, le gaspillage, le rappel et le blocage.
