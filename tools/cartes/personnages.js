// Qui est sur chaque carte du royaume : son lieu (decors.js), sa tenue (src/chaton/catalog.js) et ce qu'il tient (objets.js).
// animal : pièces d'animaux.js posées sur le corps du chaton. creature : animal dessiné en entier. Les chats du jeu gardent leur portrait pour modèle.
"use strict";

const MOUSE_GREY = { color: "#a39a94", mark: "#6b625c", light: "#f1ebe4" };
const mouseFur = (color, mark, light) => ({ color, mark, light });

module.exports = {
  // --- Cartes de départ ---
  "milo": { scene: "laine", object: "pelote", look: { fur: "gris", pattern: "tigre", eyeColor: "vert", costume: "gilet", costumeColor: "brun", neck: "echarpe", neckColor: "rouge" } },
  "mina": { scene: "marche", look: { fur: "roux", pattern: "tigre", eyeColor: "vert", costume: "salopette", costumeColor: "bleu", hat: "bandana", hatColor: "rouge", held: "poisson" } },
  "brindille": { scene: "forge", object: "marteau", look: { fur: "roux", pattern: "tigre", costume: "salopette", costumeColor: "brun", neck: "foulard", neckColor: "rouge" } },
  "pistache": { scene: "rue", object: "parchemin", look: { fur: "roux", pattern: "tigre", eyeColor: "vert", mouth: "joie", costume: "tunique", costumeColor: "vert", cape: "sac", capeColor: "brun", neck: "foulard", neckColor: "or", hat: "mousquetaire", hatColor: "sapin" } },
  "miaouline": { scene: "ecole", object: "livre", look: { fur: "nuit", pattern: "siamois", eyeColor: "vert", costume: "robe", costumeColor: "violet", hat: "mage", hatColor: "violet" } },
  "etoile": { scene: "nuit", look: { fur: "miel", pattern: "etoile", eyes: "etoiles", eyeColor: "bleu", costume: "etoilee", costumeColor: "bleu", cape: "etoilee", capeColor: "violet", held: "baton" } },
  "grisette": { scene: "sousbois", look: { fur: "gris", pattern: "tigre", eyes: "malins", eyeColor: "bleu", mouth: "malice", costume: "tunique", costumeColor: "rose", neck: "foulard", neckColor: "rouge", held: "dague" } },
  "ombre": { scene: "archives", look: { fur: "nuit", eyes: "malins", glasses: "moustache", costume: "tunique", costumeColor: "noir", cape: "longue", capeColor: "violet", hat: "mousquetaire", hatColor: "noir" } },
  "comtesse": { scene: "cale", object: "piece", look: { fur: "blanc", tail: "panache", eyes: "doux", eyeColor: "bleu", costume: "robe", costumeColor: "rose", cape: "royale", capeColor: "violet", neck: "medaille", hat: "couronne" } },
  "partageur": { scene: "boulangerie", object: "gateau", look: { fur: "roux", eyeColor: "bleu", glasses: "moustache", costume: "tunique", costumeColor: "creme", hat: "toque", hatColor: "rouge" } },
  "divina": { scene: "rayons", object: "parchemin", look: { fur: "creme", pattern: "siamois", eyeColor: "bleu", costume: "robe", costumeColor: "turquoise", neck: "medaille" } },
  "capitaine": { scene: "quai", object: "longuevue", look: { fur: "gris", glasses: "moustache", costume: "pourpoint", costumeColor: "bleu", hat: "pirate", hatColor: "bleu" } },

  // --- Village des Chatons ---
  "biscotte": { scene: "cuisine", object: "pain", look: { fur: "roux", pattern: "chaussettes", eyeColor: "vert", mouth: "joie", costume: "robe", costumeColor: "rouge", hat: "toque", hatColor: "creme" } },
  "moustache": { scene: "taverne", object: "chope", look: { fur: "roux", pattern: "tigre", glasses: "moustache", costume: "gilet", costumeColor: "brun" } },
  "pie": { scene: "remparts", creature: "bird", fur: "#3a4058", light: "#fbf8ef", wing: "#2f5f93", beak: "#f0a32b", eyes: "malins", neck: "foulard", neckColor: "rouge", object: "piece" },
  "ragout": { scene: "cuisine", object: "cuillere", look: { fur: "miel", pattern: "tigre", mouth: "langue", costume: "salopette", costumeColor: "vert", neck: "foulard", neckColor: "rouge", hat: "toque", hatColor: "vert" } },
  "fine-lame": { scene: "remparts", look: { fur: "roux", pattern: "tigre", costume: "tunique", costumeColor: "brun", cape: "longue", capeColor: "ardoise", held: "epee" } },
  "sardinette": { scene: "ruisseau", object: "canne", look: { fur: "creme", pattern: "chaussettes", eyeColor: "vert", costume: "mariniere", costumeColor: "bleu", hat: "paille", hatColor: "bleu" } },
  "mitaine": { scene: "laine", object: "tasse", look: { fur: "blanc", tail: "panache", glasses: "lunettes", costume: "robe", costumeColor: "rouge", neck: "echarpe", neckColor: "rose" } },
  "ritournelle": { scene: "taverne", object: "luth", look: { fur: "miel", pattern: "tigre", eyes: "rieurs", mouth: "joie", costume: "gilet", costumeColor: "vert", cape: "longue", capeColor: "rouge", hat: "mousquetaire", hatColor: "rouge" } },
  "souris-voleuse": { scene: "remparts", animal: "mouse", fur: MOUSE_GREY, look: { eyes: "malins", mouth: "malice", costume: "tunique", costumeColor: "brun", cape: "sac", capeColor: "brun", hat: "bandana", hatColor: "rose", neck: "foulard", neckColor: "rose" }, object: "fromage" },
  "azur": { scene: "remparts", look: { fur: "gris", pattern: "tigre", eyeColor: "vert", costume: "robe", costumeColor: "bleu", hat: "mage", hatColor: "bleu", held: "baton" } },
  "bobine": { scene: "laine", object: "pelote", look: { fur: "blanc", pattern: "taches", eyeColor: "bleu", costume: "salopette", costumeColor: "rose", neck: "noeud", neckColor: "rose", hat: "bandana", hatColor: "rose" } },
  "souris-mosaique": { scene: "souterrain", animal: "mouse", fur: mouseFur("#b9a5cf", "#7c6796", "#f3ecfa"), object: "marteau", look: { eyeColor: "bleu", costume: "salopette", costumeColor: "turquoise", hat: "bonnet", hatColor: "or" } },
  "enclume": { scene: "forge", object: "marteau", look: { fur: "chocolat", pattern: "tigre", eyeColor: "vert", costume: "salopette", costumeColor: "ardoise", hat: "bandana", hatColor: "rouge" } },
  "roi-souris": { scene: "tresor", animal: "mouse", fur: MOUSE_GREY, object: "fromage", look: { eyes: "malins", mouth: "malice", costume: "robe", costumeColor: "rouge", cape: "royale", capeColor: "violet", hat: "couronne", neck: "medaille" } },
  "hachette": { scene: "remparts", look: { fur: "creme", eyeColor: "vert", costume: "armure", costumeColor: "ardoise", hat: "casque", hatColor: "rouge", held: "hache" } },
  "bouclier": { scene: "remparts", look: { fur: "blanc", eyeColor: "bleu", costume: "armure", costumeColor: "bleu", hat: "casque", hatColor: "bleu", held: "epee", shield: "rond", shieldColor: "bleu" } },
  "plateau": { scene: "taverne", object: "chope", look: { fur: "nuit", pattern: "chaussettes", eyeColor: "vert", mouth: "joie", costume: "gilet", costumeColor: "noir", neck: "noeud", neckColor: "rouge" } },
  "souris-chapeau": { scene: "rue", animal: "mouse", fur: MOUSE_GREY, look: { glasses: "monocle", mouth: "malice", costume: "pourpoint", costumeColor: "violet", neck: "noeud", neckColor: "rose", hat: "mousquetaire", hatColor: "noir" } },

  // --- Port des Moustaches ---
  "bernique": { scene: "entrepot", object: "cuillere", look: { fur: "blanc", pattern: "taches", eyeColor: "vert", mouth: "joie", costume: "tunique", costumeColor: "or", neck: "foulard", neckColor: "rouge" } },
  "bigorneau": { scene: "quai", object: "corde", look: { fur: "roux", pattern: "tigre", eyeColor: "vert", costume: "mariniere", costumeColor: "bleu", cape: "sac", capeColor: "brun", neck: "foulard", neckColor: "rouge", hat: "bonnet", hatColor: "rouge" } },
  "crabe": { scene: "plage", creature: "crab", fur: "#e2512f", light: "#f7a07a", eyes: "malins" },
  "mouette": { scene: "quai", creature: "bird", fur: "#fbfaf4", light: "#ffffff", wing: "#9fb0bf", beak: "#f2a52c", hooked: true, eyes: "rieurs" },
  "tricorne": { scene: "pont", look: { fur: "miel", pattern: "tigre", glasses: "cache-oeil", mouth: "malice", costume: "pourpoint", costumeColor: "rouge", hat: "pirate", hatColor: "noir", held: "epee", heldColor: "or" } },
  "perlette": { scene: "plage", look: { fur: "brume", eyeColor: "bleu", mouth: "joie", glasses: "lunettes", costume: "kimono", costumeColor: "turquoise", neck: "medaille", held: "trident", heldColor: "cristal" } },
  "cordage": { scene: "voilerie", object: "corde", look: { fur: "nuit", pattern: "chaussettes", eyeColor: "vert", costume: "mariniere", costumeColor: "bleu", neck: "foulard", neckColor: "rouge", hat: "bandana", hatColor: "bleu" } },
  "pince-dor": { scene: "pont", creature: "crab", fur: "#cf4527", light: "#f0b04a", eyes: "malins", hat: "pirate", hatColor: "noir", object: "piece" },
  "boussole": { scene: "quai", object: "parchemin", look: { fur: "miel", pattern: "tigre", eyeColor: "vert", glasses: "rousseur", costume: "tunique", costumeColor: "turquoise", cape: "sac", capeColor: "brun", hat: "paille", hatColor: "rouge" } },
  "ficelle": { scene: "voilerie", object: "corde", look: { fur: "chocolat", pattern: "tigre", eyeColor: "vert", costume: "gilet", costumeColor: "or", neck: "foulard", neckColor: "creme" } },
  "vigie": { scene: "pont", object: "longuevue", look: { fur: "brume", pattern: "tigre", costume: "mariniere", costumeColor: "ardoise", hat: "bonnet", hatColor: "bleu" } },
  "souris-quai": { scene: "entrepot", animal: "mouse", fur: mouseFur("#8e8078", "#5c5049", "#eee4da"), look: { eyes: "malins", eyeColor: "vert", mouth: "malice", costume: "mariniere", costumeColor: "bleu", hat: "bandana", hatColor: "rouge", held: "poisson" } },

  // --- Épave du Grand Thon ---
  "coquillette": { scene: "cambuse", object: "tasse", look: { fur: "blanc", pattern: "taches", costume: "salopette", costumeColor: "bleu", neck: "noeud", neckColor: "bleu", hat: "bandana", hatColor: "rouge" } },
  "octave": { scene: "epave", creature: "octopus", fur: "#7a57a8", light: "#c9a8e0", eyes: "malins", hat: "pirate", hatColor: "bleu", object: "lanterne" },
  "petit-poulpe": { scene: "fonds", creature: "octopus", fur: "#f09a8c", light: "#ffd3c9", eyeColor: "bleu", hat: "bonnet", hatColor: "rouge" },
  "moussaillon": { scene: "pont", object: "loupe", look: { fur: "roux", eyeColor: "bleu", mouth: "surprise", costume: "mariniere", costumeColor: "rouge", neck: "foulard", neckColor: "rouge", hat: "bonnet", hatColor: "rouge" } },
  "bulle": { scene: "fonds", creature: "puffer", fur: "#f6cf55", light: "#fffbe6", wing: "#f0a03c", eyeColor: "bleu" },
  "louche": { scene: "cambuse", object: "cuillere", look: { fur: "chocolat", costume: "tunique", costumeColor: "creme", neck: "foulard", neckColor: "bleu", hat: "toque", hatColor: "bleu" } },
  "boulon": { scene: "scaphandres", object: "cle", look: { fur: "gris", pattern: "tigre", eyeColor: "vert", costume: "salopette", costumeColor: "turquoise", cape: "sac", capeColor: "or", neck: "foulard", neckColor: "or" } },
  "hublot": { scene: "cale", object: "lanterne", look: { fur: "chocolat", pattern: "tigre", eyeColor: "vert", glasses: "moustache", costume: "pourpoint", costumeColor: "ardoise", neck: "foulard", neckColor: "rouge", hat: "bonnet", hatColor: "rouge" } },
  "souris-cale": { scene: "cale", animal: "mouse", fur: mouseFur("#77808c", "#4c545f", "#e4e8ee"), object: "bougie", look: { costume: "gilet", costumeColor: "brun", neck: "echarpe", neckColor: "brun", hat: "bonnet", hatColor: "brun" } },
  "hippolyte": { scene: "fonds", creature: "seahorse", fur: "#7fc9a8", light: "#d9f5e6", wing: "#f0a03c" },
  "feutree": { scene: "epave", look: { fur: "nuit", eyes: "malins", eyeColor: "vert", costume: "tunique", costumeColor: "ardoise", cape: "longue", capeColor: "sapin", hat: "capuche", hatColor: "sapin", held: "dague" } },
  "soudure": { scene: "scaphandres", object: "cle", look: { fur: "miel", eyeColor: "bleu", glasses: "lunettes", costume: "salopette", costumeColor: "ardoise", neck: "foulard", neckColor: "rouge" } },

  // --- Collines des Moulins ---
  "farinette": { scene: "boulangerie", object: "panier", look: { fur: "roux", pattern: "tigre", eyeColor: "vert", mouth: "joie", costume: "robe", costumeColor: "or", hat: "bandana", hatColor: "rouge" } },
  "gustave": { scene: "moulin", object: "epi", look: { fur: "gris", pattern: "chaussettes", eyeColor: "vert", costume: "salopette", costumeColor: "creme", cape: "sac", capeColor: "creme", hat: "toque", hatColor: "creme" } },
  "mulot-tournevis": { scene: "mecanique", animal: "vole", fur: mouseFur("#b0693a", "#6f3c1c", "#f2d3b0"), object: "tournevis", look: { eyes: "malins", mouth: "malice", costume: "salopette", costumeColor: "bleu", neck: "foulard", neckColor: "rouge" } },
  "epi": { scene: "bles", object: "epi", look: { fur: "miel", pattern: "tigre", eyeColor: "vert", costume: "tunique", costumeColor: "vert", hat: "paille", hatColor: "vert" } },
  "souris-levure": { scene: "boulangerie", animal: "mouse", fur: mouseFur("#f1e6d6", "#b9a78e", "#ffffff"), object: "pain", look: { eyeColor: "bleu", mouth: "joie", costume: "robe", costumeColor: "or", hat: "toque", hatColor: "or" } },
  "corbeau": { scene: "bles", creature: "bird", fur: "#4b4a63", light: "#6f6e8c", wing: "#35344a", beak: "#d9952c", eyes: "malins", neck: "echarpe", neckColor: "or" },
  "mecano": { scene: "mecanique", object: "cle", look: { fur: "roux", pattern: "tigre", eyeColor: "bleu", costume: "salopette", costumeColor: "bleu", neck: "foulard", neckColor: "or", hat: "bandana", hatColor: "brun" } },
  "rouille-poil": { scene: "mecanique", animal: "mouse", fur: mouseFur("#8f8a90", "#5a555c", "#e6e0e2"), object: "cle", look: { eyeColor: "vert", costume: "gilet", costumeColor: "brun", neck: "foulard", neckColor: "rouge" } },
  "grincheux": { scene: "moulin", object: "engrenage", mood: "angry", look: { fur: "roux", pattern: "tigre", tail: "panache", costume: "gilet", costumeColor: "ardoise", hat: "mousquetaire", hatColor: "brun" } },
  "ressort": { scene: "mecanique", object: "engrenage", look: { fur: "gris", eyeColor: "vert", mouth: "langue", glasses: "monocle", costume: "salopette", costumeColor: "or", hat: "bonnet", hatColor: "ardoise" } },
  "girouette": { scene: "ciel", look: { fur: "blanc", eyeColor: "bleu", costume: "tunique", costumeColor: "turquoise", cape: "ailes", capeColor: "bleu", hat: "fleurs", hatColor: "bleu", held: "fleur" } },
  "fiole": { scene: "moulin", object: "potion", look: { fur: "roux", pattern: "tigre", eyeColor: "vert", glasses: "lunettes", costume: "tunique", costumeColor: "sapin", cape: "longue", capeColor: "vert" } },

  // --- Forêt Interdite ---
  "sureau": { scene: "herbes", object: "bouquet", look: { fur: "roux", pattern: "tigre", eyeColor: "vert", costume: "salopette", costumeColor: "vert", hat: "paille", hatColor: "vert" } },
  "sylve": { scene: "sanctuaire", look: { fur: "menthe", pattern: "tigre", eyeColor: "vert", costume: "tunique", costumeColor: "sapin", cape: "feuilles", capeColor: "vert", hat: "capuche", hatColor: "vert", held: "baton" } },
  "mousseux": { scene: "sanctuaire", creature: "bush", fur: "#7fae4a", light: "#a5cf62", wing: "#5b8a3c" },
  "verveine": { scene: "herbes", object: "bouquet", look: { fur: "miel", pattern: "chaussettes", eyeColor: "vert", costume: "robe", costumeColor: "vert", cape: "sac", capeColor: "brun", hat: "fleurs", hatColor: "violet" } },
  "racinette": { scene: "herbes", creature: "carrot", fur: "#f0924a", light: "#8fcf62", wing: "#5cae48", eyeColor: "vert", neck: "noeud", neckColor: "vert" },
  "souris-racines": { scene: "sousbois", animal: "mouse", fur: mouseFur("#a8825f", "#6b4c30", "#f0dfc9"), object: "carotte", look: { eyeColor: "vert", costume: "tunique", costumeColor: "vert", cape: "feuilles", capeColor: "vert", hat: "bonnet", hatColor: "rouge" } },
  "filou": { scene: "sousbois", animal: "fox", object: "loupe", look: { eyes: "malins", eyeColor: "vert", mouth: "malice", costume: "gilet", costumeColor: "vert", neck: "foulard", neckColor: "rouge" } },
  "ecureuil": { scene: "sousbois", animal: "squirrel", object: "panier", look: { eyes: "malins", eyeColor: "vert", mouth: "malice", costume: "tunique", costumeColor: "sapin", neck: "foulard", neckColor: "rouge" } },
  "herisson": { scene: "sousbois", animal: "hedgehog", mood: "angry", look: { costume: "gilet", costumeColor: "sapin" } },
  "flechette": { scene: "sousbois", look: { fur: "chocolat", pattern: "tigre", eyeColor: "vert", costume: "tunique", costumeColor: "sapin", cape: "longue", capeColor: "sapin", hat: "mousquetaire", hatColor: "vert", held: "arc" } },
  "copeau": { scene: "menuiserie", object: "scie", look: { fur: "miel", costume: "salopette", costumeColor: "sapin", hat: "bandana", hatColor: "vert" } },
  "baroud": { scene: "sanctuaire", object: "lanterne", look: { fur: "roux", pattern: "leopard", costume: "gilet", costumeColor: "brun", cape: "sac", capeColor: "vert", neck: "foulard", neckColor: "or", hat: "mousquetaire", hatColor: "brun" } },

  // --- Montagnes des Bâtisseurs ---
  "flocon": { scene: "sommet", animal: "goat", object: "bouquet", look: { eyeColor: "bleu", mouth: "joie", neck: "grelot", neckColor: "rouge" } },
  "belier": { scene: "sommet", animal: "ram", mood: "angry", look: {} },
  "fondue": { scene: "chalet", object: "fromage", look: { fur: "creme", eyeColor: "bleu", mouth: "joie", costume: "robe", costumeColor: "rouge", hat: "toque", hatColor: "rouge" } },
  "souris-neiges": { scene: "sommet", animal: "mouse", fur: mouseFur("#e4edf5", "#9fb3c6", "#ffffff"), look: { eyeColor: "bleu", costume: "tunique", costumeColor: "bleu", neck: "echarpe", neckColor: "rouge", hat: "bonnet", hatColor: "bleu" } },
  "edelweiss": { scene: "sommet", object: "bouquet", look: { fur: "brume", eyeColor: "vert", costume: "robe", costumeColor: "violet", hat: "fleurs", hatColor: "creme" } },
  "panier": { scene: "chalet", object: "panier", look: { fur: "blanc", pattern: "taches", costume: "armure", costumeColor: "vert", neck: "echarpe", neckColor: "rouge" } },
  "rabot": { scene: "chantier", object: "scie", look: { fur: "roux", pattern: "tigre", glasses: "lunettes", costume: "salopette", costumeColor: "brun" } },
  "marmottes": { scene: "chantier", group: [
    { x: -72, y: 96, scale: 0.6, animal: "marmot", hardHat: true, look: { eyeColor: "vert", costume: "salopette", costumeColor: "rouge" } },
    { x: 260, y: 96, scale: 0.6, animal: "marmot", hardHat: true, look: { mouth: "langue", costume: "salopette", costumeColor: "vert" } },
    { x: 80, y: 66, scale: 0.78, animal: "marmot", hardHat: true, object: "marteau", look: { mouth: "joie", costume: "salopette", costumeColor: "bleu", neck: "foulard", neckColor: "rouge" } }
  ] },
  "rocaille": { scene: "chantier", object: "marteau", look: { fur: "gris", pattern: "tigre", glasses: "moustache", costume: "gilet", costumeColor: "brun", neck: "echarpe", neckColor: "creme" } },
  "rocambole": { scene: "sommet", animal: "ibex", look: { eyes: "malins", costume: "armure", costumeColor: "ardoise", cape: "royale", capeColor: "sapin", held: "lance" } },
  "choucas": { scene: "sommet", creature: "bird", fur: "#3f4a5c", light: "#8b9bb0", wing: "#2d3543", beak: "#f2c14a", eyeColor: "bleu", hat: "bonnet", hatColor: "rouge" },
  "cordee": { scene: "sommet", object: "corde", look: { fur: "gris", pattern: "taches", eyeColor: "vert", costume: "gilet", costumeColor: "rouge", cape: "sac", capeColor: "rouge", neck: "foulard", neckColor: "or", hat: "bandana", hatColor: "rouge" } },

  // --- Grande Bibliothèque ---
  "ronron": { scene: "infirmerie", object: "tasse", look: { fur: "gris", pattern: "tigre", eyeColor: "vert", glasses: "monocle", costume: "gilet", costumeColor: "sapin", neck: "noeud", neckColor: "rouge" } },
  "aube": { scene: "infirmerie", look: { fur: "creme", eyeColor: "bleu", costume: "robe", costumeColor: "creme", hat: "capuche", hatColor: "creme", neck: "medaille", held: "baton", heldColor: "or" } },
  "baume": { scene: "rayons", object: "potion", look: { fur: "roux", pattern: "chaussettes", costume: "tunique", costumeColor: "or", cape: "sac", capeColor: "brun", neck: "echarpe", neckColor: "turquoise" } },
  "ver-gourmand": { scene: "rayons", creature: "worm", fur: "#8fc24a", light: "#d3ec8f" },
  "tisane": { scene: "infirmerie", object: "tasse", look: { fur: "blanc", eyeColor: "vert", costume: "robe", costumeColor: "turquoise", hat: "bandana", hatColor: "turquoise" } },
  "souris-encre": { scene: "ecritoire", animal: "mouse", fur: mouseFur("#5a6288", "#363c5a", "#cfd4ea"), object: "plume", look: { glasses: "lunettes", costume: "gilet", costumeColor: "noir", neck: "noeud", neckColor: "bleu" } },
  "madame-page": { scene: "rayons", object: "livre", look: { fur: "nuit", eyeColor: "vert", glasses: "lunettes", costume: "robe", costumeColor: "violet", neck: "noeud", neckColor: "rouge" } },
  "sepia": { scene: "archives", object: "lanterne", look: { fur: "miel", pattern: "chaussettes", tail: "panache", costume: "robe", costumeColor: "brun", cape: "longue", capeColor: "brun", neck: "medaille" } },
  "roi-archives": { scene: "archives", animal: "mouse", fur: MOUSE_GREY, object: "livre", look: { glasses: "lunettes", mouth: "malice", costume: "robe", costumeColor: "or", cape: "royale", capeColor: "violet", hat: "couronne" } },
  "refrain": { scene: "rayons", object: "luth", look: { fur: "chocolat", pattern: "tigre", eyes: "rieurs", mouth: "joie", costume: "gilet", costumeColor: "bleu", cape: "longue", capeColor: "violet", hat: "mousquetaire", hatColor: "violet" } },
  "veilleuse": { scene: "archives", object: "bougie", look: { fur: "nuit", pattern: "etoile", costume: "etoilee", costumeColor: "violet", hat: "capuche", hatColor: "violet" } },
  "plume": { scene: "ecritoire", object: "plume", look: { fur: "creme", pattern: "taches", eyeColor: "bleu", glasses: "rousseur", costume: "gilet", costumeColor: "brun", neck: "noeud", neckColor: "turquoise" } }
};
