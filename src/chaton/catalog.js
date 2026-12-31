// Le chaton à personnaliser : pièces proposées, tenue de départ de chaque métier et contrôle d'une apparence.
// Une apparence (look) est un objet { champ: choix }, enregistré dans player.look.
(function (root) {
  "use strict";

  const CLOTH = [
    { id: "bleu", name: "Bleu", color: "#3f7299" }, { id: "ardoise", name: "Ardoise", color: "#5b5f51" },
    { id: "vert", name: "Vert", color: "#647f45" }, { id: "sapin", name: "Sapin", color: "#3f5f45" },
    { id: "brun", name: "Brun", color: "#80583a" }, { id: "rouge", name: "Rouge", color: "#b8432f" },
    { id: "violet", name: "Violet", color: "#765396" }, { id: "rose", name: "Rose", color: "#dd86a4" },
    { id: "turquoise", name: "Turquoise", color: "#4fa59b" }, { id: "or", name: "Or", color: "#e2a531" },
    { id: "creme", name: "Crème", color: "#ecdcb8" }, { id: "noir", name: "Noir", color: "#4b4550" }
  ];

  // icon : bouton de la garde-robe. crop : partie du chaton montrée dans la vignette.
  // colorOf : couleur d'une autre pièce, choisie sous elle. price : pièces d'or ; sans prix, la pièce est offerte.
  // L'ordre des champs sert aussi à encode() : ajouter les nouveaux champs à la fin.
  const FIELDS = [
    { id: "fur", name: "Pelage", icon: "🎨", choices: [
      { id: "roux", name: "Roux", color: "#ee9438", mark: "#b85c1c", light: "#ffe3b0" },
      { id: "gris", name: "Gris", color: "#a39b8c", mark: "#655e54", light: "#e9e2d3" },
      { id: "creme", name: "Crème", color: "#f1d5a2", mark: "#c4945a", light: "#fff6e2" },
      { id: "blanc", name: "Blanc", color: "#f7f0e2", mark: "#b9a78e", light: "#ffffff" },
      { id: "nuit", name: "Nuit", color: "#66616e", mark: "#3f3a47", light: "#cfc8d2" },
      { id: "chocolat", name: "Chocolat", color: "#94623f", mark: "#5c3620", light: "#ecd0ab" },
      { id: "miel", name: "Miel", color: "#dcae5c", mark: "#9c6a2c", light: "#fdeec6" },
      { id: "brume", name: "Brume", color: "#8fa0b3", mark: "#566679", light: "#dfe7ee" },
      { id: "guimauve", name: "Guimauve", color: "#f0b1c4", mark: "#c9748f", light: "#fff0f4", price: 120 },
      { id: "menthe", name: "Menthe", color: "#a5d6bd", mark: "#5d9c80", light: "#eefaf2", price: 120 }
    ] },
    { id: "pattern", name: "Motif", icon: "🐅", crop: "all", choices: [
      { id: "uni", name: "Uni" }, { id: "tigre", name: "Tigré" }, { id: "taches", name: "Taches" }, { id: "chaussettes", name: "Chaussettes" },
      { id: "siamois", name: "Siamois" }, { id: "leopard", name: "Léopard", price: 90 }, { id: "etoile", name: "Étoile", price: 90 }
    ] },
    { id: "ears", name: "Oreilles", icon: "👂", crop: "head", choices: [
      { id: "pointues", name: "Pointues" }, { id: "rondes", name: "Rondes" }, { id: "pliees", name: "Pliées" }
    ] },
    { id: "tail", name: "Queue", icon: "➰", crop: "body", choices: [
      { id: "longue", name: "Longue" }, { id: "panache", name: "Panache" }, { id: "courte", name: "Courte" }
    ] },
    { id: "eyes", name: "Yeux", icon: "👀", crop: "face", choices: [
      { id: "ronds", name: "Ronds" }, { id: "malins", name: "Malins" }, { id: "doux", name: "Doux" }, { id: "rieurs", name: "Rieurs" },
      { id: "etoiles", name: "Étoiles", price: 60 }, { id: "coeurs", name: "Cœurs", price: 60 }
    ] },
    { id: "eyeColor", name: "Couleur des yeux", colorOf: "eyes", choices: [
      { id: "ambre", name: "Ambre", color: "#d9b13f" }, { id: "vert", name: "Vert", color: "#86a95b" }, { id: "bleu", name: "Bleu", color: "#69afd3" },
      { id: "noisette", name: "Noisette", color: "#ad713b" }, { id: "violet", name: "Violet", color: "#a184c9" }, { id: "vairons", name: "Vairons", color: "#d9b13f", second: "#69afd3" }
    ] },
    { id: "mouth", name: "Bouche", icon: "😺", crop: "face", choices: [
      { id: "sourire", name: "Sourire" }, { id: "joie", name: "Joie" }, { id: "malice", name: "Malice" }, { id: "langue", name: "Langue" }, { id: "surprise", name: "Surprise" }
    ] },
    { id: "glasses", name: "Accessoire", icon: "👓", crop: "face", choices: [
      { id: "aucun", name: "Aucun" }, { id: "rousseur", name: "Rousseurs" }, { id: "lunettes", name: "Lunettes", price: 40 }, { id: "monocle", name: "Monocle", price: 60 },
      { id: "cache-oeil", name: "Cache-œil", price: 50 }, { id: "moustache", name: "Moustache", price: 70 }, { id: "masque", name: "Masque", price: 80 }
    ] },
    { id: "costume", name: "Costume", icon: "👕", crop: "body", choices: [
      { id: "aucun", name: "Aucun" }, { id: "tunique", name: "Tunique" }, { id: "gilet", name: "Gilet" }, { id: "robe", name: "Robe de mage", price: 80 },
      { id: "mariniere", name: "Marinière", price: 60 }, { id: "salopette", name: "Salopette", price: 60 }, { id: "armure", name: "Armure", price: 150 },
      { id: "kimono", name: "Kimono", price: 120 }, { id: "pourpoint", name: "Mousquetaire", price: 140 }, { id: "etoilee", name: "Robe étoilée", price: 220 }
    ] },
    { id: "costumeColor", name: "Couleur du costume", colorOf: "costume", choices: CLOTH },
    { id: "shoes", name: "Souliers", icon: "🥾", crop: "body", choices: [
      { id: "aucuns", name: "Aucuns" }, { id: "sandales", name: "Sandales" }, { id: "chaussons", name: "Chaussons", price: 30 }, { id: "bottes", name: "Bottes", price: 60 }
    ] },
    { id: "shoesColor", name: "Couleur des souliers", colorOf: "shoes", start: "brun", choices: CLOTH },
    { id: "cape", name: "Dos", icon: "🧥", crop: "all", choices: [
      { id: "aucune", name: "Rien" }, { id: "longue", name: "Cape" }, { id: "sac", name: "Sac à dos", price: 50 }, { id: "feuilles", name: "Cape de feuilles", price: 90 },
      { id: "royale", name: "Cape royale", price: 180 }, { id: "etoilee", name: "Cape étoilée", price: 200 }, { id: "ailes", name: "Ailes", price: 300 }
    ] },
    { id: "capeColor", name: "Couleur", colorOf: "cape", start: "rouge", choices: CLOTH },
    { id: "neck", name: "Cou", icon: "🧣", crop: "body", choices: [
      { id: "rien", name: "Rien" }, { id: "foulard", name: "Foulard" }, { id: "grelot", name: "Grelot", price: 30 }, { id: "noeud", name: "Nœud", price: 30 },
      { id: "echarpe", name: "Écharpe", price: 50 }, { id: "medaille", name: "Médaille", price: 100 }
    ] },
    { id: "neckColor", name: "Couleur", colorOf: "neck", start: "rouge", choices: CLOTH },
    { id: "hat", name: "Chapeau", icon: "🎩", crop: "head", choices: [
      { id: "aucun", name: "Aucun" }, { id: "bandana", name: "Bandana" }, { id: "paille", name: "Paille", price: 40 }, { id: "bonnet", name: "Bonnet", price: 40 },
      { id: "capuche", name: "Capuche", price: 60 }, { id: "toque", name: "Toque", price: 60 }, { id: "fleurs", name: "Fleurs", price: 70 }, { id: "mage", name: "Mage", price: 90 },
      { id: "casque", name: "Casque", price: 110 }, { id: "pirate", name: "Pirate", price: 130 }, { id: "mousquetaire", name: "Mousquetaire", price: 140 }, { id: "couronne", name: "Couronne", price: 350 }
    ] },
    { id: "hatColor", name: "Couleur du chapeau", colorOf: "hat", choices: CLOTH },
    { id: "held", name: "Objet", icon: "⚔️", crop: "all", choices: [
      { id: "rien", name: "Rien" }, { id: "fleur", name: "Fleur" }, { id: "sucette", name: "Sucette", price: 30 }, { id: "dague", name: "Dague", price: 50 },
      { id: "poisson", name: "Baguette poisson", price: 70 }, { id: "fiole", name: "Fiole", price: 70 }, { id: "epee", name: "Épée", price: 80 }, { id: "baton", name: "Bâton", price: 80 },
      { id: "arc", name: "Arc", price: 90 }, { id: "hache", name: "Hache", price: 100 }, { id: "lance", name: "Lance", price: 110 }, { id: "trident", name: "Trident", price: 160 }
    ] },
    { id: "heldColor", name: "Matière", colorOf: "held", choices: [
      { id: "acier", name: "Acier", color: "#b9c0c0" }, { id: "bronze", name: "Bronze", color: "#cf8648", price: 40 }, { id: "or", name: "Or", color: "#f0bd3e", price: 120 },
      { id: "cristal", name: "Cristal", color: "#8fdcf5", price: 200 }, { id: "rubis", name: "Rubis", color: "#e2566a", price: 200 }
    ] },
    { id: "shield", name: "Bouclier", icon: "🛡️", crop: "body", choices: [
      { id: "aucun", name: "Aucun" }, { id: "rond", name: "Rond", price: 50 }, { id: "ecu", name: "Écu", price: 90 }, { id: "pelote", name: "Pelote", price: 120 }
    ] },
    { id: "shieldColor", name: "Couleur du bouclier", colorOf: "shield", choices: CLOTH }
  ];

  // Tenue de départ de chaque métier. Ses pièces sont offertes au chaton qui exerce ce métier.
  const JOB_LOOKS = {
    epeiste: { fur: "roux", pattern: "tigre", costume: "tunique", costumeColor: "brun", cape: "longue", capeColor: "ardoise", held: "epee" },
    mage: { fur: "gris", pattern: "tigre", eyeColor: "vert", costume: "robe", costumeColor: "bleu", hat: "mage", hatColor: "bleu", held: "baton" },
    archer: { fur: "chocolat", pattern: "tigre", costume: "tunique", costumeColor: "sapin", cape: "longue", capeColor: "sapin", held: "arc" },
    guerrier: { fur: "creme", costume: "armure", costumeColor: "ardoise", hat: "casque", hatColor: "rouge", shoes: "bottes", held: "hache" },
    alchimiste: { fur: "roux", pattern: "tigre", costume: "tunique", costumeColor: "sapin", cape: "longue", capeColor: "vert", held: "fiole" },
    clerc: { fur: "gris", pattern: "tigre", eyeColor: "vert", costume: "robe", costumeColor: "creme", hat: "capuche", hatColor: "creme", held: "baton" },
    voleur: { fur: "nuit", eyes: "malins", costume: "tunique", costumeColor: "ardoise", cape: "longue", capeColor: "ardoise", hat: "capuche", hatColor: "ardoise", held: "dague" },
    chevalier: { fur: "creme", costume: "armure", costumeColor: "bleu", hat: "casque", hatColor: "bleu", held: "epee", shield: "rond", shieldColor: "brun" }
  };

  function byId(list, id) { return list.find(function (entry) { return entry.id === id; }); }
  function field(fieldId) { return byId(FIELDS, fieldId); }
  function choiceOf(fieldId, choiceId) { return byId(field(fieldId).choices, choiceId); }

  // Une valeur absente ou inconnue reprend le choix de départ du champ.
  function normalize(look) {
    const result = {};
    FIELDS.forEach(function (entry) {
      const wanted = look && look[entry.id];
      result[entry.id] = byId(entry.choices, wanted) ? wanted : entry.start || entry.choices[0].id;
    });
    return result;
  }

  function jobLook(jobId) { return normalize(JOB_LOOKS[jobId]); }

  function randomLook(random) {
    const look = {};
    FIELDS.forEach(function (entry) { look[entry.id] = entry.choices[Math.floor(random() * entry.choices.length)].id; });
    return look;
  }

  // Forme courte d'une apparence, pour l'adresse d'un mini-jeu ouvert dans sa propre page.
  function encode(look) {
    const complete = normalize(look);
    return FIELDS.map(function (entry) { return complete[entry.id]; }).join(".");
  }

  function decode(text) {
    if (!text) return null;
    const values = String(text).split(".");
    const look = {};
    FIELDS.forEach(function (entry, index) { look[entry.id] = values[index]; });
    return normalize(look);
  }

  const api = { FIELDS: FIELDS, JOB_LOOKS: JOB_LOOKS, field: field, choiceOf: choiceOf, normalize: normalize, jobLook: jobLook, randomLook: randomLook, encode: encode, decode: decode };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KittenCatalog = api;
})(typeof window !== "undefined" ? window : globalThis);
