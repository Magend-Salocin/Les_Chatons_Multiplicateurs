// Captures d'écran des mini-jeux, au format téléphone, dans src/minijeux/screenshots/.
// Usage : node tools/capture_minijeux.js
// Le script sert le dépôt sur un port libre, lance Chrome (ou Edge) sans fenêtre et prépare un profil de test
// (toutes les tables et la quête du Roi des Souris rendues). Il ne touche pas aux sauvegardes du navigateur habituel.
"use strict";

const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "src", "minijeux", "screenshots");
const PHONE = { width: 430, height: 932, deviceScaleFactor: 2, mobile: true };
const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false };
const BROWSERS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome"
];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".json": "application/json", ".webmanifest": "application/manifest+json" };

const wait = function (ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); };

function serve() {
  const server = http.createServer(function (request, response) {
    const file = path.join(ROOT, decodeURIComponent(new URL(request.url, "http://x").pathname));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(response);
  });
  return new Promise(function (resolve) { server.listen(0, "127.0.0.1", function () { resolve(server); }); });
}

async function launchBrowser() {
  const executable = BROWSERS.find(function (file) { return fs.existsSync(file); });
  if (!executable) throw new Error("Chrome ou Edge introuvable.");
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "capture-minijeux-"));
  const child = spawn(executable, ["--headless=new", "--mute-audio", "--remote-debugging-port=0", "--user-data-dir=" + profileDir, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  const portFile = path.join(profileDir, "DevToolsActivePort");
  for (let i = 0; i < 100 && !fs.existsSync(portFile); i += 1) await wait(100);
  const port = fs.readFileSync(portFile, "utf8").split("\n")[0];
  const targets = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const page = targets.find(function (target) { return target.type === "page"; });
  return { child: child, profileDir: profileDir, wsUrl: page.webSocketDebuggerUrl };
}

// Minimal DevTools protocol client: send(method, params) and wait for page loads.
function connect(wsUrl) {
  const socket = new WebSocket(wsUrl);
  let nextId = 1;
  const pending = new Map();
  const loadWaiters = [];
  socket.addEventListener("message", function (event) {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    } else if (message.method === "Page.loadEventFired") {
      loadWaiters.splice(0).forEach(function (resolve) { resolve(); });
    }
  });
  function send(method, params) {
    const id = nextId++;
    socket.send(JSON.stringify({ id: id, method: method, params: params || {} }));
    return new Promise(function (resolve, reject) { pending.set(id, { resolve: resolve, reject: reject }); });
  }
  return new Promise(function (resolve) {
    socket.addEventListener("open", function () {
      resolve({
        send: send,
        close: function () { socket.close(); },
        loaded: function () { return new Promise(function (done) { loadWaiters.push(done); }); }
      });
    });
  });
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve();
  const base = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await launchBrowser();
  const cdp = await connect(browser.wsUrl);
  await cdp.send("Page.enable");

  async function evaluate(expression) {
    const result = await cdp.send("Runtime.evaluate", { expression: expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception ? result.exceptionDetails.exception.description : result.exceptionDetails.text);
    return result.result.value;
  }

  async function navigate(url) {
    const loaded = cdp.loaded();
    await cdp.send("Page.navigate", { url: url });
    await loaded;
  }

  // Through a blank page: a URL that differs only after the # would not reload the page.
  async function open(url, screen) {
    device = screen;
    await cdp.send("Emulation.setDeviceMetricsOverride", device);
    await navigate("about:blank");
    await navigate(base + url);
    await wait(700);
  }

  let device = PHONE;

  // fullPage: the screen grows to the height of the page, so that fixed bars (tabs at the bottom) stay at the bottom.
  async function shot(name, fullPage) {
    if (fullPage) {
      const metrics = await cdp.send("Page.getLayoutMetrics");
      const height = Math.max(device.height, Math.ceil(metrics.cssContentSize.height));
      await cdp.send("Emulation.setDeviceMetricsOverride", Object.assign({}, device, { height: height }));
      await wait(300);
    }
    const image = await cdp.send("Page.captureScreenshot", { format: "webp", quality: 85 });
    fs.writeFileSync(path.join(OUT, name + ".webp"), Buffer.from(image.data, "base64"));
    if (fullPage) await cdp.send("Emulation.setDeviceMetricsOverride", device);
    console.log("  " + name + ".webp");
  }

  // Test kitten: every table won and every story chapter claimed. place: { villageId, villageLocation, villageShopId }.
  async function openGameAt(place) {
    await open("index.html", PHONE);
    await evaluate(`(function () {
      const profile = GameRules.createProfile("capture", GameData.characters[0], "Capture", false, "chaton");
      profile.player.unlockedTables = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      profile.player.completedQuests = GameData.quests.filter(function (quest) { return quest.type === "story"; }).map(function (quest) { return quest.id; });
      profile.player.gold = 120;
      Object.assign(profile, ${JSON.stringify(place)});
      localStorage.setItem("chatons-multiplicateurs-profiles-v1", JSON.stringify([profile]));
      localStorage.setItem("chatons-multiplicateurs-last-profile", profile.profileId);
    })()`);
    await open("index.html", PHONE);
  }

  const click = function (selector) { return evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`); };

  console.log("Mosaïque");
  await openGameAt({ villageId: "chatons", villageLocation: "workshop" });
  await shot("mosaique-1-liste", true);
  await click('[data-action="mosaic-open"][data-level-id="coussin"]');
  await wait(400);
  await shot("mosaique-2-plateau", true);
  await evaluate(`Array.from(document.querySelectorAll('[data-action="mosaic-add"]')).slice(0, 4).forEach(function (button) { button.click(); })`);
  await click('[data-action="mosaic-toggle"]');
  await wait(2500);
  await shot("mosaique-3-en-jeu", true);

  console.log("Cargaison");
  await openGameAt({ villageId: "port", villageLocation: "quay" });
  await shot("cargaison-1-liste", true);
  await click('[data-action="cargo-open"][data-level-id="barque"]');
  await wait(400);
  await click('[data-action="cargo-toggle"]');
  await evaluate(`new Promise(function (resolve) {
    let moves = 0;
    const timer = setInterval(function () {
      const key = ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowRight", "ArrowDown"][moves % 5];
      document.dispatchEvent(new KeyboardEvent("keydown", { key: key, bubbles: true }));
      if (++moves > 30) { clearInterval(timer); resolve(); }
    }, 220);
  })`);
  await shot("cargaison-2-cale", true);

  console.log("Livraison");
  await openGameAt({ villageId: "collines", villageLocation: "post" });
  await shot("livraison-1-liste", true);
  await click('[data-action="delivery-open"][data-level-id="ferme"]');
  await wait(400);
  await shot("livraison-2-depart");
  await click('[data-action="delivery-start"]');
  await evaluate(`new Promise(function (resolve) {
    let moves = 0;
    const timer = setInterval(function () {
      const key = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowRight", "ArrowLeft"][moves % 5];
      document.dispatchEvent(new KeyboardEvent("keydown", { key: key, bubbles: true }));
      if (++moves > 12) { clearInterval(timer); resolve(); }
    }, 400);
  })`);
  await shot("livraison-3-route");

  console.log("Croquettes");
  await openGameAt({ villageId: "chatons", villageLocation: "silo" });
  await shot("croquettes-1-liste", true);
  await click('[data-action="croquettes-open"][data-level-id="gamelle"]');
  await click('[data-action="croquettes-start"]');
  await evaluate(`new Promise(function (resolve) {
    let moves = 0;
    const timer = setInterval(function () {
      const key = ["ArrowLeft", "ArrowLeft", "ArrowLeft", " ", "ArrowUp", "ArrowRight", "ArrowRight", "ArrowRight", " ", "c", " "][moves % 11];
      document.dispatchEvent(new KeyboardEvent("keydown", { key: key, bubbles: true }));
      if (++moves > 30) { clearInterval(timer); resolve(); }
    }, 80);
  })`);
  await shot("croquettes-2-gamelle");

  console.log("Énigmes");
  await openGameAt({ villageId: "bibliotheque", villageLocation: "salon" });
  // Forty riddles solved, so that the later ones are open.
  await evaluate(`(function () {
    const profiles = JSON.parse(localStorage.getItem("chatons-multiplicateurs-profiles-v1"));
    const salon = GameData.villages.find(function (village) { return village.id === "bibliotheque"; }).places.find(function (place) { return place.kind === "salon"; });
    salon.levelIds.slice(0, 40).forEach(function (id) { profiles[0].player.riddleBest[id] = 10; });
    localStorage.setItem("chatons-multiplicateurs-profiles-v1", JSON.stringify(profiles));
  })()`);
  await open("index.html", PHONE);
  await shot("enigmes-1-salon", true);
  for (const [name, levelId] of [["enigmes-2-traversee", "traversee"], ["enigmes-3-portrait", "taquin"], ["enigmes-4-menteur", "menteur"], ["enigmes-5-miroir", "miroir"], ["enigmes-6-jouets", "jouets"], ["enigmes-7-pont", "pont"], ["enigmes-8-rayonnages", "rayonnages"], ["enigmes-9-ombre", "ombre"], ["enigmes-10-fils", "fils"], ["enigmes-11-etageres", "etageres"], ["enigmes-12-lampes", "lampes"], ["enigmes-13-tour", "tour"], ["enigmes-14-panier", "panier"], ["enigmes-15-cruches", "cruches"], ["enigmes-16-poisson", "demi-tour"], ["enigmes-17-differences", "differences"]]) {
    // A riddle is in one of the two tabs, solved or not.
    const row = '[data-action="riddle-open"][data-level-id="' + levelId + '"]';
    for (const tab of ["solved", "todo"]) {
      if (!await evaluate(`Boolean(document.querySelector(${JSON.stringify(row)}))`)) await click('[data-action="riddle-tab"][data-tab="' + tab + '"]');
    }
    await click(row);
    await wait(300);
    await shot(name, true);
    await click('[data-action="riddle-close"]');
  }

  console.log("Maison");
  await openGameAt({ villageId: "bibliotheque", villageLocation: "house" });
  // A kitten with the yarn of the first riddles, and a first room half furnished.
  await evaluate(`(function () {
    const profiles = JSON.parse(localStorage.getItem("chatons-multiplicateurs-profiles-v1"));
    Object.assign(profiles[0].player, {
      riddleBest: { traversee: 30, menteur: 20, intrus: 10, ronde: 10 }, houseItems: ["sofa", "yarn", "shelf", "plant"],
      houseLayout: { sofa: "salon:2", yarn: "salon:6", plant: "salon:11" }, houseGuests: ["mitaine"]
    });
    localStorage.setItem("chatons-multiplicateurs-profiles-v1", JSON.stringify(profiles));
  })()`);
  await open("index.html", PHONE);
  await shot("maison-1-salon", true);
  await click('[data-action="house-select"][data-item-id="shelf"]');
  await shot("maison-2-poser", true);
  // The finished house, with some treasures of Papi Rabot already on show.
  await evaluate(`(function () {
    const profiles = JSON.parse(localStorage.getItem("chatons-multiplicateurs-profiles-v1"));
    const player = profiles[0].player;
    GameRiddles.LEVELS.slice(0, 30).forEach(function (level) { player.riddleBest[level.id] = level.reward; });
    player.houseItems = GameHouse.FURNITURE.filter(function (item) { return !item.treasure; }).map(function (item) { return item.id; }).concat(["painting", "lantern"]);
    player.houseGuests = GameHouse.GUESTS.map(function (guest) { return guest.id; });
    player.houseLayout = { sofa: "salon:2", yarn: "salon:6", plant: "salon:11", shelf: "salon:3", clock: "salon:4", candle: "salon:9", painting: "salon:0", lantern: "salon:5" };
    localStorage.setItem("chatons-multiplicateurs-profiles-v1", JSON.stringify(profiles));
  })()`);
  await open("index.html", PHONE);
  await shot("maison-3-tresors", true);

  console.log("Perroquet");
  await openGameAt({ villageId: "bibliotheque", villageLocation: "house" });
  // The house is finished: the parrot opens its routes.
  await evaluate(`(function () {
    const profiles = JSON.parse(localStorage.getItem("chatons-multiplicateurs-profiles-v1"));
    const player = profiles[0].player;
    GameRiddles.LEVELS.slice(0, 24).forEach(function (level) { player.riddleBest[level.id] = level.reward; });
    player.houseItems = GameHouse.FURNITURE.filter(function (item) { return !item.treasure; }).map(function (item) { return item.id; });
    player.houseGuests = GameHouse.GUESTS.map(function (guest) { return guest.id; });
    player.parrotRoutes = ["gustave", "rocaille", "sylve"];
    player.parrotDone = ["mitaine", "biscotte"];
    localStorage.setItem("chatons-multiplicateurs-profiles-v1", JSON.stringify(profiles));
  })()`);
  await open("index.html", PHONE);
  await shot("perroquet-1-livraisons", true);
  await click('[data-action="parrot-open"][data-level-id="sylve"]');
  // A first flight without the last rope, so that its path stays on the screen.
  for (const peg of [2, 4, 3, 7]) await click('[data-peg="' + peg + '"]');
  await click('[data-action="parrot-launch"]');
  await evaluate(`new Promise(function (resolve) {
    const timer = setInterval(function () {
      if (document.querySelector('[data-action="parrot-launch"]').disabled) return;
      clearInterval(timer);
      resolve();
    }, 100);
  })`);
  await shot("perroquet-2-cordes", true);

  console.log("Mini-jeux de la boutique et jeu de cartes");
  await openGameAt({ villageId: "chatons", villageLocation: "shop", villageShopId: "clawsmith" });
  await click('[data-action="shop-tab"][data-tab="games"]');
  await shot("boutique-boutons-minijeux", true);
  await click('[data-action="cards-open"]');
  await wait(400);
  await shot("cartes-1-debut", true);
  // A card whose bonus asks a calculation, placed on the first place that lights up.
  await evaluate(`(function () {
    const hand = Array.from(document.querySelectorAll('[data-action="cards-card"]:not(.is-too-dear)'));
    (hand.find(function (button) { return /Bonne réponse/.test(button.getAttribute("aria-label")); }) || hand[0]).click();
  })()`);
  await wait(300);
  await shot("cartes-2-carte-choisie", true);
  await click(".cards-place.is-target");
  await wait(400);
  await shot("cartes-3-calcul", true);
  await evaluate(`(function () {
    const form = document.querySelector("[data-keypad-form]");
    if (!form) return;
    form.elements.answer.value = "1";
    form.requestSubmit();
  })()`);
  await wait(300);
  await click('[data-action="cards-end"]');
  // End of the merchant's turn: its captures are told in one message.
  await wait(4500);
  await shot("cartes-4-tour-du-commercant", true);

  console.log("Forge");
  // The bellows are held until the steel is hot enough, as a finger would do.
  const blowUntil = function (temp) {
    return evaluate(`new Promise(function (resolve) {
      document.querySelector("[data-hold]").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
      const timer = setInterval(function () {
        if (parseInt(document.getElementById("tempLabel").textContent, 10) < ${temp}) return;
        clearInterval(timer);
        resolve();
      }, 10);
    })`);
  };
  const releaseBellows = function () { return evaluate(`window.dispatchEvent(new PointerEvent("pointerup"))`); };
  // One blow with the needle in the middle; false once the hammering is over.
  const strike = function () {
    return evaluate(`new Promise(function (resolve) {
      (function look() {
        const needle = document.getElementById("needle");
        if (!needle) return resolve(false);
        if (Math.abs(parseFloat(needle.style.left) - 50) > 4) return requestAnimationFrame(look);
        document.querySelector('[data-action="strike"]').click();
        resolve(true);
      })();
    })`);
  };
  for (const [suffix, device] of [["telephone", PHONE], ["ordinateur", DESKTOP]]) {
    await open("src/minijeux/forge/index.html", device);
    await shot("forge-1-accueil-" + suffix, true);
    await click('[data-action="start"]');
    await blowUntil(840);
    await shot("forge-2-chauffe-" + suffix, true);
    await releaseBellows();
    await click('[data-action="heat-done"]');
    for (let blows = 0; blows < 3; blows += 1) await strike();
    await wait(80);
    await shot("forge-3-martelage-" + suffix, true);
    while (await strike()) await wait(60);
    await evaluate(`(function () {
      const factors = document.querySelector(".sum").textContent.match(/\\d+/g).map(Number);
      document.querySelector('[data-action="quench"][data-value="' + factors[0] * factors[1] + '"]').click();
    })()`);
    await wait(2600);
    await blowUntil(240);
    await releaseBellows();
    for (let rubs = 0; rubs < 5; rubs += 1) await click('[data-action="polish"]');
    await shot("forge-4-finition-" + suffix, true);
    for (let rubs = 0; rubs < 4; rubs += 1) await click('[data-action="polish"]');
    await wait(1500);
    await shot("forge-5-resultat-" + suffix, true);
  }

  console.log("Patrouille");
  // A well equipped kitten reaches the halt before the boss without any help.
  await open("src/minijeux/patrouille/index.html", PHONE);
  await evaluate(`localStorage.setItem("patrouille-du-chaton", JSON.stringify({ version: 1, croquettes: 60, gear: { lance: 3, casque: 3, bouclier: 3, bottes: 2 }, wins: {} }))`);
  await open("src/minijeux/patrouille/index.html", PHONE);
  await shot("patrouille-1-preparation", true);
  await click('[data-action="start"]');
  await wait(3000);
  await shot("patrouille-2-route");
  await evaluate(`new Promise(function (resolve) {
    const timer = setInterval(function () {
      if (!document.querySelector('[data-action="answer"]')) return;
      clearInterval(timer);
      resolve();
    }, 50);
  })`);
  await shot("patrouille-3-halte");

  console.log("Taverne");
  await open("src/minijeux/taverne/index.html", PHONE);
  await shot("taverne-1-preparation", true);
  await click('[data-action="open"]');
  await wait(5000);
  await evaluate(`document.querySelectorAll('[data-action="table"]').forEach(function (table) { table.click(); })`);
  await wait(300);
  await shot("taverne-2-service", true);

  cdp.close();
  browser.child.kill();
  server.close();
  await wait(500);
  fs.rmSync(browser.profileDir, { recursive: true, force: true, maxRetries: 5 });
  console.log("Captures dans " + path.relative(ROOT, OUT));
}

main().catch(function (error) {
  console.error(error);
  process.exit(1);
});
