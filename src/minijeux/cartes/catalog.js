// Le royaume des territoires : les 102 cartes, leurs familles, leurs effets, leurs villages et leurs équipes. Données seulement.
(function (root) {
  "use strict";

  // Le signe donne la couleur de la carte et le genre de ses effets.
  const FAMILIES = {
    "+": { name: "Addition", tone: "food" },
    "×": { name: "Multiplication", tone: "boost" },
    "−": { name: "Soustraction", tone: "weaken" },
    "÷": { name: "Division", tone: "far" }
  };

  // ask : l'effet demande une bonne réponse. price : influence que la carte perd par rapport à son coût, pour un effet plus fort.
  const EFFECTS = {
    snack: { family: "+", kind: "food", amount: 1, ask: true, price: 0, text: "Bonne réponse : +1 croquette." },
    feast: { family: "+", kind: "food", amount: 3, ask: true, price: 1, text: "Bonne réponse : +3 croquettes." },
    draw: { family: "+", kind: "draw", amount: 1, ask: true, price: 0, text: "Bonne réponse : pioche 1 carte." },
    boost: { family: "×", kind: "boost", amount: 2, ask: true, price: 0, text: "Bonne réponse : +2 influence." },
    double: { family: "×", kind: "boost", amount: "influence", ask: true, price: 1, text: "Bonne réponse : double son influence." },
    weaken: { family: "−", kind: "weaken", amount: 1, ask: false, price: 0, text: "Retire 1 influence au chat adverse le plus fort du lieu." },
    storm: { family: "−", kind: "weaken", amount: 1, all: true, ask: false, price: 1, text: "Retire 1 influence à chaque chat adverse du lieu." },
    steal: { family: "−", kind: "steal", amount: 1, ask: false, price: 0, text: "Prend 1 croquette à l'adversaire." },
    far: { family: "÷", kind: "far", amount: 0, ask: false, price: 0, text: "Peut aller jusqu'à deux chemins de tes chats." },
    share: { family: "÷", kind: "share", amount: 1, ask: false, price: 1, text: "Donne +1 influence à chacun de tes autres chats du lieu." }
  };

  // Dans l'ordre de l'histoire : les commerçants jouent de mieux en mieux. Mêmes identifiants que dans src/data.js.
  const VILLAGES = {
    "chatons": { name: "Village des Chatons", short: "Chatons", icon: "🏡" },
    "port": { name: "Port des Moustaches", short: "Port", icon: "⛵" },
    "grand-thon": { name: "Épave du Grand Thon", short: "Épave", icon: "🚢" },
    "collines": { name: "Collines des Moulins", short: "Collines", icon: "🌾" },
    "foret": { name: "Forêt Interdite", short: "Forêt", icon: "🌲" },
    "montagnes": { name: "Montagnes des Bâtisseurs", short: "Montagnes", icon: "⛰️" },
    "bibliotheque": { name: "Grande Bibliothèque", short: "Biblio", icon: "📖" }
  };

  // monster : équipe de créatures du royaume.
  const TEAMS = {
    artisans: { name: "Artisans", icon: "🔨" },
    marins: { name: "Marins", icon: "⚓" },
    cuisiniers: { name: "Cuisiniers", icon: "🥖" },
    savants: { name: "Savants", icon: "🎓" },
    explorateurs: { name: "Explorateurs", icon: "🧭" },
    aventuriers: { name: "Aventuriers", icon: "⚔️" },
    souris: { name: "Souris", icon: "🐭", monster: true },
    chapardeurs: { name: "Chapardeurs", icon: "💰", monster: true },
    gardiens: { name: "Gardiens", icon: "🗿", monster: true }
  };

  const PNJ = "assets/visuel/game/pnj/";
  const FOES = "assets/visuel/game/ennemis/";
  const JOBS = "assets/visuel/game/atlas-metiers/";
  const DRAWINGS = "src/minijeux/cartes/images/";

  // short : nom affiché dans la main. Les cartes de départ appartiennent à tous les chatons, en deux exemplaires.
  const STARTERS = [
    { id: "milo", name: "Milo tricoteur", short: "Milo", icon: "🧶", village: "chatons", team: "artisans", effect: "snack", cost: 2, image: PNJ + "merchant-yarnshop.webp" },
    { id: "mina", name: "Mina poissonnière", short: "Mina", icon: "🐟", village: "chatons", team: "cuisiniers", effect: "snack", cost: 2, image: PNJ + "merchant-fishmonger.webp" },
    { id: "brindille", name: "Brindille forgeronne", short: "Brindille", icon: "🔨", village: "chatons", team: "artisans", effect: "snack", cost: 3, image: PNJ + "merchant-clawsmith.webp" },
    { id: "pistache", name: "Pistache la coursière", short: "Pistache", icon: "🐈", village: "chatons", team: "explorateurs", effect: "boost", cost: 2, image: PNJ + "pnj-pistache.webp" },
    { id: "miaouline", name: "Professeure Miaouline", short: "Miaouline", icon: "📚", village: "chatons", team: "savants", effect: "boost", cost: 3, image: PNJ + "pnj-professeure.webp" },
    { id: "etoile", name: "Étoile des Pelotes", short: "Étoile", icon: "🌟", village: "montagnes", team: "aventuriers", effect: "boost", cost: 4, image: DRAWINGS + "etoile.svg" },
    { id: "grisette", name: "Grisette rusée", short: "Grisette", icon: "🐈‍⬛", village: "foret", team: "chapardeurs", effect: "weaken", cost: 2, image: DRAWINGS + "grisette.svg" },
    { id: "ombre", name: "Ombre moustachue", short: "Ombre", icon: "🌙", village: "bibliotheque", team: "chapardeurs", effect: "weaken", cost: 3, image: DRAWINGS + "ombre.svg" },
    { id: "comtesse", name: "Comtesse Griffe-Douce", short: "Comtesse", icon: "🎀", village: "grand-thon", team: "aventuriers", effect: "weaken", cost: 4, image: DRAWINGS + "comtesse.svg" },
    { id: "partageur", name: "Partageur moustachu", short: "Partageur", icon: "🍰", village: "collines", team: "cuisiniers", effect: "far", cost: 2, image: DRAWINGS + "partageur.svg" },
    { id: "divina", name: "Divina la sage", short: "Divina", icon: "🧠", village: "bibliotheque", team: "savants", effect: "far", cost: 3, image: DRAWINGS + "divina.svg" },
    { id: "capitaine", name: "Capitaine Barbe-Grise", short: "Capitaine", icon: "⚓", village: "port", team: "marins", effect: "far", cost: 4, image: PNJ + "pnj-capitaine.webp" }
  ];

  // Cartes vendues par chaque commerçant (identifiant de sa boutique dans src/data.js). La première est offerte à la première victoire.
  const SELLERS = {
    "fishmonger": { village: "chatons", cards: [
      { id: "biscotte", name: "Biscotte la boulangère", short: "Biscotte", icon: "🥖", team: "cuisiniers", effect: "feast", cost: 3, image: PNJ + "pnj-biscotte.webp" },
      { id: "moustache", name: "Tavernier Moustache", short: "Moustache", icon: "🍺", team: "cuisiniers", effect: "share", cost: 4, image: PNJ + "pnj-tavernier.webp" },
      { id: "pie", name: "Pie chapardeuse", short: "La Pie", icon: "🐦", team: "chapardeurs", effect: "steal", cost: 3, image: FOES + "magpie.webp" },
      { id: "ragout", name: "Ragoût le cuistot", short: "Ragoût", icon: "🍲", team: "cuisiniers", effect: "snack", cost: 1, image: JOBS + "planche-05-haut-droite-cuisinier.webp" },
      { id: "fine-lame", name: "Fine-Lame l'épéiste", short: "Fine-Lame", icon: "🗡️", team: "aventuriers", effect: "boost", cost: 1, image: JOBS + "planche-01-haut-gauche-epeiste.webp" },
      { id: "sardinette", name: "Sardinette la pêcheuse", short: "Sardinette", icon: "🎣", team: "marins", effect: "draw", cost: 2, image: DRAWINGS + "sardinette.svg" }
    ] },
    "yarnshop": { village: "chatons", cards: [
      { id: "mitaine", name: "Mamie Mitaine", short: "Mitaine", icon: "🧤", team: "artisans", effect: "share", cost: 3, image: PNJ + "pnj-mamie-mitaine.webp" },
      { id: "ritournelle", name: "Ritournelle le barde", short: "Ritournelle", icon: "🎶", team: "explorateurs", effect: "draw", cost: 3, image: JOBS + "planche-03-bas-gauche-barde.webp" },
      { id: "souris-voleuse", name: "Souris voleuse", short: "Voleuse", icon: "🐭", team: "souris", effect: "steal", cost: 2, image: FOES + "mouse.webp" },
      { id: "azur", name: "Azur le mage", short: "Azur", icon: "🔮", team: "aventuriers", effect: "double", cost: 4, image: JOBS + "planche-01-haut-droite-mage.webp" },
      { id: "bobine", name: "Bobine l'apprentie", short: "Bobine", icon: "🧵", team: "artisans", effect: "snack", cost: 1, image: DRAWINGS + "bobine.svg" },
      { id: "souris-mosaique", name: "Souris des mosaïques", short: "Mosaïque", icon: "🎨", team: "souris", effect: "weaken", cost: 1, image: DRAWINGS + "souris-mosaique.svg" }
    ] },
    "clawsmith": { village: "chatons", cards: [
      { id: "enclume", name: "Enclume l'apprenti", short: "Enclume", icon: "⚒️", team: "artisans", effect: "boost", cost: 3, image: JOBS + "planche-05-bas-gauche-forgeron.webp" },
      { id: "roi-souris", name: "Roi des Souris", short: "Le Roi", icon: "👑", team: "souris", effect: "storm", cost: 5, image: FOES + "boss.webp" },
      { id: "hachette", name: "Hachette la brave", short: "Hachette", icon: "🪓", team: "aventuriers", effect: "double", cost: 5, image: JOBS + "planche-01-bas-droite-guerrier-a-la-hache.webp" },
      { id: "bouclier", name: "Bouclier le chevalier", short: "Bouclier", icon: "🛡️", team: "aventuriers", effect: "weaken", cost: 5, image: JOBS + "planche-02-bas-droite-chevalier.webp" },
      { id: "plateau", name: "Plateau le serveur", short: "Plateau", icon: "🍞", team: "cuisiniers", effect: "far", cost: 1, image: JOBS + "planche-04-haut-droite-tavernier.webp" },
      { id: "souris-chapeau", name: "Souris au chapeau", short: "Chapeau", icon: "🎩", team: "souris", effect: "far", cost: 2, image: DRAWINGS + "souris-chapeau.svg" }
    ] },
    "harbor": { village: "port", cards: [
      { id: "bernique", name: "Bernique la marchande", short: "Bernique", icon: "🐚", team: "cuisiniers", effect: "feast", cost: 4, image: PNJ + "merchant-harbor.webp" },
      { id: "bigorneau", name: "Matelot Bigorneau", short: "Bigorneau", icon: "⚓", team: "marins", effect: "draw", cost: 2, image: PNJ + "pnj-bigorneau.webp" },
      { id: "crabe", name: "Crabe pinceur", short: "Le Crabe", icon: "🦀", team: "chapardeurs", effect: "weaken", cost: 3, image: FOES + "crab.webp" },
      { id: "mouette", name: "Mouette rieuse", short: "La Mouette", icon: "🕊️", team: "chapardeurs", effect: "steal", cost: 2, image: FOES + "seagull.webp" },
      { id: "tricorne", name: "Tricorne le pirate", short: "Tricorne", icon: "🏴‍☠️", team: "marins", effect: "boost", cost: 4, image: JOBS + "planche-03-haut-droite-pirate.webp" },
      { id: "perlette", name: "Perlette la plongeuse", short: "Perlette", icon: "🦪", team: "explorateurs", effect: "snack", cost: 2, image: DRAWINGS + "perlette.svg" }
    ] },
    "sailmaker": { village: "port", cards: [
      { id: "cordage", name: "Cordage le voilier", short: "Cordage", icon: "⛵", team: "marins", effect: "share", cost: 3, image: PNJ + "merchant-sailmaker.webp" },
      { id: "pince-dor", name: "Capitaine Pince-d'Or", short: "Pince-d'Or", icon: "🦞", team: "gardiens", effect: "storm", cost: 5, image: FOES + "captain.webp" },
      { id: "boussole", name: "Boussole la cartographe", short: "Boussole", icon: "🗺️", team: "explorateurs", effect: "far", cost: 3, image: JOBS + "planche-05-haut-gauche-cartographe.webp" },
      { id: "ficelle", name: "Ficelle la cordière", short: "Ficelle", icon: "🪢", team: "artisans", effect: "draw", cost: 1, image: DRAWINGS + "ficelle.svg" },
      { id: "vigie", name: "Vigie du grand mât", short: "Vigie", icon: "🔭", team: "marins", effect: "far", cost: 1, image: DRAWINGS + "vigie.svg" },
      { id: "souris-quai", name: "Souris de quai", short: "Quai", icon: "🪝", team: "souris", effect: "steal", cost: 3, image: DRAWINGS + "souris-quai.svg" }
    ] },
    "galley": { village: "grand-thon", cards: [
      { id: "coquillette", name: "Coquillette la cuisinière", short: "Coquillette", icon: "🫖", team: "cuisiniers", effect: "feast", cost: 3, image: PNJ + "merchant-galley.webp" },
      { id: "octave", name: "Octave le Gardien", short: "Octave", icon: "🐙", team: "gardiens", effect: "storm", cost: 6, image: FOES + "octopus.webp" },
      { id: "petit-poulpe", name: "Petit Poulpe", short: "Poulpe", icon: "🦑", team: "gardiens", effect: "weaken", cost: 1, image: DRAWINGS + "petit-poulpe.svg" },
      { id: "moussaillon", name: "Moussaillon curieux", short: "Moussaillon", icon: "🛟", team: "marins", effect: "boost", cost: 1, image: DRAWINGS + "moussaillon.svg" },
      { id: "bulle", name: "Bulle le poisson-lune", short: "Bulle", icon: "🐡", team: "chapardeurs", effect: "steal", cost: 4, image: DRAWINGS + "bulle.svg" },
      { id: "louche", name: "Louche le cambusier", short: "Louche", icon: "🥄", team: "cuisiniers", effect: "snack", cost: 3, image: DRAWINGS + "louche.svg" }
    ] },
    "diving-shop": { village: "grand-thon", cards: [
      { id: "boulon", name: "Boulon le scaphandrier", short: "Boulon", icon: "🤿", team: "explorateurs", effect: "far", cost: 4, image: PNJ + "merchant-diving-shop.webp" },
      { id: "hublot", name: "Père Hublot", short: "Hublot", icon: "🚢", team: "marins", effect: "share", cost: 4, image: PNJ + "pnj-pere-hublot.webp" },
      { id: "souris-cale", name: "Souris de cale", short: "Cale", icon: "🛢️", team: "souris", effect: "draw", cost: 2, image: DRAWINGS + "souris-cale.svg" },
      { id: "hippolyte", name: "Hippolyte l'hippocampe", short: "Hippolyte", icon: "🌊", team: "gardiens", effect: "boost", cost: 2, image: DRAWINGS + "hippolyte.svg" },
      { id: "feutree", name: "Feutrée l'éclaireuse", short: "Feutrée", icon: "🌘", team: "explorateurs", effect: "steal", cost: 3, image: JOBS + "planche-02-bas-gauche-voleur-eclaireur.webp" },
      { id: "soudure", name: "Soudure la réparatrice", short: "Soudure", icon: "🔧", team: "artisans", effect: "snack", cost: 2, image: DRAWINGS + "soudure.svg" }
    ] },
    "bakery": { village: "collines", cards: [
      { id: "farinette", name: "Farinette la boulangère", short: "Farinette", icon: "🥞", team: "cuisiniers", effect: "feast", cost: 5, image: PNJ + "merchant-bakery.webp" },
      { id: "gustave", name: "Gustave le meunier", short: "Gustave", icon: "🌾", team: "cuisiniers", effect: "share", cost: 3, image: PNJ + "pnj-gustave.webp" },
      { id: "mulot-tournevis", name: "Mulot Tournevis", short: "Tournevis", icon: "🪛", team: "souris", effect: "weaken", cost: 3, image: FOES + "vole.webp" },
      { id: "epi", name: "Épi le glaneur", short: "Épi", icon: "🌻", team: "explorateurs", effect: "snack", cost: 1, image: DRAWINGS + "epi.svg" },
      { id: "souris-levure", name: "Souris des farines", short: "Farine", icon: "🥐", team: "souris", effect: "boost", cost: 1, image: DRAWINGS + "souris-levure.svg" },
      { id: "corbeau", name: "Corbeau des blés", short: "Le Corbeau", icon: "🐦‍⬛", team: "chapardeurs", effect: "steal", cost: 3, image: DRAWINGS + "corbeau.svg" }
    ] },
    "mill-forge": { village: "collines", cards: [
      { id: "mecano", name: "Mécano Miaou", short: "Mécano", icon: "⚙️", team: "artisans", effect: "double", cost: 4, image: PNJ + "pnj-mecano-miaou.webp" },
      { id: "rouille-poil", name: "Rouille-Poil", short: "Rouille-Poil", icon: "🔩", team: "souris", effect: "draw", cost: 3, image: PNJ + "pnj-rouille-poil.webp" },
      { id: "grincheux", name: "Grand Grincheux", short: "Grincheux", icon: "😾", team: "gardiens", effect: "weaken", cost: 6, image: FOES + "grumbler.webp" },
      { id: "ressort", name: "Ressort le bricoleur", short: "Ressort", icon: "🌀", team: "artisans", effect: "boost", cost: 2, image: DRAWINGS + "ressort.svg" },
      { id: "girouette", name: "Girouette la rêveuse", short: "Girouette", icon: "🎏", team: "explorateurs", effect: "far", cost: 2, image: DRAWINGS + "girouette.svg" },
      { id: "fiole", name: "Fiole l'alchimiste", short: "Fiole", icon: "⚗️", team: "savants", effect: "double", cost: 3, image: JOBS + "planche-02-haut-gauche-alchimiste.webp" }
    ] },
    "herbalist": { village: "foret", cards: [
      { id: "sureau", name: "Père Sureau le jardinier", short: "Sureau", icon: "🌼", team: "savants", effect: "feast", cost: 4, image: PNJ + "pnj-pere-sureau.webp" },
      { id: "sylve", name: "Sylve la gardienne", short: "Sylve", icon: "🍃", team: "gardiens", effect: "share", cost: 5, image: PNJ + "pnj-sylve.webp" },
      { id: "mousseux", name: "Gardien Mousseux", short: "Mousseux", icon: "🌿", team: "gardiens", effect: "storm", cost: 6, image: FOES + "moss-guardian.webp" },
      { id: "verveine", name: "Verveine l'herboriste", short: "Verveine", icon: "🌱", team: "savants", effect: "snack", cost: 2, image: JOBS + "planche-04-haut-gauche-apothicaire.webp" },
      { id: "racinette", name: "Racinette des bois", short: "Racinette", icon: "🥕", team: "gardiens", effect: "weaken", cost: 2, image: DRAWINGS + "racinette.svg" },
      { id: "souris-racines", name: "Souris des racines", short: "Racines", icon: "🍄", team: "souris", effect: "draw", cost: 1, image: DRAWINGS + "souris-racines.svg" }
    ] },
    "bark-workshop": { village: "foret", cards: [
      { id: "filou", name: "Filou le renard", short: "Filou", icon: "🦊", team: "chapardeurs", effect: "steal", cost: 4, image: PNJ + "pnj-filou.webp" },
      { id: "ecureuil", name: "Écureuil chapardeur", short: "L'Écureuil", icon: "🐿️", team: "chapardeurs", effect: "draw", cost: 2, image: FOES + "squirrel.webp" },
      { id: "herisson", name: "Hérisson grognon", short: "Le Hérisson", icon: "🦔", team: "gardiens", effect: "weaken", cost: 4, image: FOES + "hedgehog.webp" },
      { id: "flechette", name: "Fléchette l'archère", short: "Fléchette", icon: "🏹", team: "aventuriers", effect: "far", cost: 3, image: JOBS + "planche-01-bas-gauche-archer.webp" },
      { id: "copeau", name: "Copeau le menuisier", short: "Copeau", icon: "🪵", team: "artisans", effect: "boost", cost: 3, image: DRAWINGS + "copeau.svg" },
      { id: "baroud", name: "Baroud l'explorateur", short: "Baroud", icon: "🎒", team: "explorateurs", effect: "double", cost: 3, image: JOBS + "planche-03-bas-droite-explorateur.webp" }
    ] },
    "peak-kitchen": { village: "montagnes", cards: [
      { id: "flocon", name: "Flocon la chèvre", short: "Flocon", icon: "❄️", team: "explorateurs", effect: "far", cost: 5, image: PNJ + "pnj-flocon.webp" },
      { id: "belier", name: "Bélier têtu", short: "Le Bélier", icon: "🐏", team: "gardiens", effect: "boost", cost: 5, image: FOES + "ram.webp" },
      { id: "fondue", name: "Fondue la fromagère", short: "Fondue", icon: "🧀", team: "cuisiniers", effect: "feast", cost: 4, image: DRAWINGS + "fondue.svg" },
      { id: "souris-neiges", name: "Souris des neiges", short: "Neige", icon: "⛄", team: "souris", effect: "steal", cost: 2, image: DRAWINGS + "souris-neiges.svg" },
      { id: "edelweiss", name: "Edelweiss la botaniste", short: "Edelweiss", icon: "🌸", team: "savants", effect: "snack", cost: 1, image: DRAWINGS + "edelweiss.svg" },
      { id: "panier", name: "Panier le secouriste", short: "Panier", icon: "🧺", team: "aventuriers", effect: "share", cost: 4, image: JOBS + "planche-04-bas-droite-chevalier-aux-potions.webp" }
    ] },
    "builders-yard": { village: "montagnes", cards: [
      { id: "rabot", name: "Papi Rabot", short: "Papi Rabot", icon: "🪚", team: "artisans", effect: "share", cost: 5, image: PNJ + "pnj-papi-rabot.webp" },
      { id: "marmottes", name: "Marmottes bâtisseuses", short: "Marmottes", icon: "🧰", team: "artisans", effect: "feast", cost: 5, image: PNJ + "pnj-marmottes.webp" },
      { id: "rocaille", name: "Maître Rocaille", short: "Rocaille", icon: "🪨", team: "artisans", effect: "weaken", cost: 4, image: PNJ + "pnj-maitre-rocaille.webp" },
      { id: "rocambole", name: "Rocambole le Gardien", short: "Rocambole", icon: "🐐", team: "gardiens", effect: "double", cost: 6, image: FOES + "ibex.webp" },
      { id: "choucas", name: "Choucas des cimes", short: "Le Choucas", icon: "🪶", team: "chapardeurs", effect: "draw", cost: 3, image: DRAWINGS + "choucas.svg" },
      { id: "cordee", name: "Cordée la guide", short: "Cordée", icon: "🧗", team: "explorateurs", effect: "boost", cost: 2, image: DRAWINGS + "cordee.svg" }
    ] },
    "archive-remedies": { village: "bibliotheque", cards: [
      { id: "ronron", name: "Docteur Ronron", short: "Ronron", icon: "🍵", team: "savants", effect: "feast", cost: 3, image: PNJ + "pnj-docteur-ronron.webp" },
      { id: "aube", name: "Aube la soigneuse", short: "Aube", icon: "🌅", team: "aventuriers", effect: "share", cost: 3, image: JOBS + "planche-02-haut-droite-clerc.webp" },
      { id: "baume", name: "Baume le voyageur", short: "Baume", icon: "🧪", team: "aventuriers", effect: "draw", cost: 3, image: JOBS + "planche-05-bas-droite-apothicaire-aventurier.webp" },
      { id: "ver-gourmand", name: "Ver gourmand", short: "Le Ver", icon: "🐛", team: "chapardeurs", effect: "steal", cost: 5, image: FOES + "bookworm.webp" },
      { id: "tisane", name: "Tisane l'infirmière", short: "Tisane", icon: "☕", team: "savants", effect: "snack", cost: 3, image: DRAWINGS + "tisane.svg" },
      { id: "souris-encre", name: "Souris d'encre", short: "Encre", icon: "🖋️", team: "souris", effect: "weaken", cost: 2, image: DRAWINGS + "souris-encre.svg" }
    ] },
    "archive-treasures": { village: "bibliotheque", cards: [
      { id: "madame-page", name: "Madame Page", short: "Mme Page", icon: "📚", team: "savants", effect: "draw", cost: 4, image: PNJ + "pnj-madame-page.webp" },
      { id: "sepia", name: "Dame Sépia", short: "Sépia", icon: "🏮", team: "savants", effect: "storm", cost: 4, image: PNJ + "pnj-dame-sepia.webp" },
      { id: "roi-archives", name: "Roi des Souris aux Archives", short: "Roi lecteur", icon: "👑", team: "souris", effect: "double", cost: 6, image: FOES + "mouse-king-final.webp" },
      { id: "refrain", name: "Refrain le conteur", short: "Refrain", icon: "🪕", team: "explorateurs", effect: "boost", cost: 4, image: JOBS + "planche-04-bas-gauche-barde.webp" },
      { id: "veilleuse", name: "Veilleuse des archives", short: "Veilleuse", icon: "🕯️", team: "gardiens", effect: "far", cost: 4, image: DRAWINGS + "veilleuse.svg" },
      { id: "plume", name: "Plume la copiste", short: "Plume", icon: "✒️", team: "savants", effect: "far", cost: 1, image: DRAWINGS + "plume.svg" }
    ] }
  };

  // Ajoute à la carte ce qui vient de son effet : family, kind, amount, ask, text, et son influence (inf).
  function complete(entry, seller) {
    const effect = EFFECTS[entry.effect];
    const inf = entry.cost - effect.price;
    return Object.assign({}, effect, entry, {
      inf: inf, amount: effect.amount === "influence" ? inf : effect.amount,
      tone: FAMILIES[effect.family].tone, village: entry.village || SELLERS[seller].village, seller: seller
    });
  }

  // seller : boutique qui vend la carte, null pour une carte de départ.
  const CARDS = Object.keys(SELLERS).reduce(function (list, shopId) {
    return list.concat(SELLERS[shopId].cards.map(function (entry) { return complete(entry, shopId); }));
  }, STARTERS.map(function (entry) { return complete(entry, null); }));

  const byId = CARDS.reduce(function (index, entry) { index[entry.id] = entry; return index; }, Object.create(null));

  function card(id) {
    return byId[id];
  }

  const api = { FAMILIES: FAMILIES, EFFECTS: EFFECTS, VILLAGES: VILLAGES, TEAMS: TEAMS, SELLERS: SELLERS, CARDS: CARDS, DRAWINGS: DRAWINGS, card: card };
  root.GameCardsCatalog = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
