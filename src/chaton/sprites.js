// Images du chaton prêtes à poser dans une balise <img> ou sur un canvas.
(function (root) {
  "use strict";

  const inNode = typeof module !== "undefined" && module.exports;
  const catalog = inNode ? require("./catalog.js") : root.KittenCatalog;
  const drawing = inNode ? require("./drawings.js") : root.KittenDrawing;
  const urls = new Map();

  // Une adresse courte (blob) dans le navigateur, gardée pour ne pas redessiner la même image à chaque rendu.
  function imageUrl(look, options) {
    const key = catalog.encode(look) + JSON.stringify(options || {});
    if (!urls.has(key)) {
      const svg = drawing.draw(look, options);
      urls.set(key, inNode ? "data:image/svg+xml," + encodeURIComponent(svg) : URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })));
    }
    return urls.get(key);
  }

  // Portrait du héros. Un chaton jamais personnalisé garde l'image de son métier.
  function portrait(player, options) {
    if (!player.look) return player.jobImage || player.image;
    return imageUrl(player.look, Object.assign({ paper: true }, options));
  }

  // Une foulée complète, image par image, pour les mini-jeux dessinés sur un canvas. options : voir KittenDrawing.draw.
  function runFrames(look, view, count, options) {
    return Array.from({ length: count }, function (_, index) {
      // Dessiné une fois sur son propre canvas : redessiner le SVG à chaque image du jeu serait trop lent.
      const frame = root.document.createElement("canvas");
      frame.width = 250;
      frame.height = 310;
      frame.isReady = false;
      const image = new root.Image();
      image.onload = function () {
        frame.getContext("2d").drawImage(image, 0, 0, frame.width, frame.height);
        frame.isReady = true;
      };
      image.src = imageUrl(look, Object.assign({ view: view, shadow: false, pose: { step: Number(Math.sin(index / count * Math.PI * 2).toFixed(3)) } }, options));
      return frame;
    });
  }

  const api = { imageUrl: imageUrl, portrait: portrait, runFrames: runFrames };
  if (inNode) module.exports = api;
  else root.KittenSprites = api;
})(typeof window !== "undefined" ? window : globalThis);
