# Captures des mini-jeux

État au 30 décembre 2026, au format WebP. Format téléphone (430 × 932, plein écran de la page) ; la forge a aussi une version ordinateur (1440 × 900). Le jeu de cartes vit dans la colonne du jeu, identique sur ordinateur.

Pour les refaire après une modification : `node tools/capture_minijeux.js` (Chrome ou Edge requis, aucune installation). Les fichiers sont remplacés.

| Mini-jeu | Captures |
| --- | --- |
| Mosaïque | `mosaique-1-liste`, `mosaique-2-plateau`, `mosaique-3-en-jeu` |
| Cargaison | `cargaison-1-liste`, `cargaison-2-cale` |
| Livraison | `livraison-1-liste`, `livraison-2-depart`, `livraison-3-route` |
| Croquettes | `croquettes-1-liste`, `croquettes-2-gamelle` |
| Énigmes | `enigmes-1-salon`, `enigmes-2-traversee`, `enigmes-3-portrait`, `enigmes-4-menteur`, `enigmes-5-miroir`, `enigmes-6-jouets`, `enigmes-7-pont`, `enigmes-8-rayonnages`, `enigmes-9-ombre`, `enigmes-10-fils`, `enigmes-11-etageres`, `enigmes-12-lampes`, `enigmes-13-tour`, `enigmes-14-panier`, `enigmes-15-cruches`, `enigmes-16-poisson`, `enigmes-17-differences` |
| Maison | `maison-1-salon`, `maison-2-poser`, `maison-3-tresors` |
| Perroquet | `perroquet-1-livraisons`, `perroquet-2-cordes` |
| Accès depuis la boutique | `boutique-boutons-minijeux` |
| Jeu de cartes | `cartes-1-debut`, `cartes-2-carte-choisie`, `cartes-3-calcul`, `cartes-4-tour-du-commercant` |
| Forge | `forge-1-accueil-*` à `forge-5-resultat-*` |
| Patrouille | `patrouille-1-preparation`, `patrouille-2-route`, `patrouille-3-halte` |
| Taverne | `taverne-1-preparation`, `taverne-2-service` |

## Ce qui ressort des captures

Mosaïque, cargaison et livraison : intégrées au style du jeu, rien de bloquant.

Accès depuis la boutique : un titre « Mini-jeux » et une ligne d'explication pour le jeu de cartes.

Jeu de cartes :

- Étoile, Grisette, Ombre, Comtesse, Partageur, Divina, le Jardin, l'Arbre à Chat et le Trésor ont un dessin SVG provisoire, plus simple que les portraits des autres personnages.
- Les prises du commerçant sont annoncées en une seule notification à la fin de son tour (capture 4).

Cargaison : le bateau et la nacelle qui partent (`src/minijeux/cargaison/images/`) sont des dessins provisoires.

Forge :

- Pas de récompense ni de sauvegarde.
- La trempe tire une table de 2 à 5 au hasard : la page ne connaît pas les tables apprises par l'enfant.
- Chez Papi Rabot, c'est aussi Brindille qui guide l'enfant.

Taverne : la préparation utilise encore des emojis pour les plats et le mobilier.
