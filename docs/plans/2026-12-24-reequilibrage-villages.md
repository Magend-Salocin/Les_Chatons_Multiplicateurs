# Plan : boutiques, équipement, mini-jeux et équilibrage des sept villages

Plan d'exécution autonome, validé le 24 décembre 2026. Chaque étape est un prompt indépendant, publié comme une version (commit + push). La case cochée indique qu'une étape est publiée : une session qui reprend lit ce fichier et attaque la première case vide.

## Décisions validées

| Sujet | Décision |
|---|---|
| Boutiques | **2 par village** : une boutique de soins, une boutique d'équipement. Le Village des Chatons garde ses 3 boutiques, le Port en reçoit une deuxième, les 5 autres villages en reçoivent 2. Total : 14 boutiques. |
| Équipement | **Trois emplacements** : arme, protection, porte-bonheur. Un seul objet équipé par emplacement. Chaque arc propose un niveau supérieur. Les sauvegardes gardent le meilleur objet équipé de chaque emplacement. |
| Mini-jeux | **Pas de nouveau mini-jeu.** Chaque village reçoit au moins un mini-jeu existant (Taverne, Livraison, Cargaison, Mosaïques, Forge), avec des niveaux sur les tables de son arc, débloqué par un chapitre précis. |
| Armes | Une arme ajoute **au plus un dé** (4 dés en tout). Les niveaux suivants ajoutent des dégâts fixes après la multiplication. |
| Taverne | **Une seule partie par profil**, quel que soit le village. Seul l'hôte change. |
| Difficulté | Avec l'équipement de son arc, le héros bat le boss dans **60 à 80 % des cas sans soin** et 95 % avec 2 soins. |
| Autonomie | Commit + push à chaque étape ; rééquilibrer ennemis et récompenses des arcs 1 à 7 ; inventer PNJ et textes marqués « provisoire » ; générer les portraits avec le skill `generer-images`. |

## Règles communes à chaque étape

