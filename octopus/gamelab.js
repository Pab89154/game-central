// A small stand-in for Code.org Game Lab: just the commands game.js uses.
// Everything runs at 30 frames a second on a 400 x 400 canvas, like Game Lab.

var ANIMATIONS = {
  "Endscreen": { file: "Endscreen", w: 196, h: 200, frames: 24, delay: 4, loop: false },
  "Badending": { file: "Badending", w: 196, h: 200, frames: 10, delay: 3, loop: false },
  "Endscreen2": { file: "Endscreen2", w: 196, h: 200, frames: 1, delay: 12, loop: true },
  "octopusL": { file: "octopusL", w: 55, h: 56, frames: 1, delay: 12, loop: true },
  "octopusfallL": { file: "octopusfallL", w: 48, h: 51, frames: 1, delay: 10, loop: true },
  "octopusfallR": { file: "octopusfallR", w: 48, h: 51, frames: 1, delay: 12, loop: true },
  "octopusLskid": { file: "octopusLskid", w: 55, h: 56, frames: 1, delay: 12, loop: false },
  "octopusRskid": { file: "octopusRskid", w: 55, h: 56, frames: 1, delay: 12, loop: false },
  "octopusR": { file: "octopusR", w: 55, h: 56, frames: 1, delay: 12, loop: true },
  "octopusjumpL": { file: "octopusjumpL", w: 55, h: 64, frames: 4, delay: 2, loop: true },
  "octopusjumpR": { file: "octopusjumpR", w: 55, h: 64, frames: 4, delay: 2, loop: true },
  "sharkleft": { file: "sharkleft", w: 80, h: 36, frames: 7, delay: 4, loop: true },
  "sharkright": { file: "sharkright", w: 80, h: 36, frames: 7, delay: 4, loop: true },
  "sharkdown": { file: "sharkdown", w: 36, h: 80, frames: 7, delay: 4, loop: true },
  "sharkup": { file: "sharkup", w: 36, h: 80, frames: 7, delay: 4, loop: true },
  "sunglasses": { file: "sunglasses", w: 39, h: 17, frames: 1, delay: 12, loop: true },
  "bubbles": { file: "bubbles", w: 27, h: 42, frames: 5, delay: 5, loop: true },
  "bonus": { file: "bonus", w: 85, h: 62, frames: 16, delay: 4, loop: false },
  "restart1": { file: "restart1", w: 100, h: 100, frames: 1, delay: 12, loop: true },
  "restart2": { file: "restart2", w: 100, h: 100, frames: 1, delay: 12, loop: true },
  "bigboyL": { file: "bigboyL", w: 88, h: 72, frames: 2, delay: 12, loop: true },
  "bigboyR": { file: "bigboyR", w: 88, h: 72, frames: 2, delay: 12, loop: true },
  "startscreen": { file: "startscreen", w: 400, h: 400, frames: 2, delay: 12, loop: true },
  "ink": { file: "ink", w: 100, h: 100, frames: 8, delay: 1, loop: true },
  "inkjar": { file: "inkjar", w: 40, h: 47, frames: 1, delay: 12, loop: true },
  "inklevel1": { file: "inklevel1", w: 100, h: 100, frames: 2, delay: 12, loop: true },
  "inklevel2": { file: "inklevel2", w: 100, h: 100, frames: 1, delay: 12, loop: true },
  "inklevel3": { file: "inklevel3", w: 100, h: 100, frames: 1, delay: 12, loop: true },
  "inklevel4": { file: "inklevel4", w: 100, h: 100, frames: 1, delay: 12, loop: true },
  "inklevel5": { file: "inklevel5", w: 100, h: 100, frames: 1, delay: 12, loop: true },
  "inklevel0": { file: "inklevel0", w: 100, h: 100, frames: 1, delay: 12, loop: true },
  "5": { file: "five", w: 30, h: 35, frames: 21, delay: 4, loop: false },
  "frame": { file: "frame", w: 142, h: 142, frames: 1, delay: 12, loop: true },
};

