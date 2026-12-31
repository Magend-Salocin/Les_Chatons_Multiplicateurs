(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const characterView = views.character;
  const DEFAULT_ROOM_IMAGE = "assets/visuel/game/donjon/Salle_ (1).webp";
  // Room backgrounds by dungeon. The doors must sit at the same place as in the default image.
  const ROOM_IMAGES = { "grand-thon": "assets/visuel/game/donjon/salle-epave.webp" };
  const SPRITE_KINDS = ["start", "quiz", "mouse", "yarn", "quest", "boss", "victory", "clearing", "bridge", "magpie"];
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
    { kind: "exit", label: "Sortie" }
  ];

  function roomTone(room) {
    if (room.kind === "quiz" || room.kind === "quest") return "quiz";
    if (room.enemy) return "fight";
    if (room.kind === "victory") return "exit";
    return "room";
  }

  // The decor sprites are drawn for the Arbre à Chat; other dungeons show the room emoji.
  function renderRoomObject(room, modifier) {
    return room.dungeon === "arbre" && SPRITE_KINDS.indexOf(room.kind) !== -1
      ? `<span class="room-sprite decor-${room.kind} ${modifier}" aria-hidden="true"></span>`
      : `<span class="room-emoji ${modifier}" aria-hidden="true">${room.icon}</span>`;
  }

  function roomImage(room) {
    return ROOM_IMAGES[room.dungeon] || DEFAULT_ROOM_IMAGE;
  }

  function enemyName(ctx, room) {
    return ctx.enemies[room.enemy] ? ctx.enemies[room.enemy].name : "";
  }

  function roomActivity(ctx, room, player) {
    if (room.kind === "start") return { icon: "🚪", title: "L'entrée du donjon", text: "Choisis une porte pour commencer ton exploration." };
    if (room.kind === "quiz") return { icon: "✖️", title: "Défi de multiplication", text: room.description };
    if (room.kind === "mouse") return player.defeatedRooms.indexOf(room.id) !== -1
      ? { icon: "✅", title: "Salle sécurisée", text: "La souris a été vaincue. Tu peux continuer ton exploration." }
      : { icon: "🐭", title: "Une souris garde la salle", text: "Prépare-toi : le combat démarre dès que tu entres." };
    if (room.kind === "yarn") return { icon: player.visitedRooms.indexOf(room.id) !== -1 ? "✅" : "🧶", title: "La pelote porte-bonheur", text: player.visitedRooms.indexOf(room.id) !== -1 ? "Tu as trouvé la pelote et récupéré son cadeau." : room.description };
    if (room.kind === "treasure") return { icon: player.visitedRooms.indexOf(room.id) !== -1 ? "✅" : room.icon, title: room.name, text: player.visitedRooms.indexOf(room.id) !== -1 ? "Tu as trouvé " + room.treasure.name + " et récupéré son cadeau." : room.description };
    if (room.kind === "quest") return { icon: room.icon, title: room.name, text: ctx.rules.nextTable(player.unlockedTables) === null ? "Tu as maîtrisé toutes les tables !" : "Choisis une table et réponds à cinq calculs pour gagner un badge." };
    if (room.kind === "boss") return ctx.state.bossDefeated
      ? { icon: "✅", title: enemyName(ctx, room) + " est vaincu", text: "Le chemin vers la sortie est ouvert." }
      : { icon: room.icon, title: enemyName(ctx, room) + " t'attend", text: "Soigne-toi et prépare tes objets avant d'entrer dans son antre." };
    if (room.kind === "victory") return { icon: "🏆", title: "La sortie du donjon", text: ctx.state.bossDefeated ? room.description + " Entre pour terminer l'aventure !" : "La sortie reste fermée tant que le boss n'est pas vaincu." };
    if (room.kind === "fight") return player.defeatedRooms.indexOf(room.id) !== -1
      ? { icon: "✅", title: "Salle sécurisée", text: enemyName(ctx, room) + " a été vaincu. Tu peux continuer ton exploration." }
      : { icon: room.icon, title: enemyName(ctx, room) + " garde la salle", text: "Prépare-toi : le combat démarre dès que tu entres." };
    if (room.kind === "magpie") return player.defeatedRooms.indexOf(room.id) !== -1
      ? { icon: "✅", title: "Le jardin est tranquille", text: "La Pie chapardeuse est partie. Tu as sécurisé les croquettes." }
      : { icon: "🐦", title: "Une pie chapardeuse !", text: "Entre dans le jardin pour protéger les croquettes." };
    return { icon: room.icon, title: room.name, text: room.description };
  }

  function chooseDialogue(options, seed) {
    const index = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) % options.length : 0;
    return options[index];
  }

  const POKE_LINES = [
    "Hé, ça chatouille !",
    "Miaou ! On continue l'exploration ?",
    "Je suis {prêt|prête} pour la suite, et toi ?",
    "Tu crois qu'il reste des souris par ici ?"
  ];

  // A story quest that keeps a room of this dungeon closed and is ready to claim: the kitten must go home.
  function readyBlockingQuest(ctx, player) {
    const blockers = ctx.rooms.map(function (room) { return room.afterQuest; }).filter(Boolean);
    const active = player.activeQuests.find(function (entry) { return entry.readyToClaim && blockers.indexOf(entry.id) !== -1; });
    return active ? ctx.quests.find(function (quest) { return quest.id === active.id; }) : null;
  }

  function dungeonDialogue(ctx, player, room) {
    const state = ctx.state;
    const roomSeed = room.id + state.log.length + ctx.catChatter;
    if (!state.challenge && !state.winner && player.hp <= player.maxHp * 0.35) {
      return chooseDialogue([
        "Je suis un peu fatigué… une potion me ferait du bien.",
        "Aïe, j'ai besoin de souffler. Regarde dans le sac s'il reste un soin.",
        "Prudence : encore un combat et je risque le K.-O. !"
      ], roomSeed);
    }
    if (ctx.catPoked) return chooseDialogue(POKE_LINES, roomSeed);
    if (state.challenge && state.challenge.kind === "combat" && state.combat) {
      return chooseDialogue([
        "Attention, " + state.combat.enemy.name + " ! Calcule les dégâts pour riposter.",
        "Vite, " + state.combat.enemy.name + " approche ! À toi de calculer.",
        "Concentre-toi : une bonne multiplication peut nous sauver !"
      ], state.combat.roomId + state.combat.round);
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
      ], state.challenge.index);
    }
    if (state.winner) return "Nous avons sauvé le royaume ! Quelle aventure !";
    const blockingQuest = !state.challenge && readyBlockingQuest(ctx, player);
    if (blockingQuest) {
      return chooseDialogue([
        "On a réussi « " + blockingQuest.name + " » ! Retournons voir " + ctx.tavern.keeper + " au village pour ouvrir la suite.",
        "Mission accomplie ! " + ctx.tavern.keeper + " nous attend à la taverne : la suite du donjon s'ouvrira après."
      ], roomSeed);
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
    if (room.kind === "treasure") return chooseDialogue(player.visitedRooms.indexOf(room.id) !== -1
      ? ["Notre trouvaille nous portera chance pour la suite !", "C'est dans la poche ! Continuons l'exploration."]
      : ["Regarde, quelque chose brille ici !", "Un trésor ! Quelle chance !"], roomSeed);
    if (room.kind === "fight") return chooseDialogue(player.defeatedRooms.indexOf(room.id) !== -1
      ? ["La salle est sûre, nous pouvons continuer.", "Plus personne ici. En avant !"]
      : ["Attention, " + enemyName(ctx, room) + " nous barre le chemin !", "Restons sur nos gardes, quelque chose bouge…"], roomSeed);
    if (room.kind === "yarn") return chooseDialogue(player.visitedRooms.indexOf(room.id) !== -1
      ? ["La pelote porte-bonheur est à nous ! Continuons l'exploration.", "Notre trouvaille nous portera chance pour la suite !"]
      : ["Regarde, une pelote porte-bonheur !", "J'ai trouvé une pelote ! Quelle chance !"], roomSeed);
    if (room.kind === "quest") return chooseDialogue([
      "Le trésor est peut-être caché derrière cette épreuve.",
      "Réussissons le défi pour gagner un badge.",
      "Une table maîtrisée nous rapproche du trésor."
    ], roomSeed);
    if (room.kind === "boss") return state.bossDefeated
      ? chooseDialogue([enemyName(ctx, room) + " est vaincu ! La sortie est ouverte.", "Nous avons réussi ! Retrouvons la sortie."], roomSeed)
      : chooseDialogue([enemyName(ctx, room) + " est là ! Restons courageux.", "C'est le grand méchant ! Une bonne multiplication et il tremblera.", "À nous deux, " + enemyName(ctx, room) + " !"], roomSeed);
    if (room.kind === "victory") return chooseDialogue([
      "Nous avons retrouvé la sortie ! Quelle aventure !",
      "La Pelote Étoilée est à nous !",
      "Bravo, nous avons réussi !"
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

  // Where each door sits in the room image, as a percentage of its width and height.
  const DOOR_POSITIONS = { north: [50, 11], east: [91, 50], south: [50, 91], west: [9, 50] };
  const CAT_SPOT = [30, 68];
  // The kitten faces the way it walks: from the north door it comes towards us.
  const WALK_VIEWS = { north: "face", east: "gauche", south: "dos", west: "droite" };

  function entryDoor(ctx, player, room) {
    const previous = ctx.roomById(player.previousRoomId);
    if (!previous || previous.id === room.id) return null;
    if (previous.x < room.x) return "west";
    if (previous.x > room.x) return "east";
    if (previous.y < room.y) return "north";
    return "south";
  }

  function catMood(ctx, player, room) {
    if (player.hp <= player.maxHp * 0.35) return "tired";
    const cleared = player.defeatedRooms.indexOf(room.id) !== -1 ||
      Boolean(room.treasure) || room.kind === "victory" || (room.kind === "boss" && ctx.state.bossDefeated);
    return cleared && ctx.roomAnimation === "arrived" ? "happy" : "";
  }

  // The kitten walks in from the door it used, then idles; touching it makes it talk.
  function renderRoomCat(ctx, player, room) {
    const door = ctx.roomAnimation === "enter" ? entryDoor(ctx, player, room) : null;
    const from = door ? DOOR_POSITIONS[door] : CAT_SPOT;
    const mood = catMood(ctx, player, room);
    const classes = ["room-cat", door ? "room-cat--walk-in" : "", mood ? "room-cat--" + mood : "", ctx.catTalk ? "room-cat--poked" : ""].filter(Boolean).join(" ");
    return `<button class="${classes}" type="button" data-action="talk-cat" style="--from-x:${from[0] - CAT_SPOT[0]}cqw;--from-y:${from[1] - CAT_SPOT[1]}cqw" aria-label="Parler à ${escapeHtml(player.name)}">
      <img src="${escapeHtml(common.heroPortrait(player, door ? { view: WALK_VIEWS[door], animation: "walk", shadow: false } : { shadow: false }))}" alt="">
    </button>`;
  }

  function lockedHelper(ctx, room) {
    const reason = ctx.rules.roomLockReason(room, ctx.state);
    if (reason === "exit") return "La sortie est verrouillée.";
    if (reason === "quest") {
      const quest = ctx.quests.find(function (entry) { return entry.id === room.afterQuest; });
      return "Termine d'abord la quête « " + (quest ? quest.name : room.afterQuest) + " » : " + ctx.tavern.keeper + " t'attend à la taverne.";
    }
    return "";
  }

  // The plan shows the room the kitten is in, the rooms already visited, the entrance, and what a skill revealed.
  function roomKnown(ctx, player, room) {
    return player.roomId === room.id || player.visitedRooms.indexOf(room.id) !== -1 ||
      (ctx.state.revealedRooms || []).indexOf(room.id) !== -1 || room.kind === "start";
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
      const locked = !ctx.rules.canEnter(target, ctx.state);
      const helper = available ? "Tu peux y aller." : locked ? lockedHelper(ctx, target) : "Termine le défi en cours avant de sortir.";
      return `<button class="room-exit room-exit--${direction} ${available ? "available" : ""} ${locked ? "locked" : ""}" type="button" data-room-id="${target.id}" ${available ? "" : "disabled"} aria-label="Porte vers ${roomKnown(ctx, ctx.currentPlayer(), target) ? escapeHtml(target.name) : "une salle inconnue"}. ${helper}">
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

  // The way back is in the menu: when a quest waits at the tavern, the room shows it as a big button.
  function renderReturnCall(ctx, player) {
    if (ctx.state.challenge || ctx.state.winner || ctx.state.arrivingRoomId != null || !readyBlockingQuest(ctx, player)) return "";
    return `<button class="btn btn-green btn-large room-return" type="button" data-action="return-village">🏡 Rentrer voir ${escapeHtml(ctx.tavern.keeper)}</button>`;
  }

  function renderRoomScreen(ctx, player, movableIds) {
    const room = ctx.roomById(player.roomId);
    if (!room) return "";
    const activity = roomActivity(ctx, room, player);
    return `<section class="room-panel" aria-labelledby="room-title">
      <p class="panel-kicker">${escapeHtml(room.zone || ctx.dungeon.kicker)}</p>
      <div class="room-stage">
        <h2 class="ribbon ribbon--room" id="room-title">${escapeHtml(room.name)}</h2>
        <div class="room-frame-wrap">
          <div class="room-frame room-frame--${room.dungeon} ${ctx.roomAnimation === "enter" ? "room-frame--enter" : ""}" style="background-image:url('${roomImage(room)}')" role="img" aria-label="Salle : ${escapeHtml(room.name)}">
            ${renderWallPatches(room)}
            ${renderRoomObject(room, "room-frame-object")}
          </div>
          ${renderRoomCat(ctx, player, room)}
          <div class="room-exits" aria-label="Portes de la salle">${roomExits(ctx, room, movableIds)}</div>
        </div>
      </div>
      <article class="room-speech" aria-live="polite">
        <strong class="room-speech__name">${escapeHtml(player.name)}</strong>
        <p class="room-speech__line">${escapeHtml(dungeonDialogue(ctx, player, room))}</p>
        <div class="room-speech__activity">
          <span class="activity-icon" aria-hidden="true">${activity.icon}</span>
          <div><strong>${escapeHtml(activity.title)}</strong><p>${escapeHtml(activity.text)}</p></div>
        </div>
      </article>
      ${renderReturnCall(ctx, player)}
      ${common.renderAllyBanner(ctx)}
      ${common.renderAbilityButtons(ctx, ["exploration"])}
      ${characterView.renderExploreHint(ctx)}
    </section>`;
  }

  function renderMapTile(ctx, room, player, movableIds) {
    if (!room) return '<span class="map-tile map-tile--empty" aria-hidden="true"></span>';
    const isCurrent = player.roomId === room.id;
    const isLocked = !ctx.rules.canEnter(room, ctx.state);
    const isAvailable = movableIds.indexOf(room.id) !== -1;
    const visited = player.visitedRooms.indexOf(room.id) !== -1;
    const revealed = (ctx.state.revealedRooms || []).indexOf(room.id) !== -1;
    const known = roomKnown(ctx, player, room);
    const directions = room.doors.map(function (door) { return doorDirections[door] && doorDirections[door].label; }).filter(Boolean);
    if (!known) {
      const unknownState = isAvailable ? " Accessible." : isLocked ? " Verrouillée. " + lockedHelper(ctx, room) : "";
      return `<button class="map-tile map-tile--unknown ${isAvailable ? "available" : ""} ${isLocked ? "locked" : ""}" type="button" style="grid-column:${room.x + 1};grid-row:${room.y + 1};background-image:url('${roomImage(room)}')"
        data-room-id="${room.id}" ${isAvailable ? "" : "disabled"} aria-label="Salle inconnue.${unknownState} Portes : ${directions.join(", ")}.">
        ${room.doors.map(function (direction) { return `<span class="map-link map-link--${direction}" aria-hidden="true"></span>`; }).join("")}
        <span class="room-emoji map-tile-object" aria-hidden="true">❓</span>
        ${isLocked ? '<span class="map-lock" aria-hidden="true">🔒</span>' : ""}
      </button>`;
    }
    const state = isCurrent ? "Tu es ici. " : isAvailable ? "Accessible. " : isLocked ? "Verrouillée. " + lockedHelper(ctx, room) + " " : visited ? "Déjà visitée. " : revealed ? "Repérée par une compétence. " : "";
    const label = `${room.name}. ${state}${room.description} Portes : ${directions.join(", ")}.`;
    return `<button class="map-tile map-tile--${roomTone(room)} ${isCurrent ? "current" : ""} ${isAvailable ? "available" : ""} ${isLocked ? "locked" : ""} ${visited ? "visited" : ""} ${revealed && !visited ? "revealed" : ""}"
      type="button" style="grid-column:${room.x + 1};grid-row:${room.y + 1};background-image:url('${roomImage(room)}')"
      data-room-id="${room.id}" ${isAvailable ? "" : "disabled"} aria-label="${escapeHtml(label)}">
      ${room.doors.map(function (direction) { return `<span class="map-link map-link--${direction}" aria-hidden="true"></span>`; }).join("")}
      ${renderRoomObject(room, "map-tile-object")}
      <span class="map-dot" aria-hidden="true"></span>
      ${isCurrent ? '<span class="map-pawn" aria-hidden="true">🐱</span>' : ""}
      ${isLocked ? '<span class="map-lock" aria-hidden="true">🔒</span>' : ""}
      ${revealed && !visited && !isCurrent ? '<span class="map-reveal" aria-hidden="true">👁️</span>' : ""}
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
    const boss = ctx.rooms.find(function (room) { return room.kind === "boss"; });
    const hint = state.arrivingRoomId != null ? "{Ton chaton|Ta chatonne} entre dans la salle…"
      : state.challenge ? "Termine le défi affiché avant de reprendre l'exploration."
      : state.winner ? "Bravo ! Le donjon est terminé."
        : state.bossDefeated && boss ? enemyName(ctx, boss) + " est vaincu ! Trouve la sortie."
          : "Touche une salle verte voisine pour t'y rendre.";
    return `${common.renderRibbon("Plan : " + ctx.dungeon.name, { id: "plan-title" })}
    <section class="panel-card plan-panel" aria-labelledby="plan-title">
      <p class="plan-hint">${hint}</p>
      <div class="plan-grid" aria-label="Carte du donjon">${tiles.join("")}</div>
      <ul class="plan-legend" aria-label="Légende">${legend.map(function (entry) {
        return `<li><span class="legend-dot legend-dot--${entry.kind}" aria-hidden="true"></span>${entry.label}</li>`;
      }).join("")}</ul>
    </section>`;
  }

  function renderDungeonContent(ctx, player, movableIds) {
    if (ctx.mobileView === "map") return renderPlan(ctx, player, movableIds);
    if (ctx.mobileView === "cat" || ctx.mobileView === "items") return characterView.renderCat(ctx, player);
    if (ctx.mobileView === "journal") return characterView.renderJournal(ctx);
    return renderRoomScreen(ctx, player, movableIds);
  }

  views.dungeon = function (ctx) {
    const player = ctx.currentPlayer();
    const movableIds = !ctx.state.challenge && !ctx.state.winner && ctx.state.arrivingRoomId == null
      ? ctx.rules.accessibleRooms(player, ctx.state, ctx.rooms)
      : [];
    const view = ctx.mobileView;
    const locked = Boolean(ctx.state.challenge || ctx.state.winner || ctx.state.arrivingRoomId != null);
    // One tab for the room and the plan: it names the page it opens, so it is never shown as active.
    const placeTab = view === "room"
      ? { id: "map", label: "Plan", icon: "🗺️", active: false, ariaLabel: "Afficher le plan du donjon" }
      : { id: "room", label: "Salle", icon: "🚪", active: false, ariaLabel: "Revenir à la salle" };
    const tabs = [
      placeTab,
      { id: "cat", label: "Chaton", icon: "🐱", active: view === "cat" || view === "items" },
      { id: "journal", label: "Journal", icon: "📖" },
      { id: "quit", label: "Quitter", icon: "🏡", action: "return-village", disabled: locked, modifier: "nav-tab--quit", ariaLabel: "Quitter le donjon et rentrer au village" }
    ];
    return `<div class="screen dungeon-view" data-mobile-view="${ctx.mobileView}">
        ${renderDungeonContent(ctx, player, movableIds)}
      </div>
      ${common.renderBottomNav(tabs, ctx.mobileView, "Pages du donjon")}`;
  };
})(window);
