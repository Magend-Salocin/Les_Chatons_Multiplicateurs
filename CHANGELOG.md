# Journal des versions

Chaque commit publie une nouvelle version mineure (0.2.0, 0.3.0…). Pour chaque commit :

1. Ajouter une section en haut de ce fichier avec le numéro de version, la date et les changements majeurs visibles par le joueur ou utiles au projet.
2. Reporter le même numéro dans [a-propos.html](a-propos.html) (encadré « Version » et pied de page).

Un test automatisé vérifie que la version de la page À propos correspond à la dernière version de ce fichier.

## 0.2.0 — 15 décembre 2026

- Au lancement, le dernier profil joué s'ouvre directement. La liste des profils reste accessible avec « Changer de chaton » dans le menu ☰.
- Donjon : la salle s'affiche directement en pleine largeur, sans personnage qui parle ni cadre autour. Les boutons « Voir le plan » et « Fermer le plan » sont supprimés : les onglets Salle et Plan suffisent.
- Le lien « À propos et mentions légales » n'est plus affiché sous le jeu. Il reste dans le menu ☰ et sur la liste des profils.
- Documentation : commande de test d'une salle adaptée aux profils, badge Esprit Vif précisé (une fois par exploration du donjon).
- Ajout de ce journal des versions.

## 0.1.0 — 17 octobre au 15 décembre 2026

Regroupe tout le développement jusqu'au commit `5deeff5`.

- Documents de conception : systèmes de combat, de marchandage, de quêtes, de donjon, style visuel et personnage de Sylphie.
- Premier prototype HTML/JavaScript sans compilation : donjon de l'Arbre à Chat, défis de multiplication, combats, boutique, badges et sauvegarde locale.
- Village central avec marché, trois marchands aux inventaires séparés, taverne et quêtes suivies avec récompenses à réclamer.
- Huit chatons jouables avec un métier et un costume provisoires, purement décoratifs.
- Jardin des Croquettes : trois nouvelles salles et la Pie chapardeuse.
- Animations de combat et fenêtre de victoire.
- Salle de classe au village pour apprendre et réviser les tables de 1 à 10.
- Musique et effets sonores synthétisés, avec réglages dans le menu Paramètres.
- Déploiement sur GitHub Pages.
- Interface refaite d'après la maquette v1 : en-tête, bannières, scènes, onglets en bas. Proportions des objets du donjon revues.
- Icône de l'application (SVG, PNG et ICO) et détourage des découpes de l'atlas.
- Passage en jeu solo : un chaton par profil de sauvegarde, déplacement libre dans le donjon, un donjon terminé par jour, retour au village et mission recommencée après un K.-O. Les anciennes sauvegardes multijoueurs sont converties en profils.
- Compte rendu des échanges du 15 décembre 2026.
