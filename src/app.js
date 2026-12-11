(function () {
  "use strict";

  const { characters, rooms, items, enemies, badges } = window.GameData;
  const rules = window.GameRules;
  const app = document.getElementById("app");
  const announcer = document.getElementById("announcer");
  const SAVE_KEY = "chatons-multiplicateurs-save-v1";
  const setup = { count: 1, characters: characters.slice(0, 4), view: "setup" };
  let state = null;
  let timerInterval = null;
  let mobileView = "map";
  let mobileMenuOpen = false;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function syncTimer() {
    if (timerInterval) window.clearInterval(timerInterval);
    timerInterval = null;
    if (!state || !state.challenge || !state.timedMode) return;
    const timed = state.challenge.kind === "combat" ? state.combat : state.challenge;
    if (!timed || !timed.deadline) return;
    timerInterval = window.setInterval(function () {
      if (!state || !state.challenge) return;
      const current = state.challenge.kind === "combat" ? state.combat : state.challenge;
      if (!current || !current.deadline) return;
      const remaining = current.deadline - Date.now();
      const fill = app.querySelector("[data-timer-fill]");
      const text = app.querySelector("[data-timer-text]");
      if (fill) {
        fill.style.width = Math.max(0, Math.min(100, remaining / current.duration * 100)) + "%";
        fill.classList.toggle("urgent", remaining <= 5000);
      }
      if (text) text.textContent = Math.max(0, Math.ceil(remaining / 1000)) + "s";
      if (remaining <= 0) {
        window.clearInterval(timerInterval);
        timerInterval = null;
        expireTimedChallenge();
      }
    }, 200);
  }

  function expireTimedChallenge() {
    if (!state || !state.challenge) return;
    if (state.challenge.kind === "combat") {
      logMessage("Temps écoulé : les dégâts de l'attaque sont divisés par deux.");
      resolveAttack(false);
    } else if (state.challenge.kind === "shop") {
      logMessage("Temps écoulé pendant le marchandage.");
      completePurchase(false);
    }
    render();
  }

  function announce(message) {
    announcer.textContent = "";
    window.setTimeout(function () { announcer.textContent = message; }, 20);
  }

  function persist() {
    if (!state) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Impossible de sauvegarder la partie.", error);
      announce("La sauvegarde locale a échoué.");
    }
  }

  function loadSavedGame() {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.players) || !parsed.players.length) return null;
      if (!parsed.players.every(function (player) {
        return typeof player.id === "string" && Number.isFinite(player.hp) && Number.isInteger(player.roomId);
      })) return null;
      return parsed;
    } catch (error) {
      console.warn("La sauvegarde existante est illisible.", error);
      return null;
    }
  }

  function newGame() {
    const form = document.getElementById("setup-form");
    const names = Array.from(form.querySelectorAll("[data-player-name]"));
    const selected = setup.characters.slice(0, setup.count);
    state = {
      version: 1,
      players: selected.map(function (character, index) {
        const label = names[index].value.trim().slice(0, 18);
        return rules.createPlayer(character, label || character.name);
      }),
      currentPlayer: 0,
      movementRemaining: 0,
      hasRolled: false,
      lastRoll: null,
      bossDefeated: false,
      winner: null,
      combat: null,
      challenge: null,
      log: ["L'aventure commence à l'entrée de l'Arbre à Chat."],
      turnNumber: 1,
      timedMode: document.getElementById("timed-mode").checked
    };
    mobileView = "map";
    mobileMenuOpen = false;
    setup.view = "game";
    persist();
    render();
    announce("La partie commence. " + state.players[0].name + ", lance le dé pour avancer.");
  }

  function currentPlayer() {
    return state.players[state.currentPlayer];
  }

  function logMessage(message) {
    state.log.push(message);
    state.log = state.log.slice(-30);
  }

  function gainXp(player, amount) {
    const previousLevel = player.level || 1;
    player.xp += amount;
    player.level = Math.floor(player.xp / 50) + 1;
    if (player.level > previousLevel) {
      const bonusHp = (player.level - previousLevel) * 10;
      player.maxHp += bonusHp;
      player.hp = Math.min(player.maxHp, player.hp + bonusHp);
      logMessage(player.name + " passe niveau " + player.level + " et gagne " + bonusHp + " PV maximum.");
    }
  }

  function roomById(id) {
    return rooms.find(function (room) { return room.id === id; });
  }

  function inventoryCount(player, itemId) {
    return player.inventory[itemId] || 0;
  }

  function equippedCount(player, itemId) {
    return inventoryCount(player, itemId);
  }

  function hasBadge(player, table) {
    return player.badges.indexOf(badges[table] && badges[table].name) !== -1;
  }

  function playerCritBonus(player) {
    return (equippedCount(player, "collar") > 0 ? 1 : 0) +
      player.badges.reduce(function (total, badgeName) {
        const badge = Object.keys(badges).map(Number).map(function (table) { return badges[table]; })
          .find(function (entry) { return entry.name === badgeName; });
        return total + (badge ? badge.crit || 0 : 0);
      }, 0);
  }

  function playerDiscount(player) {
    return player.badges.some(function (name) { return name === badges[10].name; }) ? 0.1 : 0;
  }

  function renderSetup() {
    const saved = loadSavedGame();
    const slots = Array.from({ length: setup.count }, function (_, index) {
      const selected = setup.characters[index] || characters[index];
      return `
        <div class="player-config">
          <div class="form-row">
            <div>
              <label class="field-label" for="player-name-${index}">Nom du joueur ${index + 1}</label>
              <input class="input" id="player-name-${index}" data-player-name maxlength="18" placeholder="${escapeHtml(selected.name)}">
            </div>
            <div>
              <label class="field-label" for="character-${index}">Chaton</label>
              <select class="select" id="character-${index}" data-character-slot="${index}">
                ${characters.map(function (character) {
                  const usedByOther = setup.characters.some(function (other, otherIndex) {
                    return otherIndex !== index && other && other.id === character.id;
                  });
                  return `<option value="${character.id}" ${selected.id === character.id ? "selected" : ""} ${usedByOther ? "disabled" : ""}>${escapeHtml(character.name)}</option>`;
                }).join("")}
              </select>
            </div>
          </div>
          <div class="selected-character">
            <img src="${selected.image}" alt="${escapeHtml(selected.name)}" loading="lazy">
            <span>Choisi pour l'aventure</span>
          </div>
        </div>`;
    }).join("");

    app.innerHTML = `
      <section class="setup-layout" aria-labelledby="welcome-title">
        <div class="hero-card">
          <div>
            <p class="eyebrow">Une aventure éducative</p>
            <h1 id="welcome-title">Les Chatons<br>Multiplicateurs</h1>
            <p>Les souris ont dérobé les pelotes du royaume ! Explore l'Arbre à Chat, réponds aux défis et affronte le Roi des Souris.</p>
          </div>
          <img class="hero-art" src="assets/visuel/concept/Final/card_player_empty.png" alt="Illustration de carte de chaton" fetchpriority="high">
        </div>
        <section class="panel setup-panel" aria-labelledby="setup-title">
          <div>
            <p class="eyebrow">Prépare ton équipe</p>
            <h2 id="setup-title">Nouvelle partie</h2>
          </div>
          <form id="setup-form">
            <label class="field-label" for="player-count">Nombre de joueurs</label>
            <select class="select" id="player-count" name="player-count">
              ${[1, 2, 3, 4].map(function (count) { return `<option value="${count}" ${count === setup.count ? "selected" : ""}>${count} joueur${count > 1 ? "s" : ""}</option>`; }).join("")}
            </select>
            <div class="player-config-list">${slots}</div>
            <label class="timer-option"><input id="timed-mode" type="checkbox"> <span>Défi chrono (facultatif) : 30 s en combat, 15 s au marchandage</span></label>
            <div class="button-row">
              <button class="btn btn-primary" type="submit">🐾 Commencer l'aventure</button>
            </div>
          </form>
          <p class="hint">Chaque chaton commence avec 100 ❤️ et 50 pièces.</p>
          ${saved ? `<div class="resume-row"><p>Une aventure sauvegardée est disponible.</p><button class="btn btn-green btn-small" type="button" data-action="resume">Reprendre</button></div>` : ""}
        </section>
      </section>`;
  }

  function roomStyle() {
    return "background-image:url('assets/visuel/game/donjon/Salle_ (1).png')";
  }

  function renderRoom(room, player, movableIds) {
    if (!room) return '<div class="room empty" aria-hidden="true"></div>';
    const occupiedBy = state.players.filter(function (candidate) { return candidate.roomId === room.id; });
    const isCurrent = player.roomId === room.id;
    const isLocked = room.kind === "victory" && !state.bossDefeated;
    const isAvailable = movableIds.indexOf(room.id) !== -1;
    const visited = player.visitedRooms.indexOf(room.id) !== -1;
    const doorSymbols = { north: "↑", east: "→", south: "↓", west: "←" };
    const status = isLocked ? "🔒" : (isCurrent ? "Ici" : (visited ? "✓" : ""));
    const title = `${room.name}. ${room.description} Portes : ${room.doors.map(function (door) { return ({ north: "haut", east: "droite", south: "bas", west: "gauche" })[door]; }).join(", ")}.`;
    return `
      <button class="room ${isCurrent ? "current" : ""} ${visited ? "visited" : ""} ${isLocked ? "locked" : ""} ${isAvailable ? "available" : ""}"
        type="button" style="grid-column:${room.x + 1};grid-row:${room.y + 1};${roomStyle()}"
        data-room-id="${room.id}" ${isAvailable ? "" : "disabled"} aria-label="${escapeHtml(title)}">
        ${status ? `<span class="room-status">${status}</span>` : ""}
        <span class="room-decoration decor-${room.kind}" aria-hidden="true"></span>
        <span class="room-icon" aria-hidden="true">${room.icon}</span>
        <span class="room-title">${escapeHtml(room.name)}</span>
        <span class="room-doors" aria-label="Portes">${room.doors.map(function (door) { return doorSymbols[door]; }).join(" ")}</span>
        <span class="room-pawns" aria-label="${occupiedBy.length} chaton${occupiedBy.length > 1 ? "s" : ""} dans la salle">
          ${occupiedBy.map(function (occupant) { return `<span title="${escapeHtml(occupant.name)}">🐱</span>`; }).join("")}
        </span>
      </button>`;
  }

  function renderBoard(player) {
    const movableIds = state.hasRolled && state.movementRemaining > 0
      ? rules.accessibleRooms(player, state, rooms)
      : [];
    const roomCells = [];
    for (let y = 0; y < 3; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        roomCells.push(renderRoom(rooms.find(function (room) { return room.x === x && room.y === y; }), player, movableIds));
      }
    }
    const mobileRooms = rooms.map(function (room) {
      const isCurrent = player.roomId === room.id;
      const isAvailable = movableIds.indexOf(room.id) !== -1;
      if (!isCurrent && !isAvailable) return "";
      const status = isCurrent ? "📍 Tu es ici" : "✅ Tu peux entrer";
      const label = `${room.name}. ${isCurrent ? "Tu es ici" : "Tu peux entrer dans cette salle"}.`;
      return `
        <button class="mobile-room ${isCurrent ? "current" : ""} ${isAvailable ? "available" : ""}"
          type="button" style="${roomStyle()}" data-room-id="${room.id}" ${isAvailable ? "" : "disabled"} aria-label="${escapeHtml(label)}">
          <span class="mobile-room-art" style="${roomStyle()}" aria-hidden="true">
            <span class="room-decoration decor-${room.kind}"></span>
            <span class="mobile-room-icon">${room.icon}</span>
          </span>
          <span class="mobile-room-copy"><strong>${escapeHtml(room.name)}</strong><small>${status}</small></span>
          <span class="mobile-room-action" aria-hidden="true">${isAvailable ? "➡️" : ""}</span>
        </button>`;
    }).join("");
    return `
      <section class="board-card" aria-labelledby="board-title">
        <div class="board-heading">
          <div><p class="eyebrow">Donjon dans l'arbre à chat</p><h2 id="board-title">Où aller ?</h2></div>
          <p class="desktop-map-hint">${state.bossDefeated ? "La sortie est ouverte !" : "Trouve le Roi des Souris"}</p>
        </div>
        <div class="board-grid" aria-label="Plateau du donjon">${roomCells.join("")}</div>
        <div class="mobile-route">
          <p class="mobile-route-hint">${state.winner ? "Bravo ! Le royaume est sauvé."
            : state.hasRolled && state.movementRemaining > 0
            ? `Choisis une salle pour avancer (${state.movementRemaining} pas restant${state.movementRemaining === 1 ? "" : "s"}).`
            : state.hasRolled ? "Tu as fini tes déplacements. Termine ton tour !"
              : state.bossDefeated ? "Le Roi des Souris est vaincu ! Trouve la sortie."
                : "Lance le dé pour découvrir où tu peux aller."}</p>
          <div class="mobile-room-list">${mobileRooms}</div>
        </div>
        <div class="map-legend" aria-label="Légende">
          <span class="legend-chip">📚 Défi</span><span class="legend-chip">⚔️ Combat</span>
          <span class="legend-chip">🛍️ Boutique</span><span class="legend-chip">📜 Quête</span>
          <span class="legend-chip">🧶 Récompense</span><span class="legend-chip">🏆 Sortie</span>
        </div>
      </section>`;
  }

  function renderPlayerRow(player, index) {
    return `
      <div class="player-row ${index === state.currentPlayer ? "active" : ""}">
        <img src="${player.image}" alt="" loading="lazy">
        <strong>${escapeHtml(player.name)}</strong>
        <span>Niv. ${player.level || 1} · ${player.hp}/${player.maxHp} PV · ${player.gold} 💰</span>
      </div>`;
  }

  function renderItemActions(player) {
    return items.filter(function (item) { return item.effect === "heal" && inventoryCount(player, item.id) > 0; })
      .map(function (item) {
        const canUse = player.hp < player.maxHp;
        return `<button class="btn btn-small" type="button" data-action="use-item" data-item="${item.id}" ${canUse ? "" : "disabled"}>${item.icon} ${escapeHtml(item.name)} ×${inventoryCount(player, item.id)}</button>`;
      }).join("");
  }

  function turnStatus(player) {
    return state.winner
      ? "La partie est terminée."
      : state.challenge
        ? "Résous le défi affiché pour continuer."
        : state.hasRolled
          ? state.movementRemaining > 0
            ? `Dé ${state.lastRoll} : choisis une porte ouverte. Pas restants : ${state.movementRemaining}.`
            : "Tes déplacements sont terminés. Termine ton tour."
          : player.turnsLost > 0
            ? "Ce tour est perdu après le combat. Termine-le pour passer au suivant."
            : "À toi de jouer : lance le dé pour avancer.";
  }

  function renderMobileDock(player) {
    return `
      <nav class="mobile-dock" aria-label="Actions du tour">
        <p class="mobile-dock-message">${escapeHtml(turnStatus(player))}</p>
        <div class="mobile-dock-actions">
          <button class="btn btn-primary" type="button" data-action="roll" ${state.hasRolled || state.challenge || state.winner ? "disabled" : ""}>🎲 Lancer le dé</button>
          <button class="btn btn-green" type="button" data-action="end-turn" ${!state.hasRolled || state.challenge || state.winner ? "disabled" : ""}>Finir mon tour</button>
        </div>
        <div class="mobile-dock-items">${renderItemActions(player)}</div>
      </nav>`;
  }

  function renderSidebar(player) {
    const room = roomById(player.roomId);
    const status = turnStatus(player);
    return `
      <aside class="sidebar">
        <section class="sidebar-card" data-mobile-section="cat">
          <div class="turn-bar"><strong>Tour ${state.turnNumber}</strong><span class="dice-display" aria-label="${state.lastRoll ? "Dernier lancer : " + state.lastRoll : "Dé"}">${state.lastRoll || "🎲"}</span></div>
          <div class="active-player">
            <img src="${player.image}" alt="Portrait de ${escapeHtml(player.name)}">
            <div><h3>${escapeHtml(player.name)}</h3><p>${escapeHtml(room.name)}</p></div>
          </div>
          <div class="stat-line"><span>❤️ Points de vie</span><span>${player.hp} / ${player.maxHp}</span></div>
          <div class="meter" role="progressbar" aria-label="Points de vie" aria-valuenow="${player.hp}" aria-valuemin="0" aria-valuemax="${player.maxHp}"><div class="meter-fill" style="width:${Math.max(0, player.hp / player.maxHp * 100)}%"></div></div>
          <div class="stat-line"><span>💰 Pièces d'or</span><span>${player.gold}</span></div>
          <div class="meter" role="progressbar" aria-label="Pièces d'or" aria-valuenow="${player.gold}" aria-valuemin="0" aria-valuemax="250"><div class="meter-fill gold-fill" style="width:${Math.min(100, player.gold / 250 * 100)}%"></div></div>
          <p class="turn-message" id="turn-message">${status}</p>
          <div class="turn-controls">
            <button class="btn btn-primary" type="button" data-action="roll" ${state.hasRolled || state.challenge || state.winner ? "disabled" : ""}>🎲 Lancer le dé</button>
            <button class="btn btn-green" type="button" data-action="end-turn" ${!state.hasRolled || state.challenge || state.winner ? "disabled" : ""}>Terminer le tour</button>
            ${renderItemActions(player)}
          </div>
        </section>
        <section class="sidebar-card" data-mobile-section="team"><h2>Équipe</h2><div class="player-list">${state.players.map(renderPlayerRow).join("")}</div></section>
        <section class="sidebar-card" data-mobile-section="items">
          <h2>Badges & objets</h2>
          <div class="badge-list">${player.badges.length ? player.badges.map(function (name) { return `<span class="badge-chip">🏅 ${escapeHtml(name)}</span>`; }).join("") : '<span class="hint">Aucun badge pour le moment.</span>'}</div>
          <div class="inventory-list">${Object.keys(player.inventory).filter(function (itemId) { return player.inventory[itemId] > 0; }).map(function (itemId) {
            const item = items.find(function (candidate) { return candidate.id === itemId; });
            return item ? `<span class="inventory-chip">${item.icon} ${escapeHtml(item.name)} ×${player.inventory[itemId]}</span>` : `<span class="inventory-chip">👑 Couronne légendaire</span>`;
          }).join("")}</div>
        </section>
        <section class="sidebar-card log-card" data-mobile-section="journal"><h2>Journal d'aventure</h2><ul class="log-list">${state.log.slice(-12).reverse().map(function (line) { return `<li>${escapeHtml(line)}</li>`; }).join("")}</ul></section>
      </aside>`;
  }

  function renderGame() {
    const player = currentPlayer();
    const mobileTabs = [
      { id: "map", label: "Carte", icon: "🗺️" },
      { id: "cat", label: "Chaton", icon: "🐱" },
      { id: "team", label: "Équipe", icon: "👥" },
      { id: "items", label: "Sac", icon: "🎒" },
      { id: "journal", label: "Journal", icon: "📜" }
    ];
    app.innerHTML = `
      <div class="game-header">
        <div><p class="eyebrow">La grande aventure commence</p><h1><span class="desktop-game-title">Donjon dans l'Arbre à Chat</span><span class="mobile-game-title">L'Arbre à Chat</span></h1></div>
        <div class="game-actions">
          <button class="btn btn-small mobile-menu-toggle" type="button" data-action="mobile-menu" aria-controls="game-action-menu" aria-expanded="${mobileMenuOpen}">☰ Menu</button>
          <div class="game-action-menu ${mobileMenuOpen ? "is-open" : ""}" id="game-action-menu" aria-label="Menu de la partie">
            <button class="btn btn-small" type="button" data-action="save" aria-label="Exporter la sauvegarde">💾 <span class="export-label">Exporter</span></button>
            <button class="btn btn-small btn-red" type="button" data-action="new-game">Nouvelle partie</button>
          </div>
        </div>
      </div>
      <div class="game-layout" data-mobile-view="${mobileView}">${renderBoard(player)}${renderSidebar(player)}</div>
      <div class="mobile-bottom-menu">
        ${renderMobileDock(player)}
        <nav class="mobile-nav" aria-label="Pages de la partie">
          ${mobileTabs.map(function (tab) {
            const active = mobileView === tab.id;
            return `<button class="mobile-nav-button ${active ? "active" : ""}" type="button" data-action="mobile-view" data-view="${tab.id}" aria-current="${active ? "page" : "false"}">
              <span aria-hidden="true">${tab.icon}</span><small>${tab.label}</small>
            </button>`;
          }).join("")}
        </nav>
      </div>
      ${state.challenge ? renderChallenge() : ""}
      ${state.winner ? renderWinner() : ""}`;
  }

  function modalFrame(title, description, body, wide, closeable) {
    return `
      <div class="modal-backdrop" role="presentation">
        <section class="modal-card ${wide ? "wide" : ""}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-top">
            <div><p class="eyebrow">À toi de jouer, ${escapeHtml(currentPlayer().name)}</p><h2 id="modal-title">${title}</h2><p>${description}</p></div>
            ${closeable === false ? "" : '<button class="close-button" type="button" data-action="close-modal" aria-label="Fermer le défi">×</button>'}
          </div>
          ${body}
        </section>
      </div>`;
  }

  function renderAnswerForm(question, actionLabel) {
    return `
      <div class="math-card"><p class="math-equation">${question.left} × ${question.right} = ?</p><p class="question-label">Écris le résultat de la multiplication</p></div>
      <form class="answer-form" data-answer-form>
        <label class="sr-only" for="math-answer">Ta réponse</label>
        <input class="input" id="math-answer" name="answer" type="number" inputmode="numeric" step="1" autocomplete="off" required autofocus>
        <button class="btn btn-primary" type="submit">${actionLabel}</button>
      </form>`;
  }

  function renderCountdown(challenge) {
    if (!challenge.deadline || !challenge.duration) return "";
    const remaining = Math.max(0, challenge.deadline - Date.now());
    const percent = Math.max(0, Math.min(100, remaining / challenge.duration * 100));
    const seconds = Math.ceil(remaining / 1000);
    return `<div class="countdown" aria-label="${seconds} secondes restantes">
      <div class="meter"><div class="meter-fill ${seconds <= 5 ? "urgent" : ""}" data-timer-fill style="width:${percent}%"></div></div>
      <strong data-timer-text>${seconds}s</strong>
    </div>`;
  }

  function renderChallenge() {
    const challenge = state.challenge;
    if (challenge.kind === "quiz") {
      return modalFrame("Défi multiplication", "Réussis pour gagner 10 pièces. Si tu te trompes, tu retournes à la salle précédente.", renderAnswerForm(challenge.question, "Vérifier"), false);
    }
    if (challenge.kind === "quest-pick") {
      const buttons = Array.from({ length: 9 }, function (_, index) {
        const table = index + 2;
        const completed = currentPlayer().unlockedTables.indexOf(table) !== -1;
        return `<button type="button" data-table="${table}" ${completed ? "disabled" : ""}>${completed ? "✓ " : ""}Table de ${table}</button>`;
      }).join("");
      return modalFrame("Le test des tables", "Choisis une table. Il faut réussir au moins 4 calculs sur 5 pour gagner son badge et sa récompense.", `<div class="table-select-grid">${buttons}</div>`, true);
    }
    if (challenge.kind === "quest-test") {
      const question = challenge.questions[challenge.index];
      const body = `<p class="turn-message">Question ${challenge.index + 1} sur 5 · Réussites : ${challenge.correctCount}</p>${renderAnswerForm(question, "Répondre")}`;
      return modalFrame("Épreuve de la table de " + challenge.table, "Atteins 4 bonnes réponses sur 5 pour décrocher un badge.", body, false);
    }
    if (challenge.kind === "shop") {
      if (!challenge.itemId) {
        const player = currentPlayer();
        return modalFrame("La Boutique à Poissons", "Réussis le marchandage pour payer le prix affiché. En cas d'erreur, un supplément de 1d6 × le prix est ajouté.", `
          <div class="shop-grid">${items.map(function (item) {
            const price = Math.floor(item.price * (1 - playerDiscount(player)));
            return `<button class="shop-item" type="button" data-shop-item="${item.id}" ${player.gold < price ? "disabled" : ""}>
              <span class="shop-icon">${item.icon}</span><strong>${escapeHtml(item.name)} · ${price} 💰</strong><span>${escapeHtml(item.description)}</span>
            </button>`;
          }).join("")}</div><p class="hint">Tu as ${player.gold} pièces. Les objets de soin s'utilisent depuis ta fiche de chaton.</p>`, true);
      }
      const item = items.find(function (entry) { return entry.id === challenge.itemId; });
      return modalFrame("Marchandage : " + escapeHtml(item.name), `Prix fixe : ${challenge.price} pièces. Ta réponse détermine le prix final.`, renderCountdown(challenge) + renderAnswerForm(challenge.question, "Négocier"), false);
    }
    if (challenge.kind === "combat") {
      const fight = state.combat;
      if (!fight) return "";
      const player = currentPlayer();
      const enemy = fight.enemy;
      const damage = fight.attack.total * fight.critical;
      const rerollButton = hasBadge(player, 4) && !player.rerollUsed
        ? `<button class="btn btn-small btn-blue" type="button" data-action="reroll-attack">🎲 Relancer un dé d'attaque</button>` : "";
      const healButtons = renderItemActions(player);
      return modalFrame("Combat : " + escapeHtml(enemy.name), `Tour de combat ${fight.round}. Calcule les dégâts de ton attaque.`, `
        <div class="fight-stats">
          <div class="fight-stat"><strong>${enemy.icon} ${escapeHtml(enemy.name)}</strong><span>${enemy.hp} / ${enemy.maxHp} PV</span><div class="meter"><div class="meter-fill" style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></div></div></div>
          <div class="fight-stat"><strong>🐱 ${escapeHtml(player.name)}</strong><span>${player.hp} / ${player.maxHp} PV</span><div class="meter"><div class="meter-fill" style="width:${Math.max(0, player.hp / player.maxHp * 100)}%"></div></div></div>
        </div>
        ${renderCountdown(fight)}
        <p class="turn-message">Dés d'attaque : ${fight.attack.dice.join(" + ")} = ${fight.attack.total} · Critique : ${fight.critical} · À calculer : ${fight.attack.total} × ${fight.critical}</p>
        <div class="button-row" style="margin-top:10px">${rerollButton}${healButtons}</div>
        ${renderAnswerForm({ left: fight.attack.total, right: fight.critical }, "Infliger les dégâts")}`, false, false);
    }
    return "";
  }

  function renderWinner() {
    const winner = state.players.find(function (player) { return player.id === state.winner; });
    return `
      <div class="modal-backdrop">
        <section class="modal-card winner-card" role="dialog" aria-modal="true" aria-labelledby="winner-title">
          <div class="winner-icon" aria-hidden="true">🏆</div>
          <p class="eyebrow">Le royaume est sauvé</p>
          <h2 id="winner-title">${escapeHtml(winner.name)} a retrouvé la sortie !</h2>
          <p>Le Roi des Souris est vaincu et les pelotes sont de retour. Bravo à toute l'équipe !</p>
          <button class="btn btn-primary" type="button" data-action="new-game">Rejouer</button>
        </section>
      </div>`;
  }

  function render() {
    if (setup.view === "setup" || !state) renderSetup();
    else renderGame();
    persist();
    syncTimer();
    const focusTarget = app.querySelector('[autofocus]');
    if (focusTarget) window.setTimeout(function () { focusTarget.focus(); }, 0);
  }

  function rollMovement() {
    if (!state || state.hasRolled || state.challenge || state.winner) return;
    const player = currentPlayer();
    if (player.turnsLost > 0) {
      player.turnsLost -= 1;
      state.hasRolled = true;
      state.movementRemaining = 0;
      state.lastRoll = "—";
      logMessage(player.name + " perd son tour après sa défaite.");
      render();
      return;
    }
    const roll = rules.rollDie(6);
    state.lastRoll = roll;
    state.movementRemaining = roll;
    state.hasRolled = true;
    logMessage(player.name + " lance le dé : " + roll + ".");
    render();
    announce("Tu as obtenu " + roll + ". Choisis une salle accessible.");
  }

  function enterRoom(roomId) {
    const player = currentPlayer();
    const room = roomById(roomId);
    const possible = rules.accessibleRooms(player, state, rooms);
    if (!room || possible.indexOf(roomId) === -1 || state.movementRemaining < 1 || state.challenge) return;
    player.previousRoomId = player.roomId;
    player.roomId = room.id;
    state.movementRemaining -= 1;
    logMessage(player.name + " entre dans « " + room.name + " ».");
    const firstVisit = player.visitedRooms.indexOf(room.id) === -1;
    if (firstVisit) player.visitedRooms.push(room.id);

    if (room.kind === "victory") {
      state.winner = player.id;
      logMessage(player.name + " atteint la Salle de la Victoire !");
    } else if (room.kind === "quiz" && firstVisit) {
      state.challenge = { kind: "quiz", roomId: room.id, question: rules.createQuestion(rollTable()) };
    } else if (room.kind === "mouse" && player.defeatedRooms.indexOf(room.id) === -1) {
      startCombat("mouse", room.id);
    } else if (room.kind === "yarn" && firstVisit) {
      player.gold += 10;
      player.hp = Math.min(player.maxHp, player.hp + 10);
      logMessage(player.name + " trouve une pelote chanceuse : +10 pièces et +10 PV.");
    } else if (room.kind === "shop") {
      state.challenge = { kind: "shop", itemId: null };
    } else if (room.kind === "quest" && player.unlockedTables.length < 9) {
      state.challenge = { kind: "quest-pick" };
    } else if (room.kind === "boss" && !state.bossDefeated) {
      startCombat("boss", room.id);
    } else if (room.kind === "start") {
      logMessage("Les portes de l'Arbre à Chat sont ouvertes : trouve le Roi des Souris.");
    }
    render();
    announce("Tu entres dans " + room.name + ".");
  }

  function rollTable() {
    return rules.rollDie(9) + 1;
  }

  function startCombat(enemyKey, roomId) {
    const enemy = Object.assign({}, enemies[enemyKey], { maxHp: enemies[enemyKey].hp });
    state.combat = {
      roomId: roomId,
      originRoomId: currentPlayer().previousRoomId,
      enemy: enemy,
      round: 1,
      rerollUsed: false,
      attack: null,
      critical: null,
      duration: 30000,
      deadline: state.timedMode ? Date.now() + 30000 : null
    };
    state.challenge = { kind: "combat" };
    prepareAttack();
    logMessage(enemy.name + " attaque " + currentPlayer().name + " !");
  }

  function prepareAttack() {
    const player = currentPlayer();
    const bonusDice = equippedCount(player, "claw");
    const attack = rules.rollAttack(undefined, bonusDice);
    const rawCrit = Math.min(6, attack.critical + playerCritBonus(player));
    state.combat.attack = attack;
    state.combat.critical = rawCrit;
    if (state.timedMode) state.combat.deadline = Date.now() + state.combat.duration;
  }

  function finishTurn() {
    if (!state || state.winner) return;
    state.currentPlayer = (state.currentPlayer + 1) % state.players.length;
    state.turnNumber += 1;
    state.movementRemaining = 0;
    state.hasRolled = false;
    state.lastRoll = null;
    logMessage("C'est au tour de " + currentPlayer().name + ".");
    render();
    announce("Au tour de " + currentPlayer().name + ".");
  }

  function closeChallenge() {
    if (!state.challenge || state.challenge.kind === "combat") return;
    state.challenge = null;
    render();
  }

  function submitAnswer(value) {
    if (!state.challenge || !Number.isFinite(value)) return;
    const challenge = state.challenge;
    const player = currentPlayer();
    if (challenge.kind === "quiz") {
      const correct = value === challenge.question.answer;
      state.challenge = null;
      if (correct) {
        player.gold += 10;
        gainXp(player, 10);
        logMessage("Bonne réponse ! " + player.name + " gagne 10 pièces.");
      } else {
        player.visitedRooms = player.visitedRooms.filter(function (id) { return id !== challenge.roomId; });
        player.roomId = player.previousRoomId;
        state.movementRemaining = 0;
        logMessage("Mauvaise réponse : " + player.name + " retourne à la salle précédente.");
      }
    } else if (challenge.kind === "combat") {
      resolveAttack(value === state.combat.attack.total * state.combat.critical);
    } else if (challenge.kind === "shop") {
      completePurchase(value === challenge.question.answer);
    } else if (challenge.kind === "quest-test") {
      if (value === challenge.questions[challenge.index].answer) challenge.correctCount += 1;
      challenge.index += 1;
      if (challenge.index < challenge.questions.length) {
        logMessage("Épreuve de la table de " + challenge.table + " : question " + challenge.index + " sur 5.");
      } else {
        finishQuestTest(challenge);
      }
    }
    render();
  }

  function finishQuestTest(challenge) {
    const player = currentPlayer();
    const success = challenge.correctCount >= 4;
    state.challenge = null;
    if (!success) {
      logMessage("Épreuve terminée : " + challenge.correctCount + "/5. Réessaie lors d'une prochaine visite.");
      announce("Épreuve terminée : " + challenge.correctCount + " bonnes réponses sur 5.");
      return;
    }
    player.unlockedTables.push(challenge.table);
    gainXp(player, 20);
    const reward = challenge.table <= 3 ? 20 : challenge.table <= 6 ? 50 : challenge.table <= 8 ? 80 : 100;
    player.gold += reward;
    const badge = badges[challenge.table] || { name: "Table de " + challenge.table + " maîtrisée" };
    if (player.badges.indexOf(badge.name) === -1) {
      player.badges.push(badge.name);
      if (badge.maxHp) {
        player.maxHp += badge.maxHp;
        player.hp = Math.min(player.maxHp, player.hp + badge.maxHp);
      }
    }
    logMessage("Épreuve réussie : table de " + challenge.table + ", " + challenge.correctCount + "/5, +" + reward + " pièces" + (badge ? " et badge « " + badge.name + " »" : "") + ".");
    announce("Épreuve réussie ! Tu gagnes " + reward + " pièces.");
  }

  function selectQuestTable(table) {
    if (currentPlayer().unlockedTables.indexOf(table) !== -1) return;
    const questions = rules.createTableTest(table);
    state.challenge = { kind: "quest-test", table: table, questions: questions, index: 0, correctCount: 0 };
    render();
  }

  function chooseShopItem(itemId) {
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === itemId; });
    if (!item) return;
    const price = Math.floor(item.price * (1 - playerDiscount(player)));
    if (player.gold < price) return;
    state.challenge = {
      kind: "shop",
      itemId: item.id,
      price: price,
      question: rules.createQuestion(rollTable()),
      duration: 15000,
      deadline: state.timedMode ? Date.now() + 15000 : null
    };
    render();
  }

  function completePurchase(answerCorrect) {
    const challenge = state.challenge;
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === challenge.itemId; });
    if (!item) return;
    let total = challenge.price;
    if (!answerCorrect) total += challenge.price * rules.rollDie(6);
    state.challenge = null;
    if (player.gold < total) {
      logMessage((answerCorrect ? "Bonne réponse, mais" : "Mauvaise réponse et") + " les " + total + " pièces nécessaires sont hors de portée. Aucun objet acheté.");
      announce("Tu n'as pas assez de pièces pour cet achat.");
      return;
    }
    player.gold -= total;
    player.inventory[item.id] = inventoryCount(player, item.id) + 1;
    logMessage((answerCorrect ? "Bon marchandage" : "Supplément du marchand") + " : " + item.name + " acheté pour " + total + " pièces.");
    announce(item.name + " acheté pour " + total + " pièces.");
  }

  function resolveAttack(answerCorrect) {
    const player = currentPlayer();
    const fight = state.combat;
    const enemy = fight.enemy;
    const damage = fight.attack.total * fight.critical;
    const appliedDamage = answerCorrect ? damage : Math.ceil(damage / 2);
    enemy.hp = Math.max(0, enemy.hp - appliedDamage);
    logMessage((answerCorrect ? "Calcul exact" : "Calcul incorrect, dégâts divisés par deux") + " : " + appliedDamage + " PV infligés à " + enemy.name + ".");
    if (enemy.hp === 0) {
      player.gold += enemy.reward;
      gainXp(player, enemy.boss ? 50 : 10);
      if (enemy.rewardItem === "fish") player.inventory.fish = inventoryCount(player, "fish") + 1;
      if (enemy.boss) {
        player.inventory.crown = 1;
        state.bossDefeated = true;
      }
      player.defeatedRooms.push(fight.roomId);
      logMessage(enemy.name + " est vaincu ! " + player.name + " gagne " + enemy.reward + " pièces" + (enemy.rewardItem ? " et " + (enemy.boss ? "la couronne légendaire" : "un poisson grillé") : "") + ".");
      state.combat = null;
      state.challenge = null;
      announce(enemy.name + " est vaincu !");
      return;
    }
    const enemyCounters = !enemy.boss || !answerCorrect;
    if (enemyCounters) {
      let received = rules.rollEnemyAttack(enemy);
      received = Math.max(0, received - equippedCount(player, "shield") * 5);
      player.hp = Math.max(0, player.hp - received);
      logMessage(enemy.name + " riposte : " + received + " PV perdus.");
    }
    if (player.hp === 0) {
      player.hp = player.maxHp;
      player.roomId = fight.originRoomId;
      player.turnsLost = 1;
      player.defeatedRooms = player.defeatedRooms.filter(function (id) { return id !== fight.roomId; });
      state.combat = null;
      state.challenge = null;
      state.movementRemaining = 0;
      logMessage(player.name + " est vaincu, revient à la salle précédente et perd son prochain tour.");
      finishTurn();
      return;
    }
    fight.round += 1;
    prepareAttack();
  }

  function useItem(itemId) {
    const player = currentPlayer();
    const item = items.find(function (entry) { return entry.id === itemId; });
    if (!item || item.effect !== "heal" || inventoryCount(player, itemId) < 1 || player.hp >= player.maxHp) return;
    player.inventory[itemId] -= 1;
    const healed = Math.min(item.amount, player.maxHp - player.hp);
    player.hp += healed;
    logMessage(player.name + " utilise " + item.name + " et récupère " + healed + " PV.");
    render();
  }

  function rerollAttack() {
    if (!state.combat || currentPlayer().rerollUsed || !hasBadge(currentPlayer(), 4)) return;
    const attack = state.combat.attack;
    attack.dice[0] = rules.rollDie(6);
    attack.total = attack.dice.reduce(function (sum, die) { return sum + die; }, 0);
    currentPlayer().rerollUsed = true;
    logMessage(currentPlayer().name + " utilise le badge Esprit Vif pour relancer un dé.");
    render();
  }

  function exportSave() {
    if (!state) return;
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "chatons-multiplicateurs-save.json";
    link.click();
    URL.revokeObjectURL(url);
    announce("Sauvegarde téléchargée.");
  }

  function handleClick(event) {
    const actionButton = event.target.closest("[data-action]");
    if (actionButton) {
      const action = actionButton.dataset.action;
      if (action === "resume") {
        const saved = loadSavedGame();
        if (saved) {
          state = saved;
          mobileView = "map";
          mobileMenuOpen = false;
          setup.view = "game";
          render();
        }
      } else if (action === "mobile-menu") {
        mobileMenuOpen = !mobileMenuOpen;
        render();
      } else if (action === "mobile-view") {
        mobileView = actionButton.dataset.view;
        mobileMenuOpen = false;
        render();
        window.scrollTo(0, 0);
      } else if (action === "roll") rollMovement();
      else if (action === "end-turn") finishTurn();
      else if (action === "close-modal") closeChallenge();
      else if (action === "use-item") useItem(actionButton.dataset.item);
      else if (action === "reroll-attack") rerollAttack();
      else if (action === "save") {
        mobileMenuOpen = false;
        render();
        exportSave();
      }
      else if (action === "new-game") {
        if (window.confirm("Commencer une nouvelle partie ? La sauvegarde actuelle sera remplacée.")) {
          window.localStorage.removeItem(SAVE_KEY);
          state = null;
          mobileView = "map";
          mobileMenuOpen = false;
          setup.view = "setup";
          render();
        }
      }
      return;
    }
    const roomButton = event.target.closest("[data-room-id]");
    if (roomButton) {
      enterRoom(Number(roomButton.dataset.roomId));
      return;
    }
    const tableButton = event.target.closest("[data-table]");
    if (tableButton) {
      selectQuestTable(Number(tableButton.dataset.table));
      return;
    }
    const shopButton = event.target.closest("[data-shop-item]");
    if (shopButton) chooseShopItem(shopButton.dataset.shopItem);
  }

  function handleSubmit(event) {
    if (event.target.id === "setup-form") {
      event.preventDefault();
      newGame();
      return;
    }
    if (event.target.matches("[data-answer-form]")) {
      event.preventDefault();
      const formData = new FormData(event.target);
      submitAnswer(Number(formData.get("answer")));
    }
  }

  function handleChange(event) {
    if (event.target.id === "player-count") {
      setup.count = Number(event.target.value);
      renderSetup();
      return;
    }
    if (event.target.matches("[data-character-slot]")) {
      const slot = Number(event.target.dataset.characterSlot);
      const character = characters.find(function (entry) { return entry.id === event.target.value; });
      if (!character) return;
      setup.characters[slot] = character;
      const preview = app.querySelector("#player-name-" + slot);
      if (preview && !preview.value) preview.placeholder = character.name;
      const image = event.target.closest(".player-config").querySelector("img");
      image.src = character.image;
      image.alt = character.name;
    }
  }

  app.addEventListener("click", handleClick);
  app.addEventListener("submit", handleSubmit);
  app.addEventListener("change", handleChange);
  state = loadSavedGame();
  if (state) setup.view = "game";
  render();
})();
