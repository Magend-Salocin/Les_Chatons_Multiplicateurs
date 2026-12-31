(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const common = views.common;
  const escapeHtml = common.escapeHtml;
  const characterView = views.character;

  function claimableLabel(count) {
    return count === 1 ? "1 récompense à réclamer" : count + " récompenses à réclamer";
  }

  // Illustrated backgrounds by art slot; a slot without an image keeps its CSS decor.
  const SCENE_IMAGE_DIR = "assets/visuel/game/village/";
  const SCENE_IMAGES = {
    "village-square": "village-square.webp",
    "village-market": "village-market.webp",
    "village-tavern": "village-tavern.webp",
    "village-classroom": "village-classroom.webp",
    "village-shop-fishmonger": "shop-fishmonger.webp",
    "village-shop-yarnshop": "shop-yarnshop.webp",
    "village-shop-clawsmith": "shop-clawsmith.webp",
    "village-shop-harbor": "shop-harbor.webp",
    "port-square": "port-square.webp",
    "port-market": "port-market.webp",
    "port-tavern": "port-tavern.webp"
  };

  // Place card icons, keyed "<village id>-<kind>" for a place drawn for one village, or by kind alone for a card
  // shown everywhere (travel). A card without an image keeps its emoji.
  const PLACE_IMAGES = {
    "chatons-market": "place-market.webp",
    "chatons-tavern": "place-tavern.webp",
    "chatons-classroom": "place-classroom.webp",
    "chatons-workshop": "place-workshop.webp",
    "port-quay": "place-quay.webp",
    travel: "place-travel.webp"
  };

  // The first village keeps the historical "village-" prefix; the others use their id.
  function sceneSlot(ctx, place) {
    return (ctx.village.id === "chatons" ? "village" : ctx.village.id) + "-" + place;
  }

  function renderScene(kind, ribbon, speech, artSlot, className) {
    const image = SCENE_IMAGES[artSlot];
    const illustrated = image ? ` scene--illustrated" style="--scene-image:url('${SCENE_IMAGE_DIR + image}')` : "";
    return `<section class="scene scene--${kind}${className ? " " + className : ""}${illustrated}" data-art-slot="${artSlot}">
      <div class="scene-decor" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      ${ribbon}
      ${speech}
    </section>`;
  }

  function renderPlaceCard(options) {
    const target = (options.villageId ? ` data-village-id="${options.villageId}"` : "") + (options.gameId ? ` data-game-id="${options.gameId}"` : "");
    // A locked destination keeps its padlock emoji so it reads as closed.
    const image = !options.disabled && (PLACE_IMAGES[options.villageArt + "-" + options.kind] || PLACE_IMAGES[options.kind]);
    const art = image ? `<img src="${SCENE_IMAGE_DIR + image}" alt="">` : `<span>${options.icon}</span><i>${options.detail}</i>`;
    return `<button class="place-card place-card--${options.kind}" type="button" data-action="${options.action}"${target}${options.disabled ? " disabled" : ""}${options.ariaLabel ? ` aria-label="${escapeHtml(options.ariaLabel)}"` : ""}>
      <span class="place-art place-art--${options.kind}" data-art-slot="village-${options.kind}" aria-hidden="true">
        ${art}${options.badge ? `<span class="village-place-badge">${options.badge}</span>` : ""}
      </span>
      <span class="place-copy"><strong>${options.title}</strong><small>${options.text}</small></span>
      ${options.disabled ? "" : '<span class="chevron-button" aria-hidden="true">›</span>'}
    </button>`;
  }

  // Other villages, reached by boat from the map (Carte tab): locked ones say what opens them.
  function travelDestinations(ctx, player) {
    return ctx.villages.filter(function (village) { return village.id !== ctx.village.id; }).map(function (village) {
      return { village: village, open: ctx.rules.villageUnlocked(village, player) };
    });
  }

  function renderTravelCard(destination) {
    const village = destination.village;
    return renderPlaceCard({
      kind: "travel",
      action: "travel",
      villageId: village.id,
      disabled: !destination.open,
      icon: destination.open ? village.travelIcon : "🔒",
      // Villages reached on foot give their own travelText; the others are reached by boat.
      detail: village.travelText ? "🧭" : "⛵",
      title: (destination.open ? "Partir pour " : "") + village.name,
      text: destination.open ? village.travelText || "Le bateau t'attend au quai." : village.unlock.hint
    });
  }

  // Mini-games with their own page (restaurant, patrol): their card opens the game at once.
  function villageGames(ctx, player) {
    return ctx.miniGames ? ctx.miniGames.gamesForVillage(ctx.village, player) : [];
  }

  function renderGameCard(ctx, game) {
    const place = ctx.miniGames.villagePlace(game, ctx.village);
    return renderPlaceCard({
      kind: game.kind, villageArt: ctx.village.id, action: "minigame-open", villageId: ctx.village.id, gameId: game.id,
      icon: game.icon, detail: "🐾", title: escapeHtml(place.name), text: escapeHtml(place.text)
    });
  }

  function renderSquare(ctx, player, claimableCount) {
    const village = ctx.village;
    const ribbon = common.renderRibbon(village.name, { icon: village.icon, align: "start", id: "village-title" });
    const speech = common.renderSpeech(common.heroPortrait(player), village.welcome, "Où veux-tu aller ?");
    return `${renderScene("village", ribbon, speech, sceneSlot(ctx, "square"))}
      <nav class="place-list" aria-label="Lieux du village">
        ${village.shopIds.length ? renderPlaceCard({ kind: "market", villageArt: village.id, action: "village-market", icon: "🧺", detail: "🐟", title: "Le marché", text: village.marketText }) : ""}
        ${renderPlaceCard({
          kind: "tavern",
          villageArt: village.id,
          action: "village-tavern",
          icon: village.tavern.icon || "🏡",
          detail: "🍺",
          title: escapeHtml(village.tavern.name),
          text: "Histoires et quêtes.",
          badge: claimableCount,
          ariaLabel: claimableCount > 0 ? village.tavern.name + ". " + claimableLabel(claimableCount) + "." : ""
        })}
        ${village.classroom ? renderPlaceCard({ kind: "classroom", villageArt: village.id, action: "village-classroom", icon: "🏫", detail: "✖️", title: "La salle de classe", text: "Apprends et révise les tables de 1 à 10." }) : ""}
        ${ctx.places.workshop ? renderPlaceCard({ kind: "workshop", villageArt: village.id, action: "village-workshop", icon: "🐭", detail: "🎨", title: escapeHtml(ctx.places.workshop.name), text: escapeHtml(ctx.places.workshop.cardText || "Mini-jeux des souris de Rouille-Poil.") }) : ""}
        ${ctx.places.quay ? renderPlaceCard({ kind: "quay", villageArt: village.id, action: "village-quay", icon: "⛵", detail: "🧶", title: escapeHtml(ctx.places.quay.name), text: escapeHtml(ctx.places.quay.cardText || "Charge les pelotes sur les bateaux avec Bigorneau.") }) : ""}
        ${ctx.places.post ? renderPlaceCard({ kind: "post", villageArt: village.id, action: "village-post", icon: "📦", detail: "🐟", title: escapeHtml(ctx.places.post.name), text: escapeHtml(ctx.places.post.cardText || "Livre les croquettes avec Pistache : attrape le colis au bon résultat.") }) : ""}
        ${ctx.places.silo ? renderPlaceCard({ kind: "silo", villageArt: village.id, action: "village-silo", icon: "🥣", detail: "🐟", title: escapeHtml(ctx.places.silo.name), text: escapeHtml(ctx.places.silo.cardText) }) : ""}
        ${ctx.places.salon ? renderPlaceCard({ kind: "salon", villageArt: village.id, action: "village-salon", icon: "🕵️", detail: "🕯️", title: escapeHtml(ctx.places.salon.name), text: escapeHtml(ctx.places.salon.cardText) }) : ""}
        ${ctx.places.house ? renderPlaceCard({ kind: "house", villageArt: village.id, action: "village-house", icon: "🏡", detail: "🧶", title: escapeHtml(ctx.places.house.name), text: escapeHtml(ctx.places.house.cardText) }) : ""}
        ${villageGames(ctx, player).map(function (game) { return renderGameCard(ctx, game); }).join("")}
      </nav>`;
  }

  function renderMarket(ctx, player) {
    const ribbon = common.renderRibbon("Le Marché", { icon: "🧺", back: { action: "village-home", label: "Retour au village" }, id: "village-title" });
    const speech = common.renderSpeech(common.heroPortrait(player), "Les étals sont ouverts !", "Quelle boutique veux-tu visiter ?");
    return `${renderScene("market", ribbon, speech, sceneSlot(ctx, "market"))}
      ${views.shop.renderVillageShopPicker(ctx)}`;
  }

  function renderShop(ctx, shop) {
    if (ctx.cards) {
      const gameRibbon = common.renderRibbon("Partie de cartes", { icon: "🗺️", back: { action: "cards-close", label: "Quitter la partie" }, id: "village-title" });
      return `<div class="mosaic-ribbon">${gameRibbon}</div>${views.cards.renderMatch(ctx)}`;
    }
    if (ctx.cardsMenu) {
      const cardsRibbon = common.renderRibbon("Cartes à vendre", { icon: "🎴", back: { action: "cards-menu-close", label: "Retour à la boutique" }, id: "village-title" });
      return `<div class="mosaic-ribbon">${cardsRibbon}</div>${views.cardsAlbum.renderSale(ctx)}`;
    }
    const ribbon = common.renderRibbon(shop.name, { icon: shop.icon, back: { action: "village-market", label: "Retour au marché" }, id: "village-title" });
    const speech = common.renderSpeech(shop.portrait, shop.merchant, views.shop.merchantLine(ctx, shop), "speech--merchant");
    return `${renderScene("market", ribbon, speech, "village-shop-" + shop.id, ctx.shopTab === "talk" ? "scene--talk" : "")}
      ${views.shop.renderVillageShop(ctx, shop)}`;
  }

  // The jukebox needs the music setting: when it is off, the tracks are disabled and a button turns it back on.
  function renderJukebox(ctx) {
    const rows = ctx.jukebox.map(function (track) {
      const playing = ctx.musicEnabled && ctx.jukeboxTrackId === track.id;
      return `<button class="mosaic-level jukebox-track ${playing ? "is-playing" : ""}" type="button" data-action="jukebox-play" data-track-id="${track.id}" aria-pressed="${playing}" ${ctx.musicEnabled ? "" : "disabled"}>
        <span class="mosaic-level-icon" aria-hidden="true">${track.icon}</span>
        <span class="mosaic-level-copy"><strong>${escapeHtml(track.title)}</strong><small>${escapeHtml(track.text)}</small></span>
        <span class="jukebox-state" aria-hidden="true">${playing ? "⏹" : "▶"}</span>
      </button>`;
    }).join("");
    const musicOff = ctx.musicEnabled ? "" : `<p>La musique est coupée.</p>
      <button class="btn btn-cream" type="button" data-action="toggle-music">🎵 Activer la musique</button>`;
    return `<section class="panel-card mosaic-card jukebox" aria-labelledby="jukebox-title">
      <h2 class="panel-tab" id="jukebox-title"><span aria-hidden="true">🎶</span> Le jukebox</h2>
      <p>Choisis un morceau : il joue tant que tu restes à la taverne.</p>
      ${musicOff}
      <div class="mosaic-level-list">${rows}</div>
    </section>`;
  }

  function renderTavernContent(ctx, activeTab) {
    if (activeTab === "jukebox") return renderJukebox(ctx);
    if (activeTab !== "talk") return views.quests.renderTavernBoard(ctx);
    return views.quests.renderConversationList(ctx);
  }

  function renderTavern(ctx) {
    // A conversation takes the whole page: its characters on stage, then its buttons, without the tabs.
    const conversation = ctx.tavernTab === "talk" && ctx.conversations.find(function (entry) { return entry.id === ctx.conversationId; });
    const back = conversation ? { action: "close-conversation", label: "Autres conversations" } : { action: "village-home", label: "Retour au village" };
    const ribbon = common.renderRibbon(ctx.tavern.name, { icon: "🍺", back: back, id: "village-title" });
    if (conversation) {
      return `${renderScene("tavern", ribbon, views.quests.renderConversationStage(ctx, conversation), sceneSlot(ctx, "tavern"))}
        ${views.quests.renderConversation(ctx, conversation)}`;
    }
    const speech = common.renderSpeech(ctx.tavern.portrait, ctx.tavern.keeper, ctx.tavern.greeting, "speech--merchant");
    const unheard = views.quests.unheardCount(ctx, ctx.currentPlayer());
    const hasJukebox = Boolean(ctx.jukebox && ctx.jukebox.length);
    const activeTab = ctx.tavernTab === "talk" || (ctx.tavernTab === "jukebox" && hasJukebox) ? ctx.tavernTab : "quests";
    const tabs = [
      { id: "quests", label: "📜 Quêtes" },
      { id: "talk", label: "👂 Écouter" + (unheard ? ` <i class="count-badge" aria-label="${unheard} nouvelle${unheard > 1 ? "s" : ""}">${unheard}</i>` : "") }
    ].concat(hasJukebox ? [{ id: "jukebox", label: "🎶 Jukebox" }] : []);
    return `${renderScene("tavern", ribbon, speech, sceneSlot(ctx, "tavern"))}
      ${common.renderTabs("tavern-tab", "Activités de la taverne", tabs, activeTab)}
      ${renderTavernContent(ctx, activeTab)}`;
  }

  function renderClassroom(ctx) {
    const ribbon = common.renderRibbon("Salle de classe", { icon: "🏫", back: { action: "village-home", label: "Retour au village" }, id: "village-title" });
    const speech = common.renderSpeech(ctx.classroom.portrait, ctx.classroom.teacher, "Bienvenue ! La multiplication, c'est l'addition qui a pris un raccourci.", "speech--merchant");
    return `${renderScene("classroom", ribbon, speech, "village-classroom")}
      ${views.quests.renderClassroomWelcome(ctx)}`;
  }

  function renderWorkshop(ctx, player) {
    const back = ctx.mosaic ? { action: "mosaic-close", label: "Retour aux mosaïques" } : { action: "village-home", label: "Retour au village" };
    const ribbon = common.renderRibbon(ctx.workshop.name, { icon: "🐭", back: back, id: "village-title" });
    const speech = ctx.mosaic ? "" : common.renderSpeech(ctx.workshop.portrait, ctx.workshop.keeper, ctx.workshop.greeting, "speech--merchant");
    return `${ctx.mosaic ? `<div class="mosaic-ribbon">${ribbon}</div>` : renderScene("workshop", ribbon, speech, sceneSlot(ctx, "workshop"))}
      ${views.mosaic.renderWorkshop(ctx, player)}`;
  }

  function renderQuay(ctx, player) {
    const back = ctx.cargo ? { action: "cargo-close", label: "Retour aux bateaux" } : { action: "village-home", label: "Retour au port" };
    const ribbon = common.renderRibbon(ctx.quay.name, { icon: "⛵", back: back, id: "village-title" });
    const speech = ctx.cargo ? "" : common.renderSpeech(ctx.quay.portrait, ctx.quay.keeper, ctx.quay.greeting, "speech--merchant");
    return `${ctx.cargo ? `<div class="mosaic-ribbon">${ribbon}</div>` : renderScene("quay", ribbon, speech, sceneSlot(ctx, "quay"))}
      ${views.cargo.renderQuay(ctx, player)}`;
  }

  function renderPost(ctx, player) {
    const back = { action: "village-home", label: "Retour au village" };
    const ribbon = common.renderRibbon(ctx.post.name, { icon: "📦", back: back, id: "village-title" });
    const speech = common.renderSpeech(ctx.post.portrait, ctx.post.keeper, ctx.post.greeting, "speech--merchant");
    return `${renderScene("post", ribbon, speech, sceneSlot(ctx, "post"))}
      ${views.delivery.renderPlace(ctx, player)}`;
  }

  function renderSilo(ctx, player) {
    const back = { action: "village-home", label: "Retour au village" };
    const ribbon = common.renderRibbon(ctx.silo.name, { icon: "🥣", back: back, id: "village-title" });
    const speech = common.renderSpeech(ctx.silo.portrait, ctx.silo.keeper, ctx.silo.greeting, "speech--merchant");
    return `${renderScene("silo", ribbon, speech, sceneSlot(ctx, "silo"))}
      ${views.croquettes.renderPlace(ctx, player)}`;
  }

  function renderSalon(ctx, player) {
    const back = ctx.riddle ? { action: "riddle-close", label: "Retour aux énigmes" } : { action: "village-home", label: "Retour au village" };
    const ribbon = common.renderRibbon(ctx.salon.name, { icon: "🕵️", back: back, id: "village-title" });
    const speech = ctx.riddle ? "" : common.renderSpeech(ctx.salon.portrait, ctx.salon.keeper, ctx.salon.greeting, "speech--merchant");
    return `${ctx.riddle ? `<div class="mosaic-ribbon">${ribbon}</div>` : renderScene("salon", ribbon, speech, sceneSlot(ctx, "salon"))}
      ${views.riddles.renderSalon(ctx, player)}`;
  }

  function renderHouse(ctx, player) {
    const back = ctx.parrot ? { action: "parrot-close", label: "Retour à la maison" } : { action: "village-home", label: "Retour au village" };
    const ribbon = common.renderRibbon(ctx.housePlace.name, { icon: ctx.parrot ? "🦜" : "🏡", back: back, id: "village-title" });
    const speech = ctx.parrot ? "" : common.renderSpeech(ctx.housePlace.portrait, ctx.housePlace.keeper, ctx.housePlace.greeting, "speech--merchant");
    return `${ctx.parrot ? `<div class="mosaic-ribbon">${ribbon}</div>` : renderScene("house", ribbon, speech, sceneSlot(ctx, "house"))}
      ${views.house.renderHouse(ctx, player)}`;
  }

  function renderVillageMap(ctx, claimableCount) {
    const village = ctx.village;
    const location = ctx.state.villageLocation === "shop" ? "market" : ctx.state.villageLocation || "square";
    const locked = ctx.state.challenge || ctx.state.winner ? "disabled" : "";
    // The spots leave room for every label on a 320 px wide phone. A second mini-game place goes to the middle of the map.
    const secondPlace = { x: 50, y: 45 };
    const firstPlace = { x: 21, y: 35 };
    const gameSpots = { restaurant: { x: 50, y: 23 }, patrol: { x: 50, y: 66 } };
    const quaySpot = ctx.places.workshop ? secondPlace : firstPlace;
    const postSpot = ctx.places.workshop || ctx.places.quay ? secondPlace : firstPlace;
    const siloSpot = ctx.places.workshop || ctx.places.quay || ctx.places.post ? secondPlace : firstPlace;
    const salonSpot = ctx.places.workshop || ctx.places.quay || ctx.places.post ? secondPlace : firstPlace;
    const destinations = travelDestinations(ctx, ctx.currentPlayer());
    const places = [
      { id: "square", action: "village-home", icon: "⛲", label: "La place", x: 20, y: 59 },
      village.shopIds.length ? { id: "market", action: "village-market", icon: "🧺", label: "Le Marché", x: 22, y: 12 } : null,
      { id: "tavern", action: "village-tavern", icon: "🏡", label: "La Taverne", x: 78, y: 12, badge: claimableCount },
      village.classroom ? { id: "classroom", action: "village-classroom", icon: "🏫", label: "La Classe", x: 80, y: 35 } : null,
      ctx.places.workshop ? { id: "workshop", action: "village-workshop", icon: "🐭", label: ctx.places.workshop.mapLabel || "L'Atelier", x: firstPlace.x, y: firstPlace.y } : null,
      ctx.places.quay ? { id: "quay", action: "village-quay", icon: "⛵", label: ctx.places.quay.mapLabel || "Le Quai", x: quaySpot.x, y: quaySpot.y } : null,
      ctx.places.post ? { id: "post", action: "village-post", icon: "📦", label: ctx.places.post.mapLabel || "Le Relais", x: postSpot.x, y: postSpot.y } : null,
      ctx.places.silo ? { id: "silo", action: "village-silo", icon: "🥣", label: ctx.places.silo.mapLabel, x: siloSpot.x, y: siloSpot.y } : null,
      ctx.places.salon ? { id: "salon", action: "village-salon", icon: "🕵️", label: ctx.places.salon.mapLabel, x: salonSpot.x, y: salonSpot.y } : null,
      ctx.places.house ? { id: "house", action: "village-house", icon: "🏡", label: ctx.places.house.mapLabel, x: 80, y: 35 } : null,
      { id: "dungeon", action: "enter-dungeon", icon: ctx.dungeon.icon, label: ctx.dungeon.name, x: 50, y: 88 },
      // A single compass on the map leads to the list of trips, under the map.
      destinations.length ? { id: "travel", action: "show-trips", icon: "🧭", label: "Voyager", ariaLabel: "Voyager vers un autre village", x: 81, y: 59 } : null
    ].concat(villageGames(ctx, ctx.currentPlayer()).map(function (game) {
      return Object.assign({ id: game.kind, action: "minigame-open", gameId: game.id, icon: game.icon, label: game.mapLabel }, gameSpots[game.kind]);
    })).filter(Boolean);
    return `<section class="village-map-view" aria-labelledby="map-title">
      ${common.renderRibbon("Carte : " + village.shortName, { id: "map-title" })}
      <div class="village-map">
        <svg class="village-map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M20 59 C14 50 15 42 21 35 C16 26 16 18 22 12 C38 3 62 3 78 12 C86 20 86 28 80 35 C86 44 87 52 81 59 C84 76 70 86 50 88 C28 88 14 76 20 59 M22 12 C36 18 44 20 50 23 C60 26 72 30 80 35 M50 23 V88"/>
        </svg>
        <div class="village-map-river" aria-hidden="true"></div>
        ${places.map(function (place) {
          const here = place.id === location;
          const disabled = place.disabled ? "disabled" : place.id === "dungeon" ? locked : "";
          return `<button class="map-node map-node--${place.id} ${here ? "is-here" : ""}" type="button" data-action="${place.action}"${place.gameId ? ` data-game-id="${place.gameId}" data-village-id="${village.id}"` : ""} style="left:${place.x}%;top:${place.y}%" ${disabled} aria-label="${escapeHtml(place.ariaLabel || place.label)}${here ? ", tu es ici" : ""}${place.badge ? ", " + claimableLabel(place.badge) : ""}">
            <span class="map-node-icon" aria-hidden="true">${place.icon}${place.badge ? `<i class="nav-badge">${place.badge}</i>` : ""}</span>
            <span class="map-node-label" aria-hidden="true">${escapeHtml(place.label)}</span>
            ${here ? '<span class="map-node-here" aria-hidden="true">🐱</span>' : ""}
          </button>`;
        }).join("")}
      </div>
      <p class="map-caption">Touche un lieu pour t'y rendre. Pour le donjon, touche « ${escapeHtml(ctx.dungeon.name)} ».</p>
      ${destinations.length ? `<nav class="place-list map-trips" id="map-trips" aria-labelledby="map-trips-title">
        <h2 class="map-trips-title" id="map-trips-title">🧭 Voyager</h2>
        ${destinations.map(renderTravelCard).join("")}
      </nav>` : ""}
    </section>`;
  }

  function renderVillageContent(ctx, player, claimableCount) {
    if (ctx.questDetailId) {
      const quest = ctx.quests.find(function (entry) { return entry.id === ctx.questDetailId; });
      if (quest) return views.quests.renderQuestDetail(ctx, quest);
    }
    if (ctx.mobileView === "carte") return renderVillageMap(ctx, claimableCount);
    if (ctx.mobileView === "quests") return views.quests.renderQuestLog(ctx, player);
    if (ctx.mobileView === "cat" || ctx.mobileView === "items") return characterView.renderCat(ctx, player);
    if (ctx.mobileView === "journal") return characterView.renderJournal(ctx);
    const location = ctx.state.villageLocation || "square";
    const shop = ctx.shops.find(function (entry) { return entry.id === ctx.state.villageShopId; });
    if (location === "shop" && shop) return renderShop(ctx, shop);
    if (location === "shop" || location === "market") return renderMarket(ctx, player);
    if (location === "tavern") return renderTavern(ctx);
    if (location === "classroom" && ctx.village.classroom) return renderClassroom(ctx);
    if (location === "workshop" && ctx.places.workshop) return renderWorkshop(ctx, player);
    if (location === "quay" && ctx.places.quay) return renderQuay(ctx, player);
    if (location === "post" && ctx.places.post) return renderPost(ctx, player);
    if (location === "silo" && ctx.places.silo) return renderSilo(ctx, player);
    if (location === "salon" && ctx.places.salon) return renderSalon(ctx, player);
    if (location === "house" && ctx.places.house) return renderHouse(ctx, player);
    return renderSquare(ctx, player, claimableCount);
  }

  // The open mini-game places of the village; inside the village, ctx.workshop, ctx.quay, ctx.post, ctx.silo, ctx.salon and ctx.housePlace are those places
  // (with their own name, keeper and levels) instead of the default ones.
  function withVillagePlaces(ctx, player) {
    const defaults = { workshop: ctx.workshop, quay: ctx.quay, post: ctx.post, silo: ctx.silo, salon: ctx.salon, house: ctx.housePlace };
    const places = {};
    Object.keys(defaults).forEach(function (kind) { places[kind] = ctx.rules.villagePlace(ctx.village, kind, player, defaults); });
    return Object.assign({}, ctx, {
      places: places,
      workshop: places.workshop || ctx.workshop,
      quay: places.quay || ctx.quay,
      post: places.post || ctx.post,
      silo: places.silo || ctx.silo,
      salon: places.salon || ctx.salon,
      housePlace: places.house || ctx.housePlace
    });
  }

  views.village = function (baseCtx, player) {
    const ctx = withVillagePlaces(baseCtx, player);
    const claimableCount = ctx.rules.countClaimableQuests(player.activeQuests);
    const activeTab = ctx.questDetailId && ctx.mobileView !== "cat" ? "quests" : ctx.mobileView;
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
      { id: "cat", label: "Chaton", icon: "🐱", active: activeTab === "cat" || activeTab === "items" }
    ];
    return `<div class="screen village-view" data-mobile-view="${ctx.mobileView}">${renderVillageContent(ctx, player, claimableCount)}</div>
      ${common.renderBottomNav(tabs, activeTab, "Navigation du village")}`;
  };
})(window);
