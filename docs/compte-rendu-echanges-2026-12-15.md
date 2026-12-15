# Compte rendu des échanges — 15 décembre 2026

## Passage en jeu solo

- Constat de départ : les règles venaient d'un jeu de société où chaque joueur compose une équipe de chatons. Sur mobile, on joue seul et on fait évoluer un seul chaton au fil des missions, donc l'équipe n'a plus d'intérêt.
- Décision : le jeu devient solo. Le multijoueur local (1 à 4 joueurs sur le même téléphone) est supprimé.
- Pour que plusieurs enfants puissent jouer sur le même appareil, chaque chaton a son propre profil de sauvegarde.
- Les métiers restent décoratifs. Leurs effets seront définis plus tard.

## Règles retenues

- **Déplacement :** le chaton va librement vers une salle voisine. Le dé de déplacement, « Finir mon tour » et la perte de tour sont supprimés. Le dé de combat est conservé.
- **Un donjon par jour :** une fois le donjon terminé, l'Arbre à Chat est fermé jusqu'au lendemain (date de l'appareil), pour installer un rythme. Le village reste accessible. Une exploration interrompue reprend au même endroit, même un autre jour.
- **K.-O. :** le chaton rentre au village avec ses PV restaurés, et la mission recommence depuis l'entrée. Salles, ennemis et boss sont remis à zéro.
- **Mécaniques collectives :** les quêtes coopératives et les attaques combinées sont remplacées par des alliés PNJ temporaires, scénarisés dans les futurs donjons (par exemple un PNJ qui arrive pendant un passage difficile). Pour l'instant, cela n'existe que dans les documents.

Deux choix ont été proposés puis validés :

1. La limite du jour compte les donjons terminés. Après un K.-O., on peut retenter le jour même.
2. Après un K.-O., le chaton garde ce qu'il a gagné pendant la tentative (pièces, XP, objets).

Point à surveiller : en combinant ces deux choix, un enfant pourrait enchaîner les tentatives pour accumuler des pièces. Si cela arrive, on fera compter un K.-O. comme le donjon du jour (une ligne dans `knockOut()` de `src/app.js`). Ce point figure dans la [feuille de route](ROADMAP.md).

## Réalisé

- Écran d'accueil « Mes chatons » : jouer, supprimer (avec confirmation) ou créer un chaton. Le menu ☰ propose « Changer de chaton » au lieu de « Nouvelle partie ».
- Les anciennes sauvegardes multijoueurs sont converties en un profil par chaton, de retour au village.
- Les onglets « Équipe » et « Chaton » sont fusionnés en « Mon Chaton ». Les dialogues ne parlent plus d'équipe.
- Fenêtre « K.-O. ! » à la défaite. Sur la carte du village et dans le menu, le donjon est indiqué comme fermé jusqu'au lendemain.
- Documents alignés : section « Jeu solo » en tête de [CatMultiplicateur.md](general/CatMultiplicateur.md), systèmes de combat, de quêtes et de donjon, README, et feuille de route avec l'étape P8.

## Vérifications

- 27 tests automatisés passent (`node --test tests/game.test.js`).
- Parcours complet dans Chrome sans interface, en taille téléphone : conversion d'une ancienne sauvegarde, défi, K.-O., reprise depuis l'entrée, victoire, donjon fermé jusqu'au lendemain, création d'un profil. Aucune erreur dans la page.
- Reste à tester sur un vrai téléphone.

## État à la fin de la séance

- Les changements sont commités sur `main` (`ad786f8`) et poussés sur GitHub. La branche de travail `jeu-solo` a été supprimée.
