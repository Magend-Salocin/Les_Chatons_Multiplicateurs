// Éditeur de chaton : interface, sauvegarde locale et exports.
(function () {
  "use strict";

  const catalog = window.KittenCatalog;
  const drawing = window.KittenDrawing;
  const STORAGE_KEY = "chatons-editeur-essai";
  const PNG_SCALE = 2;
  const IMAGES = "../../assets/visuel/game/atlas-metiers/planche-";
  const JOBS = [
    { id: "epeiste", name: "Épéiste", image: "01-haut-gauche-epeiste" }, { id: "mage", name: "Mage", image: "01-haut-droite-mage" },
    { id: "archer", name: "Archer", image: "01-bas-gauche-archer" }, { id: "guerrier", name: "Guerrier", image: "01-bas-droite-guerrier-a-la-hache" },
    { id: "alchimiste", name: "Alchimiste", image: "02-haut-gauche-alchimiste" }, { id: "clerc", name: "Clerc", image: "02-haut-droite-clerc" },
    { id: "voleur", name: "Voleur", image: "02-bas-gauche-voleur-eclaireur" }, { id: "chevalier", name: "Chevalier", image: "02-bas-droite-chevalier" }
  ];
  const VIEW_NAMES = { droite: "Droite", face: "Face", gauche: "Gauche", dos: "Dos" };
  const MOTION_NAMES = { idle: "Repos", walk: "Course", attack: "Attaque", hurt: "Coup reçu", cheer: "Joie", eat: "Manger", cook: "Cuisiner", angry: "Fâché", sad: "Triste" };
  const byId = function (id) { return document.getElementById(id); };

  const history = [];
  let look = readSavedLook() || catalog.jobLook(JOBS[0].id);
  let fieldId = catalog.FIELDS[0].id;
  let view = "droite";
  let motion = null;
  let presetId = matchingPresetId();

  function readSavedLook() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved && catalog.normalize(saved);
    } catch (error) {
      return null;
    }
  }

  function saveLook() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(look));
    } catch (error) {
      // Stockage refusé par le navigateur : l'éditeur reste utilisable, sans mémoire.
    }
  }

  function matchingPresetId() {
    const current = JSON.stringify(look);
    const preset = JOBS.find(function (candidate) { return JSON.stringify(catalog.jobLook(candidate.id)) === current; });
    return preset ? preset.id : null;
  }

  function renderPreview() {
    byId("preview").innerHTML = drawing.draw(look, { paper: true, view: view, animation: motion, label: "Aperçu du chaton" });
    // La référence reste affichée pendant les retouches d'un modèle, pour comparer.
    const preset = JOBS.find(function (candidate) { return candidate.id === presetId; });
    byId("reference").hidden = !preset;
    if (preset) {
      byId("reference-image").src = IMAGES + preset.image + ".webp";
      byId("reference-image").alt = "Image d'origine : " + preset.name;
    }
    const renderButtons = function (id, names, active) {
      byId(id).innerHTML = Object.keys(names).map(function (key) { return `<button type="button" data-value="${key}" aria-pressed="${key === active}">${names[key]}</button>`; }).join("");
    };
    renderButtons("views", VIEW_NAMES, view);
    renderButtons("motions", MOTION_NAMES, motion);
    byId("undo").disabled = history.length === 0;
  }

  function renderChoice(field, choice) {
    const picture = choice.color
      ? `<span class="swatch" style="background:${choice.color}"></span>`
      : drawing.draw(Object.assign({}, look, { [field.id]: choice.id }), { crop: field.crop, view: view });
    return `<button type="button" class="choice ${choice.color ? "choice--color" : ""}" data-field="${field.id}" data-choice="${choice.id}" aria-pressed="${look[field.id] === choice.id}">${picture}${choice.name}</button>`;
  }

  function renderOptions() {
    byId("presets").innerHTML = JOBS.map(function (preset) {
      return `<button type="button" data-preset="${preset.id}" aria-pressed="${matchingPresetId() === preset.id}">${preset.name}</button>`;
    }).join("");
    const mainFields = catalog.FIELDS.filter(function (field) { return field.icon; });
    byId("tabs").innerHTML = mainFields.map(function (field) {
      return `<button type="button" data-tab="${field.id}" aria-pressed="${field.id === fieldId}">${field.icon} ${field.name}</button>`;
    }).join("");
    byId("fields").innerHTML = catalog.FIELDS.filter(function (field) { return field.id === fieldId || field.colorOf === fieldId; }).map(function (field) {
      return `<div class="field" role="group" aria-label="${field.name}"><h3>${field.name}</h3><div class="choices">${field.choices.map(function (choice) { return renderChoice(field, choice); }).join("")}</div></div>`;
    }).join("");
  }

  function render() {
    renderPreview();
    renderOptions();
  }

  function changeLook(nextLook, nextPresetId) {
    history.push({ look: look, presetId: presetId });
    look = catalog.normalize(nextLook);
    presetId = nextPresetId;
    saveLook();
    render();
  }

  function undo() {
    const previous = history.pop();
    if (!previous) return;
    look = previous.look;
    presetId = previous.presetId;
    saveLook();
    render();
  }

  function download(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    byId("status").textContent = "Fichier « " + fileName + " » exporté.";
  }

  function svgBlob() {
    return new Blob([drawing.draw(look, { paper: true, view: view, animation: motion, label: "Chaton" })], { type: "image/svg+xml" });
  }

  function exportPng() {
    const url = URL.createObjectURL(svgBlob());
    const image = new Image();
    const fail = function () { byId("status").textContent = "L'export en PNG a échoué. Essaie l'export en SVG."; };
    image.onload = function () {
      const canvas = document.createElement("canvas");
      canvas.width = image.width * PNG_SCALE;
      canvas.height = image.height * PNG_SCALE;
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (blob) { if (blob) download(blob, "chaton.png"); else fail(); }, "image/png");
    };
    image.onerror = function () { URL.revokeObjectURL(url); fail(); };
    image.src = url;
  }

  // Les boutons sont redessinés après chaque choix : le focus du clavier revient sur le bouton utilisé.
  function keepFocus(selector) {
    const button = document.querySelector(selector);
    if (button) button.focus({ preventScroll: true });
  }

  document.querySelector(".options").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    const data = button.dataset;
    if (data.tab) {
      fieldId = data.tab;
      renderOptions();
      keepFocus(`[data-tab="${data.tab}"]`);
    } else if (data.preset) {
      changeLook(catalog.jobLook(data.preset), data.preset);
      keepFocus(`[data-preset="${data.preset}"]`);
    } else if (data.field) {
      if (look[data.field] !== data.choice) changeLook(Object.assign({}, look, { [data.field]: data.choice }), presetId);
      keepFocus(`[data-field="${data.field}"][data-choice="${data.choice}"]`);
    }
  });
  byId("views").addEventListener("click", function (event) {
    view = event.target.dataset.value || view;
    render();
  });
  byId("motions").addEventListener("click", function (event) {
    const wanted = event.target.dataset.value;
    if (!wanted) return;
    motion = wanted === motion ? null : wanted;
    renderPreview();
  });
  byId("random").addEventListener("click", function () { changeLook(catalog.randomLook(Math.random), null); });
  byId("undo").addEventListener("click", undo);
  byId("export-svg").addEventListener("click", function () { download(svgBlob(), "chaton.svg"); });
  byId("export-png").addEventListener("click", exportPng);

  render();
})();
