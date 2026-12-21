# Le royaume des territoires

Partie de cartes contre un commerçant du village, ouverte depuis sa boutique une fois la quête « Sauveur du village » rendue (Roi des Souris battu). Le code fait foi : règles dans [src/minijeux/cartes/rules.js](../../src/minijeux/cartes/rules.js), écran dans [src/minijeux/cartes/view.js](../../src/minijeux/cartes/view.js), boucle dans [src/app.js](../../src/app.js) (`openCards`, `merchantTick`).

## Principe

Sept lieux reliés par des chemins. Chaque tour, le chaton a 2 actions : poser une carte (un chat) sur un lieu à portée, déplacer un de ses chats vers un lieu voisin, piocher, ou récolter des croquettes. Un lieu passe à celui qui atteint sa défense en dépassant l'adversaire. À la fin de chaque manche, les lieux tenus rapportent leurs points. Premier à 15 points, ou meilleur score après 8 manches.

Les calculs se tapent au clavier de pattes et reprennent les tables gagnées par le chaton (2 à 5 s'il n'en a aucune).

## Règles

| Élément | Règle |
|---|---|
| Départ | 4 croquettes, 5 cartes chacun. Un chat de chaque camp au Village (2 contre 2 : neutre). Le chaton commence |
| Poser une carte | Coûte ses croquettes et 1 action. Lieux à portée : ceux où l'on a un chat ou que l'on tient, et leurs voisins (deux chemins pour Pistache et Capitaine Barbe-Grise) |
| Déplacer | 1 action, un chat vers un lieu voisin |
| Piocher | 1 action, 7 cartes au plus. Pioche vide : la défausse est mélangée |
| Récolter | 1 action, puis un calcul : juste, +3 croquettes ; faux, +1 |
| Influence | Somme des cartes présentes et de leurs bonus. +1 avec deux chats de la famille +, +1 avec deux chats de la famille ×, +1 pour un chat × sur l'Arbre à Chat |
| Prise | Un lieu change de camp quand un joueur atteint sa défense et dépasse l'adversaire. Il reste tenu si les chats partent |
| Revenu | Au début de son tour : 2 croquettes + la production des lieux tenus (10 au plus), et une carte si la main en a moins de 5 |
| Fin | 15 points, ou après la 8ᵉ manche. Égalité possible |

## Cartes

Chaque carte a un coût, une influence et un effet. « Bonne réponse » : le bonus demande un calcul juste au moment où la carte est posée.

| Effet | Cartes |
|---|---|
| +1 croquette (bonne réponse) | Mina, Grisette, Partageur |
| +2 influence (bonne réponse) | Professeure Miaouline ; Roi des Souris, sur le Trésor Royal seulement |
| +1 influence (bonne réponse) | Divina |
| +2 influence sur l'Arbre à Chat | Étoile des Pelotes |
| +1 à un de ses chats sur le lieu | Brindille |
| −1 ou −2 au chat adverse le plus fort du lieu | Ombre (1), Comtesse (2) |
| +2 points (bonne réponse) | Capitaine Pince-d'Or |
| Portée de deux chemins | Pistache, Capitaine Barbe-Grise |
| Aucun (famille +) | Milo |

## Le commerçant

Il joue seul, une action toutes les 0,9 s pour que l'on voie ses coups. Il pose la carte qui prend un lieu ou s'en approche le plus ; 3 fois sur 10 il joue un coup au hasard, et il réussit ses calculs 6 fois sur 10. Sinon il récolte (moins de 4 croquettes ou main pleine) ou pioche. Sur 300 parties simulées, un joueur qui cherche à prendre des lieux gagne environ 57 % du temps, un joueur qui pose au hasard environ 6 %.

## Récompense

Seule une victoire paie : 15 pièces la première fois contre ce commerçant, 6 ensuite (`player.cardWins`, par boutique). La partie n'est pas sauvegardée : quitter la boutique l'abandonne.
