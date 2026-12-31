(function (root) {
  "use strict";

  // Un identifiant par métier : les noms sont accordés au genre, pas les identifiants.
  const JOB_IDS = ["epeiste", "mage", "archer", "guerrier", "alchimiste", "clerc", "voleur", "chevalier"];

  const characters = [
    { id: "cat-01", name: "{Chaton|Chatonne} 1", jobName: "Épéiste", jobImage: "planche-01-haut-gauche-epeiste.webp", jobDescription: "Aime se lancer dans l'aventure." },
    { id: "cat-02", name: "{Chaton|Chatonne} 2", jobName: "Mage", jobImage: "planche-01-haut-droite-mage.webp", jobDescription: "Rêve de découvrir les mystères." },
    { id: "cat-03", name: "{Chaton|Chatonne} 3", jobName: "{Archer|Archère}", jobImage: "planche-01-bas-gauche-archer.webp", jobDescription: "Observe les chemins avant de partir." },
    { id: "cat-04", name: "{Chaton|Chatonne} 4", jobName: "{Guerrier|Guerrière} à la hache", jobImage: "planche-01-bas-droite-guerrier-a-la-hache.webp", jobDescription: "Toujours {prêt|prête} à aider ses amis." },
    { id: "cat-05", name: "{Chaton|Chatonne} 5", jobName: "Alchimiste", jobImage: "planche-02-haut-gauche-alchimiste.webp", jobDescription: "Collectionne fioles et idées." },
    { id: "cat-06", name: "{Chaton|Chatonne} 6", jobName: "Clerc", jobImage: "planche-02-haut-droite-clerc.webp", jobDescription: "Encourage ses amis à continuer." },
    { id: "cat-07", name: "{Chaton|Chatonne} 7", jobName: "{Voleur éclaireur|Voleuse éclaireuse}", jobImage: "planche-02-bas-gauche-voleur-eclaireur.webp", jobDescription: "Repère les passages cachés." },
    { id: "cat-08", name: "{Chaton|Chatonne} 8", jobName: "{Chevalier|Chevalière}", jobImage: "planche-02-bas-droite-chevalier.webp", jobDescription: "Protège les pelotes du royaume." }
  ].map(function (character, index) {
    character.jobId = JOB_IDS[index];
    character.jobImage = "assets/visuel/game/atlas-metiers/" + character.jobImage;
    character.image = character.jobImage;
    return character;
  });

  const rooms = [
    { id: 0, name: "Entrée de l'Arbre", x: 0, y: 0, doors: ["east"], icon: "🌳", kind: "start", description: "Des traces de pattes mènent dans l'arbre à chat." },
    { id: 1, name: "Salle des Griffoirs", x: 1, y: 0, doors: ["west", "east", "south"], icon: "🪵", kind: "quiz", description: "Réponds au défi de multiplication pour gagner des pièces." },
    { id: 2, afterQuest: "find-yarn", name: "Réserve de Nourriture", x: 2, y: 0, doors: ["west", "south"], icon: "🐭", kind: "mouse", enemy: "mouse", description: "Une souris voleuse garde les sacs de croquettes." },
    { id: 3, name: "Couloir des Pelotes", x: 1, y: 1, doors: ["north", "east", "south"], icon: "🧶", kind: "yarn", treasure: { trigger: "find-yarn", name: "une pelote chanceuse" }, description: "Des pelotes colorées sont éparpillées dans le passage." },
    { id: 4, afterQuest: "find-yarn", name: "Salle des Arêtes", x: 2, y: 1, doors: ["north", "west", "east", "south"], icon: "🐟", kind: "passage", description: "Des arêtes de poisson traînent partout : les souris ont fait un festin ici." },
    { id: 5, afterQuest: "find-yarn", name: "Trésor Royal", x: 3, y: 1, doors: ["west", "north", "south"], icon: "🗺️", kind: "quest", description: "Des coffres, de vieux livres et des pages du Livre des Multiplications. Prouve ta maîtrise d'une table et gagne un badge." },
    { id: 6, afterQuest: "find-yarn", name: "Trône du Roi des Souris", x: 3, y: 0, doors: ["south", "east"], icon: "👑", kind: "boss", enemy: "boss", description: "Le Roi des Souris protège la sortie du donjon." },
    { id: 7, afterQuest: "find-yarn", name: "Salle de la Victoire", x: 4, y: 0, doors: ["west"], icon: "🏆", kind: "victory", description: "Une partie des Pelotes est retrouvée : le village va briller de nouveau !" },
    { id: 8, afterQuest: "find-yarn", name: "Sentier Moussu", x: 1, y: 2, doors: ["north", "east"], icon: "🌿", kind: "clearing", visit: { trigger: "find-hat", name: "le chapeau du Tavernier Moustache" }, zone: "Jardin des Croquettes", description: "Un petit sentier mène derrière les réserves de l'arbre." },
    { id: 9, afterQuest: "find-yarn", name: "Pont de Ficelle", x: 2, y: 2, doors: ["north", "west", "east"], icon: "🪢", kind: "bridge", zone: "Jardin des Croquettes", description: "Un pont de ficelle relie les deux coins du jardin." },
    { id: 10, afterQuest: "find-yarn", name: "Jardin des Croquettes", x: 3, y: 2, doors: ["north", "west"], icon: "🐦", kind: "magpie", enemy: "magpie", zone: "Jardin des Croquettes", description: "Une pie chapardeuse garde son tas de croquettes." },
    { id: 20, dungeon: "crique", name: "Ponton de la Crique", x: 0, y: 0, doors: ["east"], icon: "⚓", kind: "start", description: "Un vieux ponton de bois mène aux rochers de la crique, derrière le port." },
    { id: 21, dungeon: "crique", name: "Quai aux Tonneaux", x: 1, y: 0, doors: ["west", "east", "south"], icon: "🛢️", kind: "quiz", description: "Réponds au défi de multiplication pour écarter les tonneaux et gagner des pièces." },
    { id: 22, dungeon: "crique", name: "Cabine du Mousse", x: 2, y: 0, doors: ["west", "south"], icon: "🦀", kind: "fight", enemy: "crab", description: "Une ancienne cabine de bateau échouée sur la plage. Un crabe pinceur s'y est installé avec les objets des marins." },
    { id: 23, dungeon: "crique", name: "Grotte aux Perles", x: 1, y: 1, doors: ["north", "east", "south"], icon: "🦪", kind: "treasure", treasure: { trigger: "find-pearl", name: "une perle nacrée" }, description: "Une huître géante brille au fond de la grotte." },
    { id: 24, dungeon: "crique", name: "Sentier des Rochers", x: 2, y: 1, doors: ["north", "west", "east"], icon: "🐚", kind: "passage", description: "Un sentier glissant serpente entre les rochers de la crique." },
    { id: 25, dungeon: "crique", name: "Cabane des Cartes", x: 3, y: 1, doors: ["west", "north"], icon: "🧭", kind: "quest", description: "Les cartes des anciens navigateurs récompensent ceux qui maîtrisent leurs tables." },
    { id: 26, dungeon: "crique", name: "Nid de la Mouette", x: 1, y: 2, doors: ["north", "east"], icon: "🕊️", kind: "fight", enemy: "seagull", zone: "Falaise", description: "Sur la falaise, la Mouette rieuse garde un nid plein de cuillères, de boutons et de bijoux." },
    { id: 27, dungeon: "crique", name: "Coffre des Marins", x: 2, y: 2, doors: ["west"], icon: "🧰", kind: "clearing", visit: { trigger: "find-bottle", name: "la bouteille à la mer de Matelot Bigorneau" }, zone: "Falaise", description: "Un vieux coffre couvert d'algues dort au creux de la falaise." },
    { id: 28, dungeon: "crique", name: "Grotte de Pince-d'Or", x: 3, y: 0, doors: ["south", "east"], icon: "🦞", kind: "boss", enemy: "captain", description: "Dans sa grotte, le Capitaine Pince-d'Or fait briller son trésor avec la Pelote Étoilée du phare." },
    { id: 29, dungeon: "crique", name: "Pied du Phare", x: 4, y: 0, doors: ["west"], icon: "🗼", kind: "victory", description: "Avec la Pelote Étoilée, le phare du port peut se rallumer !" },
    { id: 40, dungeon: "grand-thon", name: "Entrée du Grand Thon", x: 0, y: 0, doors: ["east"], icon: "🚢", kind: "start", description: "Par un grand trou dans la coque, la lumière entre dans le vieux navire échoué." },
    { id: 41, dungeon: "grand-thon", name: "Cale aux Caisses", x: 1, y: 0, doors: ["west", "east"], icon: "📦", kind: "quiz", description: "Réponds au défi de multiplication pour dégager une caisse et gagner des pièces." },
    { id: 42, dungeon: "grand-thon", name: "Pont des Cordages", x: 2, y: 0, doors: ["west", "south"], icon: "🪢", kind: "passage", description: "Des cordages pendent entre les mâts brisés." },
    { id: 43, dungeon: "grand-thon", name: "Atelier du Mousse", x: 2, y: 1, doors: ["north", "east"], icon: "🔧", kind: "quest", description: "Les vieux outils du mousse sont rangés sur l'établi. Prouve ta maîtrise d'une table pour gagner un badge." },
    { id: 44, dungeon: "grand-thon", afterQuest: "epave-crates", name: "Galerie des Crabes", x: 3, y: 1, doors: ["west", "north", "east"], icon: "🦀", kind: "fight", enemy: "crab", description: "Un crabe pinceur veille sur les caisses de la galerie." },
    { id: 45, dungeon: "grand-thon", afterQuest: "epave-crates", name: "Salle des Engrenages", x: 3, y: 0, doors: ["south", "east"], icon: "⚙️", kind: "passage", description: "De grands engrenages rouillés dorment dans la salle, prêts à ouvrir les cales." },
    { id: 46, dungeon: "grand-thon", afterQuest: "epave-crates", name: "Salle des Plans", x: 4, y: 0, doors: ["west", "south"], icon: "📐", kind: "quiz", description: "Des plans d'inventions sont punaisés aux cloisons. Réponds au défi pour en gagner des pièces." },
    { id: 47, dungeon: "grand-thon", afterQuest: "epave-crates", name: "Cale Noyée", x: 4, y: 1, doors: ["north", "west", "south"], icon: "🕊️", kind: "fight", enemy: "seagull", description: "Une mouette a fait son nid parmi les cordages de la cale." },
    { id: 48, dungeon: "grand-thon", afterQuest: "epave-mechanism", name: "Repaire d'Octave", x: 4, y: 2, doors: ["north", "west"], icon: "🐙", kind: "boss", enemy: "octopus", description: "Tout au fond du navire, Octave le Gardien a fait de la dernière cale son refuge." },
    { id: 49, dungeon: "grand-thon", afterQuest: "epave-mechanism", name: "Cabine du Capitaine", x: 3, y: 2, doors: ["east"], icon: "🧭", kind: "victory", description: "Les vieux documents du capitaine sont là, bien au sec : le savoir des anciens est sauvé !" },
    // Arc 4 : Moulin des Engrenages. Textes provisoires, à relire.
    { id: 60, dungeon: "collines-moulin", name: "Porte du Grand Moulin", x: 0, y: 0, doors: ["east"], icon: "🌬️", kind: "start", description: "La grande porte du moulin grince. Tout là-haut, les ailes ne bougent plus." },
    { id: 61, dungeon: "collines-moulin", name: "Salle des Sacs de Farine", x: 1, y: 0, doors: ["west", "east", "south"], icon: "🌾", kind: "quiz", description: "Des sacs de farine oubliés montent jusqu'au plafond. Réponds au défi de multiplication pour gagner des pièces." },
    { id: 62, dungeon: "collines-moulin", name: "Remise des Ailes", x: 1, y: 1, doors: ["north", "east"], icon: "🛞", kind: "treasure", treasure: { trigger: "find-mill-gear", name: "une grande roue dentée" }, description: "Des morceaux d'ailes en bois et de vieilles toiles dorment dans la remise." },
    { id: 63, dungeon: "collines-moulin", afterQuest: "collines-wings", name: "Galerie des Roues Dentées", x: 2, y: 0, doors: ["west", "east"], icon: "⚙️", kind: "passage", description: "Des roues dentées de toutes les tailles : quand on en pousse une, les autres tournent aussi." },
    { id: 64, dungeon: "collines-moulin", afterQuest: "collines-wings", name: "Atelier des Mulots", x: 2, y: 1, doors: ["west", "east", "south"], icon: "🔧", kind: "fight", enemy: "vole", description: "Les Mulots Tournevis ont transformé le vieil atelier en fabrique d'inventions pour le Roi des Souris." },
    { id: 65, dungeon: "collines-moulin", afterQuest: "collines-wings", name: "Cachette de Rouille-Poil", x: 2, y: 2, doors: ["north"], icon: "🧰", kind: "clearing", visit: { trigger: "find-lost-cog", name: "le rouage doré de Mécano Miaou" }, description: "Des boulons, des ressorts et des rouages sont rangés en petits tas bien alignés." },
    { id: 66, dungeon: "collines-moulin", afterQuest: "collines-wings", name: "Bureau des Plans", x: 3, y: 0, doors: ["west", "south"], icon: "📐", kind: "quest", description: "Des plans de machines couvrent la grande table. Prouve ta maîtrise d'une table pour gagner un badge." },
    { id: 67, dungeon: "collines-moulin", afterQuest: "collines-wings", name: "Salle des Courroies", x: 3, y: 1, doors: ["north", "west", "east"], icon: "🐭", kind: "fight", enemy: "mouse", description: "Une souris du Roi grignote les courroies de cuir qui relient les roues." },
    { id: 68, dungeon: "collines-moulin", afterQuest: "collines-plans", name: "Salle des Grandes Meules", x: 4, y: 1, doors: ["west", "north"], icon: "😾", kind: "boss", enemy: "grumbler", description: "Le Grand Grincheux veille sur les grandes meules et ne laisse entrer personne." },
    { id: 69, dungeon: "collines-moulin", afterQuest: "collines-plans", name: "Salle Secrète du Moulin", x: 4, y: 0, doors: ["south"], icon: "🗝️", kind: "victory", description: "Au cœur du moulin, la Pelote Bleue fait de nouveau tourner toutes les roues !" },
    // Arc 5 : le Sanctuaire des Racines, dans la Forêt Interdite. Textes provisoires, à relire.
    { id: 80, dungeon: "foret-sanctuaire", name: "Lisière des Racines", x: 0, y: 0, doors: ["east"], icon: "🌲", kind: "start", description: "De grandes racines forment une arche. Le sentier commence ici." },
    { id: 81, dungeon: "foret-sanctuaire", name: "Sentier des Fougères", x: 1, y: 0, doors: ["west", "east", "south"], icon: "🌿", kind: "quiz", description: "Les fougères cachent le chemin. Réponds au défi de multiplication pour gagner des pièces." },
    { id: 82, dungeon: "foret-sanctuaire", name: "Cercle des Pierres Moussues", x: 2, y: 0, doors: ["west", "south"], icon: "🪨", kind: "quest", description: "Des pierres couvertes de mousse forment un cercle. Les anciens y gravaient leurs calculs. Prouve ta maîtrise d'une table pour gagner un badge." },
    { id: 83, dungeon: "foret-sanctuaire", name: "Terrier des Écureuils", x: 1, y: 1, doors: ["north", "west", "east"], icon: "🐿️", kind: "fight", enemy: "squirrel", description: "Un écureuil chapardeur cache des graines entre les racines." },
    { id: 84, dungeon: "foret-sanctuaire", afterQuest: "foret-path", name: "Jardin Oublié", x: 2, y: 1, doors: ["north", "west", "east"], icon: "🌱", kind: "treasure", treasure: { trigger: "find-foret-seeds", name: "des graines anciennes" }, description: "Des plantes poussent en rangées bien droites, comme si quelqu'un les avait semées il y a très longtemps." },
    { id: 85, dungeon: "foret-sanctuaire", name: "Clairière du Jardinier", x: 0, y: 1, doors: ["east"], icon: "🍄", kind: "clearing", visit: { trigger: "find-foret-shears", name: "le sécateur de Père Sureau" }, description: "Une petite clairière pleine de champignons. Un vieil outil brille dans l'herbe." },
    { id: 86, dungeon: "foret-sanctuaire", afterQuest: "foret-seeds", name: "Pont des Racines", x: 3, y: 1, doors: ["west", "south"], icon: "🌉", kind: "quiz", description: "Un pont fait de racines tressées enjambe un ruisseau. Réponds au défi pour traverser et gagner des pièces." },
    { id: 87, dungeon: "foret-sanctuaire", afterQuest: "foret-seeds", name: "Escalier de Pierre", x: 3, y: 2, doors: ["north", "east"], icon: "🦔", kind: "fight", enemy: "hedgehog", description: "Un vieil escalier de pierre tourne autour d'un tronc. Un hérisson grognon s'est roulé en boule sur les marches." },
    { id: 88, dungeon: "foret-sanctuaire", afterQuest: "foret-bridge", name: "Sanctuaire des Racines", x: 4, y: 2, doors: ["west", "north"], icon: "🌳", kind: "boss", enemy: "moss-guardian", description: "Au pied d'un arbre immense, le Gardien Mousseux veille sur la Pelote des jardins." },
    { id: 89, dungeon: "foret-sanctuaire", afterQuest: "foret-bridge", name: "Cœur du Grand Arbre", x: 4, y: 1, doors: ["south"], icon: "🗺️", kind: "victory", description: "Dans le tronc creux, une vieille carte montre le chemin des Montagnes des Bâtisseurs." },
    // Arc 6 : les Montagnes des Bâtisseurs. Textes provisoires, à relire.
    { id: 100, dungeon: "montagnes-ouvrages", name: "Pied de la Montagne", x: 0, y: 0, doors: ["east"], icon: "🏔️", kind: "start", description: "Un sentier de pierre grimpe vers les sommets enneigés." },
    { id: 101, dungeon: "montagnes-ouvrages", name: "Sentier en Lacets", x: 1, y: 0, doors: ["west", "east", "south"], icon: "🥾", kind: "quiz", description: "Le sentier tourne et retourne. Réponds au défi de multiplication pour gagner des pièces." },
    { id: 102, dungeon: "montagnes-ouvrages", name: "Cabane du Vieux Pont", x: 2, y: 0, doors: ["west"], icon: "📜", kind: "treasure", treasure: { trigger: "find-montagnes-plans", name: "les plans du vieux pont" }, description: "Une petite cabane de bois, pleine de rouleaux de papier et de vieilles règles." },
    { id: 103, dungeon: "montagnes-ouvrages", name: "Atelier des Bâtisseurs", x: 1, y: 1, doors: ["north", "east", "south"], icon: "📐", kind: "quest", description: "Des équerres et des marteaux attendent sur l'établi. Prouve ta maîtrise d'une table pour gagner un badge." },
    { id: 104, dungeon: "montagnes-ouvrages", name: "Grenier des Marmottes", x: 1, y: 2, doors: ["north"], icon: "🐭", kind: "fight", enemy: "mouse", description: "Une souris voleuse grignote les provisions des marmottes." },
    { id: 105, dungeon: "montagnes-ouvrages", afterQuest: "montagnes-bridge", name: "Pont Suspendu", x: 2, y: 1, doors: ["west", "east"], icon: "🌉", kind: "bridge", visit: { trigger: "find-montagnes-bell", name: "la clochette de Flocon" }, description: "Le pont tout neuf se balance doucement au-dessus du vide. Il tient bon !" },
    { id: 106, dungeon: "montagnes-ouvrages", afterQuest: "montagnes-bridge", name: "Carrière Oubliée", x: 3, y: 1, doors: ["west", "south"], icon: "🪨", kind: "quest", description: "Les anciens taillaient ici des pierres toutes pareilles. Leurs outils sont encore là : prouve ta maîtrise d'une table." },
    { id: 107, dungeon: "montagnes-ouvrages", afterQuest: "montagnes-bridge", name: "Escalier des Béliers", x: 3, y: 2, doors: ["north", "east"], icon: "🐏", kind: "fight", enemy: "ram", description: "Un bélier têtu bloque les marches taillées dans la roche." },
    { id: 108, dungeon: "montagnes-ouvrages", afterQuest: "montagnes-quarry", name: "Forteresse des Sommets", x: 4, y: 2, doors: ["west", "north"], icon: "🏰", kind: "boss", enemy: "ibex", description: "Rocambole le Gardien veille sur le dernier grand ouvrage des bâtisseurs." },
    { id: 109, dungeon: "montagnes-ouvrages", afterQuest: "montagnes-quarry", name: "Salle des Plans Anciens", x: 4, y: 1, doors: ["south"], icon: "🏛️", kind: "victory", description: "Les plans des grands bâtisseurs et des notes d'Ariane : le savoir des anciens est sauvé !" },
    // Arc 7 : chaque salle raconte un métier. quizTables : les défis révisent toutes les tables de 2 à 10.
    { id: 120, dungeon: "bibliotheque-archives", name: "Grand Portail", x: 0, y: 0, doors: ["east"], icon: "🏛️", kind: "start", description: "Une immense porte s'ouvre sur des rayonnages qui montent jusqu'au plafond." },
    { id: 121, dungeon: "bibliotheque-archives", name: "Salle des Bâtisseurs", x: 1, y: 0, doors: ["west", "east", "south"], icon: "🧱", kind: "quiz", quizTables: [2, 3, 4, 5, 6, 7, 8, 9, 10], description: "Des plans de ponts et de tours couvrent les murs. Réponds au défi de révision pour gagner des pièces." },
    { id: 122, dungeon: "bibliotheque-archives", name: "Salle des Artisans", x: 2, y: 0, doors: ["west"], icon: "🧵", kind: "treasure", treasure: { trigger: "bibliotheque-find-page", name: "une page du Livre des Multiplications" }, description: "Des métiers à tisser et des modèles de broderie dorment sous la poussière." },
    { id: 123, dungeon: "bibliotheque-archives", name: "Salle des Jardiniers", x: 1, y: 1, doors: ["north", "east"], icon: "🌱", kind: "treasure", treasure: { trigger: "bibliotheque-find-page", name: "une page du Livre des Multiplications" }, description: "Des herbiers et des plans de potagers, rangés par rangées bien alignées." },
    { id: 124, dungeon: "bibliotheque-archives", name: "Salle des Alchimistes", x: 2, y: 1, doors: ["west", "east"], icon: "⚗️", kind: "treasure", treasure: { trigger: "bibliotheque-find-page", name: "une page du Livre des Multiplications" }, visit: { trigger: "bibliotheque-find-recipes", name: "le livre de recettes de Papyrus" }, description: "Des fioles vides et de vieux grimoires de recettes encombrent les étagères." },
    { id: 125, dungeon: "bibliotheque-archives", name: "Salle des Inventeurs", x: 3, y: 1, doors: ["west", "north"], icon: "⚙️", kind: "quiz", quizTables: [2, 3, 4, 5, 6, 7, 8, 9, 10], description: "Des maquettes de moulins et de machines attendent sur les tables. Réponds au défi de révision pour gagner des pièces." },
    { id: 126, dungeon: "bibliotheque-archives", afterQuest: "bibliotheque-pages", name: "Salle des Navigateurs", x: 3, y: 0, doors: ["south", "east"], icon: "🐛", kind: "fight", enemy: "bookworm", description: "Les cartes des navigateurs sont grignotées : un Ver gourmand s'est installé entre les pages." },
    { id: 127, dungeon: "bibliotheque-archives", afterQuest: "bibliotheque-book", name: "Salle Secrète d'Ariane", x: 4, y: 0, doors: ["west", "south"], icon: "🕯️", kind: "clearing", visit: { trigger: "bibliotheque-find-letter", name: "la lettre d'Ariane" }, description: "Derrière une étagère, une petite salle couverte de dessins de la Grande Tricoteuse, de plans et de symboles." },
    { id: 128, dungeon: "bibliotheque-archives", afterQuest: "bibliotheque-secret", name: "Salle de Lecture", x: 4, y: 1, doors: ["north", "south"], icon: "👑", kind: "boss", enemy: "mouse-king-final", description: "Le Roi des Souris serre le Livre des Multiplications contre lui, au milieu de la grande salle de lecture." },
    { id: 129, dungeon: "bibliotheque-archives", afterQuest: "bibliotheque-secret", name: "Balcon des Étoiles", x: 4, y: 2, doors: ["north"], icon: "🌟", kind: "victory", description: "Le Livre des Multiplications est complet : le savoir d'Ariane peut enfin être partagé avec tout le royaume !" }
  ].map(function (room) {
    room.dungeon = room.dungeon || "arbre";
    return room;
  });

  const dungeons = {
    arbre: {
      id: "arbre", name: "L'Arbre à Chat", icon: "🌳", kicker: "Donjon dans l'Arbre à Chat", entranceRoomId: 0,
      intro: "Les portes de l'Arbre à Chat sont ouvertes : trouve le Roi des Souris.",
      winnerTitle: "Le village retrouve sa lumière !", winnerText: "a retrouvé la sortie avec une partie des Pelotes. Le Roi des Souris s'est enfui !"
    },
    crique: {
      id: "crique", name: "La Crique des Moustaches", icon: "🌊", kicker: "Donjon dans la Crique des Moustaches", entranceRoomId: 20,
      intro: "Le ponton de la crique grince : trouve la cachette du Capitaine Pince-d'Or.",
      winnerTitle: "Le phare brille de nouveau !", winnerText: "a quitté la crique avec la Pelote Étoilée. Le Capitaine Pince-d'Or est vaincu !"
    },
    // Donjon de l'arc 3 (docs/lore/b_scenario.md, chapitres 11 à 13).
    "grand-thon": {
      id: "grand-thon", name: "L'Épave du Grand Thon", icon: "🚢", kicker: "Donjon dans l'Épave du Grand Thon", entranceRoomId: 40,
      intro: "Le vieux navire grince doucement : retrouve ses caisses, ses rouages et ses plans.",
      winnerTitle: "Les plans du Grand Thon sont sauvés !", winnerText: "a lu les vieux documents du capitaine. Octave le Gardien veille de nouveau en paix sur son navire."
    },
    "collines-moulin": {
      id: "collines-moulin", name: "Le Moulin des Engrenages", icon: "⚙️", kicker: "Donjon dans le Moulin des Engrenages", entranceRoomId: 60,
      intro: "Les ailes du Grand Moulin sont immobiles : remets ses roues en marche.",
      winnerTitle: "Le Grand Moulin tourne de nouveau !", winnerText: "a réveillé le Grand Moulin avec la Pelote Bleue. Le Grand Grincheux a montré sa salle secrète."
    },
    // Arc 5 : textes provisoires, à relire.
    "foret-sanctuaire": {
      id: "foret-sanctuaire", name: "Le Sanctuaire des Racines", icon: "🌳", kicker: "Donjon dans la Forêt Interdite", entranceRoomId: 80,
      intro: "Les racines s'écartent devant toi : suis les anciens passages jusqu'au sanctuaire.",
      winnerTitle: "La forêt partage son secret !", winnerText: "a rejoint le cœur du Grand Arbre. Le Gardien Mousseux a compris que tu venais pour apprendre."
    },
    "montagnes-ouvrages": {
      id: "montagnes-ouvrages", name: "Les Grands Ouvrages", icon: "🏔️", kicker: "Donjon dans les Montagnes des Bâtisseurs", entranceRoomId: 100,
      intro: "Le sentier grimpe vers les sommets : retrouve les plans des bâtisseurs et la Forteresse des Sommets.",
      winnerTitle: "La forteresse brille de nouveau !", winnerText: "a rapporté la Pelote Étoilée de la forteresse. Rocambole le Gardien a laissé passer."
    },
    // Arc 7, l'arc final : la révision de toutes les tables et l'héritage d'Ariane.
    "bibliotheque-archives": {
      id: "bibliotheque-archives", name: "Les Archives de la Grande Tricoteuse", icon: "📚", kicker: "Donjon dans la Grande Bibliothèque", entranceRoomId: 120,
      intro: "Les rayonnages de la Grande Bibliothèque s'élèvent à perte de vue : retrouve les dernières pages du Livre des Multiplications.",
      winnerTitle: "L'héritage d'Ariane est retrouvé !", winnerText: "a complété le Livre des Multiplications. Le Roi des Souris a compris que le savoir se partage, et il veut apprendre lui aussi !"
    }
  };

  // Compétences de métier (docs/systemes/metiers.md) : une par métier, une fois par passage du donjon.
  // context : où le bouton apparaît (combat, calcul ou exploration). Valeurs provisoires.
  // Alliés PNJ temporaires (docs/systemes/allies.md), indexés par la quête de chapitre qu'ils accompagnent.
  // Ils arrivent quand le chapitre est accepté et repartent quand il est réclamé.
  const allies = {
    "first-hideouts": {
      id: "madame-page", name: "Madame Page", icon: "📚", role: "Calcul", context: "calcul", effect: "hint",
      abilityName: "Indice de lecture", description: "Donne le nombre de dizaines du résultat pour le calcul en cours.",
      joinText: "Madame Page ajuste ses lunettes : « Je viens avec toi. Si un calcul te résiste, je te soufflerai un petit indice. Chaque calcul a son secret ! »",
      leaveText: "Madame Page referme son livre : « Que de cachettes trouvées ! Je retourne ranger mes étagères. »"
    },
    "garden-croquettes": {
      id: "biscotte", name: "Biscotte la boulangère", icon: "🥖", role: "Combat", context: "combat", effect: "heal", amount: 25,
      abilityName: "Petit pain réconfortant", description: "Rend 25 PV pendant un combat.",
      joinText: "Biscotte sort un petit pain tout chaud de son panier : « Je viens avec toi ! Si tu es {fatigué|fatiguée}, un petit pain te rendra des forces. »",
      leaveText: "Biscotte secoue la farine de son tablier : « Les croquettes sont rentrées à la maison ! Je retourne vite à mon four. »"
    },
    "master-table": {
      id: "mamie-mitaine", name: "Mamie Mitaine", icon: "🧶", role: "Calcul", context: "calcul", effect: "second-chance",
      abilityName: "Maille rattrapée", description: "Une mauvaise réponse ne coûte rien sur le calcul en cours.",
      joinText: "Mamie Mitaine sort ses aiguilles : « Je compte toujours mes mailles en tricotant. Si tu en perds une, je la rattraperai pour toi. Hihi ! »",
      leaveText: "Mamie Mitaine range ses aiguilles : « Tu comptes comme {un vrai champion|une vraie championne} ! Je retourne à mon tricot. »"
    },
    "mouse-king": {
      id: "brindille", name: "Brindille la forgeronne", icon: "🔨", role: "Combat", context: "combat", effect: "fixed-strike", amount: 30,
      abilityName: "Coup de marteau", description: "Un coup de 30 dégâts sans calcul pendant un combat.",
      joinText: "Brindille soulève son marteau : « Le Roi des Souris ne me fait pas peur. Je viens avec toi ! Mais souviens-toi : il faut toujours réfléchir avant de frapper. »",
      leaveText: "Brindille repose son marteau : « Le village est sauvé ! Je retourne à ma forge. Attention aux étincelles ! »"
    },
    "port-pearl": {
      id: "bigorneau", name: "Matelot Bigorneau", icon: "⚓", role: "Exploration", context: "exploration", effect: "reveal", distance: 1,
      abilityName: "Coup d'œil du matelot", description: "Révèle sur le Plan le contenu des salles voisines.",
      joinText: "Matelot Bigorneau sort sa longue-vue : « Je connais les rochers de la crique comme ma poche. Je te dirai ce qui t'attend dans les salles d'à côté ! »",
      leaveText: "Matelot Bigorneau range sa longue-vue : « La perle est retrouvée ! Bernique va pouvoir faire sa soupe. Je retourne sur le quai. »"
    },
    "port-crab": {
      id: "mina", name: "Mina la poissonnière", icon: "🐟", role: "Combat", context: "combat", effect: "heal", amount: 25,
      abilityName: "Poisson grillé", description: "Rend 25 PV pendant un combat.",
      joinText: "Mina brandit un poisson grillé : « Un combat, ça creuse ! Je viens avec de quoi te remettre d'aplomb. »",
      leaveText: "Mina remballe ses poissons : « Le crabe a quitté la cabine. Je retourne à mon étal ! »"
    },
    "port-captain": {
      id: "barbe-grise", name: "Capitaine Barbe-Grise", icon: "🏴‍☠️", role: "Combat", context: "combat", effect: "fixed-strike", amount: 30,
      abilityName: "Coup de sabre", description: "Un coup de 30 dégâts sans calcul pendant un combat.",
      joinText: "Le Capitaine Barbe-Grise tire son sabre : « Ce crabe a pris la Pelote de mon phare. Je me bats à tes côtés, moussaillon ! »",
      leaveText: "Le Capitaine Barbe-Grise range son sabre : « Mission accomplie, moussaillon ! Ce soir, mon phare brillera pour tous les marins. »"
    },
    "epave-crates": {
      id: "pere-hublot", name: "Père Hublot", icon: "🚢", role: "Exploration", context: "exploration", effect: "reveal", distance: 1,
      abilityName: "Regard par le hublot", description: "Révèle sur le Plan le contenu des salles voisines.",
      joinText: "Père Hublot regarde à travers son vieux hublot : « Je connais cette coque par cœur. Je viens avec toi et je te dirai ce qui se cache derrière les portes ! »",
      leaveText: "Père Hublot range son hublot : « Toutes les caisses sont retrouvées ! Je retourne regarder la mer depuis ma cabane. À bientôt, {moussaillon|moussaillonne} ! »"
    },
    "collines-mulots": {
      id: "rouille-poil", name: "Rouille-Poil", icon: "🔩", role: "Exploration", context: "exploration", effect: "reveal", distance: 1,
      abilityName: "Flair de bricoleuse", description: "Révèle sur le Plan le contenu des salles voisines.",
      joinText: "Rouille-Poil remue les moustaches : « Je connais toutes les cachettes des Mulots. Suis-moi, je te montre ! »",
      leaveText: "Rouille-Poil ramasse un boulon : « Les Mulots sont partis ! Je retourne trier mes pièces. »"
    },
    "collines-plans": {
      id: "mecano-miaou", name: "Mécano Miaou", icon: "🔧", role: "Calcul", context: "calcul", effect: "hint",
      abilityName: "Plan de l'inventeur", description: "Donne le nombre de dizaines du résultat pour le calcul en cours.",
      joinText: "Mécano Miaou ajuste ses lunettes : « Je viens avec toi ! Si un calcul coince, je te donnerai un petit coup de patte. »",
      leaveText: "Mécano Miaou range son tournevis : « Les plans sont compris ! Je retourne à mes rouages. »"
    },
    "foret-seeds": {
      id: "filou", name: "Filou le renard", icon: "🦊", role: "Exploration", context: "exploration", effect: "reveal", distance: 1,
      abilityName: "Flair du renard", description: "Révèle sur le Plan le contenu des salles voisines.",
      joinText: "Filou remue sa queue : « Je sens les graines de très loin. Suis mon museau, je te montre ce qui se cache dans les salles ! »",
      leaveText: "Filou serre une graine contre lui : « Les graines sont sauvées ! Je retourne ranger ma collection. »"
    },
    "foret-boss": {
      id: "pere-sureau", name: "Père Sureau le jardinier", icon: "🌼", role: "Combat", context: "combat", effect: "heal", amount: 25,
      abilityName: "Tisane de tilleul", description: "Rend 25 PV pendant un combat.",
      joinText: "Père Sureau remplit sa gourde : « Je viens avec toi. Une bonne tisane de tilleul, et tu repars comme une fleur ! »",
      leaveText: "Père Sureau range sa gourde : « Le sanctuaire est en paix. Je retourne à mes semis. »"
    },
    "montagnes-plans": {
      id: "flocon", name: "Flocon", icon: "❄️", role: "Exploration", context: "exploration", effect: "reveal", distance: 2,
      abilityName: "Saut de rocher", description: "Révèle sur le Plan le contenu des salles situées à deux pas.",
      joinText: "Flocon sautille sur un rocher : « Bêêê ! D'ici, je vois tout le sentier. Je te montrerai ce qui t'attend plus loin ! »",
      leaveText: "Flocon agite sa barbichette : « Les plans sont retrouvés ! Je retourne brouter près du refuge. »"
    },
    "montagnes-bridge": {
      id: "papi-rabot", name: "Papi Rabot", icon: "🪚", role: "Calcul", context: "calcul", effect: "hint",
      abilityName: "Mètre de charpentier", description: "Donne le nombre de dizaines du résultat pour le calcul en cours.",
      joinText: "Papi Rabot déplie son mètre : « Un bon pont, ça commence par de bonnes mesures ! Si un calcul coince, je te donne un indice. »",
      leaveText: "Papi Rabot range son mètre : « Le pont tient bon ! Je vais l'admirer encore un peu. »"
    },
    "montagnes-boss": {
      id: "marmottes", name: "Les Marmottes bâtisseuses", icon: "🧰", role: "Combat", context: "combat", effect: "heal", amount: 30,
      abilityName: "Tisane des cimes", description: "Rend 30 PV pendant un combat.",
      joinText: "Les Marmottes bâtisseuses sortent de leur terrier : « On vient avec toi, avec une bonne tisane chaude pour reprendre des forces ! »",
      leaveText: "Les Marmottes bâtisseuses sifflent de joie : « La forteresse brille ! On retourne à nos chantiers. »"
    }
  };

  const skills = {
    epeiste: { id: "epeiste", name: "Estoc", icon: "🗡️", role: "Combat", context: "combat", effect: "double-strike", description: "Le prochain coup fait des dégâts doublés." },
    guerrier: { id: "guerrier", name: "Coup de hache", icon: "🪓", role: "Combat", context: "combat", effect: "fixed-strike", amount: 50, description: "Un coup de 50 dégâts, sans lancer le dé ni calculer." },
    chevalier: { id: "chevalier", name: "Bouclier de pelote", icon: "🛡️", role: "Combat", context: "combat", effect: "ward", description: "La prochaine riposte est annulée." },
    clerc: { id: "clerc", name: "Ronron guérisseur", icon: "💖", role: "Soin", context: "combat", effect: "heal", amount: 30, description: "Rend 30 PV." },
    mage: { id: "mage", name: "Éclair de lumière", icon: "✨", role: "Calcul", context: "calcul", effect: "hint", description: "Donne un indice sur le calcul en cours." },
    alchimiste: { id: "alchimiste", name: "Formule secrète", icon: "🧪", role: "Calcul", context: "calcul", effect: "second-chance", description: "Une mauvaise réponse ne coûte rien pour ce calcul." },
    voleur: { id: "voleur", name: "Passage secret", icon: "🗝️", role: "Exploration", context: "exploration", effect: "reveal", distance: 1, description: "Révèle le contenu des salles voisines." },
    archer: { id: "archer", name: "Vue lointaine", icon: "🏹", role: "Exploration", context: "exploration", effect: "reveal", distance: 2, description: "Révèle le contenu des salles situées à deux pas." }
  };

  // Healing items have effect "heal". Equipment has a slot (weapon, armor or charm) and its bonuses:
  // attackDice, damageBonus (added after the multiplication), defense, crit, goldBonus (share of extra combat gold).
  const items = [
    // Arc 1 : Village des Chatons.
    { id: "potion", name: "Potion de soin", price: 30, icon: "🧪", description: "Rend 20 PV.", effect: "heal", amount: 20 },
    { id: "fish", name: "Poisson grillé", price: 15, icon: "🐟", description: "Rend 10 PV.", effect: "heal", amount: 10 },
    { id: "yarn", name: "Pelote de laine", price: 20, icon: "🧶", description: "Rend 15 PV.", effect: "heal", amount: 15 },
    { id: "collar", name: "Collier magique", price: 80, icon: "💎", description: "Porte-bonheur : +1 au dé de critique (maximum 6).", slot: "charm", crit: 1 },
    { id: "claw", name: "Griffe acérée", price: 60, icon: "🐾", description: "Arme : ajoute 1d6 aux dés d'attaque.", slot: "weapon", attackDice: 1 },
    { id: "shield", name: "Bouclier en carton", price: 40, icon: "🛡️", description: "Protection : réduit les dégâts subis de 5 PV.", slot: "armor", defense: 5 },
    // Arc 2 : Port des Moustaches.
    { id: "soup", name: "Soupe de la mer", price: 35, icon: "🍲", description: "Rend 30 PV.", effect: "heal", amount: 30 },
    { id: "shell", name: "Coquille solide", price: 190, icon: "🐚", description: "Protection : réduit les dégâts subis de 7 PV.", slot: "armor", defense: 7 },
    { id: "hook", name: "Crochet de marin", price: 280, icon: "🪝", description: "Arme : ajoute 1d6 aux dés d'attaque et 3 dégâts.", slot: "weapon", attackDice: 1, damageBonus: 3 }, // provisoire
    // Arc 3 : Épave du Grand Thon. Noms provisoires.
    { id: "tea", name: "Thé des hublots", price: 40, icon: "🫖", description: "Rend 35 PV.", effect: "heal", amount: 35 },
    { id: "harpoon", name: "Harpon du Grand Thon", price: 320, icon: "🔱", description: "Arme : ajoute 1d6 aux dés d'attaque et 6 dégâts.", slot: "weapon", attackDice: 1, damageBonus: 6 },
    { id: "diving-helmet", name: "Casque de scaphandre", price: 220, icon: "🤿", description: "Protection : réduit les dégâts subis de 9 PV.", slot: "armor", defense: 9 },
    { id: "compass", name: "Boussole porte-bonheur", price: 260, icon: "🧭", description: "Porte-bonheur : +1 au dé de critique et 10 % d'or en plus après chaque combat.", slot: "charm", crit: 1, goldBonus: 0.1 },
    // Arc 4 : Collines des Moulins. Noms provisoires.
    { id: "galette", name: "Galette du meunier", price: 50, icon: "🥞", description: "Rend 50 PV.", effect: "heal", amount: 50 },
    { id: "mill-hammer", name: "Marteau des moulins", price: 350, icon: "🔨", description: "Arme : ajoute 1d6 aux dés d'attaque et 9 dégâts.", slot: "weapon", attackDice: 1, damageBonus: 9 },
    { id: "miller-apron", name: "Tablier de meunier", price: 240, icon: "🥼", description: "Protection : réduit les dégâts subis de 11 PV.", slot: "armor", defense: 11 },
    // Arc 5 : Forêt Interdite. Noms provisoires.
    { id: "honey", name: "Miel des racines", price: 60, icon: "🍯", description: "Rend 60 PV.", effect: "heal", amount: 60 },
    { id: "bramble-claws", name: "Griffes de ronce", price: 380, icon: "🌿", description: "Arme : ajoute 1d6 aux dés d'attaque et 12 dégâts.", slot: "weapon", attackDice: 1, damageBonus: 12 },
    { id: "bark-cape", name: "Cape d'écorce", price: 260, icon: "🪵", description: "Protection : réduit les dégâts subis de 13 PV.", slot: "armor", defense: 13 },
    { id: "clover", name: "Trèfle de la forêt", price: 280, icon: "🍀", description: "Porte-bonheur : +2 au dé de critique (maximum 6).", slot: "charm", crit: 2 },
    // Arc 6 : Montagnes des Bâtisseurs. Noms provisoires.
    { id: "peak-soup", name: "Soupe des cimes", price: 70, icon: "🥣", description: "Rend 70 PV.", effect: "heal", amount: 70 },
    { id: "builder-pick", name: "Pic des bâtisseurs", price: 410, icon: "⛏️", description: "Arme : ajoute 1d6 aux dés d'attaque et 15 dégâts.", slot: "weapon", attackDice: 1, damageBonus: 15 },
    { id: "stone-armor", name: "Armure de pierre", price: 280, icon: "🪨", description: "Protection : réduit les dégâts subis de 15 PV.", slot: "armor", defense: 15 },
    // Arc 7 : Grande Bibliothèque. Noms provisoires.
    { id: "infusion", name: "Infusion des archives", price: 80, icon: "🍵", description: "Rend 80 PV.", effect: "heal", amount: 80 },
    { id: "ariane-quill", name: "Plume d'Ariane", price: 440, icon: "🪶", description: "Arme : ajoute 1d6 aux dés d'attaque et 18 dégâts.", slot: "weapon", attackDice: 1, damageBonus: 18 },
    { id: "enchanted-binding", name: "Reliure enchantée", price: 300, icon: "📕", description: "Protection : réduit les dégâts subis de 17 PV.", slot: "armor", defense: 17 },
    { id: "ariane-star", name: "Étoile d'Ariane", price: 290, icon: "🌟", description: "Porte-bonheur : +2 au dé de critique et 20 % d'or en plus après chaque combat.", slot: "charm", crit: 2, goldBonus: 0.2 }
  ];

  // Two shops per village from the Port on (care and equipment); each care shop also sells the two best heals of earlier arcs.
  // Merchants are villagers of the place when one fits; new merchants and their portraits are provisional.
  // talk: what the merchant answers in the Dialogue tab (provisional texts), see TALK_TOPICS in src/views/shop.js.
  // talk: the three answers every merchant gives. stories: memories of the kingdom, each opened by a claimed story quest,
  // told in several bubbles. They follow docs/lore; what they add to it is listed in docs/systemes/marchandage.md.
  const shops = [
    { id: "fishmonger", name: "Boutique à Poissons", merchant: "Mina la poissonnière", icon: "🐟", description: "De quoi reprendre des forces.", greeting: "Bienvenue ! J'ai préparé de bons poissons et des potions pour ton aventure.", portrait: "assets/visuel/game/pnj/merchant-fishmonger.webp", itemIds: ["potion", "fish"],
      talk: {
        craft: "Je me lève avant le soleil pour choisir les meilleurs poissons. Six paniers de quatre poissons, et l'étal est plein !",
        village: "J'aime ce marché ! Sauf quand la Pie chapardeuse tourne au-dessus de mes croquettes. Mes poissons ne sont pas un buffet gratuit !",
        tip: "Garde toujours un soin dans ton sac. Tu peux t'en servir en plein combat !"
      },
      stories: [
        { id: "magpie", quest: "garden-croquettes", icon: "🪶", question: "Et la Pie, des nouvelles ?", lines: [
          "Depuis ton passage au jardin, j'ai trouvé un bouton doré sur mon étal. Je crois que c'est sa façon de s'excuser !",
          "Elle ramasse tout ce qui brille, sans savoir pourquoi. Mais mes croquettes, maintenant, je les compte deux fois !"
        ] },
        { id: "festival", quest: "mouse-king", icon: "🎆", question: "C'était comment, la Fête des étoiles ?", lines: [
          "On accrochait une lumière à chaque fenêtre, et toute la place sentait le poisson grillé. J'étais petite, je m'endormais sous l'étal !",
          "Une nuit, pendant les préparatifs, les Pelotes ont disparu. La vieille décoration est restée sur la place. Personne n'a eu le cœur de la jeter."
        ] },
        { id: "reserves", quest: "port-captain", icon: "🧂", question: "Comment gardait-on le poisson, autrefois ?", lines: [
          "Les anciens le rangeaient par couches : du sel, des poissons, encore du sel. Toujours le même nombre de poissons par couche !",
          "Le phare brille, et les pêcheurs repartent au large. Il est temps que je retrouve la méthode complète !"
        ] }
      ] },
    { id: "yarnshop", name: "Atelier de Pelotes", merchant: "Milo le tricoteur", icon: "🧶", description: "Pelotes douillettes et bijoux brillants.", greeting: "Entre donc ! Mes pelotes et mes bijoux sont parfaits pour les chatons aventuriers.", portrait: "assets/visuel/game/pnj/merchant-yarnshop.webp", itemIds: ["yarn", "collar"],
      talk: {
        craft: "Deux mailles ici, deux mailles là… et encore deux ! Tricoter, c'est multiplier avec les pattes. Attention, il y a de la laine partout !",
        village: "Mon grand-père disait que les Pelotes Étoilées éclairaient tout le village. J'aimerais tant voir ça !",
        tip: "Un porte-bonheur ne prend pas la place de ton arme ni de ta protection. Tu peux porter les trois !"
      },
      stories: [
        { id: "stars", quest: "find-yarn", icon: "🌠", question: "D'où viennent les Pelotes Étoilées ?", lines: [
          "Mon grand-père racontait qu'un soir, il a plu des étoiles. Une grande tricoteuse a ramassé leurs fils, et elle en a fait des pelotes.",
          "Est-ce que c'est vrai ? Je ne sais pas. Mais les vieux carnets de ma famille sont remplis de motifs qui se répètent."
        ] },
        { id: "ariane", quest: "port-captain", icon: "🧵", question: "C'est qui, la Grande Tricoteuse ?", lines: [
          "Elle s'appelait Ariane. On dit qu'elle allait de village en village pour apprendre le métier de chacun.",
          "Ici, tout le monde croit à une légende. Mais une légende qui laisse des pages derrière elle, c'est une drôle de légende !"
        ] },
        { id: "patterns", quest: "foret-boss", icon: "🧶", question: "Tu as percé le secret des motifs ?", lines: [
          "Regarde mon tricot : quatre mailles, un trou, quatre mailles, un trou. Les arbres plantés en rangées dans la forêt, c'est la même idée !",
          "Les Pelotes aiment ce qui se répète sans erreur. Je crois qu'Ariane l'avait compris en tricotant, tout simplement."
        ] }
      ] },
    { id: "clawsmith", name: "Armurerie des Griffes", merchant: "Brindille la forgeronne", icon: "🛡️", description: "Un équipement solide pour l'aventure.", greeting: "Salut, {petit héros|petite héroïne} ! Choisis un équipement solide avant de repartir.", portrait: "assets/visuel/game/pnj/merchant-clawsmith.webp", itemIds: ["claw", "shield"],
      talk: {
        craft: "Attention aux étincelles ! Pour une bonne griffe, il faut le bon métal, la bonne chaleur et les bonnes quantités.",
        village: "Ma forge chauffe moins bien que celle de mon grand-père. Les anciens avaient un secret, j'en suis sûre !",
        tip: "En combat, réfléchis avant de frapper : un calcul juste fait deux fois plus de dégâts qu'un calcul faux."
      },
      stories: [
        { id: "machine", quest: "forgotten-gears", icon: "⚙️", question: "Qui a construit la machine de l'Arbre ?", lines: [
          "Aucune idée ! Elle est plus vieille que ma forge, et même que celle de mon grand-père. J'ai cherché un nom gravé dessus : rien.",
          "Toutes ses dents sont pareilles, au poil près. Une chose est sûre : dans cet atelier, on savait compter !"
        ] },
        { id: "grandfather", quest: "mouse-king", icon: "🔥", question: "Ton grand-père, il était comment ?", lines: [
          "Il comptait ses coups de marteau tout bas. Quand il arrivait au bon nombre, il souriait sous ses moustaches.",
          "Il parlait d'une Pelote rouge qui gardait le feu bien régulier. Depuis le grand vol, c'est moi qui surveille les braises !"
        ] },
        { id: "hills", quest: "collines-boss", icon: "🔩", question: "Tu connais les machines des Collines ?", lines: [
          "Autrefois, les pièces de cette forge venaient de là-bas. Toutes les roues allaient ensemble, sans un coup de lime !",
          "Puis les plans se sont perdus, et chacun a bricolé dans son coin. Avec celui que tu as retrouvé, on va enfin retravailler ensemble."
        ] }
      ] },
    { id: "harbor", name: "Comptoir du Port", merchant: "Bernique la marchande", icon: "🐚", description: "Provisions de marin.", greeting: "Approche, matelot ! Rien de tel qu'une bonne soupe avant d'affronter les crabes.", portrait: "assets/visuel/game/pnj/merchant-harbor.webp", itemIds: ["soup", "potion", "yarn"],
      talk: {
        craft: "Ma soupe, c'est cinq coquillages par bol. Pour huit marins affamés, à toi de compter ! Mais surtout, pas touche à mes cuillères !",
        village: "Ici, tout le monde connaît la mer. Le soir, les marins se retrouvent à la taverne pour raconter leurs voyages.",
        tip: "Avant de descendre dans la crique, prends de quoi te soigner. Il n'y a pas de boutique dans les donjons !"
      },
      stories: [
        { id: "pearl", quest: "port-pearl", icon: "🦪", question: "Alors, cette soupe à la perle ?", lines: [
          "La perle ne se mange pas, voyons ! Elle reste au fond de la marmite, et la soupe brille comme la mer un soir de lune.",
          "Avant un grand départ, chaque marin avait son bol. S'il en manquait un seul, le bateau restait à quai !"
        ] },
        { id: "dark", quest: "port-captain", icon: "🌫️", question: "C'était comment, sans le phare ?", lines: [
          "On accrochait des lanternes aux barques, et on criait pour se retrouver dans le brouillard. Quelle pagaille !",
          "Maintenant, sa lumière porte jusqu'aux arbres, de l'autre côté de la baie. Je ne connais personne qui soit allé voir là-bas."
        ] }
      ] },
    // Provisoire : Cordage le voilier et son portrait.
    { id: "sailmaker", name: "La Voilerie du Port", merchant: "Cordage le voilier", icon: "⛵", description: "Crochets et coquilles pour les marins.", greeting: "Ohé ! Mes crochets tiennent les voiles par gros temps. Ils tiendront aussi face aux crabes !", portrait: "assets/visuel/game/pnj/merchant-sailmaker.webp", itemIds: ["hook", "shell"],
      talk: {
        craft: "Une voile, c'est des rangées de points bien droites. Neuf points par rangée, et le vent ne passe plus !",
        village: "Quand le vent se lève, toutes les voiles du port claquent en même temps. C'est la plus belle des musiques !",
        tip: "Un nouvel équipement se porte dès que tu l'achètes. L'ancien reste dans ton sac, au cas où."
      },
      stories: [
        { id: "logbooks", quest: "port-crab", icon: "📔", question: "Que racontent les vieux carnets de bord ?", lines: [
          "Des listes, surtout ! Tant de jours en mer, tant de biscuits par marin, tant de marins à bord.",
          "Les anciens calculaient tout avant de partir. Celui qui se trompait de table finissait par manger ses bottes !"
        ] },
        { id: "great-sail", quest: "port-captain", icon: "🚢", question: "Quelle est la plus grande voile du port ?", lines: [
          "Celle du Grand Thon ! C'est mon grand-père qui l'a cousue. Il fallait douze chatons pour la porter, et ils soufflaient fort.",
          "Il transportait des plans et des machines d'un village à l'autre. Un jour, il n'est pas rentré. Au ponton, on lui garde toujours sa place."
        ] }
      ] },
    // Provisoire : Coquillette, Boulon et leurs portraits.
    { id: "galley", name: "La Cambuse de l'Épave", merchant: "Coquillette la cuisinière", icon: "🫖", description: "Thé chaud et provisions du bord.", greeting: "Le vieux navire a encore une bonne cuisine ! Un thé des hublots pour te réchauffer ?", portrait: "assets/visuel/game/pnj/merchant-galley.webp", itemIds: ["tea", "soup", "potion"],
      talk: {
        craft: "Cuisiner dans un bateau penché, quelle aventure ! Je remplis les tasses à moitié, sinon le thé finit dans mes bottes.",
        village: "Ce navire transportait des machines entre les villages. Maintenant, il transporte surtout l'odeur de ma soupe !",
        tip: "Regarde bien tes points de vie avant d'ouvrir une porte. Une tasse de thé vaut mieux qu'un grand plouf !"
      },
      stories: [
        { id: "travellers", quest: "epave-crates", icon: "🧳", question: "Qui voyageait sur ce navire ?", lines: [
          "Des inventeurs, des forgerons, des jardiniers… Ils mangeaient à la même table et s'échangeaient leurs trucs de métier.",
          "J'ai trouvé leurs noms gravés sous un banc. Il y a aussi un petit dessin de pelote, sans aucun nom à côté. Mystère !"
        ] },
        { id: "octave", quest: "epave-octave", icon: "🐙", question: "Octave vient goûter ta soupe ?", lines: [
          "Un bras pour la tasse, un pour la cuillère, et six pour se tenir ! Depuis ta visite, il passe tous les soirs.",
          "Il protégeait le navire tout seul, dans le noir. Je crois qu'il lui manquait surtout quelqu'un à qui le raconter."
        ] }
      ] },
    { id: "diving-shop", name: "L'Atelier du Scaphandrier", merchant: "Boulon le scaphandrier", icon: "🤿", description: "Équipement des fonds marins.", greeting: "J'ai repêché tout ça au fond des cales. Un harpon, un casque, une boussole : de quoi explorer sans crainte !", portrait: "assets/visuel/game/pnj/merchant-diving-shop.webp", itemIds: ["harpoon", "diving-helmet", "compass"],
      talk: {
        craft: "Mon casque pèse plus lourd que moi ! Avant chaque plongée, je compte mes boulons : quatre rangées de six, jamais un de moins.",
        village: "Au fond des cales, on trouve de tout : des outils, des coffres et même une chaussette. Une seule, bien sûr.",
        tip: "Pour un objet qui coûte cher, essaie de négocier. Un calcul juste te fait gagner beaucoup de pièces !"
      },
      stories: [
        { id: "mechanism", quest: "epave-mechanism", icon: "🛠️", question: "Cette grande machine, elle servait à quoi ?", lines: [
          "À ouvrir les cales et à porter les caisses ! Une roue entraînait la suivante, et tout le navire se mettait à cliqueter.",
          "Il fallait autant de tête que de muscles. Une dent de travers, et c'était la salade de caisses !"
        ] },
        { id: "depths", quest: "epave-octave", icon: "🌊", question: "Qu'est-ce qu'il reste au fond des cales ?", lines: [
          "Des outils par dizaines ! Octave me laisse plonger, à condition de remettre chaque chose à sa place.",
          "J'ai remonté une règle en cuivre avec un petit symbole gravé : une pelote. Père Hublot dit que c'est la marque de la Grande Tricoteuse !"
        ] }
      ] },
    // Provisoire : Farinette et son portrait.
    { id: "bakery", name: "La Boulangerie des Moulins", merchant: "Farinette la boulangère", icon: "🥞", description: "Galettes chaudes et provisions de route.", greeting: "Mes galettes sont faites avec la farine du Grand Moulin. Elles donnent du courage pour toute la journée !", portrait: "assets/visuel/game/pnj/merchant-bakery.webp", itemIds: ["galette", "tea", "soup"],
      talk: {
        craft: "Une fournée, c'est sept galettes sur chaque plaque. Avec trois plaques, tout le monde a son goûter !",
        village: "Dans les Collines, on fabrique de la farine et des inventions. Parfois, je retrouve un ressort dans la pâte !",
        tip: "Une galette au bon moment peut sauver un combat. N'attends pas d'être à plat pour la manger !"
      },
      stories: [
        { id: "song", quest: "collines-wings", icon: "🌬️", question: "C'était comment, quand le moulin tournait ?", lines: [
          "Ma grand-mère disait qu'on l'entendait chanter jusque sous les couvertures. Un souffle de vent, et tous les ateliers se réveillaient !",
          "La nuit où il s'est arrêté, tout le monde s'est levé d'un coup. C'est drôle, non, d'être réveillé par le silence ?"
        ] },
        { id: "grumpy", quest: "collines-boss", icon: "🥞", question: "Et le Grand Grincheux, il va mieux ?", lines: [
          "Il m'achète une galette chaque matin. Il dit qu'elle est trop cuite, puis il en reprend une deuxième !",
          "Il a gardé ce moulin pendant des années, de peur qu'on l'abîme. Maintenant, il montre aux petits comment écouter les roues."
        ] }
      ] },
    { id: "mill-forge", name: "La Forge des Engrenages", merchant: "Mécano Miaou", icon: "⚙️", description: "Outils solides des inventeurs.", greeting: "Ce marteau a remonté toutes les roues des moulins ! Et mon tablier ne craint ni les coups ni la farine.", portrait: "assets/visuel/game/pnj/pnj-mecano-miaou.webp", itemIds: ["mill-hammer", "miller-apron"],
      talk: {
        craft: "Je répare, je démonte, je remonte… Tout est une question de rouages, et parfois d'un petit coup de patte !",
        village: "Les inventeurs venaient de tout le royaume travailler dans les Collines. Leurs vieilles machines ont encore plein de choses à nous apprendre !",
        tip: "Une arme, une protection, un porte-bonheur : c'est comme une machine, chaque pièce a son rôle !"
      },
      stories: [
        { id: "voles", quest: "collines-plans", icon: "🐭", question: "Les Mulots, ils sont vraiment doués ?", lines: [
          "Drôlement ! Personne ne leur a montré comment faire. Ils démontent, ils comptent, ils recommencent, jusqu'à ce que ça tourne.",
          "J'ai laissé une caisse de ressorts devant ma porte. Le lendemain, elle était vide… et ma porte ne grinçait plus !"
        ] },
        { id: "first-machines", quest: "collines-boss", icon: "❓", question: "Qui a inventé les premières machines ?", lines: [
          "Ça, c'est le grand mystère ! Certaines roues du moulin ont l'air plus vieilles que l'époque d'Ariane.",
          "Elle les a peut-être étudiées, comme nous. Mais alors, qui les a fabriquées ? J'y pense chaque soir en rangeant mes ressorts."
        ] }
      ] },
    { id: "herbalist", name: "L'Herboristerie des Racines", merchant: "Père Sureau le jardinier", icon: "🍯", description: "Miel, herbes et remèdes de la forêt.", greeting: "Les abeilles des vieilles racines font le meilleur miel du royaume. Une cuillère, et te voilà sur pattes !", portrait: "assets/visuel/game/pnj/pnj-pere-sureau.webp", itemIds: ["honey", "galette", "tea"],
      talk: {
        craft: "Je plante en rangées bien droites. Cinq rangées de huit graines, et la forêt me dit merci !",
        village: "Ici, les arbres sont plus vieux que toutes nos histoires. Marche doucement, ils aiment les visiteurs polis.",
        tip: "Avant un grand combat, prends le temps de te soigner. Même les plus grands chênes ont besoin d'eau !"
      },
      stories: [
        { id: "sleeping-seeds", quest: "foret-seeds", icon: "🌱", question: "Que vont devenir les graines ?", lines: [
          "Elles dorment sous la mousse. Une racine de pont met bien plus de temps à pousser qu'un chaton à grandir !",
          "Les anciens plantaient des ponts qu'ils ne traverseraient jamais. Ils les plantaient pour ceux d'après. Pour toi, peut-être."
        ] },
        { id: "forbidden", quest: "foret-boss", icon: "🌲", question: "Pourquoi la forêt est-elle interdite ?", lines: [
          "Je me le demande encore ! Les gens de dehors ne comprenaient pas nos chemins. Je crois qu'ils en ont eu peur.",
          "Sous les racines, de vieux ouvrages font encore du bruit, certains soirs. Même Sylve ne sait pas tout, alors moi, tu penses !"
        ] }
      ] },
    { id: "bark-workshop", name: "L'Établi de Filou", merchant: "Filou le renard", icon: "🦊", description: "Trouvailles de la forêt, un peu magiques.", greeting: "Psst ! Des griffes de ronce, une cape d'écorce et un trèfle porte-bonheur. Tout est trouvé dans la forêt, promis !", portrait: "assets/visuel/game/pnj/pnj-filou.webp", itemIds: ["bramble-claws", "bark-cape", "clover"],
      talk: {
        craft: "Je cherche, je trouve, je range. Enfin… je range surtout dans mes poches ! Neuf graines par poche, c'est ma limite.",
        village: "Certains chemins changent quand on ne les regarde pas. Moi, je suis mon flair : il se trompe rarement !",
        tip: "Psst ! Je baisse mes prix pour {celui|celle} qui calcule bien. Mais si tu te trompes, je les monte un petit peu !"
      },
      stories: [
        { id: "collection", quest: "foret-seeds", icon: "🌰", question: "Pourquoi collectionnes-tu les graines ?", lines: [
          "Quand j'étais renardeau, un hiver, il n'y avait plus rien à manger. Depuis, je garde toujours une graine pour demain.",
          "Père Sureau dit qu'une graine dans une poche ne pousse pas. Alors je lui en donne une sur deux. Chut, c'est un secret !"
        ] },
        { id: "golden-thread", quest: "foret-boss", icon: "✨", question: "Quelle est ta plus belle trouvaille ?", lines: [
          "Psst ! Un fil doré, pris dans l'écorce d'un très vieux chêne. J'ai tiré, tiré… impossible de le casser !",
          "Je ne l'ai pas vendu, promis. Je l'ai laissé là-bas. Certains trésors sont mieux à leur place, même pour un renard."
        ] }
      ] },
    { id: "peak-kitchen", name: "La Marmite des Cimes", merchant: "Flocon", icon: "🥣", description: "Soupes chaudes pour les grimpeurs.", greeting: "Là-haut, il fait froid ! Ma soupe des cimes réchauffe jusqu'au bout des moustaches.", portrait: "assets/visuel/game/pnj/pnj-flocon.webp", itemIds: ["peak-soup", "honey", "galette"],
      talk: {
        craft: "Dans ma marmite, je mets trois carottes par grimpeur. Quand ils sont dix, ça fait une montagne de carottes !",
        village: "Ici, les maisons s'accrochent à la montagne. Moi, je saute d'un étage à l'autre : c'est pratique d'avoir des sabots !",
        tip: "Il te manque des pièces ? Regarde les quêtes du jour à la taverne. De nouvelles arrivent chaque matin !"
      },
      stories: [
        { id: "messages", quest: "montagnes-bridge", icon: "🌉", question: "Et avant le nouveau pont ?", lines: [
          "Bêêê ! J'étais la seule à passer d'un quartier à l'autre. Je portais les messages accrochés à mes cornes !",
          "Le premier jour du pont, deux vieux amis se sont retrouvés au milieu. Ils ont tant parlé que leur soupe a gelé !"
        ] },
        { id: "promise", quest: "montagnes-boss", icon: "🐐", question: "Rocambole, c'est ton ami ?", lines: [
          "On fait des concours : qui saute le plus haut, et qui boude le plus longtemps. Il gagne toujours au deuxième jeu !",
          "Il avait promis de garder les plans. Personne ne lui avait dit qu'on peut tenir une promesse en ouvrant la porte. Bêêê !"
        ] }
      ] },
    { id: "builders-yard", name: "Le Chantier des Bâtisseurs", merchant: "Papi Rabot", icon: "⛏️", description: "Outils et armures taillés dans la pierre.", greeting: "Un bon pic et une armure de pierre : les bâtisseurs ne partaient jamais sans eux.", portrait: "assets/visuel/game/pnj/pnj-papi-rabot.webp", itemIds: ["builder-pick", "stone-armor"],
      talk: {
        craft: "Mesurer deux fois, couper une fois. Une bonne maison, ça commence par de bonnes mesures !",
        village: "Les anciens ont bâti ces ponts pierre par pierre. Quand je les traverse, je marche plus lentement, pour les admirer.",
        tip: "Pas de précipitation, {petit|petite}. Si tu hésites sur une table, révise-la en classe avant l'aventure."
      },
      stories: [
        { id: "first-carpenter", quest: "montagnes-plans", icon: "🪵", question: "Qui étaient les premiers bâtisseurs ?", lines: [
          "On parle surtout de Maîtresse Pattes-de-Bois. Avant elle, chacun montait sa cabane au hasard, et le vent choisissait laquelle resterait debout.",
          "Elle a appris aux chatons à refaire le même plan, poutre après poutre. Ses premiers dessins dormiraient encore sous notre village !"
        ] },
        { id: "crossed-out", quest: "montagnes-boss", icon: "📐", question: "Que disent les notes d'Ariane ?", lines: [
          "Regarde bien : ici, un calcul barré. Et juste en dessous, le même calcul, réussi cette fois.",
          "Ça m'a fait chaud au cœur, {petit|petite}. Même la Grande Tricoteuse devait parfois recommencer !"
        ] }
      ] },
    { id: "archive-remedies", name: "L'Infirmerie des Archives", merchant: "Docteur Ronron", icon: "🍵", description: "Infusions qui remettent sur pattes.", greeting: "Même les grands lecteurs ont besoin de forces ! Mon infusion des archives soigne les plus grosses égratignures.", portrait: "assets/visuel/game/pnj/pnj-docteur-ronron.webp", itemIds: ["infusion", "peak-soup", "honey"],
      talk: {
        craft: "Deux feuilles par tasse, quatre tasses par théière… Ou l'inverse ? Attends, j'avais noté ça où ?",
        village: "Ici, il y a tellement de livres que je me perds entre deux étagères. Heureusement, l'odeur de mes infusions me ramène !",
        tip: "Mes infusions soignent les bosses, pas les oublis ! Pour les tables, le meilleur remède, c'est d'y revenir souvent."
      },
      stories: [
        { id: "papyrus", quest: "bibliotheque-pages", icon: "⚗️", question: "C'était qui, Papyrus ?", lines: [
          "Le plus grand apothicaire d'autrefois ! Sa Potion de Ronronnement remettait debout les chatons les plus raplaplas.",
          "Son secret n'était pas une plante rare. Il multipliait chaque dose, sans jamais en oublier une. Moi, j'en oublie… mais maintenant, je note !"
        ] },
        { id: "royal-remedy", quest: "bibliotheque-boss", icon: "👑", question: "Le Roi des Souris est venu te voir ?", lines: [
          "Oui, pour un mal de tête ! Il avait voulu apprendre toutes ses tables dans la même journée.",
          "Je lui ai prescrit une infusion, une sieste et une seule table à la fois. Il a dit que c'était un remède de roi !"
        ] }
      ] },
    { id: "archive-treasures", name: "Le Cabinet d'Ariane", merchant: "Madame Page", icon: "🪶", description: "Les trésors gardés par Ariane.", greeting: "Ariane avait laissé ces objets pour {celui|celle} qui viendrait finir son Livre. Je crois que c'est toi.", portrait: "assets/visuel/game/pnj/pnj-madame-page.webp", itemIds: ["ariane-quill", "enchanted-binding", "ariane-star"],
      talk: {
        craft: "Je garde les livres et les objets anciens. Chaque livre contient un secret. Encore faut-il savoir le lire !",
        village: "Cette bibliothèque conserve les idées de toutes les générations. Quand on les partage, elles ne s'usent jamais.",
        tip: "Prends ton temps pour négocier. Une réponse juste vaut mieux qu'une réponse rapide."
      },
      stories: [
        { id: "craftspeople", quest: "bibliotheque-pages", icon: "🖋️", question: "Où Ariane a-t-elle appris tout ça ?", lines: [
          "Auprès des artisans ! Elle s'asseyait à côté d'eux, les regardait travailler, puis posait mille questions. Un peu comme toi.",
          "Pêcheurs, boulangers, tailleurs de pierre : tous ont nourri son Livre. Il porte son symbole, mais il a été écrit à plusieurs pattes."
        ] },
        { id: "sharing", quest: "bibliotheque-secret", icon: "🎁", question: "Pourquoi Ariane a-t-elle laissé ces objets ?", lines: [
          "Regarde la plume : elle est tout usée. Ariane ne gardait pas ses affaires pour les admirer, elle s'en servait !",
          "Dans sa lettre, elle dit que les Pelotes n'étaient pas des trésors. Je crois qu'elle pensait la même chose de tout ce qu'elle possédait."
        ] },
        { id: "blank-pages", quest: "bibliotheque-boss", icon: "📖", question: "Et maintenant que le Livre est complet ?", lines: [
          "J'ai ajouté des pages blanches à la fin. Un livre qui ne grandit plus, c'est un peu triste, non ?",
          "Un jour, on y écrira ce que tu as découvert pendant ton voyage. Garde bien tes souvenirs, {petit lecteur|petite lectrice} !"
        ] }
      ] }
  ];

  // Each village has its tavern, its shops, its dungeon and its mini-game places (places, see GameRules.villagePlace).
  // Places of the Épave, the Forêt, the Montagnes and the Bibliothèque: names, texts and portraits are provisional.
  // unlock: { table: n } once that table is won, or { dungeon: id } once that dungeon is completed; hint and label explain it.
  const villages = [
    {
      id: "chatons", name: "Village des Chatons", shortName: "Village", icon: "🏠", travelIcon: "🏡", dungeonId: "arbre",
      music: { square: "village", tavern: "taverne-chatons", dungeon: "donjon" },
      shopIds: ["fishmonger", "yarnshop", "clawsmith"], classroom: true,
      places: [{ kind: "workshop", levelIds: ["coussin", "pelote", "poisson", "tasse", "chapeau", "clochette", "fromage", "blason", "carte", "roi"] }, {
        kind: "silo", levelIds: ["gamelle", "gouter", "brulees", "duo", "farceuses", "grand-bol", "fournee", "banquet", "sans-fond"]
      }],
      marketText: "Poissons, pelotes et équipement.", welcome: "Bonjour !",
      tavern: {
        name: "La Taverne des Pelotes", keeper: "Tavernier Moustache", icon: "🍵",
        greeting: "Les voyageurs y racontent leurs aventures et affichent des quêtes.",
        portrait: "assets/visuel/game/pnj/pnj-tavernier.webp"
      }
    },
    {
      id: "port", name: "Port des Moustaches", shortName: "Port", icon: "⚓", travelIcon: "⛵", dungeonId: "crique",
      music: { square: "port", tavern: "taverne-port", dungeon: "donjon-port" },
      shopIds: ["harbor", "sailmaker"], classroom: false,
      places: [{ kind: "quay", levelIds: ["barque", "canot", "goelette", "chalutier", "marchand", "voilier"] }], unlock: { table: 5, hint: "Réussis l'épreuve de la table de 5 pour embarquer.", label: "Table de 5" },
      marketText: "Soupe chaude, crochets et coquilles.", welcome: "Ça sent la mer !",
      tavern: {
        name: "La Taverne du Phare", keeper: "Capitaine Barbe-Grise", icon: "⚓",
        greeting: "Ici, les marins racontent leurs voyages et cherchent de l'aide.",
        portrait: "assets/visuel/game/pnj/pnj-capitaine.webp"
      }
    },
    {
      id: "grand-thon", name: "Épave du Grand Thon", shortName: "Épave", icon: "🚢", travelIcon: "⛵", dungeonId: "grand-thon",
      music: { square: "grand-thon", tavern: "taverne-grand-thon", dungeon: "donjon-grand-thon" },
      shopIds: ["galley", "diving-shop"], classroom: false,
      places: [{
        kind: "workshop", unlockQuest: "epave-crates", levelIds: ["hublot", "cale"], name: "L'Atelier des Hublots", mapLabel: "L'Atelier",
        keeper: "Père Hublot", portrait: "assets/visuel/game/pnj/pnj-pere-hublot.webp",
        cardText: "Mosaïques des tables de 6 et de 7 avec Père Hublot.",
        greeting: "Les souris ont barbouillé les vieux hublots du navire. Envoie tes souris alliées les nettoyer, pixel par pixel !"
      }],
      unlock: { dungeon: "crique", hint: "Rallume le phare du port pour partir à la recherche du Grand Thon.", label: "Phare rallumé" },
      marketText: "Thé chaud et équipement des fonds marins.", welcome: "Ça sent le vieux bois mouillé !",
      tavern: {
        name: "La Cabane du Hublot", keeper: "Père Hublot", icon: "🚢",
        greeting: "Un vieux mousse y garde les histoires du navire et regarde la mer par son hublot.",
        portrait: "assets/visuel/game/pnj/pnj-pere-hublot.webp"
      }
    },
    {
      id: "collines", name: "Collines des Moulins", shortName: "Collines", icon: "🌾", travelIcon: "🛤️", travelText: "La route des Collines t'attend.", dungeonId: "collines-moulin",
      music: { square: "collines", tavern: "taverne-collines", dungeon: "donjon-collines" },
      shopIds: ["bakery", "mill-forge"], classroom: false,
      places: [{ kind: "post", levelIds: ["moulin", "boulangerie", "lavoir", "verger", "ferme", "pont", "colline", "grand-moulin"] }, {
        kind: "silo", levelIds: ["farine", "four", "trio", "grenier", "ailes", "cheminee", "quatuor", "grand-silo", "silo-sans-fond"], name: "Le Grenier du Moulin", mapLabel: "Le Grenier",
        keeper: "Gustave le meunier", portrait: "assets/visuel/game/pnj/pnj-gustave.webp",
        cardText: "La Pluie de Croquettes, plus rapide, avec Gustave.",
        greeting: "Le moulin tourne trop vite et les croquettes dégringolent de partout ! Range-les en lignes bien pleines avant que mon grenier déborde."
      }],
      unlock: { dungeon: "grand-thon", hint: "Rapporte les documents du Grand Thon pour trouver la route des Collines.", label: "Plans du Grand Thon" },
      marketText: "Galettes du meunier et outils des inventeurs.", welcome: "Les ailes des moulins grincent au vent !",
      tavern: {
        name: "La Taverne du Moulin", keeper: "Gustave le meunier", icon: "🌾",
        greeting: "Le meunier y sert du pain chaud et raconte l'histoire des moulins.",
        portrait: "assets/visuel/game/pnj/pnj-gustave.webp"
      }
    },
    // Arc 5 : ouverte par le Moulin des Collines (arc 4).
    {
      id: "foret", name: "Forêt Interdite", shortName: "Forêt", icon: "🌲", travelIcon: "🌳", travelText: "Le sentier de la forêt est ouvert.", dungeonId: "foret-sanctuaire",
      music: { square: "foret", tavern: "taverne-foret", dungeon: "donjon-foret" },
      shopIds: ["herbalist", "bark-workshop"], classroom: false,
      places: [{
        kind: "post", unlockQuest: "foret-seeds", levelIds: ["sentier-fougeres", "pont-racines"], name: "Le Relais des Sentiers", mapLabel: "Le Relais",
        keeper: "Filou le renard", portrait: "assets/visuel/game/pnj/pnj-filou.webp",
        cardText: "Tournées des tables de 8 et de 9 sur les sentiers de la forêt.",
        greeting: "Les habitants de la forêt ont faim, et moi je connais tous les raccourcis ! Attrape le bon colis, je m'occupe du chemin."
      }],
      unlock: { dungeon: "collines-moulin", hint: "Explore le Moulin des Collines pour trouver le chemin de la Forêt Interdite.", label: "Moulin des Collines" },
      marketText: "Miel des racines et trouvailles de Filou.", welcome: "Ça sent la mousse et les feuilles !",
      tavern: {
        name: "Le Refuge des Racines", keeper: "Sylve la gardienne", icon: "🌿",
        greeting: "Sous un vieux chêne, Sylve veille sur les anciens chemins de la forêt.",
        portrait: "assets/visuel/game/pnj/pnj-sylve.webp"
      }
    },
    {
      id: "montagnes", name: "Montagnes des Bâtisseurs", shortName: "Montagnes", icon: "⛰️", travelIcon: "🏔️", travelText: "Le chemin des montagnes est ouvert.", dungeonId: "montagnes-ouvrages",
      music: { square: "montagnes", tavern: "taverne-montagnes", dungeon: "donjon-montagnes" },
      shopIds: ["peak-kitchen", "builders-yard"], classroom: false,
      places: [{
        kind: "quay", unlockQuest: "montagnes-plans", levelIds: ["monte-charge", "grand-chantier"], name: "Le Monte-charge des bâtisseurs", mapLabel: "Le Monte-charge",
        keeper: "Les Marmottes bâtisseuses", portrait: "assets/visuel/game/pnj/pnj-marmottes.webp",
        cardText: "Chargements des tables de 9 et de 10 avec les marmottes.",
        greeting: "Hisse ! Les pelotes montent au chantier par paquets bien rangés. Range-les par couleur dans la nacelle, on s'occupe de la corde !"
      }],
      unlock: { dungeon: "foret-sanctuaire", hint: "Rapporte la vieille carte du Sanctuaire des Racines pour trouver le chemin des montagnes.", label: "Carte des montagnes" },
      marketText: "Soupe des cimes et outils des bâtisseurs.", welcome: "Que de marches ! Le village grimpe jusqu'aux nuages.",
      tavern: {
        name: "Le Refuge des Cimes", keeper: "Maître Rocaille", icon: "🪨",
        greeting: "Un vieux tailleur de pierre y sert la soupe chaude et raconte l'histoire des grands ouvrages.",
        portrait: "assets/visuel/game/pnj/pnj-maitre-rocaille.webp"
      }
    },
    // Arc 7.
    {
      id: "bibliotheque", name: "La Grande Bibliothèque", shortName: "Bibliothèque", icon: "📚", travelIcon: "📖", travelText: "La route de la Grande Bibliothèque est ouverte.", dungeonId: "bibliotheque-archives",
      music: { square: "bibliotheque", tavern: "taverne-bibliotheque", dungeon: "donjon-bibliotheque" },
      shopIds: ["archive-remedies", "archive-treasures"], classroom: false,
      places: [{
        kind: "workshop", unlockQuest: "bibliotheque-pages", levelIds: ["vitrail-batisseurs", "vitrail-ariane"], name: "L'Atelier des Vitraux", mapLabel: "Les Vitraux",
        keeper: "Dame Sépia", portrait: "assets/visuel/game/pnj/pnj-dame-sepia.webp",
        cardText: "Vitraux de révision des tables avec Dame Sépia.",
        greeting: "Les vitraux de la Grande Bibliothèque racontent l'histoire d'Ariane. Les souris les ont couverts de taches : rends-leur leurs couleurs !"
      }, {
        kind: "salon", unlockQuest: "bibliotheque-book", levelIds: ["traversee", "taquin", "menteur", "intrus", "ronde", "famille", "boites", "girouette", "mystere", "miroir", "banc", "ombre", "poisson", "rayonnages", "grenier", "semaine", "vitrail", "creuse", "matou", "fils", "lampes", "poids", "gateau", "facteur", "grenouilles", "differences", "mois", "jouets", "tentes", "etageres", "tour", "pont", "trait", "lumiere", "carres", "tampon", "panier", "course", "chapeaux", "nuit", "pelle", "cruches", "chats-souris", "etiquettes", "lourde", "cire", "grimoire", "demi-tour", "coussins", "gardiens", "retard", "reflet", "tarte", "escalier"]
      }, {
        kind: "house", unlockQuest: "bibliotheque-book"
      }],
      unlock: { dungeon: "montagnes-ouvrages", hint: "Termine les grands ouvrages des Montagnes des Bâtisseurs pour rejoindre la Grande Bibliothèque.", label: "Montagnes franchies" },
      marketText: "Infusions et trésors d'Ariane.", welcome: "Chut ! Ici, même les pages chuchotent.",
      tavern: {
        name: "La Salle des Archives", keeper: "Dame Sépia", icon: "🕯️",
        greeting: "La gardienne des archives veille sur les livres de toutes les générations et sur leurs secrets.",
        portrait: "assets/visuel/game/pnj/pnj-dame-sepia.webp"
      }
    }
  ];

  const classroom = {
    name: "Salle de classe",
    teacher: "Professeure Miaouline",
    portrait: "assets/visuel/game/pnj/pnj-professeure.webp"
  };

  // Classroom lessons, one per table: the idea of the table, tricks to remember it, and its hardest results.
  // remember: [left, right, hint] with left × right = the result to know by heart.
  // picture: [bundles, size] pictures the idea as yarn bundles; by default, the table in bundles of 2.
  // story: the table in a little situation; joke: Miaouline's joke; trap: the classic mistake to avoid.
  const lessons = {
    1: {
      picture: [1, 5],
      idea: "Multiplier par 1, c'est prendre le nombre une seule fois : il ne change pas.",
      story: "Griffou a 1 sac de 6 croquettes. 1 × 6 = 6 : un seul sac, toujours 6 croquettes !",
      joke: "Pourquoi la table de 1 est-elle toujours de bonne humeur ? Parce que rien ne la change !",
      trap: "Ne confonds pas 1 × 6 et 1 + 6. Fois 1, le nombre ne bouge pas : 6. Plus 1, il avance d'une case : 7.",
      tricks: [
        { icon: "🪨", title: "Le nombre ne bouge pas", text: "1 × 8 = 8, 1 × 5 = 5 : le résultat est toujours l'autre nombre." },
        { icon: "🔄", title: "Dans les deux sens", text: "7 × 1 = 7 aussi : une fois 7, ou 7 fois 1, c'est pareil." }
      ],
      remember: [[1, 1, "Le plus petit calcul de toutes les tables."], [1, 10, "Une fois dix, c'est dix."]]
    },
    2: {
      picture: [2, 7],
      idea: "Multiplier par 2, c'est doubler : prendre le nombre deux fois.",
      story: "Chaque chaton a 2 oreilles. 7 chatons, c'est 7 + 7 = 14 oreilles qui écoutent la leçon.",
      joke: "Ma potion préférée ? La potion double : un sort et hop, tout est fois 2 !",
      trap: "Doubler, ce n'est pas ajouter 2 : 2 × 8 = 16, pas 10.",
      tricks: [
        { icon: "👯", title: "Le double", text: "2 × 7, c'est 7 + 7 = 14." },
        { icon: "🧦", title: "Toujours pair", text: "Les résultats finissent par 0, 2, 4, 6 ou 8." },
        { icon: "🐾", title: "Compter de 2 en 2", text: "2, 4, 6, 8, 10, 12, 14, 16, 18, 20." }
      ],
      remember: [[2, 6, "6 + 6"], [2, 7, "7 + 7"], [2, 8, "8 + 8"], [2, 9, "9 + 9"]]
    },
    3: {
      picture: [3, 4],
      idea: "Multiplier par 3, c'est prendre le nombre trois fois : 3 × 4 = 4 + 4 + 4.",
      story: "Trois chatons ont chacun 4 pelotes. Combien de pelotes en tout ? 4 + 4 + 4 = 12.",
      joke: "Un chat, deux chats, trois chats… mon chapeau compte de 3 en 3 en ronronnant !",
      trap: "3 × 8 et 3 + 8, ce n'est pas pareil : 24 et 11. Le signe × veut dire « paquets de ».",
      tricks: [
        { icon: "➕", title: "Le double, plus une fois", text: "3 × 6 : le double de 6 fait 12, plus 6 encore : 18." },
        { icon: "🧮", title: "La somme des chiffres", text: "Additionne les chiffres d'un résultat : 18 donne 1 + 8 = 9, 24 donne 2 + 4 = 6. Tu tombes toujours sur 3, 6 ou 9." },
        { icon: "🐾", title: "Compter de 3 en 3", text: "3, 6, 9, 12, 15, 18, 21, 24, 27, 30." }
      ],
      remember: [[3, 7, "Le double de 7 fait 14, plus 7 : 21."], [3, 8, "16 + 8 = 24."], [3, 9, "Juste avant 3 × 10 = 30 : 30 − 3 = 27."]]
    },
    4: {
      picture: [4, 3],
      idea: "Multiplier par 4, c'est doubler, puis doubler encore.",
      story: "Un chaton a 4 pattes. 6 chatons, c'est 6 × 4 = 24 pattes qui courent dans la classe !",
      joke: "Pourquoi le chat aime la table de 4 ? Parce qu'il retombe toujours sur ses 4 pattes !",
      trap: "Ne t'arrête pas au premier double : 4 × 7, c'est 14 puis encore le double, 28.",
      tricks: [
        { icon: "👯", title: "Le double du double", text: "4 × 7 : 7, puis 14, puis 28." },
        { icon: "✌️", title: "Deux fois la table de 2", text: "4 × 6 = 2 × 6 + 2 × 6 = 12 + 12 = 24." },
        { icon: "🧦", title: "Toujours pair", text: "Tous les résultats de la table de 4 sont pairs." }
      ],
      remember: [[4, 6, "6, puis 12, puis 24."], [4, 7, "7, puis 14, puis 28."], [4, 8, "8, puis 16, puis 32."], [4, 9, "9, puis 18, puis 36."]]
    },
    5: {
      idea: "Multiplier par 5, c'est la moitié de dix fois.",
      story: "Une patte a 5 griffes. 7 pattes, c'est 7 × 5 = 35 griffes bien taillées.",
      joke: "Tic-tac, la table de 5 sonne toutes les 5 minutes, comme mon réveil à croquettes !",
      trap: "5 × 7 finit par 5, et 5 × 8 finit par 0 : regarde si le nombre est pair ou impair.",
      tricks: [
        { icon: "🖐️", title: "0 ou 5", text: "Les résultats finissent toujours par 0 ou par 5." },
        { icon: "✂️", title: "La moitié de dix fois", text: "5 × 8 : 10 × 8 = 80, et la moitié de 80 fait 40." },
        { icon: "🕒", title: "L'horloge", text: "Sur une horloge, chaque chiffre vaut 5 minutes : la grande aiguille sur le 7, c'est 35 minutes. Donc 5 × 7 = 35." }
      ],
      remember: [[5, 6, "La moitié de 60."], [5, 7, "La grande aiguille sur le 7 : 35 minutes."], [5, 9, "La moitié de 90."]]
    },
    6: {
      idea: "Multiplier par 6, c'est 5 fois, plus encore une fois.",
      story: "Une boîte contient 6 sardines. 7 boîtes, c'est 6 × 7 = 42 sardines : de quoi régaler tout le village !",
      joke: "La table de 6, c'est la table de 5 avec une croquette en plus. Miam !",
      trap: "Ne mélange pas 6 × 7 = 42 et 6 × 8 = 48 : 48 se termine par 8, comme dans 6 × 8.",
      tricks: [
        { icon: "➕", title: "Cinq fois, plus une", text: "6 × 7 = 5 × 7 + 7 = 35 + 7 = 42." },
        { icon: "🧦", title: "Avec un nombre pair", text: "6 × 4 = 24, 6 × 6 = 36, 6 × 8 = 48 : le résultat finit par le même chiffre, et devant on met sa moitié." },
        { icon: "👯", title: "Le double de la table de 3", text: "6 × 7, c'est deux fois 3 × 7 : 21 + 21 = 42." }
      ],
      remember: [[6, 7, "35 + 7"], [6, 8, "La moitié de 8, c'est 4, puis 8 : 48."], [6, 9, "60 − 6"]]
    },
    7: {
      idea: "La table de 7 a l'air difficile, mais tu en connais déjà une grande partie grâce aux tables d'avant !",
      story: "Une semaine a 7 jours. 8 semaines de vacances, c'est 7 × 8 = 56 jours de sieste !",
      joke: "La table de 7 fait peur ? Pas à moi : j'ai 7 vies… euh, non, 9 vies !",
      trap: "Attention à 7 × 8 = 56 et 6 × 9 = 54 : ils se ressemblent. Pense à « 5, 6, 7, 8 ».",
      tricks: [
        { icon: "➕", title: "Cinq fois, plus deux fois", text: "7 × 6 = 5 × 6 + 2 × 6 = 30 + 12 = 42." },
        { icon: "🔢", title: "5, 6, 7, 8", text: "56 = 7 × 8 : les chiffres 5, 6, 7, 8 se suivent." },
        { icon: "🔄", title: "Échanger les nombres", text: "7 × 4 = 4 × 7 = 28 : tu l'as appris dans la table de 4." }
      ],
      remember: [[7, 7, "Le carré de 7 : 49, juste avant 50."], [7, 8, "5, 6, 7, 8 : 56."], [7, 9, "70 − 7"]]
    },
    8: {
      idea: "Multiplier par 8, c'est doubler trois fois.",
      story: "Une pieuvre a 8 bras. 6 pieuvres, c'est 6 × 8 = 48 bras pour attraper les poissons !",
      joke: "Mon ami le poulpe connaît la table de 8 sur le bout des tentacules.",
      trap: "8 × 7 = 56, pas 54. Et 8 × 8 = 64 : les deux 8 font 64, comme les cases d'un échiquier.",
      tricks: [
        { icon: "👯", title: "Trois doubles", text: "8 × 6 : 6, puis 12, puis 24, puis 48." },
        { icon: "👯", title: "Le double de la table de 4", text: "8 × 7, c'est deux fois 4 × 7 : 28 + 28 = 56." },
        { icon: "🧦", title: "Toujours pair", text: "Tous les résultats de la table de 8 sont pairs." }
      ],
      remember: [[8, 7, "5, 6, 7, 8 : 56."], [8, 8, "Comme les 64 cases d'un échiquier."], [8, 9, "80 − 8"]]
    },
    9: {
      idea: "Multiplier par 9, c'est dix fois, moins une fois.",
      story: "Un chat a 9 vies. 7 chats, c'est 70 vies moins 7 : 63 vies de ronronnements.",
      joke: "Avec 9 vies, j'ai eu le temps d'apprendre la table de 9 par cœur !",
      trap: "Dix fois, moins UNE fois le nombre : 9 × 7 = 70 − 7, pas 70 − 9.",
      tricks: [
        { icon: "➖", title: "Dix fois, moins une", text: "9 × 7 = 70 − 7 = 63." },
        { icon: "🖐️", title: "Les doigts", text: "Ouvre tes 10 doigts et plie le 7e : il reste 6 doigts à gauche et 3 à droite. 9 × 7 = 63." },
        { icon: "🧮", title: "La somme fait 9", text: "Les chiffres du résultat font toujours 9 : 6 + 3 = 9. Et le premier chiffre est juste en dessous : 9 × 7 commence par 6." }
      ],
      remember: [[9, 7, "70 − 7"], [9, 8, "80 − 8"], [9, 9, "90 − 9"]]
    },
    10: {
      idea: "Multiplier par 10, c'est ajouter un zéro à droite.",
      story: "10 chatons ont chacun 4 croquettes : 4 dizaines, c'est 40 croquettes.",
      joke: "La table de 10 est si facile que même mon chapeau la récite en dormant.",
      trap: "On ajoute un zéro à droite, pas à gauche : 10 × 7 = 70, pas 07.",
      tricks: [
        { icon: "0️⃣", title: "Le zéro", text: "10 × 7 = 70, 10 × 3 = 30." },
        { icon: "📦", title: "Les dizaines", text: "10 × 4, ce sont 4 dizaines : 40." }
      ],
      remember: [[10, 10, "Dix dizaines font une centaine : 100."]]
    }
  };

  // La Grande Dépixelisation: the mosaics themselves are in src/minijeux/mosaique/rules.js.
  const workshop = {
    name: "L'Atelier des Mosaïques",
    keeper: "Milo le tricoteur",
    portrait: "assets/visuel/game/pnj/merchant-yarnshop.webp",
    greeting: "Les souris du Roi se cachent dans mes anciens motifs. Mes souris alliées vont les déloger, pixel par pixel !"
  };

  // La Cargaison de Pelotes, on the port quay: the boats themselves are in src/minijeux/cargaison/rules.js.
  const quay = {
    name: "Le Quai de chargement",
    keeper: "Matelot Bigorneau",
    portrait: "assets/visuel/game/pnj/pnj-bigorneau.webp",
    greeting: "Ohé, moussaillon ! Les bateaux attendent leurs pelotes. Range-les par couleur dans la cale : quand assez de pelotes se touchent, je les emballe !"
  };

  // La Livraison de croquettes, in the Collines: the rounds themselves are in src/minijeux/livraison/rules.js.
  const post = {
    name: "Le Relais des Coursiers",
    keeper: "Pistache la coursière",
    portrait: "assets/visuel/game/pnj/pnj-pistache.webp",
    greeting: "Tout le monde a faim dans les Collines ! Lis la commande, trouve le colis avec le bon résultat et attrape-le au vol."
  };

  // La Pluie de Croquettes, in the Village and the Collines: the levels themselves are in src/minijeux/croquettes/rules.js.
  const silo = {
    name: "La Réserve de Croquettes",
    mapLabel: "La Réserve",
    keeper: "Mamie Mitaine",
    portrait: "assets/visuel/game/pnj/pnj-mamie-mitaine.webp",
    cardText: "Range les croquettes qui tombent avec Mamie Mitaine.",
    greeting: "Oh là là, le sac de croquettes a craqué ! Aide-moi à les ranger dans la gamelle : dès qu'une ligne est pleine, les chatons la dévorent."
  };

  // Le Salon des Énigmes, in the Grande Bibliothèque: the riddles themselves are in src/minijeux/enigmes/rules.js.
  const salon = {
    name: "Le Salon des Énigmes",
    mapLabel: "Le Salon",
    keeper: "Madame Page",
    portrait: "assets/visuel/game/pnj/pnj-madame-page.webp",
    cardText: "Énigmes de logique avec Madame Page, sans calcul.",
    greeting: "Installe-toi près du feu ! Ici, on ne compte pas : on observe, on réfléchit et on se trompe un peu. C'est comme ça qu'on trouve."
  };

  // La Maison du Chaton, beside the salon: rooms, furniture and guests are in src/minijeux/maison/rules.js.
  const house = {
    name: "La Maison du Chaton",
    mapLabel: "La Maison",
    keeper: "Papi Rabot",
    portrait: "assets/visuel/game/pnj/pnj-papi-rabot.webp",
    cardText: "Meuble ta maison avec tes pelotes d'or et reçois des invités.",
    greeting: "Cette petite maison est à toi ! Je fournis les meubles contre des pelotes d'or. À toi de trouver la bonne place pour chacun."
  };

  // Story quests form one chain per village; story and side quests are revealed by a tavern conversation.
  // Daily quests: three are drawn each day from this list. villageId limits a quest to an unlocked village.
  const quests = [
    { id: "find-yarn", type: "story", chapter: 1, name: "La pelote porte-bonheur", description: "Trouve la pelote cachée dans le Couloir des Pelotes.", icon: "🧶", trigger: "find-yarn", target: 1, reward: 20 },
    { id: "first-hideouts", type: "story", chapter: 2, name: "Les premières cachettes", description: "Réussis l'épreuve de la table de 2, au Trésor Royal ou en classe.", icon: "🐭", trigger: "pass-table-2", target: 1, reward: 25 },
    { id: "garden-croquettes", type: "story", chapter: 3, name: "Les croquettes du jardin", description: "Chasse la Pie chapardeuse du Jardin des Croquettes.", icon: "🐦", trigger: "defeat-magpie", target: 1, reward: 25 },
    { id: "master-table", type: "story", chapter: 4, name: "{Petit champion|Petite championne} des tables", description: "Réussis l'épreuve de la table de 3 pour compléter le vieux tableau.", icon: "✖️", trigger: "pass-table-3", target: 1, reward: 30, badge: "champion" },
    { id: "forgotten-gears", type: "story", chapter: 5, name: "Les rouages oubliés", description: "Réussis l'épreuve de la table de 4 pour remettre en marche l'ancien mécanisme.", icon: "⚙️", trigger: "pass-table-4", target: 1, reward: 40, badge: "mechanic" },
    { id: "mouse-king", type: "story", chapter: 6, name: "{Sauveur|Sauveuse} du village", description: "Bats le Roi des Souris dans le donjon.", icon: "👑", trigger: "defeat-boss", target: 1, reward: 50, badge: "savior" },
    { id: "tree-guardian", type: "story", chapter: 7, name: "{Gardien|Gardienne} de l'Arbre à Chat", description: "Termine l'Arbre à Chat trois fois pour repousser les souris.", icon: "🌳", trigger: "complete-arbre", target: 3, reward: 60, badge: "guardian" },
    { id: "port-pearl", type: "story", villageId: "port", chapter: 1, name: "Une perle pour Bernique", description: "Trouve la perle nacrée de la Grotte aux Perles, dans la crique.", icon: "🦪", trigger: "find-pearl", target: 1, reward: 25 },
    { id: "port-crab", type: "story", villageId: "port", chapter: 2, name: "Le crabe de la cabine", description: "Chasse le Crabe pinceur de la Cabine du Mousse.", icon: "🦀", trigger: "defeat-crab", target: 1, reward: 30 },
    { id: "port-seagull", type: "story", villageId: "port", chapter: 3, name: "La mouette rieuse", description: "Chasse la Mouette rieuse du Nid de Mouettes.", icon: "🕊️", trigger: "defeat-seagull", target: 1, reward: 30 },
    { id: "port-captain", type: "story", villageId: "port", chapter: 4, name: "Le phare rallumé", description: "Bats le Capitaine Pince-d'Or et rapporte la Pelote Étoilée du phare.", icon: "🗼", trigger: "defeat-captain", target: 1, reward: 70 },
    // Arc 3 : l'Épave du Grand Thon (docs/lore/b_scenario.md, chapitres 11 à 13).
    { id: "epave-crates", type: "story", villageId: "grand-thon", chapter: 1, name: "Les caisses du Grand Thon", description: "Réussis l'épreuve de la table de 6 à l'Atelier du Mousse, dans l'épave.", icon: "📦", trigger: "pass-table-6", target: 1, reward: 30 },
    { id: "epave-mechanism", type: "story", villageId: "grand-thon", chapter: 2, name: "Le mécanisme noyé", description: "Réussis l'épreuve de la table de 7 à l'Atelier du Mousse et retrouve le plan de la machine.", icon: "⚙️", trigger: "pass-table-7", target: 1, reward: 40 },
    { id: "epave-octave", type: "story", villageId: "grand-thon", chapter: 3, name: "Le Capitaine des profondeurs", description: "Rencontre Octave le Gardien dans son repaire et montre-lui que tu ne veux pas détruire le navire.", icon: "🐙", trigger: "defeat-octopus", target: 1, reward: 80 },
    { id: "side-hat", type: "side", name: "Le chapeau du tavernier", description: "Retrouve le chapeau du Tavernier Moustache sur le Sentier Moussu.", icon: "🎩", trigger: "find-hat", target: 1, reward: 30 },
    // Errands: the villager asks each multiplication in turn; a wrong answer is simply asked again.
    { id: "side-baskets", type: "side", name: "Les paniers de poissons", description: "Aide Mina à remplir ses paniers pour le marché.", icon: "🧺", trigger: "errand-side-baskets", target: 1, reward: 20,
      errand: {
        speaker: "Mina la poissonnière",
        questions: [
          { text: "Je mets 2 poissons dans chaque panier. Combien de poissons pour 4 paniers ?", left: 2, right: 4 },
          { text: "Et pour 7 paniers de 2 poissons ?", left: 2, right: 7 },
          { text: "Dernier effort : 9 paniers de 2 poissons !", left: 2, right: 9 }
        ],
        success: "Mes paniers sont prêts pour le marché ! Tu comptes plus vite que mes clients !"
      } },
    { id: "side-board", type: "side", name: "Le tableau effacé", description: "Complète les dernières cases du vieux tableau de Miaouline.", icon: "🧮", trigger: "errand-side-board", target: 1, reward: 20,
      errand: {
        speaker: "Professeure Miaouline",
        questions: [
          { text: "Première case effacée : 3 groupes de 7.", left: 3, right: 7 },
          { text: "Deuxième case : 2 groupes de 8.", left: 2, right: 8 },
          { text: "Dernière case, la plus coriace : 3 groupes de 9.", left: 3, right: 9 }
        ],
        success: "Fantastique ! Le tableau est de nouveau complet. Tu viens de faire un grand pas !"
      } },
    { id: "side-bread", type: "side", name: "Les fournées de Biscotte", description: "Aide Biscotte à préparer ses fournées pour la fête du village.", icon: "🥖", trigger: "errand-side-bread", target: 1, reward: 25,
      errand: {
        speaker: "Biscotte la boulangère",
        questions: [
          { text: "Il me faut 3 petits pains pour chaque table, et il y a 8 tables. Combien de petits pains ?", left: 3, right: 8 },
          { text: "Je cuis 2 plaques de 6 croissants. Combien de croissants ?", left: 2, right: 6 },
          { text: "Et 5 paniers de 3 croquettes au poisson ?", left: 3, right: 5 }
        ],
        success: "Tout est prêt pour la fête ! Pour douze petits pains, il faut savoir compter… et toi, tu sais !"
      } },
    { id: "side-potion", type: "side", name: "La potion de trop", description: "Aide Docteur Ronron à préparer sa Potion de Ronronnement.", icon: "🧪", trigger: "errand-side-potion", target: 1, reward: 30,
      errand: {
        speaker: "Docteur Ronron",
        questions: [
          { text: "La recette indique 3 doses pour une fiole. Pour 4 fioles, combien de doses ?", left: 3, right: 4 },
          { text: "2 pincées d'herbe à chat par fiole. Pour 5 fioles ?", left: 2, right: 5 },
          { text: "Et 4 gouttes de miel par fiole, pour 6 fioles ?", left: 4, right: 6 }
        ],
        success: "Merveilleux ! Grâce à toi, je n'aurai plus besoin de compter chaque petite dose une par une !"
      } },
    { id: "side-yarn", type: "side", name: "Des pelotes pour Milo", description: "Trouve la pelote du Couloir des Pelotes lors de trois explorations.", icon: "🧶", trigger: "find-yarn", target: 3, reward: 40 },
    { id: "side-bottle", type: "side", villageId: "port", name: "La bouteille à la mer", description: "Fouille le Coffre des Marins, sur la falaise de la crique.", icon: "🍾", trigger: "find-bottle", target: 1, reward: 35 },
    { id: "daily-mouse", type: "daily", name: "Chasse aux souris", description: "Bats une souris voleuse dans le donjon.", icon: "🐭", trigger: "defeat-mouse", target: 1, reward: 15 },
    { id: "daily-magpie", type: "daily", name: "La pie du jardin", description: "Chasse la Pie chapardeuse.", icon: "🐦", trigger: "defeat-magpie", target: 1, reward: 15 },
    { id: "daily-quiz", type: "daily", name: "Calcul du jour", description: "Réussis le défi de la Salle des Griffoirs.", icon: "🪵", trigger: "quiz-correct", target: 1, reward: 15 },
    { id: "daily-yarn", type: "daily", name: "Pelote du jour", description: "Trouve la pelote du Couloir des Pelotes.", icon: "🧶", trigger: "find-yarn", target: 1, reward: 15 },
    { id: "daily-bargain", type: "daily", name: "Bonne affaire", description: "Négocie un objet en réussissant le calcul du marchand.", icon: "🛍️", trigger: "bargain-success", target: 1, reward: 15 },
    { id: "daily-lesson", type: "daily", name: "Leçon du jour", description: "Réussis une épreuve de table, même en révision.", icon: "🏫", trigger: "table-success", target: 1, reward: 15 },
    { id: "daily-dungeon", type: "daily", name: "Exploration du jour", description: "Termine un donjon aujourd'hui.", icon: "🏆", trigger: "complete-dungeon", target: 1, reward: 20 },
    { id: "daily-fights", type: "daily", name: "Petit chasseur", description: "Gagne trois combats dans les donjons.", icon: "⚔️", trigger: "defeat-any", target: 3, reward: 20 },
    { id: "daily-perfect", type: "daily", name: "Sans faute", description: "Réussis une épreuve de table avec 5 bonnes réponses sur 5.", icon: "⭐", trigger: "table-perfect", target: 1, reward: 20 },
    { id: "daily-mosaic", type: "daily", name: "Mosaïque du jour", description: "Termine une mosaïque à l'Atelier des Mosaïques.", icon: "🐭", trigger: "mosaic-complete", target: 1, reward: 15 },
    { id: "daily-croquettes", type: "daily", name: "Croquettes du jour", description: "Réussis un niveau de la Pluie de Croquettes, à la Réserve de Croquettes.", icon: "🥣", trigger: "croquettes-complete", target: 1, reward: 15 },
    { id: "daily-crab", type: "daily", villageId: "port", name: "Pinces en vue", description: "Bats un crabe pinceur dans la crique.", icon: "🦀", trigger: "defeat-crab", target: 1, reward: 15 },
    { id: "daily-cargo", type: "daily", villageId: "port", name: "Cargaison du jour", description: "Remplis la cale d'un bateau au Quai de chargement du port.", icon: "⛵", trigger: "cargo-complete", target: 1, reward: 15 },
    { id: "daily-pearl", type: "daily", villageId: "port", name: "Perle du jour", description: "Trouve la perle de la Grotte aux Perles.", icon: "🦪", trigger: "find-pearl", target: 1, reward: 15 },
    // Arc 4 : textes et récompenses provisoires, à relire.
    { id: "collines-wings", type: "story", villageId: "collines", chapter: 1, name: "Les ailes du moulin", description: "Rapporte à Gustave la grande roue dentée de la Remise des Ailes, dans le moulin.", icon: "🛞", trigger: "find-mill-gear", target: 1, reward: 35 },
    { id: "collines-mulots", type: "story", villageId: "collines", chapter: 2, name: "Les souris bricoleuses", description: "Chasse le Mulot Tournevis de l'Atelier des Mulots.", icon: "🐁", trigger: "defeat-vole", target: 1, reward: 40 },
    { id: "collines-plans", type: "story", villageId: "collines", chapter: 3, name: "Les pièces disparues", description: "Réussis l'épreuve de la table de 8 au Bureau des Plans pour comprendre les plans des Mulots.", icon: "📐", trigger: "pass-table-8", target: 1, reward: 45 },
    { id: "collines-boss", type: "story", villageId: "collines", chapter: 4, name: "Le Moulin des Engrenages", description: "Montre au Grand Grincheux que tu veux réparer son moulin, pas l'abîmer.", icon: "😾", trigger: "defeat-grumbler", target: 1, reward: 90, badge: "collines-inventor" },
    { id: "collines-flour", type: "side", villageId: "collines", name: "Les sacs de farine", description: "Aide Gustave à compter la farine de ses sacs.", icon: "🌾", trigger: "errand-collines-flour", target: 1, reward: 30,
      errand: {
        speaker: "Gustave le meunier",
        questions: [
          { text: "Je remplis 4 sacs de 7 kilos de farine. Combien de kilos en tout ?", left: 7, right: 4 },
          { text: "Et pour 6 sacs de 7 kilos ?", left: 7, right: 6 },
          { text: "Le grand chariot emporte 9 sacs de 7 kilos. Combien de kilos ?", left: 7, right: 9 }
        ],
        success: "Merci ! Mes sacs sont prêts. Il y aura du bon pain dans toutes les Collines !"
      } },
    { id: "collines-cog", type: "side", villageId: "collines", name: "Le rouage perdu", description: "Récupère le rouage doré de Mécano Miaou dans la Cachette de Rouille-Poil.", icon: "⚙️", trigger: "find-lost-cog", target: 1, reward: 35 },
    { id: "collines-rabot", type: "side", name: "Le plan mystérieux", description: "Aide Papi Rabot à refaire les calculs de son vieux plan.", icon: "📏", trigger: "errand-collines-rabot", target: 1, reward: 35,
      errand: {
        speaker: "Papi Rabot",
        questions: [
          { text: "Chaque marche de l'escalier demande 7 clous. Pour 3 marches, combien de clous ?", left: 7, right: 3 },
          { text: "Ma barrière a 8 planches de 5 pattes de long. Quelle longueur en tout ?", left: 8, right: 5 },
          { text: "Le toit du vieux moulin a 8 rangées de 7 tuiles. Combien de tuiles ?", left: 8, right: 7 }
        ],
        success: "Parfait ! Avec des calculs pareils, tu pourrais construire un pont. Les anciens bâtisseurs seraient fiers de toi !"
      } },
    { id: "collines-daily-vole", type: "daily", villageId: "collines", name: "Tournevis en vue", description: "Bats un Mulot Tournevis dans le Moulin des Engrenages.", icon: "🐁", trigger: "defeat-vole", target: 1, reward: 15 },
    { id: "collines-daily-delivery", type: "daily", villageId: "collines", name: "Livraison du jour", description: "Termine une tournée au Relais des Coursiers des Collines.", icon: "📦", trigger: "delivery-complete", target: 1, reward: 15 },
    { id: "collines-daily-gear", type: "daily", villageId: "collines", name: "Roue du jour", description: "Trouve la roue dentée de la Remise des Ailes.", icon: "🛞", trigger: "find-mill-gear", target: 1, reward: 15 },
    // Arc 5 : la Forêt Interdite. Textes et récompenses provisoires, à relire.
    { id: "foret-path", type: "story", villageId: "foret", chapter: 1, name: "Le chemin des racines", description: "Réussis l'épreuve de la table de 8 au Cercle des Pierres Moussues, dans la forêt.", icon: "🌿", trigger: "pass-table-8", target: 1, reward: 35 },
    { id: "foret-seeds", type: "story", villageId: "foret", chapter: 2, name: "Les graines oubliées", description: "Retrouve les graines anciennes du Jardin Oublié.", icon: "🌱", trigger: "find-foret-seeds", target: 1, reward: 40 },
    { id: "foret-bridge", type: "story", villageId: "foret", chapter: 3, name: "Le pont des anciens", description: "Réussis l'épreuve de la table de 9 au Cercle des Pierres Moussues pour comprendre le plan du pont.", icon: "🌉", trigger: "pass-table-9", target: 1, reward: 45 },
    { id: "foret-boss", type: "story", villageId: "foret", chapter: 4, name: "Le Sanctuaire des Racines", description: "Rencontre le Gardien Mousseux au sanctuaire et montre-lui que tu viens pour apprendre.", icon: "🌳", trigger: "defeat-moss-guardian", target: 1, reward: 90, badge: "foret-friend" },
    { id: "foret-shears", type: "side", villageId: "foret", name: "Le sécateur du jardinier", description: "Retrouve le sécateur de Père Sureau dans la Clairière du Jardinier.", icon: "✂️", trigger: "find-foret-shears", target: 1, reward: 35 },
    { id: "foret-fox-seeds", type: "side", villageId: "foret", name: "La collection de Filou", description: "Aide Filou le renard à compter sa collection de graines.", icon: "🦊", trigger: "errand-foret-fox-seeds", target: 1, reward: 30,
      errand: {
        speaker: "Filou le renard",
        questions: [
          { text: "Je range mes glands par boîtes de 8. J'ai 6 boîtes. Combien de glands ?", left: 8, right: 6 },
          { text: "Mes noisettes sont en 7 sachets de 9. Combien de noisettes ?", left: 9, right: 7 },
          { text: "Et mes graines de tournesol : 8 rangées de 8 !", left: 8, right: 8 },
          { text: "Dernière étagère : 9 pots de 9 graines de pomme. Combien en tout ?", left: 9, right: 9 }
        ],
        success: "Ma collection est bien comptée ! Je vais pouvoir en semer une partie au printemps."
      } },
    { id: "foret-daily-squirrel", type: "daily", villageId: "foret", name: "Écureuil en vue", description: "Bats l'écureuil chapardeur du Terrier des Écureuils.", icon: "🐿️", trigger: "defeat-squirrel", target: 1, reward: 15 },
    // Arc 6 : textes et récompenses provisoires, à relire.
    { id: "montagnes-plans", type: "story", villageId: "montagnes", chapter: 1, name: "Les plans du vieux pont", description: "Retrouve les plans du pont dans la Cabane du Vieux Pont, dans les Grands Ouvrages.", icon: "📜", trigger: "find-montagnes-plans", target: 1, reward: 35 },
    { id: "montagnes-bridge", type: "story", villageId: "montagnes", chapter: 2, name: "Le passage des hauteurs", description: "Réussis l'épreuve de la table de 9 à l'Atelier des Bâtisseurs pour reconstruire le pont.", icon: "🌉", trigger: "pass-table-9", target: 1, reward: 45 },
    { id: "montagnes-quarry", type: "story", villageId: "montagnes", chapter: 3, name: "La carrière oubliée", description: "Réussis l'épreuve de la table de 10 à la Carrière Oubliée, de l'autre côté du pont.", icon: "🪨", trigger: "pass-table-10", target: 1, reward: 50 },
    { id: "montagnes-boss", type: "story", villageId: "montagnes", chapter: 4, name: "La Forteresse des Sommets", description: "Rencontre Rocambole le Gardien dans la forteresse et montre-lui que tu veux apprendre, pas voler.", icon: "🏰", trigger: "defeat-ibex", target: 1, reward: 90, badge: "montagnes-builder" },
    { id: "montagnes-bell", type: "side", villageId: "montagnes", name: "La clochette de Flocon", description: "Retrouve la clochette de Flocon sur le Pont Suspendu.", icon: "🔔", trigger: "find-montagnes-bell", target: 1, reward: 35 },
    { id: "montagnes-snack", type: "side", villageId: "montagnes", name: "Le goûter des marmottes", description: "Aide les Marmottes bâtisseuses à partager leur goûter.", icon: "🫐", trigger: "errand-montagnes-snack", target: 1, reward: 30,
      errand: {
        speaker: "Les Marmottes bâtisseuses",
        questions: [
          { text: "Nous sommes 9 marmottes, et chacune veut 3 noisettes. Combien de noisettes ?", left: 9, right: 3 },
          { text: "Et 5 paniers de 9 myrtilles, ça fait combien de myrtilles ?", left: 9, right: 5 },
          { text: "Pour finir : 8 tartines pour chacune des 9 marmottes !", left: 9, right: 8 }
        ],
        success: "Tout le monde a sa part ! Tu partages aussi bien qu'une marmotte bâtisseuse."
      } },
    { id: "montagnes-stones", type: "side", villageId: "montagnes", name: "Les pierres du mur", description: "Aide Maître Rocaille à compter les pierres du nouveau mur.", icon: "🧱", trigger: "errand-montagnes-stones", target: 1, reward: 35,
      errand: {
        speaker: "Maître Rocaille",
        questions: [
          { text: "Je pose 9 pierres par rangée. Combien de pierres pour 4 rangées ?", left: 9, right: 4 },
          { text: "Et pour 7 rangées de 10 pierres ?", left: 10, right: 7 },
          { text: "Dernier mur : 6 rangées de 9 pierres !", left: 9, right: 6 }
        ],
        success: "Le mur est solide comme une montagne ! Les anciens bâtisseurs seraient fiers de toi."
      } },
    { id: "montagnes-daily-ram", type: "daily", villageId: "montagnes", name: "Béliers têtus", description: "Bats un bélier têtu dans les Grands Ouvrages.", icon: "🐏", trigger: "defeat-ram", target: 1, reward: 15 },
    { id: "montagnes-daily-plans", type: "daily", villageId: "montagnes", name: "Plans du jour", description: "Fouille la Cabane du Vieux Pont, dans les Grands Ouvrages.", icon: "📜", trigger: "find-montagnes-plans", target: 1, reward: 15 },
    // Arc 7 : textes et récompenses provisoires, à relire.
    { id: "bibliotheque-pages", type: "story", villageId: "bibliotheque", chapter: 1, name: "Les pages dispersées", description: "Retrouve trois pages du Livre des Multiplications dans les salles des métiers de la bibliothèque.", icon: "📄", trigger: "bibliotheque-find-page", target: 3, reward: 50 },
    { id: "bibliotheque-book", type: "story", villageId: "bibliotheque", chapter: 2, name: "Le livre incomplet", description: "Chasse le Ver gourmand qui grignote les cartes de la Salle des Navigateurs.", icon: "🐛", trigger: "defeat-bookworm", target: 1, reward: 60 },
    { id: "bibliotheque-secret", type: "story", villageId: "bibliotheque", chapter: 3, name: "Le secret d'Ariane", description: "Entre dans la Salle Secrète d'Ariane et trouve la lettre qu'elle a laissée.", icon: "🕯️", trigger: "bibliotheque-find-letter", target: 1, reward: 70 },
    { id: "bibliotheque-boss", type: "story", villageId: "bibliotheque", chapter: 4, name: "Le dernier fil", description: "Rejoins le Roi des Souris dans la Salle de Lecture et montre-lui que le savoir se partage.", icon: "👑", trigger: "defeat-mouse-king-final", target: 1, reward: 150, badge: "bibliotheque-heritage" },
    { id: "bibliotheque-review", type: "side", villageId: "bibliotheque", name: "La grande révision", description: "Aide Madame Page à ranger les livres de la bibliothèque.", icon: "📚", trigger: "errand-bibliotheque-review", target: 1, reward: 40,
      errand: {
        speaker: "Madame Page",
        questions: [
          { text: "Cette étagère a 6 rangées de 7 livres. Combien de livres ?", left: 6, right: 7 },
          { text: "Je range 8 piles de 8 cahiers. Combien de cahiers ?", left: 8, right: 8 },
          { text: "Il y a 9 tiroirs de 6 cartes. Combien de cartes ?", left: 9, right: 6 },
          { text: "Dernier rayon : 7 boîtes de 9 parchemins !", left: 7, right: 9 }
        ],
        success: "Tout est rangé ! Avec toi, même la plus grande bibliothèque devient facile à ranger."
      } },
    { id: "bibliotheque-papyrus", type: "side", villageId: "bibliotheque", name: "Les recettes de Papyrus", description: "Trouve le livre de recettes de Papyrus dans la Salle des Alchimistes.", icon: "⚗️", trigger: "bibliotheque-find-recipes", target: 1, reward: 45 },
    { id: "bibliotheque-daily-worm", type: "daily", villageId: "bibliotheque", name: "Pages protégées", description: "Chasse le Ver gourmand de la Salle des Navigateurs.", icon: "🐛", trigger: "defeat-bookworm", target: 1, reward: 20 },
    // Une quête du jour par village nouveau vers son mini-jeu (textes provisoires). Le mini-jeu compte où qu'il soit joué.
    { id: "epave-daily-mosaic", type: "daily", villageId: "grand-thon", name: "Hublots tout propres", description: "Termine une mosaïque, par exemple à l'Atelier des Hublots de l'Épave.", icon: "🪟", trigger: "mosaic-complete", target: 1, reward: 15 },
    { id: "foret-daily-delivery", type: "daily", villageId: "foret", name: "Colis de la forêt", description: "Termine une tournée, par exemple au Relais des Sentiers de la forêt.", icon: "🌿", trigger: "delivery-complete", target: 1, reward: 15 },
    { id: "montagnes-daily-cargo", type: "daily", villageId: "montagnes", name: "Pelotes au sommet", description: "Termine un chargement, par exemple au Monte-charge des bâtisseurs.", icon: "🛗", trigger: "cargo-complete", target: 1, reward: 15 },
    { id: "bibliotheque-daily-mosaic", type: "daily", villageId: "bibliotheque", name: "Vitrail du jour", description: "Termine une mosaïque, par exemple à l'Atelier des Vitraux.", icon: "🌟", trigger: "mosaic-complete", target: 1, reward: 20 }
  ];

  // Unlock: "start", or { quest: id } once a story quest is claimed, or { dungeons | level | badges | table: n }.
  // A conversation with questId reveals that quest on the tavern board. villageId: the tavern where it is heard.
  const conversations = [
    {
      id: "welcome", title: "{Un nouveau héros|Une nouvelle héroïne}", icon: "🐾", unlock: "start", questId: "find-yarn",
      lines: [
        { speaker: "Tavernier Moustache", text: "Oh ! Un nouveau museau au village ! Bienvenue, {petit chaton|petite chatonne} ! Moi, c'est Moustache." },
        { speaker: "Mamie Mitaine", text: "Autrefois, notre village brillait de mille feux pendant la Fête des étoiles. Mais le Roi des Souris a volé les Pelotes Étoilées et les a cachées dans l'Arbre à Chat." },
        { speaker: "Tavernier Moustache", text: "Il paraît qu'une petite pelote est tombée dans le Couloir des Pelotes, à l'entrée de l'arbre. Ce n'est pas une Pelote Étoilée, mais elle pourrait nous être utile." },
        { speaker: "Tavernier Moustache", text: "Tu pourrais aller la chercher ? Et fais attention aux souris : elles sont petites, mais elles ont beaucoup de mauvaises idées !" }
      ]
    },
    {
      id: "first-hideouts", title: "Les premières cachettes", icon: "🐭", unlock: { quest: "find-yarn" }, questId: "first-hideouts",
      lines: [
        { speaker: "Tavernier Moustache", text: "Par mes moustaches ! Tu as retrouvé la pelote ! L'Arbre à Chat n'est pas un endroit ordinaire : les souris y ont des cachettes partout." },
        { speaker: "Professeure Miaouline", text: "Tu sais pourquoi les souris ont peur des chatons qui calculent ? Parce qu'un calcul juste fait briller les pelotes !" },
        { speaker: "Professeure Miaouline", text: "Au Trésor Royal, au fond de l'arbre, on gagne les tables une par une. Commence par la table de 2 : c'est une addition qui a pris un raccourci !" }
      ]
    },
    {
      id: "garden", title: "Les croquettes disparues", icon: "🐦", unlock: { quest: "first-hideouts" }, questId: "garden-croquettes",
      lines: [
        { speaker: "Mina la poissonnière", text: "Au secours ! Mes croquettes ont disparu ! J'en avais préparé tout un panier pour mes petits clients." },
        { speaker: "Mina la poissonnière", text: "J'ai vu une Pie filer vers le jardin, derrière l'Arbre à Chat. Je suis sûre qu'elle a encore frappé !" },
        { speaker: "Tavernier Moustache", text: "La Pie chapardeuse ! Elle adore tout ce qui brille… et tout ce qui se mange." },
        { speaker: "Mina la poissonnière", text: "Si tu la croises, dis-lui que mes poissons ne sont pas un buffet gratuit ! Et rapporte-moi mes croquettes." }
      ]
    },
    {
      id: "teacher-secret", title: "Le secret de la Professeure", icon: "✖️", unlock: { quest: "garden-croquettes" }, questId: "master-table",
      lines: [
        { speaker: "Professeure Miaouline", text: "Oh là là ! Quel désordre ! Quelqu'un a effacé une partie de mon vieux tableau." },
        { speaker: "Professeure Miaouline", text: "Ce tableau contient des exemples de multiplications très utiles. Pour le compléter, il faut connaître la table de 3." },
        { speaker: "Professeure Miaouline", text: "Pas de panique ! Nous allons faire travailler nos petites cellules grises !" }
      ]
    },
    {
      id: "forgotten-gears", title: "Les mécanismes oubliés", icon: "⚙️", unlock: { quest: "master-table" }, questId: "forgotten-gears",
      lines: [
        { speaker: "Brindille la forgeronne", text: "Par les moustaches ! Dans une salle profonde de l'arbre, il y a une ancienne machine. Elle devait faire monter une plateforme." },
        { speaker: "Brindille la forgeronne", text: "Il manque des pièces et les rouages sont mal alignés. Pour les remettre en place, il faut la table de 4." },
        { speaker: "Brindille la forgeronne", text: "Une machine, c'est comme une bonne recette : si les quantités ne sont pas bonnes, ça ne fonctionne pas !" }
      ]
    },
    {
      id: "mouse-king", title: "La couronne du Roi des Souris", icon: "👑", unlock: { quest: "forgotten-gears" }, questId: "mouse-king",
      lines: [
        { speaker: "Brindille la forgeronne", text: "Les rouages tournent ! La plateforme mène tout en haut de l'arbre, jusqu'au trône du Roi des Souris." },
        { speaker: "Tavernier Moustache", text: "Sa couronne est tissée avec les fils d'une Pelote Étoilée. Prends des potions et un bon équipement avant d'y aller." },
        { speaker: "Brindille la forgeronne", text: "Un petit conseil : s'il voit que tu calcules juste, il n'osera même pas riposter." }
      ]
    },
    {
      id: "every-night", title: "Les souris reviennent toujours", icon: "🌙", unlock: { quest: "mouse-king" }, questId: "tree-guardian",
      lines: [
        { speaker: "Tavernier Moustache", text: "Eh bien, eh bien… Le Roi s'est enfui, mais les souris ont repris leurs petites habitudes ! Elles reviennent sans cesse remettre leurs cachettes en place." },
        { speaker: "Tavernier Moustache", text: "Chaque nouvelle exploration est une occasion de devenir encore plus {fort|forte} ! Termine l'arbre trois fois, et les souris comprendront qui commande ici." }
      ]
    },
    {
      id: "royal-pages", title: "Les pages du Trésor Royal", icon: "📜", unlock: { quest: "mouse-king" },
      lines: [
        { speaker: "Professeure Miaouline", text: "Ces pages du Trésor Royal sont très anciennes ! Elles faisaient sûrement partie du Livre des Multiplications d'Ariane." },
        { speaker: "Professeure Miaouline", text: "Chaque page retrouvée nous fait découvrir un nouveau savoir. Continue comme ça, {petit héros|petite héroïne} !" }
      ]
    },
    {
      id: "small-library", title: "La petite bibliothèque", icon: "📚", unlock: { quest: "port-captain" },
      lines: [
        { speaker: "Madame Page", text: "Bonjour ! Je suis Madame Page, et j'ouvre une petite bibliothèque au village. Approche, {petit lecteur|petite lectrice} !" },
        { speaker: "Madame Page", text: "Les pages que tu as rapportées du Trésor Royal et de la crique portent le symbole de la Grande Tricoteuse. Elles viennent du Livre des Multiplications !" },
        { speaker: "Madame Page", text: "Il manque encore beaucoup de pages. Certaines ont été emportées par les souris, d'autres sont dispersées dans les anciennes régions." },
        { speaker: "Madame Page", text: "Tu sais, les multiplications ne servaient pas seulement à compter. Elles permettaient aux anciens de construire, d'inventer et de transmettre leurs idées. Chaque livre contient un secret. Encore faut-il savoir le lire !" }
      ]
    },
    {
      id: "lost-hat", title: "Le chapeau perdu", icon: "🎩", unlock: { dungeons: 1 }, questId: "side-hat",
      lines: [
        { speaker: "Tavernier Moustache", text: "Avant d'ouvrir cette taverne, moi aussi j'étais explorateur. Une souris m'a chapardé mon plus beau chapeau dans l'Arbre à Chat. Depuis, je porte ce vieux bonnet !" },
        { speaker: "Tavernier Moustache", text: "Je crois qu'elle l'a caché sur le Sentier Moussu, derrière les réserves. Si tu le retrouves, je saurai te remercier." }
      ]
    },
    {
      id: "shining-yarn", title: "Pourquoi les pelotes brillent", icon: "✨", unlock: { level: 2 }, questId: "side-yarn",
      lines: [
        { speaker: "Milo le tricoteur", text: "Tu as déjà vu une Pelote Étoilée briller ? On raconte qu'elles sont faites avec des fils d'étoiles." },
        { speaker: "Milo le tricoteur", text: "Autrefois, leur énergie éclairait les endroits sombres et faisait tourner des mécanismes. Mais il fallait savoir s'en servir." },
        { speaker: "Milo le tricoteur", text: "Une Pelote ne construit pas un pont toute seule ! Il faut aussi réfléchir, mesurer et bien compter." },
        { speaker: "Milo le tricoteur", text: "Dis, tu pourrais me rapporter des pelotes du Couloir des Pelotes ? Avec trois, je tricote une écharpe pour toute la taverne." }
      ]
    },
    {
      id: "market-rumor", title: "La rumeur du marché", icon: "🏅", unlock: { badges: 1 },
      lines: [
        { speaker: "Mamie Mitaine", text: "Tu sais ce que j'ai entendu au marché ? {Un petit héros|Une petite héroïne} aurait fait reculer les souris dans l'Arbre à Chat." },
        { speaker: "Mamie Mitaine", text: "Certains disent même {qu'il|qu'elle} connaît les multiplications ! Hihi… Le Roi des Souris risque de ne pas apprécier. Il n'aime pas beaucoup les chatons qui réfléchissent." }
      ]
    },
    {
      id: "far-lands", title: "Au-delà de l'Arbre à Chat", icon: "🗺️", unlock: { quest: "tree-guardian" },
      lines: [
        { speaker: "Mamie Mitaine", text: "Tu sais, l'Arbre à Chat n'est pas le seul endroit où les Pelotes ont été emportées. On parle d'une vieille forêt, très loin d'ici." },
        { speaker: "Mamie Mitaine", text: "Des voyageurs y ont vu des lumières étranges entre les arbres, et d'anciennes constructions cachées sous les racines." },
        { speaker: "Mamie Mitaine", text: "Peut-être que des Pelotes s'y trouvent encore… Mais elle porte bien son nom : la Forêt Interdite. Sois {prudent|prudente} si tu y vas un jour." }
      ]
    },
    {
      id: "sea-call", title: "L'appel de la mer", icon: "⛵", unlock: { table: 5 },
      lines: [
        { speaker: "Matelot Bigorneau", text: "La table de 5 ? Bravo ! Au port, on compte les cargaisons par paquets de 5. Et là-bas, le phare s'est éteint : les marins ont besoin d'aide." },
        { speaker: "Tavernier Moustache", text: "Le port, hein ? Fais attention aux crabes. Le bateau t'attend : regarde la carte du village." }
      ]
    },
    {
      id: "fish-baskets", title: "Les paniers de poissons", icon: "🧺", unlock: { quest: "garden-croquettes" }, questId: "side-baskets",
      lines: [
        { speaker: "Mina la poissonnière", text: "Mes croquettes sont toutes là ! Merci ! J'ai encore besoin d'un petit coup de patte." },
        { speaker: "Mina la poissonnière", text: "Je dois préparer plusieurs paniers pour le marché, mais je me mélange dans les quantités. Tu pourrais m'aider à compter les poissons ?" }
      ]
    },
    {
      id: "erased-board", title: "Le tableau effacé", icon: "🧮", unlock: { quest: "master-table" }, questId: "side-board",
      lines: [
        { speaker: "Professeure Miaouline", text: "Mon vieux tableau est presque terminé ! Mais il reste quelques cases à compléter." },
        { speaker: "Professeure Miaouline", text: "Je suis certaine que tu peux m'aider. Allez, à toi de jouer !" }
      ]
    },
    {
      id: "bakery", title: "Les fournées de Biscotte", icon: "🥖", unlock: { table: 3 }, questId: "side-bread",
      lines: [
        { speaker: "Biscotte la boulangère", text: "Bonjour ! Moi, c'est Biscotte, la boulangère. Je prépare les petits pains et les croquettes au poisson de tout le village." },
        { speaker: "Biscotte la boulangère", text: "Le village organise une grande fête ! Il me faut trois petits pains pour chaque table, et il y a huit tables. Ouille, ça fait beaucoup de pâte !" },
        { speaker: "Biscotte la boulangère", text: "Tu viens m'aider à compter ?" }
      ]
    },
    {
      id: "extra-potion", title: "La potion de trop", icon: "🧪", unlock: { table: 4 }, questId: "side-potion",
      lines: [
        { speaker: "Docteur Ronron", text: "Bonjour, bonjour ! Docteur Ronron, apothicaire du village. J'ai retrouvé une vieille recette… enfin, je crois." },
        { speaker: "Docteur Ronron", text: "Deux doses de ceci, trois doses de cela… Attends, j'avais noté ça où ? Il me faudrait quelqu'un qui sait multiplier !" }
      ]
    },
    {
      id: "forge-secrets", title: "Les secrets de la forge", icon: "🔥", unlock: { quest: "mouse-king" },
      lines: [
        { speaker: "Brindille la forgeronne", text: "Cette Pelote me rappelle quelque chose. Mon grand-père racontait que les forges anciennes utilisaient son énergie pour garder une chaleur régulière." },
        { speaker: "Brindille la forgeronne", text: "Mais même avec cette énergie, il fallait connaître les bonnes proportions. Trop de chaleur, et le métal devient difficile à travailler." },
        { speaker: "Brindille la forgeronne", text: "Pas assez, et il ne prend pas la bonne forme. Il faut toujours réfléchir avant de frapper !" }
      ]
    },
    {
      id: "mosaic-mice", title: "Les souris des mosaïques", icon: "🐭", unlock: { table: 2 },
      lines: [
        { speaker: "Milo le tricoteur", text: "Les anciens motifs de mon atelier sont envahis ! Les souris du Roi ont appris une vieille magie : elles se cachent dans les mosaïques colorées." },
        { speaker: "Milo le tricoteur", text: "Mais toutes les souris ne sont pas du côté du Roi ! J'ai des souris alliées. Chacune efface les pixels de sa couleur, une croquette par pixel." },
        { speaker: "Milo le tricoteur", text: "Viens à l'Atelier des Mosaïques. Une souris « 2 × 8 » mange 16 croquettes : calcule bien qui envoyer ! Sous chaque mosaïque se cache un portrait, et il y a de l'or à gagner." }
      ]
    },
    {
      id: "port-welcome", villageId: "port", title: "Le phare éteint", icon: "🗼", unlock: "start", questId: "port-pearl",
      lines: [
        { speaker: "Capitaine Barbe-Grise", text: "Bienvenue au Port des Moustaches, moussaillon ! Tu as vu le phare ? Éteint depuis que le Roi des Souris a volé les Pelotes. Et dans le désordre, le Capitaine Pince-d'Or a récupéré celle du phare !" },
        { speaker: "Bernique la marchande", text: "Ce crabe géant se cache dans une grotte de la crique, derrière le port. Moi, il me faudrait une perle rare pour ma soupe spéciale des marins." },
        { speaker: "Capitaine Barbe-Grise", text: "Commence par rapporter une perle à Bernique. Les marins ont besoin de courage. Je l'affiche au tableau." }
      ]
    },
    {
      id: "port-crab", villageId: "port", title: "La cabine du mousse", icon: "🦀", unlock: { quest: "port-pearl" }, questId: "port-crab",
      lines: [
        { speaker: "Matelot Bigorneau", text: "Un crabe pinceur s'est installé dans une vieille cabine de bateau, échouée dans la crique. C'était ma cabine, quand j'étais mousse ! Il a pris tous les objets des marins." },
        { speaker: "Capitaine Barbe-Grise", text: "Les crabes ont peur des chatons qui calculent juste. Va lui montrer de quoi tu es capable." }
      ]
    },
    {
      id: "port-seagull", villageId: "port", title: "La voleuse de cuillères", icon: "🕊️", unlock: { quest: "port-crab" }, questId: "port-seagull",
      lines: [
        { speaker: "Bernique la marchande", text: "Une mouette rieuse vole tout ce qui brille, même les cuillères de ma soupe !" },
        { speaker: "Capitaine Barbe-Grise", text: "Son nid est sur la falaise de la crique. Attention, elle pique fort." }
      ]
    },
    {
      id: "port-captain", villageId: "port", title: "Le Capitaine Pince-d'Or", icon: "🦞", unlock: { quest: "port-seagull" }, questId: "port-captain",
      lines: [
        { speaker: "Capitaine Barbe-Grise", text: "Il est temps, moussaillon. Le Capitaine Pince-d'Or garde la Pelote Étoilée dans sa grotte, au bout de la crique. Il s'en sert pour faire briller son trésor !" },
        { speaker: "Matelot Bigorneau", text: "Sa carapace est dure, mais un calcul exact la fait trembler. Prends de la soupe et une bonne coquille !" }
      ]
    },
    {
      id: "port-bottle", villageId: "port", title: "Le message du mousse", icon: "🍾", unlock: { quest: "port-crab" }, questId: "side-bottle",
      lines: [
        { speaker: "Matelot Bigorneau", text: "Quand j'étais mousse, j'ai caché une bouteille dans le vieux coffre des marins, avec un message pour ma maman." },
        { speaker: "Matelot Bigorneau", text: "Le coffre est sur la falaise, après le nid de la mouette. Si tu la retrouves, je te donnerai mes économies." }
      ]
    },
    {
      id: "port-lighthouse", villageId: "port", title: "La lumière du phare", icon: "✨", unlock: { quest: "port-captain" },
      lines: [
        { speaker: "Capitaine Barbe-Grise", text: "Regarde le phare ! Il brille comme jamais. Les bateaux retrouvent leurs repères et peuvent enfin rentrer la nuit." },
        { speaker: "Matelot Bigorneau", text: "Sa lumière porte si loin… Là-bas, de l'autre côté de la baie, on voit la lisière de la Forêt Interdite !" },
        { speaker: "Capitaine Barbe-Grise", text: "Et dans la grotte de Pince-d'Or, on a trouvé de vieilles pages couvertes de calculs. Encore un morceau du Livre des Multiplications !" }
      ]
    },
    {
      id: "port-lost-ship", villageId: "port", title: "Le navire disparu", icon: "🚢", unlock: { quest: "port-captain" },
      lines: [
        { speaker: "Matelot Bigorneau", text: "Maintenant que le phare brille, je peux te raconter une vieille histoire. Un grand navire aurait disparu près des récifs, il y a très longtemps." },
        { speaker: "Capitaine Barbe-Grise", text: "Un grand navire ? Ce ne serait pas… le Grand Thon ! Il transportait des pièces mécaniques et des plans d'inventions, d'un village à l'autre." },
        { speaker: "Capitaine Barbe-Grise", text: "Si son épave est encore là-bas, elle cache peut-être une partie du savoir des anciens. Un jour, il faudra aller voir, moussaillon." }
      ]
    },
    // Arc 3 : l'Épave du Grand Thon (docs/lore/b_scenario.md, chapitres 11 à 13).
    {
      id: "epave-welcome", villageId: "grand-thon", title: "Le navire oublié", icon: "📦", unlock: "start", questId: "epave-crates",
      lines: [
        { speaker: "Père Hublot", text: "Ohé, {moussaillon|moussaillonne} ! Moi, c'est Père Hublot. J'étais mousse sur le Grand Thon, il y a bien longtemps." },
        { speaker: "Père Hublot", text: "Ce vieux hublot, c'est tout ce que j'ai gardé du navire. Je regarde la mer à travers, et je me souviens." },
        { speaker: "Père Hublot", text: "Le Grand Thon portait des outils, des plans et des provisions d'un village à l'autre. Des machines déplaçaient les caisses dans les cales." },
        { speaker: "Père Hublot", text: "Mais les souris et les bêtes de la mer ont tout dérangé. Les caisses sont éparpillées dans toute la coque !" },
        { speaker: "Père Hublot", text: "À bord, on rangeait les caisses par rangées de six. Réussis l'épreuve de la table de 6 à l'Atelier du Mousse, et je viens chercher avec toi !" }
      ]
    },
    {
      id: "epave-gears", villageId: "grand-thon", title: "Les rouages sous la mer", icon: "⚙️", unlock: { quest: "epave-crates" }, questId: "epave-mechanism",
      lines: [
        { speaker: "Père Hublot", text: "Bravo, {moussaillon|moussaillonne} ! Les caisses sont retrouvées. Et dans l'une d'elles, il y avait un dessin plein de roues dentées." },
        { speaker: "Père Hublot", text: "Ces roues, je les connais ! Ce sont celles de la Salle des Engrenages. Elles ouvraient les cales et déplaçaient les marchandises." },
        { speaker: "Père Hublot", text: "Mais la machine est noyée, et il lui manque des pièces. Un inventeur du royaume en avait dessiné le plan complet. Il doit être quelque part à bord !" },
        { speaker: "Père Hublot", text: "Les engrenages tournent dent après dent, comme la table de 7. Réussis son épreuve à l'Atelier du Mousse pour comprendre la machine !" }
      ]
    },
    {
      id: "epave-octave", villageId: "grand-thon", title: "Le Capitaine des profondeurs", icon: "🐙", unlock: { quest: "epave-mechanism" }, questId: "epave-octave",
      lines: [
        { speaker: "Père Hublot", text: "Tu as trouvé le plan de l'inventeur ! Grâce à lui, les engrenages tournent de nouveau. Tu entends ce joli cliquetis ?" },
        { speaker: "Père Hublot", text: "Les rouages ont ouvert la dernière cale, tout au fond du navire. C'est là que vit Octave le Gardien, un grand poulpe." },
        { speaker: "Père Hublot", text: "N'aie pas peur : Octave n'est pas méchant. Il protège son nouveau refuge, c'est tout. Il croit que les visiteurs viennent casser le navire." },
        { speaker: "Père Hublot", text: "Montre-lui que tu ne veux pas détruire le Grand Thon. Si elle te fait confiance, elle te laissera lire les vieux documents du capitaine." }
      ]
    },
    {
      id: "epave-hills", villageId: "grand-thon", title: "Vers les Collines des Moulins", icon: "🌾", unlock: { quest: "epave-octave" },
      lines: [
        { speaker: "Père Hublot", text: "Octave t'a laissé lire les documents du capitaine ! Il n'avait pas eu de visite depuis longtemps. Je crois qu'il est content, au fond." },
        { speaker: "Père Hublot", text: "Il y avait un plan d'invention, et des notes sur les machines d'Ariane, la Grande Tricoteuse. Elles mènent toutes au même endroit : les Collines des Moulins." },
        { speaker: "Père Hublot", text: "Là-bas, de grands moulins faisaient tourner les ateliers des inventeurs. Un jour, il faudra aller voir, {moussaillon|moussaillonne} !" }
      ]
    },
    // Arc 4 : dialogues provisoires écrits d'après docs/lore/b_scenario.md, à relire.
    {
      id: "collines-welcome", villageId: "collines", title: "Le moulin silencieux", icon: "🌾", unlock: "start", questId: "collines-wings",
      lines: [
        { speaker: "Gustave le meunier", text: "Bonjour, {jeune voyageur|jeune voyageuse} ! Moi, c'est Gustave, le meunier des Collines. Tu arrives avec un vieux plan du Grand Thon ? Regarde : c'est le dessin de notre Grand Moulin !" },
        { speaker: "Gustave le meunier", text: "Autrefois, le Grand Moulin faisait tourner tous les ateliers des Collines. Depuis la disparition des Pelotes, il ne tourne plus. Ça fait des années !" },
        { speaker: "Gustave le meunier", text: "Pour réparer ses ailes, il faut une grande roue dentée. Le vent l'a emportée dans la Remise des Ailes, au pied du moulin. Tu peux me la rapporter ?" },
        { speaker: "Gustave le meunier", text: "Tu verras : une roue en fait tourner une autre, qui en fait tourner une autre… Un seul coup de vent, et tout l'atelier se met en marche !" }
      ]
    },
    {
      id: "collines-mulots", villageId: "collines", title: "Les souris bricoleuses", icon: "🐁", unlock: { quest: "collines-wings" }, questId: "collines-mulots",
      lines: [
        { speaker: "Gustave le meunier", text: "La grande roue est en place ! Mais il manque encore des ressorts, des boulons et des petites roues. Tout a disparu des ateliers." },
        { speaker: "Rouille-Poil", text: "Psst ! N'aie pas peur, je suis Rouille-Poil. Oui, je suis une souris, mais je ne travaille pas pour le Roi ! Je ramasse les vieilles pièces pour les réparer." },
        { speaker: "Rouille-Poil", text: "Les Mulots Tournevis, eux, prennent tout pour fabriquer des inventions au Roi des Souris. Ils se cachent dans l'Atelier des Mulots. Je te montre le chemin ?" }
      ]
    },
    {
      id: "collines-plans", villageId: "collines", title: "Les pièces disparues", icon: "📐", unlock: { quest: "collines-mulots" }, questId: "collines-plans",
      lines: [
        { speaker: "Mécano Miaou", text: "Bonjour ! Mécano Miaou, inventeur. Tout est une question de rouages… et parfois d'un petit coup de patte !" },
        { speaker: "Mécano Miaou", text: "Regarde les plans que les Mulots ont laissés. Huit roues ici, huit ressorts là… Ces petites souris sont drôlement douées !" },
        { speaker: "Mécano Miaou", text: "Pour comprendre leurs plans, il faut la table de 8. Réussis l'épreuve au Bureau des Plans, dans le moulin, et nous saurons où remettre chaque pièce." }
      ]
    },
    {
      id: "collines-boss", villageId: "collines", title: "Le Grand Grincheux", icon: "😾", unlock: { quest: "collines-plans" }, questId: "collines-boss",
      lines: [
        { speaker: "Gustave le meunier", text: "Toutes les pièces sont prêtes ! Il ne reste qu'un souci : le Grand Grincheux." },
        { speaker: "Gustave le meunier", text: "C'est le vieux moulinier. Il garde la salle des grandes meules et ne laisse entrer personne. Il a peur que les chatons cassent son moulin." },
        { speaker: "Mécano Miaou", text: "Il n'est pas méchant, juste très grognon. Montre-lui que tu veux réparer, pas abîmer !" }
      ]
    },
    {
      id: "collines-secret", villageId: "collines", title: "La salle secrète", icon: "🗝️", unlock: { quest: "collines-boss" },
      lines: [
        { speaker: "Gustave le meunier", text: "Écoute ! Les ailes tournent et les meules chantent. Le Grand Moulin est réveillé !" },
        { speaker: "Mécano Miaou", text: "Le Grand Grincheux t'a montré sa salle secrète ? Une Pelote Bleue y faisait tourner toutes les roues à la fois. C'est elle qui anime les machines !" },
        { speaker: "Gustave le meunier", text: "Il t'a aussi confié le plan du Grand Moulin et une page du Livre des Multiplications. Madame Page sera ravie !" },
        { speaker: "Mécano Miaou", text: "Sur le plan, il y a des notes sur des ponts de racines et des escaliers autour des arbres. Les bâtisseurs de la Forêt Interdite venaient apprendre ici !" }
      ]
    },
    {
      id: "collines-flour", villageId: "collines", title: "Les sacs de farine", icon: "🌾", unlock: { quest: "collines-wings" }, questId: "collines-flour",
      lines: [
        { speaker: "Gustave le meunier", text: "Le moulin va bientôt tourner, et les boulangers attendent leur farine. Je remplis des sacs de 7 kilos… et je m'emmêle les moustaches dans mes comptes !" },
        { speaker: "Gustave le meunier", text: "Tu m'aides à compter ? Avec la table de 7, ce sera vite fait." }
      ]
    },
    {
      id: "collines-cog", villageId: "collines", title: "Le rouage perdu", icon: "⚙️", unlock: { quest: "collines-mulots" }, questId: "collines-cog",
      lines: [
        { speaker: "Mécano Miaou", text: "Mon plus beau rouage a disparu ! Un petit rouage doré, avec exactement 7 dents. Quand une roue tourne, les autres bougent aussi : sans lui, ma machine ne marche plus." },
        { speaker: "Rouille-Poil", text: "Euh… Je crois que je l'ai rangé dans ma cachette, au fond du moulin. Je ramasse tout ce qui traîne, tu sais ! Va le chercher, je te le donne." }
      ]
    },
    {
      id: "collines-old-plan", title: "Le vieux plan", icon: "📏", unlock: { dungeon: "grand-thon" }, questId: "collines-rabot",
      lines: [
        { speaker: "Papi Rabot", text: "Bonjour, {petit|petite} ! Je suis Papi Rabot, le charpentier du village. Une bonne maison, ça commence par de bonnes mesures !" },
        { speaker: "Papi Rabot", text: "Tu as trouvé des plans dans le Grand Thon ? Regarde ce vieux plan à moi : il vient des Collines des Moulins, là où les inventeurs construisaient leurs machines." },
        { speaker: "Papi Rabot", text: "Les anciens bâtisseurs mesuraient tout avant de couper une seule planche. Tu m'aides à refaire leurs calculs ?" }
      ]
    },
    // Arc 5 : dialogues provisoires écrits d'après docs/lore/b_scenario.md (région 5), à relire.
    {
      id: "foret-welcome", villageId: "foret", title: "Les racines anciennes", icon: "🌿", unlock: "start", questId: "foret-path",
      lines: [
        { speaker: "Sylve la gardienne", text: "Bienvenue dans la Forêt Interdite, {petit voyageur|petite voyageuse}. Je suis Sylve, la gardienne des anciens chemins." },
        { speaker: "Sylve la gardienne", text: "N'aie pas peur. La forêt n'est pas dangereuse. Mais elle a ses passages, et il faut les respecter." },
        { speaker: "Sylve la gardienne", text: "Les premiers bâtisseurs construisaient avec la nature. Ils plantaient les arbres en rangées de huit, pour que leurs racines deviennent des ponts." },
        { speaker: "Sylve la gardienne", text: "Au Cercle des Pierres Moussues, les anciens gravaient leurs calculs. Montre-moi que tu connais la table de 8, et je t'ouvrirai le chemin des racines." }
      ]
    },
    {
      id: "foret-seeds", villageId: "foret", title: "Les graines oubliées", icon: "🌱", unlock: { quest: "foret-path" }, questId: "foret-seeds",
      lines: [
        { speaker: "Père Sureau le jardinier", text: "Ah, de la visite ! Je suis Père Sureau, le jardinier. Les anciens jardiniers connaissaient les saisons par cœur." },
        { speaker: "Père Sureau le jardinier", text: "Ils semaient des graines très spéciales, qui faisaient pousser les racines des ponts. Mais elles sont perdues quelque part dans le Jardin Oublié." },
        { speaker: "Filou le renard", text: "Des graines ? Où ça ? Je collectionne toutes les graines de la forêt ! Je viens avec toi, mon flair va t'aider." },
        { speaker: "Père Sureau le jardinier", text: "Rapporte-les-moi. Et garde un œil sur Filou : il adore remplir ses poches !" }
      ]
    },
    {
      id: "foret-bridge", villageId: "foret", title: "Le pont des anciens", icon: "🌉", unlock: { quest: "foret-seeds" }, questId: "foret-bridge",
      lines: [
        { speaker: "Sylve la gardienne", text: "Grâce aux graines, le jardin respire de nouveau. Mais plus loin, le vieux pont des racines ne tient plus." },
        { speaker: "Sylve la gardienne", text: "Les bâtisseurs ont laissé des indications gravées sur les pierres : des mesures, des formes, et neuf racines par rangée." },
        { speaker: "Sylve la gardienne", text: "Retourne au Cercle des Pierres Moussues. Avec la table de 9, tu comprendras comment le pont a été construit." }
      ]
    },
    {
      id: "foret-boss", villageId: "foret", title: "Le Gardien Mousseux", icon: "🌳", unlock: { quest: "foret-bridge" }, questId: "foret-boss",
      lines: [
        { speaker: "Sylve la gardienne", text: "Le pont tient bon ! Le chemin mène maintenant au Sanctuaire des Racines, autour d'un arbre immense." },
        { speaker: "Sylve la gardienne", text: "Le Gardien Mousseux y vit. C'est une créature de mousse et de feuilles. Il croit que tous les visiteurs veulent voler ses trésors." },
        { speaker: "Père Sureau le jardinier", text: "Je viens avec toi, avec ma tisane de tilleul. Montre-lui que tu cherches le savoir des anciens, pas ses trésors." }
      ]
    },
    {
      id: "foret-shears", villageId: "foret", title: "Le sécateur perdu", icon: "✂️", unlock: { quest: "foret-seeds" }, questId: "foret-shears",
      lines: [
        { speaker: "Père Sureau le jardinier", text: "Dis-moi, tu n'aurais pas vu mon sécateur ? Je l'ai perdu en cueillant des champignons." },
        { speaker: "Père Sureau le jardinier", text: "Je crois l'avoir laissé dans la Clairière du Jardinier, près de l'entrée du sanctuaire. Sans lui, impossible de tailler mes rosiers !" }
      ]
    },
    {
      id: "foret-fox", villageId: "foret", title: "Le renard aux graines", icon: "🦊", unlock: { quest: "foret-seeds" }, questId: "foret-fox-seeds",
      lines: [
        { speaker: "Filou le renard", text: "Psst ! Tu sais compter, toi ? Ma collection de graines est si grande que je m'y perds." },
        { speaker: "Filou le renard", text: "Des glands, des noisettes, des graines de tournesol… Tout est rangé par boîtes de 8 et par pots de 9. Tu m'aides ?" }
      ]
    },
    {
      id: "foret-roots", villageId: "foret", title: "Les petites créatures des racines", icon: "✨", unlock: { quest: "foret-bridge" },
      lines: [
        { speaker: "Sylve la gardienne", text: "Tu as vu ces petites lumières entre les racines ? Ce sont les Radicelles, les petites créatures des racines." },
        { speaker: "Sylve la gardienne", text: "Elles entretiennent les ponts et les escaliers depuis toujours. Elles sont timides, mais elles t'ont vu réparer le pont." },
        { speaker: "Sylve la gardienne", text: "Ce sont elles, les lumières étranges dont parlent les voyageurs. Rien de dangereux : juste des jardinières très discrètes !" }
      ]
    },
    {
      id: "foret-mountains", villageId: "foret", title: "Vers les Montagnes des Bâtisseurs", icon: "⛰️", unlock: { quest: "foret-boss" },
      lines: [
        { speaker: "Sylve la gardienne", text: "Le Gardien Mousseux t'a confié la Pelote des jardins. Depuis, les fleurs du sanctuaire poussent plus vite !" },
        { speaker: "Sylve la gardienne", text: "Dans le cœur du Grand Arbre, tu as aussi trouvé une page du Livre des Multiplications, et une très vieille carte." },
        { speaker: "Sylve la gardienne", text: "Cette carte mène aux Montagnes des Bâtisseurs. On dit qu'Ariane y est allée pour étudier les ponts et les grandes constructions." },
        { speaker: "Sylve la gardienne", text: "Un jour, il faudra suivre ce chemin. La forêt t'ouvrira toujours ses passages." }
      ]
    },
    // Arc 6 : dialogues provisoires écrits d'après docs/lore/b_scenario.md, à relire.
    {
      id: "montagnes-welcome", villageId: "montagnes", title: "Le village suspendu", icon: "🌉", unlock: "start", questId: "montagnes-plans",
      lines: [
        { speaker: "Maître Rocaille", text: "Bienvenue aux Montagnes des Bâtisseurs ! Moi, c'est Maître Rocaille. Je taille la pierre depuis cinquante hivers." },
        { speaker: "Maître Rocaille", text: "Notre village grimpe sur plusieurs niveaux. Mais le vieux pont s'est effondré : plus personne ne peut monter au quartier du haut !" },
        { speaker: "Flocon", text: "Bêêê ! Moi, je saute de rocher en rocher. Mais les marmottes et les chatons, eux, ont besoin d'un pont !" },
        { speaker: "Maître Rocaille", text: "Les plans du pont dorment dans une vieille cabane, au bout du Sentier en Lacets. Tu peux aller les chercher ?" }
      ]
    },
    {
      id: "montagnes-bridge", villageId: "montagnes", title: "Le passage des hauteurs", icon: "📐", unlock: { quest: "montagnes-plans" }, questId: "montagnes-bridge",
      lines: [
        { speaker: "Papi Rabot", text: "Fais voir ces plans… Par mes copeaux ! Regarde cette petite signature, dans le coin." },
        { speaker: "Papi Rabot", text: "Ils ont été dessinés par un célèbre bâtisseur. Il connaissait Ariane, la Grande Tricoteuse, en personne !" },
        { speaker: "Maître Rocaille", text: "Pour reconstruire le pont, il faut neuf planches par rangée, et beaucoup de rangées. C'est la table de 9 !" },
        { speaker: "Papi Rabot", text: "Va réussir l'épreuve de la table de 9 à l'Atelier des Bâtisseurs. Un bon pont, ça commence par de bonnes mesures !" }
      ]
    },
    {
      id: "montagnes-quarry", villageId: "montagnes", title: "Les pierres des anciens", icon: "🪨", unlock: { quest: "montagnes-bridge" }, questId: "montagnes-quarry",
      lines: [
        { speaker: "Maître Rocaille", text: "Le pont tient bon ! De l'autre côté, il y a la Carrière Oubliée. Les anciens y taillaient leurs pierres." },
        { speaker: "Maître Rocaille", text: "Chaque pierre avait la bonne taille, pour s'assembler sans effort. Dix pierres par rangée, toujours !" },
        { speaker: "Papi Rabot", text: "Les mêmes mesures que dans les maisons de notre village ! Les bâtisseurs suivaient partout les mêmes principes." },
        { speaker: "Maître Rocaille", text: "À la carrière, réussis l'épreuve de la table de 10. Les vieux outils t'attendent." }
      ]
    },
    {
      id: "montagnes-boss", villageId: "montagnes", title: "La Forteresse des Sommets", icon: "🏰", unlock: { quest: "montagnes-quarry" }, questId: "montagnes-boss",
      lines: [
        { speaker: "Maître Rocaille", text: "Tout en haut se dresse la Forteresse des Sommets. C'est le dernier grand ouvrage des bâtisseurs." },
        { speaker: "Maître Rocaille", text: "Une Pelote Étoilée faisait tourner ses mécanismes. Mais Rocambole, un énorme bouquetin, garde la porte." },
        { speaker: "Flocon", text: "Rocambole n'est pas méchant, il est juste très têtu. Il croit que tout le monde veut voler les plans. Bêêê !" }
      ]
    },
    {
      id: "montagnes-library", villageId: "montagnes", title: "Vers la Grande Bibliothèque", icon: "📚", unlock: { quest: "montagnes-boss" },
      lines: [
        { speaker: "Maître Rocaille", text: "La Pelote Étoilée brille dans la forteresse ! Ses vieux mécanismes se remettent à tourner." },
        { speaker: "Papi Rabot", text: "Et regarde ces documents : ce sont des notes d'Ariane ! Elle venait ici apprendre avec les bâtisseurs." },
        { speaker: "Maître Rocaille", text: "Rocambole t'a parlé de la Grande Bibliothèque. Les archives les plus importantes du royaume y sont rangées." },
        { speaker: "Papi Rabot", text: "Madame Page doit absolument voir ça. Le chemin de la Grande Bibliothèque est ouvert !" }
      ]
    },
    {
      id: "montagnes-bell", villageId: "montagnes", title: "La clochette de Flocon", icon: "🔔", unlock: { quest: "montagnes-bridge" }, questId: "montagnes-bell",
      lines: [
        { speaker: "Flocon", text: "Bêêê… J'ai perdu ma clochette ! Elle a glissé quand le vieux pont s'est effondré." },
        { speaker: "Flocon", text: "Elle doit être coincée entre les planches du Pont Suspendu. Tu peux regarder en passant ?" }
      ]
    },
    {
      id: "montagnes-snack", villageId: "montagnes", title: "Le goûter des marmottes", icon: "🫐", unlock: { quest: "montagnes-plans" }, questId: "montagnes-snack",
      lines: [
        { speaker: "Les Marmottes bâtisseuses", text: "Coucou ! Nous sommes les Marmottes bâtisseuses. Nous creusons, nous portons, nous empilons !" },
        { speaker: "Les Marmottes bâtisseuses", text: "Après le travail, c'est l'heure du goûter. Mais nous sommes neuf, et le partage, c'est compliqué. Tu nous aides ?" }
      ]
    },
    {
      id: "montagnes-stones", villageId: "montagnes", title: "Les pierres du mur", icon: "🧱", unlock: { quest: "montagnes-quarry" }, questId: "montagnes-stones",
      lines: [
        { speaker: "Maître Rocaille", text: "Le mur du quartier du haut a besoin de pierres neuves. Je les range toujours en rangées bien égales." },
        { speaker: "Maître Rocaille", text: "Mais mes vieux yeux se fatiguent à compter. Tu veux bien m'aider ?" }
      ]
    },
    // Arc 7 : dialogues provisoires écrits d'après docs/lore/b_scenario.md (région 7 et grand final), à relire.
    {
      id: "bibliotheque-welcome", villageId: "bibliotheque", title: "Les pages dispersées", icon: "📄", unlock: "start", questId: "bibliotheque-pages",
      lines: [
        { speaker: "Dame Sépia", text: "Bienvenue dans la Grande Bibliothèque, {petit lecteur|petite lectrice}. Je suis Dame Sépia, la gardienne des archives." },
        { speaker: "Dame Sépia", text: "Ici dorment les plans, les recettes et les inventions de toutes les générations. Chaque salle raconte un métier." },
        { speaker: "Madame Page", text: "J'ai apporté toutes les pages que tu as retrouvées pendant tes aventures. Mais le Livre des Multiplications n'est pas encore complet !" },
        { speaker: "Madame Page", text: "Les dernières pages sont cachées dans les salles des métiers. Retrouves-en trois, et nous pourrons recoller le livre." }
      ]
    },
    {
      id: "bibliotheque-book", villageId: "bibliotheque", title: "Le livre incomplet", icon: "🐛", unlock: { quest: "bibliotheque-pages" }, questId: "bibliotheque-book",
      lines: [
        { speaker: "Madame Page", text: "Trois pages de plus ! Regarde : les bâtisseurs, les jardiniers, les alchimistes… Tous utilisaient les mêmes tables." },
        { speaker: "Madame Page", text: "Mais certaines pages ont les coins grignotés. Quelqu'un mange nos livres !" },
        { speaker: "Dame Sépia", text: "C'est le Ver gourmand. Il s'est installé dans la Salle des Navigateurs et il dévore les cartes marines. Chasse-le avant qu'il ne finisse le dessert !" }
      ]
    },
    {
      id: "bibliotheque-secret", villageId: "bibliotheque", title: "Le secret d'Ariane", icon: "🕯️", unlock: { quest: "bibliotheque-book" }, questId: "bibliotheque-secret",
      lines: [
        { speaker: "Madame Page", text: "Le livre est presque complet. Il ne manque qu'une seule page : la dernière." },
        { speaker: "Dame Sépia", text: "Je crois savoir où elle se trouve. Ariane l'a cachée elle-même, dans une salle secrète derrière les cartes des navigateurs." },
        { speaker: "Dame Sépia", text: "Personne n'y est entré depuis très longtemps. Prends cette lanterne, et regarde bien les murs : ils sont couverts de dessins." }
      ]
    },
    {
      id: "bibliotheque-letter", villageId: "bibliotheque", title: "La lettre d'Ariane", icon: "✉️", unlock: { quest: "bibliotheque-secret" }, questId: "bibliotheque-boss",
      lines: [
        { speaker: "Madame Page", text: "Une lettre d'Ariane ! Je te la lis : « Les Pelotes n'étaient pas des trésors. Je les ai confiées aux habitants pour les aider dans leurs projets. »" },
        { speaker: "Madame Page", text: "« Le Livre des Multiplications n'est pas réservé aux grands savants. Il est pour tout le monde : les artisans, les marchands, les jardiniers, les pêcheurs et les enfants. »" },
        { speaker: "Madame Page", text: "Et la dernière page dit : « Le plus beau des savoirs est celui que l'on transmet. »" },
        { speaker: "Dame Sépia", text: "Chut ! Vous entendez ? De petits pas dans la Salle de Lecture… Le Roi des Souris est entré dans la bibliothèque !" },
        { speaker: "Dame Sépia", text: "Il veut le Livre des Multiplications pour devenir le roi le plus savant du royaume. Va le trouver, {petit héros|petite héroïne}." }
      ]
    },
    {
      id: "bibliotheque-guardian", villageId: "bibliotheque", title: "La gardienne des archives", icon: "🕯️", unlock: { quest: "bibliotheque-pages" },
      lines: [
        { speaker: "Dame Sépia", text: "Tu te demandes qui je suis ? Ma famille garde ces archives depuis l'époque d'Ariane." },
        { speaker: "Dame Sépia", text: "Ariane disait : « Un livre fermé ne sert à personne. » Alors, nous les gardons… mais surtout, nous les prêtons !" },
        { speaker: "Dame Sépia", text: "Autrefois, une Pelote Argentée éclairait la bibliothèque. Sa lumière faisait apparaître les inscriptions cachées." }
      ]
    },
    {
      id: "bibliotheque-review", villageId: "bibliotheque", title: "La grande révision", icon: "📚", unlock: { quest: "bibliotheque-pages" }, questId: "bibliotheque-review",
      lines: [
        { speaker: "Madame Page", text: "Oh là là, tous ces livres à ranger ! Il y en a des rangées et des rangées." },
        { speaker: "Madame Page", text: "Tu connais tes tables par cœur, maintenant. Tu m'aides à compter les livres de chaque étagère ?" }
      ]
    },
    {
      id: "bibliotheque-papyrus", villageId: "bibliotheque", title: "Les recettes de Papyrus", icon: "⚗️", unlock: { quest: "bibliotheque-pages" }, questId: "bibliotheque-papyrus",
      lines: [
        { speaker: "Docteur Ronron", text: "Bonjour, bonjour ! J'ai suivi Madame Page jusqu'ici. Je cherche le livre de recettes de Papyrus, le plus grand apothicaire d'autrefois." },
        { speaker: "Docteur Ronron", text: "On dit que sa Potion de Ronronnement redonnait de l'énergie aux chatons fatigués. Il suffisait de bien multiplier les ingrédients !" },
        { speaker: "Docteur Ronron", text: "Son livre doit être dans la Salle des Alchimistes. Tu pourrais regarder ? Moi, je me perds toujours entre deux étagères." }
      ]
    },
    {
      id: "bibliotheque-king", villageId: "bibliotheque", title: "Le roi qui voulait apprendre", icon: "👑", unlock: { quest: "bibliotheque-boss" },
      lines: [
        { speaker: "Roi des Souris", text: "Je connais les nombres, tu sais. Mais je n'ai jamais pris le temps de les apprendre. Ces pages, je n'y comprenais rien !" },
        { speaker: "Professeure Miaouline", text: "Ce n'est jamais trop tard pour apprendre. Tu veux venir en classe ?" },
        { speaker: "Roi des Souris", text: "D'accord… À une condition : personne ne se moque de moi si je me trompe !" },
        { speaker: "Professeure Miaouline", text: "Promis. Dans ma classe, une erreur, c'est juste un calcul à refaire." }
      ]
    },
    {
      id: "bibliotheque-fete", title: "La Fête des étoiles", icon: "🌟", unlock: { quest: "bibliotheque-boss" },
      lines: [
        { speaker: "Mamie Mitaine", text: "Le Livre des Multiplications est complet ! Tout le village se retrouve sur la place pour la Fête des étoiles." },
        { speaker: "Brindille la forgeronne", text: "Grâce aux anciennes techniques, je comprends mieux ma forge. Mes griffes n'ont jamais été aussi solides !" },
        { speaker: "Mina la poissonnière", text: "Et moi, j'ai trouvé des méthodes pour mieux ranger mes réserves. Plus un seul poisson perdu !" },
        { speaker: "Milo le tricoteur", text: "J'ai découvert de nouveaux motifs de tricot. Le phare brille, les moulins tournent et les chemins de la forêt sont ouverts !" },
        { speaker: "Roi des Souris", text: "Je suppose que… vous pourriez me laisser participer ?" },
        { speaker: "Professeure Miaouline", text: "Bien sûr ! Mais cette fois, tu ne voles rien !" },
        { speaker: "Roi des Souris", text: "Même pas une petite cuillère brillante ?" },
        { speaker: "Bernique la marchande", text: "Surtout pas mes cuillères !" },
        { speaker: "Tavernier Moustache", text: "Ha ha ha ! Allez, que la fête commence ! Merci pour tout, {petit héros|petite héroïne} : grâce à toi, le royaume brille de nouveau." }
      ]
    },
    // Annonces des mini-jeux des villages, au chapitre qui les ouvre. Textes provisoires, à relire.
    {
      id: "port-kitchen", villageId: "port", title: "La cuisine du Phare", icon: "🍲", unlock: { quest: "port-crab" },
      lines: [
        { speaker: "Capitaine Barbe-Grise", text: "Mille sabords, tu as délogé ce crabe ! Les marins vont venir fêter ça, et ils ont toujours faim." },
        { speaker: "Capitaine Barbe-Grise", text: "Mon vieil ami Moustache m'a confié ses recettes. Viens m'aider au Restaurant du Phare, sur la place : c'est la même cuisine que la sienne, avec le bruit des vagues en plus !" }
      ]
    },
    {
      id: "epave-portholes", villageId: "grand-thon", title: "Les hublots barbouillés", icon: "🪟", unlock: { quest: "epave-crates" },
      lines: [
        { speaker: "Père Hublot", text: "Regarde mes hublots ! Les souris les ont couverts de taches de toutes les couleurs. On n'y voit plus la mer." },
        { speaker: "Père Hublot", text: "Milo m'a montré son truc avec les souris alliées. J'ai ouvert un petit atelier à côté de ma cabane : à toi de les nettoyer avec la table de 6 et de 7 !" }
      ]
    },
    {
      id: "collines-kitchen", villageId: "collines", title: "Le pain du meunier", icon: "🌾", unlock: { quest: "collines-mulots" },
      lines: [
        { speaker: "Gustave le meunier", text: "Les Mulots Tournevis ont laissé ma cuisine sens dessus dessous, et les voyageurs arrivent pour le dîner." },
        { speaker: "Gustave le meunier", text: "Tu sais tenir un restaurant, paraît-il ? Moustache m'a prêté sa carte. Mets ton tablier, on ouvre sur la place !" }
      ]
    },
    {
      id: "foret-paths", villageId: "foret", title: "Les raccourcis de Filou", icon: "🦊", unlock: { quest: "foret-seeds" },
      lines: [
        { speaker: "Filou le renard", text: "Psst ! Avec toutes ces graines replantées, les habitants de la forêt ont de quoi cuisiner, mais personne ne livre les colis." },
        { speaker: "Filou le renard", text: "Moi, je connais tous les sentiers. Toi, tu connais la table de 8 et de 9. Ensemble, on ouvre le Relais des Sentiers !" }
      ]
    },
    {
      id: "montagnes-lift", villageId: "montagnes", title: "Le monte-charge des marmottes", icon: "🛗", unlock: { quest: "montagnes-plans" },
      lines: [
        { speaker: "Les Marmottes bâtisseuses", text: "Hisse ! Grâce aux plans, on a réparé le vieux monte-charge. Il faut maintenant monter les pelotes au chantier." },
        { speaker: "Maître Rocaille", text: "Les marmottes rangent les pelotes par paquets de 9 ou de 10. Va les aider au Monte-charge. Et Papi Rabot t'attend à sa forge du Chantier !" }
      ]
    },
    {
      id: "bibliotheque-windows", villageId: "bibliotheque", title: "Les vitraux de la Bibliothèque", icon: "🌟", unlock: { quest: "bibliotheque-pages" },
      lines: [
        { speaker: "Dame Sépia", text: "Les pages sont rangées, merci ! Mais regarde là-haut : les souris ont aussi barbouillé les vitraux de la grande salle." },
        { speaker: "Dame Sépia", text: "Chaque vitrail demande toutes les tables à la fois. Viens à l'Atelier des Vitraux : c'est la plus belle des révisions !" }
      ]
    },
    {
      id: "epave-kitchen", villageId: "grand-thon", title: "La marmite du bord", icon: "🍲", unlock: { quest: "epave-mechanism" },
      lines: [
        { speaker: "Coquillette la cuisinière", text: "Le mécanisme tourne, et ma vieille cuisine a de nouveau de l'eau chaude ! Tout l'équipage arrive avec sa gamelle." },
        { speaker: "Coquillette la cuisinière", text: "J'ouvre la Cantine du Grand Thon sur la place. À deux, on servira tout le monde !" }
      ]
    },
    {
      id: "foret-kitchen", villageId: "foret", title: "Les légumes de Père Sureau", icon: "🥕", unlock: { quest: "foret-bridge" },
      lines: [
        { speaker: "Père Sureau le jardinier", text: "Le pont est solide, les promeneurs reviennent ! Mes légumes sont prêts, mais je ne sais pas servir trois tables à la fois." },
        { speaker: "Père Sureau le jardinier", text: "Viens m'aider à la Marmite des Racines, sur la place : tu cuisines, et moi je raconte mes carottes." }
      ]
    },
    {
      id: "montagnes-kitchen", villageId: "montagnes", title: "La soupe de Flocon", icon: "🥣", unlock: { quest: "montagnes-bridge" },
      lines: [
        { speaker: "Flocon", text: "Le passage est ouvert et les grimpeurs descendent, tout gelés ! Ma soupe ne suffira jamais." },
        { speaker: "Flocon", text: "On ouvre la Table des Cimes sur la place ? Mets ton tablier, je m'occupe des écharpes !" }
      ]
    },
    {
      id: "bibliotheque-kitchen", villageId: "bibliotheque", title: "Le thé des archives", icon: "🍲", unlock: { quest: "bibliotheque-secret" },
      lines: [
        { speaker: "Dame Sépia", text: "Tant de lecteurs viennent voir la salle secrète d'Ariane ! Il faut les nourrir, et je ne sais faire que le thé." },
        { speaker: "Dame Sépia", text: "Moustache dit que tu es {un vrai chef|une vraie cheffe}. Je t'ouvre la cuisine du Café des Archives, sur la place." }
      ]
    },
    {
      id: "bibliotheque-salon", villageId: "bibliotheque", title: "Le salon de Madame Page", icon: "🕵️", unlock: { quest: "bibliotheque-book" },
      lines: [
        { speaker: "Madame Page", text: "Le Ver gourmand est parti, on peut enfin rouvrir le petit salon de lecture. J'y garde ma collection d'énigmes !" },
        { speaker: "Madame Page", text: "Pas une seule multiplication, promis. Viens au Salon des Énigmes : il faut juste de bons yeux et un peu de malice." },
        { speaker: "Papi Rabot", text: "Et garde bien tes pelotes d'or ! J'ai réparé une petite maison juste à côté. Elle est à toi, mais elle est vide : viens la meubler." }
      ]
    }
  ];

  // Force calée par tools/simuler_economie.js (docs/systemes/economie.md) : avec l'équipement de son arc, le héros termine
  // la mission dans 60 à 80 % des cas sans soin. Environ 2 à 3 attaques par ennemi, 5 à 6 contre un boss.
  // inDungeon : statistiques d'un ennemi qui revient, plus fort, dans un donjon plus lointain.
  const enemies = {
    mouse: { name: "Souris voleuse", hp: 150, attackDice: 2, attackBonus: 12, inDungeon: { "collines-moulin": { hp: 180, attackBonus: 50, reward: 35, rewardItem: "galette" }, "montagnes-ouvrages": { hp: 200, attackBonus: 71, reward: 40, rewardItem: "peak-soup" } }, reward: 20, rewardItem: "fish", icon: "🐭", image: "assets/visuel/game/ennemis/mouse.webp", boss: false },
    magpie: { name: "Pie chapardeuse", hp: 170, attackDice: 1, attackBonus: 16, reward: 25, rewardItem: "yarn", icon: "🐦", image: "assets/visuel/game/ennemis/magpie.webp", boss: false },
    boss: {
      name: "Roi des Souris", hp: 350, attackDice: 3, attackBonus: 12, reward: 100, rewardItem: "star-yarns", trophyName: "une partie des Pelotes Étoilées", icon: "👑", image: "assets/visuel/game/ennemis/boss.webp", boss: true,
      // One line per combat round, in order, then they repeat.
      lines: [
        "Halte-là ! Qui ose entrer dans la salle royale ? Regarde comme ma couronne brille !",
        "Quand j'étais petit, personne ne me remarquait. Alors j'ai décidé d'avoir les plus beaux trésors !",
        "Ma couronne brille plus que toutes les étoiles ! Je ne rendrai jamais mes Pelotes !",
        "Tu crois que quelques multiplications vont impressionner un roi ?"
      ],
      defeatLine: "Noooon ! Les chatons qui connaissent les multiplications sont redoutables ! Bon… reprends une partie des Pelotes. Mais je garde ma couronne !"
    },
    crab: { name: "Crabe pinceur", hp: 160, attackDice: 2, attackBonus: 28, inDungeon: { "grand-thon": { hp: 165, attackBonus: 36, reward: 30, rewardItem: "tea" } }, reward: 25, rewardItem: "fish", icon: "🦀", image: "assets/visuel/game/ennemis/crab.webp", boss: false },
    seagull: { name: "Mouette rieuse", hp: 170, attackDice: 1, attackBonus: 32, inDungeon: { "grand-thon": { hp: 175, attackBonus: 40, reward: 35, rewardItem: "tea" } }, reward: 30, rewardItem: "soup", icon: "🕊️", image: "assets/visuel/game/ennemis/seagull.webp", boss: false },
    captain: { name: "Capitaine Pince-d'Or", hp: 360, attackDice: 3, attackBonus: 28, reward: 130, rewardItem: "lighthouse-yarn", trophyName: "la Pelote Étoilée du phare", icon: "🦞", image: "assets/visuel/game/ennemis/captain.webp", boss: true,
      lines: ["Cette pelote est à moi ! Elle fait briller mon trésor !", "Mes pinces sont les plus puissantes de toutes les mers !"],
      defeatLine: "Bon, bon… Cette Pelote sera plus utile au phare que dans ma cachette."
    },
    octopus: { name: "Octave le Gardien", hp: 380, attackDice: 3, attackBonus: 36, reward: 140, rewardItem: "invention-plan", trophyName: "un plan d'invention du Grand Thon", icon: "🐙", image: "assets/visuel/game/ennemis/octopus.webp", boss: true,
      lines: [
        "Qui descend dans ma cale ? Ce navire est mon refuge. Je ne laisserai personne le casser !",
        "J'ai huit bras pour veiller sur lui. Huit ! Et pas un seul pour les visiteurs qui cassent tout.",
        "Tu calcules juste… Les souris, elles, ne savent que renverser les caisses.",
        "Tu ne touches à rien ? Tu ne casses rien ? Hum… Montre-moi encore."
      ],
      defeatLine: "D'accord, je te fais confiance : tu ne veux pas abîmer mon navire. Viens, je vais te montrer les vieux documents du capitaine."
    },
    // Arc 4 : répliques provisoires.
    vole: { name: "Mulot Tournevis", hp: 180, attackDice: 2, attackBonus: 50, reward: 35, rewardItem: "galette", icon: "🐁", image: "assets/visuel/game/ennemis/vole.webp", boss: false },
    grumbler: { name: "Grand Grincheux", hp: 390, attackDice: 3, attackBonus: 50, reward: 150, rewardItem: "collines-blue-yarn", trophyName: "la Pelote Bleue du Grand Moulin", icon: "😾", image: "assets/visuel/game/ennemis/grumbler.webp", boss: true,
      lines: [
        "Halte ! Personne n'entre dans mon moulin ! Les chatons cassent tout ce qu'ils touchent.",
        "Ces meules, je les graisse depuis cinquante ans. Pas question qu'on les abîme !",
        "Tu calcules juste ? Hum… D'habitude, les casse-tout ne savent pas compter."
      ],
      defeatLine: "Bon, bon… Tu veux réparer, pas casser. Viens, je vais te montrer ma salle secrète."
    },
    // Arc 5 : répliques provisoires.
    squirrel: { name: "Écureuil chapardeur", hp: 195, attackDice: 2, attackBonus: 61, reward: 35, rewardItem: "honey", icon: "🐿️", image: "assets/visuel/game/ennemis/squirrel.webp", boss: false },
    hedgehog: { name: "Hérisson grognon", hp: 205, attackDice: 2, attackBonus: 61, reward: 40, rewardItem: "honey", icon: "🦔", image: "assets/visuel/game/ennemis/hedgehog.webp", boss: false },
    "moss-guardian": { name: "Gardien Mousseux", hp: 440, attackDice: 3, attackBonus: 61, reward: 160, rewardItem: "foret-yarn", trophyName: "la Pelote des jardins et une page du Livre des Multiplications", icon: "🌿", image: "assets/visuel/game/ennemis/moss-guardian.webp", boss: true,
      lines: [
        "Halte ! Personne ne touche aux trésors du sanctuaire !",
        "Les visiteurs arrachent les racines et emportent les graines. Je les connais !",
        "Tu respectes les passages ? Alors prouve-le avec tes calculs !"
      ],
      defeatLine: "Oh… Tu ne voulais rien voler. Tu cherches le savoir des anciens. Prends cette Pelote, et prends soin de la forêt."
    },
    ram: { name: "Bélier têtu", hp: 210, attackDice: 2, attackBonus: 71, reward: 40, rewardItem: "peak-soup", icon: "🐏", image: "assets/visuel/game/ennemis/ram.webp", boss: false },
    ibex: { name: "Rocambole le Gardien", hp: 460, attackDice: 3, attackBonus: 71, reward: 170, rewardItem: "montagnes-star-yarn", trophyName: "la Pelote Étoilée de la forteresse", icon: "🐐", image: "assets/visuel/game/ennemis/ibex.webp", boss: true,
      lines: [
        "Halte ! Personne n'entre dans la Forteresse des Sommets. Je veille sur elle depuis toujours !",
        "Tu viens prendre les plans anciens, n'est-ce pas ? Ils sont bien trop précieux !",
        "Mes cornes ont protégé ces murs sous la neige et sous le vent.",
        "Tu calcules comme un vrai bâtisseur… Serais-tu là pour apprendre ?"
      ],
      defeatLine: "Tu ne voulais pas voler les plans, tu voulais les comprendre ! Prends la Pelote. Et écoute bien : les archives les plus précieuses du royaume sont à la Grande Bibliothèque."
    },
    bookworm: { name: "Ver gourmand", hp: 215, attackDice: 2, attackBonus: 118, reward: 55, rewardItem: "infusion", icon: "🐛", image: "assets/visuel/game/ennemis/bookworm.webp", boss: false },
    // Le Roi des Souris revient pour l'arc final ; "boss" reste celui de l'Arbre à Chat.
    "mouse-king-final": {
      name: "Roi des Souris", hp: 470, attackDice: 3, attackBonus: 118, reward: 200, rewardItem: "ariane-last-page", trophyName: "la dernière page du Livre des Multiplications", icon: "👑", image: "assets/visuel/game/ennemis/mouse-king-final.webp", boss: true,
      lines: [
        "Ce livre est à moi ! Avec lui, je serai le roi le plus savant du royaume !",
        "Hum… 7 × 8 ? Euh… Ces pages sont pleines de nombres. Comment on s'en sert ?",
        "Tu calcules si vite ! Comment tu fais ? Ce n'est pas juste !",
        "Ma couronne brille, mais elle ne m'aide pas du tout à lire ces pages…"
      ],
      defeatLine: "Je connais les nombres, mais je ne les ai jamais appris… Garde le livre. Les Pelotes et le savoir ne m'appartiennent pas, je crois. Tu voudrais bien m'apprendre ?"
    }
  };

  // Badges are saved by id. Table badges ("table-n") without an entry are named "Table de n maîtrisée".
  // Story badges are given by the quest that names them in its badge field.
  const badges = {
    "table-2": { name: "{Apprenti Chat|Apprentie Chatte}", maxHp: 5 },
    "table-3": { name: "Griffe Affûtée", crit: 1 },
    "table-4": { name: "Esprit Vif", reroll: true },
    "table-10": { name: "{Maître|Maîtresse} des Tables", discount: 0.1 },
    champion: { name: "{Petit champion|Petite championne}" },
    mechanic: { name: "{Petit mécanicien|Petite mécanicienne}" },
    savior: { name: "{Sauveur|Sauveuse} du village" },
    guardian: { name: "{Gardien|Gardienne} de l'Arbre à Chat" },
    "collines-inventor": { name: "{Petit inventeur|Petite inventrice}" },
    "foret-friend": { name: "{Ami|Amie} de la Forêt" },
    "montagnes-builder": { name: "{Petit bâtisseur|Petite bâtisseuse}" },
    "bibliotheque-heritage": { name: "{Héritier|Héritière} d'Ariane" }
  };

  // Portraits of villagers who are neither keepers nor merchants, by conversation speaker.
  const villagerPortraits = {
    "Biscotte la boulangère": "assets/visuel/game/pnj/pnj-biscotte.webp",
    "Dame Sépia": "assets/visuel/game/pnj/pnj-dame-sepia.webp",
    "Docteur Ronron": "assets/visuel/game/pnj/pnj-docteur-ronron.webp",
    "Filou le renard": "assets/visuel/game/pnj/pnj-filou.webp",
    "Flocon": "assets/visuel/game/pnj/pnj-flocon.webp",
    "Gustave le meunier": "assets/visuel/game/pnj/pnj-gustave.webp",
    "Les Marmottes bâtisseuses": "assets/visuel/game/pnj/pnj-marmottes.webp",
    "Madame Page": "assets/visuel/game/pnj/pnj-madame-page.webp",
    "Maître Rocaille": "assets/visuel/game/pnj/pnj-maitre-rocaille.webp",
    "Mamie Mitaine": "assets/visuel/game/pnj/pnj-mamie-mitaine.webp",
    "Matelot Bigorneau": "assets/visuel/game/pnj/pnj-bigorneau.webp",
    "Mécano Miaou": "assets/visuel/game/pnj/pnj-mecano-miaou.webp",
    "Papi Rabot": "assets/visuel/game/pnj/pnj-papi-rabot.webp",
    "Père Sureau le jardinier": "assets/visuel/game/pnj/pnj-pere-sureau.webp",
    "Roi des Souris": "assets/visuel/game/ennemis/boss.webp",
    "Rouille-Poil": "assets/visuel/game/pnj/pnj-rouille-poil.webp",
    "Sylve la gardienne": "assets/visuel/game/pnj/pnj-sylve.webp"
  };

  // Portraits drawn looking to the left of the image; all the others look to the right.
  // The tavern stage mirrors them so that two characters always face each other.
  const leftFacingPortraits = [
    "pnj/pnj-tavernier", "pnj/pnj-professeure", "pnj/merchant-fishmonger", "pnj/pnj-madame-page", "pnj/pnj-bigorneau", "pnj/pnj-biscotte",
    "pnj/pnj-capitaine", "pnj/pnj-pere-hublot", "pnj/pnj-gustave", "pnj/pnj-sylve", "pnj/pnj-pere-sureau", "ennemis/boss",
    "atlas-metiers/planche-01-haut-droite-mage", "atlas-metiers/planche-01-bas-droite-guerrier-a-la-hache",
    "atlas-metiers/planche-02-haut-droite-clerc", "atlas-metiers/planche-02-bas-droite-chevalier"
  ].map(function (name) { return "assets/visuel/game/" + name + ".webp"; });

  // Carnet du héros: each entry appears once its condition is met.
  // when: { quest } claimed, { table } won, { dungeon } completed, { met } a conversation with that speaker heard.
  const notebook = [
    { id: "stories", title: "Les histoires", icon: "📖", entries: [
      { when: { quest: "find-yarn" }, title: "{Un nouveau héros|Une nouvelle héroïne}", text: "J'ai rapporté la pelote porte-bonheur au Tavernier Moustache. Les portes de l'Arbre à Chat se sont ouvertes : mon aventure commence !" },
      { when: { quest: "first-hideouts" }, title: "Les premières cachettes", text: "Avec la table de 2, j'ai débusqué les souris de leurs premières cachettes." },
      { when: { quest: "garden-croquettes" }, title: "Les croquettes du jardin", text: "La Pie chapardeuse cachait les croquettes de Mina au Jardin des Croquettes. Elles sont rentrées à la maison." },
      { when: { quest: "master-table" }, title: "Le secret de la Professeure", text: "J'ai complété le vieux tableau à moitié effacé de Miaouline. Les anciens apprenaient les tables pour tout construire." },
      { when: { quest: "forgotten-gears" }, title: "Les mécanismes oubliés", text: "Grâce à la table de 4, l'ancienne machine de Brindille tourne de nouveau." },
      { when: { quest: "mouse-king" }, title: "Le Roi des Souris", text: "J'ai battu le Roi des Souris. Petit, personne ne le remarquait ; il voulait que tout le monde l'admire. Il a rendu une partie des Pelotes, mais il garde sa couronne." },
      { when: { quest: "tree-guardian" }, title: "{Gardien|Gardienne} de l'Arbre à Chat", text: "Trois passages dans l'Arbre à Chat : les souris savent maintenant qui veille sur le village." },
      { when: { quest: "port-pearl" }, title: "Le phare éteint", text: "Au Port des Moustaches, la Pelote du phare a disparu. J'ai rapporté une perle nacrée à Bernique pour sa soupe des marins." },
      { when: { quest: "port-crab" }, title: "La cabine du mousse", text: "Le Crabe pinceur a quitté la vieille cabine de Matelot Bigorneau. Les anciens marins calculaient leurs provisions pour chaque voyage." },
      { when: { quest: "port-seagull" }, title: "La voleuse de cuillères", text: "Dans le nid de la Mouette rieuse : des cuillères, des boutons, des bijoux… Bernique a retrouvé ses cuillères." },
      { when: { quest: "port-captain" }, title: "Le phare rallumé", text: "Pince-d'Or faisait briller son trésor avec la Pelote du phare. Vaincu, il a compris qu'elle était plus utile là-haut. Le phare brille de nouveau !" },
      { when: { quest: "collines-wings" }, title: "Le moulin silencieux", text: "Aux Collines des Moulins, j'ai rapporté à Gustave une grande roue dentée. Une roue en fait tourner une autre : c'est le secret des vieilles machines." },
      { when: { quest: "collines-mulots" }, title: "Les souris bricoleuses", text: "Les Mulots Tournevis prenaient les pièces des ateliers pour le Roi des Souris. Rouille-Poil, une souris bricoleuse, m'a montré leurs cachettes." },
      { when: { quest: "collines-plans" }, title: "Les pièces disparues", text: "Avec la table de 8, Mécano Miaou et moi avons compris les plans des Mulots. Leurs inventions sont drôlement bien pensées !" },
      { when: { quest: "collines-boss" }, title: "Le Grand Grincheux", text: "Le vieux moulinier avait peur qu'on abîme son moulin. Quand il a compris que je voulais le réparer, il m'a montré sa salle secrète." },
      { when: { quest: "foret-path" }, title: "Le chemin des racines", text: "Sylve, la gardienne de la Forêt Interdite, m'a ouvert les anciens passages. La forêt n'est pas dangereuse : il faut seulement respecter ses chemins." },
      { when: { quest: "foret-seeds" }, title: "Les graines oubliées", text: "J'ai retrouvé les graines anciennes du Jardin Oublié. Les anciens jardiniers connaissaient tous les cycles de la nature." },
      { when: { quest: "foret-bridge" }, title: "Le pont des anciens", text: "Avec la table de 9, j'ai compris les mesures des bâtisseurs. Le pont des racines tient de nouveau." },
      { when: { quest: "foret-boss" }, title: "Le Sanctuaire des Racines", text: "Le Gardien Mousseux croyait que je voulais voler ses trésors. Il a compris que je cherchais le savoir des anciens, et m'a confié la Pelote des jardins." },
      { when: { quest: "montagnes-plans" }, title: "Le village suspendu", text: "Aux Montagnes des Bâtisseurs, le vieux pont s'était effondré. J'ai retrouvé ses plans dans une cabane, au bout du Sentier en Lacets." },
      { when: { quest: "montagnes-bridge" }, title: "Le passage des hauteurs", text: "Avec la table de 9, le pont est reconstruit. Ses plans avaient été dessinés par un célèbre bâtisseur, un ami d'Ariane !" },
      { when: { quest: "montagnes-quarry" }, title: "Les pierres des anciens", text: "À la Carrière Oubliée, chaque pierre avait la bonne taille. Beaucoup d'ouvrages du royaume suivent les mêmes principes." },
      { when: { quest: "montagnes-boss" }, title: "La Forteresse des Sommets", text: "Rocambole croyait que je voulais voler les plans anciens. Il a compris que je voulais apprendre, et il m'a parlé de la Grande Bibliothèque." },
      { when: { quest: "bibliotheque-pages" }, title: "Les pages dispersées", text: "Dans la Grande Bibliothèque, chaque salle raconte un métier. Bâtisseurs, artisans, jardiniers, alchimistes : tous utilisaient les mêmes tables." },
      { when: { quest: "bibliotheque-book" }, title: "Le livre incomplet", text: "Le Ver gourmand grignotait les cartes des navigateurs. Le livre est presque complet, mais Ariane a caché la dernière page elle-même." },
      { when: { quest: "bibliotheque-secret" }, title: "Le secret d'Ariane", text: "Dans sa salle secrète, Ariane a laissé une lettre : les Pelotes n'étaient pas des trésors, et le Livre des Multiplications est pour tout le monde." },
      { when: { quest: "bibliotheque-boss" }, title: "Le dernier fil", text: "Le Roi des Souris voulait le livre pour devenir le plus savant des rois. Mais posséder des pages ne suffit pas : il faut apprendre. Il a accepté que je l'aide." },
      { when: { quest: "bibliotheque-boss" }, title: "La Fête des étoiles", text: "Le village a retrouvé sa lumière, et la Fête des étoiles recommence. Même le Roi des Souris est invité. Le plus beau des savoirs est celui que l'on transmet." }
    ] },
    { id: "tables", title: "Les tables", icon: "🧮", entries: [
      { when: { table: 2 }, title: "Table de 2 : le premier cahier des anciens", text: "Un petit cahier où les anciens notaient leurs premiers calculs.", tip: "Multiplier par 2, c'est doubler : 2 × 7, c'est 7 + 7." },
      { when: { table: 3 }, title: "Table de 3 : les motifs des artisans", text: "Les artisans répétaient leurs motifs par groupes de trois.", tip: "Pour × 3, double puis ajoute encore une fois : 3 × 6 = 12 + 6 = 18." },
      { when: { table: 4 }, title: "Table de 4 : les plans des premiers mécanismes", text: "Des roues à quatre dents, dessinées avec soin.", tip: "Multiplier par 4, c'est doubler deux fois : 4 × 7 → 14 → 28." },
      { when: { table: 5 }, title: "Table de 5 : le carnet des navigateurs", text: "Les marins comptaient leurs provisions par paquets de cinq.", tip: "Les résultats de la table de 5 finissent toujours par 0 ou par 5." },
      { when: { table: 6 }, title: "Table de 6 : les techniques des constructeurs de bateaux", text: "Six planches par rangée, et le bateau tient la mer.", tip: "6 fois, c'est 5 fois plus une fois : 6 × 7 = 35 + 7 = 42." },
      { when: { table: 7 }, title: "Table de 7 : les secrets des engrenages", text: "Des engrenages qui tournent ensemble, dent après dent.", tip: "Retiens 7 × 8 = 56 : les chiffres 5, 6, 7, 8 se suivent !" },
      { when: { table: 8 }, title: "Table de 8 : les connaissances des jardiniers anciens", text: "Des rangées de huit plants, bien espacées.", tip: "Multiplier par 8, c'est doubler trois fois : 8 × 6 → 12 → 24 → 48." },
      { when: { table: 9 }, title: "Table de 9 : les plans des grands bâtisseurs", text: "Les bâtisseurs calculaient chaque pierre de leurs ponts.", tip: "9 fois, c'est 10 fois moins une fois : 9 × 7 = 70 − 7 = 63." },
      { when: { table: 10 }, title: "Table de 10 : les dernières archives d'Ariane", text: "Quelques lignes de la main d'Ariane, la Grande Tricoteuse.", tip: "Multiplier par 10, c'est ajouter un zéro à droite : 10 × 7 = 70." }
    ] },
    { id: "discoveries", title: "Les découvertes", icon: "🗺️", entries: [
      { when: { quest: "find-yarn" }, title: "L'Arbre à Chat", text: "Un arbre immense plein de salles, de couloirs et de cachettes de souris." },
      { when: { quest: "garden-croquettes" }, title: "Le Jardin des Croquettes", text: "D'anciennes plantations en rangées bien alignées, au pied de l'arbre." },
      { when: { quest: "mouse-king" }, title: "Le Trésor Royal", text: "Le trésor du Roi cachait des pages très anciennes du Livre des Multiplications." },
      { when: { table: 5 }, title: "Le Port des Moustaches", text: "Un grand port de pêcheurs, ses marchands, sa Taverne du Phare et son grand phare." },
      { when: { dungeon: "crique" }, title: "La Crique des Moustaches", text: "Derrière le port : la Grotte aux Perles, une cabine échouée, la falaise de la Mouette et la grotte de Pince-d'Or." },
      { when: { quest: "port-captain" }, title: "La lisière de la Forêt Interdite", text: "Depuis le phare rallumé, on aperçoit au loin une forêt sombre. Un jour, peut-être…" },
      { when: { quest: "port-captain" }, title: "Le Grand Thon", text: "Un navire disparu près des récifs, chargé de pièces mécaniques et de plans d'inventions." },
      { when: { dungeon: "grand-thon" }, title: "L'Épave du Grand Thon", text: "Un ancien navire marchand échoué près des récifs, avec ses caisses, ses engrenages et ses documents oubliés." },
      { when: { quest: "epave-mechanism" }, title: "Le plan de la machine", text: "Un ancien plan signé par un inventeur du royaume : le premier plan complet d'une machine ancienne." },
      { when: { quest: "epave-octave" }, title: "Une piste vers les Collines", text: "Les documents d'Octave parlent des machines d'Ariane et mènent vers les Collines des Moulins." },
      { when: { dungeon: "grand-thon" }, title: "Les Collines des Moulins", text: "Le berceau des inventeurs. Les moulins y faisaient tourner les ateliers, mais ils sont arrêtés depuis la disparition des Pelotes." },
      { when: { dungeon: "collines-moulin" }, title: "Le Moulin des Engrenages", text: "Un grand moulin plein de roues dentées, de courroies et de meules, avec une salle secrète en son cœur." },
      { when: { quest: "collines-boss" }, title: "Le plan du Grand Moulin", text: "Le plan complet du moulin, avec des notes sur les ponts de racines et les escaliers de la Forêt Interdite." },
      { when: { dungeon: "collines-moulin" }, title: "La Forêt Interdite", text: "Une forêt très ancienne où les arbres poussent autour des ruines. Certains ouvrages sont cachés sous les racines." },
      { when: { dungeon: "foret-sanctuaire" }, title: "Le Sanctuaire des Racines", text: "Un sanctuaire construit autour d'un arbre immense, avec un pont de racines et un escalier de pierre." },
      { when: { quest: "foret-bridge" }, title: "Les Radicelles", text: "Les petites créatures des racines entretiennent les ponts. Ce sont elles, les lumières étranges entre les arbres." },
      { when: { quest: "foret-boss" }, title: "Une carte vers les Montagnes", text: "Une très vieille carte trouvée dans le Grand Arbre mène aux Montagnes des Bâtisseurs, où Ariane serait allée." },
      { when: { dungeon: "foret-sanctuaire" }, title: "Les Montagnes des Bâtisseurs", text: "Un village construit sur plusieurs niveaux de montagne, avec ses ponts, ses escaliers et ses ateliers de pierre." },
      { when: { dungeon: "montagnes-ouvrages" }, title: "Les Grands Ouvrages", text: "Un chemin de montagne qui passe par le Pont Suspendu et la Carrière Oubliée, jusqu'à la Forteresse des Sommets." },
      { when: { quest: "montagnes-quarry" }, title: "Une page rare", text: "Dans la carrière, une page rare du Livre des Multiplications : les plans des grands bâtisseurs." },
      { when: { quest: "montagnes-boss" }, title: "La Grande Bibliothèque", text: "Rocambole l'a dit : les archives les plus importantes du royaume y sont gardées. J'ai aussi rapporté une dernière série de documents sur Ariane." },
      { when: { dungeon: "bibliotheque-archives" }, title: "La Grande Bibliothèque", text: "Le lieu le plus important de l'histoire : les plans, les recettes et les inventions de toutes les générations y sont conservés." },
      { when: { quest: "bibliotheque-secret" }, title: "La Salle Secrète d'Ariane", text: "Une petite salle cachée derrière les cartes des navigateurs, couverte de dessins de la Grande Tricoteuse, de plans et de symboles." },
      { when: { quest: "bibliotheque-papyrus" }, title: "Le livre de recettes de Papyrus", text: "Le grimoire du grand apothicaire d'autrefois, avec sa Potion de Ronronnement. Docteur Ronron est aux anges !" }
    ] },
    { id: "characters", title: "Les personnages", icon: "🐱", entries: [
      { when: { met: "Tavernier Moustache" }, title: "Tavernier Moustache", text: "Il tient la taverne du village et connaît toutes les histoires de l'Arbre à Chat." },
      { when: { met: "Professeure Miaouline" }, title: "Professeure Miaouline", text: "La maîtresse du village. Elle aide à apprendre les tables avec patience." },
      { when: { met: "Mina la poissonnière" }, title: "Mina la poissonnière", text: "Elle vend du poisson et des potions. La Pie lui volait ses croquettes." },
      { when: { met: "Brindille la forgeronne" }, title: "Brindille la forgeronne", text: "Elle forge les griffes et les boucliers. Pour elle, il faut toujours réfléchir avant de frapper." },
      { when: { met: "Milo le tricoteur" }, title: "Milo le tricoteur", text: "Il tricote des pelotes et tient l'Atelier des Mosaïques." },
      { when: { met: "Mamie Mitaine" }, title: "Mamie Mitaine", text: "La doyenne du village. Elle se souvient du temps où les Pelotes brillaient." },
      { when: { met: "Biscotte la boulangère" }, title: "Biscotte la boulangère", text: "Elle prépare les petits pains et les croquettes au poisson de tout le village." },
      { when: { met: "Docteur Ronron" }, title: "Docteur Ronron", text: "L'apothicaire du village, un peu distrait, qui adore les vieilles recettes." },
      { when: { met: "Madame Page" }, title: "Madame Page", text: "La bibliothécaire. Chaque livre contient un secret ; encore faut-il savoir le lire !" },
      { when: { met: "Capitaine Barbe-Grise" }, title: "Capitaine Barbe-Grise", text: "Le vieux capitaine du Port des Moustaches. Il connaît tous les navires." },
      { when: { met: "Bernique la marchande" }, title: "Bernique la marchande", text: "Elle tient le Comptoir du Port et prépare une soupe spéciale pour les marins." },
      { when: { met: "Matelot Bigorneau" }, title: "Matelot Bigorneau", text: "Un jeune marin qui était mousse autrefois. Il adore les histoires de navires." },
      { when: { met: "Père Hublot" }, title: "Père Hublot", text: "Le vieux mousse du Grand Thon. Il garde un hublot du navire et connaît toutes ses histoires." },
      { when: { quest: "epave-octave" }, title: "Octave le Gardien", text: "Un grand poulpe qui protège l'épave. Il n'est pas méchant : il veut seulement que le navire reste en paix." },
      { when: { quest: "mouse-king" }, title: "Le Roi des Souris", text: "Il a volé les Pelotes pour qu'on le remarque enfin. Vaincu, il garde sa couronne et s'est enfui." },
      { when: { quest: "port-captain" }, title: "Le Capitaine Pince-d'Or", text: "Un crabe qui aimait faire briller son trésor. Il a rendu la Pelote du phare." },
      { when: { met: "Papi Rabot" }, title: "Papi Rabot", text: "Le charpentier du village, un vieux chat très calme. Une bonne maison, ça commence par de bonnes mesures !" },
      { when: { met: "Gustave le meunier" }, title: "Gustave le meunier", text: "Le meunier des Collines. Il rêvait de revoir tourner le Grand Moulin." },
      { when: { met: "Rouille-Poil" }, title: "Rouille-Poil", text: "Une souris bricoleuse qui ne travaille pas pour le Roi. Elle ramasse les vieilles pièces pour les réparer." },
      { when: { met: "Mécano Miaou" }, title: "Mécano Miaou", text: "Un inventeur qui collectionne les rouages et les ressorts. Pour lui, tout est une question de rouages !" },
      { when: { quest: "collines-boss" }, title: "Le Grand Grincheux", text: "Un vieux moulinier très grognon. Il avait peur qu'on casse son moulin, mais il aime surtout les machines bien réparées." },
      { when: { met: "Sylve la gardienne" }, title: "Sylve la gardienne", text: "Elle protège les anciens chemins de la Forêt Interdite et connaît tous ses passages." },
      { when: { met: "Père Sureau le jardinier" }, title: "Père Sureau le jardinier", text: "Un vieux jardinier qui connaît les saisons par cœur. Il prépare une très bonne tisane de tilleul." },
      { when: { met: "Filou le renard" }, title: "Filou le renard", text: "Un renard qui collectionne les graines de la forêt. Son flair trouve tout, mais ses poches aussi !" },
      { when: { quest: "foret-boss" }, title: "Le Gardien Mousseux", text: "Une créature de mousse et de feuilles qui protège le sanctuaire. Elle n'est pas méchante : elle a peur pour ses trésors." },
      { when: { met: "Maître Rocaille" }, title: "Maître Rocaille", text: "Un vieux tailleur de pierre qui tient le Refuge des Cimes. Il connaît chaque pierre de la montagne." },
      { when: { met: "Flocon" }, title: "Flocon", text: "Une chèvre des montagnes qui saute de rocher en rocher. Elle ne quitte jamais sa clochette." },
      { when: { met: "Les Marmottes bâtisseuses" }, title: "Les Marmottes bâtisseuses", text: "Elles creusent, portent et empilent toute la journée, puis partagent un grand goûter." },
      { when: { quest: "montagnes-boss" }, title: "Rocambole le Gardien", text: "Un énorme bouquetin qui protège la Forteresse des Sommets. Têtu, mais pas méchant : il voulait seulement sauver les plans anciens." },
      { when: { met: "Dame Sépia" }, title: "Dame Sépia", text: "La mystérieuse gardienne des archives de la Grande Bibliothèque. Sa famille veille sur les livres depuis l'époque d'Ariane." },
      { when: { quest: "bibliotheque-boss" }, title: "Le Roi des Souris, élève de Miaouline", text: "Il connaissait les nombres sans les avoir appris. Il a enfin compris que le savoir se partage, et il va en classe… à condition que personne ne se moque de lui !" }
    ] },
    { id: "pelotes", title: "Les Pelotes", icon: "🧶", entries: [
      { when: { quest: "mouse-king" }, title: "Les Pelotes du village", text: "Une partie des Pelotes Étoilées est rentrée au village. La légende dit que la Grande Tricoteuse les a découvertes et que leur énergie aidait les inventions des anciens." },
      { when: { quest: "port-captain" }, title: "La Pelote du phare", text: "Elle alimente la grande lanterne du port. Sans elle, les marins devaient se fier à leur seule expérience." },
      { when: { quest: "collines-boss" }, title: "La Pelote Bleue", text: "Elle anime les mécanismes. Dans le Grand Moulin, elle faisait tourner toutes les roues à la fois." },
      { when: { quest: "foret-boss" }, title: "La Pelote des jardins", text: "Une Pelote Étoilée liée à la croissance. Près d'elle, les graines germent et les fleurs poussent plus vite." },
      { when: { quest: "montagnes-boss" }, title: "La Pelote de la forteresse", text: "Elle faisait tourner les mécanismes de la Forteresse des Sommets. Les bâtisseurs la réglaient avec des calculs très précis." },
      { when: { quest: "bibliotheque-secret" }, title: "La Pelote Argentée", text: "Elle éclairait autrefois la Grande Bibliothèque. Sa lumière fait apparaître les inscriptions cachées." },
      { when: { quest: "bibliotheque-boss" }, title: "Le véritable héritage", text: "Ariane n'a jamais voulu que les Pelotes deviennent des trésors. Elle les a confiées aux habitants pour les aider à réaliser leurs projets, ensemble." }
    ] }
  ];

  // Morceaux du jukebox des tavernes, par famille. trackId : un morceau de src/sound/soundtracks/, qui fournit le titre.
  // villageId : le morceau n'apparaît qu'une fois ce village ouvert.
  const jukebox = [
    { name: "Les villages", tracks: [
      { trackId: "village", icon: "🏡", text: "Village des Chatons" },
      { trackId: "port", icon: "⛵", text: "Port des Moustaches", villageId: "port" },
      { trackId: "grand-thon", icon: "🚢", text: "Épave du Grand Thon", villageId: "grand-thon" },
      { trackId: "collines", icon: "🌾", text: "Collines des Moulins", villageId: "collines" },
      { trackId: "foret", icon: "🌲", text: "Forêt Interdite", villageId: "foret" },
      { trackId: "montagnes", icon: "⛰️", text: "Montagnes des Bâtisseurs", villageId: "montagnes" },
      { trackId: "bibliotheque", icon: "📖", text: "Grande Bibliothèque", villageId: "bibliotheque" },
      { trackId: "boutique", icon: "🧺", text: "Les boutiques" },
      { trackId: "classe", icon: "🎓", text: "La salle de classe" },
      { trackId: "voyage", icon: "🗺️", text: "La carte du royaume" }
    ] },
    { name: "Les tavernes", tracks: [
      { trackId: "taverne-chatons", icon: "🏡", text: "Taverne des Pelotes" },
      { trackId: "taverne-port", icon: "⛵", text: "Taverne du Phare", villageId: "port" },
      { trackId: "taverne-grand-thon", icon: "🚢", text: "Cabane du Hublot", villageId: "grand-thon" },
      { trackId: "taverne-collines", icon: "🌾", text: "Taverne du Moulin", villageId: "collines" },
      { trackId: "taverne-foret", icon: "🌲", text: "Refuge des Racines", villageId: "foret" },
      { trackId: "taverne-montagnes", icon: "⛰️", text: "Refuge des Cimes", villageId: "montagnes" },
      { trackId: "taverne-bibliotheque", icon: "📖", text: "Salle des Archives", villageId: "bibliotheque" }
    ] },
    { name: "Les donjons", tracks: [
      { trackId: "donjon", icon: "🏰", text: "L'Arbre à Chat" },
      { trackId: "donjon-port", icon: "🦀", text: "La Crique des Moustaches", villageId: "port" },
      { trackId: "donjon-grand-thon", icon: "🐙", text: "L'Épave du Grand Thon", villageId: "grand-thon" },
      { trackId: "donjon-collines", icon: "⚙️", text: "Le Moulin des Engrenages", villageId: "collines" },
      { trackId: "donjon-foret", icon: "🍄", text: "Le Sanctuaire des Racines", villageId: "foret" },
      { trackId: "donjon-montagnes", icon: "🔨", text: "Les Grands Ouvrages", villageId: "montagnes" },
      { trackId: "donjon-bibliotheque", icon: "🗝️", text: "Les Archives de la Grande Tricoteuse", villageId: "bibliotheque" },
      { trackId: "combat", icon: "⚔️", text: "Les combats" },
      { trackId: "gardien", icon: "👑", text: "Les gardiens des donjons" }
    ] },
    { name: "Les mini-jeux", tracks: [
      { trackId: "taverne", icon: "🍲", text: "Le Restaurant des Moustaches" },
      { trackId: "cargaison", icon: "🧶", text: "La Cargaison de Pelotes" },
      { trackId: "livraison", icon: "📦", text: "La Livraison de croquettes" },
      { trackId: "cartes", icon: "🎴", text: "La partie de cartes" },
      { trackId: "forge", icon: "🔥", text: "La Forge de Brindille" },
      { trackId: "enigmes", icon: "🕵️", text: "Le Salon des Énigmes" },
      { trackId: "croquettes", icon: "🥣", text: "La Pluie de Croquettes" },
      { trackId: "atelier", icon: "🐭", text: "L'Atelier des Mosaïques" }
    ] }
  ];

  root.GameData = { allies: allies, skills: skills, characters: characters, rooms: rooms, dungeons: dungeons, items: items, shops: shops, villages: villages, classroom: classroom, lessons: lessons, workshop: workshop, quay: quay, post: post, silo: silo, salon: salon, house: house, jukebox: jukebox, quests: quests, conversations: conversations, enemies: enemies, badges: badges, notebook: notebook, villagerPortraits: villagerPortraits, leftFacingPortraits: leftFacingPortraits };
  if (typeof module !== "undefined" && module.exports) module.exports = root.GameData;
})(typeof globalThis !== "undefined" ? globalThis : this);
