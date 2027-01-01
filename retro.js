/* Retro look helpers: chunky pixel emojis and pixelated canvases. Loaded in <head> on every page. */
(function () {
  var FONT = '"Jersey 10", ui-monospace, monospace';
  var fontReady = document.fonts && document.fonts.load
    ? document.fonts.load("16px \"Jersey 10\"").catch(function () {})
    : Promise.resolve();

  /* Turns whatever is on a canvas into blocks of n x n pixels. Call it before drawing text. */
  var small = document.createElement("canvas");
  function pixelate(ctx, n) {
    var c = ctx.canvas, w = Math.ceil(c.width / n), h = Math.ceil(c.height / n);
    if (small.width !== w || small.height !== h) { small.width = w; small.height = h; }
    var s = small.getContext("2d");
    s.imageSmoothingEnabled = false;
    s.clearRect(0, 0, w, h);
    s.drawImage(c, 0, 0, w * n, h * n, 0, 0, w, h);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(small, 0, 0, w, h, 0, 0, w * n, h * n);
    ctx.restore();
  }

  /* Shrinks a picture to grid x grid pixels, with fewer colors and a black outline. */
  function crunch(big, grid) {
    var out = document.createElement("canvas");
    out.width = out.height = grid;
    var o = out.getContext("2d");
    o.imageSmoothingEnabled = true;
    o.imageSmoothingQuality = "high";
    o.drawImage(big, 0, 0, grid, grid);
    var img = o.getImageData(0, 0, grid, grid), d = img.data, solid = [], i, x, y;
    for (i = 0; i < grid * grid; i++) {
      solid[i] = d[i * 4 + 3] > 110;
      for (var k = 0; k < 3; k++) d[i * 4 + k] = Math.min(255, Math.round(d[i * 4 + k] / 24) * 24);
    }
    for (y = 0; y < grid; y++) for (x = 0; x < grid; x++) {
      i = y * grid + x;
      if (solid[i]) { d[i * 4 + 3] = 255; continue; }
      var edge = (x && solid[i - 1]) || (x < grid - 1 && solid[i + 1]) || (y && solid[i - grid]) || (y < grid - 1 && solid[i + grid]);
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0;
      d[i * 4 + 3] = edge ? 255 : 0;
    }
    o.putImageData(img, 0, 0);
    return out.toDataURL();
  }

  /* Draws an emoji as a small sprite with a black outline, like the Octopus art. */
  var GRID = 26, cache = {};
  function sprite(emoji) {
    if (emoji in cache) return cache[emoji];
    var big = document.createElement("canvas"), B = GRID * 8;
    big.width = big.height = B;
    var g = big.getContext("2d");
    g.font = B * 0.7 + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    var m = g.measureText(emoji);
    if (!m.width) return (cache[emoji] = "");
    var fit = Math.min(1, (B * 0.9) / m.width);
    g.translate(B / 2, B / 2);
    g.scale(fit, fit);
    g.fillStyle = "#000";
    g.fillText(emoji, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    return (cache[emoji] = crunch(big, GRID));
  }

  /* The emoji text stays in the page (games read it), the sprite is painted over it. */
  var TARGETS = ".game-card-icon,.emoji,.q-emoji,.fact-emoji,.avatar,.cookie-btn,.mic-btn,.slot,.palette button,.card-face";
  var isEmoji = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|[\u200d\ufe0f\u20e3#*0-9])+$/u;
  function paint(el) {
    if (!el.matches || !el.matches(TARGETS) || el.children.length) return;
    var text = el.textContent.trim();
    var ok = text && !/^[0-9#*]+$/.test(text) && isEmoji.test(text);
    var url = ok ? sprite(text) : "";
    if (el.__retro === url) return;
    el.__retro = url;
    el.classList.toggle("px-emoji", !!url);
    if (url) el.style.setProperty("--px", "url(" + url + ")");
    else el.style.removeProperty("--px");
  }
  function scan(root) {
    if (root.nodeType !== 1) return;
    paint(root);
    root.querySelectorAll(TARGETS).forEach(paint);
  }
  /* Background shapes for the page, and little specks for the ground. */
  function dots(c, n, color) {
    var g = c.getContext("2d"), seed = 7;
    function r(m) { seed = (seed * 16807) % 2147483647; return seed % m; }
    g.fillStyle = color;
    while (n--) g.fillRect(r(c.width), r(c.height), 1, 1);
  }
  function scene() {
    var root = document.documentElement, el = document.createElement("div");
    el.className = "scene";
    el.appendChild(document.createElement("div"));
    document.body.prepend(el);
    var s = document.createElement("canvas");
    s.width = 96; s.height = 48;
    dots(s, 22, "rgba(0,0,0,.2)");
    dots(s, 14, "rgba(255,255,255,.35)");
    root.style.setProperty("--specks", "url(" + s.toDataURL() + ")");
    var icons = (root.dataset.motif || "").match(/\p{Extended_Pictographic}\ufe0f?/gu) || [];
    var t = document.createElement("canvas"), g = t.getContext("2d"), left = icons.length;
    t.width = t.height = 72;
    icons.forEach(function (e, i) {
      var img = new Image();
      img.onload = function () {
        g.drawImage(img, i * 36 + 4, i * 36 + 4);
        if (--left) return;
        if (root.dataset.scene === "pac-man") {
          g.globalCompositeOperation = "source-in";
          g.fillStyle = "#6f78ff";
          g.fillRect(0, 0, 72, 72);
        }
        root.style.setProperty("--motif", "url(" + t.toDataURL() + ")");
      };
      img.src = sprite(e);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    scene();
    scan(document.body);
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var el = m.target.nodeType === 3 ? m.target.parentElement : m.target;
        if (el) paint(el);
        m.addedNodes.forEach(scan);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  });

  window.Retro = {
    FONT: FONT,
    pixelate: pixelate,
    crunch: crunch,
    onFont: function (fn) { fontReady.then(fn); },
  };
})();
