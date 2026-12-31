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
    [/acheté|Aucun objet|marchandage|négociation/i, "🛍️"],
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
    return `<div class="panel-card notebook">${sections}</div>`;
  }

  // The pages opened from the kitten page. quests: at the village only, where they are accepted and claimed.
  const CAT_PAGES = {
    wardrobe: { title: "Ma garde-robe", icon: "👕", render: function (ctx, player) { return views.wardrobe.render(ctx, player); } },
    bag: { title: "Mon sac", icon: "🎒", render: function (ctx, player) { return `<div class="panel-card bag-card">${renderBagContent(ctx, player)}</div>`; } },
    quests: { title: "Mes quêtes", icon: "📜", render: function (ctx, player) { return views.quests.renderKittenQuests(ctx, player); } },
    cards: { title: "Mes cartes", icon: "🎴", render: function (ctx) { return views.cardsAlbum.renderDeck(ctx); } },
    games: { title: "Mes mini-jeux", icon: "🎲", render: function (ctx, player) { return views.gamesLog.render(ctx, player); } },
    notebook: { title: "Carnet du héros", icon: "📖", render: renderNotebook }
  };

  // What each page holds, said in a few words on its tile. badge: something to do there.
  function catTiles(ctx, player) {
    const itemCount = Object.keys(player.inventory).reduce(function (sum, id) { return sum + player.inventory[id]; }, 0);
    const claimable = ctx.rules.countClaimableQuests(player.activeQuests);
    const active = player.activeQuests.length;
    const cardsOpen = ctx.cardsRules.unlocked(player);
    const missingCards = ctx.cardsCollection.DECK_SIZE - ctx.cardsCollection.deckSize(player);
    const games = views.gamesLog.openCount(ctx, player);
    const pages = ctx.rules.notebookSections(player, ctx.notebook, ctx.conversations).reduce(function (sum, section) { return sum + section.entries.length; }, 0);
    const count = function (number, word) { return number + " " + word + (number > 1 ? "s" : ""); };
    return [
      { id: "wardrobe", text: player.look ? "Habille ton chaton" : "Nouveau style à essayer" },
      { id: "bag", text: count(itemCount, "objet") + ", " + count(player.badges.length, "badge") },
      ctx.state.area === "village" ? { id: "quests", text: claimable ? count(claimable, "récompense") + " à prendre !" : active ? active + " en cours" : "Aucune en cours", badge: claimable } : null,
      cardsOpen
        ? { id: "cards", text: missingCards ? "Il manque " + count(missingCards, "carte") : "Paquet prêt à jouer", badge: missingCards ? "!" : 0 }
        : { id: "cards", text: "Bats le Roi des Souris", locked: true },
      { id: "games", text: games ? count(games, "jeu").replace("jeus", "jeux") + " à explorer" : "À découvrir" },
      { id: "notebook", text: count(pages, "page") + (pages > 1 ? " écrites" : " écrite") }
    ].filter(Boolean);
  }

  function renderCatTile(tile) {
    const page = CAT_PAGES[tile.id];
    return `<button class="cat-tile cat-tile--${tile.id}" type="button" data-action="cat-page" data-page="${tile.id}" ${tile.locked ? "disabled" : ""}>
      <span class="cat-tile-icon" aria-hidden="true">${tile.locked ? "🔒" : page.icon}</span>
      <strong>${page.title}</strong><small>${escapeHtml(tile.text)}</small>
      ${tile.badge ? `<i class="count-badge" aria-hidden="true">${tile.badge}</i>` : ""}
    </button>`;
  }

  // The skill of the kitten's job (docs/systemes/metiers.md).
  function renderSkill(skill) {
    if (!skill) return "";
    return `<p class="cat-skill"><span aria-hidden="true">${skill.icon}</span><span><strong>${escapeHtml(skill.name)}</strong>${escapeHtml(skill.description)} <small>Une fois par donjon.</small></span></p>`;
  }

  function renderCatHome(ctx, player) {
    const room = ctx.state.area === "dungeon" ? ctx.roomById(player.roomId) : null;
    return `<section class="cat-view" aria-labelledby="cat-title">
      ${common.renderRibbon("{Mon Chaton|Ma Chatonne}", { id: "cat-title" })}
      <div class="cat-hero">
        <div class="sunburst" aria-hidden="true"></div>
        <img class="cat-hero-img" src="${escapeHtml(common.heroPortrait(player, { animation: "idle" }))}" alt="${escapeHtml(player.name)}, ${escapeHtml(player.jobName || "aventurier")}">
        <span class="level-badge"><small>Niveau</small>${player.level || 1}</span>
      </div>
      <div class="name-plate">
        <strong>${escapeHtml(player.name)}</strong>
        <small>${escapeHtml(player.jobName || "Aventurier")}</small>
        ${renderXpBar(player)}
      </div>
      <nav class="cat-tiles" aria-label="Les affaires {du chaton|de la chatonne}">${catTiles(ctx, player).map(renderCatTile).join("")}</nav>
      <div class="panel-card cat-sheet">
        <ul class="cat-sheet-stats">
          <li><span aria-hidden="true">❤️</span>${player.hp} / ${player.maxHp} PV</li>
          <li>${common.coin()}${player.gold} pièces</li>
          <li><span aria-hidden="true">📍</span>${escapeHtml(room ? room.name : "Village")}</li>
          <li><span aria-hidden="true">🏅</span>${player.badges.length} badge${player.badges.length > 1 ? "s" : ""}</li>
        </ul>
        <p class="cat-sheet-note">${escapeHtml(player.jobDescription || "{Un chaton prêt|Une chatonne prête} à explorer.")}</p>
        ${renderSkill(ctx.skill)}
      </div>
    </section>`;
  }

  // The kitten page: its portrait and one tile per page, or the page opened from a tile.
  function renderCat(ctx, player) {
    const page = CAT_PAGES[ctx.catPage];
    if (!page || (ctx.catPage === "quests" && ctx.state.area !== "village")) return renderCatHome(ctx, player);
    return `<section class="cat-view" aria-labelledby="cat-title">
      ${common.renderRibbon(page.title, { icon: page.icon, id: "cat-title", back: { action: "cat-home", label: "{Retour à mon chaton|Retour à ma chatonne}" } })}
      ${page.render(ctx, player)}
    </section>`;
  }

  const SLOT_LABELS = {
    weapon: { icon: "🗡️", name: "Arme", worn: "Arme portée", empty: "Choisis une arme dans ton sac pour frapper plus fort." },
    armor: { icon: "🛡️", name: "Protection", worn: "Protection portée", empty: "Choisis une protection dans ton sac pour recevoir moins de dégâts." },
    charm: { icon: "🍀", name: "Porte-bonheur", worn: "Porte-bonheur porté", empty: "Choisis un porte-bonheur dans ton sac pour avoir plus de chance." }
  };
  const BADGE_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const BAG_TABS = [
    { id: "equipment", label: "Équipement" },
    { id: "items", label: "Objets" },
    { id: "badges", label: "Badges" }
  ];

  // "Arme : ajoute 1d6…" becomes "Ajoute 1d6…": the card already names the slot.
  function effectText(item) {
    const text = item.slot ? item.description.replace(SLOT_LABELS[item.slot].name + " : ", "") : item.description;
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function itemEntry(item, count) {
    return { id: item.id, icon: item.icon, name: item.name, description: effectText(item), slot: item.slot, price: item.price, count: count, heal: item.effect === "heal" };
  }

  function ownedEntries(ctx, player) {
    return Object.keys(player.inventory).filter(function (itemId) { return player.inventory[itemId] > 0; }).map(function (itemId) {
      const item = ctx.items.find(function (candidate) { return candidate.id === itemId; });
      return item ? itemEntry(item, player.inventory[itemId])
        : { id: itemId, icon: "👑", name: "Couronne légendaire", description: "Le trésor du Roi des Souris.", count: player.inventory[itemId] };
    });
  }

  // One tile per slot, worn item or empty.
  function slotEntries(ctx, player, owned) {
    return ctx.rules.EQUIPMENT_SLOTS.map(function (slot) {
      const worn = owned.find(function (entry) { return entry.slot === slot && ctx.isEquipped(player, entry.id); });
      const label = SLOT_LABELS[slot];
      return worn
        ? Object.assign({}, worn, { worn: true, status: label.worn })
        : { id: "slot-" + slot, slot: slot, icon: label.icon, name: label.name, description: label.empty, empty: true, status: "Emplacement vide" };
    });
  }

  // Equipment left in the bag, slot by slot, the best first.
  function spareEntries(ctx, player, owned) {
    const slots = ctx.rules.EQUIPMENT_SLOTS;
    return owned.filter(function (entry) { return entry.slot && !ctx.isEquipped(player, entry.id); })
      .sort(function (a, b) { return slots.indexOf(a.slot) - slots.indexOf(b.slot) || b.price - a.price; })
      .map(function (entry) { return Object.assign(entry, { status: SLOT_LABELS[entry.slot].name + " dans le sac" }); });
  }

  function badgeEffect(badge) {
    if (badge.maxHp) return "+" + badge.maxHp + " PV au maximum.";
    if (badge.crit) return "+" + badge.crit + " au dé de critique.";
    if (badge.reroll) return "Tu peux relancer les dés une fois pendant un combat.";
    if (badge.discount) return Math.round(badge.discount * 100) + " % de remise chez les marchands.";
    return "";
  }

  // Every badge of the game: tables first, then the story ones, whose names stay secret until they are won.
  function badgeEntries(ctx, player) {
    const tables = BADGE_TABLES.map(function (table) {
      return { id: ctx.rules.tableBadgeId(table), icon: "×" + table, table: true, goal: "Réussis l'épreuve de la table de " + table + " pour le gagner." };
    });
    const stories = ctx.quests.filter(function (quest) { return quest.badge; }).map(function (quest) {
      return { id: quest.badge, icon: quest.icon, goal: "Continue l'aventure pour découvrir ce badge.", won: "Gagné avec la quête « " + quest.name + " »." };
    });
    return tables.concat(stories).map(function (entry) {
      const owned = player.badges.indexOf(entry.id) !== -1;
      const name = ctx.rules.badgeName(entry.id, ctx.badges);
      const effect = badgeEffect(ctx.badges[entry.id] || {});
      return {
        id: entry.id,
        icon: owned || entry.table ? entry.icon : "?",
        name: owned || entry.table ? name : "Badge mystère",
        description: owned ? effect || entry.won || "Bravo, tu connais cette table !" : (effect ? effect + " " : "") + entry.goal,
        status: owned ? "Gagné" : "À gagner",
        badge: true,
        locked: !owned
      };
    });
  }

  // The same tile for a worn item, an item of the bag and a badge.
  function renderTile(entry, selected) {
    const active = selected && entry.id === selected.id;
    const classes = [active ? "active" : "", entry.badge ? "is-badge" : "", entry.worn || entry.badge && !entry.locked ? "is-owned" : "", entry.empty || entry.locked ? "is-missing" : ""];
    const mark = entry.heal || entry.count > 1 ? "×" + entry.count : entry.worn || entry.badge && !entry.locked ? "✓" : entry.locked ? "🔒" : "";
    return `<button class="bag-slot ${classes.filter(Boolean).join(" ")}" type="button" data-action="select-item" data-item="${entry.id}" aria-pressed="${Boolean(active)}" aria-label="${escapeHtml(entry.name)}, ${entry.status}">
      <span aria-hidden="true">${entry.icon}</span>${mark ? `<b aria-hidden="true">${mark}</b>` : ""}
    </button>`;
  }

  function renderTiles(entries, selected) {
    return `<div class="bag-grid">${entries.map(function (entry) { return renderTile(entry, selected); }).join("")}</div>`;
  }

  function renderDetailAction(player, entry) {
    if (entry.heal) {
      return `<button class="btn btn-green btn-small" type="button" data-action="use-item" data-item="${entry.id}" ${player.hp < player.maxHp ? "" : "disabled"}>Utiliser</button>`;
    }
    if (!entry.slot || entry.empty) return "";
    return `<button class="btn ${entry.worn ? "btn-cream" : "btn-green"} btn-small" type="button" data-action="toggle-equip" data-item="${entry.id}">${entry.worn ? "Retirer" : "Équiper"}</button>`;
  }

  // What the selected tile is, and what can be done with it.
  function renderDetail(player, entry, note) {
    return `<article class="item-detail ${entry.locked || entry.empty ? "is-missing" : ""}" aria-live="polite">
      <span class="item-detail-icon ${entry.badge ? "is-badge" : ""}" aria-hidden="true">${entry.icon}</span>
      <div><small class="item-status">${entry.status}</small><strong>${escapeHtml(entry.name)}</strong></div>
      ${renderDetailAction(player, entry)}
      <p>${escapeHtml(entry.description)}${note ? " " + escapeHtml(note) : ""}</p>
    </article>`;
  }

  function selectedEntry(ctx, entries) {
    return entries.find(function (entry) { return entry.id === ctx.selectedItemId; }) || entries[0];
  }

  function renderEquipmentBonuses(ctx, player) {
    const bonuses = ctx.rules.equipmentBonuses(player, ctx.items);
    const chips = [
      bonuses.attackDice ? "🎲 +" + bonuses.attackDice + " dé d'attaque" : "",
      bonuses.damageBonus ? "⚔️ +" + bonuses.damageBonus + " dégâts" : "",
      bonuses.defense ? "🛡️ −" + bonuses.defense + " dégâts reçus" : "",
      bonuses.crit ? "🎯 +" + bonuses.crit + " critique" : "",
      bonuses.goldBonus ? "🪙 +" + Math.round(bonuses.goldBonus * 100) + " % d'or" : ""
    ].filter(Boolean);
    return chips.length ? `<div class="chip-row bag-bonuses" aria-label="Bonus de l'équipement porté">${chips.map(function (chip) { return `<span class="badge-chip">${chip}</span>`; }).join("")}</div>` : "";
  }

  function renderEquipmentTab(ctx, player) {
    const owned = ownedEntries(ctx, player);
    const slots = slotEntries(ctx, player, owned);
    const spare = spareEntries(ctx, player, owned);
    // The card opens on a real item when there is one: worn first, then in the bag.
    const worn = slots.filter(function (entry) { return entry.worn; });
    const selected = selectedEntry(ctx, worn.concat(spare, slots));
    const replaced = !selected.worn && !selected.empty && slots.find(function (entry) { return entry.slot === selected.slot && entry.worn; });
    return `<h3 class="bag-heading">Sur {mon chaton|ma chatonne}</h3>
      <div class="worn-equipment">${slots.map(function (entry) {
        return `<div>${renderTile(entry, selected)}<small aria-hidden="true">${SLOT_LABELS[entry.slot].name}</small></div>`;
      }).join("")}</div>
      ${renderEquipmentBonuses(ctx, player)}
      <h3 class="bag-heading">Dans le sac</h3>
      ${spare.length ? renderTiles(spare, selected) : '<p class="hint">Aucun autre équipement. Les marchands en vendent !</p>'}
      ${renderDetail(player, selected, replaced ? "Remplace : " + replaced.name + "." : "")}`;
  }

  function renderItemsTab(ctx, player) {
    const entries = ownedEntries(ctx, player).filter(function (entry) { return !entry.slot; })
      .map(function (entry) { return Object.assign(entry, { status: entry.count + " dans le sac" }); });
    if (!entries.length) return '<p class="empty-state">Aucun objet pour le moment. Les marchands vendent de quoi reprendre des forces !</p>';
    const selected = selectedEntry(ctx, entries);
    return renderTiles(entries, selected) + renderDetail(player, selected, selected.heal && player.hp >= player.maxHp ? "Tu as déjà tous tes PV." : "");
  }

  function renderBadgesTab(ctx, player) {
    const entries = badgeEntries(ctx, player);
    const selected = selectedEntry(ctx, entries);
    const won = entries.filter(function (entry) { return !entry.locked; }).length;
    return `<h3 class="bag-heading">Badges gagnés <small>${won} / ${entries.length}</small></h3>
      ${renderTiles(entries, selected)}
      ${renderDetail(player, selected)}`;
  }

  // Equipment, items and badges share the same principle: touch a tile, read its card, act from the card.
  function renderBagContent(ctx, player) {
    const active = BAG_TABS.some(function (tab) { return tab.id === ctx.bagTab; }) ? ctx.bagTab : "equipment";
    const content = { equipment: renderEquipmentTab, items: renderItemsTab, badges: renderBadgesTab }[active](ctx, player);
    return common.renderTabs("bag-tab", "Contenu du sac", BAG_TABS, active) + `<div class="bag-content">${content}</div>`;
  }

  function logIcon(line) {
    const match = logIcons.find(function (entry) { return entry[0].test(line); });
    return match ? match[1] : "🐾";
  }

  function renderJournal(ctx) {
    return `<section class="journal-view" aria-labelledby="journal-title">
      ${common.renderRibbon("Journal d'aventure", { id: "journal-title" })}
      <div class="journal-book">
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
    renderJournal: renderJournal,
    logIcon: logIcon
  };
})(window);
