/* AXEAVI - 3D Minecraft skin viewer (uses skinview3d from a CDN) */

(function () {
  "use strict";

  var doc = document;
  var canvas = doc.getElementById("skin-canvas");
  var stage = doc.getElementById("skin-stage");
  var fallback = doc.getElementById("skin-fallback");
  var note = fallback ? fallback.querySelector("[data-skin-note]") : null;
  var spinBtn = doc.getElementById("skin-spin");
  var walkBtn = doc.getElementById("skin-walk");
  var runBtn = doc.getElementById("skin-run");
  if (!canvas) return;

  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fail(message) {
    if (stage) stage.classList.add("is-failed");
    if (fallback) fallback.hidden = false;
    if (note && message) note.textContent = message;
  }

  var CDN = "https://cdn.jsdelivr.net/npm/skinview3d@3.0.0/bundles/skinview3d.bundle.js";
  var SKIN_URL = "skin.png?v=1";

  var script = doc.createElement("script");
  script.src = CDN;
  script.async = true;
  script.onerror = function () {
    fail("The 3D viewer could not load. Check the internet connection.");
  };
  script.onload = start;
  doc.head.appendChild(script);

  function start() {
    var sv = window.skinview3d;
    if (!sv) {
      fail("The 3D viewer could not load.");
      return;
    }

    var viewer;
    try {
      viewer = new sv.SkinViewer({ canvas: canvas, width: 600, height: 640 });
    } catch (err) {
      fail("The 3D viewer could not start in this browser.");
      return;
    }

    viewer.fov = 40;
    viewer.autoRotate = !reduceMotion;
    viewer.autoRotateSpeed = 0.7;
    viewer.animation = new sv.IdleAnimation();
    viewer.controls.enableZoom = false;
    viewer.controls.enablePan = false;
    viewer.controls.enableRotate = true;
    viewer.controls.enableDamping = true;
    viewer.controls.dampingFactor = 0.08;
    viewer.controls.rotateSpeed = 1.1;

    viewer
      .loadSkin(SKIN_URL)
      .then(function () {
        if (stage) stage.classList.add("is-ready");
      })
      .catch(function () {
        fail("The skin picture is not added yet.");
      });

    var anims = {
      idle: new sv.IdleAnimation(),
      walk: new sv.WalkingAnimation(),
      run: new sv.RunningAnimation()
    };

    function setPressed(button, on) {
      if (!button) return;
      button.classList.toggle("is-on", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    }

    if (spinBtn) {
      setPressed(spinBtn, viewer.autoRotate);
      spinBtn.addEventListener("click", function () {
        viewer.autoRotate = !viewer.autoRotate;
        setPressed(spinBtn, viewer.autoRotate);
      });
    }

    function pickAnim(button, key) {
      if (!button) return;
      button.addEventListener("click", function () {
        var on = !button.classList.contains("is-on");
        if (on) {
          viewer.animation = anims[key];
          setPressed(walkBtn, key === "walk");
          setPressed(runBtn, key === "run");
        } else {
          viewer.animation = anims.idle;
          setPressed(button, false);
        }
      });
    }

    pickAnim(walkBtn, "walk");
    pickAnim(runBtn, "run");
    setPressed(walkBtn, false);
    setPressed(runBtn, false);
  }
})();
