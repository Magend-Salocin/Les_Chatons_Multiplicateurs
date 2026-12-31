// La Maison du Chaton: the golden yarn balls of the Salon des Énigmes buy furniture, and the furniture brings guests.
// Each guest has wishes about where things stand. When the three guests of a room are happy, the next room opens.
// Pure rules, shared by the game and the tests.
(function (root) {
  "use strict";

  const COLS = 4;
  const ROWS = 3;
  const CELLS = COLS * ROWS;

  // Rooms open in order. fixed: things that cannot move, with their cell (0 to 11, row by row). name: as in "près de la porte".
  const ROOMS = [
    { id: "salon", name: "Le petit salon", short: "Salon", icon: "🔥", fixed: [{ id: "fireplace", icon: "🔥", name: "la cheminée", cell: 1 }, { id: "salon-door", icon: "🚪", name: "la porte", cell: 8 }] },
    { id: "chambre", name: "La chambre", short: "Chambre", icon: "🌙", fixed: [{ id: "bedroom-window", icon: "🪟", name: "la fenêtre", cell: 2 }, { id: "bedroom-door", icon: "🚪", name: "la porte", cell: 11 }] },
    { id: "cuisine", name: "La cuisine", short: "Cuisine", icon: "🍳", fixed: [{ id: "stove", icon: "🍳", name: "le fourneau", cell: 0 }, { id: "kitchen-window", icon: "🪟", name: "la fenêtre", cell: 3 }, { id: "kitchen-door", icon: "🚪", name: "la porte", cell: 9 }] },
    { id: "grenier", name: "Le grenier", short: "Grenier", icon: "⭐", fixed: [{ id: "skylight", icon: "🪟", name: "la fenêtre", cell: 1 }, { id: "hatch", icon: "🚪", name: "la trappe", cell: 4 }, { id: "perch", icon: "🪵", name: "le perchoir", cell: 10 }] }
  ];

  // room: the furniture is sold once this room is open, but it can stand in any open room. price in golden yarn balls.
  // treasure: only for decoration, sold once the house is finished so that it never takes the yarn a guest needs.
  const FURNITURE = [
    { id: "sofa", room: "salon", icon: "🛋️", name: "le canapé", price: 10 },
    { id: "shelf", room: "salon", icon: "📚", name: "l'étagère", price: 10 },
    { id: "candle", room: "salon", icon: "🕯️", name: "le bougeoir", price: 5 },
    { id: "plant", room: "salon", icon: "🪴", name: "la plante", price: 5 },
    { id: "clock", room: "salon", icon: "🕰️", name: "l'horloge", price: 10 },
    { id: "yarn", room: "salon", icon: "🧶", name: "le tas de pelotes", price: 10 },
    { id: "bed", room: "chambre", icon: "🛏️", name: "le lit", price: 20 },
    { id: "bear", room: "chambre", icon: "🧸", name: "l'ours en peluche", price: 10 },
    { id: "mirror", room: "chambre", icon: "🪞", name: "le miroir", price: 10 },
    { id: "violin", room: "chambre", icon: "🎻", name: "le violon", price: 10 },
    { id: "suitcase", room: "chambre", icon: "🧳", name: "la valise", price: 10 },
    { id: "flowers", room: "chambre", icon: "💐", name: "le bouquet", price: 10 },
    { id: "table", room: "cuisine", icon: "🍽️", name: "la table", price: 15 },
    { id: "chair", room: "cuisine", icon: "🪑", name: "la chaise", price: 10 },
    { id: "teapot", room: "cuisine", icon: "🫖", name: "la théière", price: 10 },
    { id: "cake", room: "cuisine", icon: "🎂", name: "le gâteau", price: 15 },
    { id: "bucket", room: "cuisine", icon: "🪣", name: "le seau", price: 10 },
    { id: "aquarium", room: "cuisine", icon: "🐠", name: "l'aquarium", price: 20 },
    { id: "telescope", room: "grenier", icon: "🔭", name: "la longue-vue", price: 25 },
    { id: "globe", room: "grenier", icon: "🌍", name: "le globe", price: 15 },
    { id: "ladder", room: "grenier", icon: "🪜", name: "l'échelle", price: 10 },
    { id: "toolbox", room: "grenier", icon: "🧰", name: "la boîte à outils", price: 15 },
    { id: "crystal", room: "grenier", icon: "🔮", name: "la boule de cristal", price: 15 },
    { id: "piano", room: "grenier", icon: "🎹", name: "le piano", price: 20 },
    { id: "painting", room: "salon", icon: "🖼️", name: "le tableau", price: 20, treasure: true },
    { id: "radio", room: "salon", icon: "📻", name: "la radio", price: 30, treasure: true },
    { id: "lantern", room: "salon", icon: "🏮", name: "la lanterne", price: 40, treasure: true },
    { id: "dolls", room: "chambre", icon: "🪆", name: "les poupées russes", price: 20, treasure: true },
    { id: "chime", room: "chambre", icon: "🎐", name: "le carillon", price: 30, treasure: true },
    { id: "carousel", room: "chambre", icon: "🎠", name: "le petit manège", price: 40, treasure: true },
    { id: "honey", room: "cuisine", icon: "🍯", name: "le pot de miel", price: 20, treasure: true },
    { id: "basket", room: "cuisine", icon: "🧺", name: "le panier de pique-nique", price: 30, treasure: true },
    { id: "cupcake", room: "cuisine", icon: "🧁", name: "le présentoir à gâteaux", price: 40, treasure: true },
    { id: "kite", room: "grenier", icon: "🪁", name: "le cerf-volant", price: 20, treasure: true },
    { id: "compass", room: "grenier", icon: "🧭", name: "la boussole", price: 30, treasure: true },
    { id: "sailboat", room: "grenier", icon: "⛵", name: "le voilier miniature", price: 40, treasure: true }
  ];

  // wishes: kind "near" (side by side), "away" (same room, not side by side), "corner", "together" (same room)
  // or "apart" (two different rooms). item is a furniture; target is a furniture or a fixed thing of the room.
  // All the things of a wish must be placed. "near", "away" and "corner" are looked at in the room of the guest.
  const GUESTS = [
    { id: "mitaine", room: "salon", name: "Mamie Mitaine", portrait: "pnj-mamie-mitaine.webp", thanks: "Quel bon coin pour tricoter !", wishes: [
      { kind: "near", item: "sofa", target: "fireplace", text: "Le canapé juste à côté de la cheminée." },
      { kind: "near", item: "yarn", target: "sofa", text: "Les pelotes juste à côté du canapé." }
    ] },
    { id: "milo", room: "salon", name: "Milo le tricoteur", portrait: "merchant-yarnshop.webp", thanks: "Mes pelotes sont en sécurité, et je serai à l'heure !", wishes: [
      { kind: "away", item: "yarn", target: "fireplace", text: "Les pelotes loin de la cheminée." },
      { kind: "near", item: "clock", target: "salon-door", text: "L'horloge juste à côté de la porte." }
    ] },
    { id: "page", room: "salon", name: "Madame Page", portrait: "pnj-madame-page.webp", thanks: "On lirait ici toute la nuit.", wishes: [
      { kind: "near", item: "shelf", target: "sofa", text: "L'étagère juste à côté du canapé." },
      { kind: "away", item: "candle", target: "shelf", text: "Le bougeoir loin de l'étagère." },
      { kind: "corner", item: "plant", text: "La plante dans un coin de la pièce." }
    ] },
    { id: "ronron", room: "chambre", name: "Docteur Ronron", portrait: "pnj-docteur-ronron.webp", thanks: "Une chambre parfaite pour une bonne sieste.", wishes: [
      { kind: "near", item: "bed", target: "bedroom-window", text: "Le lit juste à côté de la fenêtre." },
      { kind: "away", item: "flowers", target: "bed", text: "Le bouquet loin du lit : il fait éternuer." },
      { kind: "apart", item: "clock", target: "bed", text: "L'horloge dans une autre pièce que le lit : tic-tac !" }
    ] },
    { id: "biscotte", room: "chambre", name: "Biscotte la boulangère", portrait: "pnj-biscotte.webp", thanks: "Je me lève tôt, tout est prêt !", wishes: [
      { kind: "near", item: "bear", target: "bed", text: "L'ours juste à côté du lit." },
      { kind: "near", item: "suitcase", target: "bedroom-door", text: "La valise juste à côté de la porte." }
    ] },
    { id: "rouille", room: "chambre", name: "Rouille-Poil", portrait: "pnj-rouille-poil.webp", thanks: "Même une souris s'y sent bien.", wishes: [
      { kind: "away", item: "mirror", target: "bedroom-window", text: "Le miroir loin de la fenêtre : il m'éblouit." },
      { kind: "near", item: "mirror", target: "flowers", text: "Le miroir juste à côté du bouquet." },
      { kind: "corner", item: "violin", text: "Le violon dans un coin de la pièce." }
    ] },
    { id: "mina", room: "cuisine", name: "Mina la poissonnière", portrait: "merchant-fishmonger.webp", thanks: "Les poissons sont ravis, et moi aussi.", wishes: [
      { kind: "near", item: "aquarium", target: "kitchen-window", text: "L'aquarium juste à côté de la fenêtre." },
      { kind: "away", item: "aquarium", target: "stove", text: "L'aquarium loin du fourneau." }
    ] },
    { id: "moustache", room: "cuisine", name: "Tavernier Moustache", portrait: "pnj-tavernier.webp", thanks: "Voilà une cuisine bien tenue !", wishes: [
      { kind: "near", item: "teapot", target: "stove", text: "La théière juste à côté du fourneau." },
      { kind: "near", item: "chair", target: "table", text: "La chaise juste à côté de la table." }
    ] },
    { id: "gustave", room: "cuisine", name: "Gustave le meunier", portrait: "pnj-gustave.webp", thanks: "Je reprendrais bien une part de gâteau.", wishes: [
      { kind: "near", item: "cake", target: "table", text: "Le gâteau juste à côté de la table." },
      { kind: "away", item: "cake", target: "kitchen-door", text: "Le gâteau loin de la porte : il y a des gourmands." },
      { kind: "corner", item: "bucket", text: "Le seau dans un coin de la pièce." }
    ] },
    { id: "barbe-grise", room: "grenier", name: "Capitaine Barbe-Grise", portrait: "pnj-capitaine.webp", thanks: "D'ici, on verrait presque le phare.", wishes: [
      { kind: "near", item: "telescope", target: "skylight", text: "La longue-vue juste à côté de la fenêtre." },
      { kind: "near", item: "globe", target: "telescope", text: "Le globe juste à côté de la longue-vue." }
    ] },
    { id: "rocaille", room: "grenier", name: "Maître Rocaille", portrait: "pnj-maitre-rocaille.webp", thanks: "Bien rangé, comme un bon chantier.", wishes: [
      { kind: "near", item: "ladder", target: "hatch", text: "L'échelle juste à côté de la trappe." },
      { kind: "near", item: "toolbox", target: "ladder", text: "La boîte à outils juste à côté de l'échelle." }
    ] },
    { id: "sepia", room: "grenier", name: "Dame Sépia", portrait: "pnj-dame-sepia.webp", thanks: "Un concert sous les étoiles, quelle merveille.", wishes: [
      { kind: "away", item: "crystal", target: "skylight", text: "La boule de cristal loin de la fenêtre." },
      { kind: "together", item: "piano", target: "violin", text: "Le piano et le violon dans la même pièce." }
    ] }
  ];

  function byId(list, id) {
    return list.find(function (entry) { return entry.id === id; });
  }

  function owns(player, itemId) {
    return (player.houseItems || []).indexOf(itemId) !== -1;
  }

  // The yarn left is not stored: everything won at the Salon des Énigmes minus the furniture owned.
  function yarnLeft(player, totalYarn) {
    return Math.max(0, totalYarn - FURNITURE.reduce(function (sum, item) { return sum + (owns(player, item.id) ? item.price : 0); }, 0));
  }

  function isHappy(player, guestId) {
    return (player.houseGuests || []).indexOf(guestId) !== -1;
  }

  function guestsOf(roomId) {
    return GUESTS.filter(function (guest) { return guest.room === roomId; });
  }

  function roomDone(player, roomId) {
    return guestsOf(roomId).every(function (guest) { return isHappy(player, guest.id); });
  }

  function roomOpen(player, roomId) {
    const index = ROOMS.findIndex(function (room) { return room.id === roomId; });
    return index !== -1 && ROOMS.slice(0, index).every(function (room) { return roomDone(player, room.id); });
  }

  function houseDone(player) {
    return ROOMS.every(function (room) { return roomDone(player, room.id); });
  }

  function onSale(player, item) {
    return item.treasure ? houseDone(player) : roomOpen(player, item.room);
  }

  // totalYarn: golden yarn balls won, minus those spent outside the furniture shop (the parrot routes).
  function canBuy(player, itemId, totalYarn) {
    const item = byId(FURNITURE, itemId);
    return Boolean(item) && !owns(player, itemId) && onSale(player, item) && yarnLeft(player, totalYarn) >= item.price;
  }

  function buy(player, itemId, totalYarn) {
    if (!canBuy(player, itemId, totalYarn)) return false;
    player.houseItems.push(itemId);
    return true;
  }

  // --- Where things stand: player.houseLayout is { itemId: "room:cell" } ---

  // { room, cell } of an owned furniture, or null when it is stored or its saved place makes no sense.
  function placeOf(player, itemId) {
    const parts = String((player.houseLayout || {})[itemId] || "").split(":");
    const room = byId(ROOMS, parts[0]);
    const cell = Number(parts[1]);
    if (!room || !owns(player, itemId) || !/^\d+$/.test(parts[1] || "") || cell >= CELLS) return null;
    if (room.fixed.some(function (thing) { return thing.cell === cell; })) return null;
    return { room: room.id, cell: cell };
  }

  // What stands on a cell: a fixed thing, a furniture, or null.
  function thingAt(player, roomId, cell) {
    const fixed = byId(ROOMS, roomId).fixed.find(function (thing) { return thing.cell === cell; });
    return fixed || FURNITURE.find(function (item) {
      const place = placeOf(player, item.id);
      return place && place.room === roomId && place.cell === cell;
    }) || null;
  }

  function storedItems(player) {
    return FURNITURE.filter(function (item) { return owns(player, item.id) && !placeOf(player, item.id); });
  }

  function place(player, itemId, roomId, cell) {
    if (!owns(player, itemId) || !roomOpen(player, roomId) || !Number.isInteger(cell) || cell < 0 || cell >= CELLS) return false;
    if (thingAt(player, roomId, cell)) return false;
    player.houseLayout[itemId] = roomId + ":" + cell;
    return true;
  }

  function store(player, itemId) {
    if (!placeOf(player, itemId)) return false;
    delete player.houseLayout[itemId];
    return true;
  }

  // --- Wishes ---

  function findThing(player, id) {
    const room = ROOMS.find(function (entry) { return byId(entry.fixed, id); });
    return room ? { room: room.id, cell: byId(room.fixed, id).cell } : placeOf(player, id);
  }

  // Side by side: left, right, above or below, not in diagonal.
  function sideBySide(first, second) {
    const rows = Math.abs(Math.floor(first / COLS) - Math.floor(second / COLS));
    const columns = Math.abs(first % COLS - second % COLS);
    return rows + columns === 1;
  }

  function isCorner(cell) {
    return [0, COLS - 1, CELLS - COLS, CELLS - 1].indexOf(cell) !== -1;
  }

  function wishGranted(player, guest, wish) {
    const item = placeOf(player, wish.item);
    const target = wish.target ? findThing(player, wish.target) : null;
    if (!item || wish.target && !target) return false;
    if (wish.kind === "apart") return item.room !== target.room;
    if (wish.kind === "together") return item.room === target.room;
    if (item.room !== guest.room) return false;
    if (wish.kind === "corner") return isCorner(item.cell);
    if (target.room !== guest.room) return false;
    return sideBySide(item.cell, target.cell) === (wish.kind === "near");
  }

  // Guests who have just become happy; they stay happy when the room changes later.
  function welcomeGuests(player) {
    const happy = GUESTS.filter(function (guest) {
      return !isHappy(player, guest.id) && roomOpen(player, guest.room) &&
        guest.wishes.every(function (wish) { return wishGranted(player, guest, wish); });
    });
    happy.forEach(function (guest) { player.houseGuests.push(guest.id); });
    return happy;
  }

  const api = {
    COLS: COLS, ROWS: ROWS, CELLS: CELLS, ROOMS: ROOMS, FURNITURE: FURNITURE, GUESTS: GUESTS,
    roomById: function (id) { return byId(ROOMS, id); }, itemById: function (id) { return byId(FURNITURE, id); },
    owns: owns, yarnLeft: yarnLeft, isHappy: isHappy, guestsOf: guestsOf, roomDone: roomDone, roomOpen: roomOpen, houseDone: houseDone,
    canBuy: canBuy, buy: buy, placeOf: placeOf, thingAt: thingAt, storedItems: storedItems, place: place, store: store,
    wishGranted: wishGranted, welcomeGuests: welcomeGuests
  };
  root.GameHouse = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
