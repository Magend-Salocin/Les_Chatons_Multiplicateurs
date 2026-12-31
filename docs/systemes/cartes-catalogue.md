# Catalogue des cartes

Les 102 cartes du royaume des territoires. Les règles de la partie, du paquet et de la vente sont dans [cartes.md](cartes.md). Le code fait foi : [catalog.js](../../src/minijeux/cartes/catalog.js).

## Lire une carte

| Élément | Sens |
|---|---|
| 💪 Influence | Ce que le chat apporte au lieu où il est posé |
| 🍗 Coût | Croquettes payées pour poser la carte. Le prix d'achat est de 10 pièces par croquette |
| Signe | La famille (+, ×, −, ÷) donne la couleur de la carte et le genre de son effet |
| Village et équipe | Ce qui relie les chats entre eux pour former une chaîne |

## Effets

L'influence est égale au coût, moins 1 pour les effets les plus forts.

| Effet | Famille | Texte | Influence |
|---|---|---|---|
| `snack` | + | Bonne réponse : +1 croquette. | coût |
| `feast` | + | Bonne réponse : +3 croquettes. | coût − 1 |
| `draw` | + | Bonne réponse : pioche 1 carte. | coût |
| `boost` | × | Bonne réponse : +2 influence. | coût |
| `double` | × | Bonne réponse : double son influence. | coût − 1 |
| `weaken` | − | Retire 1 influence au chat adverse le plus fort du lieu. | coût |
| `storm` | − | Retire 1 influence à chaque chat adverse du lieu. | coût − 1 |
| `steal` | − | Prend 1 croquette à l'adversaire. | coût |
| `far` | ÷ | Peut aller jusqu'à deux chemins de tes chats. | coût |
| `share` | ÷ | Donne +1 influence à chacun de tes autres chats du lieu. | coût − 1 |

Les calculs reprennent les tables gagnées par le chaton (2 à 5 s'il n'en a aucune). Une mauvaise réponse annule seulement l'effet : le chat reste posé avec son influence de base.

## Équipes

| Équipe | Cartes |
|---|---|
| 🔨 Artisans | 13 |
| ⚓ Marins | 8 |
| 🥖 Cuisiniers | 12 |
| 🎓 Savants | 11 |
| 🧭 Explorateurs | 12 |
| ⚔️ Aventuriers | 10 |
| 🐭 Souris (monstres) | 13 |
| 💰 Chapardeurs (monstres) | 11 |
| 🗿 Gardiens (monstres) | 12 |

## Cartes de départ

| Carte | Famille | 🍗 Coût | 💪 Influence | Village | Équipe | Effet |
|---|---|---|---|---|---|---|
| 🧶 Milo tricoteur | + | 2 | 2 | Chatons | Artisans | Bonne réponse : +1 croquette. |
| 🐟 Mina poissonnière | + | 2 | 2 | Chatons | Cuisiniers | Bonne réponse : +1 croquette. |
| 🔨 Brindille forgeronne | + | 3 | 3 | Chatons | Artisans | Bonne réponse : +1 croquette. |
| 🐈 Pistache la coursière | × | 2 | 2 | Chatons | Explorateurs | Bonne réponse : +2 influence. |
| 📚 Professeure Miaouline | × | 3 | 3 | Chatons | Savants | Bonne réponse : +2 influence. |
| 🌟 Étoile des Pelotes | × | 4 | 4 | Montagnes | Aventuriers | Bonne réponse : +2 influence. |
| 🐈‍⬛ Grisette rusée | − | 2 | 2 | Forêt | Chapardeurs | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🌙 Ombre moustachue | − | 3 | 3 | Biblio | Chapardeurs | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🎀 Comtesse Griffe-Douce | − | 4 | 4 | Épave | Aventuriers | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🍰 Partageur moustachu | ÷ | 2 | 2 | Collines | Cuisiniers | Peut aller jusqu'à deux chemins de tes chats. |
| 🧠 Divina la sage | ÷ | 3 | 3 | Biblio | Savants | Peut aller jusqu'à deux chemins de tes chats. |
| ⚓ Capitaine Barbe-Grise | ÷ | 4 | 4 | Port | Marins | Peut aller jusqu'à deux chemins de tes chats. |

## Mina la poissonnière (Village des Chatons)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🥖 Biscotte la boulangère | + | 3 | 2 | Cuisiniers | Bonne réponse : +3 croquettes. |
| 🍺 Tavernier Moustache | ÷ | 4 | 3 | Cuisiniers | Donne +1 influence à chacun de tes autres chats du lieu. |
| 🐦 Pie chapardeuse | − | 3 | 3 | Chapardeurs | Prend 1 croquette à l'adversaire. |
| 🍲 Ragoût le cuistot | + | 1 | 1 | Cuisiniers | Bonne réponse : +1 croquette. |
| 🗡️ Fine-Lame l'épéiste | × | 1 | 1 | Aventuriers | Bonne réponse : +2 influence. |
| 🎣 Sardinette la pêcheuse | + | 2 | 2 | Marins | Bonne réponse : pioche 1 carte. |

