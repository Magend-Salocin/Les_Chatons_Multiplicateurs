# Catalogue des cartes

Toutes les cartes du royaume des territoires et le paquet joué. Les règles de la partie sont dans [cartes.md](cartes.md). Le code fait foi : `CARDS` et `FAMILIES` dans [src/minijeux/cartes/rules.js](../../src/minijeux/cartes/rules.js).

## Lire une carte

| Élément | Sens |
|---|---|
| 💪 Influence | Ce que le chat apporte au lieu où il est posé. Un lieu est pris quand l'influence atteint sa défense et dépasse celle de l'adversaire |
| 🍗 Coût | Croquettes payées pour poser la carte. Il est toujours égal à l'influence |
| Famille | Le signe (+, ×, −, ÷) dit ce que fait la carte. Toutes les cartes d'une famille ont le même effet |

## Familles

| Famille | Effet | Calcul | Quand la jouer |
|---|---|---|---|
| + Addition | +1 croquette | Oui, l'effet demande une bonne réponse | Pour poser une carte chère au tour suivant |
| × Multiplication | +2 influence au chat posé | Oui | Pour prendre un lieu dont la défense est juste au-dessus de la carte |
| − Soustraction | Retire 1 influence au chat adverse le plus fort du lieu | Non, automatique | Pour reprendre un lieu tenu par le commerçant |
| ÷ Division | Peut être posée jusqu'à deux chemins de ses chats | Non, automatique | Pour atteindre le Trésor ou un lieu éloigné sans déplacer ses chats |

Le calcul reprend les tables gagnées par le chaton (2 à 5 s'il n'en a aucune). Une mauvaise réponse annule seulement l'effet : le chat reste posé avec son influence de base.

## Les 12 cartes

| Carte | Famille | 🍗 Coût | 💪 Influence | Effet |
|---|---|---|---|---|
| 🧶 Milo tricoteur | + | 2 | 2 | Bonne réponse : +1 croquette |
| 🐟 Mina poissonnière | + | 2 | 2 | Bonne réponse : +1 croquette |
| 🔨 Brindille forgeronne | + | 3 | 3 | Bonne réponse : +1 croquette |
| 🐈 Pistache la coursière | × | 2 | 2 | Bonne réponse : +2 influence (4 au total) |
| 📚 Professeure Miaouline | × | 3 | 3 | Bonne réponse : +2 influence (5 au total) |
| 🌟 Étoile des Pelotes | × | 4 | 4 | Bonne réponse : +2 influence (6 au total) |
| 🐈‍⬛ Grisette rusée | − | 2 | 2 | −1 au chat adverse le plus fort du lieu |
| 🌙 Ombre moustachue | − | 3 | 3 | −1 au chat adverse le plus fort du lieu |
| 🎀 Comtesse Griffe-Douce | − | 4 | 4 | −1 au chat adverse le plus fort du lieu |
| 🍰 Partageur moustachu | ÷ | 2 | 2 | Portée de deux chemins |
| 🧠 Divina la sage | ÷ | 3 | 3 | Portée de deux chemins |
| ⚓ Capitaine Barbe-Grise | ÷ | 4 | 4 | Portée de deux chemins |

## Le paquet

Le chaton et le commerçant jouent le même paquet de 24 cartes : deux exemplaires de chacune des 12 cartes. Il n'y a pas encore de collection ni de construction de paquet.

| Coût | Cartes par paquet | Part |
|---|---|---|
| 2 | 10 (Milo, Mina, Pistache, Grisette, Partageur) | 42 % |
| 3 | 8 (Brindille, Miaouline, Ombre, Divina) | 33 % |
| 4 | 6 (Étoile, Comtesse, Capitaine) | 25 % |

Chaque famille compte 6 cartes. La main se remplit à 5 cartes au début de chaque tour. Quand la pioche est vide, la défausse est mélangée ; si la défausse est vide aussi, le joueur reçoit un nouveau jeu des 12 cartes, pour ne jamais rester sans main.

## Repères pour prendre un lieu

Influence d'une seule carte, sans autre chat sur le lieu :

| Lieu | Défense | Une carte suffit |
|---|---|---|
| Village | 2 | Toutes |
| Port | 4 | Les cartes à 4, ou une × à 2 avec une bonne réponse |
| Jardin | 5 | Une × à 3 ou 4 avec une bonne réponse |
| Arbre à Chat | 6 | Étoile des Pelotes avec une bonne réponse |
| Trésor Royal | 8 | Aucune : il faut au moins deux chats |

## Ajouter une carte

1. Ajouter une ligne à `CARDS` dans `rules.js` : `id`, `name`, `short` (nom affiché dans la main), `icon`, `family` (une clé de `FAMILIES`), `cost`, `inf` et `image` (portrait du personnage, ou dessin dans `src/minijeux/cartes/images/`).
2. Elle entre d'office dans le paquet des deux joueurs, en deux exemplaires (`DECK`).
3. Mettre à jour ce catalogue et lancer `node --test tests/game.test.js` : un test vérifie que chaque carte reprend le texte de sa famille.
