# Journal des versions

Chaque commit publie une nouvelle version mineure (0.2.0, 0.3.0…). Pour chaque commit :

1. Ajouter une section en haut de ce fichier avec le numéro de version, la date et les changements majeurs visibles par le joueur ou utiles au projet.
2. Reporter le même numéro dans [a-propos.html](a-propos.html) (encadré « Version » et pied de page).

Un test automatisé vérifie que la version de la page À propos correspond à la dernière version de ce fichier.

## 0.118.0 — 31 décembre 2026

- 22 nouveaux morceaux : chaque village, chaque taverne et chaque donjon a maintenant sa propre musique, dans l'ambiance du lieu. L'école, la carte du royaume et les combats contre les gardiens ont aussi la leur.
- De nouveaux instruments : violon, violoncelle, piano, harpe, flûte, clarinette, cor, accordéon et célesta. Dans la plupart des nouveaux morceaux, un autre instrument reprend la mélodie un passage sur deux.
- Un morceau reprend là où il s'était arrêté quand on revient dans un lieu.
- Le jukebox des tavernes est rangé par famille. Les musiques d'un village s'y ajoutent quand il est ouvert.

## 0.117.0 — 31 décembre 2026

- Les 102 cartes du royaume des territoires sont redessinées dans le même style que le chaton : chats, souris, oiseaux, crabes et autres habitants, souvent avec un objet lié à leur rôle.
- Chaque personnage est devant un lieu de son village : 38 décors, de la forge aux fonds marins et aux archives.
- L'image remplit la carte dans la main, l'album et la vente. Sur le plateau, les pastilles montrent le visage du personnage.
- Pour le projet : `node tools/dessiner_cartes.js` dessine les cartes à partir de `tools/cartes/`.

## 0.116.0 — 31 décembre 2026

- Les sept villages ont un plan illustré, avec leur décor et leurs propres bâtiments, à la place des points ronds. Ces bâtiments remplacent aussi les emojis sur les cartes de la place.
- Sur le plan, un premier toucher envoie le chaton de l'enfant vers le lieu, le long des chemins et avec un bruit de pattes. Un deuxième toucher permet d'entrer.
- « Voyager » ouvre la carte du royaume : chaque village montre ses lieux, ce qu'il reste à y découvrir et son donjon. Les villages fermés sont sous les nuages, avec l'indice pour les ouvrir.
- Le restaurant et la Patrouille sont des lieux du village, séparés de la taverne. La Taverne des Moustaches devient le Restaurant des Moustaches et ouvre dans les sept villages, chacun avec son hôte. Les parties en cours sont conservées.
- Écran de chargement au lancement et écran de mise à jour avec sa progression quand une nouvelle version arrive.
- Un son qui échoue ne bloque plus le jeu.

## 0.115.0 — 31 décembre 2026

- Nouvelle page « Ma garde-robe » dans l'onglet Chaton : pelage, visage, costume, chapeau, objet et bouclier se changent, et le chaton se tourne dans quatre sens. Certaines pièces s'essaient puis s'achètent avec l'or du jeu ; celles du métier sont offertes.
- Le chaton personnalisé apparaît au village, dans les quêtes, les cartes, les donjons et les combats, où il marche, attaque et réagit. Une ancienne sauvegarde garde l'image de son métier jusqu'au premier changement de tenue.
- Mini-jeux : le chaton de l'enfant joue dans la Patrouille, la Livraison, l'énigme des coussins, la Taverne, la Pluie de Croquettes et les Mosaïques.
- Taverne : les clients et les employés sont redessinés d'après leurs portraits, avec des expressions pour attendre, se réjouir, manger et se fâcher.
- La tenue et les pièces achetées suivent la sauvegarde exportée.

## 0.114.0 — 31 décembre 2026

- Arbre à Chat : les trois salles du Jardin des Croquettes ont leurs dessins, un buisson au chapeau d'explorateur, un pont de ficelle et un nid de pie, à la place des emojis.
- Crique des Moustaches : sept objets de décor sur dix sont prêts. Ils s'afficheront quand la série sera complète.

## 0.113.0 — 31 décembre 2026

- Nouveau mini-jeu, la Patrouille du Chaton : le chaton lancier avance seul, charge les chapardeurs, monte de niveau et affronte un chef. Le lait et la halte se gagnent avec une multiplication.
- Patrouille : quatre routes de trois difficultés, dans les tavernes du Village des Chatons, de l'Épave, de la Forêt et des Montagnes, ouvertes dès l'arrivée au village.
- Patrouille : lance, casque, bouclier et bottes se renforcent avec les croquettes ramassées, gardées même après une défaite. La progression suit le chaton dans la sauvegarde exportée.
- Nouveau mini-jeu, la Pluie de Croquettes : des pièces tombent dans la gamelle et un chat mange les lignes pleines. À la Réserve de Croquettes du Village des Chatons et au Grenier du Moulin des Collines.
- Mes cartes : trois vues, « Mon paquet », « Toutes » et « Équipes », et une fiche par carte pour l'ajouter ou la retirer.
- Mes quêtes : l'onglet « Quêtes » montre les quêtes en cours ; les quêtes terminées sont dans l'onglet Chaton.

## 0.112.0 — 31 décembre 2026

- Onglet Chaton : une tuile par page, avec le sac, les quêtes, les cartes, les mini-jeux et le carnet du héros. La fiche présente la compétence du métier.
- Jeu de cartes : le paquet se construit dans l'onglet Chaton, « Mes cartes ». Les boutiques gardent la partie et les cartes à vendre.
- Mes mini-jeux : une nouvelle page montre ce qui a été réussi dans chaque jeu et les villages où y jouer.
- Mes quêtes : les quêtes terminées sont rangées par village, quêtes secondaires comprises.

## 0.111.0 — 31 décembre 2026

- Taverne : pendant une conversation, les deux personnages se font face, et trois petits points annoncent celui qui va répondre.
- Taverne : un fil de visages montre l'avancée de la discussion, et le bouton indique qui prend la parole, puis mène à la quête.

## 0.110.0 — 31 décembre 2026

- Jeu de cartes : 102 cartes au lieu de 12, soit 12 de départ et 6 par commerçant. Dix effets, dont piocher, voler une croquette, doubler son influence et renforcer ses voisins.
- Jeu de cartes : le chaton construit son paquet de 24 cartes dans « Mon paquet de cartes », avec deux exemplaires au plus de chacune.
- Jeu de cartes : la première victoire contre un commerçant offre une carte et ouvre la vente des siennes, de 10 à 60 pièces.
- Jeu de cartes : des chats différents du même village ou de la même équipe, réunis sur un lieu, forment une chaîne et rapportent chacun +1 influence.
- Jeu de cartes : une victoire rapporte 30 pièces la première fois, puis 12. Les commerçants jouent de mieux en mieux d'un village à l'autre.
- Outils : `tools/simuler_cartes.js` mesure l'équilibre des paquets et `tools/dessiner_cartes.js` dessine les cartes sans portrait.

## 0.109.0 — 31 décembre 2026

- Taverne : les conversations se jouent sur scène, une réplique à la fois, avec deux personnages face à face. La nouvelle quête est annoncée par une notification à la dernière réplique.
- Boutiques : dans l'onglet « Dialogue », le marchand et sa bulle restent à l'écran pendant que les questions défilent. La page ne remonte plus à chaque réponse.
- Mini-jeux de la forge et de la taverne : le texte ne se surligne plus lors d'un appui long ou répété sur les boutons.

## 0.108.0 — 31 décembre 2026

- Maison du Chaton : douze meubles de décoration, « Les trésors de Papi Rabot », en vente contre des pelotes d'or une fois la maison terminée.

## 0.107.0 — 31 décembre 2026

- Salon des Énigmes : cinq nouvelles énigmes, soit 50 et quatre bonus. Deux tentes, deux carrés, croquette dans la pelle, poisson qui fait demi-tour et sept différences.
- Bâtonnets : le jeu choisit le bâtonnet le plus proche du doigt.

## 0.106.0 — 31 décembre 2026

- Salon des Énigmes : huit nouvelles énigmes, soit 45 et quatre bonus. Grenouilles, lampes, tour de coussins, cruches, panier coincé, coussins à pousser et deux balances.
- Salon des Énigmes : aux balances, la chance ne sert à rien. Une réponse n'est acceptée que si les pesées la rendent certaine.

## 0.105.0 — 31 décembre 2026