## Milo le tricoteur (Village des Chatons)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🧤 Mamie Mitaine | ÷ | 3 | 2 | Artisans | Donne +1 influence à chacun de tes autres chats du lieu. |
| 🎶 Ritournelle le barde | + | 3 | 3 | Explorateurs | Bonne réponse : pioche 1 carte. |
| 🐭 Souris voleuse | − | 2 | 2 | Souris | Prend 1 croquette à l'adversaire. |
| 🔮 Azur le mage | × | 4 | 3 | Aventuriers | Bonne réponse : double son influence. |
| 🧵 Bobine l'apprentie | + | 1 | 1 | Artisans | Bonne réponse : +1 croquette. |
| 🎨 Souris des mosaïques | − | 1 | 1 | Souris | Retire 1 influence au chat adverse le plus fort du lieu. |

## Brindille la forgeronne (Village des Chatons)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| ⚒️ Enclume l'apprenti | × | 3 | 3 | Artisans | Bonne réponse : +2 influence. |
| 👑 Roi des Souris | − | 5 | 4 | Souris | Retire 1 influence à chaque chat adverse du lieu. |
| 🪓 Hachette la brave | × | 5 | 4 | Aventuriers | Bonne réponse : double son influence. |
| 🛡️ Bouclier le chevalier | − | 5 | 5 | Aventuriers | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🍞 Plateau le serveur | ÷ | 1 | 1 | Cuisiniers | Peut aller jusqu'à deux chemins de tes chats. |
| 🎩 Souris au chapeau | ÷ | 2 | 2 | Souris | Peut aller jusqu'à deux chemins de tes chats. |

## Bernique la marchande (Port des Moustaches)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🐚 Bernique la marchande | + | 4 | 3 | Cuisiniers | Bonne réponse : +3 croquettes. |
| ⚓ Matelot Bigorneau | + | 2 | 2 | Marins | Bonne réponse : pioche 1 carte. |
| 🦀 Crabe pinceur | − | 3 | 3 | Chapardeurs | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🕊️ Mouette rieuse | − | 2 | 2 | Chapardeurs | Prend 1 croquette à l'adversaire. |
| 🏴‍☠️ Tricorne le pirate | × | 4 | 4 | Marins | Bonne réponse : +2 influence. |
| 🦪 Perlette la plongeuse | + | 2 | 2 | Explorateurs | Bonne réponse : +1 croquette. |

## Cordage le voilier (Port des Moustaches)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| ⛵ Cordage le voilier | ÷ | 3 | 2 | Marins | Donne +1 influence à chacun de tes autres chats du lieu. |
| 🦞 Capitaine Pince-d'Or | − | 5 | 4 | Gardiens | Retire 1 influence à chaque chat adverse du lieu. |
| 🗺️ Boussole la cartographe | ÷ | 3 | 3 | Explorateurs | Peut aller jusqu'à deux chemins de tes chats. |
| 🪢 Ficelle la cordière | + | 1 | 1 | Artisans | Bonne réponse : pioche 1 carte. |
| 🔭 Vigie du grand mât | ÷ | 1 | 1 | Marins | Peut aller jusqu'à deux chemins de tes chats. |
| 🪝 Souris de quai | − | 3 | 3 | Souris | Prend 1 croquette à l'adversaire. |

## Coquillette la cuisinière (Épave du Grand Thon)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🫖 Coquillette la cuisinière | + | 3 | 2 | Cuisiniers | Bonne réponse : +3 croquettes. |
| 🐙 Octave le Gardien | − | 6 | 5 | Gardiens | Retire 1 influence à chaque chat adverse du lieu. |
| 🦑 Petit Poulpe | − | 1 | 1 | Gardiens | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🛟 Moussaillon curieux | × | 1 | 1 | Marins | Bonne réponse : +2 influence. |
| 🐡 Bulle le poisson-lune | − | 4 | 4 | Chapardeurs | Prend 1 croquette à l'adversaire. |
| 🥄 Louche le cambusier | + | 3 | 3 | Cuisiniers | Bonne réponse : +1 croquette. |

