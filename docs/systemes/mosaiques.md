# La Grande Dépixelisation

Mini-jeu de l'Atelier des Mosaïques, au Village des Chatons, tenu par Milo le tricoteur. Le code fait foi : règles dans [src/minijeux/mosaique/rules.js](../../src/minijeux/mosaique/rules.js), écran dans [src/minijeux/mosaique/view.js](../../src/minijeux/mosaique/view.js). Prototype d'origine : [poc/depixelisation_poc.html](../poc/depixelisation_poc.html).

## Principe

Sous chaque mosaïque se cache le portrait d'un habitant. Le chaton envoie des souris colorées qui mangent une croquette par pixel effacé. Chaque souris de la réserve affiche sa charge sous forme de multiplication : « 2 × 8 » porte 16 croquettes. Le calcul se fait au moment du choix : « il reste 32 pixels rouges, j'envoie 2 × 8 et 2 × 8 ».

## Règles

| Élément | Règle |
|---|---|
| Mosaïque | 10 × 10 pixels, entourée d'un anneau de terriers vides où circulent les souris |
| Réserve | Propre à chaque mosaïque : 2 à 4 souris par couleur, chacune avec sa charge `a × b`, triées de la plus petite à la plus grande |
| Terriers | 4 au plus sur le plateau, un par coin de l'anneau. Une souris entre par le coin de son terrier et le garde jusqu'à son retour |
| Envoi | À tout moment, même pendant que les autres travaillent, s'il reste un terrier libre et des pixels de sa couleur |
| Déplacement | Automatique, une case par tour, uniquement sur les cases vides. Tout pixel bloque le passage, même de sa couleur |
| Cible | Le pixel de sa couleur le plus proche par un chemin libre |
| Action | Un pixel retiré par tour, depuis une case voisine, contre une croquette |
| Après un pixel | La souris reste sur place et cherche le suivant (règle A) |
| Retour | Une souris rentre pour de bon quand elle n'a plus de croquette, ou quand sa couleur est terminée. Les croquettes qu'elle porte encore sont alors gaspillées |
| Attente | Si aucune souris ne peut agir et qu'un terrier est libre (ou que toutes les souris sont rentrées), la partie s'arrête. Envoyer une souris la relance |
| Défaite | Si les 4 terriers sont pris par des souris qui ne peuvent pas agir, elles sont coincées pour de bon : la mosaïque est perdue, sans or, et peut être retentée |
| Rappel | Impossible : une souris envoyée reste jusqu'à son retour |
| Victoire | Tous les pixels sont retirés : le portrait apparaît en entier |

Les souris agissent pendant le même tour, l'une après l'autre. Un tour dure 280 ms : les souris glissent d'une case à l'autre pendant ce temps (transition CSS de même durée). Le plateau est mis à jour sur place, sans être redessiné, pour que les animations ne repartent pas de zéro à chaque tour. Pendant la partie, l'écran indique pour chaque couleur les pixels restants et les croquettes en route, et pour chaque terrier la charge, le reste et l'action de la souris.

Chaque couleur a assez de croquettes dans sa réserve, et seules les croquettes d'une couleur terminée sont gaspillées. On perd donc seulement par un mauvais ordre : envoyer une couleur encore enfermée occupe un terrier. Exemple sur le Coussin : envoyer les 4 souris jaunes au départ fait perdre, car le jaune est entouré de rouge et de bleu.

## Animations et sons

| Moment | Animation | Son |
|---|---|---|
| Souris envoyée | Entre en rebondissant par son coin | Petit cri |
| Déplacement | Glisse d'une case à l'autre en se dandinant | |
| Pixel effacé | La souris grignote, le pixel rétrécit en tournant et dévoile son morceau de portrait | « Croc », une note de gamme pentatonique au hasard, une fois par tour |
| Souris qui attend | Bulle « ? » qui flotte, couleurs ternies, terrier orange | Deux notes qui montent quand la partie s'arrête |
| Retour au terrier | Tourbillonne et disparaît avec son bilan : ✓, ou −N croquettes gaspillées en rouge | |
| Couleur terminée | Message « Pixels rouges terminés ! » sur le plateau | Clochette |
| Victoire | La grille se referme, un reflet passe sur le portrait, le texte apparaît, l'or rebondit | Fanfare |
| Défaite | Le plateau tremble | Thème triste |

Chaque souris porte le nombre de croquettes qui lui restent. Une jauge par couleur montre la part de pixels effacés. La souris saute de la réserve à son terrier, chaque pixel mangé fait des miettes, et des confettis tombent quand la mosaïque est finie.

