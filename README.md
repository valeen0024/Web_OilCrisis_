# Oil Crisis · Sitio web

Sitio estático (HTML + CSS + JavaScript sin dependencias) construido desde el diseño de Figma de *Oil Crisis*.

## Cómo abrirlo

- **Directo:** doble clic en `index.html`. Todo funciona desde `file://` (header y footer se inyectan con JS, sin `fetch`).
- **Con servidor local (recomendado para los videos):** desde la carpeta del proyecto, cualquier servidor estático, por ejemplo:
  - VS Code → extensión *Live Server* → "Open with Live Server".
  - `npx serve .` o `python -m http.server 5173`.

## Estructura

```
/index.html        Inicio
/juego.html        Juego
/galeria.html      Galería
/desarrollo.html   Desarrollo
/equipo.html       Equipo
/descargas.html    Descargas
/assets/img/       Imágenes exportadas de Figma (PNG / JPG)
/assets/video/     Videos (MP4)
/assets/fonts/     Montserrat (TTF, local)
/css/base.css      Tokens, tipografía, header, footer, botones, video, carrusel
/css/pages.css     Estilos por página (mobile-first)
/js/layout.js      Header y footer compartidos (se inyectan en las 6 páginas)
/js/carousel.js    Componente de carrusel reutilizable
/js/main.js        Botón de descarga animado, FAQ y visor de la galería
```

## Botón «Descargar» animado

Marcado (Inicio y Juego):

```html
<a class="btn-descargar" href="descargas.html" aria-label="Descargar Oil Crisis">
  <img class="is-normal"   src="assets/img/btn-descargar-normal.png" alt="">
  <img class="is-neon"     src="assets/img/btn-descargar-neon.png" alt="">
  <img class="is-pressed"  src="assets/img/btn-descargar-presionado.png" alt="">
  <img class="is-disabled" src="assets/img/btn-descargar-desactivado.png" alt="">
</a>
```

Las cuatro imágenes son los estados ocultos del componente de Figma, apilados. El CSS cambia su opacidad:

| Estado | Disparador | Imagen visible | Transformación |
|---|---|---|---|
| Normal | reposo | `is-normal` | — |
| Neón retro | `:hover` y `:focus-visible` | `is-neon` (fade) | `scale(--dl-scale-hover)` |
| Presionado | `:active` o clase `.is-pressing` (la pone `main.js` con puntero, Enter o Espacio) | `is-pressed` | `scale(--dl-scale-press)` |
| Desactivado | `aria-disabled="true"` (no se usa hoy) | `is-disabled` | sin interacción |

**Para editar la animación**, cambia las variables en `css/base.css` (regla `.btn-descargar`):

```css
.btn-descargar {
  --dl-dur: 250ms;                          /* duración del fade y del escalado */
  --dl-ease: cubic-bezier(0.4, 0, 0.2, 1);  /* curva */
  --dl-scale-hover: 1.04;                   /* escala en hover/foco */
  --dl-scale-press: 0.97;                   /* escala al presionar */
}
```

También puedes sobrescribirlas en un botón concreto: `style="--dl-dur:400ms"`. Con `prefers-reduced-motion` las transiciones se anulan.

## Carrusel reutilizable

Un único componente (`js/carousel.js`) sirve a **Juego → «Ocho colores, ocho estilos»** y a **Desarrollo → «Paleta y recursos»**. Se inicializa solo en todo elemento con `data-carousel`:

```html
<div class="carousel" data-carousel aria-label="Karts disponibles">
  <div class="carousel__viewport">
    <div class="carousel__track">
      <div class="carousel__slide"> … contenido de la diapositiva 1 … </div>
      <div class="carousel__slide"> … contenido de la diapositiva 2 … </div>
    </div>
  </div>
</div>
```

- **Añadir o quitar diapositivas:** agrega o elimina `.carousel__slide`. Las flechas, los puntos y el loop se generan solos.
- **Opciones (atributos):**
  - `data-loop="false"` desactiva el loop infinito (por defecto está activo).
  - `data-duration="600"` cambia la duración de la transición en ms (por defecto 450).
- **Interacción:** flechas ‹ ›, puntos, teclado (← → con el foco dentro), swipe táctil o con ratón (umbral 50 px). Sin autoplay.
- **Accesibilidad:** `role="region"` con `aria-roledescription="carrusel"`; las diapositivas ocultas se marcan `aria-hidden` e `inert`; una región `aria-live` anuncia «Diapositiva N de M».
- **Loop infinito:** se clonan la primera y la última diapositiva (los clones son `inert`). Al terminar la transición sobre un clon se salta sin animación a la real.
- **Estilos:** `.carousel*` en `css/base.css` (flechas, puntos, transición `translateX`).
- **Uso desde JS:** `new window.OilCrisisCarousel(elemento)`.

