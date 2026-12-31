# Le royaume des territoires

Partie de cartes contre un commerçant, avec un paquet que le chaton construit lui-même, ouverte depuis sa boutique une fois la quête « Sauveur du village » rendue (Roi des Souris battu). Le code fait foi : règles dans [src/minijeux/cartes/rules.js](../../src/minijeux/cartes/rules.js), écran dans [src/minijeux/cartes/view.js](../../src/minijeux/cartes/view.js), cartes dans [catalog.js](../../src/minijeux/cartes/catalog.js), paquet et achats dans [collection.js](../../src/minijeux/cartes/collection.js), écran du paquet dans [album.js](../../src/minijeux/cartes/album.js), boucle dans [src/app.js](../../src/app.js) (`openCards`, `merchantTick`).

## Principe

Cinq lieux reliés par des chemins. Chaque tour, le chaton a 2 actions : poser une carte (un chat) sur un lieu à portée, déplacer un de ses chats vers un lieu voisin, ou récolter des croquettes. La main se remplit seule. Un lieu passe à celui qui atteint sa défense en dépassant l'adversaire. À la fin de chaque manche, les lieux tenus rapportent leurs points. Premier à 12 points, ou meilleur score après 6 manches. Une partie dure 3 à 4 manches, environ 5 minutes.

Quand une carte est choisie, chaque lieu à portée montre ce qu'elle donnerait : influence avant → après (« 2 → 4 (+2) ») et le verdict : « pris ! » en vert, « pris si juste » en jaune, sinon « encore N », ce qui manque pour atteindre la défense et dépasser l'adversaire. Le même aperçu sert à déplacer un chat ; un avertissement s'affiche si son départ donne le lieu au commerçant.

Les cinq cartes de la main tiennent dans la largeur de l'écran. Toucher une carte affiche son nom complet et son effet, même si elle est trop chère. À côté du score, « +N » indique les points que rapporteront les lieux tenus à la fin de la manche.

Les calculs se tapent au clavier de pattes et reprennent les tables gagnées par le chaton (2 à 5 s'il n'en a aucune).

## Effets visuels

[fx.js](../../src/minijeux/cartes/fx.js) compare la partie avant et après chaque rendu et anime les différences : carte qui vole jusqu'au lieu, influence et croquettes gagnées ou perdues, éclat de pattes quand un lieu est pris, étoiles de fin de manche vers le score, bannière de tour, confettis de victoire. Les effets sont muets, ne bloquent pas la partie et sont désactivés si l'appareil demande de réduire les animations.

## Règles

| Élément | Règle |
|---|---|
| Lieux | Village (2 points, défense 2), Port (3, 4), Jardin (3, 5, produit 2), Arbre à Chat (4, 6), Trésor Royal (6, 8, ne produit rien). Le Trésor est à deux chemins du Village |
| Départ | 4 croquettes, 5 cartes chacun. Un chat de chaque camp au Village (2 contre 2 : neutre). Le chaton commence |
| Poser une carte | Coûte ses croquettes et 1 action. Lieux à portée : ceux où l'on a un chat ou que l'on tient, et leurs voisins |
| Déplacer | 1 action, un chat vers un lieu voisin |
| Récolter | 1 action, puis un calcul : juste, +3 croquettes ; faux, +1. Impossible avec 10 croquettes |
| Main | Remplie à 5 cartes au début de chaque tour. Pioche vide : la défausse est mélangée ; défausse vide aussi : le joueur reprend son paquet complet |
| Influence | Somme des chats présents, de leurs bonus et de leurs chaînes |
| Prise | Un lieu change de camp quand un joueur atteint sa défense et dépasse l'adversaire. Il reste tenu si les chats partent, sauf si l'adversaire présent atteint alors la défense |
| Revenu | Au début de son tour : 2 croquettes + la production des lieux tenus (10 au plus) |
| Fin | 12 points, ou après la 6ᵉ manche. Égalité possible |

## Chaînes

Des chats différents du même village ou de la même équipe, réunis sur un lieu dans le même camp, forment une chaîne : chacun rapporte +1 influence, jusqu'à +4 par chaîne.

- Deux exemplaires de la même carte comptent pour un seul chat.
- Village et équipe comptent séparément : Milo et Brindille (Chatons et Artisans tous les deux) rapportent +4.
- Les monstres sont des équipes comme les autres : Souris, Chapardeurs, Gardiens.
- La chaîne se casse quand un chat part. L'aperçu d'un coup compte déjà les chaînes et les signale par 🔗.

## Cartes et paquet

Le paquet se construit sur la page du chaton, tuile « Mes cartes ». On touche une petite carte, sa fiche s'ouvre en bas de l'écran, et on l'ajoute ou la retire depuis la fiche. Sous chaque carte, un point par exemplaire possédé, plein s'il est dans le paquet. Trois vues : « Mon paquet », « Toutes » (la collection) et « Équipes » (les villages et équipes, pour préparer les chaînes). Une carte retirée garde sa fiche ouverte pour pouvoir la remettre.

Ouverte depuis une boutique, la page propose aussi de lancer la partie. La boutique garde « Jouer aux cartes » et « Cartes à vendre » ; si le paquet est incomplet, le premier bouton devient « Compléter mon paquet » et mène à la page du chaton.

102 cartes : 12 de départ et 6 par commerçant. Fiches, effets, villages et équipes : [cartes-catalogue.md](cartes-catalogue.md).

| Élément | Règle |
|---|---|
| Paquet | 24 cartes, deux exemplaires au plus de chacune. Une partie ne se lance pas avec un paquet incomplet ; « Compléter » le remplit tout seul |
| Départ | Les 12 cartes de départ, en deux exemplaires. Elles restent toujours possédées |
| Cadeau | Une victoire offre la première carte du commerçant, si le chaton ne l'a pas encore |
| Vente | Ouverte dès la première victoire contre ce commerçant. Prix : 10 pièces par croquette de coût (10 à 60) |
| Commerçant | Il joue ses 6 cartes en deux exemplaires et une fois chaque carte de départ. Une carte vendue reste dans son paquet |

Sauvegarde : `player.cardCollection` (exemplaires gagnés ou achetés) et `player.cardDeck` (exemplaires dans le paquet, vide pour le paquet de départ).

## Le commerçant

Il joue seul, une action toutes les 1,3 s, et chaque coup est décrit sous le plateau. Ses prises sont annoncées en une seule notification à la fin de son tour. Il pose la carte qui prend un lieu ou s'en approche le plus, en s'appuyant sur le même aperçu que le chaton. Sinon il récolte, ou finit son tour si sa réserve est pleine.

Il progresse d'un village à l'autre : 45 % de calculs justes et 35 % de coups au hasard au Village des Chatons, 63 % et 17 % à la Grande Bibliothèque.

## Équilibre

`node tools/simuler_cartes.js [parties] [justesse]` joue des parties contre un commerçant de chaque village, avec le paquet de départ et cinq paquets à thème. Cible : avec 80 % de bonnes réponses, le paquet de départ gagne environ une partie sur deux, et un bon paquet à thème 10 à 20 points de plus.

## Récompense

Seule une victoire paie : 30 pièces la première fois contre ce commerçant, 12 ensuite (`player.cardWins`, par boutique). La partie n'est pas sauvegardée : quitter la boutique l'abandonne.
