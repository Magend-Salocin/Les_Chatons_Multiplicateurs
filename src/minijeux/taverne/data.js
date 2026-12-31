// Le Restaurant des Moustaches : données du jeu (recettes, clients, employés, améliorations, événements, objectifs).
// Tout ce qui s'équilibre sans toucher à la logique se règle ici.
(function (root) {
  "use strict";

  // Familles d'ingrédients du garde-manger, toutes au même prix unitaire.
  const INGREDIENTS = [
    { id: "poisson", name: "Poisson", icon: "🐟" },
    { id: "farine", name: "Farine", icon: "🌾" },
    { id: "legumes", name: "Légumes et herbes", icon: "🥕" },
    { id: "lait", name: "Lait", icon: "🥛" }
  ];
  const INGREDIENT_UNIT_PRICE = 2;

  // ingredients : ingrédients d'une portion, par famille. prepSeconds : cuisson d'une portion, avant bonus.
  // cost/reputation : prix et réputation pour débloquer la recette. event : recette offerte par cet événement.
  const RECIPES = [
    { id: "soupe", name: "Soupe Bernique", icon: "🍲", ingredients: { legumes: 1 }, price: 7, prepSeconds: 3, difficulty: 1, starter: true },
    { id: "croquettes", name: "Croquettes royales", icon: "🍘", ingredients: { poisson: 1, farine: 1 }, price: 10, prepSeconds: 4, difficulty: 1, starter: true },
    { id: "poisson", name: "Poisson grillé", icon: "🐟", ingredients: { poisson: 2 }, price: 12, prepSeconds: 5, difficulty: 2, starter: true },
    { id: "gateau", name: "Gâteau étoilé", icon: "🎂", ingredients: { farine: 2, lait: 1 }, price: 16, prepSeconds: 7, difficulty: 3, starter: true },
    { id: "the", name: "Thé à l'herbe à chat", icon: "🍵", ingredients: { legumes: 1 }, price: 6, prepSeconds: 2, difficulty: 1, cost: 40, reputation: 5 },
    { id: "tarte", name: "Tarte aux sardines", icon: "🥧", ingredients: { poisson: 1, farine: 1 }, price: 13, prepSeconds: 5, difficulty: 2, cost: 80, reputation: 12 },
    { id: "brochettes", name: "Brochettes de crevettes", icon: "🍢", ingredients: { poisson: 2, legumes: 1 }, price: 18, prepSeconds: 6, difficulty: 2, cost: 130, reputation: 25 },
    { id: "ragout", name: "Ragoût du Phare", icon: "🥘", ingredients: { poisson: 2, legumes: 1, lait: 1 }, price: 24, prepSeconds: 8, difficulty: 3, cost: 200, reputation: 45 },
    { id: "veloute", name: "Velouté de la Crique", icon: "🥣", ingredients: { legumes: 1, lait: 1 }, price: 14, prepSeconds: 4, difficulty: 2, event: "soupes" },
    { id: "pudding", name: "Pudding des étoiles", icon: "🍮", ingredients: { farine: 1, lait: 2 }, price: 20, prepSeconds: 6, difficulty: 3, event: "pelotes" }
  ];

  // patience et tip : multiplicateurs (1 = normal). likes : recettes commandées plus souvent.
  // look : tenue du client (src/chaton/catalog.js), proche de son portrait illustré. prop : objet qu'il tient (PROPS dans src/chaton/gear.js).
  // group : commande toujours 2 ou 3 portions. minDay : premier jour de visite.
  const CUSTOMERS = [
    {
      id: "mina", name: "Mina", title: "la poissonnière", personality: "Gourmande de poisson",
      look: { fur: "roux", pattern: "tigre", eyeColor: "vert", costume: "salopette", costumeColor: "bleu", hat: "bandana", hatColor: "rouge", held: "poisson" },
      patience: 1, tip: 1, likes: ["poisson", "tarte", "brochettes"],
      lines: {
        order: ["J'espère que tu as du bon poisson aujourd'hui !", "Le poisson, ça me connaît. Épate-moi !"],
        happy: ["Délicieux ! Même mes clients n'ont pas d'aussi beaux poissons.", "Ça, c'est de la cuisine !"],
        angry: ["Trop long ! Mes sardines m'attendent."]
      }
    },
    {
      id: "milo", name: "Milo", title: "le tricoteur", personality: "Calme et rêveur",
      look: { fur: "gris", pattern: "tigre", costume: "gilet", costumeColor: "brun", neck: "echarpe", neckColor: "rouge", shield: "pelote", shieldColor: "bleu" },
      patience: 1.3, tip: 0.9, likes: ["soupe", "the", "veloute"],
      lines: {
        order: ["Une soupe chaude, et je pourrai tricoter toute la nuit !", "Je ne suis pas pressé... enfin, pas trop."],
        happy: ["Mmmh, ça réchauffe les pattes !", "Je vais te tricoter une écharpe pour te remercier."],
        angry: ["J'ai fini mon écharpe en attendant... Je rentre."]
      }
    },
    {
      id: "brindille", name: "Brindille", title: "la forgeronne", personality: "Pressée et affamée",
      look: { fur: "roux", pattern: "tigre", costume: "salopette", costumeColor: "brun", neck: "foulard", neckColor: "rouge" },
      patience: 0.75, tip: 1.3, likes: ["croquettes", "gateau", "ragout"],
      lines: {
        order: ["Il me faut quelque chose de consistant. La forge m'attend !", "Vite, vite, mon feu va s'éteindre !"],
        happy: ["Parfait ! Je retourne taper sur mon enclume.", "Ça, ça donne des forces !"],
        angry: ["Ma forge refroidit ! Tant pis, j'y retourne."]
      }
    },
    {
      id: "barbe-grise", name: "Capitaine Barbe-Grise", title: "", personality: "Bon vivant",
      look: { fur: "gris", glasses: "moustache", costume: "pourpoint", costumeColor: "bleu", hat: "pirate", hatColor: "bleu", shoes: "bottes" },
      patience: 1.1, tip: 1.2, likes: ["croquettes", "poisson", "ragout"],
      lines: {
        order: ["Un bon restaurant se reconnaît à ses croquettes !", "Moussaillon ! De quoi nourrir un vieux loup de mer !"],
        happy: ["Par ma barbe ! Digne d'un festin de pirates !", "Je reviendrai, foi de capitaine !"],
        angry: ["Mille sabords ! J'aurais eu le temps de faire le tour du phare !"]
      }
    },
    {
      id: "bernique", name: "Bernique", title: "la marchande", personality: "Fine négociatrice",
      look: { fur: "blanc", pattern: "taches", eyeColor: "vert", costume: "tunique", costumeColor: "or", neck: "foulard", neckColor: "rouge" }, prop: "cuillere",
      patience: 1, tip: 0.8, likes: ["soupe", "veloute", "the"],
      lines: {
        order: ["La soupe qui porte mon nom, s'il te plaît !", "Je connais le prix de chaque coquillage. Et de chaque soupe !"],
        happy: ["Excellent rapport qualité-prix !", "Je dirai à tout le port que c'est bon ici."],
        angry: ["Le temps, c'est de l'argent ! Je m'en vais."]
      }
    },
    {
      id: "bigorneau", name: "Matelot Bigorneau", title: "le jeune marin", personality: "Plein d'énergie",
      look: { fur: "chocolat", pattern: "tigre", costume: "mariniere", costumeColor: "bleu", cape: "sac", capeColor: "brun", neck: "foulard", neckColor: "rouge", hat: "bonnet", hatColor: "rouge" },
      patience: 0.85, tip: 1, likes: ["croquettes", "gateau", "pudding"],
      lines: {
        order: ["Ohé ! J'ai une faim de baleine !", "Le capitaine dit que c'est le meilleur restaurant du village !"],
        happy: ["Trop bon ! Je le raconterai à tout l'équipage !", "Hissez haut, c'était délicieux !"],
        angry: ["Je dois retourner sur le quai... Tant pis !"]
      }
    },
    {
      id: "grisou", name: "Vieux Grisou", title: "le voyageur", personality: "Sage et patient",
      look: { fur: "nuit", eyes: "doux", glasses: "moustache", costume: "tunique", costumeColor: "ardoise", cape: "sac", capeColor: "brun", hat: "mousquetaire", hatColor: "brun" },
      patience: 1.5, tip: 1.1, likes: ["the", "ragout", "tarte"], minDay: 2,
      lines: {
        order: ["J'ai goûté les plats de cent villages. Voyons le tien.", "Une bonne table après une longue route, voilà le bonheur."],
        happy: ["Voilà un souvenir que j'emporterai sur la route.", "Je noterai ton restaurant dans mon carnet de voyage."],
        angry: ["Même le plus patient des voyageurs doit reprendre la route."]
      }
    },
    {
      id: "touristes", name: "Pistache et Caramel", title: "les touristes", personality: "Curieux de tout",
      look: { fur: "chocolat", pattern: "tigre", eyeColor: "vert", costume: "tunique", costumeColor: "vert", neck: "foulard", neckColor: "or", hat: "paille", shoes: "bottes" },
      patience: 1, tip: 1.4, likes: [], group: true, minDay: 2,
      lines: {
        order: ["On vient de loin pour goûter la cuisine du village !", "Une photo du plat d'abord, puis on mange !"],
        happy: ["Wouah ! On reviendra l'année prochaine !", "C'est encore meilleur que sur la carte postale !"],
        angry: ["Notre bateau repart... On n'a pas eu le temps de manger !"]
      }
    },
    {
      id: "biscotte", name: "Biscotte", title: "la boulangère", personality: "Exigeante en desserts",
      look: { fur: "miel", pattern: "tigre", eyeColor: "noisette", costume: "robe", costumeColor: "rouge", hat: "toque" },
      patience: 1, tip: 1.1, likes: ["gateau", "pudding", "tarte"],
      lines: {
        order: ["Je fais du pain toute la journée. Ce soir, je veux un dessert !", "Montre-moi ce que tu sais faire, chef !"],
        happy: ["Bien levé, bien doré... Bravo !", "Tu me donneras ta recette ?"],
        angry: ["Mon four m'attend. Une autre fois !"]
      }
    },
    {
      id: "mitaine", name: "Mamie Mitaine", title: "la doyenne", personality: "Douce et bavarde",
      look: { fur: "blanc", tail: "panache", glasses: "lunettes", costume: "robe", costumeColor: "violet", neck: "echarpe", neckColor: "rouge" },
      patience: 1.4, tip: 1, likes: ["the", "soupe", "veloute"], minDay: 3,
      lines: {
        order: ["De mon temps, on prenait le temps de bien manger.", "Un petit quelque chose de doux pour une vieille chatte ?"],
        happy: ["Comme chez moi ! Tu es un amour.", "Ça me rappelle ma jeunesse..."],
        angry: ["Je vais aller faire ma sieste, mon petit."]
      }
    }
  ];

  // Aux fourneaux quand le chaton de l'enfant n'a pas encore été personnalisé.
  const TAVERN_KEEPER = { look: { fur: "roux", pattern: "tigre", glasses: "moustache", costume: "gilet", costumeColor: "brun" }, prop: "cuillere" };

  // Cliente de la Visite royale : elle ne vient que ce jour-là.
  const ROYAL_CUSTOMER = {
    id: "hermine", name: "Dame Hermine", title: "l'envoyée royale", personality: "Très exigeante",
      look: { fur: "blanc", tail: "panache", eyes: "doux", eyeColor: "bleu", costume: "etoilee", costumeColor: "violet", cape: "royale", capeColor: "rouge", hat: "couronne" },
    patience: 0.9, tip: 2, likes: ["gateau", "pudding", "ragout"], royal: true,
    lines: {
      order: ["La cour a entendu parler de ton restaurant. Voyons si c'est mérité.", "Je goûterai votre meilleur plat, je vous prie."],
      happy: ["Exquis. La cour en sera informée !"],
      angry: ["La cour n'attend pas. Adieu."]
    }
  };

  // levels[n].bonus : bonus du niveau n+1 (0.15 = 15 %). Salaire du jour : WAGE_PER_LEVEL pièces par niveau.
  const STAFF = [
    {
      id: "minette", name: "Minette", job: "Cuisinière", hireCost: 40,
      look: { fur: "guimauve", costume: "salopette", costumeColor: "rose", hat: "toque" }, prop: "cuillere",
      skill: "Prépare les plats plus vite.",
      levels: [{ bonus: 0.15, label: "Plats 15 % plus rapides" }, { bonus: 0.3, label: "Plats 30 % plus rapides" }, { bonus: 0.45, label: "Plats 45 % plus rapides" }]
    },
    {
      id: "felix", name: "Félix", job: "Serveur", hireCost: 50,
      look: { fur: "nuit", eyeColor: "vert", costume: "gilet", costumeColor: "noir", neck: "noeud", neckColor: "rouge" },
      skill: "Nettoie les tables tout seul et calme les clients.",
      levels: [{ bonus: 0.15, label: "Patience +15 %, tables nettoyées" }, { bonus: 0.3, label: "Patience +30 %, tables nettoyées" }, { bonus: 0.45, label: "Patience +45 %, tables nettoyées" }]
    },
    {
      id: "plume", name: "Plume", job: "Barmaid", hireCost: 70,
      look: { fur: "creme", eyeColor: "bleu", costume: "tunique", costumeColor: "turquoise", hat: "fleurs" },
      skill: "Rend les clients plus heureux : plus de pourboires.",
      levels: [{ bonus: 0.2, label: "Pourboires +20 %" }, { bonus: 0.4, label: "Pourboires +40 %" }, { bonus: 0.6, label: "Pourboires +60 %" }]
    },
    {
      id: "gaston", name: "Gaston", job: "Gestionnaire", hireCost: 90,
      look: { fur: "miel", pattern: "tigre", glasses: "monocle", costume: "pourpoint", costumeColor: "vert" },
      skill: "Négocie les ingrédients et les salaires.",
      levels: [{ bonus: 0.1, label: "Dépenses −10 %" }, { bonus: 0.2, label: "Dépenses −20 %" }, { bonus: 0.3, label: "Dépenses −30 %" }]
    }
  ];
  const WAGE_PER_LEVEL = 3;
  // Formation vers le niveau 2 puis 3 : expérience (1 point par client servi pendant sa journée) et prix.
  const TRAINING = [{ xp: 20, cost: 60 }, { xp: 50, cost: 140 }];

  const TAVERN_LEVELS = [
    { level: 1, name: "Petite échoppe", tables: 3, burners: 1, menuSlots: 3, maxCustomers: 7, cost: 0, reputation: 0, description: "Une petite salle avec quelques tables." },
    { level: 2, name: "Restaurant chaleureux", tables: 4, burners: 2, menuSlots: 4, maxCustomers: 10, cost: 120, reputation: 15, description: "Une salle plus grande et un deuxième feu en cuisine." },
    { level: 3, name: "Auberge des Moustaches", tables: 5, burners: 2, menuSlots: 5, maxCustomers: 13, cost: 300, reputation: 40, description: "Une nouvelle salle et davantage de clients." },
    { level: 4, name: "Restaurant étoilé", tables: 6, burners: 3, menuSlots: 6, maxCustomers: 16, cost: 600, reputation: 80, description: "Le grand restaurant réputé dans tout le village." }
  ];

  const EQUIPMENT = [
    { id: "fourneau", name: "Fourneau supplémentaire", icon: "🔥", cost: 90, description: "Un feu de plus : un plat de plus cuit en même temps." },
    { id: "marmite", name: "Marmite en cuivre", icon: "🫕", cost: 75, description: "Les plats cuisent 20 % plus vite." },
    { id: "clochette", name: "Clochette d'accueil", icon: "🔔", cost: 60, description: "Les clients patientent 15 % plus longtemps." },
    { id: "garde-manger", name: "Grand garde-manger", icon: "🧺", cost: 70, description: "Bernique livre un ingrédient de chaque famille, offert chaque matin." },
    { id: "lanternes", name: "Lanternes dorées", icon: "🏮", cost: 100, description: "Ambiance chaleureuse : pourboires +20 %." },
    { id: "piano", name: "Piano à pattes", icon: "🎹", cost: 180, minLevel: 3, description: "+1 réputation pour chaque client servi à temps." }
  ];

  // Paniers d'une seule famille, un peu moins chers que l'achat à l'unité.
  const INGREDIENT_PACKS = [
    { id: "petit", quantity: 5, price: 9 },
    { id: "grand", quantity: 10, price: 17 }
  ];

  // goal.recipes : portions de ces recettes à servir (absent : n'importe quel client). focus : recettes plus commandées.
  // Après le dernier jour programmé, un événement revient tous les trois jours.
  const EVENTS = [
    {
      id: "soupes", day: 3, name: "Concours de soupes", icon: "🏆",
      description: "Le jury du village goûte les soupes. Sers 5 portions de soupe aujourd'hui.",
      goal: { recipes: ["soupe", "veloute"], count: 5 }, focus: ["soupe", "veloute"],
      reward: { coins: 30, reputation: 5, recipe: "veloute" }
    },
    {
      id: "poisson", day: 5, name: "Festival du poisson", icon: "🎣",
      description: "Les pêcheurs fêtent la grande marée. Sers 4 portions de poisson grillé.",
      goal: { recipes: ["poisson"], count: 4 }, focus: ["poisson"],
      reward: { coins: 40, reputation: 5 }
    },
    {
      id: "voyageurs", day: 7, name: "Arrivée de voyageurs", icon: "🧳",
      description: "Un bateau de voyageurs accoste : 3 clients de plus. Sers 8 clients.",
      goal: { count: 8 }, extraCustomers: 3, guests: ["touristes", "grisou"],
      reward: { coins: 45, reputation: 6 }
    },
    {
      id: "pelotes", day: 9, name: "Fête des Pelotes Étoilées", icon: "✨",
      description: "Le village célèbre les Pelotes Étoilées. Sers 3 portions de gâteau étoilé.",
      goal: { recipes: ["gateau", "pudding"], count: 3 }, focus: ["gateau", "pudding"],
      reward: { coins: 40, reputation: 8, recipe: "pudding" }
    },
    {
      id: "garde", day: 11, name: "Commande de la garde royale", icon: "🛡️",
      description: "La garde royale a faim ! Sers 6 portions de croquettes royales.",
      goal: { recipes: ["croquettes"], count: 6 }, focus: ["croquettes"],
      reward: { coins: 60, reputation: 8 }
    },
    {
      id: "royal", day: 13, name: "Visite royale", icon: "👑",
      description: "Dame Hermine, l'envoyée royale, vient goûter ta cuisine. Sers-la avant qu'elle ne perde patience !",
      goal: { royal: true, count: 1 },
      reward: { coins: 80, reputation: 15 }
    }
  ];

  // stat : clé lue par TaverneRules.objectiveValue.
  const OBJECTIVES = [
    { id: "serve5", text: "Servir 5 clients", stat: "servedTotal", target: 5, reward: 15 },
    { id: "earn50", text: "Gagner 50 pièces en une journée", stat: "bestDayRevenue", target: 50, reward: 20 },
    { id: "hire", text: "Recruter un employé", stat: "staffCount", target: 1, reward: 15 },
    { id: "recipe", text: "Débloquer une nouvelle recette", stat: "recipesUnlocked", target: 5, reward: 20 },
    { id: "kitchen", text: "Améliorer la cuisine avec un équipement", stat: "equipmentCount", target: 1, reward: 15 },
    { id: "rep20", text: "Atteindre 20 points de réputation", stat: "reputation", target: 20, reward: 30 },
    { id: "calc5", text: "Réussir 5 calculs à la caisse", stat: "goodCalculations", target: 5, reward: 20 },
    { id: "perfect", text: "Finir une journée sans client fâché", stat: "perfectDays", target: 1, reward: 25 },
    { id: "level2", text: "Agrandir le restaurant", stat: "tavernLevel", target: 2, reward: 30 },
    { id: "serve50", text: "Servir 50 clients", stat: "servedTotal", target: 50, reward: 40 },
    { id: "event3", text: "Réussir 3 événements", stat: "eventsWon", target: 3, reward: 40 },
    { id: "team", text: "Recruter toute l'équipe", stat: "staffCount", target: 4, reward: 50 },
    { id: "calc25", text: "Réussir 25 calculs à la caisse", stat: "goodCalculations", target: 25, reward: 40 },
    { id: "level4", text: "Devenir le Restaurant étoilé", stat: "tavernLevel", target: 4, reward: 100 }
  ];

  // Portrait de l'hôte selon le village d'où la page est ouverte (assets/visuel/game/pnj/).
  const HOST_PORTRAITS = {
    "Tavernier Moustache": "pnj-tavernier.webp",
    "Capitaine Barbe-Grise": "pnj-capitaine.webp",
    "Gustave le meunier": "pnj-gustave.webp",
    "Dame Sépia": "pnj-dame-sepia.webp",
    "Coquillette la cuisinière": "merchant-galley.webp",
    "Père Sureau le jardinier": "pnj-pere-sureau.webp",
    "Flocon": "pnj-flocon.webp"
  };

  const data = {
    INGREDIENTS, INGREDIENT_UNIT_PRICE, RECIPES, CUSTOMERS, ROYAL_CUSTOMER, STAFF, WAGE_PER_LEVEL, TRAINING, TAVERN_LEVELS,
    EQUIPMENT, INGREDIENT_PACKS, EVENTS, OBJECTIVES, HOST_PORTRAITS, TAVERN_KEEPER
  };
  root.TaverneData = data;
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