## Boulon le scaphandrier (Épave du Grand Thon)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🤿 Boulon le scaphandrier | ÷ | 4 | 4 | Explorateurs | Peut aller jusqu'à deux chemins de tes chats. |
| 🚢 Père Hublot | ÷ | 4 | 3 | Marins | Donne +1 influence à chacun de tes autres chats du lieu. |
| 🛢️ Souris de cale | + | 2 | 2 | Souris | Bonne réponse : pioche 1 carte. |
| 🌊 Hippolyte l'hippocampe | × | 2 | 2 | Gardiens | Bonne réponse : +2 influence. |
| 🌘 Feutrée l'éclaireuse | − | 3 | 3 | Explorateurs | Prend 1 croquette à l'adversaire. |
| 🔧 Soudure la réparatrice | + | 2 | 2 | Artisans | Bonne réponse : +1 croquette. |

## Farinette la boulangère (Collines des Moulins)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🥞 Farinette la boulangère | + | 5 | 4 | Cuisiniers | Bonne réponse : +3 croquettes. |
| 🌾 Gustave le meunier | ÷ | 3 | 2 | Cuisiniers | Donne +1 influence à chacun de tes autres chats du lieu. |
| 🪛 Mulot Tournevis | − | 3 | 3 | Souris | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🌻 Épi le glaneur | + | 1 | 1 | Explorateurs | Bonne réponse : +1 croquette. |
| 🥐 Souris des farines | × | 1 | 1 | Souris | Bonne réponse : +2 influence. |
| 🐦‍⬛ Corbeau des blés | − | 3 | 3 | Chapardeurs | Prend 1 croquette à l'adversaire. |

## Mécano Miaou (Collines des Moulins)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| ⚙️ Mécano Miaou | × | 4 | 3 | Artisans | Bonne réponse : double son influence. |
| 🔩 Rouille-Poil | + | 3 | 3 | Souris | Bonne réponse : pioche 1 carte. |
| 😾 Grand Grincheux | − | 6 | 6 | Gardiens | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🌀 Ressort le bricoleur | × | 2 | 2 | Artisans | Bonne réponse : +2 influence. |
| 🎏 Girouette la rêveuse | ÷ | 2 | 2 | Explorateurs | Peut aller jusqu'à deux chemins de tes chats. |
| ⚗️ Fiole l'alchimiste | × | 3 | 2 | Savants | Bonne réponse : double son influence. |

## Père Sureau le jardinier (Forêt Interdite)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🌼 Père Sureau le jardinier | + | 4 | 3 | Savants | Bonne réponse : +3 croquettes. |
| 🍃 Sylve la gardienne | ÷ | 5 | 4 | Gardiens | Donne +1 influence à chacun de tes autres chats du lieu. |
| 🌿 Gardien Mousseux | − | 6 | 5 | Gardiens | Retire 1 influence à chaque chat adverse du lieu. |
| 🌱 Verveine l'herboriste | + | 2 | 2 | Savants | Bonne réponse : +1 croquette. |
| 🥕 Racinette des bois | − | 2 | 2 | Gardiens | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🍄 Souris des racines | + | 1 | 1 | Souris | Bonne réponse : pioche 1 carte. |

## Filou le renard (Forêt Interdite)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🦊 Filou le renard | − | 4 | 4 | Chapardeurs | Prend 1 croquette à l'adversaire. |
| 🐿️ Écureuil chapardeur | + | 2 | 2 | Chapardeurs | Bonne réponse : pioche 1 carte. |
| 🦔 Hérisson grognon | − | 4 | 4 | Gardiens | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🏹 Fléchette l'archère | ÷ | 3 | 3 | Aventuriers | Peut aller jusqu'à deux chemins de tes chats. |
| 🪵 Copeau le menuisier | × | 3 | 3 | Artisans | Bonne réponse : +2 influence. |
| 🎒 Baroud l'explorateur | × | 3 | 2 | Explorateurs | Bonne réponse : double son influence. |

## Flocon (Montagnes des Bâtisseurs)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| ❄️ Flocon la chèvre | ÷ | 5 | 5 | Explorateurs | Peut aller jusqu'à deux chemins de tes chats. |
| 🐏 Bélier têtu | × | 5 | 5 | Gardiens | Bonne réponse : +2 influence. |
| 🧀 Fondue la fromagère | + | 4 | 3 | Cuisiniers | Bonne réponse : +3 croquettes. |
| ⛄ Souris des neiges | − | 2 | 2 | Souris | Prend 1 croquette à l'adversaire. |
| 🌸 Edelweiss la botaniste | + | 1 | 1 | Savants | Bonne réponse : +1 croquette. |
| 🧺 Panier le secouriste | ÷ | 4 | 3 | Aventuriers | Donne +1 influence à chacun de tes autres chats du lieu. |

