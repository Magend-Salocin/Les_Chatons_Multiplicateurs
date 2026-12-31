// Éditeur de chaton : options proposées, modèles de départ et contrôle d'une apparence.
(function (root) {
  "use strict";

  const CLOTH = [
    { id: "bleu", name: "Bleu", color: "#3f7299" },
    { id: "ardoise", name: "Ardoise", color: "#5b5f51" },
    { id: "vert", name: "Vert", color: "#647f45" },
    { id: "brun", name: "Brun", color: "#80583a" },
    { id: "rouge", name: "Rouge", color: "#b8432f" },
    { id: "violet", name: "Violet", color: "#765396" },
    { id: "or", name: "Or", color: "#e2a531" },
    { id: "creme", name: "Crème", color: "#ecdcb8" }
  ];

  // Chaque champ est une propriété de l'apparence. crop : partie du chaton montrée dans la vignette.
  const FIELDS = [
    { id: "fur", tab: "pelage", name: "Couleur", choices: [
      { id: "roux", name: "Roux", color: "#ee9438", mark: "#b85c1c", light: "#ffe3b0" },
      { id: "gris", name: "Gris", color: "#a39b8c", mark: "#655e54", light: "#e9e2d3" },
      { id: "creme", name: "Crème", color: "#f1d5a2", mark: "#c4945a", light: "#fff6e2" },
      { id: "blanc", name: "Blanc", color: "#f7f0e2", mark: "#b9a78e", light: "#ffffff" },
      { id: "nuit", name: "Nuit", color: "#66616e", mark: "#3f3a47", light: "#cfc8d2" },
      { id: "chocolat", name: "Chocolat", color: "#94623f", mark: "#5c3620", light: "#ecd0ab" }
    ] },
    { id: "pattern", tab: "pelage", name: "Motif", crop: "body", choices: [
      { id: "uni", name: "Uni" }, { id: "tigre", name: "Tigré" }, { id: "taches", name: "Taches" },
      { id: "chaussettes", name: "Chaussettes" }, { id: "siamois", name: "Siamois" }
    ] },
    { id: "ears", tab: "pelage", name: "Oreilles", crop: "head", choices: [
      { id: "pointues", name: "Pointues" }, { id: "rondes", name: "Rondes" }, { id: "pliees", name: "Pliées" }
    ] },
    { id: "tail", tab: "pelage", name: "Queue", crop: "body", choices: [
      { id: "longue", name: "Longue" }, { id: "panache", name: "Panache" }, { id: "courte", name: "Courte" }
    ] },
    { id: "eyes", tab: "visage", name: "Yeux", crop: "face", choices: [
      { id: "ronds", name: "Ronds" }, { id: "malins", name: "Malins" }, { id: "etoiles", name: "Étoiles" }, { id: "rieurs", name: "Rieurs" }
    ] },
    { id: "eyeColor", tab: "visage", name: "Couleur des yeux", choices: [
      { id: "ambre", name: "Ambre", color: "#d9b13f" }, { id: "vert", name: "Vert", color: "#86a95b" },
      { id: "bleu", name: "Bleu", color: "#69afd3" }, { id: "noisette", name: "Noisette", color: "#ad713b" }
    ] },
    { id: "mouth", tab: "visage", name: "Bouche", crop: "face", choices: [
      { id: "sourire", name: "Sourire" }, { id: "joie", name: "Joie" }, { id: "malice", name: "Malice" }
    ] },
    { id: "costume", tab: "costume", name: "Costume", crop: "body", choices: [
      { id: "aucun", name: "Aucun" }, { id: "tunique", name: "Tunique" }, { id: "robe", name: "Robe de mage" },
      { id: "armure", name: "Armure" }, { id: "gilet", name: "Gilet" }
    ] },
    { id: "costumeColor", tab: "costume", name: "Couleur du costume", choices: CLOTH },
    { id: "cape", tab: "cape", name: "Cape", crop: "body", choices: [
      { id: "aucune", name: "Aucune" }, { id: "longue", name: "Voyageur" }, { id: "feuilles", name: "Feuilles" }, { id: "royale", name: "Royale" }
    ] },
    { id: "capeColor", tab: "cape", name: "Couleur de la cape", choices: CLOTH },
    { id: "neck", tab: "cape", name: "Autour du cou", crop: "body", choices: [
      { id: "rien", name: "Rien" }, { id: "grelot", name: "Grelot" }, { id: "noeud", name: "Nœud" }
    ] },
    { id: "hat", tab: "chapeau", name: "Chapeau", crop: "head", choices: [
      { id: "aucun", name: "Aucun" }, { id: "mage", name: "Mage" }, { id: "mousquetaire", name: "Mousquetaire" },
      { id: "casque", name: "Casque" }, { id: "bandana", name: "Bandana" }, { id: "couronne", name: "Couronne" }
    ] },
    { id: "hatColor", tab: "chapeau", name: "Couleur du chapeau", choices: CLOTH },
    { id: "held", tab: "objet", name: "Dans la patte", crop: "all", choices: [
      { id: "rien", name: "Rien" }, { id: "epee", name: "Épée" }, { id: "baton", name: "Bâton" }, { id: "poisson", name: "Baguette poisson" }
    ] }
  ];

  const TABS = [
    { id: "pelage", name: "Pelage" }, { id: "visage", name: "Visage" }, { id: "costume", name: "Costume" },
    { id: "cape", name: "Cape et cou" }, { id: "chapeau", name: "Chapeau" }, { id: "objet", name: "Objet" }
  ];

  const IMAGES = "../../assets/visuel/game/";
  // image : le dessin actuel du jeu que le modèle cherche à retrouver.
  const PRESETS = [
    { id: "epeiste", name: "Épéiste", image: IMAGES + "atlas-metiers/planche-01-haut-gauche-epeiste.webp",
      look: { fur: "roux", pattern: "tigre", eyeColor: "ambre", costume: "tunique", costumeColor: "brun", cape: "longue", capeColor: "ardoise", held: "epee" } },
    { id: "mage", name: "Mage", image: IMAGES + "atlas-metiers/planche-01-haut-droite-mage.webp",
      look: { fur: "gris", pattern: "tigre", eyeColor: "vert", costume: "robe", costumeColor: "bleu", hat: "mage", hatColor: "bleu", held: "baton" } },
    { id: "chevalier", name: "Chevalier", image: IMAGES + "atlas-metiers/planche-02-bas-droite-chevalier.webp",
      look: { fur: "gris", pattern: "tigre", eyeColor: "ambre", costume: "armure", costumeColor: "bleu", hat: "casque", hatColor: "bleu", held: "epee" } },
    { id: "tavernier", name: "Tavernier", image: IMAGES + "pnj/pnj-tavernier.webp",
      look: { fur: "roux", pattern: "tigre", eyeColor: "noisette", mouth: "joie", costume: "gilet", costumeColor: "brun", tail: "panache" } }
  ];

  // Une valeur absente ou inconnue reprend le premier choix du champ.
  function normalize(look) {
    const result = {};
    FIELDS.forEach(function (field) {
      const wanted = look && look[field.id];
      result[field.id] = field.choices.some(function (choice) { return choice.id === wanted; }) ? wanted : field.choices[0].id;
    });
    return result;
  }

  function choiceOf(fieldId, choiceId) {
    return FIELDS.find(function (field) { return field.id === fieldId; }).choices.find(function (choice) { return choice.id === choiceId; });
  }

  function randomLook(random) {
    const look = {};
    FIELDS.forEach(function (field) { look[field.id] = field.choices[Math.floor(random() * field.choices.length)].id; });
    return look;
  }

  const api = { FIELDS: FIELDS, TABS: TABS, PRESETS: PRESETS, normalize: normalize, choiceOf: choiceOf, randomLook: randomLook };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KittenCatalog = api;
})(typeof window !== "undefined" ? window : globalThis);