1. **Avant** : `git status`. Si des fichiers modifiés n'appartiennent pas au plan, ne pas les toucher et ne commiter que les fichiers de l'étape (`git add <chemins>`, jamais `git add -A`).
2. **Pendant** : suivre les conventions du dépôt (code en anglais pour les identifiants, textes et commentaires en français, fonctions courtes, `data.js` fait foi). Tout texte ou nom inventé porte un commentaire `// provisoire` dans le code et figure dans le compte rendu final.
3. **Tests** : `node --test tests/game.test.js tests/taverne.test.js tests/livraison.test.js tests/economie.test.js` au vert, plus les nouveaux tests de l'étape. Ajouter un test pour chaque règle nouvelle et pour chaque migration de sauvegarde.
4. **Vérification visuelle** quand l'étape touche l'interface : serveur local sur un port libre (jamais 8765, qui garde les données de l'utilisateur), Chrome au format téléphone (iframe 390 × 844), aucune erreur de console, pas de débordement horizontal. Effacer les données de test du port utilisé.
5. **Publication** : nouvelle version mineure (section datée en haut de `CHANGELOG.md`, même numéro dans `a-propos.html`), commit en français `feat|fix|docs: … (0.X.0)` terminé par la ligne Co-Authored-By, puis `git push origin main`. Si le push est refusé : `git pull --rebase`, retester, repousser. Jamais de force push.
6. **Cocher** l'étape dans ce fichier, dans le même commit.
7. **En cas de blocage** (test impossible à faire passer, outil indisponible) : annuler les changements de l'étape, noter la raison sous l'étape, passer à l'étape suivante si elle n'en dépend pas.

## Catalogue (calé à l'étape 1)

Prix et effets calés par le simulateur (`docs/systemes/economie.md`). Les noms marqués * sont nouveaux et provisoires.

| Arc | Village | Soins (boutique de soins) | Arme | Protection | Porte-bonheur |
|---|---|---|---|---|---|
| 1 | Chatons | Poisson grillé 10 PV (15), Pelote 15 PV (20), Potion 20 PV (30) | Griffe acérée : +1 dé (60) | Bouclier en carton : −5 dégâts (40) | Collier magique : +1 critique (80) |
| 2 | Port | Soupe de la mer 30 PV (35) | Crochet de marin* : +1 dé, +3 dégâts (280) | Coquille solide : −7 (190) | — |
| 3 | Épave | Thé des hublots* 35 PV (40) | Harpon du Grand Thon* : +1 dé, +6 (320) | Casque de scaphandre* : −9 (220) | Boussole porte-bonheur* : +1 critique, +10 % d'or des combats (260) |
| 4 | Collines | Galette du meunier* 50 PV (50) | Marteau des moulins* : +1 dé, +9 (350) | Tablier de meunier* : −11 (240) | — |
| 5 | Forêt | Miel des racines* 60 PV (60) | Griffes de ronce* : +1 dé, +12 (380) | Cape d'écorce* : −13 (260) | Trèfle de la forêt* : +2 critique (280) |
| 6 | Montagnes | Soupe des cimes* 70 PV (70) | Pic des bâtisseurs* : +1 dé, +15 (410) | Armure de pierre* : −15 (280) | — |
| 7 | Bibliothèque | Infusion des archives* 80 PV (80) | Plume d'Ariane* : +1 dé, +18 (440) | Reliure enchantée* : −17 (300) | Étoile d'Ariane* : +2 critique, +20 % d'or (290) |

- La Coquille solide passe de −8 à −7 dégâts pour garder une progression régulière.
- Le bonus de dégâts s'ajoute **après** la multiplication (dés × critique) : il ne change pas le calcul demandé à l'enfant. Une arme n'ajoute jamais plus d'un dé, pour garder des multiplications raisonnables.
- Chaque boutique de soins revend aussi les deux meilleurs soins des arcs précédents. Chaque boutique d'équipement propose l'arme et la protection de son arc, plus le porte-bonheur s'il y en a un.
- Marchands : de préférence des PNJ déjà présents dans le village ou dans la bible narrative (`docs/lore/b_*.md`) ; sinon un nouveau PNJ provisoire.

## Mini-jeux par village (proposition, ajustée à l'étape 5)

| Village | Mini-jeux | Débloqué par |
|---|---|---|
| Chatons | Mosaïques (existant), Taverne des Moustaches (existant), Forge (existant), Cartes chez les marchands (existant) | inchangé |
| Port | Cargaison (existant) ; Taverne des Moustaches à la Taverne du Phare, hôte Capitaine Barbe-Grise | Taverne : chapitre « Le Crabe pinceur » (port-crab) |
| Épave | Mosaïques « Hublots du Grand Thon », niveaux sur les tables 6 et 7 | chapitre 1 de l'Épave (epave-crates) |
| Collines | Livraison (existant) ; Taverne des Moustaches à la Taverne du Moulin, hôte Gustave le meunier | Taverne : chapitre 2 des Collines (collines-mulots) |
| Forêt | Livraison « Sentiers de la forêt », tournées sur les tables 8 et 9 | chapitre 2 de la Forêt (foret-seeds) |
| Montagnes | Cargaison « Monte-charge des bâtisseurs », niveaux sur les tables 9 et 10 ; Forge au Refuge des Cimes | chapitres 1 et 2 des Montagnes |
| Bibliothèque | Mosaïques « Vitraux des archives », révision des tables 2 à 10 ; Taverne des Moustaches, hôte Dame Sépia | chapitres 1 et 3 de la Bibliothèque |

Les nouveaux marchands proposent automatiquement les Cartes, comme les anciens.

## Étapes

### Étape 1 — Simulateur d'économie et cibles d'équilibrage

- [x] Publiée (0.57.0). Cible 3 relevée à 250 pièces (voir `docs/systemes/economie.md`).

> Lis `docs/plans/2026-12-24-reequilibrage-villages.md` (règles communes). Crée `tools/simuler_economie.js` : un simulateur Node qui joue le parcours complet arc par arc (chapitres d'histoire, un passage de donjon par jour, deux séances de mini-jeux par jour) à partir de `src/data.js` et `src/game.js`, avec un joueur qui répond juste à 80 % et achète l'équipement de son arc dès qu'il le peut. Il affiche par arc : or gagné et dépensé, niveau et PV du héros, taux de victoire contre chaque boss avec 0, 1 et 2 soins. Écris `docs/systemes/economie.md` avec les cibles : (1) avec l'équipement de son arc, le héros bat le boss de l'arc dans 60 à 80 % des cas sans soin et dans 95 % des cas avec 2 soins ; (2) l'équipement d'un arc coûte à peu près l'or des chapitres de cet arc plus deux jours de jeu ; (3) au début d'un arc, un joueur qui a tout acheté garde moins de 150 pièces. Calcule les prix et effets définitifs du catalogue du plan (marge ±30 %) et reporte-les dans ce fichier à la place des valeurs de départ. Le simulateur doit fonctionner avec les données actuelles et avec le catalogue cible (données de test internes au simulateur tant que les étapes 2 et 3 ne sont pas faites).

### Étape 2 — Équipement à trois emplacements

- [x] Publiée (0.58.0)

> Lis le plan (règles communes, décisions). Remplace les bonus codés en dur (`claw`, `collar`, somme des défenses dans `src/app.js`) par un système générique : chaque objet d'équipement a `slot` (`weapon`, `armor`, `charm`) et ses effets (`attackDice`, `damageBonus`, `defense`, `crit`, `goldBonus`). Un seul objet équipé par emplacement : en équiper un autre retire le précédent. Les règles pures vont dans `src/game.js` (calcul des bonus, migration), l'affichage dans les vues existantes (inventaire : emplacement de chaque objet et objet équipé). Le bonus de dégâts s'ajoute après la multiplication. Migration des sauvegardes : garder le meilleur objet équipé de chaque emplacement, les autres restent dans l'inventaire. Les 4 équipements actuels reçoivent leur emplacement, sans changement d'effet. Mets à jour `docs/systemes/personnage.md` et `combat.md`. Tests : calcul des bonus, échange d'objet dans un emplacement, migration d'une ancienne sauvegarde avec bouclier et coquille équipés ensemble.

### Étape 3 — Catalogue d'articles et boutiques des sept villages

- [x] Publiée (0.59.0). Marchands repris des PNJ du village quand c'était possible (Mécano Miaou, Père Sureau, Filou, Flocon, Papi Rabot, Docteur Ronron, Madame Page) ; nouveaux : Cordage, Coquillette, Boulon, Farinette.

> Lis le plan et `docs/systemes/economie.md`. Ajoute les articles du catalogue (valeurs de l'étape 1) dans `src/data.js` et crée les boutiques : une boutique de soins et une d'équipement dans chaque village (le Village des Chatons garde ses 3 boutiques, le Port en reçoit une de plus). Chaque boutique a un marchand, un nom, une icône, un message d'accueil et un portrait (portrait provisoire : icône, tant que l'étape 7 n'est pas faite). Les villages sans marché en reçoivent un sur leur place, avec une carte « Le marché » comme au Village des Chatons ; mets à jour les vues, la carte du village et les tests qui vérifient l'absence de marché. Vérifie que les Cartes s'ouvrent chez les nouveaux marchands et que le marchandage fonctionne pour chaque article. Ajoute les nouveaux articles au Carnet si les objets y figurent. Mets à jour `docs/systemes/marchandage.md` (liste des boutiques) et `docs/ROADMAP.md`.

### Étape 4 — Rééquilibrage des ennemis et des récompenses (arcs 1 à 7)

- [x] Publiée (0.60.0). Soins des arcs 4 à 6 renforcés (50, 60, 70 PV) pour atteindre 95 % avec 2 soins.

> Lis le plan et `docs/systemes/economie.md`. Avec `tools/simuler_economie.js` et le catalogue réel, ajuste PV, dés et bonus d'attaque des ennemis, or des combats, objets laissés par les ennemis et récompenses des chapitres et quêtes secondaires des arcs 1 à 7 pour atteindre les cibles. Ne change pas les tables travaillées par chaque arc. Garde des écarts doux d'un arc à l'autre. Mets à jour les commentaires « provisoire » de `src/data.js` sur la force des ennemis quand une valeur est calée par la simulation, et reporte le tableau final (avant / après) dans `docs/systemes/economie.md`. Tests : les cibles du simulateur deviennent un test automatique (`tests/economie.test.js`) qui échoue si un arc sort des cibles.

### Étape 5 — Lieux de mini-jeux par village

- [x] Publiée (0.61.0). Taverne de la Bibliothèque ouverte par le chapitre 3 (bibliotheque-secret).

> Lis le plan (tableau des mini-jeux). Généralise l'accès aux mini-jeux : au lieu des drapeaux `workshop`, `quay`, `post` réservés à un village, chaque village décrit ses lieux de mini-jeux dans `src/data.js` (type de mini-jeu, nom du lieu, hôte, niveaux proposés, chapitre qui le débloque). Garde les lieux actuels identiques pour le joueur (mêmes noms, mêmes niveaux, même progression dans les sauvegardes). La Taverne des Moustaches s'ouvre depuis la taverne de chaque village indiqué, avec le tavernier du village comme hôte (nom passé à la page, même partie par profil). Mets à jour `src/minijeux/README.md`. Tests : chaque lieu existant rend comme avant, un lieu verrouillé n'apparaît pas avant son chapitre, compatibilité des sauvegardes.

### Étape 6 — Niveaux de mini-jeux pour les nouveaux villages

- [x] Publiée (0.62.0)

> Lis le plan et le tableau des mini-jeux. Ajoute les niveaux propres aux villages : Mosaïques « Hublots du Grand Thon » (tables 6 et 7) et « Vitraux des archives » (révision 2 à 10), Livraison « Sentiers de la forêt » (tables 8 et 9), Cargaison « Monte-charge des bâtisseurs » (tables 9 et 10), Taverne au Port, aux Collines et à la Bibliothèque, Forge au Refuge des Cimes. Les images de mosaïques manquantes utilisent un portrait existant en attendant l'étape 7. Récompenses en or alignées sur `docs/systemes/economie.md`. Chaque tavernier annonce son mini-jeu dans une conversation courte au moment du chapitre qui le débloque (texte provisoire), et une quête du jour par village nouveau renvoie vers son mini-jeu. Mets à jour les documents de chaque mini-jeu dans `docs/systemes/`. Relance le simulateur : l'or des mini-jeux ne doit pas faire sortir un arc des cibles.

### Étape 7 — Portraits des nouveaux marchands

- [x] Publiée (0.63.0) : quota ChatGPT épuisé, images restantes dans la file

> Lis le plan. Utilise le skill `generer-images` pour produire les portraits des nouveaux marchands et hôtes (et les images de mosaïques manquantes si le temps le permet), dans le style de `docs/style/style-visuel.md`, aux chemins prévus par `docs/style/file-images.md` (ajoute-les à la file avec leurs prompts). Branche chaque image dans `src/data.js` et vérifie le rendu. Si ChatGPT n'est pas disponible (session fermée, quota, erreur répétée), arrête cette étape, garde les icônes provisoires et note la liste des images restantes dans la file d'images.

### Étape 8 — Parcours complet et compte rendu

- [x] Publiée (0.64.0)

> Lis le plan. Rejoue le parcours complet avec le simulateur et, dans Chrome, vérifie sur un profil de test l'accès à chaque boutique et à chaque mini-jeu de chaque village, au bon chapitre. Corrige ce qui bloque. Mets à jour `docs/ROADMAP.md` (état actuel, ce qui reste à relire). Écris `docs/comptes-rendus/2026-12-25.md` : versions publiées, décisions prises seul, liste de tous les textes, noms et valeurs provisoires à relire, images manquantes, points à tester avec des enfants. Coche cette étape : le plan est terminé.

## Prompt de lancement en autonomie

À coller dans une nouvelle session Claude Code ouverte sur le dépôt :

> Exécute le plan `docs/plans/2026-12-24-reequilibrage-villages.md` en autonomie complète. Pour chaque étape non cochée, dans l'ordre : lis le plan, exécute le prompt de l'étape en respectant les règles communes, publie (commit + push sur origin/main), coche l'étape, puis passe à la suivante sans attendre de réponse. Les décisions du plan sont validées : ne pose pas de question, tranche toi-même et note tes choix dans le compte rendu final. Arrête-toi quand l'étape 8 est cochée.
