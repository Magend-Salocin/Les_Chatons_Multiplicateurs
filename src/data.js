(function (root) {
  "use strict";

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
    { id: 5, afterQuest: "find-yarn", name: "Trésor Royal", x: 3, y: 1, doors: ["west", "north", "south"], icon: "🗺️", kind: "quest", description: "Prouve ta maîtrise d'une table et gagne un badge." },
    { id: 6, afterQuest: "find-yarn", name: "Trône du Roi des Souris", x: 3, y: 0, doors: ["south", "east"], icon: "👑", kind: "boss", enemy: "boss", description: "Le Roi des Souris protège la sortie du donjon." },
    { id: 7, afterQuest: "find-yarn", name: "Salle de la Victoire", x: 4, y: 0, doors: ["west"], icon: "🏆", kind: "victory", description: "Le royaume est sauvé : fête autour des pelotes retrouvées !" },
    { id: 8, afterQuest: "find-yarn", name: "Sentier Moussu", x: 1, y: 2, doors: ["north", "east"], icon: "🌿", kind: "clearing", visit: { trigger: "find-hat", name: "le chapeau du Tavernier Moustache" }, zone: "Jardin des Croquettes", description: "Un petit sentier mène derrière les réserves de l'arbre." },
    { id: 9, afterQuest: "find-yarn", name: "Pont de Ficelle", x: 2, y: 2, doors: ["north", "west", "east"], icon: "🪢", kind: "bridge", zone: "Jardin des Croquettes", description: "Un pont de ficelle relie les deux coins du jardin." },
    { id: 10, afterQuest: "find-yarn", name: "Jardin des Croquettes", x: 3, y: 2, doors: ["north", "west"], icon: "🐦", kind: "magpie", enemy: "magpie", zone: "Jardin des Croquettes", description: "Une pie chapardeuse garde son tas de croquettes." },
    { id: 20, dungeon: "epave", name: "Passerelle de l'Épave", x: 0, y: 0, doors: ["east"], icon: "⚓", kind: "start", description: "Une vieille passerelle mène dans la coque du Grand Thon." },
    { id: 21, dungeon: "epave", name: "Cale aux Tonneaux", x: 1, y: 0, doors: ["west", "east", "south"], icon: "🛢️", kind: "quiz", description: "Réponds au défi de multiplication pour écarter les tonneaux et gagner des pièces." },
    { id: 22, dungeon: "epave", name: "Cabine du Mousse", x: 2, y: 0, doors: ["west", "south"], icon: "🦀", kind: "fight", enemy: "crab", description: "Un crabe pinceur s'est installé dans la cabine." },
    { id: 23, dungeon: "epave", name: "Grotte aux Perles", x: 1, y: 1, doors: ["north", "east", "south"], icon: "🦪", kind: "treasure", treasure: { trigger: "find-pearl", name: "une perle nacrée" }, description: "Une huître géante brille au fond de l'eau." },
    { id: 24, dungeon: "epave", name: "Coursive du Navire", x: 2, y: 1, doors: ["north", "west", "east"], icon: "🐚", kind: "passage", description: "Une coursive humide relie les cabines de l'épave." },
    { id: 25, dungeon: "epave", name: "Salle des Cartes", x: 3, y: 1, doors: ["west", "north"], icon: "🧭", kind: "quest", description: "Les cartes du capitaine récompensent ceux qui maîtrisent leurs tables." },
    { id: 26, dungeon: "epave", name: "Nid de Mouettes", x: 1, y: 2, doors: ["north", "east"], icon: "🕊️", kind: "fight", enemy: "seagull", zone: "Pont inférieur", description: "Une mouette rieuse garde son nid rempli d'objets brillants." },
    { id: 27, dungeon: "epave", name: "Coffre du Capitaine", x: 2, y: 2, doors: ["west"], icon: "🧰", kind: "clearing", visit: { trigger: "find-bottle", name: "la bouteille à la mer de Matelot Bigorneau" }, zone: "Pont inférieur", description: "Un vieux coffre couvert d'algues dort dans un coin." },
    { id: 28, dungeon: "epave", name: "Cabine du Capitaine", x: 3, y: 0, doors: ["south", "east"], icon: "🦞", kind: "boss", enemy: "captain", description: "Le Capitaine Pince-d'Or garde la Pelote Étoilée du phare." },
    { id: 29, dungeon: "epave", name: "Pont du Phare", x: 4, y: 0, doors: ["west"], icon: "🗼", kind: "victory", description: "Avec la Pelote Étoilée, le phare du port peut se rallumer !" }
  ].map(function (room) {
    room.dungeon = room.dungeon || "arbre";
    return room;
  });

  const dungeons = {
    arbre: {
      id: "arbre", name: "L'Arbre à Chat", icon: "🌳", kicker: "Donjon dans l'Arbre à Chat", entranceRoomId: 0,
      intro: "Les portes de l'Arbre à Chat sont ouvertes : trouve le Roi des Souris.",
      winnerTitle: "Le royaume est sauvé !", winnerText: "a retrouvé la sortie. Le Roi des Souris est vaincu !"
    },
    epave: {
      id: "epave", name: "L'Épave du Grand Thon", icon: "🚢", kicker: "Donjon dans l'Épave du Grand Thon", entranceRoomId: 20,
      intro: "La passerelle de l'épave grince : trouve le Capitaine Pince-d'Or.",
      winnerTitle: "Le phare brille de nouveau !", winnerText: "a quitté l'épave avec la Pelote Étoilée. Le Capitaine Pince-d'Or est vaincu !"
    }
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
    { id: "fishmonger", name: "Boutique à Poissons", merchant: "Mina la poissonnière", icon: "🐟", description: "De quoi reprendre des forces.", greeting: "Bienvenue ! J'ai préparé de bons poissons et des potions pour ton aventure.", portrait: "assets/visuel/game/atlas-metiers/planche-05-haut-droite-cuisinier.png", itemIds: ["potion", "fish"] },
    { id: "yarnshop", name: "Atelier de Pelotes", merchant: "Milo le tricoteur", icon: "🧶", description: "Pelotes douillettes et bijoux brillants.", greeting: "Entre donc ! Mes pelotes et mes bijoux sont parfaits pour les chatons aventuriers.", portrait: "assets/visuel/game/atlas-metiers/planche-03-bas-gauche-barde.png", itemIds: ["yarn", "collar"] },
    { id: "clawsmith", name: "Armurerie des Griffes", merchant: "Brindille la forgeronne", icon: "🛡️", description: "Un équipement solide pour l'aventure.", greeting: "Salut, {petit héros|petite héroïne} ! Choisis un équipement solide avant de repartir.", portrait: "assets/visuel/game/atlas-metiers/planche-05-bas-gauche-forgeron.png", itemIds: ["claw", "shield"] },
    { id: "harbor", name: "Comptoir du Port", merchant: "Bernique la marchande", icon: "🐚", description: "Provisions de marin.", greeting: "Approche, matelot ! Rien de tel qu'une bonne soupe avant d'affronter les crabes.", portrait: "assets/visuel/game/atlas-metiers/planche-05-haut-gauche-cartographe.png", itemIds: ["soup", "shell"] }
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
        portrait: "assets/visuel/game/atlas-metiers/planche-04-haut-droite-tavernier.png"
      }
    },
    {
      id: "port", name: "Port des Moustaches", shortName: "Port", icon: "⚓", travelIcon: "⛵", dungeonId: "epave",
      shopIds: ["harbor"], classroom: false, unlock: { table: 5, hint: "Réussis l'épreuve de la table de 5 pour embarquer.", label: "Table de 5" },
      marketText: "Soupe chaude et provisions de marin.", welcome: "Ça sent la mer !",
      tavern: {
        name: "La Taverne du Phare", keeper: "Capitaine Barbe-Grise", icon: "⚓",
        greeting: "Ici, les marins racontent leurs voyages et cherchent de l'aide.",
        portrait: "assets/visuel/game/atlas-metiers/planche-03-haut-droite-pirate.png"
      }
    }
  ];

  const classroom = {
    name: "Salle de classe",
    teacher: "Professeure Miaouline",
    portrait: "assets/visuel/game/atlas-metiers/planche-01-haut-droite-mage.png"
  };

  // La Grande Dépixelisation: the mosaics themselves are in src/mosaic.js.
  const workshop = {
    name: "L'Atelier des Mosaïques",
    keeper: "Milo le tricoteur",
    portrait: "assets/visuel/game/atlas-metiers/planche-03-bas-gauche-barde.png",
    greeting: "Les souris du Roi se cachent dans mes anciens motifs. Mes souris alliées vont les déloger, pixel par pixel !"
  };

  // Story quests form one chain per village; story and side quests are revealed by a tavern conversation.
  // Daily quests: three are drawn each day from this list. villageId limits a quest to an unlocked village.
  const quests = [
    { id: "find-yarn", type: "story", chapter: 1, name: "La pelote porte-bonheur", description: "Trouve la pelote cachée dans le Couloir des Pelotes.", icon: "🧶", trigger: "find-yarn", target: 1, reward: 20 },
    { id: "garden-croquettes", type: "story", chapter: 2, name: "Les croquettes du jardin", description: "Chasse la Pie chapardeuse du Jardin des Croquettes.", icon: "🐦", trigger: "defeat-magpie", target: 1, reward: 25 },
    { id: "master-table", type: "story", chapter: 3, name: "{Petit champion|Petite championne} des tables", description: "Réussis une nouvelle épreuve de table au Trésor Royal ou en classe.", icon: "✖️", trigger: "pass-table-test", target: 1, reward: 30, badge: "champion" },
    { id: "mouse-king", type: "story", chapter: 4, name: "{Sauveur|Sauveuse} du village", description: "Bats le Roi des Souris dans le donjon.", icon: "👑", trigger: "defeat-boss", target: 1, reward: 50, badge: "savior" },
    { id: "tree-guardian", type: "story", chapter: 5, name: "{Gardien|Gardienne} de l'Arbre à Chat", description: "Termine l'Arbre à Chat trois jours différents pour repousser les souris.", icon: "🌳", trigger: "complete-arbre", target: 3, reward: 60, badge: "guardian" },
    { id: "port-pearl", type: "story", villageId: "port", chapter: 1, name: "Une perle pour Bernique", description: "Trouve la perle nacrée de la Grotte aux Perles, dans l'épave.", icon: "🦪", trigger: "find-pearl", target: 1, reward: 25 },
    { id: "port-crab", type: "story", villageId: "port", chapter: 2, name: "Le crabe de la cabine", description: "Chasse le Crabe pinceur de la Cabine du Mousse.", icon: "🦀", trigger: "defeat-crab", target: 1, reward: 30 },
    { id: "port-seagull", type: "story", villageId: "port", chapter: 3, name: "La mouette rieuse", description: "Chasse la Mouette rieuse du Nid de Mouettes.", icon: "🕊️", trigger: "defeat-seagull", target: 1, reward: 30 },
    { id: "port-captain", type: "story", villageId: "port", chapter: 4, name: "Le phare rallumé", description: "Bats le Capitaine Pince-d'Or et rapporte la Pelote Étoilée du phare.", icon: "🗼", trigger: "defeat-captain", target: 1, reward: 70 },
    { id: "side-hat", type: "side", name: "Le chapeau du tavernier", description: "Retrouve le chapeau du Tavernier Moustache sur le Sentier Moussu.", icon: "🎩", trigger: "find-hat", target: 1, reward: 30 },
    { id: "side-yarn", type: "side", name: "Des pelotes pour Milo", description: "Trouve la pelote du Couloir des Pelotes lors de trois explorations.", icon: "🧶", trigger: "find-yarn", target: 3, reward: 40 },
    { id: "side-bottle", type: "side", villageId: "port", name: "La bouteille à la mer", description: "Fouille le Coffre du Capitaine, au pont inférieur de l'épave.", icon: "🍾", trigger: "find-bottle", target: 1, reward: 35 },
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
    { id: "daily-crab", type: "daily", villageId: "port", name: "Pinces en vue", description: "Bats un crabe pinceur dans l'épave.", icon: "🦀", trigger: "defeat-crab", target: 1, reward: 15 },
    { id: "daily-pearl", type: "daily", villageId: "port", name: "Perle du jour", description: "Trouve la perle de la Grotte aux Perles.", icon: "🦪", trigger: "find-pearl", target: 1, reward: 15 }
  ];

  // Unlock: "start", or { quest: id } once a story quest is claimed, or { dungeons | level | badges | table: n }.
  // A conversation with questId reveals that quest on the tavern board. villageId: the tavern where it is heard.
  const conversations = [
    {
      id: "welcome", title: "{Un nouveau héros|Une nouvelle héroïne}", icon: "🐾", unlock: "start", questId: "find-yarn",
      lines: [
        { speaker: "Tavernier Moustache", text: "Tiens, un nouveau visage ! Assieds-toi, {petit chaton|petite chatonne}. Tu as entendu parler des Pelotes Étoilées ?" },
        { speaker: "Tavernier Moustache", text: "Ce sont elles qui gardent le village au chaud et qui brillent pendant la fête des étoiles. Le Roi des Souris les a toutes volées et les a cachées dans l'Arbre à Chat." },
        { speaker: "Mamie Mitaine", text: "Moi, j'ai vu une pelote rouler dans le Couloir des Pelotes. Si quelqu'un la rapportait, ça redonnerait du courage à tout le monde." },
        { speaker: "Tavernier Moustache", text: "Je l'affiche au tableau. À toi de jouer !" }
      ]
    },
    {
      id: "garden", title: "Les croquettes disparues", icon: "🐦", unlock: { quest: "find-yarn" }, questId: "garden-croquettes",
      lines: [
        { speaker: "Mina la poissonnière", text: "Plus une seule croquette dans ma réserve ! Ce matin, j'ai vu des plumes noires et blanches partout." },
        { speaker: "Tavernier Moustache", text: "Une pie chapardeuse ! Elle adore tout ce qui brille… et tout ce qui se mange. Elle s'est installée dans le Jardin des Croquettes, derrière l'Arbre à Chat." },
        { speaker: "Mina la poissonnière", text: "Si tu la chasses, je te garderai mes meilleurs poissons." }
      ]
    },
    {
      id: "teacher-secret", title: "Le secret de la Professeure", icon: "✖️", unlock: { quest: "garden-croquettes" }, questId: "master-table",
      lines: [
        { speaker: "Professeure Miaouline", text: "Tu sais pourquoi les souris ont peur des chatons qui calculent ? Parce qu'un calcul juste fait briller les pelotes !" },
        { speaker: "Professeure Miaouline", text: "Au fond de l'Arbre à Chat, le Trésor Royal récompense ceux qui connaissent leurs tables. Une table après l'autre, en commençant par celle de 2." },
        { speaker: "Tavernier Moustache", text: "Réussis une nouvelle table et viens me raconter ça." }
      ]
    },
    {
      id: "mouse-king", title: "La couronne du Roi des Souris", icon: "👑", unlock: { quest: "master-table" }, questId: "mouse-king",
      lines: [
        { speaker: "Brindille la forgeronne", text: "Le Roi des Souris porte une couronne faite avec les fils d'une Pelote Étoilée. C'est ce qui le rend si fort." },
        { speaker: "Tavernier Moustache", text: "Il se cache sur son trône, tout en haut de l'arbre. Prends des potions et un bon équipement avant d'y aller." },
        { speaker: "Brindille la forgeronne", text: "Un petit conseil : s'il voit que tu calcules juste, il n'osera même pas riposter." }
      ]
    },
    {
      id: "every-night", title: "Les souris reviennent chaque nuit", icon: "🌙", unlock: { quest: "mouse-king" }, questId: "tree-guardian",
      lines: [
        { speaker: "Tavernier Moustache", text: "Bravo, {héros|héroïne} ! Mais j'ai une mauvaise nouvelle : chaque nuit, de nouvelles souris se faufilent dans l'Arbre à Chat." },
        { speaker: "Mamie Mitaine", text: "On a beau le nettoyer, il en revient toujours. Tout est à refaire !" },
        { speaker: "Tavernier Moustache", text: "Termine-le trois jours différents, et les souris finiront par comprendre qui commande ici." }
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
        { speaker: "Bernique la marchande", text: "Ce crabe géant se cache dans l'épave du Grand Thon. Moi, il me faudrait une perle rare pour ma soupe spéciale des marins." },
        { speaker: "Capitaine Barbe-Grise", text: "Commence par rapporter une perle à Bernique. Les marins ont besoin de courage. Je l'affiche au tableau." }
      ]
    },
    {
      id: "port-crab", villageId: "port", title: "La cabine du mousse", icon: "🦀", unlock: { quest: "port-pearl" }, questId: "port-crab",
      lines: [
        { speaker: "Matelot Bigorneau", text: "Un crabe pinceur s'est installé dans la cabine du mousse. C'était ma cabine, quand j'étais petit !" },
        { speaker: "Capitaine Barbe-Grise", text: "Les crabes ont peur des chatons qui calculent juste. Va lui montrer de quoi tu es capable." }
      ]
    },
    {
      id: "port-seagull", villageId: "port", title: "La voleuse de cuillères", icon: "🕊️", unlock: { quest: "port-crab" }, questId: "port-seagull",
      lines: [
        { speaker: "Bernique la marchande", text: "Une mouette rieuse vole tout ce qui brille, même les cuillères de ma soupe !" },
        { speaker: "Capitaine Barbe-Grise", text: "Son nid est au pont inférieur de l'épave. Attention, elle pique fort." }
      ]
    },
    {
      id: "port-captain", villageId: "port", title: "Le Capitaine Pince-d'Or", icon: "🦞", unlock: { quest: "port-seagull" }, questId: "port-captain",
      lines: [
        { speaker: "Capitaine Barbe-Grise", text: "Il est temps, moussaillon. Le Capitaine Pince-d'Or garde la Pelote Étoilée dans sa cabine, tout en haut de l'épave." },
        { speaker: "Matelot Bigorneau", text: "Sa carapace est dure, mais un calcul exact la fait trembler. Prends de la soupe et une bonne coquille !" }
      ]
    },
    {
      id: "port-bottle", villageId: "port", title: "Le message du mousse", icon: "🍾", unlock: { quest: "port-crab" }, questId: "side-bottle",
      lines: [
        { speaker: "Matelot Bigorneau", text: "Quand j'étais mousse, j'ai caché une bouteille dans le coffre du capitaine, avec un message pour ma maman." },
        { speaker: "Matelot Bigorneau", text: "Le coffre est au pont inférieur, après le nid de mouettes. Si tu la retrouves, je te donnerai mes économies." }
      ]
    },
    {
      id: "port-lighthouse", villageId: "port", title: "La lumière du phare", icon: "✨", unlock: { quest: "port-captain" },
      lines: [
        { speaker: "Capitaine Barbe-Grise", text: "Regarde le phare ! Il brille comme jamais. Les bateaux peuvent enfin rentrer la nuit." },
        { speaker: "Matelot Bigorneau", text: "On raconte que d'autres pelotes sont parties vers la Forêt Interdite… Mais ça, c'est une autre histoire." }
      ]
    }
  ];

  const enemies = {
    mouse: { name: "Souris voleuse", hp: 30, attackDice: 2, reward: 10, rewardItem: "fish", icon: "🐭", boss: false },
    magpie: { name: "Pie chapardeuse", hp: 40, attackDice: 1, attackBonus: 8, reward: 15, rewardItem: "yarn", icon: "🐦", boss: false },
    boss: { name: "Roi des Souris", hp: 150, attackDice: 4, attackBonus: 5, reward: 80, rewardItem: "crown", trophyName: "la couronne légendaire", icon: "👑", boss: true },
    crab: { name: "Crabe pinceur", hp: 45, attackDice: 2, attackBonus: 3, reward: 15, rewardItem: "fish", icon: "🦀", boss: false },
    seagull: { name: "Mouette rieuse", hp: 50, attackDice: 1, attackBonus: 10, reward: 18, rewardItem: "soup", icon: "🕊️", boss: false },
    captain: { name: "Capitaine Pince-d'Or", hp: 180, attackDice: 4, attackBonus: 7, reward: 100, rewardItem: "lighthouse-yarn", trophyName: "la Pelote Étoilée du phare", icon: "🦞", boss: true }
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
    guardian: { name: "{Gardien|Gardienne} de l'Arbre à Chat" }
  };

  root.GameData = { characters: characters, rooms: rooms, dungeons: dungeons, items: items, shops: shops, villages: villages, classroom: classroom, workshop: workshop, quests: quests, conversations: conversations, enemies: enemies, badges: badges };
  if (typeof module !== "undefined" && module.exports) module.exports = root.GameData;
})(typeof globalThis !== "undefined" ? globalThis : this);