## Videos

| Página | Ubicación | Archivo | Póster |
|---|---|---|---|
| Inicio | Sección «Tráiler», dentro del marco | `assets/video/trailer-oil-crisis.mp4` | `portada-oil-crisis.jpg` |
| Juego | Junto a «Sinopsis» (etiqueta *Gameplay*) | `assets/video/trailer-oil-crisis.mp4` (**el mismo archivo, no se duplica**) | `portada-oil-crisis.jpg` |
| Galería | Rectángulo 12 de la cuadrícula | `assets/video/jugabilidad.mp4` | `galeria-08.jpg` |
| Desarrollo | Junto a «Introducción» | `assets/video/video-tarea-3.mp4` | `desarrollo-hero.jpg` |

Todos usan `<video controls preload="none" playsinline poster="…">` dentro de un contenedor 16:9 responsivo (`.video`).

## Decisiones técnicas

1. **Mobile-first** con puntos de quiebre en **768 px** (tablet), **1024 px** (header y layout de escritorio; entre 768 y 1023 el menú de 5 enlaces más el botón no cabía) y **1440 px** (ancho del lienzo de Figma; el contenido se centra a 1200 px).
2. **Header y footer compartidos:** se escriben una sola vez en `js/layout.js` y se inyectan en `<header class="site-header" data-page="…">` y `<footer class="site-footer">`. El enlace de la página actual recibe `aria-current="page"`. En móvil, el menú hamburguesa tiene `aria-expanded`/`aria-controls`, se cierra con Esc y mueve el foco.
3. **Tipografía «Super Mario 256»:** la fuente no tiene licencia web disponible, así que los títulos y las etiquetas de botón con esa fuente se exportaron de Figma como **PNG @2x** (`t-*.png`, `lbl-*.png`, `txt-*.png`), recortados y con `alt` igual al texto. Para cambiar un título hay que reexportarlo desde Figma. La variable `--ts` escala los títulos: 0.64 en móvil, 0.8 en tablet y 1 en escritorio.
4. **Montserrat** va en local (`assets/fonts`). **Roboto Mono** (nombres de scripts en Desarrollo) se carga de Google Fonts; sin internet cae a `monospace`.
5. **Tokens de diseño** en `:root` de `base.css`: `--azul-fondo #001838`, `--verde-marca #99F902`, `--verde-borde #41AF0A`, `--amarillo #FFD21F`, etc. Las tarjetas verdes combinan color, textura (`textura-tarjeta.png` al 30 %) y borde de 2 px.
6. **Accesibilidad:** enlace «Saltar al contenido», foco visible amarillo (`:focus-visible`), `alt` descriptivos (vacíos en las imágenes decorativas de los héroes, cuyo texto va en un `h1` oculto), FAQ con `aria-expanded`, visor de galería con `<dialog>` modal (Esc, flechas y swipe) y `prefers-reduced-motion` respetado.
7. **Rendimiento:** `loading="lazy"` en las imágenes bajo el pliegue, `width`/`height` explícitos para evitar saltos de layout, y videos con `preload="none"`.
8. **Footer:** se usa el color del componente maestro (`#0a1a36`). Algunas instancias de Figma tenían overrides (`#14315a` / `#001838`), que se unificaron.

## Pendientes de contenido (no estaban en el diseño)

- **Descargas → FAQ:** «¿Funciona en mi equipo?» y «¿Cómo reporto un error?» no tienen respuesta en Figma. Hoy muestran «Respuesta pendiente.» (busca `TODO` en `descargas.html`).
- **Descargas → botones:** «Descargar para Windows» y «Jugar en la web» apuntan a anclas temporales (`#descargar-windows`, `#jugar-web`). Reemplaza el `href` por las URLs reales.
- **Descargas → instalación:** las tres tarjetas muestran el recuadro «Captura paso N» del diseño; sustitúyelo por las capturas cuando existan.
- Los datos `Tamaño: 000 MB` y `v0.0.0 / v0.0.1` se copiaron tal cual del diseño.
- **Videos:** pesan 30 MB (jugabilidad), 86 MB (tráiler) y 220 MB (Tarea 3). Para publicar en web conviene recomprimirlos (por ejemplo con HandBrake, H.264 a 720p y CRF 26) manteniendo los mismos nombres de archivo.

## Lista de assets