Le réglage « réduire les animations » du système les coupe toutes. Les sons sont dans [src/sound/effects/mosaique.js](../../src/sound/effects/mosaique.js) et suivent l'interrupteur des effets. L'atelier a sa propre musique, « L'atelier des souris » ([src/sound/soundtracks/atelier.js](../../src/sound/soundtracks/atelier.js)) : air malicieux en la mineur à 118 battements par minute, tic-tac de charleston et accords de boîte à musique sur les contretemps.

## Portrait caché

Chaque case effacée dévoile sa part du portrait, découpé en 10 × 10 carrés. Les cases sans pixel restent couvertes jusqu'à la fin, pour ne pas révéler le dessin. Une mosaïque terminée affiche son portrait dans la liste des mosaïques.

Les portraits sont des WebP carrés 400 × 400 sur fond crème, fabriqués depuis les découpes de `assets/visuel/game/atlas-metiers` par [tools/mosaic_portraits.py](../../tools/mosaic_portraits.py), qui lit les noms dans `src/minijeux/mosaique/rules.js`. Après un changement de portrait :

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
| 9 | La Carte du Port | 10 | 5 | Bernique la marchande | Le violet est enfermé : l'envoyer trop tôt occupe un terrier |
| 10 | Le Portrait du Roi des Souris | Révision | 5 | Capitaine Barbe-Grise | Tables mélangées |

Ouverture : une mosaïque s'ouvre quand sa table est gagnée (classe ou Trésor Royal). Le Coussin s'ouvre aussi dès que la quête « La pelote porte-bonheur » est rendue, pour qu'un nouveau chaton puisse jouer avant de gagner une table (`afterQuest` dans [src/minijeux/mosaique/rules.js](../../src/minijeux/mosaique/rules.js)). Le portrait du Roi s'ouvre après la Carte du Port.

## Mosaïques des autres villages (0.62.0)

Deux ateliers de plus, décrits dans `places` (`src/data.js`). Leurs mosaïques reprennent une mosaïque de l'Atelier vue dans un miroir, couleurs échangées (rouge → bleu → vert → jaune → rouge, violet inchangé) : chaque couleur garde ses pixels et ses souris, donc ses combinaisons exactes (`mirrorVariant` dans `rules.js`). Noms et portraits provisoires.

| Atelier | Ouvert par | Mosaïque | D'après | Table |
|---|---|---|---|---|
| Atelier des Hublots (Épave, Père Hublot) | chapitre 1 de l'Épave | Le Hublot du Grand Thon | Le Chapeau perdu | 6 |
| | | La Cale aux caisses | La Clochette | 7 |
| Atelier des Vitraux (Bibliothèque, Dame Sépia) | chapitre 1 de la Bibliothèque | Le Vitrail des bâtisseurs | Le Blason du village | 9 |
| | | Le Vitrail d'Ariane | Le Portrait du Roi des Souris | révision, ouverte avec le chapitre |

La progression est commune : `completedMosaics` garde chaque mosaïque par son identifiant, quel que soit l'atelier.

## Or

| Part | Montant |
|---|---|
| Base | 10 + 2 × numéro de la mosaïque (12 à 30) |
| Croquettes pile | +3 par couleur terminée sans croquette gaspillée (jusqu'à +15) |
| Mosaïque perdue | Rien |
| Mosaïque déjà terminée | Total divisé par deux, arrondi au-dessus, comme l'or des donjons |

Exemple : Le Coussin réussi la première fois avec 2 × 8 + 2 × 8 en rouge, 2 × 8 en bleu, 2 × 4 + 2 × 4 en jaune, : 12 + 9 = 21 pièces. Rejoué : 11 pièces.

La quête du jour « Mosaïque du jour » (15 pièces) demande de terminer une mosaïque.

## Sauvegarde

`player.completedMosaics` compte les réussites par mosaïque. Une partie en cours n'est pas sauvegardée : quitter l'atelier l'abandonne.

## Vérification automatique

Les tests vérifient pour chaque mosaïque que les blocs ne se chevauchent pas, que le portrait existe, que chaque couleur a une combinaison exacte, que la moitié au moins des souris utilise la table du niveau, et qu'une partie jouée prudemment avec les combinaisons exactes (une souris ne sort que si elle peut avancer) se termine sans croquette gaspillée. D'autres tests couvrent les croquettes, le gaspillage, l'attente et la défaite.
