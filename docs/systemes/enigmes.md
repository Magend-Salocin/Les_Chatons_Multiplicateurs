# Le Salon des Énigmes

Mini-jeu de logique, sans calcul, tenu par Madame Page à la Grande Bibliothèque. Le code fait foi : règles dans [src/minijeux/enigmes/rules.js](../../src/minijeux/enigmes/rules.js), écran dans [src/minijeux/enigmes/view.js](../../src/minijeux/enigmes/view.js), mécanismes et balances dans [moves.js](../../src/minijeux/enigmes/moves.js) et [moves-view.js](../../src/minijeux/enigmes/moves-view.js), dessins dans [src/minijeux/enigmes/drawings.js](../../src/minijeux/enigmes/drawings.js). Le catalogue des 50 énigmes et ses sources sont dans [l'étude Layton](../../src/minijeux/enigmes-etude-layton.md).

## Déblocage

Le lieu apparaît sur la place et sur la carte quand le chapitre 2 de la Bibliothèque, « Le livre incomplet », est rendu. Madame Page l'annonce à la taverne (« Le salon de Madame Page »). Dix énigmes sont ouvertes dès l'arrivée, puis cinq de plus toutes les cinq résolues. Les quatre énigmes bonus viennent des invités de la [Maison du Chaton](maison.md).

## Énigmes

| Énigme | Principe | Gain sans erreur | Erreur |
|---|---|---|---|
| Traversées (4) | Faire passer tout le monde d'une rive à l'autre : passagers à ne pas laisser seuls, places limitées, chats et souris en nombre, lanterne de 8 minutes | 20 ou 30 | Le voyage raté s'annule, ou tout recommence quand la lanterne s'éteint. « Tout recommencer » est gratuit |
| Taquins (2) | Portrait de 3 × 3 et poisson de 3 × 2, mélangés par 60 déplacements valides, donc toujours solubles | Portrait : 20 jusqu'à 40 coups, 15 jusqu'à 80, 10 ensuite. Poisson : 10 jusqu'à 30 coups, 5 ensuite | Aucune |
| Ordre (4) | Ranger trois ou quatre réponses en suivant des phrases toutes vraies | 10 ou 20 | L'ordre refusé ne peut pas être vérifié une deuxième fois |
| Grille d'images (1) | Remplir une étagère de 4 × 4 : chaque objet une fois par ligne et par colonne | 20 | La grille refusée ne peut pas être vérifiée une deuxième fois |
| Chemins (4) | Labyrinthe, ronde qui ferme les salles, sol qui glisse, maison d'un seul trait | 10, 20 ou 30, moins au-delà d'un nombre de coups | Aucune. Reculer est gratuit, mais les coups annulés comptent |
| Mécanismes (6) | Grenouilles, lampes, tour de coussins, cruches, panier coincé, coussins à pousser | 20 ou 30, moins au-delà d'un nombre de coups | Aucune. Reculer est gratuit, mais les coups annulés comptent |
| Bâtonnets (4) | En poser, en retirer ou en déplacer pour obtenir une figure | 10, 20 ou 30, moins au-delà d'un nombre de coups | Aucune. Reculer est gratuit, mais les coups annulés comptent |
| Différences (1) | Sept différences entre deux dessins du salon | 10 | L'objet touché est identique des deux côtés |
| Balances (2) | Trouver la pelote différente en une ou deux pesées | 10 ou 30 | Les pesées recommencent |
| Questions à choix (22, plus 4 bonus) | Déduction, observation, suites et malice, en trois ou quatre réponses, parfois dessinées | 10, 20 ou 30 selon la difficulté | La réponse essayée est fermée |

La liste est rangée en deux onglets, « À résoudre » et « Résolues » (par famille). Après une réussite, une phrase explique la solution.

La balance donne toujours le résultat qui laisse le plus de pelotes possibles. Une réponse n'est acceptée que si elle est certaine : la chance ne sert à rien, seule la méthode compte.

## Pelotes d'or

- Chaque erreur retire un quart du gain, arrondi. Une énigme résolue rapporte au moins 5 pelotes. Les énigmes de malice (`noPenalty`) ne perdent rien.
- Seul le meilleur résultat de chaque énigme compte. Rejouer ajoute la différence, sans jamais rien retirer.
- Le rang suit la part du total possible : Curieux, Apprenti enquêteur (25 %), Fin limier (55 %), Détective moustachu (85 %).
- Les pelotes d'or ne s'échangent pas contre des pièces d'or. Elles achètent les meubles de la [Maison du Chaton](maison.md), puis les livraisons du [Perroquet messager](perroquet.md). Total possible : 930, et 990 avec les bonus.

## Pièces-indices

Chaque énigme a trois indices à une pièce, ouverts dans l'ordre. Un indice acheté reste ouvert quand on quitte l'énigme et ne baisse pas le gain.

| Source | Pièces |
|---|---|
| Au départ | 1 |
| Objets du salon : 5 au départ, 3 de plus après 5 énigmes, 2 de plus après 10 | 3, puis 2, puis 2 |
| Première réussite d'une énigme | 1 chacune |
| Invité content à la Maison du Chaton | 1 chacun |
| Première réussite d'une livraison du Perroquet messager | 1 chacune |

## Sauvegarde

| Champ de `player` | Contenu |
|---|---|
| `riddleBest` | Meilleur résultat par énigme (`{ traversee: 23 }`) |
| `riddleHints` | Nombre d'indices achetés par énigme |
| `salonSearched` | Objets du salon déjà fouillés |

Le nombre de pièces-indices n'est pas stocké : il se calcule à partir des objets fouillés, des énigmes résolues, des invités contents, des livraisons réussies et des indices achetés. Une énigme en cours n'est pas sauvegardée. Les anciennes sauvegardes reçoivent des champs vides.

## Ajouter une énigme

1. Ajouter une entrée à `LEVELS` dans `rules.js`, avec un `kind` existant et trois indices. Pour `choice` : `question`, `options` et `answer`, plus `clues`, `sequence` ou `clock` si besoin. Pour un mécanisme ou une balance : voir les commentaires de `moves.js`. Pour `grid` : `signs`, `given` et `answer`. Pour `walk` : `map` et `walk` (façon de se déplacer). Pour `trace` : `points`, `pointNames` et `lines`. Pour `order` : `question`, `clues`, `slots`, `items` et `answer`. Pour `crossing` : `question`, `rules`, `seats`, `passengers`, et ce qui fait échouer (`dangers`, `crowd` ou `maxTime`). Pour `sliding` : `columns`, `rows`, `picture`, `pictureName`, `scores` et `fallback`.
2. Ajouter son identifiant à `levelIds` du lieu `salon` dans [src/data.js](../../src/data.js). L'ordre de cette liste est celui de l'ouverture.
3. Pour `order`, donner `isTrue` à chaque phrase ; pour `crossing`, ajouter le nombre de voyages attendu dans le test. Pour un chemin, une grille ou un dessin, ajouter la preuve de la réponse au test. Un dessin est décrit en mots (`drawingAlt`, `alt`) pour les lecteurs d'écran. Pour un menteur, donner `truths` et `isTrue` à chaque phrase : [tests/enigmes.test.js](../../tests/enigmes.test.js) vérifie que la réponse est la seule possible.