- Salon des Énigmes : dix nouvelles énigmes, soit 37 et quatre bonus. Quatre chemins à parcourir ou à tracer, cinq énigmes dessinées et une étagère à remplir.
- Salon des Énigmes : les chemins se jouent avec des pattes de direction ou les flèches du clavier, et reculer est gratuit.

## 0.104.0 — 31 décembre 2026

- Taverne des Moustaches : même habillage « Les Échoppes de la Guilde » que la forge, avec auvent brun, enseigne et fond clair. Les règles ne changent pas.
- Taverne des Moustaches : la bulle de conseil montre le portrait de l'hôte du village (Moustache, Barbe-Grise, Gustave ou Dame Sépia).
- Taverne des Moustaches : textes plus contrastés, boutons d'au moins 44 px et listes plus lisibles sur les petits téléphones.

## 0.103.0 — 31 décembre 2026

- Forge de Brindille : nouvel habillage « Les Échoppes de la Guilde ». Auvent rayé, enseigne en bois et atelier clair remplacent le fond sombre. Les règles et les commandes ne changent pas.
- Forge de Brindille : une étape finie porte une coche et la zone parfaite du marteau une étoile, pour ne pas dépendre des couleurs.
- Mini-jeux : les styles communs de ce thème sont dans `src/minijeux/echoppe.css`, prêts pour les autres pages autonomes.

## 0.102.0 — 31 décembre 2026

- Le Perroquet messager : une fois la Maison du Chaton terminée, Papaye livre des colis en rebondissant sur des cordes à tendre entre des clous. Dix livraisons, d'une à quatre cordes.
- Les pelotes d'or achètent aussi les cordes des livraisons. Chaque première livraison donne une pièce-indice.

## 0.101.0 — 31 décembre 2026

- Salon des Énigmes : huit nouvelles énigmes, soit 27 et quatre bonus. Quatre demandent de ranger des chatons ou des objets en suivant des indices, trois sont des traversées, une est un portrait glissant plus petit.
- Salon des Énigmes : un voyage raté s'annule sans tout recommencer, et les énigmes résolues sont rangées par famille.

## 0.100.0 — 31 décembre 2026

- Taverne des Moustaches : plus d'écran d'accueil, le jeu s'ouvre sur la préparation du jour. « Recommencer à zéro » est en bas de la préparation.
- Taverne et forge : même bandeau et même flèche de retour que les autres lieux, et un bouton « Terminé » au bilan.
- Taverne et forge : quitter en pleine partie demande une confirmation. À la taverne, le service se met en pause.

## 0.99.0 — 31 décembre 2026

- Le Salon des Énigmes ouvre à la Grande Bibliothèque : 19 énigmes de logique sans calcul avec Madame Page, des pièces-indices à trouver et des pelotes d'or à gagner.
- La Maison du Chaton : les pelotes d'or achètent 24 meubles chez Papi Rabot. Bien placés dans les quatre pièces, ils rendent heureux douze invités, qui offrent des pièces-indices et quatre énigmes bonus.
- Une valse pour ces deux lieux, à réécouter au jukebox.

## 0.98.0 — 31 décembre 2026

- Livraison de croquettes : la tournée se joue en plein écran. Une carte de départ explique les commandes, puis la route, les compteurs et les touches tiennent ensemble sur l'écran, sans défilement. « Terminé » ramène à la liste des tournées.
- Livraison de croquettes : l'affichage s'adapte à l'ordinateur et au téléphone couché.

## 0.97.0 — 30 décembre 2026

- README : réécrit, plus court et à jour, avec une partie pour jouer et une partie pour développer.
- Règles de référence : départ, progression et compétences de métier mis à jour.

## 0.96.0 — 30 décembre 2026

- README : présentation du jeu, lien pour jouer en ligne et trois captures d'écran.

## 0.95.0 — 30 décembre 2026

- Carte : la phrase qui indique le donjon est correcte dans tous les villages, même quand son nom est au pluriel.

## 0.94.0 — 30 décembre 2026

- Voyager : les panneaux des destinations sont plus petits, les six tiennent sur un écran de téléphone.
- Carte : les lieux sont mieux espacés dans les sept villages. Leurs noms ne se chevauchent plus et ne sont plus coupés au bord, même à 320 px de large.

## 0.93.0 — 30 décembre 2026

- Lisibilité : les boutons verts et bleus sont plus foncés, leur texte blanc se lit mieux. Les flèches des portes du donjon et les pattes « valider » et « M'entraîner » suivent le même vert.
- Combat : les points de vie ont un contour foncé, lisible sur la barre verte comme sur la rouge.

## 0.92.0 — 30 décembre 2026

- Sauvegardes : un fichier exporté peut être importé depuis la page d'accueil, sur le même appareil ou sur un autre. Le chaton reprend sur la place de son village. S'il existe déjà sur l'appareil, le jeu demande avant de le remplacer.
- Sauvegardes : la partie de la Taverne des Moustaches est exportée avec le chaton. Un fichier abîmé ou étranger au jeu est refusé, et seules les données connues sont reprises.
- Petits téléphones : la carte d'un chaton est lisible sur la page d'accueil à 320 px de large.

## 0.91.0 — 30 décembre 2026

- Chaton : le sac est rangé en trois onglets, « Équipement », « Objets » et « Badges ». On touche une tuile, sa fiche explique et propose l'action. Les 17 badges du jeu sont visibles, avec leur effet et la façon de les gagner.
- Petits téléphones : le pavé de calcul tient dans la fenêtre. Les touches 5, 0 et « valider » étaient coupées à 320 px de large.
- Quêtes : les quêtes terminées sont repliées sous les quêtes en cours. « Partir au donjon » montre le donjon du village.
- Interface : mêmes listes pour les questions aux marchands et les mini-jeux, pastilles dans le coin des onglets et des images, boutons plus faciles à toucher, ponctuation qui ne commence plus une ligne. Une destination verrouillée n'a plus de flèche.

## 0.90.0 — 30 décembre 2026

- Marchands : 34 « Souvenirs du royaume » dans l'onglet « Dialogue ». Ces textes sur l'histoire du royaume s'ouvrent quand une quête d'histoire est rendue. Une pastille compte ceux qui n'ont pas été lus (textes provisoires).
- Marchands : leurs réponses s'affichent dans la bulle en haut de l'écran, à la place du mot d'accueil.
- Mini-jeux : petits sons pour les gestes des six jeux.

## 0.89.0 — 30 décembre 2026

- Mosaïques : le portrait caché s'affiche enfin (l'adresse de son image était fausse). Souris dessinées avec leurs croquettes restantes, jauge par couleur, miettes et confettis.
- Cargaison : cercles à l'endroit où la paire va se poser, alerte quand la cale est presque pleine, lots et réactions en chaîne affichés, départ du bateau. Le bateau et la nacelle sont des dessins provisoires.
- Livraison : route redessinée avec quatre décors, coursier animé, poussière, étincelles et recharge visible du turbo. La jauge « Livrés » se remplit.
- Forge : mini-jeu réécrit en cinq étapes, avec trois objets à forger, une multiplication pour la trempe et des étoiles.
- Taverne : arrivée des clients, pièces qui rejoignent la caisse, nombres du bilan animés, salle visible dès l'accueil.
- Mini-jeux : effets visuels communs, sans son, désactivés si l'appareil réduit les animations.

## 0.88.0 — 30 décembre 2026

- Partie de cartes : plateau illustré, lieux et cartes dessinés, portraits des chats posés. Les six nouveaux dessins de chats et ceux du Jardin, de l'Arbre à Chat et du Trésor sont provisoires.
- Partie de cartes : les cinq cartes tiennent dans l'écran. L'aperçu d'un coup dit si le lieu est pris ou combien il manque, y compris pour un déplacement, et prévient quand un départ donne le lieu au commerçant. Aide « Comment jouer ? ».
- Partie de cartes : animations muettes (cartes qui volent, gains, prises de lieux, étoiles de fin de manche, confettis), désactivées si l'appareil réduit les animations.
- Partie de cartes : objectif de 12 points au lieu de 10, commerçant un peu moins fort en calcul, récolte impossible quand la réserve est pleine.

## 0.87.0 — 30 décembre 2026

