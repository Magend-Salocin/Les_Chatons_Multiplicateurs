# Le royaume des territoires

Partie de cartes contre un commerçant du village, ouverte depuis sa boutique une fois la quête « Sauveur du village » rendue (Roi des Souris battu). Le code fait foi : règles dans [src/minijeux/cartes/rules.js](../../src/minijeux/cartes/rules.js), écran dans [src/minijeux/cartes/view.js](../../src/minijeux/cartes/view.js), boucle dans [src/app.js](../../src/app.js) (`openCards`, `merchantTick`).

## Principe

Cinq lieux reliés par des chemins. Chaque tour, le chaton a 2 actions : poser une carte (un chat) sur un lieu à portée, déplacer un de ses chats vers un lieu voisin, ou récolter des croquettes. La main se remplit seule. Un lieu passe à celui qui atteint sa défense en dépassant l'adversaire. À la fin de chaque manche, les lieux tenus rapportent leurs points. Premier à 10 points, ou meilleur score après 6 manches. Une partie dure 3 à 4 manches, environ 5 minutes.

Quand une carte est choisie, chaque lieu à portée montre ce qu'elle donnerait : influence avant → après, sur la défense (« 2 → 4 (+2) / 2 »), en vert si le lieu serait pris, en jaune s'il le serait avec une bonne réponse.

Les calculs se tapent au clavier de pattes et reprennent les tables gagnées par le chaton (2 à 5 s'il n'en a aucune).

## Règles

| Élément | Règle |
|---|---|
| Lieux | Village (2 points, défense 2), Port (3, 4), Jardin (3, 5, produit 2), Arbre à Chat (4, 6), Trésor Royal (6, 8, ne produit rien). Le Trésor est à deux chemins du Village |
| Départ | 4 croquettes, 5 cartes chacun. Un chat de chaque camp au Village (2 contre 2 : neutre). Le chaton commence |
| Poser une carte | Coûte ses croquettes et 1 action. Lieux à portée : ceux où l'on a un chat ou que l'on tient, et leurs voisins |
| Déplacer | 1 action, un chat vers un lieu voisin |
| Récolter | 1 action, puis un calcul : juste, +3 croquettes ; faux, +1 |
| Main | Remplie à 5 cartes au début de chaque tour. Pioche vide : la défausse est mélangée ; défausse vide aussi : un nouveau jeu des 12 cartes |
| Influence | Somme des chats présents et de leurs bonus |
| Prise | Un lieu change de camp quand un joueur atteint sa défense et dépasse l'adversaire. Il reste tenu si les chats partent |
| Revenu | Au début de son tour : 2 croquettes + la production des lieux tenus (10 au plus) |
| Fin | 10 points, ou après la 6ᵉ manche. Égalité possible |

## Cartes

Un seul effet par famille : la famille dit ce que fait la carte. Les cartes ne diffèrent que par leur coût et leur influence (2, 3 ou 4 ; le coût égale l'influence). Chaque joueur a deux exemplaires des 12 cartes. Fiche de chaque carte : [cartes-catalogue.md](cartes-catalogue.md).

| Famille | Effet | Cartes |
|---|---|---|
| + Addition | Bonne réponse : +1 croquette | Milo, Mina, Brindille |
| × Multiplication | Bonne réponse : +2 influence | Pistache, Miaouline, Étoile |
| − Soustraction | Retire 1 influence au chat adverse le plus fort du lieu | Grisette, Ombre, Comtesse |
| ÷ Division | Peut aller jusqu'à deux chemins de ses chats | Partageur, Divina, Capitaine Barbe-Grise |

## Le commerçant

Il joue seul, une action toutes les 0,9 s pour que l'on voie ses coups. Ses prises sont annoncées en une seule notification à la fin de son tour. Il pose la carte qui prend un lieu ou s'en approche le plus (il s'appuie sur le même aperçu que le chaton) ; 3 fois sur 10 il joue un coup au hasard, et il réussit ses calculs 6 fois sur 10. Sinon il récolte. Sur 300 parties simulées, un joueur qui cherche à prendre des lieux gagne environ 2 fois sur 3, un joueur qui pose au hasard moins d'une fois sur 10.

## Récompense

Seule une victoire paie : 15 pièces la première fois contre ce commerçant, 6 ensuite (`player.cardWins`, par boutique). La partie n'est pas sauvegardée : quitter la boutique l'abandonne.
