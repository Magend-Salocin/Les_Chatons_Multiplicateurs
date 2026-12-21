# Captures des mini-jeux

État au 21 décembre 2026 (version 0.32.0). Format téléphone (430 × 932, plein écran de la page) ; le jeu de cartes et la forge ont aussi une version ordinateur (1440 × 900).

Pour les refaire après une modification : `node tools/capture_minijeux.js` (Chrome ou Edge requis, aucune installation). Les fichiers sont remplacés.

| Mini-jeu | Captures |
| --- | --- |
| Mosaïque | `mosaique-1-liste`, `mosaique-2-plateau`, `mosaique-3-en-jeu` |
| Cargaison | `cargaison-1-liste`, `cargaison-2-cale` |
| Accès depuis la boutique | `boutique-boutons-minijeux`, `cartes-1-dans-le-jeu` (fenêtre par-dessus le jeu) |
| Jeu de cartes | `cartes-2-debut-*`, `cartes-3-carte-choisie-*` |
| Forge | `forge-1-accueil-*` à `forge-5-resultat-*` |

## Ce qui ressort des captures

Mosaïque et cargaison : intégrées au style du jeu, rien de bloquant.

Accès depuis la boutique :

- Les deux boutons arrivent sous la boutique, sans titre ni explication : on ne voit pas qu'il s'agit de mini-jeux.
- L'icône 🃏 du jeu de cartes s'affiche mal (petit carré) sur Windows.

Jeu de cartes (prototype brut) :

- Style à part (polices, couleurs, en-tête « Les Chatons Multiplicateurs ») : il ne ressemble pas encore au jeu.
- Sur téléphone, la carte du royaume est trop étroite : le Port des Moustaches et le Trésor Royal se chevauchent, les chemins sont cachés.
- La page est très longue sur téléphone (carte, territoire, main, actions et journal empilés).
- Le commerçant garde l'icône 🐭 de la Famille des Souris.
- Les défis de calcul et les déplacements passent par des fenêtres `prompt()` du navigateur, pas par le clavier de pattes.
- Partie à deux joueurs sur le même écran : pas encore d'adversaire joué par l'ordinateur.
- Ni récompense, ni sauvegarde.

Forge (prototype brut) :

- Style à part, mais déjà proche de l'univers (bois, couleurs chaudes).
- La barre d'étapes est décalée d'un cran : à l'étape « 3. Marteler », c'est « Réchauffer » qui est en surbrillance.
- Sur téléphone, l'étiquette de température passe sous le four et devient illisible ; le chaton est un emoji.
- L'objectif reste « Préparer une barre d'acier » jusqu'à la fin ; la progression affiche toujours « La préparation est essentielle ».
- Pas de calcul ni de multiplication : la forge ne fait pas encore travailler les tables.
- Ni récompense, ni sauvegarde.
