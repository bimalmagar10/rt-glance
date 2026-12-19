/* RT-Glance project page: scroll reveal, counters, method stepper, latency chart, carousel.
   Plain JavaScript, no dependencies. Every number comes from the paper. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function all(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  /* run fn once when node scrolls into view */
  function whenSeen(node, fn) {
    var observer = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { observer.disconnect(); fn(); }
    }, { threshold: 0.25 });
    observer.observe(node);
  }

  /* reading progress */
  var progress = document.querySelector(".progress");
  window.addEventListener("scroll", function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  }, { passive: true });

  /* reveal */
  all(".reveal").forEach(function (node) { whenSeen(node, function () { node.classList.add("in"); }); });

  /* count up: <b data-count="81" data-suffix=" ms"> */
  all("[data-count]").forEach(function (node) {
    var target = parseFloat(node.dataset.count), decimals = (node.dataset.count.split(".")[1] || "").length;
    var suffix = node.dataset.suffix || "";
    if (calm) { return; }
    node.textContent = (0).toFixed(decimals) + suffix;
    whenSeen(node, function () {
      var start = performance.now();
      (function tick(now) {
        var x = Math.min((now - start) / 1200, 1), eased = 1 - Math.pow(1 - x, 3);
        node.textContent = (target * eased).toFixed(decimals) + suffix;
        if (x < 1) { requestAnimationFrame(tick); }
      })(start);
    });
  });

  /* a row of buttons where exactly one is pressed; auto-advances until the visitor picks one */
  function picker(buttons, show, seconds) {
    var current = 0, timer = null;
    function select(i) {
      current = i;
      buttons.forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === i)); });
      show(i);
    }
    buttons.forEach(function (b, i) {
      b.addEventListener("click", function () { clearInterval(timer); select(i); });
    });
    select(0);
    if (seconds && !calm) {
      whenSeen(buttons[0], function () {
        timer = setInterval(function () { select((current + 1) % buttons.length); }, seconds * 1000);
      });
    }
  }

  /* method stepper: the highlight box moves over the system figure (fractions of the image) */
  var SPOTS = [[0.021, 0.156, 0.201, 0.441], [0.209, 0.156, 0.389, 0.441], [0.397, 0.156, 0.577, 0.441],
               [0.585, 0.156, 0.765, 0.441], [0.773, 0.156, 0.953, 0.441], [0.008, 0.538, 0.907, 0.905]];
  var spot = document.querySelector(".spot");
  picker(all(".steps button"), function (i) {
    var s = SPOTS[i];
    spot.style.left = s[0] * 100 + "%"; spot.style.top = s[1] * 100 + "%";
    spot.style.width = (s[2] - s[0]) * 100 + "%"; spot.style.height = (s[3] - s[1]) * 100 + "%";
  }, 3.5);

  /* latency chart: [latency in ms, ADE in m] for original, FlashDrive, RT-Glance */
  var MODELS = [[[830, 1.73], [172, 1.62], [81, 1.80]], [[979, 1.50], [174, 1.51], [82, 1.47]]];
  var NAMES = ["Alpamayo-R1", "Alpamayo 1.5"], SCALE = 1200;  /* leaves room for the "979 ms" label inside the track */
  var rows = all(".bar").slice(0, 3), seen = false, model = 0;  /* the fourth .bar holds the deadline line */
  function draw() {
    rows.forEach(function (row, k) {
      var value = MODELS[model][k], width = seen ? value[0] / SCALE * 100 : 0;
      row.querySelector(".fill").style.width = width + "%";
      var label = row.querySelector("i");
      label.style.left = Math.max(width, k === 2 ? 100 / SCALE * 100 : 0) + "%";  /* keep 81 ms clear of the deadline line */
      label.textContent = value[0] + " ms";
      row.querySelector("em").textContent = "ADE " + value[1].toFixed(2) + " m";
    });
    rows[0].querySelector("span").textContent = NAMES[model];
  }
  picker(all(".toggle button"), function (i) { model = i; draw(); });
  whenSeen(document.querySelector(".chart"), function () { seen = true; draw(); });

  /* carousel of refreshed tokens */
  var slides = all(".slide");
  picker(all(".dots button"), function (i) {
    slides.forEach(function (s, k) { s.classList.toggle("on", k === i); });
  }, 4);

  /* copy BibTeX */
  document.querySelector(".copy").addEventListener("click", function (event) {
    navigator.clipboard.writeText(document.getElementById("bib").textContent).then(function () {
      event.target.textContent = "Copied";
      setTimeout(function () { event.target.textContent = "Copy"; }, 1500);
    });
  });
})();
