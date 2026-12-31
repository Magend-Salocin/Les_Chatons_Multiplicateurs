// Éditeur de chaton : interface, sauvegarde locale et exports.
(function () {
  "use strict";

  const catalog = window.KittenCatalog;
  const drawing = window.KittenDrawing;
  const STORAGE_KEY = "chatons-editeur-essai";
  const PNG_SCALE = 2;
  const byId = function (id) { return document.getElementById(id); };

  const history = [];
  let look = readSavedLook() || catalog.normalize(catalog.PRESETS[0].look);
  let tabId = catalog.TABS[0].id;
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
    const preset = catalog.PRESETS.find(function (candidate) { return JSON.stringify(catalog.normalize(candidate.look)) === current; });
    return preset ? preset.id : null;
  }

  function renderPreview() {
    byId("preview").innerHTML = drawing.draw(look, { paper: true, label: "Aperçu du chaton" });
    // La référence reste affichée pendant les retouches d'un modèle, pour comparer.
    const preset = catalog.PRESETS.find(function (candidate) { return candidate.id === presetId; });
    byId("reference").hidden = !preset;
    if (preset) {
      byId("reference-image").src = preset.image;
      byId("reference-image").alt = "Image actuelle : " + preset.name;
    }
    byId("undo").disabled = history.length === 0;
  }

  function renderChoice(field, choice) {
    const picture = choice.color
      ? `<span class="swatch" style="background:${choice.color}"></span>`
      : drawing.draw(Object.assign({}, look, { [field.id]: choice.id }), { crop: field.crop });
    return `<button type="button" class="choice ${choice.color ? "choice--color" : ""}" data-field="${field.id}" data-choice="${choice.id}" aria-pressed="${look[field.id] === choice.id}">${picture}${choice.name}</button>`;
  }

  function renderOptions() {
    byId("presets").innerHTML = catalog.PRESETS.map(function (preset) {
      return `<button type="button" data-preset="${preset.id}" aria-pressed="${matchingPresetId() === preset.id}">${preset.name}</button>`;
    }).join("");
    byId("tabs").innerHTML = catalog.TABS.map(function (tab) {
      return `<button type="button" data-tab="${tab.id}" aria-pressed="${tab.id === tabId}">${tab.name}</button>`;
    }).join("");
    byId("fields").innerHTML = catalog.FIELDS.filter(function (field) { return field.tab === tabId; }).map(function (field) {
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
    return new Blob([drawing.draw(look, { paper: true, label: "Chaton" })], { type: "image/svg+xml" });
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
      tabId = data.tab;
      renderOptions();
      keepFocus(`[data-tab="${data.tab}"]`);
    } else if (data.preset) {
      const preset = catalog.PRESETS.find(function (candidate) { return candidate.id === data.preset; });
      changeLook(preset.look, preset.id);
      keepFocus(`[data-preset="${data.preset}"]`);
    } else if (data.field) {
      if (look[data.field] !== data.choice) changeLook(Object.assign({}, look, { [data.field]: data.choice }), presetId);
      keepFocus(`[data-field="${data.field}"][data-choice="${data.choice}"]`);
    }
  });
  byId("random").addEventListener("click", function () { changeLook(catalog.randomLook(Math.random), null); });
  byId("undo").addEventListener("click", undo);
  byId("export-svg").addEventListener("click", function () { download(svgBlob(), "chaton.svg"); });
  byId("export-png").addEventListener("click", exportPng);

  render();
})();
