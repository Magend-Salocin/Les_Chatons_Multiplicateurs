// Le Salon des Énigmes: logic riddles without calculation, in the reading room of the Grande Bibliothèque.
// A solved riddle gives golden yarn balls, fewer after each mistake. Hints cost coins hidden in the room.
// Pure rules, shared by the game and the tests.
(function (root) {
  "use strict";

  const moves = root.GameRiddleMoves || require("./moves.js");
  const START_COINS = 1;
  // Riddles open at first, then more of them each time a few are solved: a single riddle never blocks the way.
  const OPEN_AT_START = 10;
  const SOLVED_STEP = 5;
  const OPEN_PER_STEP = 5;
  // Each mistake removes a quarter of the reward, but a solved riddle always gives something.
  const MISTAKE_COST = 0.25;
  const MIN_YARN = 5;
  const SHUFFLE_MOVES = 60;
  const NOT_SURE = "Ce n'est pas sûr : tes pesées laissent une autre possibilité. Recommence les pesées !";
  const WRONG_ORDER = "Au moins une phrase n'est pas respectée. Relis-les une par une !";

  // Objects to search in the room. coin: a hint coin is hidden there. after: riddles to solve before the object appears.
  const OBJECTS = [
    { id: "candle", icon: "🕯️", name: "la bougie", coin: false },
    { id: "books", icon: "📚", name: "la pile de livres", coin: true },
    { id: "plant", icon: "🪴", name: "la plante", coin: true },
    { id: "frame", icon: "🖼️", name: "le tableau", coin: true },
    { id: "bear", icon: "🧸", name: "l'ours en peluche", coin: false },
    { id: "clock", icon: "🕰️", name: "l'horloge", coin: true, after: 5 },
    { id: "basket", icon: "🧺", name: "le panier", coin: false, after: 5 },
    { id: "teapot", icon: "🫖", name: "la théière", coin: true, after: 5 },
    { id: "globe", icon: "🌍", name: "le globe", coin: true, after: 10 },
    { id: "chair", icon: "🪑", name: "la chaise", coin: true, after: 10 }
  ];

  // kind: "crossing", "sliding", "order", "grid", "walk", "trace", "choice", or one of moves.js: "frogs", "lamps", "tower", "jugs",
  // "crates", "push", "sticks", "scales" and "differences". See createRun.
  // Sticks: slots where a stick can lie, as [x1, y1, x2, y2] on a board of width × height; start: slots filled at first; most: sticks
  // that can be moved, removed or added. Solved with one of the goals, or with the wanted number of shapes and no useless stick. reward: golden yarn balls without a mistake.
  // family: shown in the list. bonusGuest: guest of the Maison du Chaton who gives the riddle.
  // Crossing: rules shown to the player, seats of the boat and passengers (size: seats taken, 1 by default). driver: the kitten
  // rows and takes no seat; without it, somebody must be aboard. twoNames: text for two passengers with the same name.
  // What stops the crossing: dangers (pairs that cannot be left without the boat), crowd (never more "many" than "few" on a
  // bank where there are "few") or maxTime (minutes of the slowest passenger of each trip, added up).
  // scores: the reward follows the number of moves. maxMoves is the last number of moves that gives this yarn; fallback after that.
  // Sliding: columns and rows of tiles.
  // picture: 2 × 2 pixels per tile.
  // Order: items to put in the slots; answer lists the items slot by slot. isTrue receives the slot number of an item, for the tests.
  // Grid: signs that can fill the cells; given: the cells already filled ("." is empty); answer: the whole grid, cell by cell.
  // Walk: map of the place, "S" start, "E" exit, "#" obstacle. walk: how the kitten moves, see walk().
  // Trace: points on a sheet of 100 × 100 and the lines to draw between them.
  // Choice: a question, its options and the id of the answer. Around it: clues (sentences), sequence (signs in a row) or
  // clock (hour drawn in the mirror).
  // drawing: picture drawn by drawings.js, around the question or in an option; drawingAlt and alt describe it in words. wrong: text after a mistake. noPenalty: a trick question, mistakes cost nothing.
  // truths: number of true clues; isTrue says whether the clue holds for a given option, so that the tests prove the answer.
  const LEVELS = [
    {
      id: "traversee", kind: "crossing", family: "Voyage", name: "La traversée du chaton", icon: "🛶", reward: 30,
      question: "Le chaton veut faire traverser tout le monde.",
      rules: ["Il prend un seul passager à la fois.", "Quand il n'est pas là, la souris mange le fromage et le chien chasse la souris."],
      driver: true, seats: 1, vehicle: "⛵",
      passengers: [
        { id: "mouse", icon: "🐭", name: "la souris" },
        { id: "cheese", icon: "🧀", name: "le fromage" },
        { id: "dog", icon: "🐕", name: "le chien" }
      ],
      dangers: [
        { pair: ["mouse", "cheese"], text: "Oh non ! La souris a mangé le fromage." },
        { pair: ["mouse", "dog"], text: "Oh non ! Le chien a chassé la souris." }
      ],
      hints: [
        "La souris est dans les deux paires dangereuses. Elle ne doit jamais rester seule avec le fromage, ni avec le chien.",
        "Commence par emmener la souris de l'autre côté, puis reviens sans passager.",
        "Emmène ensuite le chien, et ramène la souris avec toi : un passager a le droit de faire demi-tour !"
      ],
      success: "Tout le monde est de l'autre côté, sain et sauf !"
    },
    {
      id: "taquin", kind: "sliding", family: "Puzzle", name: "Le portrait glissant", icon: "🧩", reward: 20,
      scores: [{ maxMoves: 40, yarn: 20 }, { maxMoves: 80, yarn: 15 }], fallback: 10,
      columns: 3, rows: 3, pictureName: "Portrait d'un chat roux",
      picture: ["obbbbo", "oooooo", "odoodo", "ooppoo", "owddwo", "boooob"],
      hints: [
        "Voici le portrait terminé.",
        "Place d'abord la rangée du haut (1, 2, 3), puis n'y touche plus.",
        "Termine ensuite la colonne de gauche (4 et 7), puis fais tourner les dernières tuiles en cercle."
      ],
      success: "Le portrait de Mistigri est reconstitué !"
    },
    {
      id: "menteur", kind: "choice", family: "Déduction", name: "Qui ment ?", icon: "🕵️", reward: 20, truths: 1,
      question: "Quelqu'un a volé la pelote de Mamie Mitaine. Un seul des trois chats dit la vérité. Qui est le voleur ?",
      clues: [
        { icon: "🐱", name: "Mistigri", text: "C'est Pelote qui a volé la pelote.", isTrue: function (culprit) { return culprit === "pelote"; } },
        { icon: "🐈", name: "Pelote", text: "Ce n'est pas moi.", isTrue: function (culprit) { return culprit !== "pelote"; } },
        { icon: "😼", name: "Moustache", text: "Ce n'est pas Mistigri.", isTrue: function (culprit) { return culprit !== "mistigri"; } }
      ],
      options: [{ id: "mistigri", label: "Mistigri" }, { id: "pelote", label: "Pelote" }, { id: "moustache", label: "Moustache" }],
      answer: "mistigri",
      wrong: "Ce n'est pas le voleur. Relis bien les phrases !",
      hints: [
        "Mistigri et Pelote se contredisent : l'un des deux dit forcément la vérité.",
        "Comme un seul chat dit la vérité, Moustache ment.",
        "Si Moustache ment en disant « Ce n'est pas Mistigri », que penser de Mistigri ?"
      ],
      success: "C'est bien Mistigri ! Pelote disait la vérité, les deux autres mentaient."
    },
    {
      id: "intrus", kind: "choice", family: "Observation", name: "L'intrus", icon: "🔍", reward: 10,
      question: "Trois de ces animaux sont de la même famille. Lequel est l'intrus ?",
      options: [{ id: "chat", icon: "🐱", label: "Le chat" }, { id: "lion", icon: "🦁", label: "Le lion" }, { id: "chien", icon: "🐶", label: "Le chien" }, { id: "tigre", icon: "🐯", label: "Le tigre" }],
      answer: "chien",
      hints: ["Ne regarde pas la taille des animaux, mais leur famille.", "Trois d'entre eux ont des griffes qu'ils peuvent rentrer.", "Trois d'entre eux sont des félins, comme toi."],
      success: "Le chat, le lion et le tigre sont des félins. Le chien n'en est pas un."
    },
    {
      id: "ronde", kind: "choice", family: "Suites", name: "La ronde des animaux", icon: "🎠", reward: 10,
      question: "Les animaux dansent toujours dans le même ordre. Qui arrive ensuite ?",
      sequence: ["🐱", "🐭", "🐭", "🐱", "🐭", "🐭"],
      options: [{ id: "souris", icon: "🐭", label: "La souris" }, { id: "chat", icon: "🐱", label: "Le chat" }, { id: "chien", icon: "🐶", label: "Le chien" }],
      answer: "chat",
      hints: ["Un petit groupe d'animaux se répète.", "Le groupe commence par un chat et compte trois animaux.", "Le deuxième groupe vient de finir : un nouveau groupe commence."],
      success: "Le groupe « chat, souris, souris » se répète. Un nouveau groupe commence par le chat."
    },
    {
      id: "famille", kind: "choice", family: "Malice", name: "La famille de Caramel", icon: "👨‍👧‍👦", reward: 10, noPenalty: true,
      question: "Le père de Caramel a trois chatons. Le premier s'appelle Noisette, le deuxième s'appelle Réglisse. Comment s'appelle le troisième ?",
      options: [{ id: "chocolat", label: "Chocolat" }, { id: "caramel", label: "Caramel" }, { id: "praline", label: "Praline" }, { id: "inconnu", label: "On ne peut pas savoir" }],
      answer: "caramel",
      hints: ["La réponse est cachée dans la question.", "Relis les cinq premiers mots.", "De qui parle-t-on quand on dit « le père de… » ?"],
      success: "C'est le père de Caramel : Caramel est donc l'un de ses trois chatons !"
    },
    {
      id: "boites", kind: "choice", family: "Déduction", name: "Les trois boîtes", icon: "🎁", reward: 20, truths: 1,
      question: "Un poisson est caché dans une seule boîte. Une seule des trois étiquettes dit la vérité. Où est le poisson ?",
      clues: [
        { icon: "🟥", name: "Boîte rouge", text: "Le poisson est ici.", isTrue: function (box) { return box === "rouge"; } },
        { icon: "🟦", name: "Boîte bleue", text: "Le poisson n'est pas ici.", isTrue: function (box) { return box !== "bleue"; } },
        { icon: "🟩", name: "Boîte verte", text: "Le poisson n'est pas dans la boîte rouge.", isTrue: function (box) { return box !== "rouge"; } }
      ],
      options: [{ id: "rouge", icon: "🟥", label: "La rouge" }, { id: "bleue", icon: "🟦", label: "La bleue" }, { id: "verte", icon: "🟩", label: "La verte" }],
      answer: "bleue",
      wrong: "Avec le poisson dans cette boîte, deux étiquettes disent la vérité. C'est une de trop !",
      hints: ["Imagine le poisson dans une boîte, puis compte les étiquettes qui disent vrai.", "Si le poisson était dans la rouge, la rouge et la bleue diraient vrai toutes les deux.", "Si le poisson était dans la verte, la bleue et la verte diraient vrai toutes les deux."],
      success: "Avec le poisson dans la boîte bleue, seule l'étiquette verte dit la vérité."
    },
    {
      id: "girouette", kind: "choice", family: "Suites", name: "La girouette", icon: "🧭", reward: 10,
      question: "La girouette tourne toujours dans le même sens. Où pointe-t-elle ensuite ?",
      sequence: ["⬆️", "➡️", "⬇️"],
      options: [{ id: "haut", icon: "⬆️", label: "En haut" }, { id: "droite", icon: "➡️", label: "À droite" }, { id: "gauche", icon: "⬅️", label: "À gauche" }],
      answer: "gauche",
      hints: ["Suis la pointe de la flèche avec ton doigt.", "Elle tourne comme les aiguilles d'une montre.", "À chaque fois, elle fait un quart de tour."],
      success: "La girouette fait un quart de tour à chaque fois : haut, droite, bas, puis gauche."
    },
    {
      id: "mystere", kind: "choice", family: "Malice", name: "L'objet mystère", icon: "🎩", reward: 10, noPenalty: true,
      question: "Plus je sèche les autres, plus l'eau me mouille. Que suis-je ?",
      options: [{ id: "soleil", icon: "☀️", label: "Le soleil" }, { id: "parapluie", icon: "☂️", label: "Le parapluie" }, { id: "serviette", icon: "🧖", label: "La serviette" }, { id: "savon", icon: "🧼", label: "Le savon" }],
      answer: "serviette",
      hints: ["On me trouve dans la salle de bains.", "On se sert de moi après l'eau, pas pendant.", "On me fait ensuite sécher sur un fil."],
      success: "La serviette sèche les chatons… et prend toute l'eau !"
    },
    {
      id: "miroir", kind: "choice", family: "Observation", name: "L'horloge dans le miroir", icon: "🪞", reward: 20, clock: 9,
      question: "Le chaton regarde l'horloge du salon dans un miroir. Son reflet est dessiné ici. Quelle heure est-il vraiment ?",
      options: [{ id: "h9", label: "9 heures" }, { id: "h6", label: "6 heures" }, { id: "h12", label: "12 heures" }, { id: "h3", label: "3 heures" }],
      answer: "h3",
      hints: ["Un miroir échange la gauche et la droite, mais pas le haut et le bas.", "La grande aiguille est tout en haut : elle ne change pas de place.", "La petite aiguille est à gauche dans le miroir. De quel côté est-elle en vrai ?"],
      success: "Dans un miroir, la gauche et la droite sont échangées : 9 heures devient 3 heures."
    },
    {
      id: "grenier", kind: "choice", family: "Malice", name: "Les souris du grenier", icon: "🐭", reward: 10, noPenalty: true,
      question: "Neuf souris dorment au grenier. Un chat miaule : toutes les souris s'enfuient, sauf quatre. Combien de souris reste-t-il ?",
      options: [{ id: "cinq", label: "Cinq" }, { id: "neuf", label: "Neuf" }, { id: "zero", label: "Zéro" }, { id: "quatre", label: "Quatre" }],
      answer: "quatre",
      hints: ["Il n'y a rien à calculer.", "Relis la fin de la deuxième phrase.", "Que font les quatre souris dont on parle ?"],
      success: "Toutes s'enfuient sauf quatre : ces quatre-là sont restées."
    },
    {
      id: "gateau", kind: "choice", family: "Déduction", name: "Le gâteau disparu", icon: "🍰", reward: 30, truths: 1,
      question: "Un des quatre chatons a mangé le gâteau. Un seul dit la vérité. Qui est le gourmand ?",
      clues: [
        { icon: "🐱", name: "Caramel", text: "C'est Noisette.", isTrue: function (culprit) { return culprit === "noisette"; } },
        { icon: "🐈", name: "Noisette", text: "C'est Praline.", isTrue: function (culprit) { return culprit === "praline"; } },
        { icon: "🐈‍⬛", name: "Réglisse", text: "Ce n'est pas moi.", isTrue: function (culprit) { return culprit !== "reglisse"; } },
        { icon: "😺", name: "Praline", text: "Noisette ment.", isTrue: function (culprit) { return culprit !== "praline"; } }
      ],
      options: [{ id: "caramel", label: "Caramel" }, { id: "noisette", label: "Noisette" }, { id: "reglisse", label: "Réglisse" }, { id: "praline", label: "Praline" }],
      answer: "reglisse",
      wrong: "Si c'était ce chaton, plusieurs phrases seraient vraies. Cherche encore !",
      hints: ["Noisette et Praline se contredisent : l'un des deux dit la vérité.", "La seule phrase vraie est donc celle de Noisette ou celle de Praline.", "Caramel et Réglisse mentent tous les deux. Relis la phrase de Réglisse !"],
      success: "C'est Réglisse ! Seul Praline disait la vérité."
    },
    {
      id: "semaine", kind: "choice", family: "Suites", name: "Les lettres de la semaine", icon: "📅", reward: 20,
      question: "Madame Page a rangé ces lettres dans un ordre que tu connais par cœur. Quelle lettre vient ensuite ?",
      sequence: ["L", "M", "M", "J", "V", "S"],
      options: [{ id: "l", label: "L" }, { id: "s", label: "S" }, { id: "d", label: "D" }, { id: "t", label: "T" }],
      answer: "d",
      hints: ["Chaque lettre est le début d'un mot.", "Il y a sept mots en tout, et ils reviennent sans arrêt.", "Le premier mot est « lundi »."],
      success: "Lundi, mardi, mercredi, jeudi, vendredi, samedi… et dimanche !"
    },
    {
      id: "mois", kind: "choice", family: "Malice", name: "Les mois de 28 jours", icon: "🗓️", reward: 10, noPenalty: true,
      question: "Certains mois ont 31 jours, d'autres 30. Combien de mois ont 28 jours ?",
      options: [{ id: "un", label: "Un seul" }, { id: "aucun", label: "Aucun" }, { id: "tous", label: "Tous" }, { id: "quatre", label: "Un sur trois" }],
      answer: "tous",
      hints: ["Ne réponds pas trop vite : février n'est pas le seul.", "La question ne dit pas « seulement 28 jours ».", "En janvier, y a-t-il un 28e jour ?"],
      success: "Tous les mois ont au moins 28 jours. Février s'arrête là, les autres continuent !"
    },
    {
      id: "chapeaux", kind: "choice", family: "Déduction", name: "Les chapeaux", icon: "🎓", reward: 30,
      question: "Il existe deux chapeaux rouges et un seul chapeau bleu. Caramel et Noisette en portent un chacun, sans voir le leur. Caramel voit celui de Noisette. De quelle couleur est le chapeau de Noisette ?",
      clues: [{ icon: "🐱", name: "Caramel", text: "Je vois le chapeau de Noisette, mais je ne peux pas deviner la couleur du mien." }],
      options: [{ id: "bleu", icon: "🟦", label: "Bleu" }, { id: "rouge", icon: "🟥", label: "Rouge" }, { id: "inconnu", label: "On ne peut pas savoir" }],
      answer: "rouge",
      hints: ["Mets-toi à la place de Caramel : que verrait-il ?", "Il n'y a qu'un seul chapeau bleu.", "Si Caramel voyait le chapeau bleu, il saurait tout de suite que le sien est rouge."],
      success: "Si Noisette portait le chapeau bleu, Caramel saurait que le sien est rouge. Il ne sait pas : celui de Noisette est donc rouge."
    },
    {
      id: "lumiere", kind: "choice", family: "Malice", name: "Remplir le salon", icon: "🏠", reward: 10, noPenalty: true,
      question: "Qu'est-ce qui peut remplir tout le salon sans prendre de place ?",
      options: [{ id: "armoire", icon: "🚪", label: "Une armoire" }, { id: "lumiere", icon: "💡", label: "La lumière" }, { id: "eau", icon: "💧", label: "L'eau" }, { id: "pelotes", icon: "🧶", label: "Les pelotes" }],
      answer: "lumiere",
      hints: ["On ne peut pas l'attraper avec les pattes.", "Elle entre le matin, même quand la fenêtre est fermée.", "Elle disparaît quand on souffle la bougie."],
      success: "La lumière remplit toute la pièce, et il reste de la place pour jouer !"
    },
    {
      id: "etiquettes", kind: "choice", family: "Déduction", name: "Les étiquettes mélangées", icon: "🏷️", reward: 30,
      question: "Un sac contient des pelotes, un autre des grelots, le dernier un mélange des deux. Toutes les étiquettes sont fausses. Dans quel sac prendre un seul objet pour savoir ce que contient chaque sac ?",
      options: [{ id: "pelotes", icon: "🧶", label: "Le sac « Pelotes »" }, { id: "grelots", icon: "🔔", label: "Le sac « Grelots »" }, { id: "melange", icon: "🎒", label: "Le sac « Mélange »" }],
      answer: "melange",
      wrong: "Ce sac peut contenir un mélange : un seul objet ne suffit pas pour le savoir.",
      hints: ["Toutes les étiquettes sont fausses : que ne contient pas le sac « Mélange » ?", "Le sac « Mélange » ne contient qu'une seule sorte d'objets.", "Une fois ce sac connu, les deux autres étiquettes sont fausses aussi : il n'y a plus qu'une possibilité."],
      success: "Le sac « Mélange » ne contient qu'une sorte d'objets : en prendre un dit laquelle. Les deux autres sacs se devinent, car leurs étiquettes sont fausses."
    },
    {
      id: "grimoire", kind: "choice", family: "Suites", name: "Le code du grimoire", icon: "📖", reward: 30,
      question: "Un vieux grimoire s'ouvre avec la lettre qui manque. Laquelle ?",
      sequence: ["U", "D", "T", "Q", "C", "S", "S"],
      options: [{ id: "s", label: "S" }, { id: "n", label: "N" }, { id: "h", label: "H" }, { id: "d", label: "D" }],
      answer: "h",
      hints: ["Chaque lettre est le début d'un mot.", "Récite ce que tu sais dire depuis que tu es tout petit chaton.", "Un, deux, trois…"],
      success: "Un, deux, trois, quatre, cinq, six, sept… et huit !"
    },
    {
      id: "gardiens", kind: "choice", family: "Déduction", name: "Les deux gardiens", icon: "🚪", reward: 30,
      question: "Deux portes, une seule est la bonne. Deux gardiens les connaissent : l'un ment toujours, l'autre jamais, et tu ne sais pas lequel. Tu as droit à une seule question. Laquelle te fera trouver la bonne porte ?",
      options: [{ id: "menteur", label: "« Es-tu le menteur ? »" }, { id: "porte", label: "« Quelle est la bonne porte ? »" }, { id: "autre", label: "« Quelle porte l'autre gardien me montrerait-il ? »" }],
      answer: "autre",
      wrong: "Avec cette question, tu ne sais toujours pas si la réponse est un mensonge.",
      hints: ["Il faut une question dont la réponse a le même sens avec les deux gardiens.", "Le gardien honnête sait que l'autre ment. Le menteur ment aussi sur l'autre.", "Cherche une question qui mélange toujours un mensonge et une vérité."],
      success: "Les deux gardiens montrent alors la mauvaise porte. Il suffit de prendre l'autre !"
    },
    {
      id: "banc", kind: "order", family: "Déduction", name: "Le banc du parc", icon: "🌳", reward: 10,
      question: "Trois chats sont assis sur un banc, en face de toi. Mets chacun à sa place.",
      clues: [
        { text: "Noisette est au milieu.", isTrue: function (slot) { return slot("noisette") === 1; } },
        { text: "Réglisse est juste à droite de Noisette.", isTrue: function (slot) { return slot("reglisse") === slot("noisette") + 1; } }
      ],
      slots: ["À gauche", "Au milieu", "À droite"],
      items: [{ id: "reglisse", icon: "🐈‍⬛", label: "Réglisse" }, { id: "caramel", icon: "🐱", label: "Caramel" }, { id: "noisette", icon: "🐈", label: "Noisette" }],
      answer: ["caramel", "noisette", "reglisse"], wrong: WRONG_ORDER,
      hints: ["Commence par la phrase qui donne une place exacte.", "Noisette est au milieu. Il reste la place de gauche et celle de droite.", "Réglisse prend la place de droite. Qui reste-t-il pour la gauche ?"],
      success: "Caramel, Noisette, puis Réglisse. Aucune phrase ne parle de Caramel : il prend la place qui reste."
    },
    {
      id: "poisson", kind: "sliding", family: "Puzzle", name: "Le petit poisson glissant", icon: "🐟", reward: 10,
      scores: [{ maxMoves: 30, yarn: 10 }], fallback: 5,
      columns: 3, rows: 2, pictureName: "Un poisson orange dans l'eau",
      picture: ["aoooao", "odoooo", "oooooo", "aoooao"],
      hints: ["Voici le dessin terminé.", "Place d'abord les tuiles 1 et 4, à gauche, puis n'y touche plus.", "Fais ensuite tourner les dernières tuiles dans le carré de droite."],
      success: "Le petit poisson est en un seul morceau !"
    },
    {
      id: "poids", kind: "order", family: "Déduction", name: "Du plus lourd au plus léger", icon: "⚖️", reward: 10,
      question: "Range ces quatre objets, du plus lourd au plus léger.",
      clues: [
        { text: "Le poisson est plus lourd que la pelote.", isTrue: function (slot) { return slot("poisson") < slot("pelote"); } },
        { text: "Le livre est plus lourd que le poisson.", isTrue: function (slot) { return slot("livre") < slot("poisson"); } },
        { text: "La clochette est plus légère que la pelote.", isTrue: function (slot) { return slot("clochette") > slot("pelote"); } }
      ],
      slots: ["Le plus lourd", "2e", "3e", "Le plus léger"],
      items: [{ id: "pelote", icon: "🧶", label: "La pelote" }, { id: "clochette", icon: "🔔", label: "La clochette" }, { id: "poisson", icon: "🐟", label: "Le poisson" }, { id: "livre", icon: "📕", label: "Le livre" }],
      answer: ["livre", "poisson", "pelote", "clochette"], wrong: WRONG_ORDER,
      hints: ["Range d'abord deux objets, puis ajoute les autres autour.", "Le poisson est plus lourd que la pelote, mais plus léger que le livre.", "Rien n'est plus lourd que le livre."],
      success: "Le livre, le poisson, la pelote, puis la clochette."
    },
    {
      id: "jouets", kind: "order", family: "Déduction", name: "À chacun son jouet", icon: "🧸", reward: 20,
      question: "Caramel, Noisette et Réglisse ont chacun un jouet. Donne à chacun le sien.",
      clues: [
        { text: "Caramel n'a pas la pelote.", isTrue: function (slot) { return slot("pelote") !== 0; } },
        { text: "Noisette n'a ni la pelote, ni le livre.", isTrue: function (slot) { return slot("pelote") !== 1 && slot("livre") !== 1; } }
      ],
      slots: ["Caramel", "Noisette", "Réglisse"],
      items: [{ id: "pelote", icon: "🧶", label: "La pelote" }, { id: "livre", icon: "📕", label: "Le livre" }, { id: "clochette", icon: "🔔", label: "La clochette" }],
      answer: ["livre", "clochette", "pelote"], wrong: WRONG_ORDER,
      hints: ["Commence par le chat dont on sait le plus de choses.", "Noisette n'a ni la pelote, ni le livre : il ne reste qu'un jouet possible.", "Noisette a la clochette. Et Caramel n'a pas la pelote…"],
      success: "Noisette a forcément la clochette. Caramel n'a pas la pelote : il a donc le livre, et Réglisse a la pelote."
    },
    {
      id: "matou", kind: "crossing", family: "Voyage", name: "Le gros matou", icon: "🐈", reward: 20,
      question: "Deux chatons et un gros matou veulent traverser la rivière.",
      rules: ["Le radeau porte deux chatons, ou le matou tout seul.", "Il faut toujours quelqu'un sur le radeau pour le conduire."],
      seats: 2, vehicle: "🛶",
      passengers: [
        { id: "kitten1", icon: "😺", name: "un chaton", twoNames: "deux chatons" },
        { id: "kitten2", icon: "😸", name: "un chaton", twoNames: "deux chatons" },
        { id: "tomcat", icon: "😾", name: "le matou", size: 2 }
      ],
      hints: [
        "Si le matou part en premier, qui ramènera le radeau ?",
        "Envoie d'abord les deux chatons, puis fais revenir l'un d'eux.",
        "Quand le matou a traversé, le chaton qui attendait là-bas ramène le radeau."
      ],
      success: "Il faut cinq voyages : les chatons font la navette pour le matou."
    },
    {
      id: "pont", kind: "crossing", family: "Voyage", name: "Le pont à la lanterne", icon: "🏮", reward: 20,
      question: "Il fait nuit. Trois amis traversent un vieux pont, et leur lanterne éclaire pendant 8 minutes.",
      rules: ["Le pont porte deux amis au plus.", "Il faut la lanterne pour traverser : quelqu'un doit la ramener.", "À deux, on marche à la vitesse du plus lent."],
      seats: 2, vehicle: "🏮", maxTime: 8, tooLate: "La lanterne s'éteint avant que tout le monde soit passé !",
      passengers: [
        { id: "fast", icon: "😺", name: "Noisette", time: 1 },
        { id: "medium", icon: "🐈", name: "Caramel", time: 2 },
        { id: "slow", icon: "🐢", name: "Papi Tortue", time: 5 }
      ],
      hints: [
        "Papi Tortue est très lent : il ne doit traverser qu'une seule fois.",
        "La lanterne doit revenir une fois. Qui la ramène le plus vite ?",
        "Noisette traverse à chaque voyage."
      ],
      success: "Noisette accompagne chacun son tour et ramène la lanterne : tout le monde passe en 8 minutes."
    },
    {
      id: "course", kind: "order", family: "Déduction", name: "La course des toits", icon: "🏁", reward: 20,
      question: "Quatre chats ont fait la course sur les toits. Retrouve l'ordre d'arrivée.",
      clues: [
        { text: "Noisette arrive en dernier.", isTrue: function (slot) { return slot("noisette") === 3; } },
        { text: "Réglisse arrive juste après Caramel.", isTrue: function (slot) { return slot("reglisse") === slot("caramel") + 1; } },
        { text: "Praline n'arrive pas en premier.", isTrue: function (slot) { return slot("praline") !== 0; } }
      ],
      slots: ["1er", "2e", "3e", "Dernier"],
      items: [{ id: "praline", icon: "😺", label: "Praline" }, { id: "noisette", icon: "🐈", label: "Noisette" }, { id: "reglisse", icon: "🐈‍⬛", label: "Réglisse" }, { id: "caramel", icon: "🐱", label: "Caramel" }],
      answer: ["caramel", "reglisse", "praline", "noisette"], wrong: WRONG_ORDER,
      hints: ["Place d'abord Noisette.", "Réglisse et Caramel se suivent : ils sont premier et deuxième, ou deuxième et troisième.", "Si Caramel était deuxième, qui serait premier ? Relis la dernière phrase !"],
      success: "Caramel, Réglisse, Praline, puis Noisette."
    },
    {
      id: "chats-souris", kind: "crossing", family: "Voyage", name: "Trois chats, trois souris", icon: "🐭", reward: 30,
      question: "Trois chats et trois souris veulent traverser la rivière avec une barque.",
      rules: ["La barque a deux places, et il faut toujours quelqu'un pour ramer.", "Sur une rive où il y a des souris, les chats ne doivent jamais être plus nombreux qu'elles."],
      seats: 2, vehicle: "🛶", crowd: { few: "mouse", many: "cat", text: "Trop de chats sur une rive : les souris se sauvent !" },
      passengers: [
        { id: "mouse1", group: "mouse", icon: "🐭", name: "une souris", twoNames: "deux souris" },
        { id: "cat1", group: "cat", icon: "🐱", name: "un chat", twoNames: "deux chats" },
        { id: "mouse2", group: "mouse", icon: "🐭", name: "une souris", twoNames: "deux souris" },
        { id: "cat2", group: "cat", icon: "🐱", name: "un chat", twoNames: "deux chats" },
        { id: "mouse3", group: "mouse", icon: "🐭", name: "une souris", twoNames: "deux souris" },
        { id: "cat3", group: "cat", icon: "🐱", name: "un chat", twoNames: "deux chats" }
      ],
      hints: [
        "Des chats seuls sur une rive ne posent aucun problème. Commence par faire traverser deux chats.",
        "Un chat ramène la barque, puis deux chats repartent, et un chat revient encore. Ensuite, c'est au tour de deux souris.",
        "Au milieu du voyage, une souris et un chat doivent revenir ensemble. Deux souris repartent aussitôt."
      ],
      success: "Onze voyages, et pas une souris n'a eu peur !"
    },
    {
      id: "ombre", kind: "choice", family: "Observation", name: "L'ombre du chat", icon: "🐈‍⬛", reward: 10,
      question: "Quelle ombre est exactement celle de ce chat ?",
      drawing: { kind: "cat", ears: "pointy", tail: "right", hat: true },
      options: [
        { id: "a", label: "A", alt: "chapeau, oreilles pointues, queue à gauche", drawing: { kind: "cat", shadow: true, ears: "pointy", tail: "left", hat: true } },
        { id: "b", label: "B", alt: "chapeau, oreilles rondes, queue à droite", drawing: { kind: "cat", shadow: true, ears: "round", tail: "right", hat: true } },
        { id: "c", label: "C", alt: "sans chapeau, oreilles pointues, queue à droite", drawing: { kind: "cat", shadow: true, ears: "pointy", tail: "right", hat: false } },
        { id: "d", label: "D", alt: "chapeau, oreilles pointues, queue à droite", drawing: { kind: "cat", shadow: true, ears: "pointy", tail: "right", hat: true } }
      ],
      answer: "d", drawingAlt: "Un chat assis, avec un chapeau, des oreilles pointues et la queue à droite",
      hints: ["Compare une seule chose à la fois : la queue, les oreilles, puis la tête.", "La queue du chat est à droite.", "Ses oreilles sont pointues, et il porte un chapeau."],
      success: "Même chapeau, mêmes oreilles pointues, et la queue du même côté."
    },
    {
      id: "rayonnages", kind: "walk", walk: "corridor", family: "Chemins", name: "Le labyrinthe des rayonnages", icon: "📚", reward: 10,
      question: "Le chaton est perdu entre les rayonnages. Conduis-le jusqu'à la porte.",
      rules: ["Il court tout droit jusqu'au prochain croisement."],
      map: ["S..#.....", "##.#.####", "...#.....", ".#######.", "...#.....", "##.#.###.", ".#.#.#...", ".#.#.#.##", ".....#..E"],
      goal: "🚪", goalName: "la porte", scores: [{ maxMoves: 30, yarn: 10 }], fallback: 5,
      hints: ["Pars de la porte et remonte le chemin avec les yeux : il y a moins de pièges dans ce sens.", "Le chaton doit d'abord descendre le long du bord gauche, puis aller tout en bas.", "Depuis le bas, remonte par le couloir du milieu, puis longe le bord droit jusqu'à la porte."],
      success: "Le chaton a retrouvé la sortie. Partir de l'arrivée est souvent une bonne idée !"
    },
    {
      id: "vitrail", kind: "choice", family: "Observation", name: "Le morceau manquant", icon: "🪟", reward: 10,
      question: "Ce vitrail est pareil à gauche et à droite, comme dans un miroir. Quel morceau lui manque-t-il ?",
      drawing: { kind: "glass", rows: ["rbyybr", "byggyb", "yrbb..", "gbrr..", "rgyygr", "brggrb"] },
      drawingAlt: "Un vitrail de six cases sur six. À gauche, en face du trou : jaune et rouge, puis vert et bleu",
      options: [
        { id: "a", label: "A", alt: "jaune et rouge, puis vert et bleu", drawing: { kind: "glass", rows: ["yr", "gb"] } },
        { id: "b", label: "B", alt: "rouge et jaune, puis bleu et vert", drawing: { kind: "glass", rows: ["ry", "bg"] } },
        { id: "c", label: "C", alt: "bleu et vert, puis rouge et jaune", drawing: { kind: "glass", rows: ["bg", "ry"] } },
        { id: "d", label: "D", alt: "rouge et jaune, puis vert et bleu", drawing: { kind: "glass", rows: ["ry", "gb"] } }
      ],
      answer: "b",
      hints: ["Regarde les cases à la même hauteur, de l'autre côté.", "Tout au bord gauche, en face du trou, il y a du jaune puis du vert. Ils doivent aussi être tout au bord à droite.", "La ligne du haut du morceau est rouge, puis jaune."],
      success: "Dans un miroir, ce qui est au bord reste au bord : rouge et jaune en haut, bleu et vert en bas."
    },
    {
      id: "fils", kind: "choice", family: "Observation", name: "Les fils emmêlés", icon: "🧶", reward: 10,
      question: "Quatre fils sont emmêlés. Lequel mène à la pelote ?",
      drawing: { kind: "threads", starts: ["A", "B", "C", "D"], twists: [0, 2, 1, 0, 2, 1, 0], ends: ["🔔", "🐟", "🧶", "🌸"] },
      drawingAlt: "Quatre fils qui se croisent. En partant de la pelote et en remontant, le fil passe de la 3e place à la 2e, à la 1re, puis à la 2e",
      options: [{ id: "a", label: "Le fil A" }, { id: "b", label: "Le fil B" }, { id: "c", label: "Le fil C" }, { id: "d", label: "Le fil D" }],
      answer: "b",
      hints: ["Suis un fil avec le bout de la patte, sans la lever.", "Pars de la pelote et remonte : un seul fil à suivre au lieu de quatre !", "Le fil A mène à la fleur, et le fil C à la clochette."],
      success: "En partant de la pelote, on remonte tout droit au fil B."
    },
    {
      id: "facteur", kind: "choice", family: "Observation", name: "La carte du facteur", icon: "📮", reward: 10,
      question: "Le facteur part de la patte 🐾, dans le sens de la flèche. À quelle maison s'arrête-t-il ? La droite et la gauche sont les siennes, dans le sens où il marche.",
      rules: ["1er croisement : à droite.", "2e croisement : à gauche.", "3e croisement : tout droit.", "4e croisement : à droite.", "5e croisement : à droite, puis il s'arrête au croisement suivant."],
      drawing: { kind: "streets", columns: 5, rows: 4, start: 1, turns: ["right", "left", "straight", "right", "right"],
        houses: [{ name: "A", at: [4, 1] }, { name: "B", at: [3, 0] }, { name: "C", at: [3, 2] }, { name: "D", at: [0, 1] }] },
      drawingAlt: "Plan de cinq rues sur quatre. Départ en bas de la 2e rue. Maison A : 5e rue, 2e ligne. B : 4e rue, 1re ligne. C : 4e rue, 3e ligne. D : 1re rue, 2e ligne",
      options: [{ id: "a", label: "Maison A" }, { id: "b", label: "Maison B" }, { id: "c", label: "Maison C" }, { id: "d", label: "Maison D" }],
      answer: "c",
      hints: ["Tourne ton écran, ou ta tête, dans le sens où marche le facteur.", "Après le 4e croisement, il marche vers la droite du plan.", "Au 5e croisement, quand on marche vers la droite du plan, tourner à droite fait descendre."],
      success: "Au dernier croisement, le facteur tourne à sa droite et redescend : c'est la maison C."
    },
    {
      id: "etageres", kind: "grid", family: "Déduction", name: "Les étagères bien rangées", icon: "🗄️", reward: 20,
      question: "Remplis l'étagère.", rules: ["Chaque objet est une seule fois dans chaque ligne.", "Chaque objet est une seule fois dans chaque colonne."],
      signs: { a: { icon: "🧶", name: "pelote" }, b: { icon: "📕", name: "livre" }, c: { icon: "🔔", name: "clochette" }, d: { icon: "🐟", name: "poisson" } },
      given: ["...a", ".ac.", "....", ".cd."], answer: "cdbabacddbacacdb".split(""),
      wrong: "Un objet est en double dans une ligne ou une colonne. Vérifie-les une par une !",
      hints: ["Commence par la ligne ou la colonne où il manque le moins d'objets.", "Tout en bas, il manque la pelote et le livre. La dernière colonne a déjà une pelote en haut.", "En bas à droite, c'est donc le livre, et en bas à gauche la pelote. Passe ensuite à la deuxième ligne."],
      success: "Chaque objet est à sa place, une seule fois par ligne et par colonne."
    },
    {
      id: "trait", kind: "trace", family: "Chemins", name: "La maison d'un seul trait", icon: "🏠", reward: 20,
      question: "Dessine toute la maison d'un seul trait, sans lever la patte.",
      rules: ["Choisis un point de départ, puis touche les points un par un.", "On ne repasse jamais sur une ligne déjà tracée."],
      points: [[20, 90], [80, 90], [80, 42], [20, 42], [50, 10]],
      pointNames: ["en bas à gauche", "en bas à droite", "au milieu à droite", "au milieu à gauche", "le toit"],
      lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [2, 4], [3, 4]],
      scores: [{ maxMoves: 16, yarn: 20 }, { maxMoves: 32, yarn: 15 }], fallback: 10,
      hints: ["Le point de départ est important : compte les lignes qui partent de chaque point.", "Deux points ont trois lignes : on doit partir de l'un et arriver à l'autre.", "Pars d'un coin du bas."],
      success: "Un coin du bas a trois lignes : on en part, ou on y arrive. Les autres points en ont deux ou quatre."
    },
    {
      id: "tampon", kind: "choice", family: "Observation", name: "Le tampon de Madame Page", icon: "📬", reward: 20,
      question: "Madame Page a fait cette empreinte sur un livre. Avec quel tampon ?",
      drawing: { kind: "stamp", print: true, rows: ["...#...", "...##..", "...###.", "...#...", "#######", ".#####."] },
      drawingAlt: "L'empreinte d'un bateau, avec sa voile à droite du mât",
      options: [
        { id: "a", label: "A", alt: "bateau à l'endroit, voile à droite", drawing: { kind: "stamp", rows: ["...#...", "...##..", "...###.", "...#...", "#######", ".#####."] } },
        { id: "b", label: "B", alt: "bateau tête en bas, voile à gauche", drawing: { kind: "stamp", rows: [".#####.", "#######", "...#...", ".###...", "..##...", "...#..."] } },
        { id: "c", label: "C", alt: "bateau tête en bas, voile à droite", drawing: { kind: "stamp", rows: [".#####.", "#######", "...#...", "...###.", "...##..", "...#..."] } },
        { id: "d", label: "D", alt: "bateau à l'endroit, voile à gauche", drawing: { kind: "stamp", rows: ["...#...", "..##...", ".###...", "...#...", "#######", ".#####."] } }
      ],
      answer: "d", wrong: "Avec ce tampon, l'empreinte serait différente. Imagine qu'on le retourne sur le papier !",
      hints: ["Pense à une patte trempée dans la peinture : que se passe-t-il quand on la pose ?", "Pour tamponner, on retourne le tampon contre le papier.", "Sur le papier, la gauche et la droite sont échangées. Le haut reste en haut."],
      success: "L'empreinte est le reflet du tampon : la voile à gauche s'imprime à droite."
    },
    {
      id: "nuit", kind: "walk", walk: "once", family: "Chemins", name: "La ronde de nuit", icon: "🔦", reward: 20,
      question: "Le gardien doit visiter toutes les salles, une seule fois chacune.",
      rules: ["Il passe d'une salle à la salle voisine.", "Il ferme chaque salle derrière lui : impossible d'y revenir."],
      map: ["..#.#", "..S..", ".....", "....#"],
      scores: [{ maxMoves: 32, yarn: 20 }, { maxMoves: 64, yarn: 15 }], fallback: 10,
      hints: ["Une salle n'a qu'une seule voisine. Quand on y entre, on ne peut plus en sortir.", "Cette salle, tout en haut à droite, est forcément la dernière.", "Descends d'abord, puis fais le tour par la gauche. Garde la droite pour la fin."],
      success: "Toutes les salles sont fermées. Bonne nuit !"
    },
    {
      id: "cire", kind: "walk", walk: "slide", family: "Chemins", name: "Le sol ciré", icon: "🧼", reward: 30,
      question: "Le sol du salon vient d'être ciré. Fais glisser le chaton jusqu'au panier.",
      rules: ["Il glisse tout droit et ne s'arrête que devant un meuble ou un mur.", "Il doit s'arrêter dans le panier : passer dessus ne suffit pas."],
      map: ["....#..", ".......", "..##..E", "#S...#.", ".......", "......#", ".##..#."],
      goal: "🧺", goalName: "le panier", scores: [{ maxMoves: 15, yarn: 30 }, { maxMoves: 30, yarn: 20 }], fallback: 10,
      hints: ["Cherche d'abord d'où il faut arriver pour s'arrêter dans le panier.", "Par le haut ou par le bas, le chaton passe sans s'arrêter. Il doit arriver par la gauche.", "Il faut donc s'arrêter juste à gauche du panier, en descendant depuis tout en haut."],
      success: "Quelle glissade ! Sept suffisent pour rejoindre le panier."
    },
    {
      id: "creuse", kind: "scales", family: "Mécanismes", name: "La pelote creuse", icon: "⚖️", reward: 10,
      question: "Une de ces trois pelotes est creuse : elle est plus légère que les autres.", rules: ["Tu n'as droit qu'à une seule pesée."],
      balls: 3, weighings: 1, odd: "light", ask: "Quelle est la pelote creuse ?", wrong: NOT_SURE,
      hints: ["Tu n'es pas obligé de peser toutes les pelotes.", "Pose une pelote de chaque côté, et laisse la troisième sur la table.", "Si un plateau monte, c'est lui qui porte la pelote creuse. Et si rien ne bouge ?"],
      success: "Une contre une : la plus légère monte. Si rien ne bouge, c'est celle qui est restée sur la table."
    },
    {
      id: "lampes", kind: "lamps", family: "Mécanismes", name: "Les cinq lampes", icon: "💡", reward: 20,
      question: "Allume les cinq lampes.", rules: ["Toucher une lampe la change, et change aussi ses voisines.", "Une lampe allumée s'éteint, une lampe éteinte s'allume."],
      lamps: 5, scores: [{ maxMoves: 6, yarn: 20 }, { maxMoves: 15, yarn: 15 }], fallback: 10,
      hints: ["Toucher deux fois la même lampe ne sert à rien.", "Une lampe du bord change deux lampes. Une lampe du milieu en change trois.", "Deux et trois font cinq : deux touches suffisent !"],
      success: "Deux touches suffisent : la 1 et la 4, ou bien la 2 et la 5."
    },
    {
      id: "grenouilles", kind: "frogs", family: "Voyage", name: "Les grenouilles du bassin", icon: "🐸", reward: 20,
      question: "Les grenouilles vertes et les bleues veulent échanger leurs places.",
      rules: ["Une grenouille avance sur le nénuphar libre devant elle.", "Elle peut sauter par-dessus une seule grenouille de l'autre couleur.", "Elle ne recule jamais."],
      pads: ["g", "g", null, "b", "b"], scores: [{ maxMoves: 16, yarn: 20 }, { maxMoves: 32, yarn: 15 }], fallback: 10,
      hints: ["Si deux grenouilles de la même couleur se suivent au milieu, tout se bloque.", "Avance une verte, puis fais sauter une bleue par-dessus.", "Après ce saut, avance l'autre bleue, puis fais sauter les deux vertes."],
      success: "Huit déplacements suffisent, en alternant les deux couleurs."
    },
    {
      id: "tour", kind: "tower", family: "Mécanismes", name: "La tour de coussins", icon: "🛋️", reward: 20,
      question: "Déplace toute la tour de coussins sur la pile d'arrivée.", rules: ["On prend un seul coussin à la fois, celui du dessus.", "Un coussin ne se pose jamais sur un plus petit."],
      cushions: 3, scores: [{ maxMoves: 12, yarn: 20 }, { maxMoves: 24, yarn: 15 }], fallback: 10,
      hints: ["Le grand coussin doit partir quand la pile d'arrivée est vide.", "Avant cela, le petit et le moyen doivent être ensemble au milieu.", "Commence par poser le petit coussin sur la pile d'arrivée."],
      success: "Sept déplacements suffisent. Avec un coussin de plus, il en faudrait quinze !"
    },
    {
      id: "panier", kind: "crates", family: "Mécanismes", name: "Le panier coincé", icon: "🧺", reward: 20,
      question: "Fais sortir le panier par la droite.", rules: ["Chaque caisse glisse seulement dans le sens de sa longueur.", "Rien ne passe par-dessus une autre caisse."],
      size: 5,
      pieces: [
        { at: [0, 2], wide: 2, high: 1 }, { at: [2, 2], wide: 1, high: 2 }, { at: [3, 1], wide: 1, high: 2 }, { at: [3, 0], wide: 2, high: 1 },
        { at: [3, 4], wide: 2, high: 1 }, { at: [0, 0], wide: 2, high: 1 }, { at: [4, 2], wide: 1, high: 2 }, { at: [0, 3], wide: 1, high: 2 }
      ],
      scores: [{ maxMoves: 25, yarn: 20 }, { maxMoves: 50, yarn: 15 }], fallback: 10,
      hints: ["Trois caisses barrent la route du panier : la 1, la 2 et la 6.", "La caisse 1 peut monter tout en haut.", "La caisse 2 doit descendre tout en bas : pousse d'abord la caisse 4 vers la gauche."],
      success: "Le panier est sorti, sans renverser une seule caisse !"
    },
    {
      id: "cruches", kind: "jugs", family: "Mécanismes", name: "Les deux cruches", icon: "🏺", reward: 30,
      question: "Il faut exactement 4 bols de lait dans une cruche. Tu n'as que deux cruches, sans aucune marque.",
      rules: ["La grande contient 5 bols, la petite 3 bols.", "On verse jusqu'à ce que l'une soit vide ou l'autre pleine."],
      jugs: [5, 3], target: 4, scores: [{ maxMoves: 12, yarn: 30 }, { maxMoves: 24, yarn: 20 }], fallback: 10,
      hints: ["Remplis la grande cruche, puis verse dans la petite : que reste-t-il dans la grande ?", "Il reste 2 bols. Vide la petite cruche et verses-y ces 2 bols.", "Il manque alors un seul bol dans la petite. Remplis la grande, et sers-t'en pour la compléter."],
      success: "La grande cruche pleine donne un bol à la petite : il en reste 4."
    },
    {
      id: "lourde", kind: "scales", family: "Mécanismes", name: "La pelote trop lourde", icon: "⚖️", reward: 30,
      question: "Une de ces huit pelotes est plus lourde que les autres.", rules: ["Tu n'as droit qu'à deux pesées.", "La chance ne suffit pas : il faut être sûr de ta réponse."],
      balls: 8, weighings: 2, odd: "heavy", ask: "Quelle est la pelote la plus lourde ?", wrong: NOT_SURE,
      hints: ["Peser quatre contre quatre laisse quatre pelotes possibles : c'est trop pour une seule pesée.", "Une pesée peut donner trois réponses : à gauche, à droite, ou équilibre.", "Commence par peser trois pelotes contre trois."],
      success: "Trois contre trois, puis une contre une : deux pesées suffisent toujours."
    },
    {
      id: "coussins", kind: "push", family: "Mécanismes", name: "Les coussins de la réserve", icon: "📦", reward: 30,
      question: "Pousse les trois coussins sur les trois marques.", rules: ["Le chaton pousse un seul coussin à la fois.", "Il ne peut pas tirer. S'il coince un coussin, il faut reculer."],
      map: ["#######", "#...###", "#...o.#", "###o..#", "###..S#", "#xxxo.#", "#######"],
      scores: [{ maxMoves: 60, yarn: 30 }, { maxMoves: 120, yarn: 20 }], fallback: 10,
      hints: ["Le coussin du bas est le plus simple : pousse-le à fond vers la gauche.", "Le coussin du haut gêne le passage. Pousse-le de deux cases à gauche, puis fais descendre celui du milieu.", "Termine par le coussin du haut : repousse-le d'une case à droite, puis fais-le descendre."],
      success: "La réserve est rangée. Quel coup de patte !"
    },
    {
      id: "tentes", kind: "sticks", play: "add", family: "Bâtonnets", name: "Les deux tentes", icon: "⛺", reward: 10,
      question: "Construis exactement deux triangles avec cinq bâtonnets.", rules: ["Touche un trait gris pour y poser un bâtonnet.", "Touche un bâtonnet pour le reprendre."],
      width: 2, height: 1.8, start: [], most: 5,
      slots: [[0.5, 0.9, 1, 0], [1, 0, 1.5, 0.9], [0.5, 0.9, 1.5, 0.9], [0, 1.8, 0.5, 0.9], [0.5, 0.9, 1, 1.8], [1, 1.8, 1.5, 0.9], [1.5, 0.9, 2, 1.8], [0, 1.8, 1, 1.8], [1, 1.8, 2, 1.8]],
      shapes: [[0, 1, 2], [3, 4, 7], [5, 6, 8], [2, 4, 5], [0, 1, 3, 6, 7, 8]], wanted: 2, shapeName: "triangles",
      scores: [{ maxMoves: 15, yarn: 10 }], fallback: 5,
      hints: ["Deux triangles séparés demanderaient six bâtonnets. Il en manque un !", "Un même bâtonnet peut servir à deux triangles.", "Colle les deux tentes : elles partagent un côté."],
      success: "Les deux tentes partagent un côté : cinq bâtonnets suffisent."
    },
    {
      id: "carres", kind: "sticks", play: "remove", family: "Bâtonnets", name: "Deux carrés seulement", icon: "🔲", reward: 20,
      question: "Retire deux bâtonnets pour qu'il reste exactement deux carrés.", rules: ["Les carrés peuvent avoir des tailles différentes.", "Chaque bâtonnet qui reste doit faire partie d'un carré."],
      width: 2, height: 2, start: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], most: 2,
      slots: [[0, 0, 1, 0], [1, 0, 2, 0], [0, 1, 1, 1], [1, 1, 2, 1], [0, 2, 1, 2], [1, 2, 2, 2], [0, 0, 0, 1], [1, 0, 1, 1], [2, 0, 2, 1], [0, 1, 0, 2], [1, 1, 1, 2], [2, 1, 2, 2]],
      shapes: [[0, 2, 6, 7], [1, 3, 7, 8], [2, 4, 9, 10], [3, 5, 10, 11], [0, 1, 4, 5, 6, 8, 9, 11]], wanted: 2, shapeName: "carrés",
      scores: [{ maxMoves: 6, yarn: 20 }, { maxMoves: 12, yarn: 15 }], fallback: 10,
      hints: ["Au départ, il y a cinq carrés : quatre petits et un grand.", "Garde le grand carré : ne touche pas au tour.", "Retire deux bâtonnets du milieu qui se touchent en formant un coin."],
      success: "Il reste le grand carré, et un petit dans un coin."
    },
    {
      id: "pelle", kind: "sticks", play: "move", family: "Bâtonnets", name: "La croquette dans la pelle", icon: "🥄", reward: 20,
      question: "Déplace deux bâtonnets pour que la croquette ne soit plus dans la pelle.", rules: ["À la fin, la pelle doit avoir la même forme, même retournée.", "La croquette ne bouge pas."],
      width: 2, height: 2, start: [1, 2, 6, 10], most: 2, token: { icon: "🍪", at: [1, 0.4], name: "La croquette" },
      slots: [[0, 0, 0, 1], [0.5, 0, 0.5, 1], [1.5, 0, 1.5, 1], [2, 0, 2, 1], [0, 1, 0, 2], [0.5, 1, 0.5, 2], [1, 1, 1, 2], [1.5, 1, 1.5, 2], [2, 1, 2, 2], [0, 1, 1, 1], [0.5, 1, 1.5, 1], [1, 1, 2, 1]],
      goals: [[2, 6, 8, 11], [1, 4, 6, 9]],
      scores: [{ maxMoves: 8, yarn: 20 }, { maxMoves: 16, yarn: 15 }], fallback: 10,
      hints: ["La pelle peut finir la tête en bas.", "Fais glisser le bâtonnet couché d'un demi-pas sur le côté.", "Un des deux bords est maintenant tout seul. Déplace-le en bas pour refaire la pelle."],
      success: "La pelle s'est retournée, et la croquette est dehors !"
    },
    {
      id: "demi-tour", kind: "sticks", play: "move", family: "Bâtonnets", name: "Le poisson fait demi-tour", icon: "🐟", reward: 30,
      question: "Ce poisson nage vers la gauche. Déplace trois bâtonnets pour qu'il nage vers la droite.", rules: ["À la fin, le poisson doit avoir exactement la même forme, mais retournée."],
      width: 5, height: 5, start: [2, 6, 7, 8, 11, 12, 13, 17], most: 3,
      slots: [[0, 1, 1, 0], [1, 0, 2, 1], [2, 1, 3, 0], [3, 0, 4, 1], [4, 1, 5, 0], [0, 1, 1, 2], [1, 2, 2, 1], [2, 1, 3, 2], [3, 2, 4, 1], [4, 1, 5, 2], [0, 3, 1, 2], [1, 2, 2, 3], [2, 3, 3, 2], [3, 2, 4, 3], [4, 3, 5, 2], [0, 3, 1, 4], [1, 4, 2, 3], [2, 3, 3, 4], [3, 4, 4, 3], [4, 3, 5, 4], [0, 5, 1, 4], [1, 4, 2, 5], [2, 5, 3, 4], [3, 4, 4, 5], [4, 5, 5, 4]],
      goals: [[7, 11, 12, 13, 16, 17, 18, 22]],
      scores: [{ maxMoves: 12, yarn: 30 }, { maxMoves: 24, yarn: 20 }], fallback: 10,
      hints: ["Cinq bâtonnets ne bougent pas. Le poisson descend un peu en se retournant.", "Les trois bâtonnets à déplacer sont en haut : un de la tête, un de la nageoire, un de la queue.", "Pose-les tout en bas, pour former la nouvelle tête à droite et la nouvelle nageoire."],
      success: "Trois bâtonnets du haut passent en bas, et le poisson repart vers la droite !"
    },
    {
      id: "differences", kind: "differences", family: "Observation", name: "Les sept différences", icon: "🔍", reward: 10,
      question: "Madame Page a dessiné le salon deux fois. Trouve les sept différences.", rules: ["Touche ce qui change, sur l'un des deux dessins."],
      wrong: "Ici, c'est pareil sur les deux dessins.",
      // at: left, top, width and height on a drawing of 100 × 72. views: what each drawing shows.
      objects: [
        { id: "window", name: "La fenêtre", at: [2, 3, 22, 22], views: ["lune", "soleil"] },
        { id: "clock", name: "L'horloge", at: [28, 4, 16, 16], views: ["trois heures", "neuf heures"] },
        { id: "frame", name: "Le tableau", at: [49, 4, 20, 16], views: ["poisson", "poisson"] },
        { id: "lantern", name: "La lanterne", at: [76, 2, 18, 22], views: ["allumée", "éteinte"] },
        { id: "shelf", name: "L'étagère", at: [2, 29, 24, 18], views: ["cinq livres", "quatre livres"] },
        { id: "cat", name: "Le chat", at: [34, 22, 28, 31], views: ["queue à droite", "queue à gauche"] },
        { id: "plant", name: "La plante", at: [74, 27, 20, 25], views: ["avec une fleur", "sans fleur"] },
        { id: "yarn", name: "La pelote", at: [3, 54, 17, 16], views: ["fil à droite", "fil en haut"] },
        { id: "rug", name: "Le tapis", at: [28, 56, 36, 14], views: ["trois rayures", "trois rayures"] },
        { id: "bowl", name: "Le bol", at: [67, 55, 15, 15], views: ["plein", "plein"] },
        { id: "mouse", name: "La souris", at: [84, 55, 15, 15], views: ["assise", "assise"] }
      ],
      hints: ["Compare un objet à la fois, de gauche à droite.", "Regarde bien ce qui est au mur : trois objets ont changé.", "Compte les livres, puis regarde la queue du chat, la plante et la pelote."],
      success: "La fenêtre, l'horloge, la lanterne, les livres, la queue du chat, la fleur et le fil de la pelote. Quel œil !"
    },
    // Bonus riddles, given by the guests of the Maison du Chaton (src/minijeux/maison/rules.js).
    {
      id: "retard", kind: "choice", family: "Bonus", bonusGuest: "page", name: "Les invités de Madame Page", icon: "🫖", reward: 10,
      question: "Qui est arrivé en premier au goûter ?",
      clues: [
        { icon: "🧶", name: "Mamie Mitaine", text: "Je suis arrivée avant Milo." },
        { icon: "⚓", name: "Bigorneau", text: "Je suis arrivé après Milo." },
        { icon: "🐟", name: "Mina", text: "Je suis arrivée avant Mamie Mitaine." }
      ],
      options: [{ id: "mitaine", label: "Mamie Mitaine" }, { id: "milo", label: "Milo" }, { id: "bigorneau", label: "Bigorneau" }, { id: "mina", label: "Mina" }],
      answer: "mina",
      hints: ["Tout le monde dit la vérité.", "Bigorneau est arrivé après Milo, et Milo après Mamie Mitaine.", "Qui dit être arrivé avant Mamie Mitaine ?"],
      success: "Mina, puis Mamie Mitaine, puis Milo, puis Bigorneau."
    },
    {
      id: "reflet", kind: "choice", family: "Bonus", bonusGuest: "rouille", name: "Le mot du miroir", icon: "🪞", reward: 20,
      question: "Rouille-Poil écrit quatre prénoms de chats. Lequel se lit pareil dans un miroir ?",
      options: [{ id: "lola", label: "LOLA" }, { id: "bob", label: "BOB" }, { id: "otto", label: "OTTO" }, { id: "felix", label: "FELIX" }],
      answer: "otto",
      hints: ["Dans un miroir, le mot se lit à l'envers, et chaque lettre est retournée.", "Le début et la fin du mot doivent être les mêmes.", "La lettre B retournée n'est plus un B : ses ronds passent à gauche."],
      success: "O et T ne changent pas dans un miroir, et OTTO se lit pareil dans les deux sens."
    },
    {
      id: "tarte", kind: "choice", family: "Bonus", bonusGuest: "gustave", name: "La tarte de Gustave", icon: "🥧", reward: 20, truths: 1,
      question: "Il manque une part de tarte. Un seul des trois chatons dit la vérité. Qui l'a mangée ?",
      clues: [
        { icon: "🐱", name: "Caramel", text: "C'est Réglisse.", isTrue: function (culprit) { return culprit === "reglisse"; } },
        { icon: "🐈", name: "Noisette", text: "Ce n'est pas moi.", isTrue: function (culprit) { return culprit !== "noisette"; } },
        { icon: "🐈‍⬛", name: "Réglisse", text: "Ce n'est pas moi.", isTrue: function (culprit) { return culprit !== "reglisse"; } }
      ],
      options: [{ id: "caramel", label: "Caramel" }, { id: "noisette", label: "Noisette" }, { id: "reglisse", label: "Réglisse" }],
      answer: "noisette",
      wrong: "Si c'était ce chaton, deux phrases seraient vraies. Cherche encore !",
      hints: ["Caramel et Réglisse se contredisent : l'un des deux dit la vérité.", "La seule phrase vraie est donc celle de Caramel ou celle de Réglisse.", "Noisette ment. Relis sa phrase !"],
      success: "C'est Noisette ! Seul Réglisse disait la vérité."
    },
    {
      id: "escalier", kind: "choice", family: "Bonus", bonusGuest: "sepia", name: "Le secret du grenier", icon: "🕯️", reward: 10, noPenalty: true,
      question: "Je monte et je descends, mais je ne bouge jamais. Que suis-je ?",
      options: [{ id: "escalier", label: "L'escalier" }, { id: "oiseau", label: "L'oiseau" }, { id: "soleil", label: "Le soleil" }, { id: "ballon", label: "Le ballon" }],
      answer: "escalier",
      hints: ["Tu m'utilises pour aller au grenier.", "C'est toi qui bouges, pas moi.", "J'ai beaucoup de marches."],
      success: "L'escalier monte et descend, mais il reste à sa place."
    }
  ];

  // share: part of all the golden yarn balls needed to reach the rank.
  const RANKS = [
    { share: 0.85, name: "{Détective moustachu|Détective moustachue}" },
    { share: 0.55, name: "Fin limier" },
    { share: 0.25, name: "{Apprenti enquêteur|Apprentie enquêtrice}" },
    { share: 0, name: "{Curieux|Curieuse}" }
  ];

  function levelById(id) {
    return LEVELS.find(function (level) { return level.id === id; });
  }

  // --- Coins, hints and yarn, all read from the player ---

  function hintsBought(player, level) {
    return Math.min((player.riddleHints || {})[level.id] || 0, level.hints.length);
  }

  function solvedLevels(player) {
    return LEVELS.filter(function (level) { return bestYarn(player, level) > 0; });
  }

  // Objects already in the room: some only appear after a few riddles.
  function visibleObjects(player) {
    const solved = solvedLevels(player).length;
    return OBJECTS.filter(function (object) { return solved >= (object.after || 0); });
  }

  // Coins are not stored: one at the start, those found in the room, one per solved riddle, one per happy guest
  // of the Maison du Chaton and one per parcel of the Perroquet messager, minus the hints bought.
  function coins(player) {
    const searched = player.salonSearched || [];
    const found = OBJECTS.filter(function (object) { return object.coin && searched.indexOf(object.id) !== -1; }).length;
    const spent = LEVELS.reduce(function (sum, level) { return sum + hintsBought(player, level); }, 0);
    return Math.max(0, START_COINS + found + solvedLevels(player).length + (player.houseGuests || []).length + (player.parrotDone || []).length - spent);
  }

  function canBuyHint(player, level) {
    return coins(player) > 0 && hintsBought(player, level) < level.hints.length;
  }

  // Riddles the kitten can play among levels: the first ones in order, and those given by the guests of the house.
  function openLevels(player, levels) {
    const main = levels.filter(function (level) { return !level.bonusGuest; });
    const solved = main.filter(function (level) { return bestYarn(player, level) > 0; }).length;
    const count = OPEN_AT_START + Math.floor(solved / SOLVED_STEP) * OPEN_PER_STEP;
    return levels.filter(function (level) {
      if (bestYarn(player, level) > 0) return true;
      if (level.bonusGuest) return (player.houseGuests || []).indexOf(level.bonusGuest) !== -1;
      return main.indexOf(level) < count;
    });
  }

  // { riddles, solve }: how many riddles open next, and how many to solve before that. null when all are open.
  function nextOpening(player, levels) {
    const main = levels.filter(function (level) { return !level.bonusGuest; });
    const open = openLevels(player, main).length;
    if (open === main.length) return null;
    const solved = main.filter(function (level) { return bestYarn(player, level) > 0; }).length;
    return { riddles: Math.min(OPEN_PER_STEP, main.length - open), solve: SOLVED_STEP - solved % SOLVED_STEP };
  }

  // Best result of a riddle, 0 when it is not solved yet.
  function bestYarn(player, level) {
    return Math.min((player.riddleBest || {})[level.id] || 0, level.reward);
  }

  function totalYarn(player) {
    return LEVELS.reduce(function (sum, level) { return sum + bestYarn(player, level); }, 0);
  }

  function maxYarn() {
    return LEVELS.reduce(function (sum, level) { return sum + level.reward; }, 0);
  }

  function rank(player) {
    const share = totalYarn(player) / maxYarn();
    return RANKS.find(function (entry) { return share >= entry.share; }).name;
  }

  // --- Riddle in progress ---

  function createRun(level, random) {
    const run = { mistakes: 0, moves: 0, solved: false };
    if (level.kind === "crossing") return Object.assign(run, { danger: null }, crossingStart(level));
    if (level.kind === "sliding") return Object.assign(run, slidingStart(level, random || Math.random));
    if (level.kind === "order") return Object.assign(run, { placed: level.slots.map(function () { return null; }), tried: [] });
    if (level.kind === "grid") return Object.assign(run, { placed: level.given.join("").split("").map(function (sign) { return sign === "." ? null : sign; }), tried: [] });
    if (level.kind === "walk") return Object.assign(run, { trail: [[findCell(level, "S")]] });
    if (level.kind === "trace") return Object.assign(run, { trail: [] });
    if (level.kind === "differences") return Object.assign(run, { found: [], tried: [] });
    if (level.kind === "scales") return Object.assign(run, moves.startScales(level));
    if (moves.hasMachine(level)) return Object.assign(run, moves.startMachine(level));
    return Object.assign(run, { tried: [] });
  }

  // Golden yarn balls the riddle would give if it were solved now.
  function currentYarn(level, run) {
    if (level.scores) {
      const score = level.scores.find(function (entry) { return run.moves <= entry.maxMoves; });
      return score ? score.yarn : level.fallback;
    }
    if (level.noPenalty) return level.reward;
    return Math.max(MIN_YARN, Math.round(level.reward * (1 - MISTAKE_COST * run.mistakes)));
  }

  // --- Crossing: everyone starts on the left bank, with the boat ---

  // run.boat: bank where the boat is. run.previous: the state before the last trip, to take it back.
  function crossingStart(level) {
    const banks = {};
    level.passengers.forEach(function (passenger) { banks[passenger.id] = "left"; });
    return { boat: "left", aboard: [], banks: banks, time: 0, previous: null };
  }

  function passengersOn(run, bank) {
    return Object.keys(run.banks).filter(function (id) { return run.banks[id] === bank; });
  }

  function passengerById(level, id) {
    return level.passengers.find(function (passenger) { return passenger.id === id; });
  }

  function seatsTaken(level, run) {
    return run.aboard.reduce(function (sum, id) { return sum + (passengerById(level, id).size || 1); }, 0);
  }

  // Puts a passenger in the boat, or takes it out. When the boat is full, the first ones aboard leave their seat.
  // Returns false when the passenger is on the other bank.
  function boardPassenger(level, run, id) {
    if (run.solved || run.danger || run.banks[id] !== run.boat) return false;
    if (run.aboard.indexOf(id) !== -1) {
      run.aboard = run.aboard.filter(function (other) { return other !== id; });
      return true;
    }
    run.aboard.push(id);
    while (seatsTaken(level, run) > level.seats) run.aboard.shift();
    return true;
  }

  function canCross(level, run) {
    return !run.solved && !run.danger && (Boolean(level.driver) || run.aboard.length > 0);
  }

  // What goes wrong after a trip, or null. final: taking back the last trip would not help.
  function findDanger(level, run) {
    const alone = passengersOn(run, run.boat === "left" ? "right" : "left");
    const pair = (level.dangers || []).find(function (danger) {
      return danger.pair.every(function (id) { return alone.indexOf(id) !== -1; });
    });
    if (pair) return { text: pair.text };
    const crowded = level.crowd && ["left", "right"].some(function (bank) {
      const count = function (group) {
        return passengersOn(run, bank).filter(function (id) { return passengerById(level, id).group === group; }).length;
      };
      return count(level.crowd.few) > 0 && count(level.crowd.many) > count(level.crowd.few);
    });
    if (crowded) return { text: level.crowd.text };
    if (level.maxTime && (run.time > level.maxTime || run.time === level.maxTime && !everyoneAcross(level, run))) {
      return { text: level.tooLate, final: true };
    }
    return null;
  }

  function everyoneAcross(level, run) {
    return passengersOn(run, "right").length === level.passengers.length;
  }

  function crossRiver(level, run) {
    if (!canCross(level, run)) return false;
    run.previous = { boat: run.boat, banks: Object.assign({}, run.banks), time: run.time };
    run.boat = run.boat === "left" ? "right" : "left";
    run.aboard.forEach(function (id) { run.banks[id] = run.boat; });
    run.time += Math.max.apply(null, [0].concat(run.aboard.map(function (id) { return passengerById(level, id).time || 0; })));
    run.aboard = [];
    run.moves += 1;
    run.danger = findDanger(level, run);
    if (run.danger) run.mistakes += 1;
    run.solved = !run.danger && everyoneAcross(level, run);
    return true;
  }

  // Takes back the trip that went wrong; the mistake still counts.
  function undoCrossing(run) {
    if (!run.danger || run.danger.final) return false;
    Object.assign(run, run.previous, { previous: null, danger: null });
    run.moves -= 1;
    return true;
  }

  function restartCrossing(level, run) {
    if (run.solved || !run.moves) return false;
    Object.assign(run, crossingStart(level), { danger: null, moves: 0 });
    return true;
  }

  // --- Sliding puzzle: tiles[position] is the tile there; the last tile, run.empty, is the hole ---

  function neighbours(run, position) {
    const column = position % run.columns;
    return [
      position - run.columns, position + run.columns,
      column > 0 ? position - 1 : -1,
      column < run.columns - 1 ? position + 1 : -1
    ].filter(function (next) { return next >= 0 && next < run.tiles.length; });
  }

  function tilesSolved(tiles) {
    return tiles.every(function (tile, position) { return tile === position; });
  }

  function moveHole(run, position) {
    run.tiles[run.tiles.indexOf(run.empty)] = run.tiles[position];
    run.tiles[position] = run.empty;
  }

  // Shuffled with real moves, so that the puzzle can always be solved.
  function slidingStart(level, random) {
    const count = level.columns * level.rows;
    const start = { columns: level.columns, empty: count - 1, tiles: Array.from({ length: count }, function (unused, index) { return index; }) };
    let previous = -1;
    for (let move = 0; move < SHUFFLE_MOVES || tilesSolved(start.tiles); move += 1) {
      const hole = start.tiles.indexOf(start.empty);
      const choices = neighbours(start, hole).filter(function (position) { return position !== previous; });
      moveHole(start, choices[Math.floor(random() * choices.length)]);
      previous = hole;
    }
    return start;
  }

  function canSlide(run, position) {
    return !run.solved && neighbours(run, position).indexOf(run.tiles.indexOf(run.empty)) !== -1;
  }

  function slideTile(run, position) {
    if (!canSlide(run, position)) return false;
    moveHole(run, position);
    run.moves += 1;
    run.solved = tilesSolved(run.tiles);
    return true;
  }

  // --- Order: run.placed[slot] is the item there, or null ---

  // Puts an item in the first free slot.
  function putItem(level, run, itemId) {
    const slot = run.placed.indexOf(null);
    const known = level.items.some(function (item) { return item.id === itemId; });
    if (run.solved || !known || slot === -1 || run.placed.indexOf(itemId) !== -1) return false;
    run.placed[slot] = itemId;
    return true;
  }

  function takeItem(run, slot) {
    if (run.solved || !run.placed[slot]) return false;
    run.placed[slot] = null;
    return true;
  }

  // An order that was already refused cannot be checked again: it would cost yarn for nothing.
  function canCheckOrder(run) {
    return !run.solved && run.placed.indexOf(null) === -1 && run.tried.indexOf(run.placed.join()) === -1;
  }

  function checkOrder(level, run) {
    if (!canCheckOrder(run)) return false;
    run.moves += 1;
    if (run.placed.join() === level.answer.join()) {
      run.solved = true;
    } else {
      run.tried.push(run.placed.join());
      run.mistakes += 1;
    }
    return true;
  }

  // --- Grid of pictures: run.placed[cell] is a sign or null, and the full grid is checked like an order ---

  function isGiven(level, cell) {
    return level.given.join("")[cell] !== ".";
  }

  // Each touch shows the next picture, then an empty cell again.
  function changeCell(level, run, cell) {
    if (run.solved || cell < 0 || cell >= run.placed.length || isGiven(level, cell)) return false;
    const signs = Object.keys(level.signs);
    run.placed[cell] = signs[signs.indexOf(run.placed[cell]) + 1] || null;
    return true;
  }

  // --- Walk: run.trail lists the moves, each one with the cells it entered; a cell is [column, row] ---

  const DIRECTIONS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };

  function findCell(level, sign) {
    const row = level.map.findIndex(function (line) { return line.indexOf(sign) !== -1; });
    return [level.map[row].indexOf(sign), row];
  }

  function sameCell(first, second) {
    return first[0] === second[0] && first[1] === second[1];
  }

  function position(run) {
    return run.trail[run.trail.length - 1].slice(-1)[0];
  }

  function visited(run, cell) {
    return run.trail.some(function (move) { return move.some(function (entry) { return sameCell(entry, cell); }); });
  }

  // Next cell in this direction, or null when a wall, the edge or (for a round) a visited room stops the kitten.
  function nextCell(level, run, cell, direction) {
    const next = [cell[0] + DIRECTIONS[direction][0], cell[1] + DIRECTIONS[direction][1]];
    const sign = (level.map[next[1]] || "")[next[0]];
    if (!sign || sign === "#" || level.walk === "once" && visited(run, next)) return null;
    return next;
  }

  function exits(level, run, cell) {
    return Object.keys(DIRECTIONS).filter(function (direction) { return nextCell(level, run, cell, direction); });
  }

  // walk "corridor": the kitten runs to the next crossroads, bend or dead end. "slide": it only stops against an obstacle. "once": one room at a time.
  function walk(level, run, direction) {
    if (run.solved || !DIRECTIONS[direction]) return false;
    const cells = [];
    let next = nextCell(level, run, position(run), direction);
    while (next) {
      cells.push(next);
      if (level.walk === "once") break;
      if (level.walk === "corridor" && (exits(level, run, next).length !== 2 || !nextCell(level, run, next, direction))) break;
      next = nextCell(level, run, next, direction);
    }
    if (!cells.length) return false;
    run.trail.push(cells);
    run.moves += 1;
    run.solved = level.walk === "once" ? roomsLeft(level, run) === 0 : sameCell(position(run), findCell(level, "E"));
    return true;
  }

  function roomsLeft(level, run) {
    const rooms = level.map.join("").split("").filter(function (sign) { return sign !== "#"; }).length;
    return rooms - run.trail.length;
  }

  // --- Trace: run.trail lists the points, in the order of the drawing; every line is drawn exactly once ---

  function sameLine(line, from, to) {
    return line[0] === from && line[1] === to || line[0] === to && line[1] === from;
  }

  function lineDrawn(run, line) {
    return run.trail.some(function (point, index) { return index > 0 && sameLine(line, run.trail[index - 1], point); });
  }

  // The first point is free; then a line that is not drawn yet must lead to the next one.
  function canTrace(level, run, point) {
    if (run.solved || !level.points[point]) return false;
    const from = run.trail[run.trail.length - 1];
    return from === undefined || level.lines.some(function (line) { return sameLine(line, from, point) && !lineDrawn(run, line); });
  }

  function trace(level, run, point) {
    if (!canTrace(level, run, point)) return false;
    run.trail.push(point);
    if (run.trail.length > 1) run.moves += 1;
    run.solved = run.trail.length === level.lines.length + 1;
    return true;
  }

  // --- Walk, trace and machines of moves.js: going back is free, but every move played counts in the score ---

  function trailStart(level) {
    return level.kind === "walk" ? 1 : 0;
  }

  function canStepBack(level, run) {
    return !run.solved && (moves.hasMachine(level) ? run.past.length > 0 : run.trail.length > trailStart(level));
  }

  function stepBack(level, run) {
    if (!canStepBack(level, run)) return false;
    if (moves.hasMachine(level)) run.state = run.past.pop();
    else run.trail.pop();
    return true;
  }

  function startAgain(level, run) {
    if (!canStepBack(level, run)) return false;
    if (moves.hasMachine(level)) Object.assign(run, moves.startMachine(level));
    else run.trail = run.trail.slice(0, trailStart(level));
    return true;
  }

  // No way forward: the kitten has to step back.
  function isStuck(level, run) {
    if (run.solved) return false;
    if (moves.hasMachine(level)) return level.kind === "frogs" && !level.pads.some(function (unused, pad) { return moves.canPlay(level, run, String(pad)); });
    if (level.kind === "walk") return level.walk === "once" && !exits(level, run, position(run)).length;
    return run.trail.length > 0 && !level.points.some(function (unused, point) { return canTrace(level, run, point); });
  }

  // --- Choice ---

  function chooseOption(level, run, optionId) {
    const known = level.options.some(function (option) { return option.id === optionId; });
    if (run.solved || !known || run.tried.indexOf(optionId) !== -1) return false;
    run.moves += 1;
    if (optionId === level.answer) {
      run.solved = true;
    } else {
      run.tried.push(optionId);
      run.mistakes += 1;
    }
    return true;
  }

  const api = {
    MIN_YARN: MIN_YARN, OBJECTS: OBJECTS, LEVELS: LEVELS,
    levelById: levelById, solvedLevels: solvedLevels, hintsBought: hintsBought, visibleObjects: visibleObjects, coins: coins, openLevels: openLevels, nextOpening: nextOpening, canBuyHint: canBuyHint,
    bestYarn: bestYarn, totalYarn: totalYarn, maxYarn: maxYarn, rank: rank,
    createRun: createRun, currentYarn: currentYarn,
    passengersOn: passengersOn, boardPassenger: boardPassenger, canCross: canCross, crossRiver: crossRiver, undoCrossing: undoCrossing, restartCrossing: restartCrossing,
    putItem: putItem, takeItem: takeItem, canCheckOrder: canCheckOrder, checkOrder: checkOrder,
    isGiven: isGiven, changeCell: changeCell, position: position, visited: visited, nextCell: nextCell, walk: walk, roomsLeft: roomsLeft,
    lineDrawn: lineDrawn, canTrace: canTrace, trace: trace, canStepBack: canStepBack, stepBack: stepBack, startAgain: startAgain, isStuck: isStuck,
    canSlide: canSlide, slideTile: slideTile, chooseOption: chooseOption
  };
  root.GameRiddles = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
