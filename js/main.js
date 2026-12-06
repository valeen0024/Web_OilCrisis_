/* ==========================================================================
   Interacciones de página: botón DESCARGAR, visor de galería y FAQ.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Botón DESCARGAR: estado «presionado» también en pantallas táctiles ---------- */
  document.querySelectorAll(".btn-descargar").forEach(function (btn) {
    function on() { if (btn.getAttribute("aria-disabled") !== "true") btn.classList.add("is-pressing"); }
    btn.addEventListener("click", function (e) { if (btn.getAttribute("aria-disabled") === "true") e.preventDefault(); });
    function off() { btn.classList.remove("is-pressing"); }
    btn.addEventListener("pointerdown", on);
    ["pointerup", "pointercancel", "pointerleave", "blur"].forEach(function (ev) { btn.addEventListener(ev, off); });
    btn.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") on(); });
    btn.addEventListener("keyup", off);
  });

  /* ---------- Preguntas frecuentes (acordeón) ---------- */
  document.querySelectorAll(".faq__q").forEach(function (q) {
    var panel = document.getElementById(q.getAttribute("aria-controls"));
    var icon = q.querySelector(".faq__icon");
    q.addEventListener("click", function () {
      var open = q.getAttribute("aria-expanded") === "true";
      q.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
      if (icon) icon.textContent = open ? "+" : "−";
    });
  });

  /* ---------- Visor ampliado de la galería ---------- */
  var visor = document.getElementById("visor");
  if (visor && typeof visor.showModal === "function") {
    var thumbs = Array.prototype.slice.call(document.querySelectorAll("[data-visor]"));
    var img = visor.querySelector(".visor__img");
    var caption = visor.querySelector(".visor__caption");
    var count = visor.querySelector(".visor__count");
    var total = parseInt(visor.getAttribute("data-total") || thumbs.length, 10);
    var index = 0, lastFocus = null, startX = 0;

    var video = visor.querySelector(".visor__video");

    function stopVideo() {
      if (!video) return;
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.hidden = true;
    }

    function show(i) {
      index = (i + thumbs.length) % thumbs.length;
      var t = thumbs[index];
      var isVideo = t.getAttribute("data-type") === "video" && video;
      if (isVideo) {
        img.hidden = true;
        video.hidden = false;
        video.src = t.getAttribute("data-visor");
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
        caption.textContent = t.getAttribute("data-caption") || "Video";
      } else {
        stopVideo();
        img.hidden = false;
        img.src = t.getAttribute("data-visor");
        img.alt = t.querySelector("img").alt;
        caption.textContent = t.getAttribute("data-caption") || img.alt;
      }
      count.textContent = (index + 1) + " / " + total;
    }
    thumbs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        lastFocus = t;
        show(i);
        visor.showModal();
        document.body.classList.add("nav-open");
      });
    });
    visor.querySelector(".visor__close").addEventListener("click", function () { visor.close(); });
    visor.querySelector(".visor__nav--prev").addEventListener("click", function () { show(index - 1); });
    visor.querySelector(".visor__nav--next").addEventListener("click", function () { show(index + 1); });
    visor.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    });
    visor.addEventListener("click", function (e) { if (e.target === visor) visor.close(); });
    visor.addEventListener("close", function () {
      document.body.classList.remove("nav-open");
      stopVideo();
      if (lastFocus) lastFocus.focus();
    });
    visor.addEventListener("pointerdown", function (e) { startX = e.clientX; });
    visor.addEventListener("pointerup", function (e) {
      var dx = e.clientX - startX;
      if (e.target === video) return;
      if (Math.abs(dx) > 60 && e.pointerType !== "mouse") show(index + (dx < 0 ? 1 : -1));
    });
  }
})();
