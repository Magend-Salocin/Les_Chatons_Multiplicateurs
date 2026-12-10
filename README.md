# Les Chatons Multiplicateurs

## Documentation

- [Systemes](docs/systemes/)
- [Donjon](docs/donjon/)
- [General](docs/general/)
- [Style visuel](docs/style/)
- [Prompts de création du jeu HTML/JavaScript](docs/PROMPTS-JEU-HTML.md)

Chaque document existe en Markdown pour le travail collaboratif et en DOCX pour les supports Word lorsque cela est disponible.

## Assets

- [Visuels](assets/visuel/) : illustrations, cartes, concepts et ressources du donjon.
- [Atlas des métiers des chatons](assets/visuel/Final/pnj/atlas-metiers/atlas-metiers-chatons.png) : 20 découpes et métiers provisoires.
- [Index des découpes](assets/visuel/Final/pnj/atlas-metiers/README.md) : correspondance entre les métiers, positions et planches originales.

## Jeu HTML

Une première version jouable du jeu est disponible dans [index.html](index.html). Ouvre ce fichier dans un navigateur moderne : aucun outil de compilation ni serveur n'est requis.

- Jeu en français, de 1 à 4 joueurs, avec choix de chaton, plateau de salles, déplacements au dé, défis de multiplication, combat, quêtes, boutique et sauvegarde locale.
- Interface optimisée pour téléphone : destinations en grandes cartes tactiles, commandes du tour fixées en bas de l'écran, fenêtres adaptées au clavier virtuel et prise en compte des zones de sécurité.
- Les règles viennent des documents Markdown lisibles du dépôt. Le chronomètre de combat et de marchandage est activé par défaut et peut être désactivé avant la partie.
- Les tests de la logique de jeu s'exécutent avec `node --test tests/game.test.js`.

### Jouer sur un téléphone du même réseau

1. Depuis la racine du dépôt, lance `py -m http.server 8000 --bind 0.0.0.0` dans PowerShell.
2. Sur le PC, repère son adresse IPv4 avec `ipconfig`.
3. Sur le téléphone connecté au même réseau Wi-Fi, ouvre `http://ADRESSE-IP-DU-PC:8000`.

Garde ce serveur de développement sur un réseau de confiance et arrête-le avec `Ctrl+C` lorsque tu as terminé.

### Choix provisoires de la version jouable

- Chaque joueur commence avec 100 PV et 50 pièces.
- Une bonne réponse au défi de salle rapporte 10 pièces ; une mauvaise réponse renvoie dans la salle précédente et consomme les déplacements restants.
- L'expérience gagnée permet de monter de niveau tous les 50 XP, avec +10 PV maximum à chaque niveau.
- Le premier joueur qui atteint la salle de victoire après la défaite du Roi des Souris gagne la partie.
- Après un K.-O., le chaton revient avec ses PV restaurés à la salle précédente et perd son prochain tour, afin qu'une partie solo reste jouable.
- Les portraits existants n'étant pas accompagnés de fiches de personnages jouables, ils sont nommés « Chaton 1 » à « Chaton 8 » et ont les mêmes statistiques de départ.
