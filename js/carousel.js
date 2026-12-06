/* ==========================================================================
   Carrusel reutilizable — un solo componente para Juego («Ocho colores,
   ocho estilos») y Desarrollo («Paleta y recursos gráficos»).

   Marcado mínimo:
     <div class="carousel" data-carousel aria-label="...">
       <div class="carousel__viewport">
         <div class="carousel__track">
           <div class="carousel__slide">…</div>
           <div class="carousel__slide">…</div>
         </div>
       </div>
     </div>

   Opciones (atributos data-*):
     data-loop="false"      desactiva el loop infinito (por defecto: activo)
     data-duration="450"    duración de la transición en ms
   Flechas ‹ ›, dots, swipe táctil y teclado (← →) se generan solos. Sin autoplay.
   ========================================================================== */
(function () {
  "use strict";

  var SWIPE_THRESHOLD = 50; // px

  function Carousel(root) {
    this.root = root;
    this.viewport = root.querySelector(".carousel__viewport");
    this.track = root.querySelector(".carousel__track");
    this.slides = Array.prototype.slice.call(this.track.children);
    this.count = this.slides.length;
    this.loop = root.getAttribute("data-loop") !== "false" && this.count > 1;
    this.duration = parseInt(root.getAttribute("data-duration") || "450", 10);
    this.index = 0;     // índice real (0..count-1)
    this.pos = 0;       // posición en la pista (incluye clones)
    this.busy = false;
    this.build();
  }

  Carousel.prototype.build = function () {
    var self = this;
    var label = this.root.getAttribute("aria-label") || "Carrusel";
    this.root.setAttribute("role", "region");
    this.root.setAttribute("aria-roledescription", "carrusel");
    if (!this.root.hasAttribute("tabindex")) this.root.setAttribute("tabindex", "0");
    this.track.style.transitionDuration = this.duration + "ms";

    this.slides.forEach(function (s, i) {
      s.setAttribute("role", "group");
      s.setAttribute("aria-roledescription", "diapositiva");
      s.setAttribute("aria-label", (i + 1) + " de " + self.count);
    });

    if (this.loop) {
      var first = this.slides[0].cloneNode(true);
      var last = this.slides[this.count - 1].cloneNode(true);
      [first, last].forEach(function (c) {
        c.setAttribute("aria-hidden", "true");
        c.setAttribute("data-clone", "");
        c.removeAttribute("aria-label");
        c.inert = true;
        c.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });
      });
      this.track.appendChild(first);
      this.track.insertBefore(last, this.slides[0]);
      this.pos = 1;
    }

    // Controles
    var controls = document.createElement("div");
    controls.className = "carousel__controls";
    this.prevBtn = this.makeArrow("‹", "Anterior · " + label, -1);
    this.nextBtn = this.makeArrow("›", "Siguiente · " + label, 1);
    this.dots = document.createElement("div");
    this.dots.className = "carousel__dots";
    this.dotButtons = this.slides.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "carousel__dot";
      b.setAttribute("aria-label", "Ir a la diapositiva " + (i + 1) + " de " + self.count);
      b.addEventListener("click", function () { self.goTo(i); });
      self.dots.appendChild(b);
      return b;
    });
    controls.appendChild(this.prevBtn);
    controls.appendChild(this.dots);
    controls.appendChild(this.nextBtn);
    this.root.appendChild(controls);

    // Región viva para lectores de pantalla
    this.live = document.createElement("p");
    this.live.className = "sr-only";
    this.live.setAttribute("aria-live", "polite");
    this.root.appendChild(this.live);

    this.track.addEventListener("transitionend", function (e) {
      if (e.target === self.track && e.propertyName === "transform") self.onSettled();
    });
    this.root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); self.step(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); self.step(1); }
    });
    this.bindSwipe();
    this.render(false);
  };

  Carousel.prototype.makeArrow = function (glyph, label, dir) {
    var self = this;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "carousel__arrow carousel__arrow--" + (dir < 0 ? "prev" : "next");
    b.setAttribute("aria-label", label);
    b.innerHTML = '<span aria-hidden="true">' + glyph + "</span>";
    b.addEventListener("click", function () { self.step(dir); });
    return b;
  };

  Carousel.prototype.setTransform = function (offsetPx, animate) {
    this.track.classList.toggle("is-jumping", !animate);
    var x = "calc(" + (-this.pos * 100) + "% + " + (offsetPx || 0) + "px)";
    this.track.style.transform = "translate3d(" + x + ",0,0)";
  };

  Carousel.prototype.render = function (animate) {
    var self = this;
    this.setTransform(0, animate);
    Array.prototype.forEach.call(this.track.children, function (s) {
      if (s.hasAttribute("data-clone")) return;
      var real = self.slides.indexOf(s);
      var active = real === self.index;
      s.setAttribute("aria-hidden", active ? "false" : "true");
      s.inert = !active;
    });
    this.dotButtons.forEach(function (b, i) {
      if (i === self.index) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    if (!this.loop) {
      this.prevBtn.disabled = this.index === 0;
      this.nextBtn.disabled = this.index === this.count - 1;
    }
    this.live.textContent = "Diapositiva " + (this.index + 1) + " de " + this.count;
    if (!animate) this.busy = false;
  };

  Carousel.prototype.step = function (dir) {
    if (this.busy || this.count < 2) return;
    if (!this.loop) {
      var t = this.index + dir;
      if (t < 0 || t >= this.count) { this.render(true); return; }
      return this.goTo(t);
    }
    this.busy = true;
    this.pos += dir;
    this.index = (this.index + dir + this.count) % this.count;
    this.render(true);
    if (this.reducedMotion()) this.onSettled();
  };

  Carousel.prototype.goTo = function (i) {
    if (this.busy || i === this.index) return;
    this.busy = true;
    this.index = i;
    this.pos = this.loop ? i + 1 : i;
    this.render(true);
    if (this.reducedMotion()) this.onSettled();
  };

  Carousel.prototype.onSettled = function () {
    if (this.loop) {
      if (this.pos === 0) { this.pos = this.count; this.setTransform(0, false); }
      else if (this.pos === this.count + 1) { this.pos = 1; this.setTransform(0, false); }
      // fuerza el reflow para que el salto sin transición no se anime
      void this.track.offsetWidth;
    }
    this.busy = false;
  };

  Carousel.prototype.reducedMotion = function () {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };

  Carousel.prototype.bindSwipe = function () {
    var self = this, startX = 0, startY = 0, dx = 0, dragging = false, decided = false, horizontal = false;
    var vp = this.viewport;

    vp.addEventListener("pointerdown", function (e) {
      if (self.busy || (e.pointerType === "mouse" && e.button !== 0)) return;
      dragging = true; decided = false; horizontal = false;
      startX = e.clientX; startY = e.clientY; dx = 0;
    });
    vp.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var mx = e.clientX - startX, my = e.clientY - startY;
      if (!decided && (Math.abs(mx) > 6 || Math.abs(my) > 6)) {
        decided = true;
        horizontal = Math.abs(mx) > Math.abs(my);
        if (horizontal) {
          vp.setPointerCapture(e.pointerId);
          self.track.classList.add("is-dragging");
        } else { dragging = false; }
      }
      if (horizontal) { dx = mx; self.setTransform(dx, false); }
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      self.track.classList.remove("is-dragging");
      if (!horizontal) return;
      if (Math.abs(dx) > SWIPE_THRESHOLD) self.step(dx < 0 ? 1 : -1);
      else self.setTransform(0, true);
    }
    vp.addEventListener("pointerup", end);
    vp.addEventListener("pointercancel", end);
    // Evita que un arrastre dispare clics en enlaces/imágenes
    vp.addEventListener("click", function (e) { if (Math.abs(dx) > 6) { e.preventDefault(); e.stopPropagation(); dx = 0; } }, true);
    vp.addEventListener("dragstart", function (e) { e.preventDefault(); });
  };

  document.querySelectorAll("[data-carousel]").forEach(function (el) { new Carousel(el); });
  window.OilCrisisCarousel = Carousel;
})();
