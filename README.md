# Les Chatons Multiplicateurs

Un jeu d'aventure en français pour apprendre et réviser les tables de multiplication. L'enfant crée son chaton, explore sept villages et leurs donjons, et avance grâce à ses calculs.

**[Jouer en ligne](https://magend-salocin.github.io/Les_Chatons_Multiplicateurs/)** : gratuit, sans compte, sur téléphone ou ordinateur. Le jeu s'installe et fonctionne hors ligne.

<p>
  <img src="docs/captures/village.webp" width="240" alt="La place du Village des Chatons">
  <img src="docs/captures/carte.webp" width="240" alt="La carte du village et les destinations">
  <img src="docs/captures/mosaique.webp" width="240" alt="Le mini-jeu des mosaïques">
</p>

## Documentation

- [Index de la documentation](docs/README.md)
- [Feuille de route](docs/ROADMAP.md)
- [Journal des versions](CHANGELOG.md)

Chaque document existe en Markdown pour le travail collaboratif et en DOCX pour les supports Word lorsque cela est disponible.

## Assets

- [Visuels](assets/visuel/) : illustrations, cartes, concepts et ressources du donjon.
- [Atlas des métiers des chatons](assets/visuel/game/atlas-metiers/README.md) : découpes et métiers provisoires.
- [Index des découpes](assets/visuel/game/atlas-metiers/README.md) : correspondance entre les métiers, positions et planches originales.

## Jeu HTML

Pour jouer depuis le dépôt, ouvre [index.html](index.html) dans un navigateur moderne : aucun outil de compilation ni serveur n'est requis.

### Installer le jeu et jouer hors ligne

Le jeu publié sur GitHub Pages est une application web installable (PWA). Au premier lancement en ligne, le service worker [sw.js](sw.js) met tous ses fichiers en cache ; ensuite, le jeu se lance sans connexion.

- Android (Chrome) : menu ⋮ puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».
- iPhone (Safari) : bouton Partager puis « Sur l'écran d'accueil ». L'application installée a son propre stockage : les chatons créés dans Safari n'y apparaissent pas. Safari peut effacer les données d'un site non installé et non ouvert depuis 7 jours ; installer le jeu les protège.
- Mise à jour : au lancement, le jeu démarre depuis le cache et télécharge la nouvelle version en arrière-plan. Elle s'affiche au lancement suivant.
- Les sauvegardes restent dans le `localStorage` du navigateur, comme avant.

Le hors ligne n'est actif qu'en HTTPS ou sur `localhost`. En ouvrant `index.html` directement, le jeu fonctionne sans cache. Sur `localhost`, sans construction, le service worker charge toujours la dernière version depuis le serveur.

### Publication

Le workflow [Pages](.github/workflows/pages.yml) lance [tools/build_site.py](tools/build_site.py), qui copie dans `_site` uniquement les fichiers chargés par le jeu et y inscrit la liste du cache et la version (CHANGELOG + commit). Les documents, tests, outils et images sources ne sont pas publiés. Une image ajoutée dans un nouveau dossier doit être ajoutée à `SITE_FILES` dans ce script.

Pour vérifier le site avant de pousser :

```
python tools/build_site.py
python -m http.server 8000 --directory _site
```

- Jeu en français pour un joueur : chaque enfant crée son propre chaton, sauvegardé dans un profil, qui progresse de mission en mission. Le jeu comprend un village central, un donjon, des défis de multiplication, combats animés, salle de classe au village pour apprendre et réviser les tables de 1 à 10 avec une professeure pleine d'humour (leçon en onglets : cours, astuces, résultats à retenir par cœur et table complète), trois marchands, une taverne avec quêtes d'histoire, quêtes du jour et conversations, et sauvegarde locale.
- La page [À propos et mentions légales](a-propos.html) indique la version en cours (voir le [journal des versions](CHANGELOG.md)), les coordonnées de contact, l’usage local et le stockage des sauvegardes.
- Le donjon comprend 11 salles réparties entre l'Arbre à Chat et son annexe, le Jardin des Croquettes.
- Depuis le village, le donjon se rejoint par l'onglet Carte (lieu « L'Arbre à Chat ») ou par le menu ☰ ; les marchands et la taverne sont des lieux dédiés avec leurs propres personnages et contenus, sans fenêtre modale pour parcourir les boutiques ou les quêtes. La taverne a trois onglets : le jukebox, le tableau des quêtes (une quête d'histoire par chapitre et trois quêtes du jour) et « Écouter », où les conversations racontent l'histoire du royaume ([lore](docs/lore/README.md)) et révèlent les chapitres. Les récompenses sont provisoires. Les marchands ont des inventaires séparés et partagent les mêmes règles : « Acheter » au prix affiché, ou « Négocier » avec une multiplication. Chaque boutique a trois onglets : Vente, Dialogue et Mini-jeux.
- Interface optimisée pour téléphone, construite d'après la [maquette v1](docs/maquette/v1/) : en-tête avec pièces et PV, bannières en bois, scènes avec personnage et bulle de dialogue au village, salle affichée en pleine largeur au donjon avec le chaton qui s'y déplace et commente l'exploration, onglets en bas (Village, Carte, Quêtes, Chaton avec le sac au village ; au donjon : Plan ou Salle selon la page affichée, Chaton avec le sac, Journal, Quitter pour rentrer au village). Les quêtes ont une fiche détaillée (« C'est parti ! ») et la récompense s'affiche dans une fenêtre « Quête terminée ! ». Sur ordinateur, le jeu s'affiche dans une colonne de la largeur d'un téléphone.
- Les combats ont de courtes animations de lancement, de coup, de riposte, de soin et de victoire ; elles respectent le réglage de réduction des animations et ne bloquent pas les commandes.
- Musique synthétisée en Web Audio, sans fichier audio : dix morceaux (village, donjon, combat, boutique et un par mini-jeu) qui changent selon le lieu, démarrent au premier clic et se coupent avec le bouton 🎵 Musique du menu. Des effets sonores accompagnent les combats (début, coup, riposte, soin, relance, victoire, défaite) les achats (marchandage, achat, supplément, refus) et les mosaïques (souris envoyée, pixel croqué, couleur terminée) ; le bouton 🔊 Effets les coupe. Les choix sont mémorisés.
- L'Atelier des Mosaïques de Milo propose La Grande Dépixelisation : 10 mosaïques qui cachent chacune un portrait. Le chaton envoie des souris colorées dont la charge de croquettes est une multiplication de la table du niveau, par 4 terriers : quatre souris coincées font perdre la mosaïque, et ne gaspiller aucune croquette rapporte plus d'or ([règles](docs/systemes/mosaiques.md)).
- Le Quai de chargement du port, tenu par Matelot Bigorneau, propose La Cargaison de Pelotes : 6 bateaux, des tables 5 à 10. Des paires de pelotes tombent dans la cale ; les pelotes de même couleur qui se touchent forment des lots, et la commande est une multiplication (« 5 lots de 3 »). Le compte final, tapé au clavier de pattes, donne un bonus ([règles](docs/systemes/chargement.md)).
- Une fois le Roi des Souris battu et la quête rendue, chaque commerçant propose une partie de cartes, Le royaume des territoires : le chaton pose ses chats sur cinq lieux pour en prendre plus que le commerçant, en 5 minutes environ, joué par l'ordinateur. Les bonus des cartes et la récolte demandent un calcul au clavier de pattes ; une victoire rapporte de l'or ([règles](docs/systemes/cartes.md)). Brindille ouvre aussi sa forge (La Forge de Brindille), un prototype jouable tel quel, sans récompense ni sauvegarde.
- Toutes les réponses se tapent sur un clavier de pattes de chat intégré au jeu (combat, marchandage, défis, missions, épreuves, quai) : le clavier du téléphone ne s'ouvre jamais. Les chiffres et Entrée du clavier restent utilisables sur ordinateur.
- Le chronomètre est facultatif et désactivé par défaut. S'il est activé, il laisse 30 secondes pour un calcul de combat et 15 secondes pour un marchandage.
- Les règles appliquées par le prototype sont détaillées dans [le système de marchandage](docs/systemes/marchandage.md) et [le système de combat](docs/systemes/combat.md). Les autres variantes des documents de conception sont des pistes non intégrées.
- Les tests s'exécutent avec `node --test tests/*.test.js` ; ceux de la logique de jeu (`tests/game.test.js`) couvrent notamment les règles, la carte et la compatibilité des sauvegardes.
- Avant diffusion, il reste à tester sur un téléphone réel et à valider la difficulté et l'expérience auprès de testeurs humains.

