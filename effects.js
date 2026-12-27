/* AXEAVI - liquid glass extras: light/dark switch, XP scroll bar, yellow cursor glow, pixel sparks */

(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- light / dark switch (light stays the default) ---------- */
  var KEY = "axeavi-theme";
  var btn = doc.getElementById("theme-btn");
  var meta = doc.querySelector('meta[name="theme-color"]');

  function applyTheme(dark, save) {
    root.classList.toggle("dark", dark);
    if (btn) {
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
      btn.setAttribute("aria-label", dark ? "Turn light mode on" : "Turn dark mode on");
    }
    if (meta) meta.setAttribute("content", dark ? "#141017" : "#fbf4f1");
    if (save) {
      try {
        window.localStorage.setItem(KEY, dark ? "dark" : "light");
      } catch (err) {
        /* storage blocked: not important */
      }
    }
  }

  applyTheme(root.classList.contains("dark"), false);

  if (btn) {
    btn.addEventListener("click", function () {
      applyTheme(!root.classList.contains("dark"), true);
    });
  }

  /* ---------- Minecraft experience bar: fills as you scroll ---------- */
  var xpFill = doc.getElementById("xp-fill");
  if (xpFill) {
    var onXp = function () {
      var room = doc.documentElement.scrollHeight - window.innerHeight;
      var part = room > 0 ? (window.pageYOffset || 0) / room : 0;
      if (part < 0) part = 0;
      if (part > 1) part = 1;
      xpFill.style.width = (part * 100).toFixed(2) + "%";
    };
    window.addEventListener("scroll", onXp, { passive: true });
    window.addEventListener("resize", onXp);
    onXp();
  }

  /* ---------- yellow glowing cursor + pixel sparks (mouse only) ---------- */
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (!fine || reduceMotion) return;

  var glow = doc.createElement("div");
  glow.className = "cursor-glow";
  glow.setAttribute("aria-hidden", "true");
  var ring = doc.createElement("div");
  ring.className = "cursor-ring";
  ring.setAttribute("aria-hidden", "true");
  doc.body.appendChild(glow);
  doc.body.appendChild(ring);

  var tx = -100, ty = -100, gx = -100, gy = -100, rx = -100, ry = -100;
  var shown = false;

  window.addEventListener(
    "pointermove",
    function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        gx = rx = tx;
        gy = ry = ty;
        glow.style.opacity = "1";
        ring.style.opacity = "1";
      }
      var over =
        !!(e.target && e.target.closest && e.target.closest("a,button,.row-link,.switch-btn,input,summary"));
      ring.classList.toggle("is-hover", over);
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      sparks(e.clientX, e.clientY);
    },
    { passive: true }
  );

  function tick() {
    gx += (tx - gx) * 0.16;
    gy += (ty - gy) * 0.16;
    rx += (tx - rx) * 0.42;
    ry += (ty - ry) * 0.42;
    glow.style.transform = "translate3d(" + gx.toFixed(1) + "px," + gy.toFixed(1) + "px,0)";
    ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
    window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);

  var COLORS = ["#ffd633", "#ffd633", "#ea0f58", "#ffffff"];

  function sparks(x, y) {
    for (var i = 0; i < 7; i++) {
      (function (i) {
        var s = doc.createElement("i");
        s.className = "spark";
        s.style.left = x + "px";
        s.style.top = y + "px";
        s.style.background = COLORS[i % COLORS.length];
        var angle = (Math.PI * 2 * i) / 7 + Math.random() * 0.6;
        var dist = 26 + Math.random() * 26;
        s.style.setProperty("--dx", Math.round(Math.cos(angle) * dist) + "px");
        s.style.setProperty("--dy", Math.round(Math.sin(angle) * dist) + "px");
        s.style.setProperty("--rot", Math.round(Math.random() * 180 - 90) + "deg");
        doc.body.appendChild(s);
        window.setTimeout(function () {
          if (s.parentNode) s.parentNode.removeChild(s);
        }, 650);
      })(i);
    }
  }
})();
