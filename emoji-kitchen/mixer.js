// Draws two emojis blended into one picture. Works offline: it only uses the device's own emoji font.
var EmojiMixer = (function () {
  var S = 240;

  // kind: "face" (has its own face), "food" (a body that can wear a face), "magic" (changes the other emoji).
  // x/y: where a face sits on a food, as a fraction of the picture.
  var INFO = {
    "😀": { kind: "face", adj: "Happy", noun: "Smiley" },
    "😋": { kind: "face", adj: "Yummy", noun: "Taster" },
    "🐶": { kind: "face", adj: "Puppy", noun: "Dog" },
    "🐱": { kind: "face", adj: "Kitty", noun: "Cat" },
    "🐷": { kind: "face", adj: "Piggy", noun: "Pig" },
    "🐮": { kind: "face", adj: "Moo", noun: "Cow" },
    "🐔": { kind: "face", adj: "Clucky", noun: "Chicken" },
    "🐰": { kind: "face", adj: "Bunny", noun: "Rabbit" },
    "🦊": { kind: "face", adj: "Foxy", noun: "Fox" },
    "🐼": { kind: "face", adj: "Panda", noun: "Panda" },
    "🐙": { kind: "face", adj: "Wiggly", noun: "Octopus" },
    "🦄": { kind: "face", adj: "Magical", noun: "Unicorn" },
    "🐵": { kind: "face", adj: "Cheeky", noun: "Monkey" },
    "🍕": { kind: "food", adj: "Cheesy", noun: "Pizza", color: "#ffb52e", x: 0.5, y: 0.47 },
    "🍔": { kind: "food", adj: "Burger", noun: "Burger", color: "#d98a3d", x: 0.5, y: 0.5 },
    "🍎": { kind: "food", adj: "Apple", noun: "Apple", color: "#e0242f", x: 0.5, y: 0.58 },
    "🍓": { kind: "food", adj: "Berry", noun: "Strawberry", color: "#f0304a", x: 0.5, y: 0.52 },
    "🍌": { kind: "food", adj: "Banana", noun: "Banana", color: "#ffd83a", x: 0.5, y: 0.55 },
    "🥑": { kind: "food", adj: "Avo", noun: "Avocado", color: "#a9c84a", x: 0.5, y: 0.56 },
    "🌶️": { kind: "food", adj: "Spicy", noun: "Pepper", color: "#e8262a", x: 0.5, y: 0.5 },
    "🌈": { kind: "magic", adj: "Rainbow", noun: "Rainbow" },
    "🎵": { kind: "magic", adj: "Musical", noun: "Song" },
    "🔥": { kind: "magic", adj: "Fiery", noun: "Flame", color: "#ff7a1a", x: 0.5, y: 0.64 },
    "❤️": { kind: "magic", adj: "Lovely", noun: "Heart", color: "#ff2d55", x: 0.5, y: 0.47 },
    "⭐": { kind: "magic", adj: "Starry", noun: "Star", color: "#ffc928", x: 0.5, y: 0.54 },
    "💧": { kind: "magic", adj: "Splashy", noun: "Drop", color: "#38a8ff", x: 0.5, y: 0.63 }
  };
  var ORDER = Object.keys(INFO);
  // When two magic emojis meet, the one listed first does the changing.
  var MAGIC = ["🌈", "🎵", "🔥", "❤️", "⭐", "💧"];

  function layer() {
    var c = document.createElement("canvas");
    c.width = c.height = S;
    return c;
  }

  // One emoji, centered and scaled so it fills the given size on every device's emoji font.
  function sprite(emoji, size) {
    var c = layer(), g = c.getContext("2d");
    g.font = "100px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
    var m = g.measureText(emoji);
    var l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight;
    var a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
    var k = size / Math.max(l + r, a + d, 1);
    g.translate(S / 2, S / 2);
    g.scale(k, k);
    g.fillText(emoji, (l - r) / 2, (a - d) / 2);
    g.setTransform(1, 0, 0, 1, 0, 0);
    return c;
  }

  function tint(c, color, amount) {
    var g = c.getContext("2d");
    g.save();
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = amount;
    g.fillStyle = color;
    g.fillRect(0, 0, S, S);
    g.restore();
    return c;
  }

  function keepOnly(c, paint) {
    var g = c.getContext("2d");
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "destination-in";
    paint(g);
    g.restore();
    return c;
  }

  function softEdge(c, size) {
    return keepOnly(c, function (g) {
      var f = g.createRadialGradient(S / 2, S / 2, size * 0.36, S / 2, S / 2, size * 0.56);
      f.addColorStop(0, "#000");
      f.addColorStop(1, "transparent");
      g.fillStyle = f;
      g.fillRect(0, 0, S, S);
    });
  }

  function halfFade(c, x0, y0, x1, y1) {
    return keepOnly(c, function (g) {
      var f = g.createLinearGradient(x0, y0, x1, y1);
      f.addColorStop(0, "transparent");
      f.addColorStop(1, "#000");
      g.fillStyle = f;
      g.fillRect(0, 0, S, S);
    });
  }

  function drawCuteFace(g, x, y, s) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    [-24, 24].forEach(function (ex) {
      g.fillStyle = "#fff";
      g.beginPath(); g.arc(ex, -6, 15, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#2a1a14";
      g.beginPath(); g.arc(ex, -5, 10.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff";
      g.beginPath(); g.arc(ex + 4, -9, 4, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,110,150,.6)";
      g.beginPath(); g.ellipse(ex * 1.75, 15, 9, 6, 0, 0, Math.PI * 2); g.fill();
    });
    g.lineCap = "round";
    [["#fff", 10], ["#2a1a14", 5]].forEach(function (p) {
      g.strokeStyle = p[0];
      g.lineWidth = p[1];
      g.beginPath(); g.arc(0, 8, 12, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    });
    g.restore();
  }

  // Put one emoji's face into the body of another, taking on some of its color.
  function wear(g, face, body) {
    var b = INFO[body];
    g.drawImage(sprite(body, 226), 0, 0);
    var f = softEdge(tint(sprite(face, 128), b.color, 0.22), 128);
    g.drawImage(f, (b.x - 0.5) * S, (b.y - 0.5) * S);
  }

  function mixFaces(g, a, b) {
    g.drawImage(sprite(a, 220), 0, 0);
    var right = layer(), rg = right.getContext("2d");
    var cut = halfFade(sprite(a, 220), S * 0.56, 0, S * 0.44, 0);
    rg.drawImage(halfFade(sprite(b, 220), S * 0.44, 0, S * 0.56, 0), 0, 0);
    g.clearRect(0, 0, S, S);
    g.globalCompositeOperation = "lighter";
    g.drawImage(cut, 0, 0);
    g.drawImage(right, 0, 0);
    g.globalCompositeOperation = "source-over";
  }

  function mixFoods(g, a, b) {
    g.drawImage(tint(sprite(a, 226), INFO[b].color, 0.18), 0, 0);
    // The second food's skin fills the lower half of the first food's shape.
    var skin = layer(), sg = skin.getContext("2d");
    sg.translate(S / 2, S / 2);
    sg.scale(1.7, 1.7);
    sg.drawImage(sprite(b, 226), -S / 2, -S / 2);
    halfFade(skin, S * 0.42, S * 0.42, S * 0.6, S * 0.6);
    g.globalCompositeOperation = "source-atop";
    g.drawImage(skin, 0, 0);
    g.globalCompositeOperation = "source-over";
    drawCuteFace(g, INFO[a].x * S, INFO[a].y * S, 0.9);
  }

  function addFaceIfNeeded(g, e, scale) {
    var i = INFO[e];
    if (i.kind === "face") return;
    var x = i.x || 0.5, y = i.y || 0.5;
    drawCuteFace(g, S / 2 + (x - 0.5) * S * scale, S / 2 + (y - 0.5) * S * scale, 0.9 * scale);
  }

  function addMagic(g, magic, e) {
    var hasOwnFace = INFO[e].kind === "face";
    if (magic === "🌈") {
      var c = sprite(e, 226), cg = c.getContext("2d");
      var f = cg.createLinearGradient(0, S * 0.08, 0, S * 0.92);
      ["#ff3b3b", "#ff9d1f", "#ffe92e", "#3ddc5b", "#2f9bff", "#a24bff"].forEach(function (col, i, all) {
        f.addColorStop(i / (all.length - 1), col);
      });
      cg.globalCompositeOperation = "color";
      cg.fillStyle = f;
      cg.fillRect(0, 0, S, S);
      cg.globalCompositeOperation = "source-over";
      keepOnly(c, function (k) { k.drawImage(sprite(e, 226), 0, 0); });
      tint(c, f, 0.38);
      g.drawImage(c, 0, 0);
      addFaceIfNeeded(g, e, 1);
    } else if (magic === "🎵") {
      g.drawImage(sprite(e, 176), 0, 10);
      g.save();
      g.translate(0, 10);
      addFaceIfNeeded(g, e, 0.78);
      g.restore();
      g.strokeStyle = "#8a2be2";
      g.lineWidth = 13;
      g.beginPath(); g.arc(S / 2, 128, 92, Math.PI, 0); g.stroke();
      g.fillStyle = "#00d9ff";
      [28, S - 28].forEach(function (x) {
        g.beginPath(); g.ellipse(x, 136, 17, 29, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      });
    } else if (magic === "🔥") {
      g.drawImage(sprite("🔥", 236), 0, 0);
      var hot = sprite(e, 148);
      var heat = hot.getContext("2d").createLinearGradient(0, S * 0.3, 0, S * 0.82);
      heat.addColorStop(0, "rgba(255,120,0,0)");
      heat.addColorStop(1, "rgba(255,70,0,.75)");
      tint(hot, heat, 1);
      g.drawImage(hot, 0, 34);
      g.save();
      g.translate(0, 34);
      addFaceIfNeeded(g, e, 0.65);
      g.restore();
    } else if (hasOwnFace) {
      wear(g, e, magic);
    } else {
      // Heart, star or drop shape, filled with the other emoji's look.
      g.drawImage(sprite(magic, 230), 0, 0);
      var fill = layer(), fg = fill.getContext("2d");
      fg.translate(S / 2, S / 2);
      fg.scale(1.5, 1.5);
      fg.drawImage(sprite(e, 226), -S / 2, -S / 2);
      g.globalCompositeOperation = "source-atop";
      g.globalAlpha = 0.72;
      g.drawImage(fill, 0, 0);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      drawCuteFace(g, INFO[magic].x * S, INFO[magic].y * S, 0.9);
    }
  }

  function drawCrown(g) {
    g.fillStyle = "#ffd21f";
    g.strokeStyle = "#c98a00";
    g.lineWidth = 5;
    g.lineJoin = "round";
    g.beginPath();
    [[72, 66], [62, 14], [96, 38], [120, 6], [144, 38], [178, 14], [168, 66]].forEach(function (p) { g.lineTo(p[0], p[1]); });
    g.closePath(); g.fill(); g.stroke();
    ["#ff2daa", "#00d9ff", "#39ff14"].forEach(function (c, i) {
      g.fillStyle = c;
      g.beginPath(); g.arc(94 + i * 26, 53, 6, 0, Math.PI * 2); g.fill();
    });
  }

  // Which emoji plays which part. The same pair always gives the same picture, in either order.
  function plan(a, b) {
    var p = [a, b].sort(function (x, y) { return ORDER.indexOf(x) - ORDER.indexOf(y); });
    var m = p.filter(function (e) { return INFO[e].kind === "magic"; });
    if (m.length === 2) p.sort(function (x, y) { return MAGIC.indexOf(y) - MAGIC.indexOf(x); });
    return { first: p[0], second: p[1], magic: m.length > 0 };
  }

  function draw(a, b) {
    var c = layer(), g = c.getContext("2d"), p = plan(a, b);
    if (a === b) {
      g.drawImage(sprite(a, 184), 0, 26);
      g.save();
      g.translate(0, 26);
      addFaceIfNeeded(g, a, 0.8);
      g.restore();
      drawCrown(g);
    } else if (p.magic) addMagic(g, p.second, p.first);
    else if (INFO[p.second].kind === "face") mixFaces(g, p.first, p.second);
    else if (INFO[p.first].kind === "face") wear(g, p.first, p.second);
    else mixFoods(g, p.first, p.second);
    return c.toDataURL("image/png");
  }

  function name(a, b) {
    if (a === b) return "Royal " + INFO[a].noun;
    var p = plan(a, b);
    return p.magic ? INFO[p.second].adj + " " + INFO[p.first].noun : INFO[p.first].adj + " " + INFO[p.second].noun;
  }

  return { draw: draw, name: name };
})();
