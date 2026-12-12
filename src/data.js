(function (root) {
  "use strict";

  const characters = [
    { id: "cat-01", name: "Chaton 1", jobName: "Épéiste", jobImage: "planche-01-haut-gauche-epeiste.png", jobDescription: "Aime se lancer dans l'aventure." },
    { id: "cat-02", name: "Chaton 2", jobName: "Mage", jobImage: "planche-01-haut-droite-mage.png", jobDescription: "Rêve de découvrir les mystères." },
    { id: "cat-03", name: "Chaton 3", jobName: "Archer", jobImage: "planche-01-bas-gauche-archer.png", jobDescription: "Observe les chemins avant de partir." },
    { id: "cat-04", name: "Chaton 4", jobName: "Guerrier à la hache", jobImage: "planche-01-bas-droite-guerrier-a-la-hache.png", jobDescription: "Toujours prêt à aider son équipe." },
    { id: "cat-05", name: "Chaton 5", jobName: "Alchimiste", jobImage: "planche-02-haut-gauche-alchimiste.png", jobDescription: "Collectionne fioles et idées." },
    { id: "cat-06", name: "Chaton 6", jobName: "Clerc", jobImage: "planche-02-haut-droite-clerc.png", jobDescription: "Encourage ses amis à continuer." },
    { id: "cat-07", name: "Chaton 7", jobName: "Voleur éclaireur", jobImage: "planche-02-bas-gauche-voleur-eclaireur.png", jobDescription: "Repère les passages cachés." },
    { id: "cat-08", name: "Chaton 8", jobName: "Chevalier", jobImage: "planche-02-bas-droite-chevalier.png", jobDescription: "Protège les pelotes du royaume." }
  ].map(function (character, index) {
    character.image = "assets/visuel/concept/Final/card_player_" + String(index + 1).padStart(2, "0") + ".jpg";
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

  const quests = [
    { id: "find-yarn", name: "La pelote porte-bonheur", description: "Trouve la pelote cachée dans le Couloir des Pelotes.", icon: "🧶", trigger: "find-yarn", target: 1, reward: 25 },
    { id: "master-table", name: "Petit champion des tables", description: "Réussis une épreuve de table au Trésor Royal.", icon: "✖️", trigger: "pass-table-test", target: 1, reward: 30 },
    { id: "mouse-king", name: "Sauveur du village", description: "Bats le Roi des Souris dans le donjon.", icon: "👑", trigger: "defeat-boss", target: 1, reward: 50 }
  ];

  const enemies = {
    mouse: { name: "Souris voleuse", hp: 30, attackDice: 2, reward: 10, rewardItem: "fish", icon: "🐭", boss: false },
    magpie: { name: "Pie chapardeuse", hp: 50, attackDice: 1, attackBonus: 10, reward: 20, rewardItem: "yarn", icon: "🐦", boss: false },
    boss: { name: "Roi des Souris", hp: 150, attackDice: 4, attackBonus: 5, reward: 100, rewardItem: "crown", icon: "👑", boss: true }
  };

  const badges = {
    2: { name: "Apprenti Chat", maxHp: 5 },
    3: { name: "Griffe Affûtée", crit: 1 },
    4: { name: "Esprit Vif", reroll: true },
    10: { name: "Maître des Tables", discount: 0.1 }
  };

  root.GameData = { characters: characters, rooms: rooms, items: items, shops: shops, tavern: tavern, classroom: classroom, quests: quests, enemies: enemies, badges: badges };
  if (typeof module !== "undefined" && module.exports) module.exports = root.GameData;
})(typeof globalThis !== "undefined" ? globalThis : this);
