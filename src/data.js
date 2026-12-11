(function (root) {
  "use strict";

  const characters = Array.from({ length: 8 }, function (_, index) {
    const number = String(index + 1).padStart(2, "0");
    return {
      id: "cat-" + number,
      name: "Chaton " + (index + 1),
      image: "assets/visuel/concept/Final/card_player_" + number + ".jpg"
    };
  });

  const rooms = [
    { id: 0, name: "Entrée de l'Arbre", x: 0, y: 0, doors: ["east"], icon: "🌳", kind: "start", description: "Des traces de pattes mènent dans l'arbre à chat." },
    { id: 1, name: "Salle des Griffoirs", x: 1, y: 0, doors: ["west", "east", "south"], icon: "🪵", kind: "quiz", description: "Réponds au défi de multiplication pour gagner des pièces." },
    { id: 2, name: "Réserve de Nourriture", x: 2, y: 0, doors: ["west", "south"], icon: "🐭", kind: "mouse", description: "Une souris voleuse garde les sacs de croquettes." },
    { id: 3, name: "Couloir des Pelotes", x: 1, y: 1, doors: ["north", "east"], icon: "🧶", kind: "yarn", description: "Des pelotes colorées sont éparpillées dans le passage." },
    { id: 4, name: "Boutique à Poissons", x: 2, y: 1, doors: ["north", "west", "east"], icon: "🐟", kind: "shop", description: "Marchande avec malice pour acheter un objet utile." },
    { id: 5, name: "Trésor Royal", x: 3, y: 1, doors: ["west", "north"], icon: "🗺️", kind: "quest", description: "Prouve ta maîtrise d'une table et gagne un badge." },
    { id: 6, name: "Trône du Roi des Souris", x: 3, y: 0, doors: ["south", "east"], icon: "👑", kind: "boss", description: "Le Roi des Souris protège la sortie du donjon." },
    { id: 7, name: "Salle de la Victoire", x: 4, y: 0, doors: ["west"], icon: "🏆", kind: "victory", description: "Le royaume est sauvé : fête autour des pelotes retrouvées !" }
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
    { id: "fishmonger", name: "Boutique à Poissons", merchant: "Mina la poissonnière", icon: "🐟", description: "De quoi reprendre des forces.", itemIds: ["potion", "fish"] },
    { id: "yarnshop", name: "Atelier de Pelotes", merchant: "Milo le tricoteur", icon: "🧶", description: "Pelotes douillettes et bijoux brillants.", itemIds: ["yarn", "collar"] },
    { id: "clawsmith", name: "Armurerie des Griffes", merchant: "Brindille la forgeronne", icon: "🛡️", description: "Un équipement solide pour l'aventure.", itemIds: ["claw", "shield"] }
  ];

  const enemies = {
    mouse: { name: "Souris voleuse", hp: 30, attackDice: 2, reward: 10, rewardItem: "fish", icon: "🐭", boss: false },
    boss: { name: "Roi des Souris", hp: 150, attackDice: 4, attackBonus: 5, reward: 100, rewardItem: "crown", icon: "👑", boss: true }
  };

  const badges = {
    2: { name: "Apprenti Chat", maxHp: 5 },
    3: { name: "Griffe Affûtée", crit: 1 },
    4: { name: "Esprit Vif", reroll: true },
    10: { name: "Maître des Tables", discount: 0.1 }
  };

  root.GameData = { characters: characters, rooms: rooms, items: items, shops: shops, enemies: enemies, badges: badges };
  if (typeof module !== "undefined" && module.exports) module.exports = root.GameData;
})(typeof globalThis !== "undefined" ? globalThis : this);