- Musique : cinq mini-jeux ont leur propre morceau, aux instruments à cordes. « Berceuse du port » pour la Cargaison de Pelotes, « Chemin de campagne » pour la Livraison de croquettes, « Harpe de bibliothèque » pour la partie de cartes, « Violon de la taverne » pour la Taverne des Moustaches et « Le violoncelle de Brindille » pour la Forge.
- Tavernes : un onglet « Jukebox » permet d'écouter les dix musiques du jeu. Le morceau choisi joue tant que le chaton reste à la taverne.
- Boutiques : trois onglets, « Vente », « Dialogue » et « Mini-jeux ». Chaque marchand répond à trois questions, sur son métier, son village et avec un conseil (textes provisoires).
- Boutiques : deux boutons pour chaque objet. « Acheter » fait payer le prix affiché, sans calcul. « Négocier » pose une multiplication : 20 % de remise si elle est juste, 10 % de supplément sinon, à la place de l'ancien supplément au dé.

## 0.86.0 — 30 décembre 2026

- Donjon : les salles de l'Épave du Grand Thon ont leur propre décor, l'intérieur d'un vieux bateau avec hublots, cordages, algues et flaques d'eau, dans la salle et sur le plan.

## 0.85.0 — 30 décembre 2026

- Nouveaux portraits de Rouille-Poil, Filou le renard, Flocon, les Marmottes bâtisseuses et Pistache la coursière, dans leurs lieux et dans les conversations. Tous les personnages du jeu ont maintenant leur illustration.

## 0.84.0 — 28 décembre 2026

- Combat : Octave le Gardien (Épave du Grand Thon), le Bélier têtu (Montagnes) et le Ver gourmand (Grande Bibliothèque) ont leur illustration. Plus aucun ennemi n'est représenté par un emoji.
- Nouveaux portraits de Mécano Miaou, Papi Rabot et Père Sureau, dans leur boutique et dans les conversations.

## 0.83.0 — 28 décembre 2026

- Combat : le Mulot Tournevis (Collines), l'Écureuil chapardeur et le Hérisson grognon (Forêt Interdite) ont leur illustration à la place de l'emoji.

## 0.82.0 — 27 décembre 2026

- Combat : le Gardien Mousseux (Forêt Interdite) et Rocambole le Gardien (Montagnes des Bâtisseurs) ont leur illustration à la place de l'emoji.
- Le Roi des Souris a une nouvelle illustration pour le combat final, dans la Grande Bibliothèque : debout, le grand livre doré serré contre lui.

## 0.81.0 — 27 décembre 2026

- Nouvelle publication du site : celle de la 0.79.0 (combat sur petit écran, bouton ⚡) avait échoué chez GitHub. Aucun changement dans le jeu.

## 0.80.0 — 27 décembre 2026

- Nouveaux portraits de Gustave le meunier, Sylve la gardienne, Maître Rocaille et Dame Sépia, dans leur taverne et dans les conversations. Dame Sépia apparaît aussi à l'Atelier des Vitraux.
- Combat : le Grand Grincheux, boss du Moulin des Engrenages, a son illustration à la place de l'emoji.

## 0.79.0 — 27 décembre 2026

