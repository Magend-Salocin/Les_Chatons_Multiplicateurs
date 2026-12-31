# Le Salon des Énigmes

Mini-jeu de logique, sans calcul, tenu par Madame Page à la Grande Bibliothèque. Le code fait foi : règles dans [src/minijeux/enigmes/rules.js](../../src/minijeux/enigmes/rules.js), écran dans [src/minijeux/enigmes/view.js](../../src/minijeux/enigmes/view.js). La suite prévue (50 énigmes, perroquet) est dans [l'étude Layton](../../src/minijeux/enigmes-etude-layton.md).

## Déblocage

Le lieu apparaît sur la place et sur la carte quand le chapitre 2 de la Bibliothèque, « Le livre incomplet », est rendu. Madame Page l'annonce à la taverne (« Le salon de Madame Page »). Dix énigmes sont ouvertes dès l'arrivée, puis cinq de plus toutes les cinq résolues. Les quatre énigmes bonus viennent des invités de la [Maison du Chaton](maison.md).

## Énigmes

| Énigme | Principe | Gain sans erreur | Erreur |
|---|---|---|---|
| La traversée du chaton | Faire traverser une souris, un fromage et un chien, un passager à la fois | 30 | Une paire dangereuse reste seule : la traversée recommence |
| Le portrait glissant | Taquin de 3 × 3, mélangé par 60 déplacements valides, donc toujours soluble | 20 jusqu'à 40 coups, 15 jusqu'à 80, 10 ensuite | Aucune |
| Questions à choix (17, plus 4 bonus) | Déduction, observation, suites et malice, en trois ou quatre réponses | 10, 20 ou 30 selon la difficulté | La réponse essayée est fermée |

La liste est rangée en deux onglets, « À résoudre » et « Résolues ». Après une réussite, une phrase explique la solution.

## Pelotes d'or

- Chaque erreur retire un quart du gain, arrondi. Une énigme résolue rapporte au moins 5 pelotes. Les énigmes de malice (`noPenalty`) ne perdent rien.
- Seul le meilleur résultat de chaque énigme compte. Rejouer ajoute la différence, sans jamais rien retirer.
- Le rang suit la part du total possible : Curieux, Apprenti enquêteur (25 %), Fin limier (55 %), Détective moustachu (85 %).
- Les pelotes d'or ne s'échangent pas contre des pièces d'or. Elles achètent les meubles de la [Maison du Chaton](maison.md). Total possible : 360, et 420 avec les bonus.

## Pièces-indices

Chaque énigme a trois indices à une pièce, ouverts dans l'ordre. Un indice acheté reste ouvert quand on quitte l'énigme et ne baisse pas le gain.

| Source | Pièces |
|---|---|
| Au départ | 1 |
| Objets du salon : 5 au départ, 3 de plus après 5 énigmes, 2 de plus après 10 | 3, puis 2, puis 2 |
| Première réussite d'une énigme | 1 chacune |
| Invité content à la Maison du Chaton | 1 chacun |

## Sauvegarde

| Champ de `player` | Contenu |
|---|---|
| `riddleBest` | Meilleur résultat par énigme (`{ traversee: 23 }`) |
| `riddleHints` | Nombre d'indices achetés par énigme |
| `salonSearched` | Objets du salon déjà fouillés |

Le nombre de pièces-indices n'est pas stocké : il se calcule à partir des objets fouillés, des énigmes résolues, des invités contents et des indices achetés. Une énigme en cours n'est pas sauvegardée. Les anciennes sauvegardes reçoivent des champs vides.

## Ajouter une énigme

1. Ajouter une entrée à `LEVELS` dans `rules.js`, avec un `kind` existant et trois indices. Pour `choice` : `question`, `options` et `answer`, plus `clues`, `sequence` ou `clock` si besoin. Les consignes de `crossing` et `sliding` sont écrites dans `view.js` pour l'énigme actuelle : les rendre configurables à la deuxième énigme du même genre.
2. Ajouter son identifiant à `levelIds` du lieu `salon` dans [src/data.js](../../src/data.js).
3. Pour un menteur, donner `truths` et `isTrue` à chaque phrase : [tests/enigmes.test.js](../../tests/enigmes.test.js) vérifie que la réponse est la seule possible.
