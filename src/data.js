(function (root) {
  "use strict";

  // Un identifiant par métier : les noms sont accordés au genre, pas les identifiants.
  const JOB_IDS = ["epeiste", "mage", "archer", "guerrier", "alchimiste", "clerc", "voleur", "chevalier"];

  const characters = [
    { id: "cat-01", name: "{Chaton|Chatonne} 1", jobName: "Épéiste", jobImage: "planche-01-haut-gauche-epeiste.png", jobDescription: "Aime se lancer dans l'aventure." },
    { id: "cat-02", name: "{Chaton|Chatonne} 2", jobName: "Mage", jobImage: "planche-01-haut-droite-mage.png", jobDescription: "Rêve de découvrir les mystères." },
    { id: "cat-03", name: "{Chaton|Chatonne} 3", jobName: "{Archer|Archère}", jobImage: "planche-01-bas-gauche-archer.png", jobDescription: "Observe les chemins avant de partir." },
    { id: "cat-04", name: "{Chaton|Chatonne} 4", jobName: "{Guerrier|Guerrière} à la hache", jobImage: "planche-01-bas-droite-guerrier-a-la-hache.png", jobDescription: "Toujours {prêt|prête} à aider ses amis." },
    { id: "cat-05", name: "{Chaton|Chatonne} 5", jobName: "Alchimiste", jobImage: "planche-02-haut-gauche-alchimiste.png", jobDescription: "Collectionne fioles et idées." },
    { id: "cat-06", name: "{Chaton|Chatonne} 6", jobName: "Clerc", jobImage: "planche-02-haut-droite-clerc.png", jobDescription: "Encourage ses amis à continuer." },
    { id: "cat-07", name: "{Chaton|Chatonne} 7", jobName: "{Voleur éclaireur|Voleuse éclaireuse}", jobImage: "planche-02-bas-gauche-voleur-eclaireur.png", jobDescription: "Repère les passages cachés." },
    { id: "cat-08", name: "{Chaton|Chatonne} 8", jobName: "{Chevalier|Chevalière}", jobImage: "planche-02-bas-droite-chevalier.png", jobDescription: "Protège les pelotes du royaume." }
  ].map(function (character, index) {
    character.jobId = JOB_IDS[index];
    character.image = "assets/visuel/concept/card/card_player_" + String(index + 1).padStart(2, "0") + ".jpg";
    character.jobImage = "assets/visuel/game/atlas-metiers/" + character.jobImage;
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
    { id: 40, dungeon: "grand-thon", name: "Entrée du Grand Thon", x: 0, y: 0, doors: ["east"], icon: "🚢", kind: "start", description: "Une coque cassée laisse entrer la lumière dans le navire englouti." },
    { id: 41, dungeon: "grand-thon", name: "Cale aux Caisses", x: 1, y: 0, doors: ["west", "east"], icon: "📦", kind: "quiz", description: "Réponds au défi de multiplication pour dégager une caisse et gagner des pièces." },
    { id: 42, dungeon: "grand-thon", name: "Pont des Cordages", x: 2, y: 0, doors: ["west", "south"], icon: "🪢", kind: "passage", description: "Des cordages pendent entre les mâts brisés." },
    { id: 43, dungeon: "grand-thon", name: "Atelier du Mousse", x: 2, y: 1, doors: ["north", "east"], icon: "🔧", kind: "quest", description: "Les vieux outils du mousse sont rangés sur l'établi. Prouve ta maîtrise d'une table pour gagner un badge." },
    { id: 44, dungeon: "grand-thon", afterQuest: "epave-crates", name: "Galerie des Crabes", x: 3, y: 1, doors: ["west", "north", "east"], icon: "🦀", kind: "fight", enemy: "crab", description: "Un crabe pinceur veille sur les caisses de la galerie." },
    { id: 45, dungeon: "grand-thon", afterQuest: "epave-crates", name: "Salle des Engrenages", x: 3, y: 0, doors: ["south", "east"], icon: "⚙️", kind: "passage", description: "De grands engrenages rouillés dorment dans la salle, prêts à ouvrir les cales." },
    { id: 46, dungeon: "grand-thon", afterQuest: "epave-crates", name: "Salle des Plans", x: 4, y: 0, doors: ["west", "south"], icon: "📐", kind: "quiz", description: "Des plans d'inventions sont punaisés aux cloisons. Réponds au défi pour en gagner des pièces." },
    { id: 47, dungeon: "grand-thon", afterQuest: "epave-crates", name: "Cale Noyée", x: 4, y: 1, doors: ["north", "west", "south"], icon: "🕊️", kind: "fight", enemy: "seagull", description: "Une mouette a fait son nid parmi les cordages de la cale." },
    { id: 48, dungeon: "grand-thon", afterQuest: "epave-mechanism", name: "Repaire d'Octave", x: 4, y: 2, doors: ["north", "west"], icon: "🐙", kind: "boss", enemy: "octopus", description: "Octave le Gardien a élu domicile dans les profondeurs du navire." },
    { id: 49, dungeon: "grand-thon", afterQuest: "epave-mechanism", name: "Cabine du Capitaine", x: 3, y: 2, doors: ["east"], icon: "🧭", kind: "victory", description: "Les documents du Grand Thon sont enfin là : le savoir des anciens est sauvé !" },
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
    // Donjon de l'arc 3, pas encore relié à un village : voir docs/ROADMAP.md (J4).
    "grand-thon": {
      id: "grand-thon", name: "L'Épave du Grand Thon", icon: "🚢", kicker: "Donjon dans l'Épave du Grand Thon", entranceRoomId: 40,
      intro: "La coque du Grand Thon s'ouvre sur les profondeurs : retrouve les caisses et les plans.",
      winnerTitle: "Les plans du Grand Thon sont sauvés !", winnerText: "a retrouvé les documents du navire. Octave le Gardien a accepté de laisser passer."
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
  // Ils arrivent quand le chapitre est accepté et repartent quand il est réclamé. Textes provisoires, à relire.
  const allies = {
    "first-hideouts": {
      id: "madame-page", name: "Madame Page", icon: "📚", role: "Calcul", context: "calcul", effect: "hint",
      abilityName: "Indice de lecture", description: "Donne le nombre de dizaines du résultat pour le calcul en cours.",
      joinText: "Madame Page ajuste ses lunettes : « Je t'accompagne pour cette quête. Si un calcul te résiste, je te soufflerai un indice. »",
      leaveText: "Madame Page referme son livre : « Beau travail ! Je retourne à mes étagères. »"
    },
    "garden-croquettes": {
      id: "biscotte", name: "Biscotte la boulangère", icon: "🥖", role: "Combat", context: "combat", effect: "heal", amount: 25,
      abilityName: "Petit pain réconfortant", description: "Rend 25 PV pendant un combat.",
      joinText: "Biscotte sort un petit pain tout chaud : « Je viens avec toi, avec des petits pains pour reprendre des forces ! »",
      leaveText: "Biscotte essuie ses mains sur son tablier : « Les croquettes sont sauvées ! Je retourne à mon four. »"
    },
    "master-table": {
      id: "mamie-mitaine", name: "Mamie Mitaine", icon: "🧶", role: "Calcul", context: "calcul", effect: "second-chance",
      abilityName: "Maille rattrapée", description: "Une mauvaise réponse ne coûte rien sur le calcul en cours.",
      joinText: "Mamie Mitaine sourit : « Je tricote toujours en comptant. Si tu perds une maille, je la rattraperai pour toi. »",
      leaveText: "Mamie Mitaine range ses aiguilles : « Tu comptes comme une vraie championne ou un vrai champion ! À bientôt. »"
    },
    "mouse-king": {
      id: "brindille", name: "Brindille la forgeronne", icon: "🔨", role: "Combat", context: "combat", effect: "fixed-strike", amount: 30,
      abilityName: "Coup de marteau", description: "Un coup de 30 dégâts sans calcul pendant un combat.",
      joinText: "Brindille soulève son marteau : « Le Roi des Souris ne me fait pas peur. Je viens t'aider à le battre ! »",
      leaveText: "Brindille repose son marteau : « Le village est sauvé. Je retourne à ma forge. »"
    },
    "port-pearl": {
      id: "bigorneau", name: "Matelot Bigorneau", icon: "⚓", role: "Exploration", context: "exploration", effect: "reveal", distance: 1,
      abilityName: "Coup d'œil du matelot", description: "Révèle sur le Plan le contenu des salles voisines.",
      joinText: "Matelot Bigorneau salue : « Je connais les rochers du port comme ma poche. Je t'aiderai à repérer les salles ! »",
      leaveText: "Matelot Bigorneau range sa longue-vue : « La perle est retrouvée ! Je retourne sur le quai. »"
    },
    "port-crab": {
      id: "mina", name: "Mina la poissonnière", icon: "🐟", role: "Combat", context: "combat", effect: "heal", amount: 25,
      abilityName: "Poisson grillé", description: "Rend 25 PV pendant un combat.",
      joinText: "Mina brandit un poisson grillé : « Un combat, ça creuse ! Je viens avec de quoi te remettre d'aplomb. »",
      leaveText: "Mina remballe ses poissons : « Le crabe est calmé. Je retourne à mon étal ! »"
    },
    "port-captain": {
      id: "barbe-grise", name: "Capitaine Barbe-Grise", icon: "🏴‍☠️", role: "Combat", context: "combat", effect: "fixed-strike", amount: 30,
      abilityName: "Coup de sabre", description: "Un coup de 30 dégâts sans calcul pendant un combat.",
      joinText: "Le Capitaine Barbe-Grise tire son sabre : « Ce crabe a pris la Pelote de mon phare. Je me bats à tes côtés ! »",
      leaveText: "Le Capitaine Barbe-Grise range son sabre : « Le phare brille de nouveau. Merci, moussaillon ! »"
    },
    "epave-crates": {
      id: "pere-hublot", name: "Père Hublot", icon: "🚢", role: "Exploration", context: "exploration", effect: "reveal", distance: 1,
      abilityName: "Regard par le hublot", description: "Révèle sur le Plan le contenu des salles voisines.",
      joinText: "Père Hublot lève son vieux hublot : « Je connais cette coque par cœur. Je t'indiquerai ce qui se cache dans les salles ! »",
      leaveText: "Père Hublot sourit : « Les caisses sont retrouvées ! Je retourne à ma cabane. »"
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

  const items = [
    { id: "potion", name: "Potion de soin", price: 30, icon: "🧪", description: "Rend 20 PV.", effect: "heal", amount: 20 },
    { id: "fish", name: "Poisson grillé", price: 15, icon: "🐟", description: "Rend 10 PV.", effect: "heal", amount: 10 },
    { id: "yarn", name: "Pelote de laine", price: 20, icon: "🧶", description: "Rend 15 PV.", effect: "heal", amount: 15 },
    { id: "collar", name: "Collier magique", price: 50, icon: "💎", description: "+1 au dé de critique (maximum 6).", effect: "crit", amount: 1 },
    { id: "claw", name: "Griffe acérée", price: 40, icon: "🐾", description: "Ajoute 1d6 aux dés d'attaque.", effect: "attackDie", amount: 1 },
    { id: "shield", name: "Bouclier en carton", price: 25, icon: "🛡️", description: "Réduit les dégâts subis de 5 PV.", effect: "defense", amount: 5 },
    { id: "soup", name: "Soupe de la mer", price: 35, icon: "🍲", description: "Rend 30 PV.", effect: "heal", amount: 30 },
    { id: "shell", name: "Coquille solide", price: 45, icon: "🐚", description: "Réduit les dégâts subis de 8 PV.", effect: "defense", amount: 8 }
  ];

  const shops = [
    { id: "fishmonger", name: "Boutique à Poissons", merchant: "Mina la poissonnière", icon: "🐟", description: "De quoi reprendre des forces.", greeting: "Bienvenue ! J'ai préparé de bons poissons et des potions pour ton aventure.", portrait: "assets/visuel/game/pnj/merchant-fishmonger.png", itemIds: ["potion", "fish"] },
    { id: "yarnshop", name: "Atelier de Pelotes", merchant: "Milo le tricoteur", icon: "🧶", description: "Pelotes douillettes et bijoux brillants.", greeting: "Entre donc ! Mes pelotes et mes bijoux sont parfaits pour les chatons aventuriers.", portrait: "assets/visuel/game/pnj/merchant-yarnshop.png", itemIds: ["yarn", "collar"] },
    { id: "clawsmith", name: "Armurerie des Griffes", merchant: "Brindille la forgeronne", icon: "🛡️", description: "Un équipement solide pour l'aventure.", greeting: "Salut, {petit héros|petite héroïne} ! Choisis un équipement solide avant de repartir.", portrait: "assets/visuel/game/pnj/merchant-clawsmith.png", itemIds: ["claw", "shield"] },
    { id: "harbor", name: "Comptoir du Port", merchant: "Bernique la marchande", icon: "🐚", description: "Provisions de marin.", greeting: "Approche, matelot ! Rien de tel qu'une bonne soupe avant d'affronter les crabes.", portrait: "assets/visuel/game/pnj/merchant-harbor.png", itemIds: ["soup", "shell"] }
  ];

  // Each village has its tavern, its shops and its dungeon.
  // unlock: { table: n } once that table is won, or { dungeon: id } once that dungeon is completed; hint and label explain it.
  const villages = [
    {
      id: "chatons", name: "Village des Chatons", shortName: "Village", icon: "🏠", travelIcon: "🏡", dungeonId: "arbre",
      shopIds: ["fishmonger", "yarnshop", "clawsmith"], classroom: true, workshop: true,
      marketText: "Poissons, pelotes et équipement.", welcome: "Bonjour !",
      tavern: {
        name: "La Taverne des Pelotes", keeper: "Tavernier Moustache", icon: "🍵",
        greeting: "Les voyageurs y racontent leurs aventures et affichent des quêtes.",
        portrait: "assets/visuel/game/pnj/pnj-tavernier.png"
      }
    },
    {
      id: "port", name: "Port des Moustaches", shortName: "Port", icon: "⚓", travelIcon: "⛵", dungeonId: "crique",
      shopIds: ["harbor"], classroom: false, quay: true, unlock: { table: 5, hint: "Réussis l'épreuve de la table de 5 pour embarquer.", label: "Table de 5" },
      marketText: "Soupe chaude et provisions de marin.", welcome: "Ça sent la mer !",
      tavern: {
        name: "La Taverne du Phare", keeper: "Capitaine Barbe-Grise", icon: "⚓",
        greeting: "Ici, les marins racontent leurs voyages et cherchent de l'aide.",
        portrait: "assets/visuel/game/pnj/pnj-capitaine.png"
      }
    },
    {
      id: "grand-thon", name: "Épave du Grand Thon", shortName: "Épave", icon: "🚢", travelIcon: "⛵", dungeonId: "grand-thon",
      shopIds: [], classroom: false,
      unlock: { dungeon: "crique", hint: "Rallume le phare du port pour partir à la recherche du Grand Thon.", label: "Phare rallumé" },
      marketText: "", welcome: "Ça sent le vieux bois mouillé !",
      tavern: {
        name: "La Cabane du Hublot", keeper: "Père Hublot", icon: "🚢",
        greeting: "Un vieux mousse y garde les histoires du navire et regarde la mer par son hublot.",
        portrait: "assets/visuel/game/atlas-metiers/planche-03-bas-droite-explorateur.png"
      }
    },
    // Arc 7. Portrait provisoire de Dame Sépia, en attendant le sien.
    {
      id: "bibliotheque", name: "La Grande Bibliothèque", shortName: "Bibliothèque", icon: "📚", travelIcon: "📖", dungeonId: "bibliotheque-archives",
      shopIds: [], classroom: false,
      unlock: { dungeon: "montagnes-ouvrages", hint: "Termine les grands ouvrages des Montagnes des Bâtisseurs pour rejoindre la Grande Bibliothèque.", label: "Montagnes franchies" },
      marketText: "", welcome: "Chut ! Ici, même les pages chuchotent.",
      tavern: {
        name: "La Salle des Archives", keeper: "Dame Sépia", icon: "🕯️",
        greeting: "La gardienne des archives veille sur les livres de toutes les générations et sur leurs secrets.",
        portrait: "assets/visuel/game/atlas-metiers/planche-05-haut-gauche-cartographe.png"
      }
    }
  ];

  const classroom = {
    name: "Salle de classe",
    teacher: "Professeure Miaouline",
    portrait: "assets/visuel/game/pnj/pnj-professeure.png"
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
    portrait: "assets/visuel/game/pnj/merchant-yarnshop.png",
    greeting: "Les souris du Roi se cachent dans mes anciens motifs. Mes souris alliées vont les déloger, pixel par pixel !"
  };

  // La Cargaison de Pelotes, on the port quay: the boats themselves are in src/minijeux/cargaison/rules.js.
  const quay = {
    name: "Le Quai de chargement",
    keeper: "Matelot Bigorneau",
    portrait: "assets/visuel/game/pnj/pnj-bigorneau.png",
    greeting: "Ohé, moussaillon ! Les bateaux attendent leurs pelotes. Range-les par couleur dans la cale : quand assez de pelotes se touchent, je les emballe !"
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
    { id: "tree-guardian", type: "story", chapter: 7, name: "{Gardien|Gardienne} de l'Arbre à Chat", description: "Termine l'Arbre à Chat trois jours différents pour repousser les souris.", icon: "🌳", trigger: "complete-arbre", target: 3, reward: 60, badge: "guardian" },
    { id: "port-pearl", type: "story", villageId: "port", chapter: 1, name: "Une perle pour Bernique", description: "Trouve la perle nacrée de la Grotte aux Perles, dans la crique.", icon: "🦪", trigger: "find-pearl", target: 1, reward: 25 },
    { id: "port-crab", type: "story", villageId: "port", chapter: 2, name: "Le crabe de la cabine", description: "Chasse le Crabe pinceur de la Cabine du Mousse.", icon: "🦀", trigger: "defeat-crab", target: 1, reward: 30 },
    { id: "port-seagull", type: "story", villageId: "port", chapter: 3, name: "La mouette rieuse", description: "Chasse la Mouette rieuse du Nid de Mouettes.", icon: "🕊️", trigger: "defeat-seagull", target: 1, reward: 30 },
    { id: "port-captain", type: "story", villageId: "port", chapter: 4, name: "Le phare rallumé", description: "Bats le Capitaine Pince-d'Or et rapporte la Pelote Étoilée du phare.", icon: "🗼", trigger: "defeat-captain", target: 1, reward: 70 },
    // Arc 3 : textes et récompenses provisoires, à relire (voir docs/ROADMAP.md, J4).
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
    { id: "daily-bargain", type: "daily", name: "Bonne affaire", description: "Achète un objet en réussissant le calcul du marchand.", icon: "🛍️", trigger: "bargain-success", target: 1, reward: 15 },
    { id: "daily-lesson", type: "daily", name: "Leçon du jour", description: "Réussis une épreuve de table, même en révision.", icon: "🏫", trigger: "table-success", target: 1, reward: 15 },
    { id: "daily-dungeon", type: "daily", name: "Exploration du jour", description: "Termine un donjon aujourd'hui.", icon: "🏆", trigger: "complete-dungeon", target: 1, reward: 20 },
    { id: "daily-fights", type: "daily", name: "Petit chasseur", description: "Gagne trois combats dans les donjons.", icon: "⚔️", trigger: "defeat-any", target: 3, reward: 20 },
    { id: "daily-perfect", type: "daily", name: "Sans faute", description: "Réussis une épreuve de table avec 5 bonnes réponses sur 5.", icon: "⭐", trigger: "table-perfect", target: 1, reward: 20 },
    { id: "daily-mosaic", type: "daily", name: "Mosaïque du jour", description: "Termine une mosaïque à l'Atelier des Mosaïques.", icon: "🐭", trigger: "mosaic-complete", target: 1, reward: 15 },
    { id: "daily-crab", type: "daily", villageId: "port", name: "Pinces en vue", description: "Bats un crabe pinceur dans la crique.", icon: "🦀", trigger: "defeat-crab", target: 1, reward: 15 },
    { id: "daily-cargo", type: "daily", villageId: "port", name: "Cargaison du jour", description: "Remplis la cale d'un bateau au Quai de chargement du port.", icon: "⛵", trigger: "cargo-complete", target: 1, reward: 15 },
    { id: "daily-pearl", type: "daily", villageId: "port", name: "Perle du jour", description: "Trouve la perle de la Grotte aux Perles.", icon: "🦪", trigger: "find-pearl", target: 1, reward: 15 },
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
    { id: "bibliotheque-daily-worm", type: "daily", villageId: "bibliotheque", name: "Pages protégées", description: "Chasse le Ver gourmand de la Salle des Navigateurs.", icon: "🐛", trigger: "defeat-bookworm", target: 1, reward: 20 }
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
      id: "every-night", title: "Les souris reviennent chaque nuit", icon: "🌙", unlock: { quest: "mouse-king" }, questId: "tree-guardian",
      lines: [
        { speaker: "Tavernier Moustache", text: "Eh bien, eh bien… Le Roi s'est enfui, mais les souris ont repris leurs petites habitudes ! Elles reviennent chaque nuit remettre leurs cachettes en place." },
        { speaker: "Tavernier Moustache", text: "Chaque nouvelle exploration est une occasion de devenir encore plus {fort|forte} ! Termine l'arbre trois jours différents, et les souris comprendront qui commande ici." }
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
    // Arc 3 : dialogues provisoires écrits d'après docs/lore/b_scenario.md, à réécrire ou relire.
    {
      id: "epave-welcome", villageId: "grand-thon", title: "Le navire oublié", icon: "📦", unlock: "start", questId: "epave-crates",
      lines: [
        { speaker: "Père Hublot", text: "Ohé, {moussaillon|moussaillonne} ! Moi, c'est Père Hublot. J'étais mousse sur le Grand Thon, il y a bien longtemps. Ce hublot, c'est tout ce qu'il me reste du navire." },
        { speaker: "Père Hublot", text: "Le Grand Thon avait des mécanismes pour déplacer les cargaisons. Mais les souris et les bêtes de mer ont tout dérangé à bord." },
        { speaker: "Père Hublot", text: "Des caisses d'outils, de plans et de provisions sont dispersées dans la coque. Prouve-moi que tu sais compter par six, à l'Atelier du Mousse, et je te dirai où chercher." }
      ]
    },
    {
      id: "epave-gears", villageId: "grand-thon", title: "Les rouages sous la mer", icon: "⚙️", unlock: { quest: "epave-crates" }, questId: "epave-mechanism",
      lines: [
        { speaker: "Père Hublot", text: "Bravo ! Les caisses sont retrouvées. Maintenant, il y a la Salle des Engrenages : ces grands rouages servaient à ouvrir les cales et à déplacer les marchandises." },
        { speaker: "Père Hublot", text: "Il manque des pièces à la machine. Et il y a un vieux plan, signé par un inventeur du royaume. Retourne à l'Atelier du Mousse : cette fois, c'est la table de 7 !" }
      ]
    },
    {
      id: "epave-octave", villageId: "grand-thon", title: "Le Capitaine des profondeurs", icon: "🐙", unlock: { quest: "epave-mechanism" }, questId: "epave-octave",
      lines: [
        { speaker: "Père Hublot", text: "Tu as remis la machine en état, {moussaillon|moussaillonne} ! Mais au fond du navire vit Octave, une grande pieuvre. Elle n'est pas méchante : elle protège son nouveau refuge." },
        { speaker: "Père Hublot", text: "Montre-lui que tu ne veux pas détruire le Grand Thon. Si elle te fait confiance, elle te laissera consulter les anciens documents." }
      ]
    },
    {
      id: "epave-hills", villageId: "grand-thon", title: "Vers les Collines des Moulins", icon: "🌾", unlock: { quest: "epave-octave" },
      lines: [
        { speaker: "Père Hublot", text: "Octave t'a laissé lire les documents ! Il y a un plan d'invention, et surtout une piste : les machines d'Ariane menaient vers les Collines des Moulins." },
        { speaker: "Père Hublot", text: "Les inventeurs y ont leurs ateliers, paraît-il. Un jour, il faudra aller voir, {moussaillon|moussaillonne}." }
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
    }
  ];

  const enemies = {
    mouse: { name: "Souris voleuse", hp: 30, attackDice: 2, reward: 10, rewardItem: "fish", icon: "🐭", image: "assets/visuel/game/ennemis/mouse.png", boss: false },
    magpie: { name: "Pie chapardeuse", hp: 40, attackDice: 1, attackBonus: 8, reward: 15, rewardItem: "yarn", icon: "🐦", image: "assets/visuel/game/ennemis/magpie.png", boss: false },
    boss: {
      name: "Roi des Souris", hp: 150, attackDice: 4, attackBonus: 5, reward: 80, rewardItem: "star-yarns", trophyName: "une partie des Pelotes Étoilées", icon: "👑", image: "assets/visuel/game/ennemis/boss.png", boss: true,
      // One line per combat round, in order, then they repeat.
      lines: [
        "Halte-là ! Qui ose entrer dans la salle royale ? Regarde comme ma couronne brille !",
        "Quand j'étais petit, personne ne me remarquait. Alors j'ai décidé d'avoir les plus beaux trésors !",
        "Ma couronne brille plus que toutes les étoiles ! Je ne rendrai jamais mes Pelotes !",
        "Tu crois que quelques multiplications vont impressionner un roi ?"
      ],
      defeatLine: "Noooon ! Les chatons qui connaissent les multiplications sont redoutables ! Bon… reprends une partie des Pelotes. Mais je garde ma couronne !"
    },
    crab: { name: "Crabe pinceur", hp: 45, attackDice: 2, attackBonus: 3, reward: 15, rewardItem: "fish", icon: "🦀", image: "assets/visuel/game/ennemis/crab.png", boss: false },
    seagull: { name: "Mouette rieuse", hp: 50, attackDice: 1, attackBonus: 10, reward: 18, rewardItem: "soup", icon: "🕊️", image: "assets/visuel/game/ennemis/seagull.png", boss: false },
    captain: { name: "Capitaine Pince-d'Or", hp: 180, attackDice: 4, attackBonus: 7, reward: 100, rewardItem: "lighthouse-yarn", trophyName: "la Pelote Étoilée du phare", icon: "🦞", image: "assets/visuel/game/ennemis/captain.png", boss: true,
      lines: ["Cette pelote est à moi ! Elle fait briller mon trésor !", "Mes pinces sont les plus puissantes de toutes les mers !"],
      defeatLine: "Bon, bon… Cette Pelote sera plus utile au phare que dans ma cachette."
    },
    octopus: { name: "Octave le Gardien", hp: 170, attackDice: 4, attackBonus: 6, reward: 100, rewardItem: "fish", trophyName: "un plan d'invention du Grand Thon", icon: "🐙", boss: true,
      // Provisoire : répliques à relire avec l'équipe.
      lines: ["Ces caisses sont à moi ! Je veille sur elles depuis que le navire a coulé.", "Je ne veux pas détruire ce navire. Je veux seulement qu'il reste en paix."],
      defeatLine: "D'accord… Tu peux regarder les documents. Mais ne touche pas aux machines !"
    },
    bookworm: { name: "Ver gourmand", hp: 55, attackDice: 2, attackBonus: 6, reward: 20, rewardItem: "potion", icon: "🐛", boss: false },
    // Le Roi des Souris revient pour l'arc final ; "boss" reste celui de l'Arbre à Chat.
    "mouse-king-final": {
      name: "Roi des Souris", hp: 200, attackDice: 4, attackBonus: 8, reward: 120, rewardItem: "ariane-last-page", trophyName: "la dernière page du Livre des Multiplications", icon: "👑", image: "assets/visuel/game/ennemis/boss.png", boss: true,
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
    "bibliotheque-heritage": { name: "{Héritier|Héritière} d'Ariane" }
  };

  // Portraits of villagers who are neither keepers nor merchants, by conversation speaker.
  const villagerPortraits = {
    "Biscotte la boulangère": "assets/visuel/game/pnj/pnj-biscotte.png",
    "Docteur Ronron": "assets/visuel/game/pnj/pnj-docteur-ronron.png",
    "Madame Page": "assets/visuel/game/pnj/pnj-madame-page.png",
    "Mamie Mitaine": "assets/visuel/game/pnj/pnj-mamie-mitaine.png",
    "Matelot Bigorneau": "assets/visuel/game/pnj/pnj-bigorneau.png",
    "Roi des Souris": "assets/visuel/game/ennemis/boss.png"
  };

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
      { when: { quest: "tree-guardian" }, title: "{Gardien|Gardienne} de l'Arbre à Chat", text: "Trois journées dans l'Arbre à Chat : les souris savent maintenant qui veille sur le village." },
      { when: { quest: "port-pearl" }, title: "Le phare éteint", text: "Au Port des Moustaches, la Pelote du phare a disparu. J'ai rapporté une perle nacrée à Bernique pour sa soupe des marins." },
      { when: { quest: "port-crab" }, title: "La cabine du mousse", text: "Le Crabe pinceur a quitté la vieille cabine de Matelot Bigorneau. Les anciens marins calculaient leurs provisions pour chaque voyage." },
      { when: { quest: "port-seagull" }, title: "La voleuse de cuillères", text: "Dans le nid de la Mouette rieuse : des cuillères, des boutons, des bijoux… Bernique a retrouvé ses cuillères." },
      { when: { quest: "port-captain" }, title: "Le phare rallumé", text: "Pince-d'Or faisait briller son trésor avec la Pelote du phare. Vaincu, il a compris qu'elle était plus utile là-haut. Le phare brille de nouveau !" },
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
      { when: { quest: "epave-octave" }, title: "Octave le Gardien", text: "Une grande pieuvre qui protège l'épave. Elle n'est pas mauvaise : elle veut seulement que le navire reste en paix." },
      { when: { quest: "mouse-king" }, title: "Le Roi des Souris", text: "Il a volé les Pelotes pour qu'on le remarque enfin. Vaincu, il garde sa couronne et s'est enfui." },
      { when: { quest: "port-captain" }, title: "Le Capitaine Pince-d'Or", text: "Un crabe qui aimait faire briller son trésor. Il a rendu la Pelote du phare." },
      { when: { met: "Dame Sépia" }, title: "Dame Sépia", text: "La mystérieuse gardienne des archives de la Grande Bibliothèque. Sa famille veille sur les livres depuis l'époque d'Ariane." },
      { when: { quest: "bibliotheque-boss" }, title: "Le Roi des Souris, élève de Miaouline", text: "Il connaissait les nombres sans les avoir appris. Il a enfin compris que le savoir se partage, et il va en classe… à condition que personne ne se moque de lui !" }
    ] },
    { id: "pelotes", title: "Les Pelotes", icon: "🧶", entries: [
      { when: { quest: "mouse-king" }, title: "Les Pelotes du village", text: "Une partie des Pelotes Étoilées est rentrée au village. La légende dit que la Grande Tricoteuse les a découvertes et que leur énergie aidait les inventions des anciens." },
      { when: { quest: "port-captain" }, title: "La Pelote du phare", text: "Elle alimente la grande lanterne du port. Sans elle, les marins devaient se fier à leur seule expérience." },
      { when: { quest: "bibliotheque-secret" }, title: "La Pelote Argentée", text: "Elle éclairait autrefois la Grande Bibliothèque. Sa lumière fait apparaître les inscriptions cachées." },
      { when: { quest: "bibliotheque-boss" }, title: "Le véritable héritage", text: "Ariane n'a jamais voulu que les Pelotes deviennent des trésors. Elle les a confiées aux habitants pour les aider à réaliser leurs projets, ensemble." }
    ] }
  ];

  root.GameData = { allies: allies, skills: skills, characters: characters, rooms: rooms, dungeons: dungeons, items: items, shops: shops, villages: villages, classroom: classroom, lessons: lessons, workshop: workshop, quay: quay, quests: quests, conversations: conversations, enemies: enemies, badges: badges, notebook: notebook, villagerPortraits: villagerPortraits };
  if (typeof module !== "undefined" && module.exports) module.exports = root.GameData;
})(typeof globalThis !== "undefined" ? globalThis : this);