## Papi Rabot (Montagnes des Bâtisseurs)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🪚 Papi Rabot | ÷ | 5 | 4 | Artisans | Donne +1 influence à chacun de tes autres chats du lieu. |
| 🧰 Marmottes bâtisseuses | + | 5 | 4 | Artisans | Bonne réponse : +3 croquettes. |
| 🪨 Maître Rocaille | − | 4 | 4 | Artisans | Retire 1 influence au chat adverse le plus fort du lieu. |
| 🐐 Rocambole le Gardien | × | 6 | 5 | Gardiens | Bonne réponse : double son influence. |
| 🪶 Choucas des cimes | + | 3 | 3 | Chapardeurs | Bonne réponse : pioche 1 carte. |
| 🧗 Cordée la guide | × | 2 | 2 | Explorateurs | Bonne réponse : +2 influence. |

## Docteur Ronron (Grande Bibliothèque)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 🍵 Docteur Ronron | + | 3 | 2 | Savants | Bonne réponse : +3 croquettes. |
| 🌅 Aube la soigneuse | ÷ | 3 | 2 | Aventuriers | Donne +1 influence à chacun de tes autres chats du lieu. |
| 🧪 Baume le voyageur | + | 3 | 3 | Aventuriers | Bonne réponse : pioche 1 carte. |
| 🐛 Ver gourmand | − | 5 | 5 | Chapardeurs | Prend 1 croquette à l'adversaire. |
| ☕ Tisane l'infirmière | + | 3 | 3 | Savants | Bonne réponse : +1 croquette. |
| 🖋️ Souris d'encre | − | 2 | 2 | Souris | Retire 1 influence au chat adverse le plus fort du lieu. |

## Madame Page (Grande Bibliothèque)

| Carte | Famille | 🍗 Coût | 💪 Influence | Équipe | Effet |
|---|---|---|---|---|---|
| 📚 Madame Page | + | 4 | 4 | Savants | Bonne réponse : pioche 1 carte. |
| 🏮 Dame Sépia | − | 4 | 3 | Savants | Retire 1 influence à chaque chat adverse du lieu. |
| 👑 Roi des Souris aux Archives | × | 6 | 5 | Souris | Bonne réponse : double son influence. |
| 🪕 Refrain le conteur | × | 4 | 4 | Explorateurs | Bonne réponse : +2 influence. |
| 🕯️ Veilleuse des archives | ÷ | 4 | 4 | Gardiens | Peut aller jusqu'à deux chemins de tes chats. |
| ✒️ Plume la copiste | ÷ | 1 | 1 | Savants | Peut aller jusqu'à deux chemins de tes chats. |

La première carte de chaque commerçant est celle qu'il offre.

## Ajouter ou modifier une carte

1. Modifier `STARTERS` ou `SELLERS` dans `catalog.js` : `id`, `name`, `short` (12 caractères au plus), `icon`, `team`, `effect` (une clé de `EFFECTS`), et `cost`. L'influence et le texte viennent de l'effet.
2. Ajouter le personnage, au même identifiant, dans [personnages.js](../../tools/cartes/personnages.js), puis lancer `node tools/dessiner_cartes.js <id>`. L'image est écrite dans `src/minijeux/cartes/images/carte-<id>.svg`. Sans identifiant, les 102 cartes sont redessinées.
3. Mettre à jour ce catalogue, lancer `node --test tests/cartes.test.js` et vérifier l'équilibre avec `node tools/simuler_cartes.js`.

## Dessin d'une carte

Chaque image place un personnage devant le lieu où il vit. Ne pas modifier les SVG à la main : ils sont réécrits par l'outil.

| Fichier de `tools/cartes/` | Contenu |
| --- | --- |
| `personnages.js` | Pour chaque carte : lieu, tenue, objet tenu |
| `decors.js` | Les lieux, plusieurs par village (`SCENES`) |
| `objets.js` | Les objets tenus propres aux cartes ; ceux de la garde-robe se choisissent avec `held` dans la tenue |
| `animaux.js` | Les autres animaux : pièces posées sur le corps du chaton (`PARTS`) ou animal entier (`CREATURES`) |

Un chat utilise les pièces de la [garde-robe](garde-robe.md) :

```js
"mina": { scene: "marche", look: { fur: "roux", pattern: "tigre", costume: "salopette", costumeColor: "bleu", held: "poisson" } }
```

Un animal habillé ajoute `animal` (`mouse`, `fox`, `ram`…), et `fur` pour choisir ses couleurs. Un animal entier remplace `look` par `creature` (`bird`, `crab`, `octopus`…).

Le personnage occupe le milieu de l'image. Dans un décor, ce qui raconte le lieu va sur les côtés et en haut. Le personnage doit vivre dans un lieu du village indiqué dans `catalog.js`.
