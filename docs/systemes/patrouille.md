# La Patrouille du Chaton

Mini-jeu autonome : le chaton lancier court seul, dans le sens choisi, fonce dans les chapardeurs et finit devant un chef. Le code fait foi : règles dans [rules.js](../../src/minijeux/patrouille/rules.js), dessins SVG dans [drawings.js](../../src/minijeux/patrouille/drawings.js), écrans et boucle dans [game.js](../../src/minijeux/patrouille/game.js).

## Où y jouer

La Patrouille est un lieu de la place et de la carte du village, dès l'arrivée et sans quête à rendre. Son nom et son texte dans chaque village sont dans [launcher.js](../../src/minijeux/launcher.js). L'hôte, passé dans l'adresse (`hote=`), choisit la route.

| Village | Hôte | Tables | Chef |
|---|---|---|---|
| Village des Chatons | Tavernier Moustache | 2 et 3 | Groin-de-Foin |
| Épave du Grand Thon | Père Hublot | 4 et 5 | Groin-de-Sel |
| Forêt Interdite | Sylve la gardienne | 6 et 7 | Groin-de-Mousse |
| Montagnes des Bâtisseurs | Maître Rocaille | 8 et 9 | Groin-de-Roc |

Les tables sont celles que le chaton connaît déjà en arrivant, sauf au Village des Chatons, où il découvre celles de 2 et de 3. Ouverte seule dans un navigateur, la page joue la route du Village des Chatons. Les noms des chefs et les textes des hôtes sont provisoires.

## Une patrouille

1. **Courir** : le chaton court seul. Toucher la gauche ou la droite de la route (ou les flèches du clavier) choisit son sens. Reculer le met hors de portée et laisse la charge se recharger ; le chapardeur le suit et retrouve 3 % de sa vie par seconde. Bien reculer compense environ un niveau d'équipement, pas plus. Au départ de la route, il refait face.
2. **Se battre** : à chaque choc, il frappe d'abord, puis le chapardeur rend le coup et chacun recule. Un chapardeur battu ne rend pas le coup.
3. **Charger** : le bouton lance le chaton vers l'avant pendant 0,9 s, même s'il reculait. Le choc suivant fait deux fois plus de dégâts et en coûte 60 % de moins. Il faut ensuite attendre 3,4 s, moins avec de meilleures bottes.
4. **Monter de niveau** : +6 de vie maximale, +2 de force et un quart de la vie rendue. Les niveaux repartent de 1 à chaque patrouille.
5. **Boire du lait** : deux fois par patrouille. La route s'arrête pour une multiplication.
6. **Halte** : juste avant le chef, une multiplication est toujours posée.

| Calcul | Bonne réponse | Erreur |
|---|---|---|
| Lait | 45 % de la vie | 20 % |
| Halte | 70 % de la vie | 35 % |

Une patrouille gagnée dure 30 à 55 secondes, sans compter les calculs.

## Équipement

Il s'achète en croquettes, gardées même après une défaite. Il est commun à toutes les routes et change le dessin du chaton. Cinq niveaux par objet : 15, 30, 50, 75 et 110 croquettes.

| Objet | Par niveau |
|---|---|
| Lance | +3 de force |
| Casque | +14 de vie |
| Bouclier | −1 dégât reçu par choc |
| Bottes | −0,25 s entre deux charges |

## Difficultés

Balade, Aventure et Exploit : une victoire ouvre la suivante sur la même route. Les chefs donnent une prime de 15, 30 ou 50 croquettes.

Niveau d'équipement (des quatre objets) auquel un robot de test gagne presque toujours. Il charge sans viser et répond juste 4 fois sur 5 :

| Route | Balade | Aventure | Exploit |
|---|---|---|---|
| Village des Chatons | 0 | 0 | 1 |
| Épave | 0 | 1 | 2 |
| Forêt | 1 | 2 | 3 |
| Montagnes | 2 | 3 | 4 |

L'écart entre deux niveaux est net : avec un niveau de moins, le robot perd presque toujours. À vérifier avec des enfants.

## Lien avec le jeu principal

- La partie est gardée par profil dans `localStorage`, clé `patrouille-du-chaton:<id>`, et suit le chaton dans la sauvegarde exportée (`patrolSave`).
- Les croquettes ne servent qu'à ce mini-jeu : il ne rapporte pas d'or, pour ne pas changer l'[économie](economie.md).
- Quitter en pleine route met en pause et demande une confirmation : les croquettes ramassées seraient perdues.
- La musique est celle des combats (`combat`).

Tests : `node --test tests/patrouille.test.js`.