### Organisation du code

- [index.html](index.html) contient la page de base et charge les scripts dans leur ordre de dépendance.
- [src/app.js](src/app.js) orchestre l'état de la partie, les sauvegardes, les déplacements et les actions.
- [src/game.js](src/game.js) regroupe les règles réutilisables ; [src/data.js](src/data.js) contient les données des chatons, salles, objets et ennemis.
- [src/save-file.js](src/save-file.js) écrit et relit les fichiers de sauvegarde. Un nouveau champ du chaton doit y être ajouté (`restorePlayer`), sinon il est perdu à l'import : un test le vérifie.
- [src/views/](src/views/) contient les vues et leurs gabarits HTML : village, donjon, fiche du chaton, installation, quêtes, boutique et combat. `src/views/game.js` assemble les vues et `src/views/common.js` fournit les éléments partagés.
- [src/minijeux/](src/minijeux/) regroupe les mini-jeux, un dossier chacun avec son code, ses styles et ses images : mosaïque et cargaison (intégrés à l'écran du jeu), jeu de cartes et forge (pages autonomes ouvertes depuis les boutiques). Voir [son README](src/minijeux/README.md).
- [src/sound/](src/sound/) contient le moteur audio : [core.js](src/sound/core.js) (synthèse), [sequencer.js](src/sound/sequencer.js) (lecture des partitions), un fichier par morceau dans [soundtracks/](src/sound/soundtracks/), les effets sonores dans [effects/](src/sound/effects/) et l'API `GameSound` dans [index.js](src/sound/index.js).
- [styles.css](styles.css) porte les styles communs et l'adaptation mobile.

Les gabarits HTML sont placés avec leur vue JavaScript afin de garder le jeu lançable directement depuis `index.html`, sans compilation ni chargement de fragments externes.
Les lieux du village utilisent un décor CSS et des emplacements `data-art-slot` pour la place, le marché, les boutiques et la taverne. Les personnages commerçants et le tavernier utilisent des découpes temporaires de l'atlas, détourées sur fond transparent. Ces illustrations pourront être remplacées par les images finales sans refaire la navigation. Les personnages flottent légèrement et respectent le réglage de réduction des animations.

### Jouer sur un téléphone du même réseau

1. Depuis la racine du dépôt, lance `py -m http.server 8000 --bind 0.0.0.0` dans PowerShell.
2. Sur le PC, repère son adresse IPv4 avec `ipconfig`.
3. Sur le téléphone connecté au même réseau Wi-Fi, ouvre `http://ADRESSE-IP-DU-PC:8000`.

Garde ce serveur de développement sur un réseau de confiance et arrête-le avec `Ctrl+C` lorsque tu as terminé.

### Choix provisoires de la version jouable

- Le jeu se joue seul. Chaque profil contient un chaton et toute sa progression ; on peut en créer plusieurs sur le même appareil. Au lancement, le dernier profil joué s'ouvre directement ; « Changer de chaton » dans le menu ☰ mène à la liste des profils, où l'on peut en reprendre, créer ou supprimer un. Le lien « À propos et mentions légales » est dans le menu ☰ et sur la liste des profils.
- Chaque chaton commence avec 100 PV et 50 pièces.
- Dans le donjon, le chaton se déplace librement vers n'importe quelle salle voisine : il n'y a ni dé de déplacement ni tour de jeu.
- Une bonne réponse au défi de salle rapporte 10 pièces ; une mauvaise réponse renvoie dans la salle précédente.
- Après le premier donjon terminé, les pièces gagnées dans le donjon (défi, pelote, ennemis) sont divisées par deux. L'XP et les objets restent entiers.
- Les tables se gagnent dans l'ordre, de 2 à 10. Le Trésor Royal ne propose que la table suivante ; la salle de classe permet de réviser toutes les tables.
- Le calcul de marchandage porte sur une table déjà gagnée (la table de 2 au départ).
- Quêtes d'histoire et quêtes du jour sont détaillées dans le [système de quêtes](docs/systemes/quetes.md).
- L'expérience gagnée permet de monter de niveau tous les 50 XP, avec +10 PV maximum à chaque niveau.
- Après la défaite du Roi des Souris, atteindre la salle de victoire termine le donjon. Le chaton rentre au village en gardant pièces, objets, XP et badges.
- Les donjons se refont sans limite. Les pièces qu'un donjon rapporte sont divisées par deux après le premier passage réussi.
- Au début, seuls l'entrée, la Salle des Griffoirs et le Couloir des Pelotes sont ouverts dans l'Arbre à Chat. Rapporter la pelote porte-bonheur au Tavernier Moustache ouvre le reste de l'arbre.
- Le Port des Moustaches ouvre quand la table de 5 est réussie. Son donjon est la Crique des Moustaches, derrière le port ; l'Épave du Grand Thon est l'arc suivant : un village à part, ouvert une fois le phare rallumé, avec son donjon (tables 6 et 7) et Octave le Gardien.
- Un équipement (collier, griffe, bouclier, coquille) ne s'achète qu'une fois. Il est équipé à l'achat et peut être retiré ou remis depuis le sac ; seul l'équipement porté donne son bonus. Les objets de soin s'achètent autant de fois que voulu.
- Quitter le donjon par le menu met l'exploration en pause : elle reprend au même endroit, même un autre jour.
- Après un K.-O., le chaton rentre au village avec ses PV restaurés et la mission recommence depuis l'entrée : salles, ennemis et boss sont remis à zéro. Il garde ce qu'il a gagné.
- Une ancienne sauvegarde à plusieurs joueurs est convertie automatiquement en un profil par chaton, de retour au village.
- Les portraits existants n'étant pas accompagnés de fiches de personnages jouables, ils sont nommés « Chaton 1 » à « Chaton 8 » et ont les mêmes statistiques de départ.
- Chaque chaton affiche maintenant un métier/costume provisoire issu de l'atlas. Cette association est visuelle uniquement : les chatons n'ont pas encore de compétence individuelle ; les bonus jouables viennent des badges et objets.
