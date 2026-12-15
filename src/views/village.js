(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const characterView = views.character;

  function claimableLabel(count) {
    return count === 1 ? "1 récompense à réclamer" : count + " récompenses à réclamer";
  }

  function renderScene(kind, ribbon, speech, artSlot) {
    return `<section class="scene scene--${kind}" data-art-slot="${artSlot}">
      <div class="scene-decor" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      ${ribbon}
      ${speech}
    </section>`;
  }

  function renderPlaceCard(options) {
    return `<button class="place-card place-card--${options.kind}" type="button" data-action="${options.action}"${options.ariaLabel ? ` aria-label="${escapeHtml(options.ariaLabel)}"` : ""}>
      <span class="place-art place-art--${options.kind}" data-art-slot="village-${options.kind}" aria-hidden="true">
        <span>${options.icon}</span><i>${options.detail}</i>${options.badge ? `<span class="village-place-badge">${options.badge}</span>` : ""}
      </span>
      <span class="place-copy"><strong>${options.title}</strong><small>${options.text}</small></span>
      <span class="chevron-button" aria-hidden="true">›</span>
    </button>`;
  }

  function renderSquare(ctx, player, claimableCount) {
    const ribbon = common.renderRibbon("Village", { icon: "🏠", align: "start", id: "village-title" });
    const speech = common.renderSpeech(player.jobImage || player.image, "Bonjour !", "Où veux-tu aller ?");
    return `${renderScene("village", ribbon, speech, "village-square")}
      <nav class="place-list" aria-label="Lieux du village">
        ${renderPlaceCard({ kind: "market", action: "village-market", icon: "🏪", detail: "🐟", title: "Le marché", text: "Poissons, pelotes et équipement." })}
        ${renderPlaceCard({
          kind: "tavern",
          action: "village-tavern",
          icon: "🏡",
          detail: "🍺",
          title: "La taverne",
          text: "Histoires et quêtes.",
          badge: claimableCount,
          ariaLabel: claimableCount > 0 ? "Entrer à la taverne. " + claimableLabel(claimableCount) + "." : ""
        })}
        ${renderPlaceCard({ kind: "classroom", action: "village-classroom", icon: "🏫", detail: "✖️", title: "La salle de classe", text: "Apprends et révise les tables de 1 à 10." })}
      </nav>`;
  }

  function renderMarket(ctx, player) {
    const ribbon = common.renderRibbon("Le Marché", { icon: "🏪", back: { action: "village-home", label: "Retour au village" }, id: "village-title" });
    const speech = common.renderSpeech(player.jobImage || player.image, "Les étals sont ouverts !", "Quelle boutique veux-tu visiter ?");
    return `${renderScene("market", ribbon, speech, "village-market")}
      ${views.shop.renderVillageShopPicker(ctx)}`;
  }

  function renderShop(ctx, shop) {
    const ribbon = common.renderRibbon(shop.name, { icon: shop.icon, back: { action: "village-market", label: "Retour au marché" }, id: "village-title" });
    const speech = common.renderSpeech(shop.portrait, shop.merchant, shop.greeting, "speech--merchant");
    return `${renderScene("market", ribbon, speech, "village-shop-" + shop.id)}
      ${views.shop.renderVillageShop(ctx, shop)}`;
  }

  function renderTavern(ctx) {
    const ribbon = common.renderRibbon("La Taverne", { icon: "🍺", back: { action: "village-home", label: "Retour au village" }, id: "village-title" });
    const speech = common.renderSpeech(ctx.tavern.portrait, "Bienvenue à la taverne !", "Les voyageurs y racontent leurs aventures et affichent des quêtes.", "speech--merchant");
    const player = ctx.currentPlayer();
    const unheard = views.quests.unheardCount(ctx, player);
    const conversation = ctx.tavernTab === "talk" && ctx.conversations.find(function (entry) { return entry.id === ctx.conversationId; });
    const content = ctx.tavernTab !== "talk"
      ? views.quests.renderTavernBoard(ctx)
      : conversation ? views.quests.renderConversation(ctx, conversation) : views.quests.renderConversationList(ctx);
    const tab = function (id, label) {
      const active = (ctx.tavernTab === "talk") === (id === "talk");
      return `<button class="segmented-tab ${active ? "active" : ""}" type="button" data-action="tavern-tab" data-tab="${id}" aria-pressed="${active}">${label}</button>`;
    };
    return `${renderScene("tavern", ribbon, speech, "village-tavern")}
      <div class="segmented" role="group" aria-label="Activités de la taverne">
        ${tab("quests", "📜 Quêtes")}
        ${tab("talk", "👂 Écouter" + (unheard ? ` <i class="count-badge" aria-label="${unheard} nouvelle${unheard > 1 ? "s" : ""}">${unheard}</i>` : ""))}
      </div>
      ${content}`;
  }

  function renderClassroom(ctx) {
    const ribbon = common.renderRibbon("Salle de classe", { icon: "🏫", back: { action: "village-home", label: "Retour au village" }, id: "village-title" });
    const speech = common.renderSpeech(ctx.classroom.portrait, ctx.classroom.teacher, "Bienvenue ! La multiplication, c'est l'addition qui a pris un raccourci.", "speech--merchant");
    return `${renderScene("classroom", ribbon, speech, "village-classroom")}
      ${views.quests.renderClassroomWelcome(ctx)}`;
  }

  function renderVillageMap(ctx, claimableCount) {
    const location = ctx.state.villageLocation === "shop" ? "market" : ctx.state.villageLocation || "square";
    const locked = ctx.state.challenge || ctx.state.winner ? "disabled" : "";
    const places = [
      { id: "square", action: "village-home", icon: "⛲", label: "La place", x: 22, y: 76 },
      { id: "market", action: "village-market", icon: "🏪", label: "Le Marché", x: 28, y: 30 },
      { id: "tavern", action: "village-tavern", icon: "🏡", label: "La Taverne", x: 74, y: 22, badge: claimableCount },
      { id: "classroom", action: "village-classroom", icon: "🏫", label: "La Classe", x: 72, y: 56 },
      { id: "dungeon", action: "enter-dungeon", icon: ctx.canEnterDungeon ? "🌳" : "🌙", label: "L'Arbre à Chat", x: 58, y: 86 }
    ];
    return `<section class="village-map-view" aria-labelledby="map-title">
      ${common.renderRibbon("Carte", { id: "map-title" })}
      <div class="village-map">
        <svg class="village-map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M22 76 C30 60 18 44 28 30 C38 18 60 12 74 22 M28 30 C44 40 60 44 72 56 M22 76 C34 84 46 90 58 86 C66 82 70 70 72 56"/>
        </svg>
        <div class="village-map-river" aria-hidden="true"></div>
        ${places.map(function (place) {
          const here = place.id === location;
          return `<button class="map-node map-node--${place.id} ${here ? "is-here" : ""}" type="button" data-action="${place.action}" style="left:${place.x}%;top:${place.y}%" ${place.id === "dungeon" ? (ctx.canEnterDungeon ? locked : "disabled") : ""} aria-label="${escapeHtml(place.label)}${here ? ", tu es ici" : ""}${place.badge ? ", " + claimableLabel(place.badge) : ""}">
            <span class="map-node-icon" aria-hidden="true">${place.icon}${place.badge ? `<i class="nav-badge">${place.badge}</i>` : ""}</span>
            <span class="map-node-label" aria-hidden="true">${escapeHtml(place.label)}</span>
            ${here ? '<span class="map-node-here" aria-hidden="true">🐱</span>' : ""}
          </button>`;
        }).join("")}
      </div>
      <p class="map-caption">${ctx.canEnterDungeon
        ? "Touche un lieu pour t'y rendre. L'Arbre à Chat mène au donjon."
        : "Tu as terminé le donjon aujourd'hui. L'Arbre à Chat rouvre demain."}</p>
    </section>`;
  }

  function renderVillageContent(ctx, player, claimableCount) {
    if (ctx.questDetailId) {
      const quest = ctx.quests.find(function (entry) { return entry.id === ctx.questDetailId; });
      if (quest) return views.quests.renderQuestDetail(ctx, quest);
    }
    if (ctx.mobileView === "carte") return renderVillageMap(ctx, claimableCount);
    if (ctx.mobileView === "quests") return views.quests.renderQuestLog(ctx, player);
    if (ctx.mobileView === "cat") return characterView.renderCat(ctx, player);
    if (ctx.mobileView === "items") return characterView.renderBag(ctx, player);
    if (ctx.mobileView === "journal") return characterView.renderJournal(ctx);
    const location = ctx.state.villageLocation || "square";
    const shop = ctx.shops.find(function (entry) { return entry.id === ctx.state.villageShopId; });
    if (location === "shop" && shop) return renderShop(ctx, shop);
    if (location === "shop" || location === "market") return renderMarket(ctx, player);
    if (location === "tavern") return renderTavern(ctx);
    if (location === "classroom") return renderClassroom(ctx);
    return renderSquare(ctx, player, claimableCount);
  }

  views.village = function (ctx, player) {
    const claimableCount = ctx.rules.countClaimableQuests(player.activeQuests);
    const activeTab = ctx.questDetailId ? "quests" : ctx.mobileView;
    const tabs = [
      { id: "village", label: "Village", icon: "🏠" },
      { id: "carte", label: "Carte", icon: "🗺️" },
      {
        id: "quests",
        label: "Quêtes",
        icon: "📜",
        badge: claimableCount,
        ariaLabel: claimableCount > 0 ? "Quêtes : " + claimableLabel(claimableCount) : ""
      },
      { id: "cat", label: "Chaton", icon: "🐱" },
      { id: "items", label: "Sac", icon: "🎒" }
    ];
    return `<div class="screen village-view" data-mobile-view="${ctx.mobileView}">${renderVillageContent(ctx, player, claimableCount)}</div>
      ${common.renderBottomNav(tabs, activeTab, "Navigation du village")}`;
  };
})(window);
