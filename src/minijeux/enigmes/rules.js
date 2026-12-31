// Le Salon des Énigmes: logic riddles without calculation, in the reading room of the Grande Bibliothèque.
// A solved riddle gives golden yarn balls, fewer after each mistake. Hints cost coins hidden in the room.
// Pure rules, shared by the game and the tests.
(function (root) {
  "use strict";

  const START_COINS = 1;
  // Riddles open at first, then more of them each time a few are solved: a single riddle never blocks the way.
  const OPEN_AT_START = 10;
  const SOLVED_STEP = 5;
  const OPEN_PER_STEP = 5;
  // Each mistake removes a quarter of the reward, but a solved riddle always gives something.
  const MISTAKE_COST = 0.25;
  const MIN_YARN = 5;
  const SIDE = 3;
  const EMPTY_TILE = SIDE * SIDE - 1;
  const SHUFFLE_MOVES = 60;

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

  // kind: "crossing", "sliding" or "choice", the three ways to play (see createRun). reward: golden yarn balls without a mistake.
  // family: shown in the list. bonusGuest: guest of the Maison du Chaton who gives the riddle.
  // Crossing: passengers, and the pairs that cannot be left without the kitten.
  // Sliding: maxMoves is the last number of moves that gives this yarn; fallback after that. picture: 6 × 6 pixels, 2 × 2 per tile.
  // Choice: a question, its options and the id of the answer. Around it: clues (sentences), sequence (signs in a row) or
  // clock (hour drawn in the mirror). wrong: text after a mistake. noPenalty: a trick question, mistakes cost nothing.
  // truths: number of true clues; isTrue says whether the clue holds for a given option, so that the tests prove the answer.
  const LEVELS = [
    {
      id: "traversee", kind: "crossing", family: "Voyage", name: "La traversée du chaton", icon: "🛶", reward: 30,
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

  // Coins are not stored: one at the start, those found in the room, one per solved riddle and one per happy guest
  // of the Maison du Chaton, minus the hints bought.
  function coins(player) {
    const searched = player.salonSearched || [];
    const found = OBJECTS.filter(function (object) { return object.coin && searched.indexOf(object.id) !== -1; }).length;
    const spent = LEVELS.reduce(function (sum, level) { return sum + hintsBought(player, level); }, 0);
    return Math.max(0, START_COINS + found + solvedLevels(player).length + (player.houseGuests || []).length - spent);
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
    if (level.kind === "sliding") return Object.assign(run, { tiles: shuffledTiles(random || Math.random) });
    return Object.assign(run, { tried: [] });
  }

  // Golden yarn balls the riddle would give if it were solved now.
  function currentYarn(level, run) {
    if (level.kind === "sliding") {
      const score = level.scores.find(function (entry) { return run.moves <= entry.maxMoves; });
      return score ? score.yarn : level.fallback;
    }
    if (level.noPenalty) return level.reward;
    return Math.max(MIN_YARN, Math.round(level.reward * (1 - MISTAKE_COST * run.mistakes)));
  }

  // --- Crossing: everyone starts on the left bank; the boat carries the kitten and one passenger at most ---

  function crossingStart(level) {
    const banks = {};
    level.passengers.forEach(function (passenger) { banks[passenger.id] = "left"; });
    return { cat: "left", aboard: null, banks: banks };
  }

  function passengersOn(run, bank) {
    return Object.keys(run.banks).filter(function (id) { return run.banks[id] === bank; });
  }

  // Puts a passenger in the boat, or takes it out. Returns false when it is on the other bank.
  function boardPassenger(run, id) {
    if (run.solved || run.danger || run.banks[id] !== run.cat) return false;
    run.aboard = run.aboard === id ? null : id;
    return true;
  }

  function crossRiver(level, run) {
    if (run.solved || run.danger) return false;
    const from = run.cat;
    run.cat = from === "left" ? "right" : "left";
    if (run.aboard) run.banks[run.aboard] = run.cat;
    run.aboard = null;
    run.moves += 1;
    const alone = passengersOn(run, from);
    run.danger = level.dangers.find(function (danger) {
      return danger.pair.every(function (id) { return alone.indexOf(id) !== -1; });
    }) || null;
    if (run.danger) run.mistakes += 1;
    run.solved = passengersOn(run, "right").length === level.passengers.length;
    return true;
  }

  function restartCrossing(level, run) {
    if (!run.danger) return false;
    Object.assign(run, crossingStart(level), { danger: null });
    return true;
  }

  // --- Sliding puzzle: tiles[position] is the tile there; EMPTY_TILE is the hole ---

  function neighbours(position) {
    const column = position % SIDE;
    return [
      position - SIDE, position + SIDE,
      column > 0 ? position - 1 : -1,
      column < SIDE - 1 ? position + 1 : -1
    ].filter(function (next) { return next >= 0 && next < SIDE * SIDE; });
  }

  function tilesSolved(tiles) {
    return tiles.every(function (tile, position) { return tile === position; });
  }

  function moveHole(tiles, position) {
    tiles[tiles.indexOf(EMPTY_TILE)] = tiles[position];
    tiles[position] = EMPTY_TILE;
  }

  // Shuffled with real moves, so that the puzzle can always be solved.
  function shuffledTiles(random) {
    const tiles = Array.from({ length: SIDE * SIDE }, function (unused, index) { return index; });
    let previous = -1;
    for (let move = 0; move < SHUFFLE_MOVES || tilesSolved(tiles); move += 1) {
      const hole = tiles.indexOf(EMPTY_TILE);
      const choices = neighbours(hole).filter(function (position) { return position !== previous; });
      moveHole(tiles, choices[Math.floor(random() * choices.length)]);
      previous = hole;
    }
    return tiles;
  }

  function canSlide(run, position) {
    return !run.solved && neighbours(position).indexOf(run.tiles.indexOf(EMPTY_TILE)) !== -1;
  }

  function slideTile(run, position) {
    if (!canSlide(run, position)) return false;
    moveHole(run.tiles, position);
    run.moves += 1;
    run.solved = tilesSolved(run.tiles);
    return true;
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
    SIDE: SIDE, EMPTY_TILE: EMPTY_TILE, MIN_YARN: MIN_YARN, OBJECTS: OBJECTS, LEVELS: LEVELS,
    levelById: levelById, hintsBought: hintsBought, visibleObjects: visibleObjects, coins: coins, openLevels: openLevels, nextOpening: nextOpening, canBuyHint: canBuyHint,
    bestYarn: bestYarn, totalYarn: totalYarn, maxYarn: maxYarn, rank: rank,
    createRun: createRun, currentYarn: currentYarn,
    passengersOn: passengersOn, boardPassenger: boardPassenger, crossRiver: crossRiver, restartCrossing: restartCrossing,
    canSlide: canSlide, slideTile: slideTile, chooseOption: chooseOption
  };
  root.GameRiddles = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