- Combat sur petit écran : après une réponse, la fenêtre ne remonte plus en haut. Le pavé de chiffres reste au même endroit pour la multiplication suivante. Même chose pour l'épreuve des tables et les autres séries de questions en fenêtre.
- Combat : les capacités (métier, allié, relance d'un dé) sont regroupées derrière un bouton ⚡ à côté du sac 🎒, avec leur description. Le nombre affiché est celui des capacités prêtes. Le pavé de chiffres remonte d'autant.

## 0.78.0 — 26 décembre 2026

- Cartes de voyage du lore en SVG dans `docs/lore/map/` : la carte du royaume avec la route des 7 régions, puis une carte par région (lieux du village et plan du donjon). Elles sont générées depuis les données du jeu par `tools/build_lore_maps.js`.

## 0.77.0 — 26 décembre 2026

- Suppression des cinq planches ChatGPT d'origine de l'atlas des métiers : le jeu n'utilise que les découpes. Elles restent dans l'historique git.

## 0.76.0 — 26 décembre 2026

- Suppression de deux images de l'atlas des métiers que le jeu n'affichait pas (la planche contact et un second épéiste), qui étaient publiées en ligne pour rien.

## 0.75.0 — 26 décembre 2026

- Toutes les images passent en WebP (portraits, ennemis, atlas des métiers, salle et objets du donjon, planches sources, maquettes et images du lore) : 72 Mo → 17 Mo, et un jeu plus léger à charger. Seules les icônes restent en PNG, comme l'exigent iOS et le manifeste.
- `tools/detour_cutouts.py` produit directement du WebP.

## 0.74.0 — 26 décembre 2026

- Captures des mini-jeux refaites, en WebP (8,1 Mo → 2,4 Mo), avec la livraison en plus.
- Décors du village : seuls les WebP chargés par le jeu sont gardés, les PNG sources sont supprimés.
- Suppression du brouillon brut du lore, repris dans les fichiers de référence.

## 0.73.0 — 26 décembre 2026

- Nettoyage du dépôt : suppression de deux images de donjon jamais utilisées, d'un doublon de planche source et d'un cache Python versionné par erreur.

## 0.72.0 — 26 décembre 2026

- Vignette illustrée pour les cartes de voyage vers les autres villages : un panneau indicateur en bois, vers la maison et vers le voilier.

## 0.71.0 — 26 décembre 2026

- Vignettes illustrées pour la salle de classe et l'atelier des mosaïques du Village des Chatons, et pour le ponton du Port des Moustaches.

## 0.70.0 — 25 décembre 2026

- Taverne des Moustaches : plus d'écran vide sur la version en ligne. Le cache hors ligne servait la page d'accueil du jeu à la place de la Taverne, à cause du `#profil=…` de son adresse.
- Forge de Brindille : le soufflet s'arrête bien quand le doigt glisse hors du bouton, et l'appui long n'ouvre plus de menu sur téléphone.
- Nouveau test : chaque niveau de mosaïque, de chargement et de tournée s'affiche dans tous ses états (en cours, question, victoire, défaite) et dans chaque village.

## 0.69.0 — 25 décembre 2026

- Plus de limite de donjon par jour : un donjon terminé peut être refait aussitôt. Les pièces restent divisées par deux après le premier passage réussi.
- La quête « Gardien de l'Arbre à Chat » demande trois passages, et non plus trois jours différents.

## 0.68.0 — 25 décembre 2026

- Publication réparée : depuis 0.38.0, la mise en ligne échouait car elle cherchait les anciennes cartes de chatons supprimées du projet. Les chatons utilisent leur portrait de métier partout, et les cartes ne sont plus publiées.

## 0.67.0 — 25 décembre 2026

- Village : l'onglet Chaton regroupe la fiche et le sac, comme au donjon. La barre du bas passe à quatre onglets (Village, Carte, Quêtes, Chaton).

## 0.66.0 — 25 décembre 2026

- Donjon : la barre du bas passe à quatre boutons. Un seul bouton pour la salle et le plan (il affiche « Plan » dans la salle et « Salle » ailleurs), Chaton qui regroupe la fiche et le sac, Journal, et Quitter en bas à droite pour rentrer au village.
- Combat : les objets de soin ne sont plus listés sous les personnages. Un bouton 🎒, à côté des dés, ouvre une fenêtre pour choisir l'objet ; la fenêtre se ferme après usage.

## 0.65.0 — 25 décembre 2026

- Nouveaux portraits dessinés pour Père Hublot (Atelier et Cabane du Hublot), Cordage le voilier, Coquillette la cuisinière, Boulon le scaphandrier et Farinette la boulangère, à la place des découpes de l'atlas des métiers.

## 0.64.0 — 25 décembre 2026

- Parcours complet vérifié : boutiques et lieux de mini-jeux des sept villages, ouverts au bon chapitre ; simulateur dans les cibles pour les sept arcs.
- Feuille de route mise à jour et compte rendu du rééquilibrage ([docs/comptes-rendus/2026-12-25.md](docs/comptes-rendus/2026-12-25.md)), avec la liste des noms, textes et valeurs provisoires à relire.

## 0.63.0 — 25 décembre 2026

- File d'images : portraits à générer pour Père Hublot, Cordage, Coquillette, Boulon et Farinette, avec leurs prompts. Le quota de ChatGPT était épuisé : les nouveaux marchands gardent pour l'instant une découpe de l'atlas des métiers.

## 0.62.0 — 25 décembre 2026

- Nouveaux lieux de mini-jeux : l'Atelier des Hublots à l'Épave (2 mosaïques, après « Les caisses du Grand Thon »), le Relais des Sentiers dans la Forêt (2 tournées), le Monte-charge des bâtisseurs dans les Montagnes (2 chargements) et l'Atelier des Vitraux à la Bibliothèque (2 mosaïques, dont une de révision). Hôtes et textes provisoires.
- Huit nouveaux niveaux, sur les tables 6 à 10, et une quête du jour par nouveau lieu.
- Des conversations annoncent chaque nouveau lieu et chaque Taverne du village.
- La Forge des Griffes propose aussi les articles du Chantier des bâtisseurs.
- Le texte de la Cargaison ne parle plus du bateau, puisqu'elle se joue aussi en montagne.

## 0.61.0 — 25 décembre 2026

- Chaque village décrit ses lieux de mini-jeux (`places` dans `src/data.js`) : sorte de mini-jeu, niveaux proposés, chapitre qui l'ouvre, et au besoin son propre nom et son propre hôte. L'Atelier des Mosaïques, le Quai de chargement et le Relais des Coursiers ne changent pas pour le joueur.
- La Taverne des Moustaches s'ouvre aussi au Port (après « Le crabe de la cabine »), dans les Collines (après le chapitre 2) et à la Bibliothèque (après le chapitre 3). C'est la même partie partout ; le tavernier du village accueille le chef.

## 0.60.0 — 25 décembre 2026

- Ennemis rééquilibrés pour les sept donjons : avec l'équipement de son arc, le chaton termine la mission dans 70 à 80 % des cas sans soin, et presque toujours avec deux soins. Les combats durent plus longtemps (2 à 3 attaques par ennemi, 5 à 6 contre un boss), donc plus de multiplications par passage.
- Un ennemi qui revient dans un donjon plus lointain y est plus fort (souris, crabe, mouette).
- Plus d'or en combat, et chaque ennemi laisse le soin de son arc. Galette, miel et soupe des cimes soignent davantage.
- Le test `tests/economie.test.js` vérifie que chaque arc reste dans les cibles.

## 0.59.0 — 25 décembre 2026

- Un marché dans chaque village : une boutique de soins et une boutique d'équipement au Port, à l'Épave, dans les Collines, la Forêt, les Montagnes et à la Bibliothèque (onze nouvelles boutiques).
- 19 nouveaux articles : un soin plus fort par arc (de 30 à 80 PV), une arme, une protection et, un arc sur deux, un porte-bonheur. Les armes ajoutent toujours un seul dé, puis des dégâts en plus après la multiplication.
- Prix revus selon le simulateur : Griffe acérée 60, Bouclier en carton 40, Collier magique 80, Coquille solide 190 (protection de 7 au lieu de 8).
- Les marchands sont surtout des habitants du village (Mécano Miaou, Père Sureau, Filou, Flocon, Papi Rabot, Docteur Ronron, Madame Page). Noms, textes et portraits des nouveaux sont provisoires.

## 0.58.0 — 25 décembre 2026

- Équipement à trois emplacements : une arme, une protection et un porte-bonheur portés à la fois. Un objet acheté est porté tout de suite, à la place de celui du même emplacement. Le Sac montre l'équipement porté.
- Les bonus d'équipement ne sont plus codés en dur : chaque objet décrit ses dés d'attaque, ses dégâts en plus (ajoutés après la multiplication), sa protection, son bonus de critique et son bonus d'or.
- Anciennes sauvegardes : chaque emplacement garde le meilleur objet porté (la Coquille solide plutôt que le Bouclier en carton), les autres restent dans le Sac.

## 0.57.0 — 25 décembre 2026

- Simulateur d'économie (`node tools/simuler_economie.js`) : il joue les sept arcs et mesure l'or, le niveau du héros et les chances de terminer chaque donjon avec 0, 1 ou 2 soins.
- Cibles d'équilibrage et catalogue d'articles calé par arc ([docs/systemes/economie.md](docs/systemes/economie.md)). Constat : avec les ennemis actuels, toutes les missions sont gagnées sans soin et l'or s'accumule.

## 0.56.0 — 24 décembre 2026

- Plan d'exécution en huit étapes pour le rééquilibrage des sept villages : deux boutiques par village, équipement à trois emplacements, catalogue d'articles par arc, ennemis et récompenses recalés par simulation, mini-jeux existants dans chaque village avec des niveaux sur les tables de l'arc ([docs/plans/2026-12-24-reequilibrage-villages.md](docs/plans/2026-12-24-reequilibrage-villages.md)).

## 0.55.0 — 24 décembre 2026

- Taverne des Moustaches : quatre familles d'ingrédients (🐟 poisson, 🌾 farine, 🥕 légumes et herbes, 🥛 lait). Chaque recette demande les siennes, et le message dit laquelle manque. Le garde-manger montre le stock et le conseil de chaque famille, avec un bouton « Compléter pour aujourd'hui ». Les anciennes parties partagent leur stock entre les familles.
- La Taverne a ses sons : clochette d'accueil, commande, cuisson, plat prêt, service, caisse, client fâché et souris, plus une fanfare après une journée parfaite ou un événement réussi. Bouton 🔊 pour les couper, réglage partagé avec le jeu.

## 0.54.0 — 24 décembre 2026

- La Taverne des Moustaches rapporte de l'or au héros : à chaque bilan, 5 pièces plus 1 par client servi (20 au plus), et 5 de plus si l'événement du jour est réussi. Dès la deuxième journée de taverne du même jour, la moitié. Le bilan affiche l'or gagné et le compteur du jeu se met à jour aussitôt.
- Chaque profil garde sa propre partie de taverne.
- Un mini-jeu autonome peut désormais envoyer un résultat au jeu (GameMiniGames.onResult) ; règles dans docs/systemes/taverne.md.

## 0.53.0 — 24 décembre 2026

- Nouveau mini-jeu aux Collines des Moulins, la Livraison de croquettes, au Relais des Coursiers tenu par Pistache la coursière. Une multiplication s'affiche, trois colis arrivent sur une route à trois voies et un seul porte le bon résultat : on change de voie pour l'attraper, on ramasse les croquettes et on évite souris et flaques, avec un turbo qui protège un court instant.
- 8 tournées, une par table de 2 à 9, chacune ouverte par l'épreuve de sa table. Un mauvais colis coûte 3 secondes et montre le bon résultat. Or : 10 + 3 par tournée, +5 sans faute, +1 par 5 croquettes, moitié en rejouant. Nouvelle quête du jour « Livraison du jour ».
- Commandes au clavier (flèches, Espace), aux touches pattes ou en glissant le doigt sur la route. Règles dans docs/systemes/livraison.md ; nom et portrait de la coursière provisoires.

## 0.52.0 — 24 décembre 2026

- Nouveau mini-jeu prototype, la Taverne des Moustaches : gérer la taverne de Moustache jour après jour. On prépare le menu, les ingrédients, l'équipe et la salle, puis on sert les clients en direct (prendre la commande, cuisiner, servir) avant le bilan du jour.
- À la caisse, une commande de 2 ou 3 portions demande de calculer le prix (par exemple 3 × 7), avec une pièce de bonus par portion si le calcul est juste.
- 10 recettes, 10 clients du village, 4 employés à former, 4 niveaux de taverne, du matériel, 6 événements (concours de soupes, visite royale…) et 14 objectifs. Partie sauvegardée à part, sans récompense en or pour l'instant.
- Le bouton « Aider Tavernier Moustache en cuisine » apparaît à la Taverne des Pelotes quand la quête « La pelote porte-bonheur » est rendue. Règles dans docs/systemes/taverne.md ; textes et équilibrage provisoires, à relire.

## 0.51.0 — 24 décembre 2026

- Plus de multiplication posée deux fois : les 5 questions d'une épreuve de table ont des facteurs différents, et pendant un passage du donjon, combats et salles de défi évitent les calculs déjà posés (3 × 7 et 7 × 3 comptent comme le même).
- La carte de taverne porte le nom et l'icône de la taverne du village (« La Salle des Archives », « Le Refuge des Racines »…). Les vignettes illustrées du marché et de la taverne ne s'affichent plus qu'au Village des Chatons, pour lequel elles ont été dessinées.

## 0.50.0 — 24 décembre 2026

- Un chapitre d'histoire accepté après avoir déjà fouillé une partie de ses salles reprend la progression réelle (par exemple 1 page sur 3) au lieu d'être aussitôt terminé.

## 0.49.0 — 24 décembre 2026

- La file d'images reçoit les 20 personnages des arcs 4 à 7 (taverniers, PNJ, ennemis et boss), avec leurs prompts, avant la salle de l'Épave et les objets.

## 0.48.0 — 24 décembre 2026

- Sur la carte, les Collines, la Forêt, les Montagnes et la Bibliothèque se rejoignent à pied, avec leur propre texte, au lieu du bateau.
- La fiche d'une quête d'histoire indique son village : « Histoire · Collines · chapitre 2 ».
- La feuille de route décrit l'état actuel du jeu avec ses sept villages et liste ce qui reste à relire dans les arcs 4 à 7.

## 0.47.0 — 24 décembre 2026

- Arc 7, la Grande Bibliothèque : dernier village, ouvert quand les Grands Ouvrages sont terminés. Dame Sépia, la gardienne des archives, accueille le joueur dans la Salle des Archives.
- Nouveau donjon, les Archives de la Grande Tricoteuse (10 salles) : une salle par métier, la Salle Secrète d'Ariane, la Salle de Lecture et le Balcon des Étoiles. Ses défis révisent toutes les tables de 2 à 10.
- Quatre chapitres jusqu'à la fin de l'aventure : les pages dispersées, le livre incomplet (contre le Ver gourmand), le secret d'Ariane, puis le dernier fil, où le Roi des Souris se réconcilie. Badge final Héritier ou Héritière d'Ariane.
- Neuf conversations dont « La lettre d'Ariane » et « La Fête des étoiles », au Village des Chatons ; deux quêtes secondaires, une quête du jour et de nouvelles entrées du Carnet, dont la Pelote Argentée.
- Une salle de défi peut maintenant limiter ses tables (champ quizTables), utilisé pour la révision.
- Textes et récompenses provisoires, à relire.

## 0.46.0 — 24 décembre 2026

- Arc 6, les Montagnes des Bâtisseurs : nouveau village ouvert quand le Sanctuaire des Racines est terminé, avec le Refuge des Cimes tenu par Maître Rocaille.
- Nouveau donjon, les Grands Ouvrages (10 salles) : la cabane du vieux pont, la carrière oubliée, le pont suspendu et la Forteresse des Sommets, où attend Rocambole le Gardien.
- Quatre chapitres : les plans du pont, la table de 9, la table de 10, puis Rocambole et sa Pelote Étoilée. Badge Petit bâtisseur ou Petite bâtisseuse et nouvel ennemi, le Bélier têtu.
- Trois alliés (Flocon, Papi Rabot et les Marmottes bâtisseuses), trois quêtes secondaires, deux quêtes du jour, des conversations jusqu'à l'annonce de la Grande Bibliothèque et de nouvelles entrées du Carnet.
- Textes, récompenses et forces des ennemis provisoires, à relire.

## 0.45.0 — 24 décembre 2026

- Arc 5, la Forêt Interdite : nouveau village ouvert quand le Moulin des Engrenages est terminé, avec le Refuge des Racines tenu par Sylve la gardienne.
- Nouveau donjon, le Sanctuaire des Racines (10 salles), qui s'ouvre chapitre après chapitre : jardin oublié, pont des anciens, puis le Gardien Mousseux et la Pelote des jardins.
- Quatre chapitres sur les tables de 8 et de 9, et le badge Ami ou Amie de la Forêt. Deux nouveaux ennemis : l'Écureuil chapardeur et le Hérisson grognon.
- Deux alliés (Filou le renard et Père Sureau le jardinier), deux quêtes secondaires, une quête du jour, huit conversations dont « Les racines anciennes » et de nouvelles entrées du Carnet.
- Textes, récompenses et forces des ennemis provisoires, à relire.

## 0.44.0 — 24 décembre 2026

- Arc 4, les Collines des Moulins : nouveau village ouvert quand l'Épave du Grand Thon est terminée, avec la Taverne du Moulin tenue par Gustave le meunier.
- Nouveau donjon, le Moulin des Engrenages (10 salles) : la roue dentée, l'Atelier des Mulots, la cachette de Rouille-Poil et le Grand Grincheux, qui garde la Pelote Bleue.
- Quatre chapitres (les ailes du moulin, les souris bricoleuses, les pièces disparues avec la table de 8, le Grand Grincheux) et le badge Petit inventeur ou Petite inventrice.
- Deux alliés (Rouille-Poil et Mécano Miaou), trois quêtes secondaires dont les missions de calcul de Gustave et de Papi Rabot, deux quêtes du jour, huit conversations et de nouvelles entrées du Carnet.
- Textes, récompenses et forces des ennemis provisoires, à relire.

## 0.43.0 — 24 décembre 2026

- Octave le Gardien est désigné au masculin partout (dialogues de Père Hublot et Carnet).

## 0.42.0 — 24 décembre 2026

- Les dialogues de Père Hublot sont réécrits pour les trois chapitres de l'Épave du Grand Thon et la transition vers les Collines des Moulins, plus courts et fidèles au lore.
- Octave le Gardien a de nouvelles répliques de combat et de défaite ; l'intro, la victoire et trois salles du donjon sont réécrites.
- Octave donne un trophée « plan d'invention du Grand Thon » au lieu d'un poisson grillé, ce qui corrige aussi la remise à 1 du stock de poissons grillés.
- Les huit alliés ont de nouveaux textes d'arrivée et de départ ; Biscotte, Mamie Mitaine et Père Hublot accordent leur texte au chaton ou à la chatonne.

## 0.41.0 — 24 décembre 2026

- La file des images à générer contient toutes les images restantes de la feuille de route : salle de l'Épave, objets des donjons, objets de boutique et trophées.

## 0.40.0 — 24 décembre 2026

- Sur la place du village, les cartes du marché et de la taverne ont une vignette illustrée à la place de l'emoji. Les autres lieux suivront.

## 0.39.0 — 24 décembre 2026

- Le Tavernier Moustache, la Professeure Miaouline et le Capitaine Barbe-Grise ont leur propre portrait, distinct des chatons jouables.

## 0.38.0 — 22 décembre 2026

- Pendant le calcul d'un achat en boutique, le bouton « Jouer aux cartes » est grisé au lieu de ne rien faire quand on le touche.

## 0.37.0 — 22 décembre 2026

- Les voyages entre villages partent de la carte, plus de la place du village. Un symbole « Voyager » sur la carte mène à la liste des destinations, juste en dessous ; une destination fermée dit ce qui l'ouvre (table de 5, phare rallumé).

## 0.36.0 — 22 décembre 2026

- Le Capitaine Pince-d'Or a son illustration en combat, comme les autres ennemis.
- Les quatre marchands ont un portrait dessiné à leur image : Mina la poissonnière, Milo le tricoteur (aussi à l'Atelier des Mosaïques), Brindille la forgeronne et Bernique la marchande. Ils remplacent les découpes provisoires de l'atlas des métiers.

## 0.35.0 — 21 décembre 2026

- Pendant le tour du commerçant, ses prises de lieux sont annoncées en une seule notification à la fin de son tour (« Brindille prend Port et Jardin ! ») au lieu d'une par coup : elles ne cachent plus le haut de l'écran.
- Un joueur sans carte en pioche ni en défausse reçoit un nouveau jeu des 12 cartes : la main n'est jamais vide.
- Nouveau catalogue des cartes ([docs/systemes/cartes-catalogue.md](docs/systemes/cartes-catalogue.md)) : les 12 cartes, leurs familles, le paquet de 24 cartes et les cartes qui suffisent à prendre chaque lieu.

## 0.34.0 — 21 décembre 2026

- Le royaume des territoires se joue plus vite : 5 lieux au lieu de 7, 10 points pour gagner au lieu de 15, 6 manches au plus. Une partie dure environ 5 minutes.
- Un seul effet par famille de cartes : + donne une croquette et × deux d'influence sur une bonne réponse, − affaiblit le chat adverse le plus fort, ÷ va jusqu'à deux chemins. Les cartes ne diffèrent plus que par leur coût et leur influence ; le Roi des Souris et le Capitaine Pince-d'Or quittent le paquet.
- Plus d'action « Piocher » : la main se remplit seule à 5 cartes au début de chaque tour. Il reste trois choix : poser une carte, déplacer un chat, récolter.
- Une carte choisie, chaque lieu à portée montre ce qu'elle donnerait (« 2 → 4 (+2) / 2 ») : en vert si le lieu serait pris, en jaune s'il le serait avec une bonne réponse. Le commerçant s'appuie sur le même calcul.

## 0.33.0 — 21 décembre 2026

- Le jeu de cartes, Le royaume des territoires, est branché au jeu : il s'ouvre dans la boutique, au style du jeu, et non plus dans une page à part. Le commerçant est joué par l'ordinateur, une action à la fois, et ses prises de lieux s'affichent en notification.
- Une seule façon de jouer, au toucher : choisir une carte, puis un lieu qui brille ; toucher un lieu pour déplacer ses chats. Une ligne dit toujours quoi faire. Les fenêtres du navigateur pour les calculs et les déplacements ont disparu : les calculs passent par le clavier de pattes et reprennent les tables du chaton.
- Plateau redessiné pour le téléphone (les lieux ne se chevauchent plus, les chemins sont visibles), main en rangée qui défile, journal réduit aux trois derniers coups.
- Les effets des cartes font ce qu'ils annoncent ; la récolte demande un calcul (juste : +3 croquettes, sinon +1) et remplace le défi mathématique, qui rapportait moins que la récolte gratuite.
- Une victoire rapporte 15 pièces la première fois contre un commerçant, 6 ensuite. Règles dans [docs/systemes/cartes.md](docs/systemes/cartes.md).
- Les mini-jeux de la boutique ont un titre « Mini-jeux » et une ligne d'explication.

## 0.32.0 — 21 décembre 2026

- Deux nouveaux mini-jeux s'ouvrent une fois le Roi des Souris battu et la quête « Sauveur du village » rendue : une partie de cartes, Le royaume des territoires, contre chaque commerçant (bouton dans sa boutique), et La Forge de Brindille à l'Armurerie des Griffes. Ce sont les prototypes jouables tels quels, en plein écran par-dessus le jeu, sans récompense ni sauvegarde. Le design reste à faire.
- Les mini-jeux sont regroupés dans [src/minijeux/](src/minijeux/README.md), un dossier par jeu avec son code, ses styles et ses images. La mosaïque et la cargaison y ont été déplacées (règles, vue, styles, portraits) ; leurs styles ne sont plus dans styles.css, et un bloc de styles de la mosaïque copié en double a été retiré.

## 0.31.0 — 21 décembre 2026

- Cinq ennemis ont leur illustration dans l'écran de combat à la place de l'emoji : Souris voleuse, Pie chapardeuse, Roi des Souris, Crabe pinceur et Mouette rieuse. Il reste le Capitaine Pince-d'Or (limite quotidienne de ChatGPT atteinte).
- Après une réponse au quiz, au combat ou à la boutique, un bandeau indique si elle est juste et rappelle la bonne opération sinon. Avec la Formule secrète, il n'apparaît qu'une fois la seconde chance passée.

## 0.30.0 — 20 décembre 2026

- Huit alliés PNJ accompagnent certains chapitres : Madame Page, Biscotte, Mamie Mitaine et Brindille au Village des Chatons, Matelot Bigorneau, Mina et le Capitaine Barbe-Grise au Port, Père Hublot à l'Épave.
- Un allié arrive quand le chapitre est accepté à la taverne et repart quand la récompense est réclamée. Il aide une fois par passage du donjon : soin, coup sans calcul, indice, seconde chance ou salles révélées, selon son rôle.
- Un bouton à son nom apparaît à côté de celui de la compétence de métier, et un bandeau rappelle qui t'accompagne dans la salle.
- Textes d'arrivée et de départ provisoires, à relire.

## 0.29.0 — 19 décembre 2026

- Chaque chaton a maintenant la compétence de son métier, utilisable une fois par passage du donjon : Estoc (épéiste), Coup de hache (guerrier), Bouclier de pelote (chevalier), Ronron guérisseur (clerc), Éclair de lumière (mage), Formule secrète (alchimiste), Passage secret (voleur éclaireur) et Vue lointaine (archer).
- Un bouton apparaît là où la compétence sert : dans le combat, dans le défi d'une salle (mage et alchimiste) ou dans la salle (exploration). Il se grise une fois la compétence employée.
- Le Plan du donjon est maintenant couvert d'un brouillard : une salle non visitée apparaît avec un « ❓ » jusqu'à ce qu'on l'ait vue ou qu'une compétence l'ait révélée.
- Les anciennes sauvegardes reçoivent l'identifiant de métier et une compétence disponible.

## 0.28.0 — 19 décembre 2026

- Nouveaux documents de conception : [compétences de métier](docs/systemes/metiers.md) (8 compétences actives, une fois par passage du donjon) et [alliés PNJ temporaires](docs/systemes/allies.md) (un allié à la fois, à un chapitre précis). Pas encore dans le jeu.

## 0.27.0 — 19 décembre 2026

- Nouveau lieu sur la carte : l'Épave du Grand Thon, un village qui s'ouvre une fois le phare du port rallumé. Père Hublot, le vieux mousse, tient la Cabane du Hublot (sans marché, on s'équipe ailleurs).
- Donjon de l'Épave (10 salles) avec Octave le Gardien en boss. Arc 3 en trois chapitres : « Les caisses du Grand Thon » (table de 6), « Le mécanisme noyé » (table de 7) et « Le Capitaine des profondeurs » (Octave). Le fond du navire s'ouvre chapitre après chapitre.
- Le Carnet s'enrichit de l'épave, du plan de la machine, d'une piste vers les Collines des Moulins, de Père Hublot et d'Octave.
- Un village sans boutique n'affiche plus de marché.
- Textes, répliques d'Octave et récompenses de cet arc provisoires, à relire avec l'équipe. Les images restent à créer.

## 0.26.0 — 19 décembre 2026

- Salle de classe : les tables de 1 à 10 sont listées directement dans la salle, sans fenêtre de choix.
- Chaque table a une vraie leçon en quatre onglets, commentés par Miaouline : Cours (l'idée, un dessin en paquets de pelotes, une petite histoire et sa blague), Astuces (des méthodes simples et le piège à éviter), Par cœur (les résultats difficiles avec leur moyen de s'en souvenir, et comment les apprendre) et La table (les dix résultats sur des pattes de chat).
- Changer d'onglet remplace le contenu avec un glissement doux, sans refermer la fenêtre.
- Nouveau style de leçon façon grimoire : bannière en bois, panneaux parchemin, grosse patte verte « Commencer l'épreuve ».
- Les textes longs (cours, dialogues, quêtes, journal) sont justifiés, avec coupure des mots.

## 0.25.0 — 19 décembre 2026

- Le clavier de pattes sert maintenant partout : combat, marchandage, missions des habitants, défis du donjon, épreuve des tables au Trésor Royal et compte final du quai. Le clavier du téléphone ne s'ouvre plus jamais.
- L'épreuve des tables du Trésor Royal a aussi les bandeaux « Bravo ! » et « Presque ! » et la réaction de Miaouline.

## 0.24.0 — 19 décembre 2026

- Nouveau lieu au Port des Moustaches : le Quai de chargement, tenu par Matelot Bigorneau, sur la place et sur la carte.
- Nouveau mini-jeu, La Cargaison de Pelotes : des paires de pelotes tombent dans la cale ; les pelotes de même couleur qui se touchent forment des lots, qui éclatent et partent sur le bateau. La commande est une multiplication (« 5 lots de 3 pelotes = 5 × 3 »). Commandes en pattes de chat ou aux flèches du clavier, chute lente avec pause.
- Six bateaux, des tables 5 à 10. Le bateau plein, Bigorneau demande le nombre de pelotes chargées, à taper au clavier de pattes : une bonne réponse donne un bonus d'or.
- Nouvelle quête du jour au port : « Cargaison du jour ».

## 0.23.0 — 19 décembre 2026

- Salle de classe : l'épreuve des tables se joue avec un clavier de pattes de chat dans le jeu, au lieu du clavier du téléphone qui cachait un tiers de l'écran. Deux rangées de chiffres, puis retour arrière, effacer et une patte verte avec une coche pour valider. Les chiffres et Entrée du clavier restent utilisables sur ordinateur.
- Bonne réponse : bandeau « Bravo ! » avec étoiles, patte verte qui brille et Miaouline qui félicite. Mauvaise réponse : bandeau « Presque ! » avec la bonne réponse, pattes qui rebondissent et Miaouline qui encourage, sans rouge.

## 0.22.0 — 19 décembre 2026

- Notifications en haut de l'écran : achat réussi ou refusé, trésor trouvé, quête accomplie, table gagnée, niveau supérieur, mosaïque terminée, nouvelle mosaïque ouverte. Elles remplacent les petits messages posés sur la mosaïque.
- Après un achat, le bouton « Acheter » reste grisé 1,5 seconde pour éviter d'acheter deux fois par erreur.
- Quête accomplie : un son de rappel et une notification disent à quelle taverne et à quel personnage rapporter la quête. Les pastilles de la taverne clignotent tant qu'une récompense attend.
- Dans le donjon, quand une quête à rendre bloque la suite (la pelote porte-bonheur), le chaton le dit et un bouton « Rentrer voir Tavernier Moustache » apparaît dans la salle.
- La première mosaïque, le Coussin, s'ouvre dès que la quête de la pelote est rendue.

## 0.21.0 — 19 décembre 2026

- Cinq nouveaux portraits dans les conversations : Biscotte, Docteur Ronron, Madame Page, Mamie Mitaine et Matelot Bigorneau.
- L'écran de combat sait afficher une illustration d'ennemi à la place de l'emoji, dès qu'elle existe.
- Génération des images automatisée : file d'attente des images et skill qui pilote ChatGPT dans Chrome, détoure, enregistre et branche chaque image.

## 0.20.0 — 19 décembre 2026

- Carnet du héros dans la fiche du chaton : cinq parties qui se remplissent seules (histoires, tables, découvertes, personnages, Pelotes). Les parties déjà commencées le trouvent rempli d'après leur progression.
- Chaque table gagnée ajoute une page au Carnet (« Le premier cahier des anciens », « Le carnet des navigateurs »…) avec un conseil de Miaouline pour la retenir.

## 0.19.0 — 19 décembre 2026

- Le donjon du port n'est plus l'Épave du Grand Thon mais la Crique des Moustaches, derrière le port : Grotte aux Perles, vieille cabine de bateau échouée où vit le Crabe pinceur, nid de la Mouette sur la falaise, grotte où Pince-d'Or fait briller son trésor avec la Pelote du phare. L'Épave sera l'arc 3.
- Les sauvegardes passent automatiquement de l'Épave à la Crique, sans perdre de progression.
- Phare rallumé : sa lumière montre au loin la lisière de la Forêt Interdite, et la grotte de Pince-d'Or cachait une partie du Livre des Multiplications.
- Nouvelle conversation au port, « Le navire disparu » : Matelot Bigorneau et Barbe-Grise parlent du Grand Thon.
- Madame Page ouvre une petite bibliothèque au village après l'arc 2 et parle des pages du Livre.

## 0.18.0 — 19 décembre 2026

- Missions de calcul : un habitant pose trois multiplications tirées de son métier. Une erreur ne coûte rien, la même question revient avec un encouragement.
- Quatre missions : « Les paniers de poissons » (Mina), « Le tableau effacé » (Miaouline), « Les fournées de Biscotte » et « La potion de trop » (Docteur Ronron). Biscotte et Docteur Ronron se présentent dans leurs conversations.
- Nouvelle conversation « Les secrets de la forge » : après le Roi des Souris, Brindille raconte comment les anciennes forges utilisaient l'énergie des Pelotes.

## 0.17.0 — 19 décembre 2026

- Arc 1 en sept chapitres : « Les premières cachettes » (table de 2) et « Les rouages oubliés » (table de 4, Brindille et son ancienne machine, badge « Petit mécanicien ») s'ajoutent. « Le secret de la Professeure » demande maintenant la table de 3 pour compléter le vieux tableau. Une quête de table est prête dès que la table est gagnée.
- Dialogues réécrits d'après la bible narrative : accueil de Moustache, Mina et la Pie, le vieux tableau de Miaouline, le retour des souris chaque nuit.
- Combat contre le Roi des Souris : il parle à chaque tour et raconte son passé (« Quand j'étais petit, personne ne me remarquait »). Vaincu, il laisse reprendre une partie des Pelotes mais garde sa couronne, et s'enfuit. Pince-d'Or parle aussi pendant le combat.
- Après le Roi, Miaouline présente les pages du Livre des Multiplications trouvées au Trésor Royal.

## 0.16.0 — 19 décembre 2026

- Badges accordés : une chatonne gagne « Apprentie Chatte » et « Maîtresse des Tables ».
- Badges d'histoire : « Petit champion » (« Petite championne »), « Sauveur du village » (« Sauveuse du village ») et « Gardien de l'Arbre à Chat » (« Gardienne ») se gagnent en réclamant ces quêtes. L'écran de récompense les annonce.
- Les badges sont enregistrés par identifiant. Les sauvegardes existantes sont converties au chargement, sans perte.

## 0.15.0 — 18 décembre 2026

- Port des Moustaches : il ouvre quand la table de 5 est réussie. Matelot Bigorneau l'annonce dans « L'appel de la mer ».
- Donjons : les souris reviennent chaque nuit. Un donjon terminé reste fermé jusqu'au lendemain (« Donjon terminé : à demain ! »). Après un K.-O., on peut réessayer le même jour. « Gardien de l'Arbre à Chat » se gagne donc sur trois jours différents.
- Arbre à Chat : au début, seuls l'entrée, la Salle des Griffoirs et le Couloir des Pelotes sont ouverts. Les autres salles portent un cadenas jusqu'à ce que la pelote porte-bonheur soit rapportée au Tavernier Moustache. Les sauvegardes qui ont déjà terminé l'arbre gardent tout ouvert.
- K.-O. : « Ouille ! Une petite pause s'impose ! Les souris ont déjà repris leurs cachettes. »
- Milo tient l'Atelier des Mosaïques à la place de Rouille-Poil. La vieille chatte s'appelle Mamie Mitaine et le chaton marin Matelot Bigorneau.

## 0.14.0 — 18 décembre 2026

- Lore : toutes les questions ouvertes sont tranchées et reportées dans `docs/lore/`. La vieille chatte s'appelle Mamie Mitaine, le chaton marin Matelot Bigorneau, le vieux mousse de l'Épave Père Hublot. Milo tient l'Atelier des Mosaïques ; Rouille-Poil n'apparaîtra que dans les Collines.
- Biscotte et Docteur Ronron arrivent au village dès l'arc 1. Papi Rabot vit au village et part ensuite aux Montagnes. Madame Page ouvre une bibliothèque au village après le port.
- Règles à venir : un passage réussi par jour et par donjon, avec un nouvel essai possible après un K.-O. ; au début, seul le Couloir des Pelotes est ouvert. Le chapitre vers l'Épave s'appellera « Le navire disparu ». Les badges des tables seront accordés pour une chatonne.

## 0.13.0 — 18 décembre 2026

- Nouveau chaton : on choisit « Un chaton » ou « Une chatonne ». Les dialogues, les quêtes, les costumes et les messages s'accordent : « petite chatonne », « Bravo, héroïne ! », « Sois prudente », « Petite championne des tables », « Gardienne de l'Arbre à Chat », Archère, Chevalière, Voleuse éclaireuse… Le formulaire s'adapte dès le choix, sans effacer le nom tapé.
- Les profils existants restent des chatons.
- Pour écrire un texte accordé, on note `{forme masculine|forme féminine}` dans le texte ; un test vérifie chaque marque.

## 0.12.0 — 18 décembre 2026

- Textes alignés sur le lore de référence. Milo explique que les Pelotes donnent de l'énergie, mais qu'il faut réfléchir, mesurer et compter pour s'en servir. Au port, le Roi des Souris a volé les Pelotes et Pince-d'Or a récupéré celle du phare dans le désordre ; Bernique veut la perle pour sa soupe spéciale des marins.
- « La rumeur du marché » et « Au-delà de l'Arbre à Chat » sont racontées par la vieille chatte de la taverne. Le chapeau du Tavernier Moustache a été chapardé par une souris. Bernique dit « matelot » : « moussaillon » reste à Barbe-Grise.

## 0.11.0 — 18 décembre 2026

- Lore : les fichiers b_chronologie, b_scenario et b_ty deviennent la référence. Les fiches thématiques de `docs/lore/` sont réécrites à partir d'eux : chronologie complète, 7 régions dans l'ordre Port, Épave, Collines, Forêt, Montagnes, Bibliothèque, arc 1 en 7 chapitres, légendes, familles de savoir, Carnet du héros.
- Questions réglées : légendes gardées, souris envoyées chaque nuit, pas de réseau de Pelotes, deux tables par arc, fin du port. Décisions remplacées : Pince-d'Or récupère la Pelote du phare après le grand vol, la perle sert à une soupe, l'Épave devient un arc à part, le port s'ouvrira avec la table de 5, Rouille-Poil vit dans les Collines.
- QUESTIONS.md liste les points encore ouverts et tous les écarts entre le lore et le jeu. La feuille de route remplace J2 par « Aligner le jeu sur le lore », en sept étapes.

## 0.10.0 — 18 décembre 2026

- Atelier des Mosaïques : on peut perdre. Une souris qui attend garde son terrier ; si les 4 terriers sont pris par des souris coincées, la mosaïque est perdue et peut être retentée. L'ordre des couleurs compte.
- Plus de rappel de souris en pause. Quand aucune souris ne peut avancer et qu'un terrier est libre, le jeu attend qu'on envoie une souris, puis repart tout seul.
- Animations : les souris entrent en rebondissant, glissent d'une case à l'autre en se dandinant, grignotent à chaque pixel, affichent « ? » quand elles attendent et repartent en tourbillonnant avec leur bilan (✓ ou croquettes gaspillées). Les pixels effacés rétrécissent en dévoilant le portrait, un message salue chaque couleur terminée, le portrait se révèle avec un reflet et l'or rebondit. Une mosaïque perdue tremble. Le plateau est mis à jour sur place au lieu d'être redessiné à chaque tour.
- Musique : nouveau morceau « L'atelier des souris », joué dans l'Atelier des Mosaïques. Air malicieux en la mineur, tic-tac d'horloge et accords de boîte à musique.
- Sons : un « croc » par tour où un pixel est croqué, une clochette quand une couleur est terminée, un petit cri quand une souris part.
- Or : +3 par couleur sans croquette gaspillée ; le bonus « jamais bloquées » disparaît, puisqu'être bloqué fait perdre.

## 0.9.0 — 17 décembre 2026

- Atelier des Mosaïques, réserves de croquettes : chaque souris affiche sa charge en multiplication (« 2 × 8 » = 16 croquettes) et efface un pixel par croquette. Le chaton envoie les souris par 4 terriers, à tout moment, en calculant combien il en faut pour chaque couleur. Ce calcul remplace les 3 questions de comptage.
- Une souris rentre quand elle n'a plus de croquette ou que sa couleur est terminée ; ses croquettes restantes sont alors gaspillées. En pause, une souris qui attend peut être rappelée dans la réserve avec ses croquettes.
- Portrait caché : chaque pixel effacé dévoile un morceau du portrait d'un habitant, entier à la fin. Les mosaïques terminées affichent leur portrait dans la liste. Les 10 portraits carrés sont fabriqués par `tools/mosaic_portraits.py`.
- Or : +2 par couleur sans croquette gaspillée remplace +2 par bonne réponse. Le Blason du village est redessiné avec des couleurs multiples de 9.

## 0.8.0 — 17 décembre 2026

- Nouveau lieu au village : l'Atelier des Mosaïques, tenu par Rouille-Poil, la souris bricoleuse. Il propose La Grande Dépixelisation, 10 mosaïques à effacer, une par table de 2 à 10, plus un portrait du Roi des Souris en révision.
- Déroulement d'une mosaïque : le chaton compte les pixels de 3 blocs (une multiplication de la table), choisit 4 souris parmi les 20 de la réserve, puis les regarde travailler. Chaque souris efface seulement sa couleur, ne traverse jamais un pixel et, après chaque pixel, cherche le suivant depuis sa place. En pause, l'équipe peut être changée.
- Or : 10 + 2 par numéro de mosaïque, +2 par bonne réponse au comptage, +5 si l'équipe n'a jamais été bloquée. Une mosaïque déjà terminée rapporte moitié moins.
- Décors illustrés pour l'Armurerie des Griffes, le Comptoir du Port et le marché du Port : tous les lieux des deux villages ont maintenant leur image, sauf l'Atelier des Mosaïques.
- Taverne : conversation « Les souris des mosaïques » après la table de 2, et nouvelle quête du jour « Mosaïque du jour ».

## 0.7.0 — 16 décembre 2026

- Donjon : en entrant dans une salle, le chaton marche d'abord jusqu'à sa place, puis la salle affiche son action (défi, combat, trésor, table). Les portes sont bloquées pendant la marche.
- Donjons sans boutique : la Boutique à Poissons de l'Arbre à Chat devient la Salle des Arêtes et le Comptoir Flottant de l'épave devient la Coursive du Navire, deux salles de passage. On s'équipe au village.
- Port des Moustaches : il ouvre après le premier Arbre à Chat terminé, au lieu de la table de 5. La conversation « L'appel de la mer » se débloque au même moment.

## 0.6.0 — 16 décembre 2026

- Page À propos : l'hébergeur est indiqué (GitHub Pages), les sauvegardes sont précisées comme restant toujours sur l'appareil, et le cache hors ligne est expliqué.

## 0.5.0 — 16 décembre 2026

- Hors ligne : le jeu s'installe sur l'écran d'accueil du téléphone et se lance sans connexion après une première visite. La nouvelle version se télécharge en arrière-plan et s'affiche au lancement suivant.
- Publication : GitHub Pages ne publie plus que les fichiers du jeu (30 Mo au lieu du dépôt entier). Les documents, tests, outils et images sources ne sont plus en ligne. La liste est dans `tools/build_site.py`.
- Documentation : dossier `docs/` rangé (index, comptes rendus, archive), fichiers renommés sans espaces ni accents, nouvelle feuille de route en cinq jalons, règles mises à jour pour les donjons refaisables sans limite, guide pour reproduire la PWA sur un autre projet.

## 0.4.0 — 16 décembre 2026

- Donjons : plus de limite d'un donjon terminé par jour. Un donjon terminé peut être refait tout de suite. « Gardien de l'Arbre à Chat » demande de terminer l'Arbre à Chat trois fois.
- Sac : un équipement (collier, griffe, bouclier, coquille) peut être retiré ou remis. Seul l'équipement porté donne son bonus. Un équipement acheté est porté tout de suite.
- Boutiques : un équipement ne s'achète qu'une fois. Une fois possédé, il est affiché « Possédé » et ne peut plus être acheté. Les objets de soin s'achètent sans limite.

## 0.3.0 — 15 décembre 2026

- Taverne : onglet « Écouter » avec des conversations qui racontent l'histoire du royaume et se débloquent au fil de la progression. Une histoire en cinq chapitres, révélés par les conversations, et trois quêtes du jour renouvelées chaque jour.
- Donjon : le chaton apparaît dans la salle. Il arrive par la porte empruntée, saute de joie dans les salles gagnées, montre sa fatigue quand ses PV sont bas et commente l'exploration dans une bulle sous la salle. Cette bulle regroupe aussi la description de la salle. Le toucher le fait réagir.
- Voix du chaton : chaque nouvelle phrase est accompagnée d'un petit babillage synthétisé (une note par syllabe). Il suit l'interrupteur des effets sonores.
- Nouveau village : le Port des Moustaches, ouvert après la table de 5 et rejoint en bateau depuis la place ou la carte. Il a sa taverne (Capitaine Barbe-Grise), sa boutique (Bernique, soupe et coquille) et son donjon de 10 salles, l'Épave du Grand Thon, avec le Crabe pinceur, la Mouette rieuse et le Capitaine Pince-d'Or. Une histoire en 4 chapitres y est racontée.
- Nouvelles quêtes : 3 quêtes secondaires (chapeau du tavernier, pelotes pour Milo, bouteille à la mer) et 4 nouvelles quêtes du jour, dont 2 réservées au port. « Gardien de l'Arbre à Chat » ne compte que l'Arbre à Chat.
- Les pièces d'un donjon ne sont divisées par deux qu'après avoir terminé ce donjon-là ; le premier passage dans l'épave paie plein tarif. Un seul donjon terminé par jour, tous villages confondus.
- « Partir au donjon » passe du menu ☰ à un grand bouton en haut de l'onglet Quêtes. Le menu ne garde que Journal, Paramètres, Changer de chaton et À propos (plus « Retour au village » dans le donjon), et ses entrées tiennent sur une ligne.
- Lore du royaume proposé dans [docs/archive/lore-proposition-2026-12-15.md](docs/archive/lore-proposition-2026-12-15.md), à valider.
- Les tables se gagnent dans l'ordre, de 2 à 10 ; le Trésor Royal ne propose que la table suivante.
- Le marchandage pose un calcul dans une table déjà gagnée.
- Après le premier donjon terminé, les pièces gagnées dans le donjon sont divisées par deux.
- Équilibrage : Pie chapardeuse à 40 PV (1d6 + 8, 15 pièces), Roi des Souris à 80 pièces, nouvelles récompenses de quêtes.
- Documentation : règles de quêtes, de combat et de marchandage alignées sur le jeu ; roadmap nettoyée (GitHub Pages retenu, visuels provisoires conservés, note périmée retirée).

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
