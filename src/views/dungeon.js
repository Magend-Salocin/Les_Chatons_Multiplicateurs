(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const characterView = views.character;
  const ROOM_IMAGE = "assets/visuel/game/donjon/Salle_ (1).png";
  const SPRITE_KINDS = ["start", "quiz", "mouse", "yarn", "shop", "quest", "boss", "victory"];
  const doorDirections = {
    north: { x: 0, y: -1, arrow: "↑", label: "haut" },
    east: { x: 1, y: 0, arrow: "→", label: "droite" },
    south: { x: 0, y: 1, arrow: "↓", label: "bas" },
    west: { x: -1, y: 0, arrow: "←", label: "gauche" }
  };
  const legend = [
    { kind: "current", label: "Ta salle" },
    { kind: "available", label: "Accessible" },
    { kind: "room", label: "Salle" },
    { kind: "quiz", label: "Défi" },
    { kind: "fight", label: "Combat" },
    { kind: "shop", label: "Boutique" },
    { kind: "exit", label: "Sortie" }
  ];

  function roomTone(room) {
    if (room.kind === "quiz" || room.kind === "quest") return "quiz";
    if (room.kind === "mouse" || room.kind === "magpie" || room.kind === "boss") return "fight";
    if (room.kind === "shop") return "shop";
    if (room.kind === "victory") return "exit";
    return "room";
  }

  function renderRoomObject(room, modifier) {
    return SPRITE_KINDS.indexOf(room.kind) !== -1
      ? `<span class="room-sprite decor-${room.kind} ${modifier}" aria-hidden="true"></span>`
      : `<span class="room-emoji ${modifier}" aria-hidden="true">${room.icon}</span>`;
  }

  function roomActivity(ctx, room, player) {
    if (room.kind === "start") return { icon: "🎲", title: "L'entrée du donjon", text: "Lance le dé pour ouvrir les passages et choisir ton chemin." };
    if (room.kind === "quiz") return { icon: "✖️", title: "Défi de multiplication", text: room.description };
    if (room.kind === "mouse") return player.defeatedRooms.indexOf(room.id) !== -1
      ? { icon: "✅", title: "Salle sécurisée", text: "La souris a été vaincue. Tu peux continuer ton exploration." }
      : { icon: "🐭", title: "Une souris garde la salle", text: "Prépare-toi : le combat démarre dès que tu entres." };
    if (room.kind === "yarn") return { icon: player.visitedRooms.indexOf(room.id) !== -1 ? "✅" : "🧶", title: "La pelote porte-bonheur", text: player.visitedRooms.indexOf(room.id) !== -1 ? "Tu as trouvé la pelote et récupéré son cadeau." : room.description };
    if (room.kind === "shop") return { icon: "🐟", title: "La boutique à Poissons", text: "Choisis un objet et réussis le calcul pour marchander." };
    if (room.kind === "quest") return { icon: "🗺️", title: "Le Trésor Royal", text: player.unlockedTables.length >= 10 ? "Tu as maîtrisé toutes les tables !" : "Choisis une table et réponds à cinq calculs pour gagner un badge." };
    if (room.kind === "boss") return ctx.state.bossDefeated
      ? { icon: "✅", title: "Le Roi des Souris est vaincu", text: "Le chemin vers la sortie est ouvert." }
      : { icon: "👑", title: "Le Roi des Souris t'attend", text: "Prépare ton équipe avant d'entrer dans son antre." };
    if (room.kind === "victory") return { icon: "🏆", title: "La sortie du donjon", text: ctx.state.bossDefeated ? "Le royaume est sauvé : entre pour terminer l'aventure !" : "La sortie reste fermée tant que le Roi des Souris n'est pas vaincu." };
    if (room.kind === "magpie") return player.defeatedRooms.indexOf(room.id) !== -1
      ? { icon: "✅", title: "Le jardin est tranquille", text: "La Pie chapardeuse est partie. Tu as sécurisé les croquettes." }
      : { icon: "🐦", title: "Une pie chapardeuse !", text: "Entre dans le jardin pour protéger les croquettes." };
    return { icon: room.icon, title: room.name, text: room.description };
  }

  function chooseDialogue(options, seed) {
    const index = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) % options.length : 0;
    return options[index];
  }

  function dungeonDialogue(ctx, player, room) {
    const state = ctx.state;
    const roomSeed = (state.turnNumber || 1) + room.id + (state.log ? state.log.length : 0);
    if (state.challenge && state.challenge.kind === "combat" && state.combat) {
      return chooseDialogue([
        "Attention, " + state.combat.enemy.name + " ! Calcule les dégâts pour riposter.",
        "Vite, " + state.combat.enemy.name + " approche ! À toi de calculer.",
        "Concentre-toi : une bonne multiplication peut nous sauver !"
      ], state.turnNumber + state.combat.roomId + state.combat.round);
    }
    if (state.challenge && state.challenge.kind === "quiz") {
      return chooseDialogue([
        "Réponds au calcul de multiplication pour continuer !",
        "À nous de jouer : combien font ces deux nombres multipliés ?",
        "Un petit calcul nous ouvrira le passage."
      ], roomSeed);
    }
    if (state.challenge && state.challenge.kind === "quest-pick") {
      return chooseDialogue([
        "Choisissons une table à maîtriser.",
        "Quelle table veux-tu réviser aujourd'hui ?",
        "Prêt pour une épreuve de multiplication ?"
      ], roomSeed);
    }
    if (state.challenge && state.challenge.kind === "quest-test") {
      return chooseDialogue([
        "Une question à la fois : tu peux y arriver !",
        "Bien joué, continuons l'épreuve !",
        "Concentre-toi, tu connais cette table."
      ], state.turnNumber + state.challenge.index);
    }
    if (state.challenge && state.challenge.kind === "shop") {
      return chooseDialogue([
        "Réponds au calcul pour réussir ton marchandage.",
        "Un calcul exact nous fera faire une bonne affaire !",
        "À toi de jouer pour convaincre le marchand."
      ], roomSeed);
    }
    if (state.winner) return "Nous avons sauvé le royaume ! Bravo à toute l'équipe.";
    if (state.hasRolled && state.movementRemaining > 0) {
      return chooseDialogue([
        "J'ai obtenu " + state.lastRoll + " ! Il me reste " + state.movementRemaining + " pas pour explorer.",
        state.movementRemaining + " pas devant nous. Quelle salle allons-nous visiter ?",
        "Le dé nous accorde " + state.movementRemaining + " pas : en route !"
      ], (state.turnNumber || 1) + Number(state.lastRoll || 0) + room.id);
    }
    if (room.kind === "start") {
      return chooseDialogue([
        "Prêts à explorer ? Chaque salle nous réserve une surprise !",
        "En route, l'aventure nous attend derrière cette porte.",
        "Ouvre l'œil, les souris ont peut-être laissé des indices."
      ], roomSeed);
    }
    if (room.kind === "quiz") return chooseDialogue([
      "Un défi de multiplication ! À nous de jouer.",
      "Ce calcul ne nous résistera pas longtemps.",
      "Réfléchissons bien pour gagner quelques pièces."
    ], roomSeed);
    if (room.kind === "yarn") return chooseDialogue(player.visitedRooms.indexOf(room.id) !== -1
      ? ["La pelote porte-bonheur est à nous ! Continuons l'exploration.", "Notre trouvaille nous portera chance pour la suite !"]
      : ["Regarde, une pelote porte-bonheur !", "J'ai trouvé une pelote ! Quelle chance !"], roomSeed);
    if (room.kind === "quest") return chooseDialogue([
      "Le trésor est peut-être caché derrière cette épreuve.",
      "Réussissons le défi pour gagner un badge.",
      "Une table maîtrisée nous rapproche du trésor."
    ], roomSeed);
    if (room.kind === "shop") return chooseDialogue([
      "Faisons une pause à la boutique pour nous équiper.",
      "Voyons si le marchand a quelque chose d'utile.",
      "Quelques provisions nous aideraient bien pour la suite."
    ], roomSeed);
    if (room.kind === "boss") return state.bossDefeated
      ? chooseDialogue(["Le Roi des Souris est vaincu ! La sortie est ouverte.", "Nous avons réussi ! Retrouvons la sortie."], roomSeed)
      : chooseDialogue(["Le Roi des Souris est là ! Aidons le royaume.", "C'est le grand méchant ! Restons courageux.", "À nous deux, Roi des Souris !"], roomSeed);
    if (room.kind === "victory") return chooseDialogue([
      "Nous avons retrouvé la sortie ! Le royaume est sauvé.",
      "Quelle aventure ! Les pelotes sont de retour.",
      "Bravo à l'équipe, nous avons sauvé le royaume !"
    ], roomSeed);
    if (room.kind === "mouse") return chooseDialogue(player.defeatedRooms.indexOf(room.id) !== -1
      ? ["La salle est sûre, nous pouvons continuer.", "Plus de souris ici. En avant !"]
      : ["Une souris garde cette salle. Restons sur nos gardes !", "Je crois que cette souris cache quelque chose...", "Attention, une souris voleuse nous barre le chemin !"], roomSeed);
    if (room.kind === "magpie") return chooseDialogue(player.defeatedRooms.indexOf(room.id) !== -1
      ? ["La pie est partie. Les croquettes sont en sécurité !", "Le jardin est tranquille maintenant."]
      : ["Une pie chapardeuse ! Protégeons les croquettes.", "Cette pie ne nous prendra pas les provisions !", "À nous de protéger le jardin !"], roomSeed);
    return chooseDialogue([
      "Nous sommes dans « " + room.name + " ». Explorons les alentours !",
      "Que peut-on découvrir dans « " + room.name + " » ?",
      "Cette salle a peut-être un secret à nous révéler."
    ], roomSeed);
  }

  function roomExits(ctx, room, movableIds) {
    const connected = ctx.rules.connectedRooms(room.id, ctx.rooms);
    return room.doors.map(function (direction) {
      const door = doorDirections[direction];
      if (!door) return "";
      const target = ctx.rooms.find(function (candidate) {
        return candidate.x === room.x + door.x && candidate.y === room.y + door.y;
      });
      if (!target || connected.indexOf(target.id) === -1) return "";
      const available = movableIds.indexOf(target.id) !== -1;
      const locked = target.kind === "victory" && !ctx.state.bossDefeated;
      const helper = available ? "Tu peux y aller." : locked ? "La sortie est verrouillée." : ctx.state.hasRolled ? "Pas accessible pour ce déplacement." : "Lance le dé pour ouvrir ce passage.";
      return `<button class="room-exit room-exit--${direction} ${available ? "available" : ""} ${locked ? "locked" : ""}" type="button" data-room-id="${target.id}" ${available ? "" : "disabled"} aria-label="Porte vers ${escapeHtml(target.name)}. ${helper}">
        <span aria-hidden="true">${locked ? "🔒" : door.arrow}</span>
      </button>`;
    }).join("");
  }

  // The room image always shows four doors: cover the ones this room does not have.
  function renderWallPatches(room) {
    return Object.keys(doorDirections).filter(function (direction) {
      return room.doors.indexOf(direction) === -1;
    }).map(function (direction) {
      return `<span class="room-wall room-wall--${direction}" aria-hidden="true"></span>`;
    }).join("");
  }

  function renderRoomScreen(ctx, player, movableIds) {
    const room = ctx.roomById(player.roomId);
    if (!room) return "";
    const activity = roomActivity(ctx, room, player);
    return `<section class="panel-card room-panel" aria-labelledby="room-title">
      <p class="panel-kicker">${escapeHtml(room.zone || "Donjon dans l'Arbre à Chat")}</p>
      <div class="room-stage">
        <h2 class="ribbon ribbon--room" id="room-title">${escapeHtml(room.name)}</h2>
        <div class="room-frame-wrap">
          <div class="room-frame ${ctx.roomAnimation === "enter" ? "room-frame--enter" : ""}" style="background-image:url('${ROOM_IMAGE}')" role="img" aria-label="Salle : ${escapeHtml(room.name)}">
            ${renderWallPatches(room)}
            ${renderRoomObject(room, "room-frame-object")}
          </div>
          <div class="room-exits" aria-label="Portes de la salle">${roomExits(ctx, room, movableIds)}</div>
        </div>
        <button class="plank-button room-plan-button" type="button" data-action="mobile-view" data-view="map">🗺️ Voir le plan</button>
      </div>
      <article class="activity-card">
        <span class="activity-icon" aria-hidden="true">${activity.icon}</span>
        <div><strong>${escapeHtml(activity.title)}</strong><p>${escapeHtml(activity.text)}</p></div>
      </article>
      ${characterView.renderTurnActions(ctx, player)}
    </section>`;
  }

  function renderMapTile(ctx, room, player, movableIds) {
    if (!room) return '<span class="map-tile map-tile--empty" aria-hidden="true"></span>';
    const isCurrent = player.roomId === room.id;
    const isLocked = room.kind === "victory" && !ctx.state.bossDefeated;
    const isAvailable = movableIds.indexOf(room.id) !== -1;
    const visited = player.visitedRooms.indexOf(room.id) !== -1;
    const others = ctx.state.players.filter(function (candidate) { return candidate.roomId === room.id && candidate.id !== player.id; }).length;
    const directions = room.doors.map(function (door) { return doorDirections[door] && doorDirections[door].label; }).filter(Boolean);
    const state = isCurrent ? "Tu es ici. " : isAvailable ? "Accessible. " : isLocked ? "Verrouillée. " : visited ? "Déjà visitée. " : "";
    const label = `${room.name}. ${state}${room.description} Portes : ${directions.join(", ")}.`;
    return `<button class="map-tile map-tile--${roomTone(room)} ${isCurrent ? "current" : ""} ${isAvailable ? "available" : ""} ${isLocked ? "locked" : ""} ${visited ? "visited" : ""}"
      type="button" style="grid-column:${room.x + 1};grid-row:${room.y + 1};background-image:url('${ROOM_IMAGE}')"
      data-room-id="${room.id}" ${isAvailable ? "" : "disabled"} aria-label="${escapeHtml(label)}">
      ${room.doors.map(function (direction) { return `<span class="map-link map-link--${direction}" aria-hidden="true"></span>`; }).join("")}
      ${renderRoomObject(room, "map-tile-object")}
      <span class="map-dot" aria-hidden="true"></span>
      ${isCurrent ? '<span class="map-pawn" aria-hidden="true">🐱</span>' : others ? `<span class="map-others" aria-hidden="true">🐾${others > 1 ? others : ""}</span>` : ""}
      ${isLocked ? '<span class="map-lock" aria-hidden="true">🔒</span>' : ""}
    </button>`;
  }

  function renderPlan(ctx, player, movableIds) {
    const state = ctx.state;
    const tiles = [];
    for (let y = 0; y < 3; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        tiles.push(renderMapTile(ctx, ctx.rooms.find(function (room) { return room.x === x && room.y === y; }), player, movableIds));
      }
    }
    const hint = state.challenge ? "Termine le défi affiché avant de reprendre l'exploration."
      : state.winner ? "Bravo ! Le royaume est sauvé."
        : state.hasRolled && state.movementRemaining > 0
          ? `Touche une salle verte pour avancer (${state.movementRemaining} pas restant${state.movementRemaining === 1 ? "" : "s"}).`
          : state.hasRolled ? "Tes déplacements sont terminés. Termine ton tour !"
            : state.bossDefeated ? "Le Roi des Souris est vaincu ! Trouve la sortie."
              : "Lance le dé depuis la salle pour ouvrir des passages.";
    return `<section class="panel-card plan-panel" aria-labelledby="plan-title">
      <div class="plan-heading">
        <h2 id="plan-title">Plan du donjon</h2>
        <button class="pill-button" type="button" data-action="mobile-view" data-view="room">Fermer le plan</button>
      </div>
      <p class="plan-hint">${hint}</p>
      <div class="plan-grid" aria-label="Carte complète du donjon">${tiles.join("")}</div>
      <ul class="plan-legend" aria-label="Légende">${legend.map(function (entry) {
        return `<li><span class="legend-dot legend-dot--${entry.kind}" aria-hidden="true"></span>${entry.label}</li>`;
      }).join("")}</ul>
    </section>`;
  }

  function renderDungeonContent(ctx, player, movableIds) {
    if (ctx.mobileView === "map") return renderPlan(ctx, player, movableIds);
    if (ctx.mobileView === "cat") return `${characterView.renderCatSheet(ctx, player)}<div class="panel-card">${characterView.renderTurnActions(ctx, player)}</div>`;
    if (ctx.mobileView === "team") return characterView.renderTeam(ctx);
    if (ctx.mobileView === "items") return `${characterView.renderBag(ctx, player)}<div class="panel-card">${characterView.renderTurnActions(ctx, player)}</div>`;
    if (ctx.mobileView === "journal") return characterView.renderJournal(ctx);
    return renderRoomScreen(ctx, player, movableIds);
  }

  views.dungeon = function (ctx) {
    const player = ctx.currentPlayer();
    const room = ctx.roomById(player.roomId);
    const movableIds = !ctx.state.challenge && !ctx.state.winner && ctx.state.hasRolled && ctx.state.movementRemaining > 0
      ? ctx.rules.accessibleRooms(player, ctx.state, ctx.rooms)
      : [];
    const showGuide = ctx.mobileView === "room" || ctx.mobileView === "map";
    const guide = showGuide
      ? `<section class="scene scene--dungeon scene--compact" aria-label="${escapeHtml(player.name)} parle">
          <div class="scene-decor" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
          ${common.renderSpeech(player.jobImage || player.image, "", dungeonDialogue(ctx, player, room), ctx.roomAnimation === "enter" ? "speech--enter" : "")}
        </section>`
      : "";
    const tabs = [
      { id: "room", label: "Salle", icon: "🚪" },
      { id: "map", label: "Plan", icon: "🗺️" },
      { id: "cat", label: "Chaton", icon: "🐱" },
      { id: "team", label: "Équipe", icon: "👥" },
      { id: "items", label: "Sac", icon: "🎒" },
      { id: "journal", label: "Journal", icon: "📖" }
    ];
    return `<div class="screen dungeon-view" data-mobile-view="${ctx.mobileView}">
        ${guide}
        ${renderDungeonContent(ctx, player, movableIds)}
      </div>
      ${common.renderBottomNav(tabs, ctx.mobileView, "Pages du donjon")}`;
  };
})(window);
