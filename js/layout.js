/* ==========================================================================
   Header y footer compartidos por las 6 páginas.
   Cada página declara <header class="site-header" data-page="..."> y
   <footer class="site-footer">; este script los rellena (funciona también
   abriendo los HTML con file://, sin servidor).
   ========================================================================== */
(function () {
  "use strict";

  var PAGES = [
    { id: "inicio", label: "Inicio", href: "index.html" },
    { id: "juego", label: "Juego", href: "juego.html" },
    { id: "galeria", label: "Galería", href: "galeria.html" },
    { id: "desarrollo", label: "Desarrollo", href: "desarrollo.html" },
    { id: "equipo", label: "Equipo", href: "equipo.html" }
  ];
  var DESCARGAS = { id: "descargas", label: "Descargar", href: "descargas.html" };

  var UNITY_ICON =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
    '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="m3.3 7 8.7 5 8.7-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M12 22V12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function current(id, page) { return id === page ? ' aria-current="page"' : ""; }

  function renderHeader(header) {
    var page = header.getAttribute("data-page") || "";
    var items = PAGES.map(function (p) {
      return '<li class="site-nav__item site-nav__item--' + p.id + '">' +
        '<a class="site-nav__link" href="' + p.href + '"' + current(p.id, page) + ">" + p.label + "</a></li>";
    }).join("");
    items += '<li class="site-nav__item site-nav__item--descargas">' +
      '<a class="site-nav__link site-nav__link--descargar" href="' + DESCARGAS.href + '"' +
      current(DESCARGAS.id, page) + ">" + DESCARGAS.label + "</a></li>";

    header.innerHTML =
      '<div class="site-header__bar">' +
        '<a class="site-header__logo" href="index.html" aria-label="Oil Crisis, ir al inicio">' +
          '<img src="assets/img/logo.png" alt="Oil Crisis" width="195" height="45">' +
        "</a>" +
        '<div class="site-header__actions">' +
          '<a class="site-header__cta" href="descargas.html">Descargar</a>' +
          '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Abrir menú">' +
            '<span class="menu-toggle__bars" aria-hidden="true"><span></span><span></span><span></span></span>' +
          "</button>" +
        "</div>" +
        '<nav class="site-nav" id="site-nav" aria-label="Navegación principal">' +
          '<ul class="site-nav__list">' + items + "</ul>" +
          '<p class="site-nav__hint">La página activa se resalta en verde.</p>' +
        "</nav>" +
      "</div>";

    var toggle = header.querySelector(".menu-toggle");
    var nav = header.querySelector(".site-nav");
    var mq = window.matchMedia("(min-width: 1024px)");

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    }
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    mq.addEventListener("change", function () { setOpen(false); });
  }

  function renderFooter(footer) {
    footer.innerHTML =
      '<div class="site-footer__inner">' +
        '<div class="site-footer__brand">' +
          '<img src="assets/img/logo.png" alt="Oil Crisis" width="256" height="59" loading="lazy">' +
          '<p class="site-footer__tagline">Dos pilotos. Las últimas reservas.</p>' +
          '<p class="site-footer__claim">El destino de Kromia está en tus manos.</p>' +
        "</div>" +
        '<hr class="site-footer__divider">' +
        '<div class="site-footer__cols">' +
          '<nav class="site-footer__col" aria-labelledby="ft-explora"><h2 id="ft-explora">Explora</h2><ul>' +
            '<li><a href="index.html">Inicio</a></li><li><a href="juego.html">Juego</a></li><li><a href="galeria.html">Galería</a></li>' +
          "</ul></nav>" +
          '<nav class="site-footer__col" aria-labelledby="ft-proyecto"><h2 id="ft-proyecto">Proyecto</h2><ul>' +
            '<li><a href="desarrollo.html">Desarrollo</a></li><li><a href="equipo.html">Equipo</a></li><li><a href="descargas.html">Descarga</a></li>' +
          "</ul></nav>" +
          '<div class="site-footer__made">' +
            '<hr class="site-footer__divider">' +
            "<h2>Creado con</h2>" +
            '<p class="site-footer__unity">' + UNITY_ICON + "<span>Unity</span></p>" +
            "<p>Proyecto académico UNAD</p>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<p class="site-footer__copy">' +
        '<span class="is-desktop">© 2026 Oil Crisis · Todos los derechos reservados.</span>' +
        '<span class="is-mobile">© 2026 · Equipo Oil Crisis</span>' +
      "</p>";
  }

  var header = document.querySelector(".site-header");
  var footer = document.querySelector(".site-footer");
  if (header) renderHeader(header);
  if (footer) renderFooter(footer);
})();