Exportados desde Figma (imágenes) o copiados de los archivos originales (videos y fuentes). Columna *Página*: dónde se usa cada archivo.

| Archivo | Formato | Peso | Página |
|---|---|---|---|
| `assets/fonts/Montserrat-Black.ttf` | TTF | 193 KB | Todas (CSS) |
| `assets/fonts/Montserrat-BlackItalic.ttf` | TTF | 198 KB | Todas (CSS) |
| `assets/fonts/Montserrat-Bold.ttf` | TTF | 193 KB | Todas (CSS) |
| `assets/fonts/Montserrat-ExtraBold.ttf` | TTF | 194 KB | Todas (CSS) |
| `assets/fonts/Montserrat-ExtraBoldItalic.ttf` | TTF | 198 KB | Todas (CSS) |
| `assets/fonts/Montserrat-Medium.ttf` | TTF | 193 KB | Todas (CSS) |
| `assets/fonts/Montserrat-Regular.ttf` | TTF | 193 KB | Todas (CSS) |
| `assets/img/arte-final.jpg` | JPG | 446 KB | Desarrollo |
| `assets/img/avatar-1.png` | PNG | 269 KB | Inicio |
| `assets/img/avatar-2.png` | PNG | 346 KB | Inicio |
| `assets/img/boceto.jpg` | JPG | 377 KB | Desarrollo |
| `assets/img/btn-descargar-desactivado.png` | PNG | 85 KB | Inicio, Juego |
| `assets/img/btn-descargar-neon.png` | PNG | 115 KB | Inicio, Juego |
| `assets/img/btn-descargar-normal.png` | PNG | 94 KB | Inicio, Juego |
| `assets/img/btn-descargar-presionado.png` | PNG | 92 KB | Inicio, Juego |
| `assets/img/conceptualizacion-banner.jpg` | JPG | 389 KB | Desarrollo |
| `assets/img/controles.jpg` | JPG | 1.1 MB | Juego |
| `assets/img/creadora-evenli.png` | PNG | 246 KB | Equipo |
| `assets/img/creadora-valentina.png` | PNG | 241 KB | Equipo |
| `assets/img/desarrollo-hero.jpg` | JPG | 1.4 MB | Desarrollo |
| `assets/img/descarga-hero.jpg` | JPG | 1.3 MB | Descargas |
| `assets/img/en-el-juego.jpg` | JPG | 356 KB | Desarrollo |
| `assets/img/equipo-contacto-bg.jpg` | JPG | 1.6 MB | Todas (CSS) |
| `assets/img/equipo-hero.jpg` | JPG | 1.5 MB | Equipo |
| `assets/img/evo-escenarios-antes.jpg` | JPG | 193 KB | Desarrollo |
| `assets/img/evo-escenarios-despues.jpg` | JPG | 172 KB | Desarrollo |
| `assets/img/evo-hud-antes.jpg` | JPG | 134 KB | Desarrollo |
| `assets/img/evo-hud-despues.jpg` | JPG | 148 KB | Desarrollo |
| `assets/img/evo-personajes-antes.jpg` | JPG | 197 KB | Desarrollo |
| `assets/img/evo-personajes-despues.jpg` | JPG | 251 KB | Desarrollo |
| `assets/img/fase2-1.jpg` | JPG | 414 KB | Desarrollo |
| `assets/img/fase2-2.jpg` | JPG | 311 KB | Desarrollo |
| `assets/img/fase2-3.jpg` | JPG | 371 KB | Desarrollo |
| `assets/img/fase3-1.jpg` | JPG | 518 KB | Desarrollo |
| `assets/img/fase3-2.jpg` | JPG | 426 KB | Desarrollo |
| `assets/img/fase3-3.jpg` | JPG | 184 KB | Desarrollo |
| `assets/img/final-1.jpg` | JPG | 545 KB | Desarrollo |
| `assets/img/final-2.jpg` | JPG | 433 KB | Desarrollo |
| `assets/img/final-3.jpg` | JPG | 310 KB | Desarrollo |
| `assets/img/galeria-01.jpg` | JPG | 544 KB | Galería |
| `assets/img/galeria-02.jpg` | JPG | 495 KB | Galería |
| `assets/img/galeria-03.jpg` | JPG | 569 KB | Galería |
| `assets/img/galeria-04.jpg` | JPG | 541 KB | Galería |
| `assets/img/galeria-05.jpg` | JPG | 385 KB | Galería |
| `assets/img/galeria-06.jpg` | JPG | 464 KB | Galería |
| `assets/img/galeria-07.jpg` | JPG | 375 KB | Galería |
| `assets/img/galeria-08.jpg` | JPG | 439 KB | Galería |
| `assets/img/galeria-09.jpg` | JPG | 439 KB | Galería |
| `assets/img/galeria-10.jpg` | JPG | 428 KB | Galería |
| `assets/img/galeria-11.jpg` | JPG | 421 KB | Galería |
| `assets/img/galeria-hero.jpg` | JPG | 1.4 MB | Galería |
| `assets/img/home-hero.jpg` | JPG | 1.9 MB | Inicio |
| `assets/img/home-juego-bg.jpg` | JPG | 628 KB | Todas (CSS) |
| `assets/img/home-kart-verde.png` | PNG | 1.5 MB | Inicio |
| `assets/img/home-meta-bg.jpg` | JPG | 1.8 MB | Todas (CSS) |
| `assets/img/home-nivel-1.png` | PNG | 571 KB | Inicio |
| `assets/img/home-nivel-2.png` | PNG | 576 KB | Inicio |
| `assets/img/home-nivel-3.png` | PNG | 577 KB | Inicio |
| `assets/img/home-niveles-bg.jpg` | JPG | 159 KB | Todas (CSS) |
| `assets/img/icono-play.png` | PNG | 3 KB | Inicio |
| `assets/img/juego-cta-bg.jpg` | JPG | 1.4 MB | Todas (CSS) |
| `assets/img/juego-hero.jpg` | JPG | 1.2 MB | Juego |
| `assets/img/kart-amarillo.jpg` | JPG | 160 KB | Juego |
| `assets/img/kart-azul-claro.jpg` | JPG | 158 KB | Juego |
| `assets/img/kart-azul.jpg` | JPG | 162 KB | Juego |
| `assets/img/kart-gris.jpg` | JPG | 158 KB | Juego |
| `assets/img/kart-naranja.jpg` | JPG | 162 KB | Juego |
| `assets/img/kart-rojo.jpg` | JPG | 162 KB | Juego |
| `assets/img/kart-verde-pistacho.jpg` | JPG | 158 KB | Juego |
| `assets/img/kart-verde.jpg` | JPG | 161 KB | Juego |
| `assets/img/lbl-descargar-windows.png` | PNG | 11 KB | Descargas |
| `assets/img/lbl-descargar.png` | PNG | 5 KB | Juego |
| `assets/img/lbl-descubre-el-juego.png` | PNG | 7 KB | Desarrollo |
| `assets/img/lbl-jugar-web.png` | PNG | 5 KB | Descargas |
| `assets/img/lbl-ver.png` | PNG | 2 KB | Galería |
| `assets/img/linea-de-tiempo.png` | PNG | 64 KB | Desarrollo |
| `assets/img/logo-chatgpt.png` | PNG | 13 KB | Desarrollo |
| `assets/img/logo-clickup.png` | PNG | 15 KB | Desarrollo |
| `assets/img/logo-figma.png` | PNG | 8 KB | Desarrollo |
| `assets/img/logo-freesound.png` | PNG | 11 KB | Desarrollo |
| `assets/img/logo-github.png` | PNG | 9 KB | Desarrollo |
| `assets/img/logo-illustrator.png` | PNG | 4 KB | Desarrollo |
| `assets/img/logo-photoshop.png` | PNG | 5 KB | Desarrollo |
| `assets/img/logo-premiere.png` | PNG | 3 KB | Desarrollo |
| `assets/img/logo-unity.png` | PNG | 14 KB | Desarrollo |
| `assets/img/logo-vscode.png` | PNG | 8 KB | Desarrollo |
| `assets/img/logo.png` | PNG | 49 KB | Desarrollo, Descargas, Equipo, Galería, Inicio, Juego, Todas (header/footer) |
| `assets/img/marco-video.png` | PNG | 29 KB | Inicio |
| `assets/img/mec-aparicion-aleatoria.png` | PNG | 59 KB | Juego |
| `assets/img/mec-bidones.png` | PNG | 48 KB | Juego |
| `assets/img/mec-cambio-carril.png` | PNG | 61 KB | Juego |
| `assets/img/mec-combustible.png` | PNG | 62 KB | Juego |
| `assets/img/mec-manchas-aceite.png` | PNG | 54 KB | Juego |
| `assets/img/mec-turbo.png` | PNG | 60 KB | Juego |
| `assets/img/obj-1.png` | PNG | 206 KB | Juego |
| `assets/img/obj-2.png` | PNG | 227 KB | Juego |
| `assets/img/obj-3.png` | PNG | 289 KB | Juego |
| `assets/img/obj-4.png` | PNG | 268 KB | Juego |
| `assets/img/portada-oil-crisis.jpg` | JPG | 683 KB | Descargas, Inicio, Juego |
| `assets/img/proto-1.jpg` | JPG | 227 KB | Desarrollo |
| `assets/img/proto-2.jpg` | JPG | 359 KB | Desarrollo |
| `assets/img/proto-3.jpg` | JPG | 274 KB | Desarrollo |
| `assets/img/recurso-1.jpg` | JPG | 88 KB | Desarrollo |
| `assets/img/recurso-2.jpg` | JPG | 73 KB | Desarrollo |
| `assets/img/recurso-3.jpg` | JPG | 110 KB | Desarrollo |
| `assets/img/recurso-4.jpg` | JPG | 76 KB | Desarrollo |
| `assets/img/recurso-5.jpg` | JPG | 84 KB | Desarrollo |
| `assets/img/ronda-1.jpg` | JPG | 366 KB | Juego |
| `assets/img/ronda-2.jpg` | JPG | 375 KB | Juego |
| `assets/img/t-aprendizajes.png` | PNG | 15 KB | Desarrollo |
| `assets/img/t-conceptualizacion.png` | PNG | 10 KB | Desarrollo |
| `assets/img/t-contactanos.png` | PNG | 14 KB | Equipo |
| `assets/img/t-controles.png` | PNG | 7 KB | Juego |
| `assets/img/t-del-boceto-al-juego.png` | PNG | 10 KB | Desarrollo |
| `assets/img/t-del-prototipo.png` | PNG | 7 KB | Desarrollo |
| `assets/img/t-evolucion-del-juego.png` | PNG | 10 KB | Desarrollo |
| `assets/img/t-herramientas.png` | PNG | 8 KB | Desarrollo |
| `assets/img/t-instalacion.png` | PNG | 7 KB | Descargas |
| `assets/img/t-introduccion.png` | PNG | 8 KB | Desarrollo |
| `assets/img/t-la-crisis.png` | PNG | 150 KB | Inicio |
| `assets/img/t-las-creadoras.png` | PNG | 8 KB | Equipo |
| `assets/img/t-linea-de-tiempo.png` | PNG | 8 KB | Desarrollo |
| `assets/img/t-listo-para-la-carrera.png` | PNG | 118 KB | Juego |
| `assets/img/t-mecanicas-en-unity.png` | PNG | 15 KB | Desarrollo |
| `assets/img/t-mecanicas-principales.png` | PNG | 12 KB | Juego |
| `assets/img/t-momentos-de-carrera.png` | PNG | 12 KB | Galería |
| `assets/img/t-motor-creativo.png` | PNG | 14 KB | Inicio |
| `assets/img/t-narrativa.png` | PNG | 200 KB | Juego |
| `assets/img/t-no-te-lo-pierdas.png` | PNG | 13 KB | Inicio |
| `assets/img/t-objetos-del-camino.png` | PNG | 11 KB | Juego |
| `assets/img/t-ocho-colores.png` | PNG | 15 KB | Juego |
| `assets/img/t-oil-crisis.png` | PNG | 6 KB | Descargas |
| `assets/img/t-paleta.png` | PNG | 14 KB | Desarrollo |
| `assets/img/t-preguntas-frecuentes.png` | PNG | 12 KB | Descargas |
| `assets/img/t-prototipado.png` | PNG | 7 KB | Desarrollo |
| `assets/img/t-pruebas-de-jugabilidad.png` | PNG | 11 KB | Desarrollo |
| `assets/img/t-publico-objetivo.png` | PNG | 9 KB | Juego |
| `assets/img/t-quienes-somos.png` | PNG | 8 KB | Equipo |
| `assets/img/t-rondas.png` | PNG | 10 KB | Juego |
| `assets/img/t-sinopsis.png` | PNG | 5 KB | Juego |
| `assets/img/t-sobrevive.png` | PNG | 21 KB | Inicio |
| `assets/img/textura-tarjeta.png` | PNG | 1.4 MB | Todas (CSS) |
| `assets/img/txt-conoce-al-equipo.png` | PNG | 8 KB | Inicio |
| `assets/img/txt-descubre-el-juego.png` | PNG | 7 KB | Inicio |
| `assets/video/jugabilidad.mp4` | MP4 | 29.8 MB | Galería |
| `assets/video/trailer-oil-crisis.mp4` | MP4 | 85.9 MB | Inicio, Juego |
| `assets/video/video-tarea-3.mp4` | MP4 | 219.5 MB | Desarrollo |
