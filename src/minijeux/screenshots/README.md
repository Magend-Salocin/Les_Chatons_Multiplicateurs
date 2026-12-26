# Captures des mini-jeux

État au 26 décembre 2026 (version 0.74.0), au format WebP. Format téléphone (430 × 932, plein écran de la page) ; la forge a aussi une version ordinateur (1440 × 900). Le jeu de cartes vit dans la colonne du jeu, identique sur ordinateur.

Pour les refaire après une modification : `node tools/capture_minijeux.js` (Chrome ou Edge requis, aucune installation). Les fichiers sont remplacés.

| Mini-jeu | Captures |
| --- | --- |
| Mosaïque | `mosaique-1-liste`, `mosaique-2-plateau`, `mosaique-3-en-jeu` |
| Cargaison | `cargaison-1-liste`, `cargaison-2-cale` |
| Livraison | `livraison-1-liste`, `livraison-2-route` |
| Accès depuis la boutique | `boutique-boutons-minijeux` |
| Jeu de cartes | `cartes-1-debut`, `cartes-2-carte-choisie`, `cartes-3-calcul`, `cartes-4-tour-du-commercant` |
| Forge | `forge-1-accueil-*` à `forge-5-resultat-*` |

## Ce qui ressort des captures

Mosaïque, cargaison et livraison : intégrées au style du jeu, rien de bloquant.

Accès depuis la boutique : un titre « Mini-jeux » et une ligne d'explication pour le jeu de cartes.

Jeu de cartes :

- Pas encore d'illustrations : cartes et lieux en emoji.
- La main défile à l'horizontale : la troisième carte est coupée, rien d'autre n'indique qu'on peut faire défiler.
- Les prises du commerçant sont annoncées en une seule notification à la fin de son tour (capture 4).

Forge (prototype brut) :

- Style à part, mais déjà proche de l'univers (bois, couleurs chaudes).
- La barre d'étapes est décalée d'un cran : à l'étape « 3. Marteler », c'est « Réchauffer » qui est en surbrillance.
- Sur téléphone, l'étiquette de température passe sous le four et devient illisible ; le chaton est un emoji.
- L'objectif reste « Préparer une barre d'acier » jusqu'au résultat ; la progression affiche toujours « La préparation est essentielle ».
- Pas de calcul ni de multiplication : la forge ne fait pas encore travailler les tables.
- Ni récompense, ni sauvegarde.