var gameLab = (function () {
  var SIZE = 400;
  var STEP = 1000 / 30;
  var canvas = document.getElementById("c");
  var ctx = canvas.getContext("2d");
  var statusLine = document.getElementById("status");
  var sprites = [];
  var held = {};      // keys down now
  var pressed = {};   // keys that went down since the last frame
  var mouse = { x: -1, y: -1, down: false, wentUp: false };
  var fontSize = 12;
  var fontName = "sans-serif";

  function fitCanvas() {
    var ratio = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    var shown = canvas.clientWidth || SIZE;
    canvas.width = canvas.height = Math.round(shown * ratio);
    ctx.setTransform(canvas.width / SIZE, 0, 0, canvas.height / SIZE, 0, 0);
    ctx.imageSmoothingEnabled = false; // keep the pixel art sharp
  }

  function Sprite(x, y) {
    this.x = x;
    this.y = y;
    this.velocityX = 0;
    this.velocityY = 0;
    this.rotation = 0;
    this.rotationSpeed = 0;
    this.scale = 1;
    this.bounciness = 1;
    this.visible = true;
    this.animation = null;
    this.animationTime = 0;
    this.collider = null;
  }

  Sprite.prototype.setAnimation = function (name) {
    if (!ANIMATIONS[name]) throw new Error("No animation called " + name);
    if (this.animation === name) return;
    this.animation = name;
    this.animationTime = 0;
  };

  Sprite.prototype.setCollider = function (type, x, y, w, h) {
    this.collider = { x: x, y: y, w: w, h: h };
  };

  Sprite.prototype.box = function () {
    var a = ANIMATIONS[this.animation];
    var c = this.collider || { x: 0, y: 0, w: a.w, h: a.h };
    var cx = this.x + c.x * this.scale;
    var cy = this.y + c.y * this.scale;
    var hw = (c.w * this.scale) / 2;
    var hh = (c.h * this.scale) / 2;
    return { cx: cx, cy: cy, hw: hw, hh: hh };
  };

  Sprite.prototype.isTouching = function (other) {
    var a = this.box();
    var b = other.box();
    return Math.abs(a.cx - b.cx) < a.hw + b.hw && Math.abs(a.cy - b.cy) < a.hh + b.hh;
  };

  // Push this sprite out of the other one and bounce; the other is not moved.
  Sprite.prototype.bounceOff = function (other) {
    if (!this.isTouching(other)) return;
    var a = this.box();
    var b = other.box();
    var overlapX = a.hw + b.hw - Math.abs(a.cx - b.cx);
    var overlapY = a.hh + b.hh - Math.abs(a.cy - b.cy);
    var side;
    var speed;
    if (overlapX < overlapY) {
      side = a.cx < b.cx ? -1 : 1;
      this.x += side * overlapX;
      speed = this.velocityX - other.velocityX;
      if (speed * side < 0) this.velocityX = other.velocityX - speed * this.bounciness;
    } else {
      side = a.cy < b.cy ? -1 : 1;
      this.y += side * overlapY;
      speed = this.velocityY - other.velocityY;
      if (speed * side < 0) this.velocityY = other.velocityY - speed * this.bounciness;
    }
  };

  Sprite.prototype.draw = function () {
    var a = ANIMATIONS[this.animation];
    if (!this.visible || !a) return;
    var frame = Math.floor(this.animationTime / a.delay);
    frame = a.loop ? frame % a.frames : Math.min(frame, a.frames - 1);
    var columns = Math.floor(a.image.naturalWidth / a.w);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.scale(this.scale, this.scale);
    ctx.drawImage(
      a.image,
      (frame % columns) * a.w, Math.floor(frame / columns) * a.h, a.w, a.h,
      -a.w / 2, -a.h / 2, a.w, a.h
    );
    ctx.restore();
  };

  Sprite.prototype.update = function () {
    this.x += this.velocityX;
    this.y += this.velocityY;
    this.rotation += this.rotationSpeed;
    this.animationTime++;
  };

  // The commands game.js calls
  window.createSprite = function (x, y) {
    var s = new Sprite(x, y);
    sprites.push(s);
    return s;
  };
  window.drawSprites = function () {
    sprites.forEach(function (s) { s.draw(); });
  };
  window.randomNumber = function (min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };
  window.keyDown = function (key) { return !!(held[key] || pressed[key]); };
  window.keyWentDown = function (key) { return !!pressed[key]; };
  window.mouseWentUp = function () { return mouse.wentUp; };
  window.mouseIsOver = function (s) {
    var b = s.box();
    return Math.abs(mouse.x - b.cx) < b.hw && Math.abs(mouse.y - b.cy) < b.hh;
  };
  window.mousePressedOver = function (s) { return mouse.down && mouseIsOver(s); };
  window.rgb = function (r, g, b) { return "rgb(" + r + "," + g + "," + b + ")"; };
  window.background = function (color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.restore();
  };
  window.fill = function (color) { ctx.fillStyle = color; };
  window.textSize = function (size) { fontSize = size; };
  window.textFont = function (name) { fontName = name; };
  window.text = function (words, x, y) {
    ctx.font = fontSize + "px " + fontName + ', "Comic Sans MS", cursive';
    ctx.fillText(words, x, y);
  };

  // Keyboard
  var KEYS = {
    Space: "space", ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
    Enter: "enter", NumpadEnter: "enter",
  };
  function press(key) {
    if (!held[key]) pressed[key] = true;
    held[key] = true;
  }
  function release(key) { held[key] = false; }
  function releaseAll() { held = {}; mouse.down = false; }

  // Leave the keyboard alone while someone is using a form or another button
  function busyElsewhere(e) {
    return !!(e.target.closest && e.target.closest("input, textarea, select, button, a, .feedback-overlay"));
  }
  document.addEventListener("keydown", function (e) {
    var key = KEYS[e.code];
    if (!key || busyElsewhere(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    if (!e.repeat) press(key);
  });
  document.addEventListener("keyup", function (e) {
    if (KEYS[e.code]) release(KEYS[e.code]);
  });
  window.addEventListener("blur", releaseAll);

  // On-screen buttons for phones and tablets
  document.querySelectorAll("[data-key]").forEach(function (button) {
    var key = button.getAttribute("data-key");
    button.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      press(key);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
      button.addEventListener(type, function () { release(key); });
    });
    button.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  });

  // Mouse and touch on the picture
  function moveMouse(e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * SIZE;
    mouse.y = ((e.clientY - r.top) / r.height) * SIZE;
  }
  canvas.addEventListener("pointermove", moveMouse);
  canvas.addEventListener("pointerdown", function (e) {
    moveMouse(e);
    mouse.down = true;
    if (cover.visible) pressed.space = true; // tap to start
  });
  window.addEventListener("pointerup", function (e) {
    if (!mouse.down) return;
    moveMouse(e);
    mouse.down = false;
    mouse.wentUp = true;
  });
  window.addEventListener("pointercancel", function () { mouse.down = false; });

  function step() {
    draw();
    sprites.forEach(function (s) { s.update(); });
    var message = cover.visible ? "Press Space or tap the picture to start"
      : restart.visible ? "Game over! Press Restart" : "Grab the sunglasses!";
    if (statusLine.textContent !== message) statusLine.textContent = message;
    pressed = {};
    mouse.wentUp = false;
  }

  var last = 0;
  var waiting = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    var passed = Math.min(now - last, 100); // no jump after a hidden tab
    last = now;
    // Pause while the feedback, bug or admin window is open
    if (document.querySelector(".feedback-overlay.open")) return;
    waiting += passed;
    while (waiting >= STEP) {
      waiting -= STEP;
      step();
    }
  }

  function start() {
    var names = Object.keys(ANIMATIONS);
    Promise.all(names.map(function (name) {
      return new Promise(function (resolve, reject) {
        var image = new Image();
        image.onload = resolve;
        image.onerror = function () { reject(new Error(name)); };
        image.src = "img/" + ANIMATIONS[name].file + ".png";
        ANIMATIONS[name].image = image;
      });
    })).then(function () {
      fitCanvas();
      window.addEventListener("resize", fitCanvas);
      last = performance.now();
      requestAnimationFrame(loop);
    }, function () {
      statusLine.textContent = "The pictures did not load. Please refresh the page.";
    });
  }

  return { start: start };
})();
