(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const XP_PER_LEVEL = 50;
  const logIcons = [
    [/K\.-O\./, "💫"],
    [/est vaincu !/, "🏆"],
    [/Mauvaise réponse|Calcul incorrect|Temps écoulé/, "❌"],
    [/Bonne réponse|réussie|Révision/, "✅"],
    [/riposte|attaque|Calcul exact/, "⚔️"],
    [/[Qq]uête/, "📜"],
    [/acheté|Aucun objet|marchandage/, "🛍️"],
    [/pelote/, "🧶"],
    [/utilise/, "💚"],
    [/niveau/, "⭐"],
    [/entre dans|explor|village|portes/, "🚪"]
  ];

  function levelProgress(player) {
    const xp = player.xp || 0;
    return { level: player.level || 1, current: xp % XP_PER_LEVEL, max: XP_PER_LEVEL };
  }

  function renderXpBar(player) {
    const progress = levelProgress(player);
    return `<div class="xp-bar" role="progressbar" aria-label="Expérience" aria-valuenow="${progress.current}" aria-valuemin="0" aria-valuemax="${progress.max}">
      <span style="width:${progress.current / progress.max * 100}%"></span><b>${progress.current} / ${progress.max} XP</b>
    </div>`;
  }

  function renderItemActions(ctx, player) {
    return ctx.items.filter(function (item) { return item.effect === "heal" && ctx.inventoryCount(player, item.id) > 0; })
      .map(function (item) {
        const canUse = player.hp < player.maxHp;
        return `<button class="btn btn-cream btn-small" type="button" data-action="use-item" data-item="${item.id}" ${canUse ? "" : "disabled"}>${item.icon} ${escapeHtml(item.name)} ×${ctx.inventoryCount(player, item.id)}</button>`;
      }).join("");
  }

  function renderExploreHint(ctx) {
    const state = ctx.state;
    const hint = state.winner
      ? "Le donjon est terminé."
      : state.challenge
        ? "Résous le défi affiché pour continuer."
        : "Touche une flèche verte pour changer de salle.";
    return `<p class="turn-hint">${hint}</p>`;
  }

  function renderNotebook(ctx, player) {
    const sections = ctx.rules.notebookSections(player, ctx.notebook, ctx.conversations).map(function (section) {
      const entries = section.entries.length
        ? `<ul class="notebook-entries">${section.entries.map(function (entry) {
          return `<li><strong>${escapeHtml(entry.title)}</strong><p>${escapeHtml(entry.text)}</p>${entry.tip ? `<p class="notebook-tip"><span aria-hidden="true">💡</span> Conseil de Miaouline : ${escapeHtml(entry.tip)}</p>` : ""}</li>`;
        }).join("")}</ul>`
        : '<p class="hint">Rien pour le moment : continue l\'aventure !</p>';
      return `<details class="notebook-section">
        <summary><span aria-hidden="true">${section.icon}</span> ${escapeHtml(section.title)} <small>${section.entries.length} / ${section.total}</small></summary>
        ${entries}
      </details>`;
    }).join("");
    return `<div class="panel-card notebook" aria-labelledby="notebook-title">
      <h2 class="section-title" id="notebook-title">Carnet du héros</h2>
      ${sections}
    </div>`;
  }

  // options.withBag: the bag follows the sheet (dungeon), and its "Utiliser" buttons replace the heal chips.
  function renderCat(ctx, player, options) {
    const withBag = Boolean(options && options.withBag);
    const room = ctx.state.area === "dungeon" ? ctx.roomById(player.roomId) : null;
    const healButtons = withBag ? "" : renderItemActions(ctx, player);
    return `<section class="cat-view" aria-labelledby="cat-title">
      ${common.renderRibbon("{Mon Chaton|Ma Chatonne}", { id: "cat-title" })}
      <div class="cat-hero">
        <div class="sunburst" aria-hidden="true"></div>
        <img class="cat-hero-img" src="${escapeHtml(player.jobImage || player.image)}" alt="${escapeHtml(player.name)}, ${escapeHtml(player.jobName || "aventurier")}">
        <span class="level-badge"><small>Niveau</small>${player.level || 1}</span>
      </div>
      <div class="name-plate">
        <strong>${escapeHtml(player.name)}</strong>
        <small>${escapeHtml(player.jobName || "Aventurier")}</small>
        ${renderXpBar(player)}
      </div>
      <div class="panel-card cat-sheet">
        <ul class="cat-sheet-stats">
          <li><span aria-hidden="true">❤️</span>${player.hp} / ${player.maxHp} PV</li>
          <li>${common.coin()}${player.gold} pièces</li>
          <li><span aria-hidden="true">📍</span>${escapeHtml(room ? room.name : "Village")}</li>
          <li><span aria-hidden="true">🏅</span>${player.badges.length} badge${player.badges.length > 1 ? "s" : ""}</li>
        </ul>
        <p class="cat-sheet-note">${escapeHtml(player.jobDescription || "{Un chaton prêt|Une chatonne prête} à explorer.")} Son costume est décoratif : pas de pouvoir spécial pour le moment.</p>
        ${healButtons ? `<div class="chip-row" aria-label="Objets de soin">${healButtons}</div>` : ""}
      </div>
      ${withBag ? `<div class="panel-card"><h2 class="section-title" id="bag-title">Mon Sac</h2>${renderBagContent(ctx, player)}</div>` : ""}
      ${renderNotebook(ctx, player)}
    </section>`;
  }

  const SLOT_LABELS = { weapon: { icon: "🗡️", name: "Arme" }, armor: { icon: "🛡️", name: "Protection" }, charm: { icon: "🍀", name: "Porte-bonheur" } };

  // The three equipment slots and the item worn in each one.
  function renderWornEquipment(ctx, player) {
    const equipped = player.equipped || {};
    return `<ul class="worn-equipment" aria-label="Équipement porté">${ctx.rules.EQUIPMENT_SLOTS.map(function (slot) {
      const item = ctx.items.find(function (entry) { return entry.id === equipped[slot]; });
      const worn = item && ctx.isEquipped(player, item.id);
      return `<li class="${worn ? "is-worn" : ""}"><span aria-hidden="true">${worn ? item.icon : SLOT_LABELS[slot].icon}</span><small>${SLOT_LABELS[slot].name}</small><strong>${worn ? escapeHtml(item.name) : "Rien"}</strong></li>`;
    }).join("")}</ul>`;
  }

  function bagEntries(ctx, player) {
    return Object.keys(player.inventory).filter(function (itemId) { return player.inventory[itemId] > 0; }).map(function (itemId) {
      const item = ctx.items.find(function (candidate) { return candidate.id === itemId; });
      return item
        ? { id: itemId, icon: item.icon, name: item.name, description: item.description, count: player.inventory[itemId], heal: item.effect === "heal", equipment: ctx.isEquipment(item), slot: item.slot, equipped: ctx.isEquipped(player, itemId) }
        : { id: itemId, icon: "👑", name: "Couronne légendaire", description: "Le trésor du Roi des Souris.", count: player.inventory[itemId], heal: false, equipment: false, equipped: false };
    });
  }

  function renderBag(ctx, player) {
    return `<section class="bag-view" aria-labelledby="bag-title">
      ${common.renderRibbon("Mon Sac", { id: "bag-title" })}
      <div class="panel-card">${renderBagContent(ctx, player)}</div>
    </section>`;
  }

  function renderBagContent(ctx, player) {
    const entries = bagEntries(ctx, player);
    const selected = entries.find(function (entry) { return entry.id === ctx.selectedItemId; }) || entries[0];
    const detail = selected
      ? `<article class="item-detail" aria-live="polite">
          <span class="item-detail-icon" aria-hidden="true">${selected.icon}</span>
          <div><strong>${escapeHtml(selected.name)}</strong>${selected.equipment ? `<small class="item-slot">${SLOT_LABELS[selected.slot].name}</small>` : ""}<p>${escapeHtml(selected.description)}</p></div>
          ${selected.heal ? `<button class="btn btn-green btn-small" type="button" data-action="use-item" data-item="${selected.id}" ${player.hp < player.maxHp ? "" : "disabled"}>Utiliser</button>` : ""}
          ${selected.equipment ? `<button class="btn ${selected.equipped ? "btn-cream" : "btn-green"} btn-small" type="button" data-action="toggle-equip" data-item="${selected.id}" aria-pressed="${selected.equipped}">${selected.equipped ? "Retirer" : "Équiper"}</button>` : ""}
        </article>`
      : '<p class="empty-state">Ton sac est vide. Achète des objets au marché ou gagne-les dans le donjon.</p>';
    return `
        ${renderWornEquipment(ctx, player)}
        ${entries.length ? `<div class="bag-grid">${entries.map(function (entry) {
          const active = selected && entry.id === selected.id;
          const status = entry.equipment ? (entry.equipped ? "équipé" : "non équipé") : entry.count;
          return `<button class="bag-slot ${active ? "active" : ""} ${entry.equipped ? "is-equipped" : ""}" type="button" data-action="select-item" data-item="${entry.id}" aria-pressed="${active}" aria-label="${escapeHtml(entry.name)}, ${status}">
            <span aria-hidden="true">${entry.icon}</span>${entry.equipment
              ? (entry.equipped ? '<b class="bag-slot-equipped" aria-hidden="true">✓</b>' : "")
              : `<b aria-hidden="true">×${entry.count}</b>`}
          </button>`;
        }).join("")}</div>` : ""}
        ${detail}
        <h2 class="section-title">Badges</h2>
        <div class="chip-row">${player.badges.length
          ? player.badges.map(function (badgeId) { return `<span class="badge-chip">🏅 ${escapeHtml(ctx.rules.badgeName(badgeId, ctx.badges))}</span>`; }).join("")
          : '<span class="hint">Aucun badge pour le moment. Réussis une épreuve de table au Trésor Royal.</span>'}</div>`;
  }

  function logIcon(line) {
    const match = logIcons.find(function (entry) { return entry[0].test(line); });
    return match ? match[1] : "🐾";
  }

  function renderJournal(ctx) {
    return `<section class="journal-view" aria-labelledby="journal-title">
      ${common.renderRibbon("Journal", { id: "journal-title" })}
      <div class="journal-book">
        <h2 class="journal-heading">Journal d'aventure</h2>
        <ul class="journal-list">${ctx.state.log.slice(-15).reverse().map(function (line) {
          return `<li><span aria-hidden="true">${logIcon(line)}</span>${escapeHtml(line)}</li>`;
        }).join("")}</ul>
      </div>
    </section>`;
  }

  views.character = {
    renderItemActions: renderItemActions,
    renderExploreHint: renderExploreHint,
    renderCat: renderCat,
    renderNotebook: renderNotebook,
    renderBag: renderBag,
    renderJournal: renderJournal,
    logIcon: logIcon
  };
})(window);
