# La Grande Dépixelisation

Mini-jeu de l'Atelier des Mosaïques, au Village des Chatons, tenu par Rouille-Poil. Le code fait foi : règles dans [src/mosaic.js](../../src/mosaic.js), écran dans [src/views/mosaic.js](../../src/views/mosaic.js). Prototype d'origine : [poc/depixelisation_poc.html](../poc/depixelisation_poc.html).

## Règles

| Élément | Règle |
|---|---|
| Mosaïque | 10 × 10 pixels, entourée d'un anneau de terriers vides où circulent les souris |
| Réserve | 20 souris : 5 rouges, 5 bleues, 4 vertes, 4 jaunes, 2 violettes |
| Équipe | 4 souris au plus, plusieurs de la même couleur possibles |
| Entrée | Une souris par coin de l'anneau, un coin par place de l'équipe |
| Déplacement | Automatique, une case par tour, uniquement sur les cases vides. Tout pixel bloque le passage, même de sa couleur |
| Cible | Le pixel de sa couleur le plus proche par un chemin libre |
| Action | Un pixel retiré par tour, depuis une case voisine |
| Après un pixel | La souris reste sur place et cherche le suivant (règle A) |
| Attente | Une souris sans cible accessible attend et recalcule à chaque tour |
| Blocage | Si aucune souris ne peut agir et qu'il reste des pixels, la partie se met en pause et indique les couleurs manquantes |
| Pause | L'équipe peut être changée. Une nouvelle souris entre par le coin de sa place |
| Victoire | Tous les pixels sont retirés |

Les quatre souris agissent pendant le même tour, l'une après l'autre. Un tour dure 280 ms.

## Déroulement

1. Compter : 3 blocs de la mosaïque sont entourés tour à tour. Le chaton donne le nombre de pixels (`rangées × pixels par rangée`). Une erreur affiche la correction et ne bloque pas la suite.
2. Choisir l'équipe dans la réserve.
3. Lancer et observer. Pause et reprise à tout moment.
4. Récompense.

## Les 10 mosaïques

Chaque mosaïque est une liste de blocs rectangulaires sans chevauchement. Les questions portent sur les blocs dont un côté vaut la table du niveau. Pour la révision, elles portent sur les blocs d'au moins 2 × 2.

| # | Mosaïque | Table | Couleurs | Particularité |
|---|---|---|---|---|
| 1 | Le Coussin | 2 | 3 | Le centre jaune attend qu'un côté s'ouvre |
| 2 | La Pelote de Milo | 3 | 3 | Le centre rouge est entouré |
| 3 | Le Poisson de Mina | 4 | 4 | Couleurs groupées |
| 4 | La Tasse de lait | 5 | 4 | Couleurs groupées |
| 5 | Le Chapeau perdu | 6 | 4 | Bandes de couleurs mêlées |
| 6 | La Clochette | 7 | 4 | Le jaune est enfermé, attentes |
| 7 | Le Fromage | 8 | 4 | Deux zones séparées |
| 8 | Le Blason du village | 9 | 4 | Beaucoup de pixels, plusieurs couleurs à ouvrir |
| 9 | La Carte du Port | 10 | 5 | 5 couleurs : il faut remplacer une souris |
| 10 | Le Portrait du Roi des Souris | Révision | 5 | 5 couleurs, tables mélangées |

Ouverture : une mosaïque s'ouvre quand sa table est gagnée (classe ou Trésor Royal). Le portrait s'ouvre après la Carte du Port.

Avec 5 couleurs, l'équipe ne peut pas tout couvrir d'un coup. Pour garder le bonus, le joueur met en pause dès qu'une souris a fini et la remplace par la couleur manquante, avant que toute l'équipe soit bloquée.

## Or

| Part | Montant |
|---|---|
| Base | 10 + 2 × numéro de la mosaïque (12 à 30) |
| Comptage | +2 par bonne réponse (jusqu'à +6) |
| Équipe jamais bloquée | +5 |
| Mosaïque déjà terminée | Total divisé par deux, arrondi au-dessus, comme l'or des donjons |

Exemple : Le Coussin réussi la première fois, 3 bonnes réponses, sans blocage : 12 + 6 + 5 = 23 pièces. Rejoué : 12 pièces.

La quête du jour « Mosaïque du jour » (15 pièces) demande de terminer une mosaïque.

## Sauvegarde

`player.completedMosaics` compte les réussites par mosaïque. Une partie en cours n'est pas sauvegardée : quitter l'atelier l'abandonne.

## Vérification automatique

Un test simule chaque mosaïque avec une équipe qui couvre ses couleurs et remplace une souris en cas de blocage. Il vérifie que la mosaïque se termine, que seules les mosaïques à 5 couleurs bloquent, que les blocs ne se chevauchent pas et que chaque niveau a au moins 3 questions sur sa table.
