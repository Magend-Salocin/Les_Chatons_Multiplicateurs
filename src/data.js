(function (root) {
  "use strict";

  const characters = [
    { id: "cat-01", name: "Chaton 1", jobName: "Épéiste", jobImage: "planche-01-haut-gauche-epeiste.png", jobDescription: "Aime se lancer dans l'aventure." },
    { id: "cat-02", name: "Chaton 2", jobName: "Mage", jobImage: "planche-01-haut-droite-mage.png", jobDescription: "Rêve de découvrir les mystères." },
    { id: "cat-03", name: "Chaton 3", jobName: "Archer", jobImage: "planche-01-bas-gauche-archer.png", jobDescription: "Observe les chemins avant de partir." },
    { id: "cat-04", name: "Chaton 4", jobName: "Guerrier à la hache", jobImage: "planche-01-bas-droite-guerrier-a-la-hache.png", jobDescription: "Toujours prêt à aider ses amis." },
    { id: "cat-05", name: "Chaton 5", jobName: "Alchimiste", jobImage: "planche-02-haut-gauche-alchimiste.png", jobDescription: "Collectionne fioles et idées." },
    { id: "cat-06", name: "Chaton 6", jobName: "Clerc", jobImage: "planche-02-haut-droite-clerc.png", jobDescription: "Encourage ses amis à continuer." },
    { id: "cat-07", name: "Chaton 7", jobName: "Voleur éclaireur", jobImage: "planche-02-bas-gauche-voleur-eclaireur.png", jobDescription: "Repère les passages cachés." },
    { id: "cat-08", name: "Chaton 8", jobName: "Chevalier", jobImage: "planche-02-bas-droite-chevalier.png", jobDescription: "Protège les pelotes du royaume." }
  ].map(function (character, index) {
    character.image = "assets/visuel/concept/card/card_player_" + String(index + 1).padStart(2, "0") + ".jpg";
    character.jobImage = "assets/visuel/game/atlas-metiers/" + character.jobImage;
    return character;
  });

  const rooms = [
    { id: 0, name: "Entrée de l'Arbre", x: 0, y: 0, doors: ["east"], icon: "🌳", kind: "start", description: "Des traces de pattes mènent dans l'arbre à chat." },
    { id: 1, name: "Salle des Griffoirs", x: 1, y: 0, doors: ["west", "east", "south"], icon: "🪵", kind: "quiz", description: "Réponds au défi de multiplication pour gagner des pièces." },
    { id: 2, name: "Réserve de Nourriture", x: 2, y: 0, doors: ["west", "south"], icon: "🐭", kind: "mouse", description: "Une souris voleuse garde les sacs de croquettes." },
    { id: 3, name: "Couloir des Pelotes", x: 1, y: 1, doors: ["north", "east", "south"], icon: "🧶", kind: "yarn", description: "Des pelotes colorées sont éparpillées dans le passage." },
    { id: 4, name: "Boutique à Poissons", x: 2, y: 1, doors: ["north", "west", "east", "south"], icon: "🐟", kind: "shop", description: "Marchande avec malice pour acheter un objet utile." },
    { id: 5, name: "Trésor Royal", x: 3, y: 1, doors: ["west", "north", "south"], icon: "🗺️", kind: "quest", description: "Prouve ta maîtrise d'une table et gagne un badge." },
    { id: 6, name: "Trône du Roi des Souris", x: 3, y: 0, doors: ["south", "east"], icon: "👑", kind: "boss", description: "Le Roi des Souris protège la sortie du donjon." },
    { id: 7, name: "Salle de la Victoire", x: 4, y: 0, doors: ["west"], icon: "🏆", kind: "victory", description: "Le royaume est sauvé : fête autour des pelotes retrouvées !" },
    { id: 8, name: "Sentier Moussu", x: 1, y: 2, doors: ["north", "east"], icon: "🌿", kind: "clearing", zone: "Jardin des Croquettes", description: "Un petit sentier mène derrière les réserves de l'arbre." },
    { id: 9, name: "Pont de Ficelle", x: 2, y: 2, doors: ["north", "west", "east"], icon: "🪢", kind: "bridge", zone: "Jardin des Croquettes", description: "Un pont de ficelle relie les deux coins du jardin." },
    { id: 10, name: "Jardin des Croquettes", x: 3, y: 2, doors: ["north", "west"], icon: "🐦", kind: "magpie", zone: "Jardin des Croquettes", description: "Une pie chapardeuse garde son tas de croquettes." }
  ];

  const items = [
    { id: "potion", name: "Potion de soin", price: 30, icon: "🧪", description: "Rend 20 PV.", effect: "heal", amount: 20 },
    { id: "fish", name: "Poisson grillé", price: 15, icon: "🐟", description: "Rend 10 PV.", effect: "heal", amount: 10 },
    { id: "yarn", name: "Pelote de laine", price: 20, icon: "🧶", description: "Rend 15 PV.", effect: "heal", amount: 15 },
    { id: "collar", name: "Collier magique", price: 50, icon: "💎", description: "+1 au dé de critique (maximum 6).", effect: "crit", amount: 1 },
    { id: "claw", name: "Griffe acérée", price: 40, icon: "🐾", description: "Ajoute 1d6 aux dés d'attaque.", effect: "attackDie", amount: 1 },
    { id: "shield", name: "Bouclier en carton", price: 25, icon: "🛡️", description: "Réduit les dégâts subis de 5 PV.", effect: "defense", amount: 5 }
  ];

  const shops = [
    { id: "fishmonger", name: "Boutique à Poissons", merchant: "Mina la poissonnière", icon: "🐟", description: "De quoi reprendre des forces.", greeting: "Bienvenue ! J'ai préparé de bons poissons et des potions pour ton aventure.", portrait: "assets/visuel/game/atlas-metiers/planche-05-haut-droite-cuisinier.png", itemIds: ["potion", "fish"] },
    { id: "yarnshop", name: "Atelier de Pelotes", merchant: "Milo le tricoteur", icon: "🧶", description: "Pelotes douillettes et bijoux brillants.", greeting: "Entre donc ! Mes pelotes et mes bijoux sont parfaits pour les chatons aventuriers.", portrait: "assets/visuel/game/atlas-metiers/planche-03-bas-gauche-barde.png", itemIds: ["yarn", "collar"] },
    { id: "clawsmith", name: "Armurerie des Griffes", merchant: "Brindille la forgeronne", icon: "🛡️", description: "Un équipement solide pour l'aventure.", greeting: "Salut, petit héros ! Choisis un équipement solide avant de repartir.", portrait: "assets/visuel/game/atlas-metiers/planche-05-bas-gauche-forgeron.png", itemIds: ["claw", "shield"] }
  ];

  const tavern = {
    name: "La Taverne des Pelotes",
    keeper: "Tavernier Moustache",
    greeting: "Bienvenue à la taverne ! Les voyageurs y racontent leurs aventures et affichent des quêtes.",
    icon: "🍵",
    portrait: "assets/visuel/game/atlas-metiers/planche-04-haut-droite-tavernier.png"
  };

  const classroom = {
    name: "Salle de classe",
    teacher: "Professeure Miaouline",
    portrait: "assets/visuel/game/atlas-metiers/planche-01-haut-droite-mage.png"
  };

  // Story quests form a chain: each one is revealed by a tavern conversation.
  // Daily quests: three are drawn each day from this list.
  const quests = [
    { id: "find-yarn", type: "story", chapter: 1, name: "La pelote porte-bonheur", description: "Trouve la pelote cachée dans le Couloir des Pelotes.", icon: "🧶", trigger: "find-yarn", target: 1, reward: 20 },
    { id: "garden-croquettes", type: "story", chapter: 2, name: "Les croquettes du jardin", description: "Chasse la Pie chapardeuse du Jardin des Croquettes.", icon: "🐦", trigger: "defeat-magpie", target: 1, reward: 25 },
    { id: "master-table", type: "story", chapter: 3, name: "Petit champion des tables", description: "Réussis une nouvelle épreuve de table au Trésor Royal ou en classe.", icon: "✖️", trigger: "pass-table-test", target: 1, reward: 30 },
    { id: "mouse-king", type: "story", chapter: 4, name: "Sauveur du village", description: "Bats le Roi des Souris dans le donjon.", icon: "👑", trigger: "defeat-boss", target: 1, reward: 50 },
    { id: "tree-guardian", type: "story", chapter: 5, name: "Gardien de l'Arbre à Chat", description: "Termine le donjon trois jours différents pour repousser les souris.", icon: "🌳", trigger: "complete-dungeon", target: 3, reward: 60 },
    { id: "daily-mouse", type: "daily", name: "Chasse aux souris", description: "Bats une souris voleuse dans le donjon.", icon: "🐭", trigger: "defeat-mouse", target: 1, reward: 15 },
    { id: "daily-magpie", type: "daily", name: "La pie du jardin", description: "Chasse la Pie chapardeuse.", icon: "🐦", trigger: "defeat-magpie", target: 1, reward: 15 },
    { id: "daily-quiz", type: "daily", name: "Calcul du jour", description: "Réussis le défi de la Salle des Griffoirs.", icon: "🪵", trigger: "quiz-correct", target: 1, reward: 15 },
    { id: "daily-yarn", type: "daily", name: "Pelote du jour", description: "Trouve la pelote du Couloir des Pelotes.", icon: "🧶", trigger: "find-yarn", target: 1, reward: 15 },
    { id: "daily-bargain", type: "daily", name: "Bonne affaire", description: "Achète un objet en réussissant le calcul du marchand.", icon: "🛍️", trigger: "bargain-success", target: 1, reward: 15 },
    { id: "daily-lesson", type: "daily", name: "Leçon du jour", description: "Réussis une épreuve de table, même en révision.", icon: "🏫", trigger: "table-success", target: 1, reward: 15 },
    { id: "daily-dungeon", type: "daily", name: "Exploration du jour", description: "Termine le donjon aujourd'hui.", icon: "🏆", trigger: "complete-dungeon", target: 1, reward: 20 }
  ];

  // Unlock: "start", or { quest: id } once a story quest is claimed, or { dungeons | level | badges: n }.
  // A conversation with questId reveals that story quest on the tavern board.
  const conversations = [
    {
      id: "welcome", title: "Un nouveau héros", icon: "🐾", unlock: "start", questId: "find-yarn",
      lines: [
        { speaker: "Tavernier Moustache", text: "Tiens, un nouveau visage ! Assieds-toi, petit chaton. Tu as entendu parler des Pelotes Étoilées ?" },
        { speaker: "Tavernier Moustache", text: "Ce sont elles qui gardent le village au chaud et qui brillent pendant la fête des étoiles. Le Roi des Souris les a toutes volées et les a cachées dans l'Arbre à Chat." },
        { speaker: "Une vieille chatte", text: "Moi, j'ai vu une pelote rouler dans le Couloir des Pelotes. Si quelqu'un la rapportait, ça redonnerait du courage à tout le monde." },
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
        { speaker: "Tavernier Moustache", text: "Bravo, héros ! Mais j'ai une mauvaise nouvelle : chaque nuit, de nouvelles souris se faufilent dans l'Arbre à Chat." },
        { speaker: "Une vieille chatte", text: "C'est pour ça qu'on ne peut le nettoyer qu'une fois par jour. Le lendemain, tout est à refaire !" },
        { speaker: "Tavernier Moustache", text: "Termine le donjon trois jours différents, et les souris finiront par comprendre qui commande ici." }
      ]
    },
    {
      id: "lost-hat", title: "Le chapeau perdu", icon: "🎩", unlock: { dungeons: 1 },
      lines: [
        { speaker: "Tavernier Moustache", text: "Avant d'ouvrir cette taverne, moi aussi j'étais explorateur. J'ai perdu mon plus beau chapeau dans l'Arbre à Chat." },
        { speaker: "Tavernier Moustache", text: "Je suis sûr qu'une souris dort dedans en ce moment. Si un jour tu le retrouves… garde-le, il te portera chance." }
      ]
    },
    {
      id: "shining-yarn", title: "Pourquoi les pelotes brillent", icon: "✨", unlock: { level: 2 },
      lines: [
        { speaker: "Milo le tricoteur", text: "Les Pelotes Étoilées ont été tricotées avec de la lumière d'étoile, il y a très longtemps." },
        { speaker: "Milo le tricoteur", text: "Chaque fois qu'un chaton grandit et devient plus courageux, elles brillent un tout petit peu plus. Je crois bien qu'elles brillent pour toi en ce moment." }
      ]
    },
    {
      id: "market-rumor", title: "La rumeur du marché", icon: "🏅", unlock: { badges: 1 },
      lines: [
        { speaker: "Un chaton marin", text: "Hé, c'est toi qui as gagné un badge ? Au port, on raconte que les badges rendent les griffes plus précises." },
        { speaker: "Brindille la forgeronne", text: "Ce n'est pas qu'une rumeur ! Badges et bons objets, c'est le meilleur moyen de se préparer contre le Roi des Souris." }
      ]
    },
    {
      id: "far-lands", title: "Au-delà de l'Arbre à Chat", icon: "🗺️", unlock: { quest: "tree-guardian" },
      lines: [
        { speaker: "Un chaton marin", text: "L'Arbre à Chat est calme grâce à toi. Mais il paraît que d'autres pelotes ont été emportées loin d'ici, vers la Forêt Interdite." },
        { speaker: "Tavernier Moustache", text: "Un jour, peut-être, tu partiras les chercher. Pour l'instant, repose-toi : tu l'as bien mérité." }
      ]
    }
  ];

  const enemies = {
    mouse: { name: "Souris voleuse", hp: 30, attackDice: 2, reward: 10, rewardItem: "fish", icon: "🐭", boss: false },
    magpie: { name: "Pie chapardeuse", hp: 40, attackDice: 1, attackBonus: 8, reward: 15, rewardItem: "yarn", icon: "🐦", boss: false },
    boss: { name: "Roi des Souris", hp: 150, attackDice: 4, attackBonus: 5, reward: 80, rewardItem: "crown", icon: "👑", boss: true }
  };

  const badges = {
    2: { name: "Apprenti Chat", maxHp: 5 },
    3: { name: "Griffe Affûtée", crit: 1 },
    4: { name: "Esprit Vif", reroll: true },
    10: { name: "Maître des Tables", discount: 0.1 }
  };

  root.GameData = { characters: characters, rooms: rooms, items: items, shops: shops, tavern: tavern, classroom: classroom, quests: quests, conversations: conversations, enemies: enemies, badges: badges };
  if (typeof module !== "undefined" && module.exports) module.exports = root.GameData;
})(typeof globalThis !== "undefined" ? globalThis : this);
