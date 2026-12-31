# Les Chatons Multiplicateurs

Un jeu d'aventure en français pour apprendre et réviser les tables de multiplication. L'enfant crée son chaton, part à la recherche des Pelotes Étoilées et progresse grâce à ses calculs.

**[Jouer en ligne](https://magend-salocin.github.io/Les_Chatons_Multiplicateurs/)** : gratuit, sans compte, sur téléphone ou ordinateur.

<p>
  <img src="docs/captures/village.webp" width="200" alt="La place du Village des Chatons">
  <img src="docs/captures/carte.webp" width="200" alt="La carte du village et les destinations">
  <img src="docs/captures/combat.webp" width="200" alt="Un combat : 14 × 5 à calculer pour toucher la souris voleuse">
  <img src="docs/captures/mosaique.webp" width="200" alt="Le mini-jeu des mosaïques">
</p>

Le jeu est un prototype jouable du début à la fin de l'histoire. Il reste à l'essayer avec des enfants et sur plusieurs téléphones ; la suite est dans la [feuille de route](docs/ROADMAP.md).

## Dans le jeu

- **Apprendre** : une salle de classe avec cours, astuces et tables complètes, de 1 à 10. Les tables de 2 à 10 se gagnent ensuite dans l'ordre, par des épreuves.
- **Explorer** : sept villages et sept donjons, qui s'ouvrent au fil de l'histoire.
- **Calculer** : en combat, dans les salles, pour négocier chez les marchands et dans les mini-jeux. Les réponses se tapent sur un clavier de pattes de chat.
- **Progresser** : quêtes, niveaux, badges, équipement et une compétence par métier de chaton.
- **Changer de rythme** : dix mini-jeux (mosaïques, cargaison, livraison, croquettes, cartes, énigmes, maison, perroquet, forge et taverne).

Le chronomètre est facultatif et désactivé par défaut. Musique et sons se coupent dans les paramètres.

## Installer et sauvegarder

Le jeu s'installe comme une application et fonctionne hors ligne après une première visite. Quand une nouvelle version est publiée, l'écran « Mise à jour des chatons » la télécharge au lancement puis relance le jeu ; si l'enfant joue déjà, elle sert au lancement suivant.

| Appareil | Installation |
|---|---|
| Android (Chrome) | Menu ⋮, puis « Installer l'application » ou « Ajouter à l'écran d'accueil » |
| iPhone (Safari) | Bouton Partager, puis « Sur l'écran d'accueil » |

- La partie est enregistrée dans le navigateur de l'appareil. Effacer les données du site efface les chatons.
- « Exporter », dans les paramètres, crée un fichier de sauvegarde. Il s'importe depuis la page d'accueil, sur le même appareil ou sur un autre.
- Sur iPhone, l'application installée a son propre stockage : exporter le chaton depuis Safari, puis l'importer dans l'application. Safari peut aussi effacer les données d'un site non installé et non ouvert depuis 7 jours.
- Une nouvelle version se télécharge en arrière-plan et s'affiche au lancement suivant.

## Développer

Le jeu est écrit en HTML, CSS et JavaScript, sans dépendance ni compilation. Pour le lancer, ouvrir [index.html](index.html) dans un navigateur récent.

| Besoin | Commande |
|---|---|
| Lancer les tests (Node.js) | `node --test tests/*.test.js` |
| Servir le jeu, pour tester le hors ligne sur `localhost` | `python -m http.server 8000` |
| Construire le site publié dans `_site/` | `python tools/build_site.py` |
| Simuler l'économie du jeu | `node tools/simuler_economie.js` |

Pour jouer depuis un téléphone du même réseau Wi-Fi, ajouter `--bind 0.0.0.0` à la commande du serveur et ouvrir `http://ADRESSE-IP-DU-PC:8000`. À réserver à un réseau de confiance. Le hors ligne n'y est pas disponible : il demande HTTPS ou `localhost`.

### Organisation

| Chemin | Contenu |
|---|---|
| [index.html](index.html) | Page de base, charge les scripts dans l'ordre |
| [src/app.js](src/app.js) | État de la partie, sauvegardes, déplacements et actions |
| [src/game.js](src/game.js) | Règles du jeu, sans affichage |
| [src/data.js](src/data.js) | Villages, salles, quêtes, objets, ennemis et textes |
| [src/save-file.js](src/save-file.js) | Export et import des sauvegardes |
| [src/views/](src/views/) | Écrans et gabarits HTML ; éléments partagés dans `common.js` |
| [src/minijeux/](src/minijeux/README.md) | Un dossier par mini-jeu |
| [src/sound/](src/sound/) | Musique et effets synthétisés, sans fichier audio |
| [styles.css](styles.css) | Styles communs et adaptation mobile |
| [assets/visuel/](assets/visuel/) | Illustrations |
| [tests/](tests/) et [tools/](tools/) | Tests automatisés et outils |

### À savoir avant de modifier

- Un nouveau champ du chaton doit être ajouté à `restorePlayer` dans [src/save-file.js](src/save-file.js), sinon il est perdu à l'import. Un test le vérifie.
- Une image placée dans un nouveau dossier doit être ajoutée à `SITE_FILES` dans [tools/build_site.py](tools/build_site.py), sinon elle n'est pas publiée.
- Chaque commit publie une version : numéro et changements dans le [journal des versions](CHANGELOG.md), même numéro dans [a-propos.html](a-propos.html).

### Publication

Un push sur `main` qui touche aux fichiers du jeu lance le workflow [Pages](.github/workflows/pages.yml). Il publie seulement les fichiers chargés par le jeu : documents, tests et outils n'y sont pas.

## Documentation

- [Index de la documentation](docs/README.md)
- [Règles du jeu](docs/systemes/regles-de-reference.md)
- [Histoire et univers](docs/lore/README.md)
- [Feuille de route](docs/ROADMAP.md)
- [Journal des versions](CHANGELOG.md)
- [Mentions légales et contact](https://magend-salocin.github.io/Les_Chatons_Multiplicateurs/a-propos.html)
