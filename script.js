
import * as THREE from "three";

// Lokaler ctrlz-Videoplayer blockiert waehrend der Wiedergabe Ambient-Audio.
let camouCtrlzVideoOpen = false;

/* camOu – EXPLORE GLOBE
   Five freely positioned environments
   Navigation / Video / Visuals / Compass / Modals
*/

const CONFIG = {
  radius: 3.2,
  desktopZoom: 8.2,
  mobileZoom: 8.4,
  minZoom: 6,
  maxZoom: 17,
  dragSpeed: 0.0052,
  friction: 0.86,
  visualScale: 0.78
};

// Farbwelt des camOu-Covers (Hauptglobus und Weltraum).
// Die dunkleren Türkisabstufungen dienen nur Tiefe und Lesbarkeit.
const CAMOU_THEME = Object.freeze({
  aqua: "#88C8C8",
  yellow: "#C0C47A",
  pink: "#E9C3CE",
  paper: "#FCFCFC",
  ink: "#26565D"
});

const ASSETS = {
  home: new URL("./assets/hero.jpg", import.meta.url).href,
  homeVideo: new URL("./assets/test.mp4", import.meta.url).href,
  ambientLoop: new URL("./assets/camouloop.mp3", import.meta.url).href,
  windLoop: new URL("./assets/windigecamou.mp3", import.meta.url).href,
  feather: new URL("./assets/federb3nn3t.png", import.meta.url).href,
  featherTeaser: new URL("./assets/einjungeundderwindteaserwebseite.mp3", import.meta.url).href,
  music: new URL("./assets/release.jpg", import.meta.url).href,
  visuals: new URL("./assets/visuals-04.jpg", import.meta.url).href,
  // Nur zwei Bilder; die Reihenfolge ist bewusst 04 -> 03.
  visualSlides: [
    new URL("./assets/visuals-04.jpg", import.meta.url).href,
    new URL("./assets/visuals-03.jpg", import.meta.url).href
  ],
  archive: new URL("./assets/archive.jpg", import.meta.url).href
};

const sections = [
  {
    name: "zuhause",
    eyebrow: "01 — NEW PROJECT",
    title: ["c a m O u"],
    body: ["camoufleur, camoufleuse & camouflage"],
    image: ASSETS.home
  },
  {
    name: "musik",
    eyebrow: "02 — RELEASES",
    title: ["f r a g m e n t e"],
    body: [
      "wer weist den weg?",
      "du bist der wind, er ist der wind, sie ist der wind.",
      "welche farbe trägt wohl der nächste schmetterling?",
      "federn wachsen, jeder seine eigenen. harmonieren sie?",
      "am ende bleibst nur du, noch bevor der fittich verdirbt, bevor selbst der wind ungreifbar wird.",
      "ein junge, und der wind."
    ],
    image: ASSETS.music
  },
  {
    name: "??",
    eyebrow: "03 — VISUAL WORKS",
    title: ["??"],
    body: ["???????, ???. ??!"],
    image: ASSETS.visuals
  },
  {
    name: "echo",
    eyebrow: "04 — HALL",
    title: ["echo"],
    body: [
      "du entschiedest wo mein",
      "echo zu hoeren ist"
    ],
    image: ASSETS.archive
  },
  {
    name: "kontakt",
    eyebrow: "05 — GET IN TOUCH",
    title: ["kontakt"],
    body: [
      "für anfragen oder einfach so,",
      "gib mir bisschen zeit zu antworten tho^^"
    ]
  }
];

/* =========================================
   HELPERS
========================================= */

const $ = id => document.getElementById(id);

const clamp = (v, min, max) =>
  Math.max(min, Math.min(max, v));

const lerp = (a, b, t) =>
  a + (b - a) * t;

const smooth = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

const wrapAngle = a =>
  Math.atan2(Math.sin(a), Math.cos(a));

const distance = (a, b) =>
  Math.hypot(a.x - b.x, a.y - b.y);

/* =========================================
   DOM UND THREE.JS
========================================= */

const container = $("globe");
const stage = document.querySelector(".globe-stage");
const navButtons = [
  ...document.querySelectorAll(".nav-link")
];

// Sichtbare Namen im HTML-Menue aktualisieren, ohne dessen Elemente,
// Formatierung oder die bestehenden data-section-Klickziele auszutauschen.
const CAMOU_MENU_LABELS = ["zuhause", "musik", "??", "echo", "kontakt"];
const CAMOU_OLD_MENU_LABELS = ["HOME", "MUSIC", "VISUALS", "ECHOES", "CONTACT"];

function camouRenameNavigation() {
  navButtons.forEach((button, position) => {
    const sectionIndex = Number(button.dataset.section);
    const index = Number.isInteger(sectionIndex) &&
      sectionIndex >= 0 && sectionIndex < CAMOU_MENU_LABELS.length
      ? sectionIndex : position;
    const newName = CAMOU_MENU_LABELS[index];
    if (!newName) return;

    // Nur den Beschriftungstext ersetzen. Verschachtelte Markup-Elemente
    // (z. B. Unterstreichungen) und Event-Listener bleiben unangetastet.
    const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
    let labelNode = null;
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const value = node.nodeValue.trim();
      if (value === CAMOU_OLD_MENU_LABELS[index] || value === newName) {
        labelNode = node;
        break;
      }
    }

    if (labelNode) {
      const raw = labelNode.nodeValue;
      const leading = raw.match(/^\s*/)?.[0] || "";
      const trailing = raw.match(/\s*$/)?.[0] || "";
      labelNode.nodeValue = leading + newName + trailing;
    } else {
      const label = button.querySelector("[data-nav-label], .nav-label, .nav-link-text");
      if (label) label.textContent = newName;
      else button.textContent = newName;
    }
    button.setAttribute("aria-label", newName);
  });
}

camouRenameNavigation();

/* =========================================
   MENUE-OVERLAYS / MITTIGE NAVIGATION
   Das bestehende HTML bleibt unveraendert.
========================================= */
const CAMOU_MENU_BACKGROUND = [
  // Silber-Grau mit papierweissen, organischen Aufhellungen.
  "radial-gradient(ellipse 35% 200% at 8% -10%, rgba(255,255,255,.31) 0%, rgba(255,255,255,.08) 52%, transparent 95%)",
  "radial-gradient(ellipse 37% 210% at 53% 115%, rgba(255,255,255,.25) 0%, rgba(255,255,255,.05) 52%, transparent 98%)",
  "radial-gradient(ellipse 30% 185% at 97% 7%, rgba(255,255,255,.22) 0%, transparent 88%)",
  "linear-gradient(110deg, #92999E 0%, #AEB3B7 28%, #969DA2 60%, #B1B7BA 84%, #92999E 100%)"
].join(", ");

// Nur die beiden Menueleisten und deren Navigationslinks formatieren.
// Andere Schriften, Videos oder die Textur der Kugel bleiben unberuehrt.
function camouInjectMenuStyles() {
  if (document.getElementById("camou-menu-style")) return;
  const style = document.createElement("style");
  style.id = "camou-menu-style";
  style.textContent = `
    .camou-menu-shell,
    .camou-menu-shell a,
    .camou-menu-shell button,
    .camou-menu-shell span {
      color: #FCFCFC !important;
    }
    /* Sichtbare Menuepunkte stets in Kleinschreibung zeigen,
       selbst wenn die vorhandene Seiten-CSS uppercase erzwingt. */
    .camou-menu-shell .nav-link,
    .camou-menu-shell .nav-link *,
    #current-section {
      text-transform: none !important;
    }
    .camou-menu-shell .nav-link,
    .camou-menu-shell .nav-link:link,
    .camou-menu-shell .nav-link:visited {
      color: #FCFCFC !important;
      transition: color .2s ease;
    }
    .camou-menu-shell .nav-link.active,
    .camou-menu-shell .nav-link:hover,
    .camou-menu-shell .nav-link:focus-visible {
      color: #88C8C8 !important;
      border-bottom-color: #88C8C8 !important;
    }
    .camou-menu-shell .nav-link.active::after,
    .camou-menu-shell .nav-link:hover::after,
    .camou-menu-shell .nav-link:focus-visible::after {
      background-color: #88C8C8 !important;
      border-color: #88C8C8 !important;
    }
    @media (min-width: 901px) {
      .camou-nav-centered {
        position: fixed !important;
        left: 50vw !important;
        top: var(--camou-nav-center-y, 40px) !important;
        transform: translate(-50%, -50%) !important;
        width: max-content !important;
        max-width: calc(100vw - 230px);
        margin: 0 !important;
        z-index: 50 !important;
        white-space: nowrap !important;
      }
    }
  `;
  document.head.appendChild(style);
}

function camouSetMenuBackground(bar) {
  if (!bar || bar === document.body || bar === stage) return;
  bar.classList.add("camou-menu-shell");
  bar.style.setProperty("background", CAMOU_MENU_BACKGROUND, "important");
}

function camouFindBarFrom(element, atTop) {
  // Fallback fuer Menueleisten ohne header- / footer-Tags.
  for (let node = element; node && node !== document.body; node = node.parentElement) {
    const box = node.getBoundingClientRect();
    const view = window.innerWidth;
    if (box.width < view * .76 || box.height < 35 || box.height > 150) continue;
    if (atTop && box.top >= -10 && box.top < 130) return node;
    if (!atTop && box.bottom >= window.innerHeight - 160) return node;
  }
  return null;
}

function camouRemoveTopProjectLabel(header) {
  const bar = header || camouFindBarFrom($("logo"), true);
  if (!bar) return;
  for (const node of bar.querySelectorAll("a, button, span, small, p, div")) {
    if (node.children.length && !node.matches("a, button")) continue;
    if (node.textContent.trim().toLowerCase() !== "project") continue;
    const rect = node.getBoundingClientRect();
    if (rect.top < -5 || rect.top > 175 || rect.left < window.innerWidth * .65) continue;
    (node.closest("a, button") || node).remove();
  }
}

// Das Logo wird als vorhandenes DOM-Element weiterverwendet, damit
// seine Typografie, Verlinkung und die bisherigen Klicks erhalten bleiben.
function camouRemoveLogoPeriod() {
  const logo = $("logo");
  if (!logo || !/camou\.\s*$/i.test(logo.textContent)) return;
  const walker = document.createTreeWalker(logo, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (let i = nodes.length - 1; i >= 0; i--) {
    if (!nodes[i].nodeValue.trim()) continue;
    nodes[i].nodeValue = nodes[i].nodeValue.replace(/\.([\s]*)$/, "$1");
    break;
  }
}

function camouShortenFooterCredit(footer) {
  if (!footer || !/b3nn3t/i.test(footer.textContent) ||
      !/independent artist/i.test(footer.textContent)) return;
  const walker = document.createTreeWalker(footer, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (let i = 0; i < nodes.length; i++) {
    const before = nodes[i].nodeValue;
    if (!/independent artist/i.test(before)) continue;
    nodes[i].nodeValue = before.replace(/\s*[-–—]?\s*independent artist\b/gi, "");
    // Auch bei getrennten HTML-Spans den alleinstehenden Bindestrich entfernen.
    for (let j = i - 1; j >= 0; j--) {
      if (!nodes[j].nodeValue.trim()) continue;
      nodes[j].nodeValue = nodes[j].nodeValue.replace(/\s*[-–—]\s*$/, "");
      break;
    }
  }
}

function camouFindNavGroup(header) {
  if (!header || navButtons.length < 2) return null;
  let node = navButtons[0].parentElement;
  while (node && node !== header) {
    if (navButtons.every(button => node.contains(button)) &&
        !node.contains($("logo"))) return node;
    node = node.parentElement;
  }
  return null;
}

function camouCenterNav(header) {
  const nav = camouFindNavGroup(header);
  if (!nav) return;
  nav.classList.add("camou-nav-centered");
  // Die feste Position ist unabhaengig von der Spalten-/Flexverteilung
  // des Headers. Die Hoehe folgt bei Resize/Scroll dem realen Balken.
  const rect = header.getBoundingClientRect();
  const mid = rect.top + rect.height / 2;
  document.documentElement.style.setProperty("--camou-nav-center-y", `${mid}px`);
}

function camouApplyMenuBackgrounds() {
  const header = document.querySelector(
    "body > header, header.site-header, .site-header, .topbar, .top-bar, .header-bar, #site-header"
  ) || camouFindBarFrom($("logo"), true);

  const footer = document.querySelector(
    "body > footer, footer.site-footer, .site-footer, .bottombar, .bottom-bar, .footer-bar, #site-footer"
  ) || camouFindBarFrom(
    [...document.querySelectorAll("a, span, p, div")]
      .find(el => el.children.length === 0 && el.textContent.trim().toLowerCase() === "impressum"),
    false
  );

  camouInjectMenuStyles();
  camouSetMenuBackground(header);
  camouSetMenuBackground(footer);
  camouRemoveTopProjectLabel(header);
  camouRemoveLogoPeriod();
  camouShortenFooterCredit(footer);
  camouCenterNav(header);
}

camouApplyMenuBackgrounds();
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", camouApplyMenuBackgrounds, { once: true });
}
window.addEventListener("resize", camouApplyMenuBackgrounds, { passive: true });
window.addEventListener("scroll", camouApplyMenuBackgrounds, { passive: true });

const mobile = window.matchMedia(
  "(hover: none) and (pointer: coarse)"
).matches;

const defaultZoom = mobile
  ? CONFIG.mobileZoom
  : CONFIG.desktopZoom;

for (const id of [
  "camou-motion-control",
  "compass-permission"
]) {
  document.getElementById(id)?.remove();
}

// Papieroberflaeche des Universums: farbige Abriebspuren, leichte
// Gebrauchsflecken und feines Korn. Bleibt statisch beim Drehen.
function camouCreateUsedPaperTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = CAMOU_THEME.paper;
  ctx.fillRect(0, 0, w, h);

  const smear = (x, y, rx, ry, rgb, strength, angle = 0) => {
    ctx.save();
    ctx.translate(x * w, y * h);
    ctx.rotate(angle);
    ctx.scale(rx * w, ry * h);
    const gradient = ctx.createRadialGradient(-0.10, -0.06, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(${rgb},${strength})`);
    gradient.addColorStop(0.38, `rgba(${rgb},${strength * 0.55})`);
    gradient.addColorStop(0.78, `rgba(${rgb},${strength * 0.13})`);
    gradient.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };

  // Matte, unterschiedlich geformte Papierverfaerbungen.
  smear(.07, .22, .32, .34, "237,237,222", .43, -.24); // #ededde
  smear(.91, .76, .38, .29, "237,237,222", .38,  .35);
  smear(.56, .17, .33, .20, "247,247,215", .36, -.18); // #f7f7d7
  smear(.19, .79, .34, .25, "247,247,215", .26,  .22);
  smear(.71, .46, .23, .34, "168,205,244", .22,  .42); // #a8cdf4
  smear(.32, .51, .25, .25, "168,205,244", .16, -.43);
  smear(.95, .17, .24, .27, "214,220,226", .46, -.20); // #d6dce2
  smear(.12, .54, .25, .32, "214,220,226", .35,  .35);
  smear(.53, .93, .41, .17, "237,237,222", .22, -.08);

  // Sanfte hellgraue Zeichen- und Abriebspuren neben den blauen Pigmenten.
  smear(.23, .21, .19, .13, "164,171,176", .23, -.30);
  smear(.78, .58, .16, .22, "178,182,187", .28,  .26);
  smear(.47, .87, .26, .11, "156,162,166", .21, -.18);
  smear(.90, .32, .14, .13, "188,192,196", .26,  .32);

  // Schwache, durch Verwischen entstandene Striche statt klarer Flecken.
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    smear(
      .18 + t * .49,
      .66 - .055 * Math.sin(t * 5.2) + .022 * t,
      .038 + .007 * Math.sin(i * 2.1),
      .055,
      i % 3 === 0 ? "168,205,244" : "214,220,226",
      .055 + .022 * (1 - t),
      -.27
    );
  }

  ctx.save();
  ctx.lineWidth = .75;
  ctx.strokeStyle = "rgba(168,205,244,.095)";
  ctx.beginPath();
  ctx.moveTo(w * .08, h * .43);
  ctx.bezierCurveTo(w * .20, h * .38, w * .25, h * .51, w * .42, h * .46);
  ctx.stroke();
  ctx.strokeStyle = "rgba(237,237,222,.25)";
  ctx.beginPath();
  ctx.moveTo(w * .64, h * .84);
  ctx.bezierCurveTo(w * .74, h * .77, w * .86, h * .85, w * .96, h * .81);
  ctx.stroke();
  ctx.restore();

  // Wie verwischte Pastell- oder Kreidespuren auf benutztetem Papier:
  // einzelne transparente Haarlinien, Aussetzer und lose Pigmentkoerner.
  // Feste Startzahl, damit bei jedem Laden das gleiche Bild erscheint.
  let wearSeed = 0x521AC0;
  const wearRandom = () => {
    wearSeed = (Math.imul(wearSeed, 1664525) + 1013904223) >>> 0;
    return wearSeed / 4294967296;
  };

  const wearAreas = [
    { x: .15, y: .30, spreadX: .20, spreadY: .10, angle: -.28, rgb: "214,220,226", opacity: .12 },
    { x: .79, y: .17, spreadX: .21, spreadY: .09, angle:  .42, rgb: "168,205,244", opacity: .11 },
    { x: .70, y: .84, spreadX: .25, spreadY: .08, angle: -.16, rgb: "237,237,222", opacity: .16 },
    { x: .26, y: .82, spreadX: .15, spreadY: .08, angle:  .20, rgb: "247,247,215", opacity: .13 },
    { x: .59, y: .46, spreadX: .12, spreadY: .07, angle: -.55, rgb: "214,220,226", opacity: .08 },
    { x: .26, y: .21, spreadX: .16, spreadY: .07, angle: -.34, rgb: "150,155,159", opacity: .20 },
    { x: .74, y: .61, spreadX: .17, spreadY: .10, angle:  .26, rgb: "172,178,181", opacity: .22 },
    { x: .44, y: .87, spreadX: .22, spreadY: .06, angle: -.19, rgb: "161,166,170", opacity: .19 }
  ];

  for (const area of wearAreas) {
    ctx.save();
    ctx.translate(area.x * w, area.y * h);
    ctx.rotate(area.angle);
    ctx.lineCap = "round";
    for (let k = 0; k < 82; k++) {
      const sx = (wearRandom() - .5) * area.spreadX * w * 2;
      const sy = (wearRandom() - .5) * area.spreadY * h * 2;
      const length = 4 + wearRandom() * 47;
      const dy = (wearRandom() - .5) * 8;
      ctx.strokeStyle = `rgba(${area.rgb},${area.opacity * (.15 + wearRandom() * .75)})`;
      ctx.lineWidth = .4 + wearRandom() * 2.3;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + length * .5, sy + dy * 1.8, sx + length, sy + dy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Winzige, unregelmaessige Papierfasern; keine grossen sichtbaren Punkte.
  const dustTones = ["214,220,226", "237,237,222", "168,205,244", "247,247,215", "170,174,178"];
  for (let k = 0; k < 2100; k++) {
    const px = wearRandom() * w;
    const py = wearRandom() * h;
    const shade = dustTones[Math.floor(wearRandom() * dustTones.length)];
    ctx.fillStyle = `rgba(${shade},${.035 + wearRandom() * .10})`;
    ctx.fillRect(px, py, .3 + wearRandom() * 2.2, .3 + wearRandom() * 1.1);
  }

  // Reproduzierbares, sehr feines Papierkorn (kein animiertes Rauschen).
  const image = ctx.getImageData(0, 0, w, h);
  const pixels = image.data;
  let seed = 0xC4A0F;
  for (let i = 0; i < pixels.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = ((seed >>> 16) / 65535 - .5) * 5.5;
    pixels[i] = clamp(pixels[i] + grain, 0, 255);
    pixels[i + 1] = clamp(pixels[i + 1] + grain, 0, 255);
    pixels[i + 2] = clamp(pixels[i + 2] + grain, 0, 255);
  }
  ctx.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

const scene = new THREE.Scene();
scene.background = camouCreateUsedPaperTexture();
// Dieselbe Papierfarbe auch vor dem ersten WebGL-Frame zeigen.
stage.style.backgroundColor = CAMOU_THEME.paper;
container.style.backgroundColor = CAMOU_THEME.paper;

const camera = new THREE.PerspectiveCamera(
  38,
  Math.max(1, container.clientWidth) /
    Math.max(1, container.clientHeight),
  0.1,
  100
);

let currentZoom = defaultZoom;
camera.position.z = currentZoom;

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});

renderer.setPixelRatio(
  Math.min(
    window.devicePixelRatio,
    mobile ? 1.5 : 2
  )
);

renderer.setSize(
  container.clientWidth,
  container.clientHeight
);

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

container.appendChild(renderer.domElement);
// Touch-Gesten an CAMOU übergeben
renderer.domElement.style.touchAction = "none";
stage.style.touchAction = "none";
/* =========================================
   CAMOU COSMOS
   SONNE UND ENTFERNTER PLANET
========================================= */

// Hintergrundobjekte an der Kamera befestigen.
// Dadurch bleiben sie beim Drehen der Kugel
// im Hintergrund und beeinflussen keine Navigation.

scene.add(camera);

// Erzeugt eine runde, weich beleuchtete
// Hintergrundgrafik als Three.js-Textur.
function createCosmicTexture(colors) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");

  const gradient = ctx.createRadialGradient(
    128, 128, 0,
    128, 128, 128
  );

  colors.forEach(([position, color]) => {
    gradient.addColorStop(position, color);
  });

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

// Entfernte Sonne: nun auch ein warmgelber Kern anstelle der weissen Mitte.
// Der matte Gelbton verlaeuft weich in einen transparenten Lichtschein.
const camouSunTexture = createCosmicTexture([
  [0.00, "rgba(238,218,132,1)"],
  [0.09, "rgba(245,231,170,.99)"],
  [0.17, "rgba(232,219,138,.88)"],
  [0.29, "rgba(192,196,122,.51)"],
  [0.44, "rgba(192,196,122,.22)"],
  [0.70, "rgba(192,196,122,.055)"],
  [1.00, "rgba(192,196,122,0)"]
]);

const camouSun = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: camouSunTexture,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    toneMapped: false
  })
);

// Position wird abhängig vom Bildschirm berechnet
camouSun.position.set(8, 5, -25);
camouSun.scale.set(7, 7, 1);

camouSun.renderOrder = -10;

camera.add(camouSun);


/* =========================================
   CAMOU – MINERALISCHER PLANET
========================================= */


function createRockyPlanetTexture() {
  const size = 256;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const data = image.data;

  // Der urspruengliche reproduzierbare Rauschalgorithmus.
  const hash = (x, y) => {
    let n =
      Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };

  const noise = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);

    const a =
      hash(ix, iy) * (1 - sx) + hash(ix + 1, iy) * sx;
    const b =
      hash(ix, iy + 1) * (1 - sx) +
      hash(ix + 1, iy + 1) * sx;

    return a * (1 - sy) + b * sy;
  };

  const lx = -0.48;
  const ly = 0.58;
  const lz = Math.sqrt(1 - lx * lx - ly * ly);

  // Ortskoordinaten einmal je Spalte beziehungsweise Zeile.
  const coordsX = new Float64Array(size);
  const coordsY = new Float64Array(size);
  for (let x = 0; x < size; x++) {
    coordsX[x] = (x + 0.5 - size / 2) / (size * 0.445);
  }
  for (let y = 0; y < size; y++) {
    coordsY[y] = (size / 2 - y - 0.5) / (size * 0.445);
  }

  for (let y = 0; y < size; y++) {
    const ny = coordsY[y];

    for (let x = 0; x < size; x++) {
      const nx = coordsX[x];
      const r2 = nx * nx + ny * ny;
      const i = (y * size + x) * 4;

      if (r2 >= 1) continue;

      const nz = Math.sqrt(1 - r2);
      const light = Math.max(0, nx * lx + ny * ly + nz * lz);
      const shade = 0.28 + 0.72 * light;

      const warp = noise(nx * 3.1 + 13, ny * 3.1 + 7) - 0.5;
      const u = nx + warp * 0.17;
      const v = ny - warp * 0.13;

      const large = noise(u * 5.2 + 27, v * 5.2 + 11);
      const medium = noise(u * 13.7 + 5, v * 13.7 + 19);
      const fine = noise(u * 31.3 + 21, v * 31.3 + 31);

      const mineral =
        0.58 * large + 0.30 * medium + 0.12 * fine;
      const relief = (mineral - 0.5) * 43;

      const radius = Math.sqrt(r2);
      const rimLight =
        Math.pow(1 - nz, 5) *
        Math.max(0, nx * -0.55 + ny * 0.80) * 0.16;
      const vignette =
        1 - 0.12 * Math.pow(radius, 3) + rimLight;

      data[i] = Math.max(
        0,
        Math.min(
          255,
          Math.round(
            (161 + relief + (medium - 0.5) * 16) *
            shade * vignette
          )
        )
      );
      data[i + 1] = Math.max(
        0,
        Math.min(
          255,
          Math.round(
            (122 + relief * 0.78) * shade * vignette
          )
        )
      );
      data[i + 2] = Math.max(
        0,
        Math.min(
          255,
          Math.round(
            (139 + relief * 0.96 + (large - 0.5) * 13) *
            shade * vignette
          )
        )
      );

      const edge = Math.min(1, (1 - radius) * 110);
      data[i + 3] = Math.round(255 * edge);
    }
  }

  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const camouPlanetTexture = createRockyPlanetTexture();

const camouPlanet = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: camouPlanetTexture,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    toneMapped: false
  })
);

// Position wird abhängig vom Bildschirm berechnet
camouPlanet.position.set(-8, -4.5, -25);
camouPlanet.scale.set(2.2, 2.2, 1);

camouPlanet.renderOrder = -9;

camera.add(camouPlanet);
/* =========================================
   CAMOU COSMOS
   RESPONSIVE HIMMELSKOERPER
========================================= */

function updateCosmosPositions() {

  const portrait =
    window.innerWidth <= 700 &&
    window.innerHeight > window.innerWidth;

  if (portrait) {

    // Sichtbaren Kameraausschnitt in der
    // Entfernung der Hintergrundobjekte berechnen.
    const depth = 25;

    const halfHeight =
      Math.tan(
        THREE.MathUtils.degToRad(camera.fov / 2)
      ) * depth;

    const halfWidth =
      halfHeight * camera.aspect;

    // Sonne rechts oben, ausserhalb der Kugel
camouSun.position.set(
  halfWidth * 0.65,
  halfHeight * 0.94,
  -depth
);

camouSun.scale.set(
  halfWidth * 0.85,
  halfWidth * 0.85,
  1
);

// Planet links unten, ausserhalb der Kugel
camouPlanet.position.set(
  -halfWidth * 0.65,
  -halfHeight * 0.94,
  -depth
);

camouPlanet.scale.set(
  halfWidth * 0.45,
  halfWidth * 0.45,
  1
);

  } else {

    // Bisherige Desktop-Darstellung
    camouSun.position.set(8, 5, -25);
    camouSun.scale.set(7, 7, 1);

    camouPlanet.position.set(-8, -4.5, -25);
    camouPlanet.scale.set(2.2, 2.2, 1);
  }

  sceneNeedsRender = true;
}
/* ENDE CAMOU COSMOS */
scene.add(
  new THREE.AmbientLight(0xe2f4f2, 1.15)
);

const light = new THREE.DirectionalLight(
  0xfcfcfc, 2.1
);

light.position.set(-3, 4, 5);
scene.add(light);

const rim = new THREE.PointLight(
  0x88c8c8, 24, 15
);

rim.position.set(4, -1, -3);
scene.add(rim);

// Die erprobte Szenenstruktur bleibt unveraendert.
// Den Roll-Ausgleich uebernimmt die Kamera, nicht eine zusaetzliche Kugelgruppe.
const globeGroup = new THREE.Group();
scene.add(globeGroup);

const globe = new THREE.Mesh(
  new THREE.SphereGeometry(
    CONFIG.radius, 160, 112
  ),
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.02
  })
);

globeGroup.add(globe);

const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(
    CONFIG.radius * 1.012, 96, 64
  ),
  new THREE.MeshBasicMaterial({
    color: 0x88c8c8,
    transparent: true,
    opacity: 0.055,
    side: THREE.BackSide
  })
);

globeGroup.add(atmosphere);

/* =========================================
   FREIE POSITIONIERUNG AUF DER KUGEL
========================================= */

const MAP_W = 2048;
const MAP_H = 1024;
const RAD = Math.PI / 180;

// Neigung der gesamten Komposition um ihre eigene Kugelmitte.
// HOME, MUSIC, VISUALS, ECHOES, CONTACT.
// Negativ = rechts / im Uhrzeigersinn.
const CAMOU_PANEL_ROLL_DEG = [0, -90, 180, 0, 20];

const PHOTO_W = 440;
const PHOTO_H = 320;
const PHOTO_Y = 136;
// Compass sits higher to leave room for its text BELOW the dial.
const COMPASS_Y = -20;

/*
  lon: Längengrad
  lat: Breitengrad
  tilt: Neigung der gesamten Komposition
  photoTilt: zusätzliche Neigung des Bildes
  imageX: horizontale Bildverschiebung
  textX: horizontale Textverschiebung
*/

const PLACES = [
  // 01 HOME – obere Halbkugel
  {
    lon: -150,
    lat: 45,
    tilt: -7,
    photoTilt: 6,
    imageX: 38,
    textX: -32
  },

  // 02 MUSIC – untere Halbkugel
  {
    lon: -120,
    lat: -45,
    tilt: 11,
    photoTilt: -6,
    imageX: -35,
    textX: 36
  },

  // 03 VISUALS – obere Halbkugel
  {
    lon: 0,
    lat: 45,
    tilt: -12,
    photoTilt: 7,
    imageX: 32,
    textX: -28
  },

  // 04 ECHOES – untere Halbkugel
  {
    lon: -15,
    lat: -45,
    tilt: 10,
    photoTilt: 0,
    imageX: -14,
    textX: 30
  },

  // 05 CONTACT – seitlicher Mittelbereich
  {
    lon: 125,
    lat: -5,
    tilt: -11,
    photoTilt: 8,
    imageX: -30,
    textX: 34
  }
].map(p => {
  const lon = p.lon * RAD;
  const lat = p.lat * RAD;

  return {
    ...p,
    x: ((0.25 + p.lon / 360 + 1) % 1) * MAP_W,
    y: (0.5 - p.lat / 180) * MAP_H,
    tiltR: p.tilt * RAD,
    photoR: p.photoTilt * RAD,
    nx: Math.cos(lat) * Math.sin(lon),
    ny: Math.sin(lat),
    nz: Math.cos(lat) * Math.cos(lon)
  };
});

/* =========================================
   ZUSTAND
========================================= */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const pointers = new Map();

let rotationX = PLACES[0].lat * RAD;
let rotationY = -PLACES[0].lon * RAD;

let velocityX = 0;
let velocityY = 0;

let previousX = 0;
let previousY = 0;
let lastTime = 0;

let isDragging = false;
let menuAnimating = false;

/* =========================================
   CAMOU – NAVIGATIONSFLUG
========================================= */

// Grosse Standardansicht
const CAMOU_FOCUS_ZOOM = mobile ? 6.0 : 6.2;

// Kugel-Gesamtansicht
const CAMOU_OVERVIEW_ZOOM = mobile ? 11.4 : 11.6;

// Animationsdauer in Millisekunden
const CAMOU_ZOOM_OUT_MS = 550;
const CAMOU_ROTATE_MS = 1100;
const CAMOU_ZOOM_IN_MS = 800;

// Animationszustand
let camouNavPhase = "idle";
let camouNavStartedAt = 0;

let camouNavZoomFrom = currentZoom;
let camouNavRotFromX = rotationX;
let camouNavRotFromY = rotationY;
let camouNavRollFrom = 0;
let camouNavTargetRoll = 0;

let targetRotationX = 0;
let targetRotationY = 0;
let pointerStart = null;

let pinchDistance = 0;
let pinchZoom = currentZoom;
let pinchAngle = 0;

let globeCanvas = null;
let globeContext = null;
let globeTexture = null;
let baseTextureCanvas = null;
let sceneNeedsRender = true;

let visualImages = [];
let visualIndex = 0;
let camouVisualLinkHover = false;
let visualNavPointer = null;
let visualNavMoved = false;
let visualNavStartX = 0;
let visualNavStartY = 0;
let visualNavDirection = 0;

/* =========================================
   HOME VIDEO
========================================= */

const homeVideo = document.createElement("video");

homeVideo.src = ASSETS.homeVideo;
homeVideo.loop = true;
homeVideo.playsInline = true;
homeVideo.preload = "none";
homeVideo.volume = 0.455; // V8: 30 % weniger als die bisherige Lautstaerke 0.65

let homeVideoStarted = false;
let homeVideoPlaying = false;
let homeVideoStarting = false;
let homeVideoFrameRequest = null;
let lastVideoFallbackPaint = 0;

/* =========================================
   DURCHGEHENDE HINTERGRUNDMUSIK
   camouloop.mp3 laeuft in Schleife. Das Zuhause-Video hat Vorrang.
========================================= */

const CAMOU_AMBIENT_BASE_VOLUME = 0.30;
const CAMOU_AMBIENT_FADE_MS = 2000;
const CAMOU_WIND_BASE_VOLUME = 0.30;
// Beim Hinflug noch 3 Sekunden weiterlaufen: 100 % -> 30 % des Hauptpegelwerts.
const CAMOU_PLANET_AMBIENT_FADE_MS = 3000;
const CAMOU_PLANET_AMBIENT_END_RATIO = 0.30;

// Beim Anflug ueberlappen die zwei Klangwelten kurz fuer 3 Sekunden.
// Danach spielt nur noch der zur aktuellen Welt gehoerende Loop.
let camouSoundscapeMode = "main"; // main | planet

const camouAmbientAudio = new Audio(ASSETS.ambientLoop);
camouAmbientAudio.loop = true;
camouAmbientAudio.preload = "auto";
camouAmbientAudio.volume = CAMOU_AMBIENT_BASE_VOLUME;

const camouWindAudio = new Audio(ASSETS.windLoop);
camouWindAudio.loop = true;
camouWindAudio.preload = "auto";
camouWindAudio.volume = CAMOU_WIND_BASE_VOLUME;

let camouAmbientGestureSeen = false;
let camouAmbientFadeFrame = null;
let camouAmbientFadeActive = false;
let camouAmbientFadeGeneration = 0;
// Unabhaengiger Uebergang beim Wechsel zum zweiten Planeten.
let camouPlanetAmbientFadeFrame = null;
let camouPlanetAmbientFadeGeneration = 0;
let camouPlanetAmbientFadeActive = false;
let camouFeatherTeaserActive = false; // Im zweiten Projektplanet-Block verwendet.
// YouTube-Wiedergabestatus
let youtubeOpen = false;
let youtubeVideoPlaying = false;

function camouCancelAmbientFade() {
  // Beim schnellen Umschalten zwischen Video und Loop keine alten
  // Animationen weiterlaufen lassen, die den Pegel spaeter veraendern.
  camouAmbientFadeGeneration += 1;
  camouAmbientFadeActive = false;
  if (camouAmbientFadeFrame !== null) {
    cancelAnimationFrame(camouAmbientFadeFrame);
    camouAmbientFadeFrame = null;
  }
}

function camouCancelPlanetAmbientFade() {
  // Veraltete Animationen duerfen nach Rueckflug / Teaser / Tabwechsel
  // den Audiostatus nicht mehr veraendern.
  camouPlanetAmbientFadeGeneration++;
  camouPlanetAmbientFadeActive = false;
  if (camouPlanetAmbientFadeFrame !== null) {
    cancelAnimationFrame(camouPlanetAmbientFadeFrame);
    camouPlanetAmbientFadeFrame = null;
  }
}

function camouPauseAmbientLoop() {
  // Sofortiges Pausieren bleibt fuer Teaser, Video-/YouTube-Sperren und
  // versteckte Tabs erhalten; der Planetwechsel nutzt separat einen Fade.
  camouCancelPlanetAmbientFade();
  camouCancelAmbientFade();
  if (!camouAmbientAudio.paused) camouAmbientAudio.pause();
  camouAmbientAudio.volume = CAMOU_AMBIENT_BASE_VOLUME;
}

function camouFadeMainLoopForPlanet() {
  // Der Hauptloop spielt waehrend des Hinflugs 3 s weiter.
  // In dieser Zeit sinkt sein Pegel sanft auf 30 % des NORMALEN Pegels
  // (0.30 -> 0.09). Danach wird er pausiert, nicht zurueckgespult.
  camouCancelPlanetAmbientFade();
  camouCancelAmbientFade();
  if (camouAmbientAudio.paused || document.hidden ||
      camouFeatherTeaserActive || camouCtrlzVideoOpen || youtubeOpen || youtubeVideoPlaying ||
      !homeVideo.paused) {
    camouPauseAmbientLoop();
    return;
  }

  camouPlanetAmbientFadeActive = true;
  const generation = camouPlanetAmbientFadeGeneration;
  const startedAt = performance.now();
  const initialVolume = camouAmbientAudio.volume;
  const endVolume = CAMOU_AMBIENT_BASE_VOLUME * CAMOU_PLANET_AMBIENT_END_RATIO;

  const tick = now => {
    if (generation !== camouPlanetAmbientFadeGeneration) return;
    if (camouSoundscapeMode !== "planet" || document.hidden ||
        camouFeatherTeaserActive || camouCtrlzVideoOpen || youtubeOpen || youtubeVideoPlaying ||
        !homeVideo.paused) {
      camouPauseAmbientLoop();
      return;
    }

    const t = clamp((now - startedAt) / CAMOU_PLANET_AMBIENT_FADE_MS, 0, 1);
    camouAmbientAudio.volume = lerp(initialVolume, endVolume, smooth(t));

    if (t < 1) {
      camouPlanetAmbientFadeFrame = requestAnimationFrame(tick);
    } else {
      camouPlanetAmbientFadeFrame = null;
      camouPlanetAmbientFadeActive = false;
      camouAmbientAudio.pause();
      camouAmbientAudio.volume = CAMOU_AMBIENT_BASE_VOLUME;
    }
  };

  camouPlanetAmbientFadeFrame = requestAnimationFrame(tick);
}

function camouFadeAmbientForVideo() {
  // Start erst bei tatsaechlich laufendem Video. Der vorhandene Loop
  // wird in ZWEI Sekunden stufenlos ausgeblendet und dann pausiert.
  if (camouAmbientFadeActive || camouAmbientAudio.paused ||
      homeVideo.paused || document.hidden) return;

  camouCancelAmbientFade();
  camouAmbientFadeActive = true;
  const generation = camouAmbientFadeGeneration;
  const startedAt = performance.now();
  const initialVolume = camouAmbientAudio.volume;

  const tick = now => {
    if (generation !== camouAmbientFadeGeneration) return;
    if (homeVideo.paused || document.hidden) {
      camouCancelAmbientFade();
      if (document.hidden) camouPauseAmbientLoop();
      else camouPlayAmbientIfPossible();
      return;
    }

    const t = clamp((now - startedAt) / CAMOU_AMBIENT_FADE_MS, 0, 1);
    // Weiche S-Kurve statt linearer, hoerbar harter Pegelbewegung.
    camouAmbientAudio.volume = clamp(
      initialVolume * (1 - smooth(t)), 0, CAMOU_AMBIENT_BASE_VOLUME
    );

    if (t < 1) {
      camouAmbientFadeFrame = requestAnimationFrame(tick);
    } else {
      camouAmbientFadeFrame = null;
      camouAmbientFadeActive = false;
      camouAmbientAudio.pause();
      camouAmbientAudio.volume = CAMOU_AMBIENT_BASE_VOLUME;
    }
  };

  camouAmbientFadeFrame = requestAnimationFrame(tick);
}

function camouPlayAmbientIfPossible() {
  // Haupt-Loop darf weder auf dem zweiten Planeten noch waehrend des
  // HOME-Videos, YouTube-Fensters oder Feder-Teasers laufen.
if (
    camouSoundscapeMode !== "main" ||
    youtubeOpen ||
    camouCtrlzVideoOpen ||
    youtubeVideoPlaying ||
    homeVideoStarting ||
    camouFeatherTeaserActive ||
    !homeVideo.paused ||
    document.hidden
) return;

  camouCancelPlanetAmbientFade();
  camouCancelAmbientFade();
  camouAmbientAudio.volume = CAMOU_AMBIENT_BASE_VOLUME;
  if (!camouAmbientAudio.paused) return;

  try {
    const attempt = camouAmbientAudio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.then(() => {
        // Verhindert verspaetete Playback-Aufloesung nach einem Planetenwechsel.
        if ((camouSoundscapeMode !== "main" && !camouPlanetAmbientFadeActive) ||
            camouFeatherTeaserActive || camouCtrlzVideoOpen || youtubeOpen || youtubeVideoPlaying ||
            document.hidden || !homeVideo.paused) camouAmbientAudio.pause();
      }).catch(error => {
        if (error?.name !== "NotAllowedError" && error?.name !== "AbortError") {
          console.warn("CAMOU Hintergrundmusik:", error);
        }
      });
    }
  } catch (error) {
    console.warn("CAMOU Hintergrundmusik:", error);
  }
}

function camouPauseWindLoop() {
  if (!camouWindAudio.paused) camouWindAudio.pause();
  camouWindAudio.volume = CAMOU_WIND_BASE_VOLUME;
}

function camouPauseBothAmbientLoops() {
  camouPauseAmbientLoop();
  camouPauseWindLoop();
}

function camouPlayWindIfPossible() {
  if (camouCtrlzVideoOpen || camouSoundscapeMode !== "planet" || !camouAmbientGestureSeen ||
      camouFeatherTeaserActive || camouCtrlzVideoOpen || youtubeOpen || youtubeVideoPlaying ||
      homeVideoStarting || !homeVideo.paused || document.hidden) return;
  if (!camouWindAudio.paused) return;
  camouWindAudio.volume = CAMOU_WIND_BASE_VOLUME;
  try {
    const attempt = camouWindAudio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.then(() => {
        // Ein alter, asynchroner Play-Aufruf darf keinen zweiten Sound starten.
        if (camouSoundscapeMode !== "planet" || camouFeatherTeaserActive ||
            youtubeOpen || youtubeVideoPlaying || document.hidden) {
          camouPauseWindLoop();
        }
      }).catch(error => {
        if (error?.name !== "NotAllowedError" && error?.name !== "AbortError") {
          console.warn("camOu: Wind-Hintergrundmusik:", error);
        }
      });
    }
  } catch (error) {
    console.warn("camOu: Wind-Hintergrundmusik:", error);
  }
}

function camouPlaySelectedAmbientIfPossible() {
  if (camouSoundscapeMode === "planet") {
    // Andere Audio-Events (Pointerup, Pause, Sichtbarkeit) duerfen den
    // dreisekündigen Hauptloop-Uebergang nicht vorzeitig abschneiden.
    if (!camouPlanetAmbientFadeActive) camouPauseAmbientLoop();
    camouPlayWindIfPossible();
  } else {
    camouPauseWindLoop();
    camouPlayAmbientIfPossible();
  }
}

function camouSwitchSoundscape(mode) {
  if (mode !== "main" && mode !== "planet") return;
  const previousMode = camouSoundscapeMode;
  camouSoundscapeMode = mode;
  // Ein noch laufendes HOME-Video darf die Wind-Klangwelt nicht blockieren.
  if (mode === "planet" && (homeVideoStarting || !homeVideo.paused)) {
    homeVideo.pause();
    homeVideoStarting = false;
    homeVideoPlaying = false;
    stopHomeVideoFrameUpdates();
    updateHomeVideoFrame();
  }
  // Der Portal-Klick ist eine echte Nutzeraktion und darf den neuen Loop
  // direkt starten. Kein vorzeitiger Wechsel beim Laden der Webseite.
  camouAmbientGestureSeen = true;
  if (mode === "planet") {
    // Nur bei einem echten Hinwechsel aus der Hauptwelt ausklingen lassen.
    // Falls der Hauptloop wegen eines Videos bereits pausiert ist, laeuft
    // wie bisher sofort allein die Windmusik.
    if (previousMode === "main" && !camouAmbientAudio.paused &&
        !camouFeatherTeaserActive && !document.hidden &&
        !youtubeOpen && !youtubeVideoPlaying && homeVideo.paused) {
      camouFadeMainLoopForPlanet();
    } else if (!camouPlanetAmbientFadeActive) {
      camouPauseAmbientLoop();
    }
    camouPlayWindIfPossible();
  } else {
    camouCancelPlanetAmbientFade();
    camouPauseWindLoop();
    camouPlayAmbientIfPossible();
  }
}

function camouStartAmbientAfterInteraction() {
  camouAmbientGestureSeen = true;
  camouPlaySelectedAmbientIfPossible();
}

// Der Loop beginnt beim ersten vom Browser zugelassenen Nutzerkontakt.
document.addEventListener("pointerup", camouStartAmbientAfterInteraction, {
  passive: true
});
document.addEventListener("keydown", event => {
  if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
    camouStartAmbientAfterInteraction();
  }
});

// Erst bei tatsaechlicher Videowiedergabe ausblenden, nicht beim Puffern.
homeVideo.addEventListener("playing", camouFadeAmbientForVideo);
homeVideo.addEventListener("pause", () => {
  // Denjenigen Loop fortsetzen, der zum aktuell sichtbaren Planeten gehoert.
  camouPlaySelectedAmbientIfPossible();
});
homeVideo.addEventListener("ended", () => {
  camouPlaySelectedAmbientIfPossible();
});

// Beim Verlassen des Tabs werden immer beide Audio-Loops pausiert.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) camouPauseBothAmbientLoops();
  else if (camouAmbientGestureSeen) camouPlaySelectedAmbientIfPossible();
});

camouPlayAmbientIfPossible();

function startHomeVideoFrameUpdates() {
  if (
    homeVideoFrameRequest !== null ||
    typeof homeVideo.requestVideoFrameCallback !== "function"
  ) return;

  const onVideoFrame = () => {
    homeVideoFrameRequest = null;
    if (!homeVideoPlaying) return;

    updateHomeVideoFrame();

    homeVideoFrameRequest =
      homeVideo.requestVideoFrameCallback(onVideoFrame);
  };

  homeVideoFrameRequest =
    homeVideo.requestVideoFrameCallback(onVideoFrame);
}

function stopHomeVideoFrameUpdates() {
  if (
    homeVideoFrameRequest !== null &&
    typeof homeVideo.cancelVideoFrameCallback === "function"
  ) {
    homeVideo.cancelVideoFrameCallback(
      homeVideoFrameRequest
    );
  }

  homeVideoFrameRequest = null;
}

/* =========================================
   BILDER UND GRAFIKEN
========================================= */

function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();

    img.onload = () => resolve(img);

    img.onerror = () => {
      const canvas = document.createElement("canvas");

      canvas.width = 1024;
      canvas.height = 1024;

      const ctx = canvas.getContext("2d");
      const gradient = ctx.createLinearGradient(
        0, 0, 1024, 1024
      );

      gradient.addColorStop(0, "#88C8C8");
      gradient.addColorStop(1, "#4C919B");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1024, 1024);

      resolve(canvas);
    };

    img.src = src;
  });
}

function cover(ctx, image, x, y, w, h) {
  const iw =
    image.videoWidth ||
    image.naturalWidth ||
    image.width;

  const ih =
    image.videoHeight ||
    image.naturalHeight ||
    image.height;

  if (!iw || !ih) return;

  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;

  ctx.drawImage(
    image,
    (iw - sw) / 2,
    (ih - sh) / 2,
    sw,
    sh,
    x,
    y,
    w,
    h
  );
}

function playButton(ctx, x, y) {
  ctx.save();

  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);

  ctx.fillStyle = "rgba(38,86,93,.75)";
  ctx.fill();

  ctx.strokeStyle = "#FCFCFC";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x - 6, y - 10);
  ctx.lineTo(x + 11, y);
  ctx.lineTo(x - 6, y + 10);
  ctx.closePath();

  ctx.fillStyle = "#FCFCFC";
  ctx.fill();
  ctx.restore();
}

/* =========================================
   ORGANISCHER HINTERGRUND
========================================= */


function drawBackground(ctx, width, height) {
  const small = document.createElement("canvas");
  small.width = 512;
  small.height = 256;

  const g = small.getContext("2d");
  const image = g.createImageData(small.width, small.height);
  const data = image.data;

  const aqua = [136, 200, 200];        // #88C8C8
  const deepAqua = [71, 145, 159];     // dunklere tuerkise Pigmente
  const blueAqua = [108, 180, 190];
  const yellow = [192, 196, 122];      // #C0C47A
  const pink = [233, 195, 206];        // #E9C3CE
  const paper = [252, 252, 252];       // #FCFCFC

  const blend = (c1, c2, amount) => {
    const t = clamp(amount, 0, 1);
    return [
      lerp(c1[0], c2[0], t),
      lerp(c1[1], c2[1], t),
      lerp(c1[2], c2[2], t)
    ];
  };

  // Horizontales Wrapping laesst die Flecken ueber 0 / 360 Grad weiterlaufen.
  const cloud = (u, v, cx, cy, rx, ry) => {
    const dx = Math.abs(u - cx);
    const wrappedX = Math.min(dx, 1 - dx) / rx;
    const dy = (v - cy) / ry;
    return 1 - smooth(Math.hypot(wrappedX, dy));
  };

  for (let y = 0; y < small.height; y++) {
    const v = (y + .5) / small.height;

    for (let x = 0; x < small.width; x++) {
      const u = (x + .5) / small.width;
      const phase = 2 * Math.PI * u;

      // Ueberlagerte Wellen brechen die Konturen der Farbflecken auf.
      const broad = Math.sin(phase * 2 + Math.sin(v * 7.8) * 1.2 + v * 5.2);
      const middle = Math.cos(phase * 4 - Math.sin(v * 11.3) - v * 8.1);
      const fine = Math.sin(phase * 10 + v * 32 + Math.cos(phase * 3) * 1.2);
      const flow = broad * .49 + middle * .33 + fine * .18;
      const shiftU = .035 * Math.sin(v * 16 + broad * 1.2)
        + .014 * Math.sin(phase * 6 + v * 21);
      const shiftV = .044 * Math.cos(phase * 3 + middle)
        + .012 * Math.sin(phase * 8 - v * 12);
      const warpedU = ((u + shiftU) % 1 + 1) % 1;
      const warpedV = v + shiftV;
      const softness = .88 + .12 * (flow + 1) / 2;

      // Vorwiegend ruhiges Hellblau mit sichtbar unregelmaessigen Tiefen.
      let color = blend(aqua, blueAqua,
        .09 + .19 * (.5 + .5 * middle)
      );
      const darkInfluence = (
        cloud(warpedU, warpedV, .29, .18, .22, .32) * .67 +
        cloud(warpedU, warpedV, .57, .78, .21, .29) * .68 +
        cloud(warpedU, warpedV, .89, .44, .20, .28) * .52 +
        cloud(warpedU, warpedV, .05, .57, .14, .25) * .37 +
        cloud(warpedU, warpedV, .42, .43, .12, .17) * .24
      ) * softness;
      color = blend(color, deepAqua, darkInfluence);

      // Gelbliche Pigmentinseln, gross genug um sichtbar zu bleiben.
      const yellowInfluence = (
        cloud(warpedU, warpedV, .83, .76, .21, .26) * .72 +
        cloud(warpedU, warpedV, .22, .38, .19, .24) * .64 +
        cloud(warpedU, warpedV, .67, .25, .14, .21) * .58 +
        cloud(warpedU, warpedV, .46, .91, .12, .18) * .40
      ) * softness;
      color = blend(color, yellow, yellowInfluence);

      // Kleiner als die Gelbzonen, aber erkennbare Rosatoene.
      const pinkInfluence = (
        cloud(warpedU, warpedV, .59, .52, .15, .23) * .57 +
        cloud(warpedU, warpedV, .10, .78, .12, .18) * .48 +
        cloud(warpedU, warpedV, .94, .15, .11, .16) * .42
      ) * softness;
      color = blend(color, pink, pinkInfluence);

      // Vereinzelte papierhelle Spuren, nicht deckend weiss.
      const lightInfluence = (
        cloud(warpedU, warpedV, .38, .08, .22, .23) * .24 +
        cloud(warpedU, warpedV, .03, .89, .16, .20) * .16
      );
      color = blend(color, paper, lightInfluence);

      const grain = (
        Math.sin(x * 1.81 + y * 2.37) *
        Math.cos(x * 2.09 - y * 1.67)
      ) * 2.5;
      const i = (y * small.width + x) * 4;
      data[i] = Math.round(clamp(color[0] + grain, 0, 255));
      data[i + 1] = Math.round(clamp(color[1] + grain, 0, 255));
      data[i + 2] = Math.round(clamp(color[2] + grain, 0, 255));
      data[i + 3] = 255;
    }
  }

  g.putImageData(image, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, width, height);
}

/* =========================================
   ECHOES / KOMPASS / SOCIAL LINKS
========================================= */

const SOCIAL = [
  {
    name: "SPOTIFY",
    angle: -Math.PI / 2,
    url: "https://open.spotify.com/intl-de/artist/7pajHvUWNCnOPhDPyH4M6x"
  },
  {
    name: "APPLE",
    angle: 0,
    url: "https://music.apple.com/ch/artist/b3nn3t/1786857463"
  },
  {
    name: "YOUTUBE",
    angle: Math.PI / 2,
    url: "https://www.youtube.com/@b333nn3t"
  },
  {
    name: "INSTAGRAM",
    angle: Math.PI,
    url: "https://www.instagram.com/b333nn3t"
  }
];

const compassRadius = 132;

let needleAngle = 0;
let targetNeedleAngle = 0;
let fallbackAngle = 0;


let lastGlobeX = rotationX;
let lastGlobeY = rotationY;
let lastCompassDraw = 0;

let motionAngle = 0;
let motionLastAt = 0;

let orientationPrevious = null;
let orientationLastAt = 0;
let motionPreviousTime = 0;

let sensorHeading = null;
let headingLastAt = 0;

let sensorOptIn = false;
let sensorRequestPending = false;
let sensorStatusText = "KUGELSTEUERUNG";

const fresh = (timestamp, ms = 2200) =>
  timestamp > 0 &&
  performance.now() - timestamp < ms;

function registerMotion(delta) {
  if (!Number.isFinite(delta)) return;

  motionAngle = wrapAngle(
    motionAngle + clamp(delta, -0.18, 0.18)
  );

  motionLastAt = performance.now();
}

function onOrientation(event) {

  if (!sensorOptIn) return;

  const now = performance.now();

  const alpha = event.alpha;
  const beta = event.beta;
  const gamma = event.gamma;

  if (
    ![alpha, beta, gamma].some(Number.isFinite)
  ) return;

  if (Number.isFinite(event.webkitCompassHeading)) {
    sensorHeading = event.webkitCompassHeading;
    headingLastAt = now;
  } else if (
    event.absolute === true &&
    Number.isFinite(alpha)
  ) {
    const screenAngle =
      Number.isFinite(screen.orientation?.angle)
        ? screen.orientation.angle
        : 0;

    sensorHeading =
      ((360 - alpha + screenAngle) % 360 + 360) % 360;

    headingLastAt = now;
  }

  const current = { alpha, beta, gamma };

  if (orientationPrevious) {
    const difference = (a, b) =>
      Number.isFinite(a) && Number.isFinite(b)
        ? wrapAngle((a - b) * Math.PI / 180)
        : 0;

    const da = difference(
      alpha, orientationPrevious.alpha
    );

    const db = difference(
      beta, orientationPrevious.beta
    );

    const dg = difference(
      gamma, orientationPrevious.gamma
    );

    registerMotion(
      -da * 0.85 +
      db * 0.35 +
      dg * 0.55
    );
  } else {
    motionLastAt = now;
  }

  orientationPrevious = current;
  orientationLastAt = now;
}

window.addEventListener(
  "deviceorientation",
  onOrientation,
  { passive: true }
);

window.addEventListener(
  "deviceorientationabsolute",
  onOrientation,
  { passive: true }
);

window.addEventListener(
  "devicemotion",
event => {

  if (!sensorOptIn) return;

  const now = performance.now();

    if (now - orientationLastAt < 450) return;

    const rate = event.rotationRate;
    const acceleration =
      event.accelerationIncludingGravity;

    const dt = motionPreviousTime
      ? Math.min(
          0.1,
          (now - motionPreviousTime) / 1000
        )
      : 0.016;

    motionPreviousTime = now;

    if (
      rate &&
      [rate.alpha, rate.beta, rate.gamma]
        .some(Number.isFinite)
    ) {
      registerMotion(
        (
          (Number(rate.alpha) || 0) * -0.85 +
          (Number(rate.beta) || 0) * 0.35 +
          (Number(rate.gamma) || 0) * 0.55
        ) * Math.PI / 180 * dt
      );
    } else if (
      acceleration &&
      Number.isFinite(acceleration.x) &&
      Number.isFinite(acceleration.y)
    ) {
      registerMotion(
        clamp(
          (acceleration.x - acceleration.y) * 0.0005,
          -0.012,
          0.012
        )
      );
    }
  },
  { passive: true }
);

function sensorMode() {
  if (!sensorOptIn) return "KUGELSTEUERUNG";

  if (fresh(headingLastAt)) {
    return "KOMPASS AKTIV";
  }

  if (fresh(motionLastAt)) {
    return "BEWEGUNG AKTIV";
  }

  return "KUGELSTEUERUNG";
}

const SENSOR_CONTROL = {
  // Independently positioned underneath the new two-line Echo caption.
  y: 322,
  checkboxX: -109,
  labelX: -85,
  hitLeft: -130,
  hitRight: 130,
  hitTop: -21,
  hitBottom: 30
};

function drawSensorControl(ctx, cx) {
  const cy = SENSOR_CONTROL.y;

  ctx.save();

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(252,252,252,.85)";

  ctx.strokeRect(
    cx + SENSOR_CONTROL.checkboxX,
    cy - 7,
    14,
    14
  );

  if (sensorOptIn) {
    ctx.strokeStyle = "#C0C47A";
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    ctx.moveTo(
      cx + SENSOR_CONTROL.checkboxX + 2,
      cy
    );

    ctx.lineTo(
      cx + SENSOR_CONTROL.checkboxX + 6,
      cy + 4
    );

    ctx.lineTo(
      cx + SENSOR_CONTROL.checkboxX + 13,
      cy - 5
    );

    ctx.stroke();
  }

  ctx.font = "500 11px 'DM Mono', monospace";
  ctx.fillStyle = "#FCFCFC";

  ctx.fillText(
    "SENSOR AKTIVIEREN",
    cx + SENSOR_CONTROL.labelX,
    cy
  );

  ctx.font = "9px 'DM Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(252,252,252,.85)";

  ctx.fillText(
    sensorStatusText,
    cx,
    cy + 23,
    260
  );

  ctx.restore();
}

function requestSensorAccess() {
  if (sensorRequestPending) return;

  sensorOptIn = !sensorOptIn;

  if (!sensorOptIn) {
    fallbackAngle = needleAngle;
    targetNeedleAngle = needleAngle;
    sensorStatusText = "KUGELSTEUERUNG";
    refreshEchoesTexture();
    return;
  }

  if (!window.isSecureContext) {
    sensorOptIn = false;
    sensorStatusText = "HTTPS ERFORDERLICH";
    refreshEchoesTexture();
    return;
  }

  const requests = [];

  try {
    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof DeviceOrientationEvent.requestPermission ===
        "function"
    ) {
      requests.push(
        DeviceOrientationEvent.requestPermission()
      );
    }

    if (
      typeof DeviceMotionEvent !== "undefined" &&
      typeof DeviceMotionEvent.requestPermission ===
        "function"
    ) {
      requests.push(
        DeviceMotionEvent.requestPermission()
      );
    }
  } catch (error) {
    sensorOptIn = false;
    sensorStatusText = "FREIGABE NICHT MÖGLICH";
    refreshEchoesTexture();
    return;
  }

  if (!requests.length) {
    sensorStatusText = "SENSOREN WERDEN GEPRÜFT";
    refreshEchoesTexture();
    return;
  }

  sensorRequestPending = true;
  sensorStatusText = "FREIGABE WIRD GEPRÜFT";
  refreshEchoesTexture();

  Promise.allSettled(requests).then(results => {
    sensorRequestPending = false;

    if (
      results.some(
        result =>
          result.status === "fulfilled" &&
          result.value === "granted"
      )
    ) {
      sensorStatusText = "WARTE AUF SENSORDATEN";
    } else {
      sensorOptIn = false;
      sensorStatusText = "FREIGABE NICHT ERTEILT";
    }

    refreshEchoesTexture();
  });
}

function socialIcon(ctx, name, x, y) {
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = "#FCFCFC";
  ctx.fillStyle = "#FCFCFC";
  ctx.lineWidth = 2.7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (name === "SPOTIFY") {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(
        0,
        8 + i * 3,
        17 - i * 4,
        Math.PI * 1.18,
        Math.PI * 1.83
      );
      ctx.stroke();
    }
  } else if (name === "APPLE") {


    ctx.font = "bold 28px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♫", 0, 1);
  } else if (name === "YOUTUBE") {
    ctx.beginPath();
    ctx.roundRect(-17, -12, 34, 24, 7);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-4, -7);
    ctx.lineTo(8, 0);
    ctx.lineTo(-4, 7);
    ctx.closePath();
    ctx.fill();
  } else if (name === "INSTAGRAM") {
    ctx.beginPath();
    ctx.roundRect(-15, -15, 30, 30, 8);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(9, -9, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCompass(ctx, cx, cy) {
  ctx.save();

  const gradient = ctx.createRadialGradient(
    cx - 32,
    cy - 44,
    10,
    cx,
    cy,
    185
  );

  // Minecraft-Kompass als leise Referenz: silbriger Aussenring,
  // darunter ein mattes Anthrazit-Zifferblatt, ohne Pixel-Look.
  gradient.addColorStop(0, "#E0E1DF");
  gradient.addColorStop(0.54, "#ABB1B5");
  gradient.addColorStop(1, "#717A80");

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(cx, cy, 174, 0, Math.PI * 2);
  ctx.fill();

  const dial = ctx.createRadialGradient(cx - 30, cy - 42, 12, cx, cy, 165);
  dial.addColorStop(0, "#535B60");
  dial.addColorStop(.62, "#41494E");
  dial.addColorStop(1, "#30383D");
  ctx.fillStyle = dial;
  ctx.beginPath();
  ctx.arc(cx, cy, 156, 0, Math.PI * 2);
  ctx.fill();


  // Feiner Metallrand mit leicht wechselnder Helligkeit.
  const rimMetal = ctx.createLinearGradient(
    cx - 174, cy - 174,
    cx + 174, cy + 174
  );

  rimMetal.addColorStop(0, "rgba(250,249,247,.77)");
  rimMetal.addColorStop(.32, "rgba(228,230,230,.92)");
  rimMetal.addColorStop(.68, "rgba(133,140,144,.79)");
  rimMetal.addColorStop(1, "rgba(249,249,247,.73)");

  ctx.strokeStyle = rimMetal;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Schmale dunkle Fuge zwischen Gehaeuse und Glas.
  ctx.strokeStyle = "rgba(52,60,65,.62)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(cx, cy, 169, 0, Math.PI * 2);
  ctx.stroke();

  // Zurueckhaltender innerer Rand.
  ctx.strokeStyle = "rgba(230,233,232,.26)";
  ctx.lineWidth = 0.8;

  ctx.beginPath();
  ctx.arc(cx, cy, 163, 0, Math.PI * 2);
  ctx.stroke();


  for (let i = 0; i < 120; i++) {
    const angle =
      i * Math.PI / 60 - Math.PI / 2;

    const major = i % 10 === 0;

    const inner = major
      ? 148
      : i % 5 === 0
        ? 154
        : 159;

    ctx.beginPath();

    ctx.moveTo(
      cx + Math.cos(angle) * inner,
      cy + Math.sin(angle) * inner
    );

    ctx.lineTo(
      cx + Math.cos(angle) * 163,
      cy + Math.sin(angle) * 163
    );

    ctx.strokeStyle = major
      ? "rgba(240,241,239,.73)"
      : "rgba(232,235,235,.43)";

    ctx.lineWidth = major ? 1.8 : 0.8;
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(226,230,230,.16)";
  ctx.lineWidth = 1;

  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;

    ctx.beginPath();

    ctx.moveTo(
      cx + Math.cos(angle) * 58,
      cy + Math.sin(angle) * 58
    );

    ctx.lineTo(
      cx + Math.cos(angle) * 115,
      cy + Math.sin(angle) * 115
    );

    ctx.stroke();
  }


  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(needleAngle);

  // Sehr weicher Schatten unter der Nadel.
  ctx.shadowColor = "rgba(0,0,0,.30)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  // Sanftes, entsaettigtes Rot statt knalliger Minecraft-Pixelfarbe.
  const redMetal = ctx.createLinearGradient(
    -12, 0, 12, 0
  );

  redMetal.addColorStop(0, "#A75F69");
  redMetal.addColorStop(0.42, "#D89A9F");
  redMetal.addColorStop(1, "#B86D76");

  ctx.fillStyle = redMetal;

  ctx.beginPath();
  ctx.moveTo(0, -112);
  ctx.lineTo(-12, 8);
  ctx.lineTo(0, -3);
  ctx.lineTo(12, 8);
  ctx.closePath();
  ctx.fill();

  // Gegenseite: helles Silber mit weicher Grauschattierung.
  const paleMetal = ctx.createLinearGradient(
    -12, 0, 12, 0
  );

  paleMetal.addColorStop(0, "#818B90");
  paleMetal.addColorStop(0.45, "#C9CED0");
  paleMetal.addColorStop(1, "#F2F1EE");

  ctx.fillStyle = paleMetal;

  ctx.beginPath();
  ctx.moveTo(0, 112);
  ctx.lineTo(-12, -8);
  ctx.lineTo(0, 3);
  ctx.lineTo(12, -8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();



  // =========================================
  // GEWOELBTE GLASABDECKUNG
  // =========================================

  ctx.save();

  // Spiegelungen nur innerhalb des Kompasses
  ctx.beginPath();
  ctx.arc(cx, cy, 169, 0, Math.PI * 2);
  ctx.clip();

  const glass = ctx.createLinearGradient(
    cx - 140,
    cy - 165,
    cx + 135,
    cy + 170
  );

  glass.addColorStop(
    0,
    "rgba(252,252,252,.23)"
  );

  glass.addColorStop(
    0.28,
    "rgba(232,248,250,.11)"
  );

  glass.addColorStop(
    0.55,
    "rgba(255,255,255,0)"
  );

  glass.addColorStop(
    1,
    "rgba(29,36,42,.18)"
  );

  ctx.fillStyle = glass;
  ctx.fillRect(
    cx - 170,
    cy - 170,
    340,
    340
  );

  ctx.restore();

  // =========================================
  // VIER GEWOELBTE SOCIAL-GLASKNOEPFE
  // =========================================

  for (const item of SOCIAL) {
    const x =
      cx + Math.cos(item.angle) * compassRadius;

    const y =
      cy + Math.sin(item.angle) * compassRadius;

    ctx.save();

    // Tiefe unterhalb des Glasknopfes
    ctx.shadowColor = "rgba(0,0,0,.7)";
    ctx.shadowBlur = 13;
    ctx.shadowOffsetY = 4;

    // Gewoelbtes, tuerkisfarbenes Glas
    const buttonGlass = ctx.createRadialGradient(
      x - 10,
      y - 12,
      2,
      x + 3,
      y + 5,
      39
    );

    buttonGlass.addColorStop(
      0,
      "#F3F3F0"
    );

    buttonGlass.addColorStop(
      0.22,
      "#C6CCCE"
    );

    buttonGlass.addColorStop(
      0.58,
      "#9BA6AB"
    );

    buttonGlass.addColorStop(
      1,
      "#737F87"
    );

    ctx.fillStyle = buttonGlass;

    ctx.beginPath();
    ctx.arc(
      x,
      y,
      31,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Praegnanter heller Metall-/Glasring

ctx.strokeStyle =
  "rgba(252,252,252,.82)";

ctx.lineWidth = 1.2;
ctx.stroke();


    // Spiegelung auf der Oberseite
    ctx.beginPath();
    ctx.arc(
      x,
      y,
      24,
      Math.PI * 1.12,
      Math.PI * 1.76
    );

ctx.strokeStyle =
  "rgba(252,252,252,.43)";

ctx.lineWidth = 1.1;
ctx.stroke();

    // Bestehendes Spotify-/Apple-/
    // YouTube-/Instagram-Symbol
    socialIcon(
      ctx,
      item.name,
      x,
      y
    );

    ctx.restore();
  }

  ctx.fillStyle = "#9DA7AA";
  ctx.strokeStyle = "#FCFCFC";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#F1F2F0";
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* =========================================
   ANALOGER DIA-BETRACHTER
========================================= */

// Rounded / oval CRT glass rather than a rectangular LCD-style mask.
// n ~ 2.8 gives softly squared, curved sides like a period tube television.
function camouCRTScreenPath(ctx, x, y, w, h) {
  const exponent = 2 / 2.8;
  const steps = 96;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = i * Math.PI * 2 / steps;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const px = x + w * .5 + w * .5 * Math.sign(ca) * Math.pow(Math.abs(ca), exponent);
    const py = y + h * .5 + h * .5 * Math.sign(sa) * Math.pow(Math.abs(sa), exponent);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// Die Bildflaeche hat eine ECHTE 2D-Roehrenkruemmung, nicht bloss
// einen ovalen Ausschnitt oder horizontal zusammengedrueckte Streifen.
// Radiale Tonnenverzeichnung biegt senkrechte UND waagrechte Bildlinien.
// Jedes Standbild wird genau einmal verzerrt und danach gecacht.
const camouCRTImageCache = new WeakMap();

function camouCRTDrawWarpedImage(ctx, image, x, y, w, h) {
  const iw = image?.videoWidth || image?.naturalWidth || image?.width;
  const ih = image?.videoHeight || image?.naturalHeight || image?.height;
  if (!iw || !ih) return;

  try {
    let curved = camouCRTImageCache.get(image);
    if (!curved || curved.camouWidth !== w || curved.camouHeight !== h) {
      const pixelsW = Math.max(96, Math.round(w * 1.45));
      const pixelsH = Math.max(72, Math.round(h * 1.45));

      const sourceCanvas = document.createElement("canvas");
      sourceCanvas.width = pixelsW;
      sourceCanvas.height = pixelsH;
      const sourceCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });
      // Mittiger Beschnitt wie zuvor, ohne Bildproportionen zu strecken.
      cover(sourceCtx, image, 0, 0, pixelsW, pixelsH);
      const input = sourceCtx.getImageData(0, 0, pixelsW, pixelsH).data;

      curved = document.createElement("canvas");
      curved.width = pixelsW;
      curved.height = pixelsH;
      curved.camouWidth = w;
      curved.camouHeight = h;
      const outputCtx = curved.getContext("2d");
      const output = outputCtx.createImageData(pixelsW, pixelsH);
      const result = output.data;

      for (let py = 0; py < pixelsH; py++) {
        const ny = (2 * (py + .5) / pixelsH) - 1;
        for (let px = 0; px < pixelsW; px++) {
          const nx = (2 * (px + .5) / pixelsW) - 1;
          const r2 = nx * nx + ny * ny;
          // Kruemmung einer gewoelbten Bildroehre: Inverse der radialen
          // Projektion, sanft asymmetrisch wie bei echtem altem Glas.
          const organic = .006 * Math.sin(nx * 2.6 + ny * 3.4) * r2;
          const projection = 1 + .205 * r2 + organic;
          const sx = clamp((nx / projection + 1) * .5 * (pixelsW - 1), 0, pixelsW - 1);
          const sy = clamp((ny / projection + 1) * .5 * (pixelsH - 1), 0, pixelsH - 1);
          const x0 = Math.floor(sx);
          const y0 = Math.floor(sy);
          const x1 = Math.min(x0 + 1, pixelsW - 1);
          const y1 = Math.min(y0 + 1, pixelsH - 1);
          const fx = sx - x0;
          const fy = sy - y0;
          const i00 = (y0 * pixelsW + x0) * 4;
          const i10 = (y0 * pixelsW + x1) * 4;
          const i01 = (y1 * pixelsW + x0) * 4;
          const i11 = (y1 * pixelsW + x1) * 4;
          const dest = (py * pixelsW + px) * 4;

          // Bilineare Filterung statt pixeliger Kacheln / Streifenkanten.
          for (let channel = 0; channel < 4; channel++) {
            const a = input[i00 + channel] * (1 - fx) + input[i10 + channel] * fx;
            const b = input[i01 + channel] * (1 - fx) + input[i11 + channel] * fx;
            result[dest + channel] = a * (1 - fy) + b * fy;
          }
        }
      }

      outputCtx.putImageData(output, 0, 0);
      camouCRTImageCache.set(image, curved);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(curved, x, y, w, h);
  } catch (error) {
    // Falls ein Browser Pixelzugriff verweigert, den gut lesbaren,
    // unverzerrten Bildplayer beibehalten statt schwarze Balken zu zeigen.
    console.warn("CAMOU: CRT-Bildwoelbung nicht verfuegbar", error);
    cover(ctx, image, x, y, w, h);
  }
}

// Nur Anzeigenamen. Die Bilddateien im assets-Ordner bleiben JPGs.
const CAMOU_VISUAL_DISPLAY_NAMES = [
  "ich_habe_schmerzen420.png",
  "guteneuelinkja.png"
];
const CAMOU_VISUAL_LINK_URL =
  "https://open.spotify.com/intl-de/album/1KEJxTAo5ruB9cOQ7Ys1hR?si=MQwYGe8YQfiLQbf03D18tw";

function camouVisualSlideName(index = visualIndex) {
  return CAMOU_VISUAL_DISPLAY_NAMES[index] || "Fotoanzeige";
}

function camouDrawViewerNavButton(ctx, x, y, radius, direction) {
  ctx.save();

  const buttonGradient = ctx.createRadialGradient(
    x - radius * .35,
    y - radius * .45,
    radius * .18,
    x,
    y,
    radius * 1.1
  );
  buttonGradient.addColorStop(0, "rgba(255,255,255,.96)");
  buttonGradient.addColorStop(.48, "rgba(236,240,244,.96)");
  buttonGradient.addColorStop(1, "rgba(173,181,188,.98)");

  ctx.fillStyle = buttonGradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(95,104,112,.86)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x - radius * .32, y - radius * .36, radius * .11, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,.70)";
  ctx.fill();

  ctx.beginPath();
  const size = radius * .56;
  const shift = direction < 0 ? -2 : 2;
  ctx.moveTo(x + shift - direction * size * .34, y - size * .56);
  ctx.lineTo(x + shift + direction * size * .26, y);
  ctx.lineTo(x + shift - direction * size * .34, y + size * .56);
  ctx.strokeStyle = "rgba(75,84,92,.96)";
  ctx.lineWidth = 3.2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.restore();
}

function drawVisualViewer(ctx, cx, iy, iw, ih) {
  const image = visualImages[visualIndex];

  const bodyW = CAMOU_VISUAL_VIEWER.bodyWidth;
  const bodyH = CAMOU_VISUAL_VIEWER.bodyHeight;
  const bodyX = cx - bodyW / 2;
  const bodyY = CAMOU_VISUAL_VIEWER.bodyY;

  const titleBarH = 28;
  const menuBarH = 26;
  const photoX = bodyX + CAMOU_VISUAL_VIEWER.photoInsetX;
  const photoY = bodyY + CAMOU_VISUAL_VIEWER.photoInsetTop;
  const photoW = bodyW - CAMOU_VISUAL_VIEWER.photoInsetX * 2;
  const photoH = bodyH - CAMOU_VISUAL_VIEWER.photoInsetTop - CAMOU_VISUAL_VIEWER.photoInsetBottom;
  const footerY = photoY + photoH + 12;
  const footerH = 44;

  ctx.save();
  ctx.shadowColor = "rgba(40,48,56,.20)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 16;

  const shellGradient = ctx.createLinearGradient(bodyX, bodyY, bodyX, bodyY + bodyH);
  shellGradient.addColorStop(0, "#F5F7FA");
  shellGradient.addColorStop(.08, "#EAF0F7");
  shellGradient.addColorStop(.26, "#D5DCE4");
  shellGradient.addColorStop(.72, "#C6CED7");
  shellGradient.addColorStop(1, "#B5BEC8");
  ctx.fillStyle = shellGradient;
  ctx.beginPath();
  ctx.roundRect(bodyX, bodyY, bodyW, bodyH, 12);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(126,136,146,.92)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(bodyX, bodyY, bodyW, bodyH, 12);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,.70)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bodyX + 1.5, bodyY + 1.5, bodyW - 3, bodyH - 3, 10);
  ctx.stroke();

  const titleGradient = ctx.createLinearGradient(bodyX, bodyY, bodyX, bodyY + titleBarH);
  titleGradient.addColorStop(0, "#EFF4FA");
  titleGradient.addColorStop(1, "#D6DEE8");
  ctx.fillStyle = titleGradient;
  ctx.beginPath();
  ctx.roundRect(bodyX + 1, bodyY + 1, bodyW - 2, titleBarH, 11);
  ctx.fill();

  ctx.fillStyle = "#56606B";
  ctx.font = "600 12px Segoe UI, Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Fotoanzeige", bodyX + 18, bodyY + titleBarH / 2 + 1);

  const titleDots = ["#8BC67C", "#E1C565", "#D98A8E"];
  titleDots.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(bodyX + bodyW - 18 - i * 13, bodyY + titleBarH / 2 + 1, 3.1, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#F7F9FB";
  ctx.fillRect(bodyX + 1, bodyY + titleBarH, bodyW - 2, menuBarH);
  ctx.strokeStyle = "rgba(171,181,191,.85)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(bodyX + 1, bodyY + titleBarH + menuBarH);
  ctx.lineTo(bodyX + bodyW - 1, bodyY + titleBarH + menuBarH);
  ctx.stroke();

  ctx.fillStyle = "#5E6973";
  ctx.font = "400 10.5px Segoe UI, Arial, sans-serif";
  const menuItems = ["Datei", "Drucken", "E-Mail", "Brennen", "Öffnen"];
  let cursor = bodyX + 14;
  menuItems.forEach(item => {
    ctx.fillText(item, cursor, bodyY + titleBarH + menuBarH / 2 + 0.5);
    cursor += ctx.measureText(item).width + 18;
  });

  ctx.fillStyle = "#2A2E33";
  ctx.fillRect(bodyX + 1, photoY - 22, bodyW - 2, 22);

  ctx.fillStyle = "#F6F7F8";
  ctx.fillRect(photoX, photoY, photoW, photoH);
  ctx.strokeStyle = "rgba(98,108,117,.70)";
  ctx.lineWidth = 1.35;
  ctx.strokeRect(photoX, photoY, photoW, photoH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(photoX + 1, photoY + 1, photoW - 2, photoH - 2);
  ctx.clip();

  if (image) {
    cover(ctx, image, photoX, photoY, photoW, photoH);
  } else {
    ctx.fillStyle = "#DDE4EB";
    ctx.fillRect(photoX, photoY, photoW, photoH);
  }

  const imageShade = ctx.createLinearGradient(photoX, photoY, photoX, photoY + photoH);
  imageShade.addColorStop(0, "rgba(255,255,255,.05)");
  imageShade.addColorStop(.7, "rgba(255,255,255,0)");
  imageShade.addColorStop(1, "rgba(20,26,32,.10)");
  ctx.fillStyle = imageShade;
  ctx.fillRect(photoX, photoY, photoW, photoH);
  ctx.restore();

  ctx.fillStyle = "#E8EDF2";
  ctx.fillRect(bodyX + 1, footerY, bodyW - 2, footerH);
  ctx.strokeStyle = "rgba(168,177,186,.82)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(bodyX + 1, footerY);
  ctx.lineTo(bodyX + bodyW - 1, footerY);
  ctx.stroke();

  const leftButtonX = cx - CAMOU_VISUAL_VIEWER.navGap / 2;
  const rightButtonX = cx + CAMOU_VISUAL_VIEWER.navGap / 2;
  const buttonY = CAMOU_VISUAL_VIEWER.navY;
  camouDrawViewerNavButton(ctx, leftButtonX, buttonY, CAMOU_VISUAL_VIEWER.navRadius, -1);
  camouDrawViewerNavButton(ctx, rightButtonX, buttonY, CAMOU_VISUAL_VIEWER.navRadius, 1);

  ctx.fillStyle = "#5D6772";
  ctx.font = "600 10.5px Segoe UI, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${String(visualIndex + 1)} / ${String(visualImages.length)}`, cx, buttonY + 34);

  // Dateiname in der dunklen Titelleiste: Bild 2 besitzt einen echten Link.
  // Die Farbe wird beim Hover in der Canvas-Textur aktualisiert.
  ctx.textAlign = "left";
  ctx.font = "400 10.5px Segoe UI, Arial, sans-serif";
  const filenameText = camouVisualSlideName();
  const filenameX = photoX + 3;
  const filenameY = photoY - 7;
  const linkedFilename = visualIndex === 1;
  ctx.fillStyle = linkedFilename && camouVisualLinkHover
    ? "#65B9FF"
    : "#EFF3F7";
  ctx.fillText(filenameText, filenameX, filenameY);

  // Ein feiner Unterstrich kennzeichnet den Link, ohne das Retro-Layout
  // des Fensters zu veraendern.
  if (linkedFilename) {
    const labelWidth = ctx.measureText(filenameText).width;
    ctx.strokeStyle = camouVisualLinkHover ? "#65B9FF" : "rgba(239,243,247,.65)";
    ctx.lineWidth = .8;
    ctx.beginPath();
    ctx.moveTo(filenameX, filenameY + 6);
    ctx.lineTo(filenameX + labelWidth, filenameY + 6);
    ctx.stroke();
  }

  ctx.textAlign = "right";
  ctx.fillStyle = "#7A8692";
  ctx.fillText("Bildvorschau", bodyX + bodyW - 15, footerY + footerH / 2 + 3);

  ctx.restore();
}


let camouVisualSlideLoading = null;

function camouEnsureVisualSlides() {
  if (camouVisualSlideLoading) {
    return camouVisualSlideLoading;
  }

  camouVisualSlideLoading = Promise.all(
    ASSETS.visualSlides.slice(1).map(loadImage)
  ).then(images => {
    images.forEach((image, i) => {
      visualImages[i + 1] = image;
    });

    refreshVisualsTexture();
  });

  return camouVisualSlideLoading;
}

function cycleVisualSlide(direction) {
  if (!visualImages.length) return;

  const applyCycle = () => {
    visualIndex = (
      visualIndex + direction + visualImages.length
    ) % visualImages.length;
    camouVisualLinkHover = false;
    refreshVisualsTexture();
  };

  if (visualImages.some(image => !image)) {
    camouEnsureVisualSlides().then(applyCycle);
    return;
  }

  applyCycle();
}

function advanceVisualSlide() {
  cycleVisualSlide(1);
}

function previousVisualSlide() {
  cycleVisualSlide(-1);
}


function refreshVisualsTexture() {
  refreshIsland(2);
}

/* =========================================
   ÖFFNEN-BESCHRIFTUNG
========================================= */

function drawOpenLabel(ctx, cx, ix, iy, iw, ih) {
  ctx.save();

  ctx.beginPath();
  ctx.rect(ix, iy, iw, ih);
  ctx.clip();

  const shade = ctx.createLinearGradient(
    0,
    iy + ih - 100,
    0,
    iy + ih
  );

  shade.addColorStop(
    0, "rgba(38,86,93,0)"
  );

  shade.addColorStop(
    1, "rgba(38,86,93,.88)"
  );

  ctx.fillStyle = shade;

  ctx.fillRect(
    ix,
    iy + ih - 100,
    iw,
    100
  );

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FCFCFC";
  ctx.font = "500 21px 'DM Mono', monospace";

  ctx.fillText(
    "ÖFFNEN  ↗",
    cx,
    iy + ih - 33,
    iw - 24
  );

  ctx.restore();
}

/* =========================================
   FREI PLATZIERTE BEREICHE
========================================= */

function eachIslandInstance(index, callback) {
  const p = PLACES[index];

  for (const shift of [-MAP_W, 0, MAP_W]) {
    if (
      shift !== 0 &&
      p.x + shift < -460
    ) continue;

    if (
      shift !== 0 &&
      p.x + shift > MAP_W + 460
    ) continue;

    callback(p.x + shift, p.y, p);
  }
}

function islandTransform(ctx, x, y, p) {
  ctx.translate(x, y);
  ctx.rotate(p.tiltR);
}

function paintPhoto(
  ctx,
  index,
  image,
  onlyVideo = false
) {
  const p = PLACES[index];

  ctx.save();
  ctx.translate(p.imageX, PHOTO_Y);
  ctx.rotate(p.photoR);

  if (!onlyVideo) {
    ctx.fillStyle = "rgba(38,86,93,.92)";

    ctx.fillRect(
      -PHOTO_W / 2 - 8,
      -PHOTO_H / 2 - 8,
      PHOTO_W + 16,
      PHOTO_H + 16
    );
  }

  ctx.save();

  ctx.beginPath();
  ctx.rect(
    -PHOTO_W / 2,
    -PHOTO_H / 2,
    PHOTO_W,
    PHOTO_H
  );
  ctx.clip();

  if (
    index === 0 &&
    homeVideoStarted &&
    homeVideo.readyState >= 2
  ) {
    cover(
      ctx,
      homeVideo,
      -PHOTO_W / 2,
      -PHOTO_H / 2,
      PHOTO_W,
      PHOTO_H
    );

    if (homeVideo.paused) {
      playButton(ctx, 0, 0);
    }
  } else if (!onlyVideo) {
    cover(
      ctx,
      image,
      -PHOTO_W / 2,
      -PHOTO_H / 2,
      PHOTO_W,
      PHOTO_H
    );

    if (index === 0) {
      playButton(ctx, 0, 0);
    }
  }

  ctx.restore();

  if (!onlyVideo) {
    if (index === 1 || index === 4) {
      drawOpenLabel(
        ctx,
        0,
        -PHOTO_W / 2,
        -PHOTO_H / 2,
        PHOTO_W,
        PHOTO_H
      );
    }

    ctx.strokeStyle = "rgba(252,252,252,.71)";
    ctx.lineWidth = 2;

    ctx.strokeRect(
      -PHOTO_W / 2,
      -PHOTO_H / 2,
      PHOTO_W,
      PHOTO_H
    );
  }

  ctx.restore();
}

function drawPanel(ctx, index, image) {
  const section = sections[index];
  const p = PLACES[index];
  const textX = p.textX;

  ctx.save();
  ctx.textAlign = "center";

  // Die kleinen Bereichstitel (z. B. "02 - RELEASES") und
  // ihre Trennlinien entfallen auf saemtlichen Globus-Flaechen.

  // Titel.
  ctx.fillStyle = "#FCFCFC";
  ctx.font = "300 58px Manrope, Arial";

  section.title.forEach((line, i) => {
    ctx.fillText(
      line,
      textX,
      -247 + i * 68,
      600
    );
  });

  // Beschreibung.
  ctx.fillStyle = "rgba(252,252,252,.95)";
  ctx.font = "400 22px Manrope, Arial";

  section.body.forEach((line, i) => {
    ctx.fillText(
      line,
      textX,
      -180 + i * 36,
      650
    );
  });

  if (index === 2) {
    // Visuals – geneigter mechanischer Betrachter.
    ctx.save();

    ctx.translate(p.imageX, PHOTO_Y);
    ctx.rotate(p.photoR);
    ctx.scale(
      CONFIG.visualScale,
      CONFIG.visualScale
    );

    drawVisualViewer(
      ctx,
      0,
      -PHOTO_H / 2,
      PHOTO_W,
      PHOTO_H
    );

    ctx.restore();
  } else if (index === 3) {
    // Echoes – Kompass.
    drawCompass(
      ctx,
      p.imageX,
      COMPASS_Y
    );

    drawSensorControl(
      ctx,
      p.imageX
    );
  } else {
    // Legacy-Pfad: V2 zeichnet die eigentlichen 3D-Inhalte.
    if (index === 0) paintPhoto(ctx, index, image);
  }

  // Kleine Sektionsnummer.
  ctx.fillStyle = "rgba(252,252,252,.82)";
  ctx.font = "500 17px 'DM Mono', monospace";

  ctx.fillText(
    `${String(index + 1).padStart(2, "0")} / 05`,
    p.imageX + 142,
    376
  );

  ctx.restore();
}

function drawWrappedPanel(ctx, index, image) {
  eachIslandInstance(
    index,
    (x, y, p) => {
      ctx.save();
      islandTransform(ctx, x, y, p);
      drawPanel(ctx, index, image);
      ctx.restore();
    }
  );
}

function refreshIsland(index) {
  if (
    !globeTexture ||
    !globeContext ||
    !baseTextureCanvas
  ) return;

  eachIslandInstance(
    index,
    (x, y, p) => {
      globeContext.save();

      islandTransform(
        globeContext,
        x,
        y,
        p
      );

      globeContext.beginPath();
      globeContext.rect(
        -445, -405, 890, 810
      );
      globeContext.clip();

      globeContext.setTransform(
        1, 0, 0, 1, 0, 0
      );

      globeContext.drawImage(
        baseTextureCanvas,
        0,
        0
      );

      globeContext.restore();
    }
  );

  const image = index === 2
    ? visualImages[visualIndex]
    : null;

  drawWrappedPanel(
    globeContext,
    index,
    image
  );

  globeTexture.needsUpdate = true;
  sceneNeedsRender = true;
}

function refreshEchoesTexture() {
  refreshIsland(3);
}

/* =========================================
   KUGELTEXTUR ERSTELLEN
========================================= */


async function createGlobeTexture() {
  // Die zwei VISUALS-Slides behalten ihre feste Reihenfolge.
  // Der erste Slide wird erst nach HOME geladen.
  visualImages = new Array(ASSETS.visualSlides.length).fill(null);
  visualIndex = 0;

  const canvasFontsReady = document.fonts?.load
    ? Promise.allSettled([
        document.fonts.load("300 58px Manrope"),
        document.fonts.load("400 22px Manrope"),
        document.fonts.load('500 19px "DM Mono"'),
        document.fonts.load('400 19px "DM Mono"')
      ])
    : Promise.resolve();

  // Beim Start wird nur das HOME-Bild angefordert.
  const homeImage = await loadImage(ASSETS.home);
  await canvasFontsReady;

  globeCanvas = document.createElement("canvas");
  globeCanvas.width = MAP_W;
  globeCanvas.height = MAP_H;
  globeContext = globeCanvas.getContext("2d");

  drawBackground(globeContext, MAP_W, MAP_H);

  // Als erstes nur HOME auf der V2-Kugel bereitstellen.
  drawWrappedPanel(globeContext, 0, homeImage);

  globeTexture = new THREE.CanvasTexture(globeCanvas);
  globeTexture.colorSpace = THREE.SRGBColorSpace;
  globeTexture.wrapS = THREE.RepeatWrapping;
  globeTexture.wrapT = THREE.ClampToEdgeWrapping;
  globeTexture.needsUpdate = true;
  globeTexture.anisotropy =
    renderer.capabilities.getMaxAnisotropy();

  return globeTexture;
}

/* =========================================
   CAMOU: GESTAFFELTES NACHLADEN
========================================= */

// Zustand pro Bereich. HOME wird getrennt davor aufgebaut.
const camouSectionLoadState = sections.map((_, index) => ({
  ready: index === 0,
  urgent: false,
  promise: null,
  wake: null
}));

let camouHomeReady = false;
let camouBackgroundStarted = false;
let camouLastViewedSection = 0;

// Nur fuer eine sehr fruehe Navigation.
// Die echte Grafik ersetzt diesen Platzhalter.
const camouPendingPhoto = document.createElement("canvas");
camouPendingPhoto.width = 1;
camouPendingPhoto.height = 1;

function camouWaitForIdle() {
  return new Promise(resolve => {
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(resolve, { timeout: 1800 });
    } else {
      setTimeout(resolve, 120);
    }
  });
}

// Hintergrundarbeit bevorzugt in ruhigen Browserphasen.
// Bei einer Navigation darf die Wartezeit enden.
async function camouWaitForPaintSlot(state) {
  const busy = () =>
    isDragging || menuAnimating ||
    !!camouWorldFlight || camouWorldMode === "planet";

  while (!state.urgent && busy()) {
    await new Promise(resolve => setTimeout(resolve, 150));
  }

  if (state.urgent) return;

  await new Promise(resolve => {
    let completed = false;
    let idleId = null;
    let timerId = null;

    const finish = () => {
      if (completed) return;

      completed = true;
      state.wake = null;

      if (
        idleId !== null &&
        typeof cancelIdleCallback === "function"
      ) {
        cancelIdleCallback(idleId);
      }

      if (timerId !== null) clearTimeout(timerId);

      resolve();
    };

    state.wake = finish;

    if (typeof requestIdleCallback === "function") {
      idleId = requestIdleCallback(
        finish,
        { timeout: 1800 }
      );
    } else {
      timerId = setTimeout(finish, 120);
    }
  });

  // Hat waehrend der Wartezeit eine Geste begonnen?
  if (!state.urgent && busy()) {
    await camouWaitForPaintSlot(state);
  }
}

// Jeden Bereich nur einmal herunterladen.
function camouPrepareSection(index) {
  const state = camouSectionLoadState[index];

  if (!state || state.ready) {
    return Promise.resolve();
  }

  if (state.promise) {
    return state.promise;
  }

  state.promise = (async () => {

    if (index === 1 || index === 3 || index === 4) {
      // MUSIC ist jetzt nur noch ein Textlink; ECHOES nutzt den Kompass,
      // CONTACT ebenfalls ausschliesslich Text.
      await camouWaitForPaintSlot(state);

      if (!CAMOU_V2_CANVASES[index]) {
        drawWrappedPanel(globeContext, index, null);
      }

    } else {
      // MUSIC und VISUALS.
      const image = await loadImage(
        sections[index].image
      );

      // Bild nach Moeglichkeit vorher dekodieren.
      if (typeof image.decode === "function") {
        try {
          await image.decode();
        } catch (_) {}
      }

      if (index === 2) {
        visualImages[0] = image;
      }

      await camouWaitForPaintSlot(state);

      drawWrappedPanel(
        globeContext,
        index,
        image
      );
    }

    state.ready = true;

  })().catch(error => {
    state.promise = null;

    console.error(
      "CAMOU: Bereich konnte nicht geladen werden",
      index,
      error
    );
  });

  return state.promise;
}

// Navigation und manuelles Drehen haben Vorrang.
function camouPrioritizeSection(index) {
  if (index < 1 || index >= sections.length) {
    return;
  }

  const state = camouSectionLoadState[index];

  if (state.ready) return;

  state.urgent = true;

  // Eine wartende Hintergrundaufgabe aufwecken.
  state.wake?.();

  // HOME muss zuerst initialisiert sein.
  if (!camouHomeReady) return;

  // Interaktive Flaeche sofort erstellen.
  // Das echte Bild wird anschliessend eingesetzt.
  if (!CAMOU_V2_CANVASES[index]) {
    drawWrappedPanel(
      globeContext,
      index,
      index === 1 || index === 2 || index === 3 || index === 4
        ? null
        : camouPendingPhoto
    );
  }

  void camouPrepareSection(index);
}

// Normales Nachladen strikt nacheinander.
async function camouLoadRemainingSections() {
  if (camouBackgroundStarted) return;

  camouBackgroundStarted = true;

  // MUSIC, VISUALS, ECHOES, CONTACT.
  for (const index of [1, 2, 3, 4]) {
    const state = camouSectionLoadState[index];

    // Bereits geladen oder durch Navigation gestartet?
    if (state.ready || state.promise) continue;

    // Vor jedem weiteren Bereich freie Zeit abwarten.
    await camouWaitForIdle();

    if (state.ready || state.promise) continue;

    await camouPrepareSection(index);
  }
}

// Zuerst HOME. Danach die Hintergrundwarteschlange.
createGlobeTexture()
  .then(texture => {
    globe.material.map = texture;
    globe.material.needsUpdate = true;
    sceneNeedsRender = true;

    console.info("CAMOU: HOME-Kugel geladen.");

    camouHomeReady = true;

    // Sehr fruehe Navigationswünsche berücksichtigen.
    for (let index = 1; index < sections.length; index++) {
      if (camouSectionLoadState[index].urgent) {
        camouPrioritizeSection(index);
      }
    }

    // HOME zunaechst rendern lassen.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        void camouLoadRemainingSections();
      });
    });
  })
  .catch(error => {
    console.error(
      "CAMOU: Fehler beim Laden der Kugeltextur",
      error
    );
  });

/* =========================================
   VIDEO AUF GENEIGTEM BILDRAHMEN
========================================= */

function updateHomeVideoFrame() {

  if (
    !homeVideoStarted ||
    !globeTexture ||
    homeVideo.readyState < 2
  ) return;

  eachIslandInstance(
    0,
    (x, y, p) => {
      globeContext.save();

      islandTransform(
        globeContext,
        x,
        y,
        p
      );

      paintPhoto(
        globeContext,
        0,
        null,
        true
      );

      globeContext.restore();
    }
  );

  globeTexture.needsUpdate = true;
  sceneNeedsRender = true;
}

/* =========================================
   NAVIGATION / POSITIONEN
========================================= */

function currentIndex() {
  const x =
    -Math.sin(rotationY) * Math.cos(rotationX);

  const y = Math.sin(rotationX);

  const z =
    Math.cos(rotationY) * Math.cos(rotationX);

  let best = 0;
  let bestDot = -Infinity;

  PLACES.forEach((p, i) => {
    const dot =
      x * p.nx +
      y * p.ny +
      z * p.nz;

    if (dot > bestDot) {
      bestDot = dot;
      best = i;
    }
  });

  return best;
}

let lastIndicatorIndex = -1;

function updateIndicator() {
  const index = currentIndex();

  if (index === lastIndicatorIndex) return;
  lastIndicatorIndex = index;

  $("current-section").textContent =
    sections[index].name;

  $("section-number").textContent =
    `${String(index + 1).padStart(2, "0")} / 05`;

  navButtons.forEach((button, i) => {
    button.classList.toggle(
      "active",
      i === index
    );
  });
}

function goToSection(index) {
  const i = ((index % 5) + 5) % 5;
  const p = PLACES[i];

  velocityX = 0;
  velocityY = 0;

  isDragging = false;
  pointers.clear();
  pointerStart = null;

  stage.classList.remove("dragging");

  // Zielposition berechnen
  targetRotationX = p.lat * RAD;

  let yaw = -p.lon * RAD;

  while (yaw - rotationY > Math.PI) {
    yaw -= Math.PI * 2;
  }

  while (yaw - rotationY < -Math.PI) {
    yaw += Math.PI * 2;
  }

  targetRotationY = yaw;

  // Die neue Ausrichtung des Zielbereichs beim Zoomen ausgleichen.
  // Roll um die Welt-Z-Achse: Der anvisierte Bereich bleibt frontal
  // und in der Standardansicht so lesbar wie bisher.
  let roll = CAMOU_PANEL_ROLL_DEG[i] * RAD;
  while (roll - camera.rotation.z > Math.PI) roll -= 2 * Math.PI;
  while (roll - camera.rotation.z < -Math.PI) roll += 2 * Math.PI;
  camouNavTargetRoll = roll;

  // Navigationsflug starten
  camouNavPhase = "out";
  camouNavStartedAt = performance.now();
  camouNavZoomFrom = currentZoom;

  menuAnimating = true;
  sceneNeedsRender = true;
}

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    goToSection(
      Number(button.dataset.section)
    );
  });
});

$("logo")?.addEventListener(
  "click",
  event => {
    event.preventDefault();
    goToSection(0);
  }
);

/* =========================================
   SPOTIFY POPUP
========================================= */

const spotifyModal = $("spotify-modal");
const spotifyPlayer = $("spotify-modal-player");
const spotifyClose = $("spotify-modal-close");

let spotifyOpen = false;

if (spotifyModal) {
  document.body.appendChild(spotifyModal);
}

function openSpotifyModal() {
  if (!spotifyModal || spotifyOpen) return;

  spotifyOpen = true;

  velocityX = 0;
  velocityY = 0;
  isDragging = false;
  menuAnimating = false;

  spotifyModal.hidden = false;
  spotifyModal.style.display = "flex";

  document.body.classList.add(
    "spotify-dialog-open"
  );

  if (spotifyPlayer) {
    spotifyPlayer.src =
      spotifyPlayer.dataset.src ||
      "https://open.spotify.com/embed/artist/7pajHvUWNCnOPhDPyH4M6x?theme=0";
  }

  spotifyClose?.focus({
    preventScroll: true
  });
}

function closeSpotifyModal() {
  if (!spotifyModal) return;

  spotifyOpen = false;

  spotifyModal.hidden = true;
  spotifyModal.style.display = "none";

  document.body.classList.remove(
    "spotify-dialog-open"
  );

  spotifyPlayer?.removeAttribute("src");
}

spotifyClose?.addEventListener(
  "click",
  event => {
    event.preventDefault();
    event.stopPropagation();
    closeSpotifyModal();
  }
);

spotifyModal?.addEventListener(
  "pointerdown",
  event => {
    if (
      event.target === spotifyModal ||
      event.target.closest?.(
        "[data-close-spotify]"
      )
    ) {
      closeSpotifyModal();
    }
  }
);

/* =========================================
   CONTACT POPUP
========================================= */

const CONTACT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycby3SfFxFDJQZNL0PxI75Z0O_HyDZl_MoC2b8jcW5PLy0kwPAuiOnK9macrxFTaUboXftg/exec";

const contactModal = $("contact-modal");
const contactForm = $("contact-form");

const contactClose = $("contact-modal-close");
const contactStatus = $("contact-status");
const contactSubmit = $("contact-submit");

let contactOpen = false;
let contactSending = false;

if (contactModal) {
  document.body.appendChild(contactModal);
}

function openContactModal() {
  if (!contactModal || contactOpen) return;

  contactOpen = true;

  velocityX = 0;
  velocityY = 0;
  isDragging = false;
  menuAnimating = false;

  contactModal.hidden = false;
  contactModal.style.display = "flex";

  document.body.classList.add(
    "contact-dialog-open"
  );

  contactModal
    .querySelector('input[name="name"]')
    ?.focus({ preventScroll: true });
}

function closeContactModal() {
  if (!contactModal) return;

  contactOpen = false;

  contactModal.hidden = true;
  contactModal.style.display = "none";

  document.body.classList.remove(
    "contact-dialog-open"
  );
}

contactClose?.addEventListener(
  "click",
  event => {
    event.preventDefault();
    closeContactModal();
  }
);

contactModal?.addEventListener(
  "click",
  event => {
    if (
      event.target === contactModal ||
      event.target.closest?.(
        "[data-close-contact]"
      )
    ) {
      closeContactModal();
    }
  }
);

contactForm?.addEventListener(
  "submit",
  async event => {
    event.preventDefault();

    if (
      contactSending ||
      !contactForm.reportValidity()
    ) return;

    contactSending = true;

    if (contactSubmit) {
      contactSubmit.disabled = true;
    }

    if (contactStatus) {
      contactStatus.textContent =
        "Nachricht wird übertragen …";
    }

    const data = new FormData(contactForm);

// Honeypot prüfen
if (data.get("website")) {
  if (contactStatus) {
    contactStatus.textContent =
      "Senden nicht möglich.";
  }

  contactSending = false;

  if (contactSubmit) {
    contactSubmit.disabled = false;
  }

  return;
}

    try {
      await fetch(CONTACT_SCRIPT_URL, {
        method: "POST",
        body: data,
        mode: "no-cors"
      });

      if (contactStatus) {
        contactStatus.textContent =
          "Nachricht gesendet. Ich danke dir.";
      }
    } catch (error) {
      console.error(
        "CAMOU Kontaktformular:",
        error
      );

      if (contactStatus) {
        contactStatus.textContent =
          "Übertragung fehlgeschlagen.";
      }
    } finally {
      contactSending = false;

      if (contactSubmit) {
        contactSubmit.disabled = false;
      }
    }
  }
);

/* =========================================
   3D KLICKERKENNUNG
========================================= */

function texturePoint(event) {
  const rect =
    renderer.domElement.getBoundingClientRect();

  pointer.set(
    (event.clientX - rect.left) /
      rect.width * 2 - 1,

    -(
      (event.clientY - rect.top) /
        rect.height * 2 - 1
    )
  );

  globeGroup.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);

  raycaster.setFromCamera(
    pointer,
    camera
  );

  const hit =
    raycaster.intersectObject(globe)[0];

  if (!hit?.uv) return null;

  return {
    x: hit.uv.x * MAP_W,
    y: (1 - hit.uv.y) * MAP_H
  };
}

function islandPoint(point, index) {
  if (!point) return null;

  const p = PLACES[index];

  let dx = point.x - p.x;

  if (dx > MAP_W / 2) {
    dx -= MAP_W;
  }

  if (dx < -MAP_W / 2) {
    dx += MAP_W;
  }

  const dy = point.y - p.y;

  const c = Math.cos(p.tiltR);
  const s = Math.sin(p.tiltR);

  return {
    x: c * dx + s * dy,
    y: -s * dx + c * dy
  };
}

function photoPoint(point, index) {
  const local = islandPoint(point, index);

  if (!local) return null;

  const p = PLACES[index];

  const dx = local.x - p.imageX;
  const dy = local.y - PHOTO_Y;

  const c = Math.cos(p.photoR);
  const s = Math.sin(p.photoR);

  return {
    x: c * dx + s * dy,
    y: -s * dx + c * dy
  };
}

function inImage(point, index) {
  const q = photoPoint(point, index);

  return !!q &&
    Math.abs(q.x) <= PHOTO_W / 2 &&
    Math.abs(q.y) <= PHOTO_H / 2;
}

const CAMOU_VISUAL_VIEWER = Object.freeze({
  bodyWidth: 526,
  bodyHeight: 448,
  bodyY: -236,
  photoInsetX: 20,
  photoInsetTop: 82,
  photoInsetBottom: 76,
  navY: 184,
  navRadius: 24,
  navGap: 68
});

// Hitbox des Links in derselben lokalen Texturkoordinate wie die
// Fotoanzeige. Damit stimmen Klickposition und sichtbarer Text auch
// auf der gedrehten Globusoberflaeche ueberein.
function camouVisualFilenameHit(point) {
  if (visualIndex !== 1 || camouWorldMode !== "camou") return false;
  const q = photoPoint(point, 2);
  if (!q) return false;

  const x = q.x / CONFIG.visualScale;
  const y = q.y / CONFIG.visualScale;
  const filenameX = -CAMOU_VISUAL_VIEWER.bodyWidth / 2
    + CAMOU_VISUAL_VIEWER.photoInsetX + 3;
  const filenameY = CAMOU_VISUAL_VIEWER.bodyY
    + CAMOU_VISUAL_VIEWER.photoInsetTop - 7;

  const canvas = CAMOU_V2_CANVASES[2];
  const context = canvas?.getContext("2d");
  let labelWidth = 112;
  if (context) {
    context.save();
    context.font = "400 10.5px Segoe UI, Arial, sans-serif";
    labelWidth = context.measureText(CAMOU_VISUAL_DISPLAY_NAMES[1]).width;
    context.restore();
  }

  return x >= filenameX - 8 && x <= filenameX + labelWidth + 12 &&
    y >= filenameY - 14 && y <= filenameY + 14;
}

function camouSetVisualLinkHover(active) {
  const next = Boolean(active);
  if (camouVisualLinkHover === next) return;
  camouVisualLinkHover = next;
  refreshVisualsTexture();
}

function camouVisualNavDirectionAt(point) {
  const q = photoPoint(point, 2);

  if (!q) return 0;

  const x = q.x / CONFIG.visualScale;
  const y = q.y / CONFIG.visualScale;

  const buttons = [
    { x: -CAMOU_VISUAL_VIEWER.navGap / 2, y: CAMOU_VISUAL_VIEWER.navY, dir: -1 },
    { x:  CAMOU_VISUAL_VIEWER.navGap / 2, y: CAMOU_VISUAL_VIEWER.navY, dir:  1 }
  ];

  for (const button of buttons) {
    if (Math.hypot(x - button.x, y - button.y) <= CAMOU_VISUAL_VIEWER.navRadius + 10) {
      return button.dir;
    }
  }

  return 0;
}

function handleGlobeClick(event) {
  const point = texturePoint(event);

  if (!point) return;

  // Nur beim zweiten Bild ist der angezeigte Dateiname ein Hyperlink.
  if (camouVisualFilenameHit(point)) {
    window.open(CAMOU_VISUAL_LINK_URL, "_blank", "noopener,noreferrer");
    return;
  }

  // Spotify: ausschliesslich der unterstrichene FRAGMENTE-Titel ist klickbar.
  if (camouMusicTitleHit(point)) {
    openSpotifyModal();
    return;
  }

  // Contact: Link ist ausschliesslich der unterstrichene Titel.
  if (camouContactTitleHit(point)) {
    openContactModal();
    return;
  }

  // Kompass, Checkbox und Social Links.
  const echoPoint = islandPoint(point, 3);

  if (echoPoint) {
    const p = PLACES[3];

    const dx =
      echoPoint.x - p.imageX;

    const dy =
      echoPoint.y - COMPASS_Y;

    const controlY =
      echoPoint.y - SENSOR_CONTROL.y;

    if (
      dx >= SENSOR_CONTROL.hitLeft &&
      dx <= SENSOR_CONTROL.hitRight &&
      controlY >= SENSOR_CONTROL.hitTop &&
      controlY <= SENSOR_CONTROL.hitBottom
    ) {
      requestSensorAccess();
      return;
    }

    const link = SOCIAL.find(item => {
      const x =
        Math.cos(item.angle) * compassRadius;

      const y =
        Math.sin(item.angle) * compassRadius;

      return Math.hypot(
        dx - x,
        dy - y
      ) < 39;
    });

    if (link) {
      window.open(
        link.url,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }
  }

  // Home Video.
  if (
    inImage(point, 0) &&
    !homeVideoStarting
  ) {
    if (
      homeVideoStarted &&
      !homeVideo.paused
    ) {
      homeVideo.pause();
      homeVideoPlaying = false;
      camouPlayAmbientIfPossible();

      stopHomeVideoFrameUpdates();
      updateHomeVideoFrame();
      return;
    }

    homeVideoStarting = true;
    // Der Loop wird NICHT mehr abrupt gestoppt: die play-Events
    // blenden ihn bei erfolgreichem Videostart innerhalb von 2 s aus.
    homeVideo.play()
      .then(() => {
        homeVideoStarted = true;
        homeVideoPlaying = true;
        homeVideoStarting = false;
        // Falls zwischen Play-Klick und Promise-Aufloesung zum zweiten
        // Planeten gewechselt wurde, dort ausschliesslich Wind abspielen.
        if (camouSoundscapeMode === "planet") {
          homeVideo.pause();
          homeVideoPlaying = false;
          stopHomeVideoFrameUpdates();
          updateHomeVideoFrame();
          camouPlaySelectedAmbientIfPossible();
          return;
        }
        // Fallback fuer Browser, die "playing" erst verzoegert melden.
        camouFadeAmbientForVideo();

        updateHomeVideoFrame();
        startHomeVideoFrameUpdates();
      })
      .catch(error => {
        homeVideoStarting = false;
        camouPlayAmbientIfPossible();

        console.error(
          "CAMOU Home-Video:",
          error
        );

        alert(
          "Das HOME-Video konnte nicht gestartet werden."
        );
      });
  }
}

/* =========================================
   ZOOM
========================================= */

function setZoom(value) {
  currentZoom = clamp(
    value,
    CONFIG.minZoom,
    CONFIG.maxZoom
  );

  camera.position.z = currentZoom;
  sceneNeedsRender = true;
}

$("zoom-in")?.addEventListener(
  "click",
  event => {
    event.stopPropagation();
    setZoom(currentZoom - 0.7);
  }
);

$("zoom-out")?.addEventListener(
  "click",
  event => {
    event.stopPropagation();
    setZoom(currentZoom + 0.7);
  }
);

$("zoom-reset")?.addEventListener(
  "click",
  event => {
    event.stopPropagation();
    setZoom(defaultZoom);
  }
);

const zoomControls =
  document.querySelector(".zoom-controls");

for (const type of [
  "pointerdown",
  "pointermove",
  "pointerup",
  "pointercancel"
]) {
  zoomControls?.addEventListener(
    type,
    event => event.stopPropagation()
  );
}

stage.addEventListener(
  "wheel",
  event => {
    if (
      event.target.closest(".zoom-controls")
    ) return;

    if (camouWorldFlight) return;

    // Browser-Zoom durch Zwei-Finger-Geste verhindern
    if (event.ctrlKey) {
      event.preventDefault();

      setZoom(
        currentZoom + event.deltaY * 0.008
      );

      return;
    }

    setZoom(
      currentZoom + event.deltaY * 0.008
    );
  },
  { passive: false }
);

/* =========================================
   DRAG UND TOUCH
========================================= */

stage.addEventListener(
  "pointerdown",
  event => {
        if (
      spotifyOpen ||
      contactOpen ||
      event.target !== renderer.domElement ||
      camouWorldFlight
    ) return;

    const point = texturePoint(event);

        // Visuals: Vor- / Zurueck-Buttons der Fotoanzeige.
    if (camouWorldMode !== "planet") {
      const navDirection = camouVisualNavDirectionAt(point);
      if (navDirection) {
        visualNavPointer = event.pointerId;
        visualNavMoved = false;
        visualNavStartX = event.clientX;
        visualNavStartY = event.clientY;
        visualNavDirection = navDirection;

        stage.setPointerCapture(event.pointerId);
        return;
      }
    }

    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY
    });

    pointerStart = {
      x: event.clientX,
      y: event.clientY
    };

    stage.setPointerCapture(
      event.pointerId
    );

    if (pointers.size === 1) {
      isDragging = true;

      previousX = event.clientX;
      previousY = event.clientY;

      lastTime = performance.now();

      velocityX = 0;
      velocityY = 0;
      menuAnimating = false;

      stage.classList.add("dragging");
      $("hint")?.classList.add("hidden");
} else if (pointers.size === 2) {
  isDragging = false;
  pointerStart = null;

  const points = [...pointers.values()];

  // Abstand für Zoom speichern
  pinchDistance = distance(
    points[0],
    points[1]
  );

  pinchZoom = currentZoom;

  // Ausgangswinkel der beiden Finger
  pinchAngle = Math.atan2(
    points[1].y - points[0].y,
    points[1].x - points[0].x
  );

  // Laufende Menüanimation beenden
  menuAnimating = false;

  // Ungewolltes Weiterdrehen verhindern
  velocityX = 0;
  velocityY = 0;
}
  }
);

stage.addEventListener(
  "pointermove",
  event => {
        // Visuals: Klick-Buttons der Windows-Fotoanzeige.
    if (visualNavPointer === event.pointerId) {
      if (
        Math.hypot(
          event.clientX - visualNavStartX,
          event.clientY - visualNavStartY
        ) > 12
      ) {
        visualNavMoved = true;
      }

      return;
    }

    if (!pointers.has(event.pointerId)) {
      return;
    }

    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY
    });

    // Zwei-Finger-Geste: Zoom und intuitive Rotation
if (pointers.size >= 2) {
  const points = [...pointers.values()];

  // Abstand zwischen den Fingern
  const currentDistance = distance(
    points[0],
    points[1]
  );

  // Zoom beibehalten
  if (pinchDistance > 0 && currentDistance > 0) {
    setZoom(
      pinchZoom * (
        pinchDistance / currentDistance
      )
    );
  }

  // Winkel zwischen den Fingern
  const currentAngle = Math.atan2(
    points[1].y - points[0].y,
    points[1].x - points[0].x
  );

  // Winkeländerung berechnen
  const delta = wrapAngle(
    currentAngle - pinchAngle
  );

  // Zwei-Finger-Drehung:
  // CAMOU dreht weiterhin die Kamera.
  // Der Projektplanet dreht sich selbst.
  if (
    camouWorldMode === "planet" &&
    !camouWorldFlight
) {

    // Zweiten Planeten direkt drehen
    camouRollExplorePlanet(-delta);

} else {

    // Hauptkugel unverändert
    camera.rotation.z += delta;

}

  // Winkel für nächste Bewegung speichern
  pinchAngle = currentAngle;

  sceneNeedsRender = true;

  return;
}

    if (!isDragging) return;

    const now = performance.now();

    const dt = Math.max(
      1,
      now - lastTime
    );

    const dx =
      event.clientX - previousX;

    const dy =
      event.clientY - previousY;

    const factor = Math.min(
      dt / 16, 2
    );

// Kameraneigung bei manueller Drehung berücksichtigen

const roll = camera.rotation.z;

const cosRoll = Math.cos(roll);
const sinRoll = Math.sin(roll);

const horizontal = camouWorldMode === "planet"
    ? dx
    : dx * cosRoll + dy * sinRoll;

const vertical = camouWorldMode === "planet"
    ? dy
    : dy * cosRoll - dx * sinRoll;
     
// Etwas feinfühligere Steuerung
const sensitivity = CONFIG.dragSpeed * 0.80;


const mx = horizontal * sensitivity;
const my = vertical * sensitivity;

// Horizontale Drehrichtung an die
// aktuelle Ausrichtung anpassen.
const horizontalDirection =
  camouHorizontalDirection();

if (camouWorldMode === "planet") {

    // Zweiten Planeten direkt und gleichmässig drehen.
    // Keine zusätzliche Richtungsumkehr.
    camouRotateExplorePlanet(mx, my);

} else {

    // Hauptkugel unverändert
    rotationY += mx * horizontalDirection;
    rotationX += my;

}

// Geschwindigkeit in Bildschirmrichtung
// speichern. Die Korrektur erfolgt auch
// beim Nachlaufen separat.
velocityY = mx / factor;
velocityX = my / factor;

    previousX = event.clientX;
    previousY = event.clientY;

    lastTime = now;

    updateIndicator();
  }
);

/* =========================================
   POINTER RELEASE
========================================= */

function releasePointer(event) {
    // Visuals: Buttons der Fotoanzeige.
  if (visualNavPointer === event.pointerId) {
    if (event.type === "pointerup" && !visualNavMoved) {
      if (visualNavDirection < 0) previousVisualSlide();
      else advanceVisualSlide();
    }

    visualNavPointer = null;
    visualNavMoved = false;
    visualNavDirection = 0;
    return;
  }

  if (!pointers.has(event.pointerId)) {
    return;
  }

  if (
    event.type === "pointerup" &&
    pointerStart &&
    distance(
      {
        x: event.clientX,
        y: event.clientY
      },
      pointerStart
    ) <= 7 &&
    !spotifyOpen &&
    !contactOpen
  ) {
    handleGlobeClick(event);
  }

  pointerStart = null;
  pointers.delete(event.pointerId);

  if (pointers.size === 0) {
    isDragging = false;
    stage.classList.remove("dragging");
  } else if (pointers.size === 1) {
    const point = [
      ...pointers.values()
    ][0];

    previousX = point.x;
    previousY = point.y;

    lastTime = performance.now();

    velocityX = 0;
    velocityY = 0;
    isDragging = true;
  }
}

stage.addEventListener(
  "pointerup",
  releasePointer
);

stage.addEventListener(
  "pointercancel",
  releasePointer
);

stage.addEventListener(
  "lostpointercapture",
  releasePointer
);


/* =========================================
   TASTATUR
========================================= */

window.addEventListener(
  "keydown",
  event => {

    // Escape: Modale Fenster schliessen
    if (event.key === "Escape") {
      if (contactOpen) {
        closeContactModal();
      } else if (spotifyOpen) {
        closeSpotifyModal();
      }

      return;
    }

    if (spotifyOpen || contactOpen || youtubeOpen) return;

    if (
      ["INPUT", "TEXTAREA", "SELECT"].includes(
        document.activeElement?.tagName
      )
    ) return;

    // Während eines Planetenflugs keine Steuerung
    if (camouWorldFlight) return;

    // -----------------------------------------
    // PFEIL RECHTS
    // -----------------------------------------

    if (event.key === "ArrowRight") {
      event.preventDefault();

      if (camouWorldMode === "planet") {

        camouRotateExplorePlanet(0.25, 0);

      } else {

        // Hauptkugel unverändert
        goToSection(currentIndex() + 1);

      }
    }

    // -----------------------------------------
    // PFEIL LINKS
    // -----------------------------------------

    if (event.key === "ArrowLeft") {
      event.preventDefault();

      if (camouWorldMode === "planet") {

        camouRotateExplorePlanet(-0.25, 0);

      } else {

        // Hauptkugel unverändert
        goToSection(currentIndex() - 1);

      }
    }

    // -----------------------------------------
    // PFEIL OBEN
    // -----------------------------------------

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (camouWorldMode === "planet") {

        camouRotateExplorePlanet(0, -0.25);

      } else {

        // Hauptkugel unverändert
        rotationX -= 0.25;

      }

      sceneNeedsRender = true;
    }

    // -----------------------------------------
    // PFEIL UNTEN
    // -----------------------------------------

    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (camouWorldMode === "planet") {

        camouRotateExplorePlanet(0, 0.25);

      } else {

        // Hauptkugel unverändert
        rotationX += 0.25;

      }

      sceneNeedsRender = true;
    }

    // -----------------------------------------
    // ZOOM
    // -----------------------------------------

    if (
      event.key === "+" ||
      event.key === "="
    ) {
      setZoom(currentZoom - 0.7);
    }

    if (event.key === "-") {
      setZoom(currentZoom + 0.7);
    }

    if (event.key === "0") {
      setZoom(defaultZoom);
    }

  }
);


/* =========================================
   ANIMATION
========================================= */

let lastShownSensorMode = "";
const camouProjectYawAxis = new THREE.Vector3(0, 1, 0);
const camouProjectYawQuat = new THREE.Quaternion();

/* =========================================
   PROJEKTPLANET / FREIE 3D-ROTATION
========================================= */

// Aktuelle Ausrichtung des zweiten Planeten
const camouExploreQuaternion = new THREE.Quaternion();

// Bildschirmachsen
const camouExploreAxisX = new THREE.Vector3(1, 0, 0);
const camouExploreAxisY = new THREE.Vector3(0, 1, 0);
const camouExploreAxisZ = new THREE.Vector3(0, 0, 1);

// Temporäre Quaternionen
const camouExploreStepX = new THREE.Quaternion();
const camouExploreStepY = new THREE.Quaternion();
const camouExploreStepZ = new THREE.Quaternion();

function camouRotateExplorePlanet(dx, dy) {

    // Horizontale Mausbewegung
    camouExploreStepY.setFromAxisAngle(
        camouExploreAxisY,
        dx
    );

    // Vertikale Mausbewegung
    camouExploreStepX.setFromAxisAngle(
        camouExploreAxisX,
        dy
    );

    // Neue Rotation direkt übernehmen
    camouExploreQuaternion
        .premultiply(camouExploreStepY)
        .premultiply(camouExploreStepX)
        .normalize();

    sceneNeedsRender = true;
}

function camouRollExplorePlanet(angle) {

    camouExploreStepZ.setFromAxisAngle(
        camouExploreAxisZ,
        angle
    );

    camouExploreQuaternion
        .premultiply(camouExploreStepZ)
        .normalize();

    sceneNeedsRender = true;
}

function camouGetExploreQuaternion() {
    return camouExploreQuaternion;
}



function camouHorizontalDirection() {

  // Diese Richtungskorrektur gilt nur
  // für die Hauptkugel.

  return Math.cos(rotationX) < 0 ? -1 : 1;

}
let camouLastAnimationTime = null;
function animate(now = 0) {
  requestAnimationFrame(animate);
const frameDelta = camouLastAnimationTime === null
  ? 16.67
  : Math.min(50, Math.max(1, now - camouLastAnimationTime));

camouLastAnimationTime = now;

const frictionFactor = Math.pow(
  CONFIG.friction,
  frameDelta / 16.67
);
  // ctrlz besitzt waehrend des Fluges exklusiv die Kamera.
  // Keine Navigation, Zoom-Updates oder zweite Animationsschleife.
  if (camouCtrlzState) {
    camouCtrlzTick(now);
    renderer.render(scene, camera);
    sceneNeedsRender = false;
    return;
  }

  if (camouWorldFlight) camouUpdateWorldFlight(now);

  /* NAVIGATION – DREI PHASEN */

  if (!isDragging && menuAnimating) {

    const elapsed = Math.max(
      0,
      now - camouNavStartedAt
    );

    // Phase 1: Herauszoomen
    if (camouNavPhase === "out") {

      const t = smooth(
        elapsed / CAMOU_ZOOM_OUT_MS
      );

      setZoom(
        lerp(
          camouNavZoomFrom,
          CAMOU_OVERVIEW_ZOOM,
          t
        )
      );

      if (elapsed >= CAMOU_ZOOM_OUT_MS) {
        setZoom(CAMOU_OVERVIEW_ZOOM);

        camouNavRotFromX = rotationX;
        camouNavRotFromY = rotationY;
        camouNavRollFrom = camera.rotation.z;

        camouNavPhase = "turn";
        camouNavStartedAt = now;
      }

    // Phase 2: Kugel drehen
    } else if (camouNavPhase === "turn") {

      const t = smooth(
        elapsed / CAMOU_ROTATE_MS
      );

      rotationX = lerp(
        camouNavRotFromX,
        targetRotationX,
        t
      );

      rotationY = lerp(
        camouNavRotFromY,
        targetRotationY,
        t
      );

      camera.rotation.z = lerp(
        camouNavRollFrom,
        camouNavTargetRoll,
        t
      );

      sceneNeedsRender = true;

      if (elapsed >= CAMOU_ROTATE_MS) {
        rotationX = targetRotationX;
        rotationY = targetRotationY;
        camera.rotation.z = camouNavTargetRoll;

        camouNavPhase = "in";
        camouNavStartedAt = now;
        camouNavZoomFrom = currentZoom;
      }

    // Phase 3: Hineinzoomen
    } else if (camouNavPhase === "in") {

      const t = smooth(
        elapsed / CAMOU_ZOOM_IN_MS
      );

      setZoom(
        lerp(
          camouNavZoomFrom,
          CAMOU_FOCUS_ZOOM,
          t
        )
      );

      if (elapsed >= CAMOU_ZOOM_IN_MS) {
        setZoom(CAMOU_FOCUS_ZOOM);

        menuAnimating = false;
        camouNavPhase = "idle";
      }
    }
     

} else if (!isDragging && !camouWorldFlight) {

    const horizontalDirection =
        camouHorizontalDirection();

    // Drehbewegung an die vergangene Zeit anpassen.
    const frameFactor = frameDelta / 16.67;

    if (camouWorldMode === "planet") {

        if (velocityX !== 0 || velocityY !== 0) {
            camouRotateExplorePlanet(
                velocityY * frameFactor,
                velocityX * frameFactor
            );
        }

    } else {

        rotationY +=
            velocityY * horizontalDirection * frameFactor;

        rotationX += velocityX * frameFactor;
    }

    velocityY *= frictionFactor;
    velocityX *= frictionFactor;


    if (Math.abs(velocityY) < 0.00004) {
        velocityY = 0;
    }

    if (Math.abs(velocityX) < 0.00004) {
        velocityX = 0;
    }
}

    globeGroup.rotation.set(
    rotationX,
    rotationY,
    0
  );


if (camouSecondPlanetGroup) {
  const f = camouWorldFlight;

  if (f || camouWorldMode === "planet") {

    if (f?.planetOrientation) {
      // Die beim Rueckflug gespeicherte
      // Erkundungsrichtung verwenden.
      camouProjectYawQuat.copy(
        f.planetOrientation
      );

    } else if (f) {
      // Automatische Drehung beim Hinflug.
      camouProjectYawQuat.setFromAxisAngle(
        camouProjectYawAxis,
        f.planetYaw ?? 0
      );

    } else {
      // Freies Drehen nach dem Hinflug.
      camouProjectYawQuat.copy(
        camouGetExploreQuaternion()
      );
    }

    camouSecondPlanetGroup.quaternion
      .copy(camera.quaternion)
      .multiply(camouProjectYawQuat);

  } else {
    camouSecondPlanetGroup.rotation.set(
      0, 0, 0
    );
  }
}
// Auch bei manueller Bedienung den
// Projektplaneten samt Inhalt skalieren.
camouUpdateExplorePlanetSize();
// Die Feder bewegt sich organisch auf der tatsaechlichen Kugeloberflaeche.
camouUpdateFeather(now);
  // Video nur bei neuen Frames.
  if (
    homeVideoPlaying &&
    typeof homeVideo.requestVideoFrameCallback !== "function" &&
    now - lastVideoFallbackPaint >= 33
  ) {
    lastVideoFallbackPaint = now;
    updateHomeVideoFrame();
  }

  const deltaX =
    rotationX - lastGlobeX;

  const deltaY =
    rotationY - lastGlobeY;

  if (
    Math.abs(deltaX) > 1e-9 ||
    Math.abs(deltaY) > 1e-9
  ) {
    sceneNeedsRender = true;
  }

  lastGlobeX = rotationX;
  lastGlobeY = rotationY;

  fallbackAngle = wrapAngle(
    fallbackAngle +
    deltaY * 0.85 +
    deltaX * 0.35
  );

  const mode = sensorMode();

  if (mode === "KOMPASS AKTIV") {
    targetNeedleAngle =
      -sensorHeading * Math.PI / 180;
  } else if (mode === "BEWEGUNG AKTIV") {
    targetNeedleAngle = motionAngle;
  } else {
    targetNeedleAngle = fallbackAngle;
  }

  if (mode !== lastShownSensorMode) {
    lastShownSensorMode = mode;
    sensorStatusText = mode;
    refreshEchoesTexture();
  }

  const needleDelta = wrapAngle(
    targetNeedleAngle - needleAngle
  );

  if (Math.abs(needleDelta) > 0.0005) {
    needleAngle = wrapAngle(
      needleAngle +
      needleDelta * 0.12
    );

    if (
      currentIndex() === 3 &&
      now - lastCompassDraw > 32
    ) {
      refreshEchoesTexture();
      lastCompassDraw = now;
    }
  }

  // Nur rendern, wenn sich etwas geändert hat.
  if (sceneNeedsRender) {
    sceneNeedsRender = false;

    renderer.render(
      scene,
      camera
    );
  }

  updateIndicator();
}

requestAnimationFrame(animate);

/* =========================================
   RESIZE
========================================= */

function resize() {
  const w = Math.max(
    1, container.clientWidth
  );

  const h = Math.max(
    1, container.clientHeight
  );

  camera.aspect = w / h;
  camera.updateProjectionMatrix();
   updateCosmosPositions();

  renderer.setSize(w, h);

renderer.setPixelRatio(
  Math.min(
    window.devicePixelRatio,
    mobile ? 1.5 : 2
  )
);

  sceneNeedsRender = true;
}

window.addEventListener(
  "resize",
  resize
);
// Cosmos beim ersten Laden positionieren
updateCosmosPositions();
setZoom(defaultZoom);
updateIndicator();

/* ENDE CAMOU – EXPLORE GLOBE */

/* ============================================================
   CAMOU – ENTDECKER-KUGEL V2
   VERZERRUNGSARME INHALTE

   Diesen Block EINMAL am Ende der aktuellen
   script.js einfuegen.
============================================================ */

const CAMOU_V2_W = 960;
const CAMOU_V2_H = 760;
const CAMOU_V2_SCALE = mobile ? 0.00222 : 0.00296;
const CAMOU_MOBILE_SIDE_SCALE = 0.80;
const CAMOU_HOME_VIDEO_SCALE = mobile ? 1.10 : 1.20;

// Der gesamte ??-Inhalt (Titel, Untertitel, TV, Hebel) wandert leicht
// nach rechts oben. Die gebogene Flaeche und die Navigation bleiben gleich.
const CAMOU_VISUALS_OFFSET = Object.freeze({ x: 52, y: -42 });

const CAMOU_V2_CANVASES = [];
const CAMOU_V2_TEXTURES = [];
const CAMOU_V2_MESHES = [];
const CAMOU_V2_IMAGES = [];

let CAMOU_V2_SHOW_LABELS = false;

/* =========================================
   NEUE VERTEILUNG DER BEREICHE
========================================= */

const CAMOU_V2_PLACES = [
  {
    lon: -155,
    lat: 32,
    tilt: -4,
    photoTilt: 4,
    imageX: 15,
    textX: -20
  },
  {
    lon: -105,
    lat: -33,
    tilt: 3,
    photoTilt: -4,
    imageX: -205,
    textX: 214
  },
  {
    lon: 5,
    lat: 34,
    tilt: -4,
    photoTilt: 4,
    imageX: 10,
    textX: -20
  },
  {
    lon: -3,
    lat: -35,
    tilt: 3,
    photoTilt: 0,
    imageX: 0,
    textX: 12
  },
  {
    lon: 125,
    lat: 1,
    tilt: -4,
    photoTilt: 5,
    imageX: -205,
    textX: 214
  }
];

for (let i = 0; i < PLACES.length; i++) {
  const p = PLACES[i];

  Object.assign(p, CAMOU_V2_PLACES[i]);

  // Bilder auf Smartphones mittiger platzieren
  if (mobile && i === 1) p.imageX = -95;
  if (mobile && i === 4) p.imageX = 50;

  const lon = p.lon * RAD;
  const lat = p.lat * RAD;

  p.tiltR = (p.tilt + CAMOU_PANEL_ROLL_DEG[i]) * RAD;
  p.photoR = p.photoTilt * RAD;

  p.nx = Math.cos(lat) * Math.sin(lon);
  p.ny = Math.sin(lat);
  p.nz = Math.cos(lat) * Math.cos(lon);
}

/* =========================================
   GEKRUEMMTE 3D-INHALTSFLAECHEN
========================================= */

function camouV2Geometry(p) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const columns = 26;
  const rows = 22;

  const lon = p.lon * RAD;
  const lat = p.lat * RAD;

  const normal = new THREE.Vector3(
    Math.cos(lat) * Math.sin(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.cos(lon)
  );

  const east = new THREE.Vector3(
    Math.cos(lon),
    0,
    -Math.sin(lon)
  );

  const north = new THREE.Vector3(
    -Math.sin(lat) * Math.sin(lon),
    Math.cos(lat),
    -Math.sin(lat) * Math.cos(lon)
  );

  const c = Math.cos(p.tiltR);
  const s = Math.sin(p.tiltR);

  for (let row = 0; row <= rows; row++) {
    const v = row / rows;

    for (let col = 0; col <= columns; col++) {
      const u = col / columns;

      const lx =
        (u - 0.5) * CAMOU_V2_W * CAMOU_V2_SCALE;

      const ly =
        (v - 0.5) * CAMOU_V2_H * CAMOU_V2_SCALE;

      const x = lx * c - ly * s;
      const y = lx * s + ly * c;

      const z = Math.sqrt(
        Math.max(
          0.01,
          CONFIG.radius ** 2 - x * x - y * y
        )
      );

      const point = normal
        .clone()
        .multiplyScalar(z + 0.018)
        .addScaledVector(east, x)
        .addScaledVector(north, y);

      positions.push(
        point.x,
        point.y,
        point.z
      );

      uvs.push(u, v);
    }
  }

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const a = row * (columns + 1) + col;
      const b = a + 1;
      const c = a + columns + 1;
      const d = c + 1;

      indices.push(
        a, c, b,
        b, c, d
      );
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      positions,
      3
    )
  );

  geometry.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(
      uvs,
      2
    )
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

/* =========================================
   EIGENE TEXTUREN PRO BEREICH
========================================= */

drawWrappedPanel = function(ctx, index, image) {
  CAMOU_V2_IMAGES[index] = image;

  if (!CAMOU_V2_CANVASES[index]) {
    const canvas = document.createElement("canvas");

    canvas.width = CAMOU_V2_W;
    canvas.height = CAMOU_V2_H;

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(
      camouV2Geometry(PLACES[index]),
      material
    );

    mesh.renderOrder = 2;
    mesh.userData.sectionIndex = index;

    globeGroup.add(mesh);

    CAMOU_V2_CANVASES[index] = canvas;
    CAMOU_V2_TEXTURES[index] = texture;
    CAMOU_V2_MESHES[index] = mesh;
  }

  refreshIsland(index);
};

/* =========================================
   BILDER / VIDEOS ZEICHNEN
========================================= */

// Bilder von HOME und MUSIC, ohne Sonderfall fuer CONTACT.
paintPhoto = function(ctx, index, image) {
  const p = PLACES[index];
  const photoY = mobile && index === 1 ? 150 : 112;

  ctx.save();
  ctx.translate(p.imageX, photoY);
  if (index === 0) {
    // Groessere HOME-Videoflaeche; MUSIC und CONTACT bleiben unveraendert.
    ctx.scale(CAMOU_HOME_VIDEO_SCALE, CAMOU_HOME_VIDEO_SCALE);
  } else if (mobile && index === 1) {
    ctx.scale(CAMOU_MOBILE_SIDE_SCALE, CAMOU_MOBILE_SIDE_SCALE);
  }
  ctx.rotate(p.photoR);

  ctx.fillStyle = "rgba(38,86,93,.92)";
  ctx.fillRect(-PHOTO_W / 2 - 7, -PHOTO_H / 2 - 7, PHOTO_W + 14, PHOTO_H + 14);

  ctx.save();
  ctx.beginPath();
  ctx.rect(-PHOTO_W / 2, -PHOTO_H / 2, PHOTO_W, PHOTO_H);
  ctx.clip();

  if (index === 0 && homeVideoStarted && homeVideo.readyState >= 2) {
    cover(ctx, homeVideo, -PHOTO_W / 2, -PHOTO_H / 2, PHOTO_W, PHOTO_H);
    if (homeVideo.paused) playButton(ctx, 0, 0);
  } else {
    cover(ctx, image, -PHOTO_W / 2, -PHOTO_H / 2, PHOTO_W, PHOTO_H);
    if (index === 0) playButton(ctx, 0, 0);
  }
  ctx.restore();

  if (index === 1) {
    drawOpenLabel(ctx, 0, -PHOTO_W / 2, -PHOTO_H / 2, PHOTO_W, PHOTO_H);
  }

  ctx.strokeStyle = "rgba(252,252,252,.78)";
  ctx.lineWidth = 2;
  ctx.strokeRect(-PHOTO_W / 2, -PHOTO_H / 2, PHOTO_W, PHOTO_H);
  ctx.restore();
};

/* =========================================
   CAMOU – ORGANISCHE TARNFARBZONEN
   NUR VISUALS UND ECHOES
========================================= */

const camouOrganicZones = new Map();

function camouDrawOrganicZone(ctx, index) {
  if (index !== 2 && index !== 3) return;

  // Muster einmal erzeugen und zwischenspeichern
  if (!camouOrganicZones.has(index)) {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 256;

    const c = canvas.getContext("2d");
    const image = c.createImageData(
      canvas.width,
      canvas.height
    );

    const data = image.data;
    const seed = index === 2 ? 0.4 : 2.6;

    const fade = value => {
      const t = Math.max(0, Math.min(1, value));
      return t * t * (3 - 2 * t);
    };

    for (let y = 0; y < canvas.height; y++) {
      const v = 2 * y / (canvas.height - 1) - 1;

      for (let x = 0; x < canvas.width; x++) {
        const u = 2 * x / (canvas.width - 1) - 1;

        // Ueberlagerte organische Strukturen
        const wave1 = Math.sin(
          u * 5.7 + v * 3.1 + seed
        );

        const wave2 = Math.cos(
          u * 10.2 - v * 6.3 - seed
        );

        const wave3 = Math.sin(
          u * 15.1 + v * 12.4 + 2 * seed
        );

        const drift =
          0.5 * wave1 +
          0.3 * wave2 +
          0.2 * wave3;

        // Asymmetrische Verformung
        const warpedX =
          u + 0.16 * Math.sin(v * 4.1 + seed);

        const warpedY =
          v + 0.13 * Math.cos(u * 4.5 - seed);

        const distance = Math.hypot(
          warpedX * 0.90,
          warpedY * 0.95
        );

        const angle = Math.atan2(
          warpedY,
          warpedX
        );

        // Unregelmaessige Tarnkonturen
        const perimeter =
          1.05 +
          0.15 * Math.sin(angle * 3 + seed) +
          0.12 * Math.cos(angle * 6 - seed) +
          0.13 * drift;

        const irregular = fade(
          (perimeter - distance + 0.20) / 0.48
        );

        // Weicher Uebergang zur Kugeltextur
        const edge =
          fade((1 - Math.abs(u)) / 0.22) *
          fade((1 - Math.abs(v)) / 0.22);

        const alpha =
          irregular *
          edge *
          (0.80 + 0.12 * drift);

        // Tuerkis-, Gelb- und Rosa-Pigmente
        const moss = fade(
          (drift + 0.50) / 1.1
        );

        const i =
          (y * canvas.width + x) * 4;

        data[i] = Math.round(
          105 + 76 * moss
        );

        data[i + 1] = Math.round(
          169 + 31 * moss
        );

        data[i + 2] = Math.round(
          180 + 20 * moss
        );

        data[i + 3] = Math.round(
          255 * Math.max(0, alpha)
        );
      }
    }

    c.putImageData(image, 0, 0);
    camouOrganicZones.set(index, canvas);
  }

  // Farbzone hinter dem Bereich zeichnen
  ctx.drawImage(
    camouOrganicZones.get(index),
    -CAMOU_V2_W / 2,
    -CAMOU_V2_H / 2,
    CAMOU_V2_W,
    CAMOU_V2_H
  );
}

/* =========================================
   LESBARE, UMBRECHENDE GLOBUS-TEXTE
   Bewahrt Satzzeichen und Absatzreihenfolge.
========================================= */
function camouWrapParagraph(ctx, paragraph, maxWidth) {
  const words = paragraph.trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function camouDrawParagraphBlock(ctx, paragraphs, {
  x = 0,
  y = 0,
  maxWidth = 390,
  maxHeight = 370,
  fontSize = 21,
  minFontSize = 16,
  leading = 1.30,
  paragraphGap = 7
} = {}) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  let rows = [];
  let lineHeight = 0;
  let height = 0;
  let size = fontSize;

  // Die Schrift nur dann reduzieren, wenn der Text andernfalls nicht passt.
  // So bleibt die Schriftgroesse moeglichst nahe am urspruenglichen Design.
  while (size >= minFontSize) {
    ctx.font = `400 ${size}px Manrope, Arial, sans-serif`;
    rows = [];
    paragraphs.forEach((paragraph, paragraphIndex) => {
      camouWrapParagraph(ctx, paragraph, maxWidth).forEach((line, i) => {
        rows.push({ text: line, gapBefore: paragraphIndex > 0 && i === 0 });
      });
    });
    lineHeight = size * leading;
    height = rows.length * lineHeight +
      Math.max(0, paragraphs.length - 1) * paragraphGap;
    if (height <= maxHeight || size === minFontSize) break;
    size = Math.max(minFontSize, size - 0.5);
  }

  let baseline = y - height / 2 + lineHeight / 2;
  for (const row of rows) {
    if (row.gapBefore) baseline += paragraphGap;
    ctx.fillText(row.text, x, baseline, maxWidth);
    baseline += lineHeight;
  }
  ctx.restore();
}

drawPanel = function(ctx, index, image) {
  const p = PLACES[index];
  const section = sections[index];

  ctx.save();

  if (index === 2) {
    // Titel, Beschreibung, TV und Hebel gemeinsam versetzen.
    ctx.translate(CAMOU_VISUALS_OFFSET.x, CAMOU_VISUALS_OFFSET.y);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Keine kleinen Bereichstitel, Nummern oder Trennlinien auf dem Globus.
  // Der Titel ist direkt lesbar, unabhaengig von Drehung oder Zoom.

  /* Haupttitel */

  ctx.font = "300 58px Manrope, Arial";
  ctx.fillStyle = "#FCFCFC";

const titleY = index === 3 ? -262 : -217;
const titleX = -12;
// Echo deliberately has no title on the globe; menu label stays "echo".
if (index !== 3) {
  ctx.fillText(section.title[0], titleX, titleY, 820);
}

if (index === 1 || index === 4) {
  // FRAGMENTE und CONTACT: Der jeweilige Titel ersetzt die Bild-Verlinkung.
  // Breite wie beim durch maxWidth skalierten fillText verwenden.
  const titleWidth = Math.min(ctx.measureText(section.title[0]).width, 820);
  ctx.save();
  ctx.strokeStyle = "#FCFCFC";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(titleX - titleWidth / 2, titleY + 13);
  ctx.lineTo(titleX + titleWidth / 2, titleY + 13);
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.font = "400 34px Manrope, Arial";
  ctx.fillText("↗", titleX + titleWidth / 2 + 15, titleY);
  ctx.restore();
}

  /* Beschreibung */

  ctx.fillStyle = "rgba(252,252,252,.97)";

  if (index === 3) {
    // Echo: the entire sentence is placed BELOW the raised compass.
    // The sensor switch remains independent, below the caption.
    ctx.font = "400 23px Manrope, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    section.body.forEach((line, i) => {
      ctx.fillText(line, p.imageX, 211 + i * 36, 690);
    });
  } else if (index === 1) {
    // FRAGMENTE: Gedicht nochmals weiter unten als in v5; groessere Schrift.
    // Die schmalere, um 90 Grad gedrehte Spalte behaelt Sicherheitsabstand
    // zum unteren Rand der gekruemmten Inhaltsflaeche (auch mobil).
    ctx.save();
    ctx.translate(mobile ? 88 : 85, mobile ? 301 : 302);
    ctx.rotate(-Math.PI / 2);
    camouDrawParagraphBlock(ctx, section.body, {
      maxWidth: mobile ? 135 : 135,
      maxHeight: mobile ? 710 : 710,
      fontSize: mobile ? 21.5 : 22,
      minFontSize: mobile ? 20 : 20,
      leading: 1.17,
      paragraphGap: 6
    });
    ctx.restore();

  } else {
    // ZUHAUSE und ??: jeweils genau eine Zeile.
    // ECHO und KONTAKT: zwei bewusst gesetzte Zeilen.
    // Der alte Titel, das Startvideo und alle anderen Elemente bleiben stehen.
    ctx.font = "400 22px Manrope, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    section.body.forEach((line, i) => {
      ctx.fillText(
        line,
        index === 4 ? -12 : p.textX,
        -140 + i * 38 - (index === 3 ? 45 : 0),
        index === 0 ? 750 : index === 4 ? 750 : 730
      );
    });
  }

  /* Visuals */

  if (index === 2) {
    ctx.save();

    ctx.translate(p.imageX, 112);
    ctx.rotate(p.photoR);

    ctx.scale(
      CONFIG.visualScale,
      CONFIG.visualScale
    );

    drawVisualViewer(
      ctx,
      0,
      -PHOTO_H / 2,
      PHOTO_W,
      PHOTO_H
    );

    ctx.restore();

  } else if (index === 3) {
    /* Echoes */

    drawCompass(
      ctx,
      p.imageX,
      COMPASS_Y
    );

    ctx.save();

    ctx.translate(0, -3);

    drawSensorControl(
      ctx,
      p.imageX
    );

    ctx.restore();

  } else if (index === 0) {
    /* Nur HOME besitzt hier noch ein Bild / Startvideo.
       FRAGMENTE ist jetzt ausschliesslich als Text-Link dargestellt. */
    paintPhoto(ctx, index, image);
  }

  ctx.restore();
};

/* =========================================
   EINZELNEN BEREICH AKTUALISIEREN
========================================= */

refreshIsland = function(index) {
  const canvas = CAMOU_V2_CANVASES[index];
  const texture = CAMOU_V2_TEXTURES[index];

  if (!canvas || !texture) return;

  const ctx = canvas.getContext("2d");

  ctx.clearRect(
    0,
    0,
    CAMOU_V2_W,
    CAMOU_V2_H
  );

  ctx.save();

  ctx.translate(
    CAMOU_V2_W / 2,
    CAMOU_V2_H / 2
  );

  drawPanel(
    ctx,
    index,
    index === 2
      ? visualImages[visualIndex]
      : CAMOU_V2_IMAGES[index]
  );

  ctx.restore();

  texture.needsUpdate = true;
  sceneNeedsRender = true;
};

/* =========================================
   VIDEO-PERFORMANCE
========================================= */

updateHomeVideoFrame = function() {
  if (
    homeVideoStarted &&
    homeVideo.readyState >= 2
  ) {
    refreshIsland(0);
  }
};

/* =========================================
   KLICKERKENNUNG AUF NEUEN FLÄCHEN
========================================= */

texturePoint = function(event) {
  const rect =
    renderer.domElement.getBoundingClientRect();

  pointer.set(
    (event.clientX - rect.left) /
      rect.width * 2 - 1,

    -(
      (event.clientY - rect.top) /
        rect.height * 2 - 1
    )
  );

  globeGroup.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);

  raycaster.setFromCamera(
    pointer,
    camera
  );

  const sphereHit =
    raycaster.intersectObject(globe)[0];

  const hit = raycaster
    .intersectObjects(
      CAMOU_V2_MESHES.filter(Boolean),
      false
    )
    .find(result =>
      !sphereHit ||
      result.distance <= sphereHit.distance + 0.05
    );

  if (!hit?.uv) return null;

  return {
    index: hit.object.userData.sectionIndex,

    x:
      (hit.uv.x - 0.5) * CAMOU_V2_W,

    y:
      (0.5 - hit.uv.y) * CAMOU_V2_H
  };
};

islandPoint = function(point, index) {
  return point && point.index === index
    ? {
        x: point.x,
        y: point.y
      }
    : null;
};

photoPoint = function(point, index) {
  const local = islandPoint(point, index);

  if (!local) return null;

  const p = PLACES[index];

  // Die Klickkoordinaten um denselben ??-Versatz wie beim Zeichnen
  // korrigieren; insbesondere bleibt der TV-Hebel exakt bedienbar.
  const shiftX = index === 2 ? CAMOU_VISUALS_OFFSET.x : 0;
  const shiftY = index === 2 ? CAMOU_VISUALS_OFFSET.y : 0;
  const dx = local.x - p.imageX - shiftX;
  const imageY = mobile && index === 1 ? 150 : 112;
  const dy = local.y - imageY - shiftY;

  const c = Math.cos(p.photoR);
  const s = Math.sin(p.photoR);

  // Skalierung der Bilder auf Smartphones
  const scale = index === 0
    ? CAMOU_HOME_VIDEO_SCALE
    : mobile && (index === 1 || index === 4)
      ? CAMOU_MOBILE_SIDE_SCALE
      : 1;

  // Klickposition auf die Bildgrösse umrechnen
  return {
    x: (c * dx + s * dy) / scale,
    y: (-s * dx + c * dy) / scale
  };
};

/* =========================================
   BEREICHSNUMMERN EIN-/AUSBLENDEN
========================================= */

function camouV2Tags(visible) {
  // Bewusst ausgeblendet: unabhaengig von Navigation oder Gesten.
  CAMOU_V2_SHOW_LABELS = false;
}

/* Navigation: kleine Nummern ausblenden */

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    camouV2Tags(false);
  });
});

$("logo")?.addEventListener(
  "click",
  () => camouV2Tags(false)
);

/* Beim Erkunden wieder einblenden */

stage.addEventListener(
  "pointerdown",
  event => {
    if (event.target === renderer.domElement) {
      camouV2Tags(true);
    }
  }
);

window.addEventListener(
  "keydown",
  event => {
    if (
      event.key === "ArrowUp" ||
      event.key === "ArrowDown"
    ) {
      camouV2Tags(true);
    }
  }
);

/* =========================================
   STANDARD-ZOOM LEICHT VERGRÖSSERN
========================================= */
let camouWorldFlight = null;
const camouV2OriginalZoom = setZoom;

setZoom = function(value) {
  const corrected =
    !menuAnimating &&
    Math.abs(value - defaultZoom) < 1e-8
      ? CAMOU_FOCUS_ZOOM
      : value;

  camouV2OriginalZoom(corrected);

if (!isDragging && !camouWorldFlight) {
  camouV2Tags(
    currentZoom > defaultZoom + 0.4
  );
}
};

/* =========================================
   HOME-STARTPOSITION KORRIGIEREN
========================================= */

rotationX = PLACES[0].lat * RAD;
rotationY = -PLACES[0].lon * RAD;

lastGlobeX = rotationX;
lastGlobeY = rotationY;

velocityX = 0;
velocityY = 0;

globeGroup.rotation.set(
  rotationX,
  rotationY,
  0
);

sceneNeedsRender = true;

setZoom(defaultZoom);
updateIndicator();

/* ENDE CAMOU – ENTDECKER-KUGEL V2 */

// Text-Hitbox fuer MUSIC statt des zuvor verlinkten Coverbilds.
// Der Bereich entspricht dem gezeichneten, zentrierten Titel.
function camouMusicTitleHit(point) {
  const local = islandPoint(point, 1);
  if (!local) return false;
  const cx = -12;
  const baselineY = -217;
  const measure = CAMOU_V2_CANVASES[1]?.getContext("2d");
  let width = 640; // Fallback, falls die Schrift noch nicht geladen ist.
  if (measure) {
    measure.save();
    measure.font = "300 58px Manrope, Arial";
    width = Math.min(measure.measureText(sections[1].title[0]).width, 820);
    measure.restore();
  }
  return local.x >= cx - width / 2 - 8 &&
    local.x <= cx + width / 2 + 43 &&
    local.y >= baselineY - 67 && local.y <= baselineY + 24;
}

// Nur der sichtbare, unterstrichene Contact-Titel ist ein Link.
function camouContactTitleHit(point) {
  const local = islandPoint(point, 4);
  return !!local &&
    local.x >= -200 && local.x <= 215 &&
    local.y >= -280 && local.y <= -184;
}

// Auch die Mausform zeigt die Klickbarkeit des Canvas-Titels an.
renderer.domElement.addEventListener("pointermove", event => {
  if (isDragging || camouWorldFlight || camouWorldMode !== "camou") {
    camouSetVisualLinkHover(false);
    renderer.domElement.style.cursor = "";
    return;
  }

  const point = texturePoint(event);
  const overVisualLink = camouVisualFilenameHit(point);
  camouSetVisualLinkHover(overVisualLink);

  renderer.domElement.style.cursor = (
    overVisualLink || camouVisualNavDirectionAt(point) ||
    camouMusicTitleHit(point) || camouContactTitleHit(point)
  ) ? "pointer" : "";
});
renderer.domElement.addEventListener("pointerleave", () => {
  camouSetVisualLinkHover(false);
  renderer.domElement.style.cursor = "";
});

/* ============================================================
   CAMOU PROJEKTPLANET 02
   ERST BEIM AUFRUF LADEN
============================================================ */

let camouSecondPlanetGroup = null;
let camouSecondPlanetReady = null;
let camouWorldMode = "camou";
let camouSpriteHome = null;
let camouPortalView = null;

const CAMOU_WORLD_OVERVIEW = CAMOU_OVERVIEW_ZOOM;
const CAMOU_WORLD_FOCUS = CAMOU_FOCUS_ZOOM;
const CAMOU_SPRITE_TRAVEL_SCALE = 9.0;

// Freier Bereich auf der CAMOU-Kugel.
const camouPortalPlace = {
  lon: 63,
  lat: -4,
  tiltR: -7 * RAD
};

/* =========================================
   SCHAU REIN AUF DER CAMOU-KUGEL
========================================= */

function camouCreatePortal() {
  if (CAMOU_V2_MESHES[5]) return;

  const canvas = document.createElement("canvas");

  // Halbe Aufloesung spart Speicher beim Start.
  canvas.width = CAMOU_V2_W / 2;
  canvas.height = CAMOU_V2_H / 2;

  const c = canvas.getContext("2d");

  c.scale(0.5, 0.5);
  c.translate(
    CAMOU_V2_W / 2,
    CAMOU_V2_H / 2
  );

  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "500 28px 'DM Mono', monospace";

  c.shadowColor = "rgba(0,0,0,.7)";
  c.shadowBlur = 14;
  c.fillStyle = "#FCFCFC";

  const camouPortalLabel = "dings  ↗";
  c.fillText(camouPortalLabel, 0, 0);

  c.shadowBlur = 0;

  c.strokeStyle = "rgba(192,196,122,.70)";
  c.lineWidth = 1;

  c.beginPath();
  const portalUnderlineHalfWidth = c.measureText(camouPortalLabel).width / 2;
  c.moveTo(-portalUnderlineHalfWidth, 27);
  c.lineTo(portalUnderlineHalfWidth, 27);
  c.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const mesh = new THREE.Mesh(
    camouV2Geometry(camouPortalPlace),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  mesh.renderOrder = 2;
  mesh.userData.sectionIndex = 5;

  globeGroup.add(mesh);
  CAMOU_V2_MESHES[5] = mesh;

  sceneNeedsRender = true;
}

/* =========================================
   GESTEINSOBERFLAECHE DER ZWEITEN KUGEL
========================================= */


function camouCreateRockyWorldTexture() {
  // Hoehere Texturaufloesung fuer die deutlich kleineren Schriftfragmente.
  const width = mobile ? 1024 : 1536;
  const height = width / 2;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(width, height);

  function hash(x, y, z) {
    let h =
      Math.imul(x, 374761393) ^
      Math.imul(y, 668265263) ^
      Math.imul(z, 1442695041);

    h = Math.imul(
      h ^ (h >>> 13),
      1274126177
    );

    return (
      (h ^ (h >>> 16)) >>> 0
    ) / 4294967295;
  }

  function noise(x, y, z) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);

    let fx = x - ix;
    let fy = y - iy;
    let fz = z - iz;

    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    fz = fz * fz * (3 - 2 * fz);

    const mix = (a, b, t) =>
      a + (b - a) * t;

    const layer = dz => {
      const a = mix(
        hash(ix, iy, iz + dz),
        hash(ix + 1, iy, iz + dz),
        fx
      );

      const b = mix(
        hash(ix, iy + 1, iz + dz),
        hash(ix + 1, iy + 1, iz + dz),
        fx
      );

      return mix(a, b, fy);
    };

    return mix(layer(0), layer(1), fz);
  }

  // Echte 3D-Koordinaten verhindern
  // sternfoermige Muster an den Polen.
  for (let y = 0; y < height; y++) {
    const lat =
      Math.PI * (
        0.5 - (y + 0.5) / height
      );

    const cy = Math.sin(lat);
    const cr = Math.cos(lat);

    for (let x = 0; x < width; x++) {
      const lon =
        2 * Math.PI * (
          (x + 0.5) / width
        );

      const nx = -Math.cos(lon) * cr;
      const ny = cy;
      const nz = Math.sin(lon) * cr;

      const large = noise(
        nx * 4.5 + 7,
        ny * 4.5 + 11,
        nz * 4.5 + 19
      );

      const medium = noise(
        nx * 11.2 + 3,
        ny * 11.2 + 17,
        nz * 11.2 + 23
      );

      const fine = noise(
        nx * 28 + 5,
        ny * 28 + 13,
        nz * 28 + 31
      );

      const mineral =
        0.57 * large +
        0.30 * medium +
        0.13 * fine;

      const relief =
        (mineral - 0.5) * 75;

      // Dunkles, mineralisches Altrosa mit sanfter Unebenheit.
      const light = Math.max(
        0,
        nx * -0.48 +
        ny * 0.58 +
        nz * 0.66
      );

      const shade = 0.40 + 0.60 * light;
      const i = (y * width + x) * 4;

      image.data[i] = Math.max(
        0,
        Math.min(
          255,
          (158 + relief + (medium - .5) * 13) * shade
        )
      );

      image.data[i + 1] = Math.max(
        0,
        Math.min(
          255,
          (117 + relief * 0.84) * shade
        )
      );

      image.data[i + 2] = Math.max(
        0,
        Math.min(
          255,
          (139 + relief * 0.94 + (large - .5) * 11) * shade
        )
      );

      image.data[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);

  // Der zweite Planet bleibt ohne Text: die Feder wird als 3D-Objekt
  // auf seine Oberflaeche gesetzt.

  const texture = new THREE.CanvasTexture(
    canvas
  );

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;

  texture.anisotropy = Math.min(
    renderer.capabilities.getMaxAnisotropy(),
    4
  );

  return texture;
}


/* ============================================================
   CAMOU – FEDER AUF DEM ZWEITEN PLANETEN
   federb3nn3t.png / einjungeundderwindteaserwebseite.mp3
   v12: Rueckseiten-Spawn, starke Windstoesse, Abbruchklick, planetarer Windloop
   Die Feder ist ein echtes, der Kugel folgendes 3D-Element.
   Nur waehrend des Teasers liegt ihre Darstellung vor dem Bildschirm.
============================================================ */

const CAMOU_FEATHER_RATIO = 268 / 720;
// Auf dem zweiten Planeten ca. 30 % kleiner als in der vorherigen Version.
const CAMOU_FEATHER_HEIGHT = (mobile ? 0.96 : 1.20) * 0.70;
const CAMOU_FEATHER_WIDTH = CAMOU_FEATHER_HEIGHT * CAMOU_FEATHER_RATIO;
const CAMOU_FEATHER_RADIUS = CONFIG.radius;
const CAMOU_FEATHER_Z_AXIS = new THREE.Vector3(0, 0, 1);

let camouFeatherMesh = null;
let camouFeatherImageReady = false;
let camouFeatherState = "inactive"; // inactive, rest, drift, fly, stuck, return
let camouFeatherSequence = 0;
let camouFeatherDeadline = 0;
let camouFeatherDriftStart = 0;
let camouFeatherDriftDuration = 0;
let camouFeatherAngle = -0.14;
let camouFeatherAngleFrom = camouFeatherAngle;
let camouFeatherAngleTo = camouFeatherAngle;
let camouFeatherStuckAngle = Math.PI / 2;
let camouFeatherOverlay = null;
let camouFeatherOverlayAnimation = null;
let camouFeatherSoundContext = null;
let camouFeatherSoundSource = null;
let camouFeatherSoundEncoded = null;
let camouFeatherSoundDecoded = null;
let camouFeatherSoundFallback = null;

const camouFeatherDirection = new THREE.Vector3(0.13, 0.14, 0.98).normalize();
const camouFeatherFrom = new THREE.Vector3();
const camouFeatherTo = new THREE.Vector3();
const camouFeatherNormalQuaternion = new THREE.Quaternion();
const camouFeatherRollQuaternion = new THREE.Quaternion();
const camouFeatherFlutterQuaternion = new THREE.Quaternion();
const camouFeatherScratchB = new THREE.Vector3();
const camouFeatherScratchC = new THREE.Vector3();
// Leicht seitliche, zufaellige Kruemmung statt mechanisch gerader Windbahn.
const camouFeatherWindSideAxis = new THREE.Vector3();
let camouFeatherWindSideAmount = 0;

const camouFeatherReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// Unsichtbare, aber auch per Tastatur erreichbare Klickflaeche.
// Sie folgt der projizierten Feder, statt die Kugel-Gesten abzudecken.
const camouFeatherButton = document.createElement("button");
camouFeatherButton.type = "button";
camouFeatherButton.title = "Feder anklicken: Musikteaser abspielen";
camouFeatherButton.setAttribute("aria-label", "Feder – Musikteaser abspielen");
Object.assign(camouFeatherButton.style, {
  position: "fixed",
  display: "none",
  padding: "0",
  margin: "0",
  border: "0",
  background: "transparent",
  outlineOffset: "3px",
  borderRadius: "14px",
  zIndex: "30",
  cursor: "pointer",
  transform: "translate(-50%, -50%)",
  touchAction: "manipulation"
});
document.body.appendChild(camouFeatherButton);
camouFeatherButton.addEventListener("pointerdown", event => event.stopPropagation());
camouFeatherButton.addEventListener("click", event => {
  event.preventDefault();
  event.stopPropagation();
  camouFeatherStartTeaser();
});

function camouFeatherRandom(min, max) {
  return min + Math.random() * (max - min);
}

function camouFeatherPreloadSound() {
  if (camouFeatherSoundEncoded) return camouFeatherSoundEncoded;
  camouFeatherSoundEncoded = fetch(ASSETS.featherTeaser)
    .then(response => {
      if (!response.ok) throw new Error(`Teaser-HTTP ${response.status}`);
      return response.arrayBuffer();
    })
    .catch(error => {
      console.warn("camOu: Teaser konnte nicht vorgeladen werden:", error);
      return null;
    });
  return camouFeatherSoundEncoded;
}

function camouCreateFeather(group) {
  if (camouFeatherMesh) return;

  // Die transparenten PNG-Pixel liegen auf einer an die Planetenkruemmung
  // angepassten Geometrie. Auch an den Enden schwebt sie nicht frei.
  const geometry = new THREE.PlaneGeometry(
    CAMOU_FEATHER_WIDTH,
    CAMOU_FEATHER_HEIGHT,
    10,
    28
  );
  const coords = geometry.getAttribute("position");
  for (let i = 0; i < coords.count; i++) {
    const x = coords.getX(i);
    const y = coords.getY(i);
    const r2 = Math.min(CAMOU_FEATHER_RADIUS ** 2 - 0.01, x * x + y * y);
    coords.setZ(i, Math.sqrt(CAMOU_FEATHER_RADIUS ** 2 - r2) - CAMOU_FEATHER_RADIUS + 0.052);
  }
  coords.needsUpdate = true;
  geometry.computeVertexNormals();

  const texture = new THREE.TextureLoader().load(
    ASSETS.feather,
    () => {
      camouFeatherImageReady = true;
      // Falls das Bild auf einer langsamen Verbindung spaeter geladen wird,
      // beginnt die anfaengliche Ruhezeit erst beim tatsaechlichen Anzeigen.
      if (camouWorldMode === "planet" && camouFeatherState === "rest") {
        camouFeatherDeadline = performance.now() + camouFeatherRandom(2000, 3000);
      }
      if (camouFeatherMesh && camouFeatherState !== "inactive" &&
          camouFeatherState !== "fly" && camouFeatherState !== "stuck" &&
          camouFeatherState !== "return") {
        camouFeatherMesh.visible = true;
      }
      sceneNeedsRender = true;
    },
    undefined,
    error => console.error("camOu: federb3nn3t.png konnte nicht geladen werden", error)
  );
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  camouFeatherMesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.035,
      depthTest: true,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide
    })
  );
  camouFeatherMesh.name = "camOu: Feder";
  camouFeatherMesh.renderOrder = 3;
  camouFeatherMesh.visible = false;
  group.add(camouFeatherMesh);
  camouFeatherPlace(0);
  void camouFeatherPreloadSound();
}

function camouFeatherPlace(now, lift = 0) {
  if (!camouFeatherMesh) return;
  const dir = camouFeatherDirection;
  camouFeatherMesh.position.copy(dir).multiplyScalar(
    CAMOU_FEATHER_RADIUS + Math.max(0, lift)
  );

  camouFeatherNormalQuaternion.setFromUnitVectors(CAMOU_FEATHER_Z_AXIS, dir);
  camouFeatherRollQuaternion.setFromAxisAngle(CAMOU_FEATHER_Z_AXIS, camouFeatherAngle);
  camouFeatherFlutterQuaternion.setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    Math.sin(now * 0.006) * (camouFeatherState === "drift" ? 0.065 : 0.012)
  );
  camouFeatherMesh.quaternion
    .copy(camouFeatherNormalQuaternion)
    .multiply(camouFeatherRollQuaternion)
    .multiply(camouFeatherFlutterQuaternion);
}

function camouFeatherFrontDirection() {
  if (!camouSecondPlanetGroup) return new THREE.Vector3(0, 0, 1);
  camouSecondPlanetGroup.updateWorldMatrix(true, false);
  const worldPosition = camouSecondPlanetGroup.getWorldPosition(camouFeatherScratchB);
  const fromPlanetToCamera = camera.getWorldPosition(camouFeatherScratchC)
    .sub(worldPosition)
    .normalize();
  const inverted = camouSecondPlanetGroup.getWorldQuaternion(
    camouFeatherNormalQuaternion
  ).invert();
  return fromPlanetToCamera.applyQuaternion(inverted).normalize();
}

function camouFeatherNewDirection() {
  const front = camouFeatherFrontDirection();
  const current = camouFeatherDirection;
  const axisA = new THREE.Vector3(0, 1, 0);
  if (Math.abs(current.dot(axisA)) > 0.90) axisA.set(1, 0, 0);
  axisA.cross(current).normalize();
  const axisB = new THREE.Vector3().crossVectors(current, axisA).normalize();

  // Mehr Weg pro Windstoss; die Feder wird nicht direkt auf die Vorderseite
  // teleportiert. Von der Rueckseite aus steigt die Sichtbarkeit allmaehlich.
  const behind = current.dot(front) < 0.18;
  let best = null;
  let bestScore = -Infinity;
  for (let attempt = 0; attempt < 12; attempt++) {
    const bearing = camouFeatherRandom(0, Math.PI * 2);
    const travel = camouFeatherRandom(0.43, 0.93);
    const tangent = axisA.clone().multiplyScalar(Math.cos(bearing))
      .addScaledVector(axisB, Math.sin(bearing));
    const candidate = current.clone().multiplyScalar(Math.cos(travel))
      .addScaledVector(tangent, Math.sin(travel)).normalize();
    const towardsCamera = candidate.dot(front);
    // Auf der Rueckseite Windstoesse schrittweise zur sichtbaren Hemisphaere
    // bevorzugen. Vorderseitig kann sie weiterhin fast frei umherwehen.
    const score = behind ? towardsCamera + Math.random() * 0.16
      : (towardsCamera > -0.65 ? Math.random() : -1);
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best || current.clone();
}

function camouFeatherArrive() {
  if (!camouSecondPlanetGroup) return;
  // Planet steht nach dem Anflug frontal; zuerst die aktuelle Ausrichtung
  // synchronisieren, damit "Rueckseite" wirklich von der Kamera weg zeigt.
  camouSecondPlanetGroup.quaternion.copy(camera.quaternion)
    .multiply(camouGetExploreQuaternion());
  camouSecondPlanetGroup.updateWorldMatrix(true, false);
  const back = camouFeatherFrontDirection().negate();
  const side = new THREE.Vector3(0, 1, 0).cross(back).normalize();
  const up = new THREE.Vector3().crossVectors(back, side).normalize();
  camouFeatherDirection.copy(back)
    .addScaledVector(side, camouFeatherRandom(-0.14, 0.14))
    .addScaledVector(up, camouFeatherRandom(-0.14, 0.14)).normalize();
  camouFeatherAngle = camouFeatherRandom(-Math.PI, Math.PI);
  camouFeatherState = "rest";
  camouFeatherDeadline = performance.now() + camouFeatherRandom(2000, 3000);
  camouFeatherPlace(performance.now());
  // Sichtbarkeit: true im 3D-System, aber die planetare Tiefenpruefung
  // versteckt die Feder tatsaechlich hinter der undurchsichtigen Kugel.
  if (camouFeatherMesh) camouFeatherMesh.visible = camouFeatherImageReady;
  sceneNeedsRender = true;
}

function camouFeatherStartDrift(now) {
  camouFeatherFrom.copy(camouFeatherDirection);
  camouFeatherTo.copy(camouFeatherNewDirection());
  camouFeatherAngleFrom = camouFeatherAngle;
  // 1-2 volle, nun langsamer ablaufende Umdrehungen pro Windstoss.
  camouFeatherAngleTo = camouFeatherAngleFrom +
    (Math.random() < 0.5 ? -1 : 1) * camouFeatherRandom(Math.PI * 2, Math.PI * 4);
  // Winzige S-Kurve quer zur Hauptbahn wie bei einer echten Feder.
  camouFeatherWindSideAxis.crossVectors(camouFeatherFrom, camouFeatherTo).normalize();
  camouFeatherWindSideAmount = camouFeatherRandom(-0.065, 0.065);
  camouFeatherDriftStart = now;
  // Organischer Windimpuls statt sehr kurzen 280-750-ms-Spruengen.
  // Die gewuenschten 1-3 Sekunden Ruhe zwischen den Stoessen bleiben.
  camouFeatherDriftDuration = camouFeatherReducedMotion
    ? camouFeatherRandom(1800, 2600)
    : camouFeatherRandom(1000, 1700);
  camouFeatherState = "drift";
}

function camouFeatherGetScreenPose() {
  if (!camouFeatherMesh || !camouSecondPlanetGroup) return null;
  camouFeatherMesh.updateWorldMatrix(true, false);
  camera.updateMatrixWorld(true);
  const rect = renderer.domElement.getBoundingClientRect();
  const project = local => {
    const v = camouFeatherMesh.localToWorld(local).project(camera);
    return {
      x: rect.left + (v.x + 1) * rect.width / 2,
      y: rect.top + (1 - v.y) * rect.height / 2,
      z: v.z
    };
  };
  const center = project(new THREE.Vector3());
  const top = project(new THREE.Vector3(0, CAMOU_FEATHER_HEIGHT / 2, 0));
  const bottom = project(new THREE.Vector3(0, -CAMOU_FEATHER_HEIGHT / 2, 0));
  const height = Math.hypot(top.x - bottom.x, top.y - bottom.y);
  const front = camouFeatherFrontDirection();
  const visible = camouFeatherDirection.dot(front) > 0.26 && center.z < 1 &&
    center.x > rect.left - 70 && center.x < rect.right + 70 &&
    center.y > rect.top - 70 && center.y < rect.bottom + 70;
  return {
    x: center.x,
    y: center.y,
    height: clamp(height, 12, 520),
    width: clamp(height, 12, 520) * CAMOU_FEATHER_RATIO,
    angle: Math.atan2(top.x - bottom.x, bottom.y - top.y),
    visible
  };
}

function camouFeatherPositionButton() {
  const enabled = camouWorldMode === "planet" && !camouWorldFlight &&
    camouFeatherImageReady && (camouFeatherState === "rest" ||
    camouFeatherState === "drift") && !contactOpen && !spotifyOpen;
  if (!enabled) {
    camouFeatherButton.style.display = "none";
    return;
  }
  const pose = camouFeatherGetScreenPose();
  if (!pose?.visible) {
    camouFeatherButton.style.display = "none";
    return;
  }
  Object.assign(camouFeatherButton.style, {
    display: "block",
    left: `${pose.x}px`,
    top: `${pose.y}px`,
    width: `${Math.max(44, pose.width + 24)}px`,
    height: `${Math.max(52, pose.height + 16)}px`
  });
}

function camouUpdateFeather(now) {
  if (!camouFeatherMesh) return;
  if (camouWorldMode !== "planet" || camouWorldFlight ||
      !camouFeatherImageReady) {
    camouFeatherButton.style.display = "none";
    return;
  }
  // Waehrend der Ruhephase keine nutzlosen 60-FPS-Neuzeichnungen.
  // Die Feder bleibt tatsaechlich 2-3 bzw. 1-3 Sekunden still liegen.
  if (camouFeatherState === "rest" && now >= camouFeatherDeadline) {
    camouFeatherStartDrift(now);
  }
  if (camouFeatherState === "drift") {
    const t = clamp(
      (now - camouFeatherDriftStart) / camouFeatherDriftDuration, 0, 1
    );
    // Sanftes Anheben, gleichmaessiges Verwehen und langsames Absetzen.
    // Kein abrupter Hochgeschwindigkeits-Start mehr.
    const easing = smooth(t);
    camouFeatherDirection
      .lerpVectors(camouFeatherFrom, camouFeatherTo, easing)
      .addScaledVector(camouFeatherWindSideAxis,
        Math.sin(Math.PI * t) * camouFeatherWindSideAmount)
      .normalize();
    camouFeatherAngle = lerp(camouFeatherAngleFrom, camouFeatherAngleTo, easing);
    camouFeatherPlace(now, Math.sin(Math.PI * t) * 0.09);
    if (t >= 1) {
      camouFeatherDirection.copy(camouFeatherTo);
      camouFeatherAngle %= 2 * Math.PI;
      camouFeatherState = "rest";
      camouFeatherDeadline = now + camouFeatherRandom(1000, 3000);
    }
    sceneNeedsRender = true;
  }
  camouFeatherPositionButton();
}

function camouFeatherPrimeSoundOnClick() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    if (!camouFeatherSoundContext) camouFeatherSoundContext = new Ctx();
    // Durch den direkten Feder-Klick erlaubt: nach dem Anflug abspielen.
    void camouFeatherSoundContext.resume().catch(error => {
      console.warn("camOu: AudioContext-Freigabe:", error);
    });
  } catch (error) {
    console.warn("camOu: AudioContext:", error);
  }
}

function camouFeatherGlassPose() {
  const angle = camouFeatherStuckAngle;
  const sine = Math.abs(Math.sin(angle));
  const cosine = Math.abs(Math.cos(angle));
  // Auch die um 45-135 Grad gedrehte Feder muss komplett auf kleine
  // Handy-Displays passen; die Rotation vergrössert die Bounding-Box.
  const rotatedWidthFactor = CAMOU_FEATHER_RATIO * cosine + sine;
  const rotatedHeightFactor = CAMOU_FEATHER_RATIO * sine + cosine;
  let height = Math.min(window.innerHeight * (mobile ? 0.57 : 0.67),
    mobile ? 460 : 650);
  height = Math.min(
    height,
    window.innerWidth * (mobile ? 0.82 : 0.85) / rotatedWidthFactor,
    window.innerHeight * 0.80 / rotatedHeightFactor
  );
  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    height,
    width: height * CAMOU_FEATHER_RATIO,
    angle
  };
}

function camouFeatherApplyPose(element, pose) {
  if (!element) return;
  Object.assign(element.style, {
    left: `${pose.x}px`,
    top: `${pose.y}px`,
    height: `${pose.height}px`,
    width: `${pose.width}px`,
    transform: `translate(-50%, -50%) rotate(${pose.angle}rad)`
  });
}

async function camouFeatherFlyOverlay(from, to, duration, token) {
  const element = camouFeatherOverlay;
  if (!element || token !== camouFeatherSequence) return false;
  camouFeatherApplyPose(element, from);
  const toStyle = {
    left: `${to.x}px`,
    top: `${to.y}px`,
    height: `${to.height}px`,
    width: `${to.width}px`,
    transform: `translate(-50%, -50%) rotate(${to.angle}rad)`
  };
  if (typeof element.animate !== "function") {
    camouFeatherApplyPose(element, to);
    return true;
  }
  camouFeatherOverlayAnimation = element.animate([
    {
      left: `${from.x}px`, top: `${from.y}px`,
      height: `${from.height}px`, width: `${from.width}px`,
      transform: `translate(-50%, -50%) rotate(${from.angle}rad)`
    },
    toStyle
  ], {
    duration: camouFeatherReducedMotion ? 240 : duration,
    easing: "cubic-bezier(.22,.75,.20,1)",
    fill: "forwards"
  });
  try {
    await camouFeatherOverlayAnimation.finished;
  } catch (_) {
    return false;
  }
  if (token !== camouFeatherSequence) return false;
  camouFeatherOverlayAnimation = null;
  camouFeatherApplyPose(element, to);
  element.getAnimations().forEach(animation => animation.cancel());
  return true;
}

function camouFeatherStopSound() {
  if (camouFeatherSoundSource) {
    camouFeatherSoundSource.onended = null;
    try { camouFeatherSoundSource.stop(); } catch (_) {}
    try { camouFeatherSoundSource.disconnect(); } catch (_) {}
    camouFeatherSoundSource = null;
  }
  if (camouFeatherSoundFallback) {
    camouFeatherSoundFallback.onended = null;
    camouFeatherSoundFallback.pause();
    camouFeatherSoundFallback = null;
  }
}

function camouFeatherCancel() {
  ++camouFeatherSequence;
  camouFeatherStopSound();
  camouFeatherOverlayAnimation?.cancel();
  camouFeatherOverlayAnimation = null;
  camouFeatherOverlay?.remove();
  camouFeatherOverlay = null;
  camouFeatherTeaserActive = false;
  camouFeatherState = "inactive";
  if (camouFeatherMesh) camouFeatherMesh.visible = false;
  camouFeatherButton.style.display = "none";
  camouPlaySelectedAmbientIfPossible();
  sceneNeedsRender = true;
}

async function camouFeatherPlayTeaser(token) {
  try {
    const encoded = await camouFeatherPreloadSound();
    if (token !== camouFeatherSequence || camouFeatherState !== "stuck") return;
    if (camouFeatherSoundContext && encoded) {
      if (!camouFeatherSoundDecoded) {
        camouFeatherSoundDecoded = camouFeatherSoundContext.decodeAudioData(
          encoded.slice(0)
        );
      }
      const buffer = await camouFeatherSoundDecoded;
      if (token !== camouFeatherSequence || camouFeatherState !== "stuck") return;
      await camouFeatherSoundContext.resume();
      if (token !== camouFeatherSequence || camouFeatherState !== "stuck") return;
      const source = camouFeatherSoundContext.createBufferSource();
      source.buffer = buffer;
      source.connect(camouFeatherSoundContext.destination);
      camouFeatherSoundSource = source;
      source.onended = () => {
        if (token === camouFeatherSequence) void camouFeatherReturn(token);
      };
      source.start(0);
      return;
    }
    // Fallback fuer Browser ohne Web Audio API.
    const audio = new Audio(ASSETS.featherTeaser);
    camouFeatherSoundFallback = audio;
    audio.onended = () => {
      if (token === camouFeatherSequence) void camouFeatherReturn(token);
    };
    await audio.play();
  } catch (error) {
    console.error("camOu: Teaser-Audio konnte nicht abgespielt werden", error);
    if (token === camouFeatherSequence) void camouFeatherReturn(token);
  }
}

async function camouFeatherReturn(token) {
  if (token !== camouFeatherSequence || camouFeatherState === "return" ||
      camouFeatherState === "inactive") return;
  camouFeatherState = "return";
  if (camouFeatherOverlay) {
    camouFeatherOverlay.style.pointerEvents = "none";
    camouFeatherOverlay.style.cursor = "default";
  }
  // Derselbe Rueckflug gilt fuer Audioende und manuellen Abbruch.
  camouFeatherStopSound();
  const to = camouFeatherGetScreenPose();
  const glass = camouFeatherGlassPose();
  const arrived = await camouFeatherFlyOverlay(
    glass,
    to || glass,
    950,
    token
  );
  if (!arrived || token !== camouFeatherSequence) return;

  camouFeatherOverlay?.remove();
  camouFeatherOverlay = null;
  camouFeatherState = "rest";
  camouFeatherDeadline = performance.now() + camouFeatherRandom(1000, 3000);
  camouFeatherTeaserActive = false;
  if (camouFeatherMesh && camouWorldMode === "planet") {
    camouFeatherMesh.visible = camouFeatherImageReady;
  }
  camouPlaySelectedAmbientIfPossible();
  sceneNeedsRender = true;
}

async function camouFeatherStartTeaser() {
  if (camouFeatherTeaserActive || camouWorldMode !== "planet" ||
      camouWorldFlight || !camouFeatherImageReady || !camouFeatherMesh) return;
  const origin = camouFeatherGetScreenPose();
  if (!origin?.visible) return;

  const token = ++camouFeatherSequence;
  // Bei jedem neuen Klick einmalig 45-135 Grad waehlen und fuer den
  // gesamten An- und Rueckflug beibehalten (kein Winkel-Sprung).
  camouFeatherStuckAngle = THREE.MathUtils.degToRad(
    camouFeatherRandom(45, 135)
  );
  camouFeatherState = "fly";
  camouFeatherTeaserActive = true;
  camouFeatherButton.style.display = "none";
  camouFeatherMesh.visible = false;
  camouPauseBothAmbientLoops();
  // AudioContext wird noch in dieser echten Klickaktion freigeschaltet.
  camouFeatherPrimeSoundOnClick();

  camouFeatherOverlay = document.createElement("img");
  camouFeatherOverlay.src = ASSETS.feather;
  camouFeatherOverlay.alt = "Feder – klicken, um den Song abzubrechen";
  camouFeatherOverlay.decoding = "async";
  camouFeatherOverlay.tabIndex = 0;
  camouFeatherOverlay.setAttribute("role", "button");
  camouFeatherOverlay.setAttribute("aria-label", "Teaser abbrechen und Feder zurueckschicken");
  camouFeatherOverlay.addEventListener("pointerdown", event => event.stopPropagation());
  camouFeatherOverlay.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    if (camouFeatherState === "stuck") void camouFeatherReturn(token);
  });
  camouFeatherOverlay.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    if (camouFeatherState === "stuck") void camouFeatherReturn(token);
  });
  Object.assign(camouFeatherOverlay.style, {
    position: "fixed",
    display: "block",
    objectFit: "contain",
    pointerEvents: "none",
    zIndex: "9999",
    userSelect: "none",
    willChange: "transform, left, top, height, width",
    filter: "drop-shadow(0 12px 9px rgba(20,25,28,.23))"
  });
  document.body.appendChild(camouFeatherOverlay);

  const arrived = await camouFeatherFlyOverlay(
    origin, camouFeatherGlassPose(), 1050, token
  );
  if (!arrived || token !== camouFeatherSequence) return;
  camouFeatherState = "stuck";
  camouFeatherOverlay.style.pointerEvents = "auto";
  camouFeatherOverlay.style.cursor = "pointer";
  camouFeatherOverlay.title = "Antippen, um den Teaser abzubrechen";
  await camouFeatherPlayTeaser(token);
}

function camouFeatherLeavePlanet() {
  // Bei einer manuellen Rueckkehr keine Audio- oder Animationsreste behalten.
  camouFeatherCancel();
}


/* =========================================
   ZWEITEN PLANETEN BEI BEDARF ERSTELLEN
========================================= */
function camouEnsureSecondPlanet() {
  if (camouSecondPlanetReady) {
    return camouSecondPlanetReady;
  }

  camouSecondPlanetReady =
    Promise.resolve().then(() => {
      const group = new THREE.Group();


const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(
    CONFIG.radius,
    mobile ? 64 : 96,
    mobile ? 48 : 64
  ),
  new THREE.MeshBasicMaterial({
    map: camouCreateRockyWorldTexture(),

    // Echte, undurchsichtige 3D-Oberflaeche.
    transparent: false,
    depthTest: true,
    depthWrite: true
  })
);

// Die Tiefenpruefung bestimmt, welche
// Kugeloberflaeche vorne liegt.
sphere.renderOrder = 0;

group.add(sphere);

      group.visible = false;
      scene.add(group);
      camouSecondPlanetGroup = group;
      camouCreateFeather(group);

      // Die Feder wird separat als transparentes 3D-Element geladen.
      sceneNeedsRender = true;
      return group;
    });

  return camouSecondPlanetReady;
}

/* =========================================
   ZURUECK-BUTTON
========================================= */

const camouReturnButton =
  document.createElement("button");

camouReturnButton.type = "button";
camouReturnButton.textContent =
  "← ZURÜCK ZU camOu";

camouReturnButton.setAttribute(
  "aria-label",
  "Zurueck zur CAMOU-Kugel"
);

Object.assign(camouReturnButton.style, {
  position: "absolute",
  bottom: "30px",
  left: "24px",
  zIndex: "12",
  padding: "12px 17px",
  cursor: "pointer",
  border: "1px solid rgba(229,230,235,.5)",
  background: "rgba(7,12,20,.78)",
  color: "#f3f0f3",
  font: "500 12px monospace",
  letterSpacing: "1px",
  display: "none",
  borderRadius: "3px"
});

stage.appendChild(camouReturnButton);

camouReturnButton.addEventListener(
  "pointerdown",
  event => event.stopPropagation()
);

camouReturnButton.addEventListener(
  "click",
  () => camouFlyToWorld("camou", 0)
);

/* =========================================
   NAVIGATIONSFLUG ZWISCHEN DEN PLANETEN
========================================= */


/* =========================================
   PLANETENWECHSEL
   ZUERST BEWEGUNG, DANN ANSICHTSWECHSEL
========================================= */

const CAMOU_WORLD_CROSSFADE_MS = 650;
const CAMOU_WORLD_REVEAL_MS = 460;
const CAMOU_PLANET_SPRITE_RADIUS = 0.89;

function camouSpriteFocusScale() {
  // Sprite-Silhouette an die 3D-Kugel anpassen.
  const r = CONFIG.radius;
  const z = CAMOU_WORLD_FOCUS;

  return (
    25 * 2 * r /
    Math.sqrt(z * z - r * r) /
    CAMOU_PLANET_SPRITE_RADIUS
  );
}

const camouGlobeFlightMaterials = new WeakMap();

function camouSetGlobeFlightOpacity(value) {
  const alpha = clamp(value, 0, 1);

  globeGroup.traverse(object => {
    if (!object.isMesh || !object.material) return;

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    for (const material of materials) {
      if (!camouGlobeFlightMaterials.has(material)) {
        camouGlobeFlightMaterials.set(material, {
          opacity: material.opacity,
          transparent: material.transparent,
          depthWrite: material.depthWrite
        });
      }

      const original =
        camouGlobeFlightMaterials.get(material);

      const fading = alpha < 0.999;
      const transparent = fading
        ? true
        : original.transparent;

      const depthWrite = fading
        ? false
        : original.depthWrite;

      if (
        material.transparent !== transparent ||
        material.depthWrite !== depthWrite
      ) {
        material.transparent = transparent;
        material.depthWrite = depthWrite;
        material.needsUpdate = true;
      }

      material.opacity = original.opacity * alpha;
    }
  });

  sceneNeedsRender = true;
}

function camouSetPlanetSpriteForeground(enabled) {
  camouPlanet.material.depthTest = !enabled;
  camouPlanet.material.needsUpdate = true;
  camouPlanet.renderOrder = enabled ? 20 : -9;
}

function camouRestorePlanetSprite() {
  if (!camouSpriteHome) return;

  camouPlanet.position.copy(
    camouSpriteHome.position
  );

  camouPlanet.scale.copy(
    camouSpriteHome.scale
  );

  camouPlanet.material.opacity = 1;
  camouPlanet.visible = true;

  camouSetPlanetSpriteForeground(false);
}


function camouSetSecondProjectInfo() {
  // Alle Markierungen in der Navigation entfernen.
  navButtons.forEach(button => {
    button.classList.remove("active");

    // Auch die Tastatur-Fokusmarkierung entfernen.
    if (document.activeElement === button) {
      button.blur();
    }
  });

  // Beschriftung unten rechts.
  const section = $("current-section");
  const number = $("section-number");

  if (section) {
    section.textContent = "PLANET";
  }

  if (number) {
    number.textContent = "01 / 01";
  }

  // Zurueck-Button anzeigen.
  camouReturnButton.style.display = "block";
}

/* =========================================
   CAMOU: GEMEINSAMER HIN- UND RUECKFLUG
========================================= */

// Kamera-Sprite und echte 3D-Kugel
// auf dieselbe sichtbare Groesse bringen.
function camouSpriteScaleForZoom(zoom) {
  const r = CONFIG.radius;

  return (
    25 * 2 * r /
    Math.sqrt(zoom * zoom - r * r) /
    CAMOU_PLANET_SPRITE_RADIUS
  );
}

const CAMOU_PLANET_TURN_MS = 720;
const CAMOU_PLANET_SWAP_MS = 320;
const CAMOU_PLANET_YAW = -1.85;

const CAMOU_MINI_FRONT_Z =
  CONFIG.radius + 1.4;

const CAMOU_FULL_FRONT_Z = 0.12;

function camouMiniProjectScale() {
  const spriteSlope =
    CAMOU_SPRITE_TRAVEL_SCALE *
    CAMOU_PLANET_SPRITE_RADIUS / 50;

  return (
    (CAMOU_WORLD_OVERVIEW - CAMOU_MINI_FRONT_Z) *
    spriteSlope /
    (
      CONFIG.radius *
      Math.sqrt(1 + spriteSlope ** 2)
    )
  );
}

// Manueller Zoom mit derselben Bewegung
// wie beim animierten Hin- und Rueckflug.
function camouUpdateExplorePlanetSize() {
  if (
    camouWorldMode !== "planet" ||
    camouWorldFlight ||
    !camouSecondPlanetGroup
  ) return;

  const u = clamp(
    (currentZoom - CAMOU_WORLD_FOCUS) /
    (CAMOU_WORLD_OVERVIEW - CAMOU_WORLD_FOCUS),
    0,
    1
  );

  const z = lerp(
    CAMOU_FULL_FRONT_Z,
    CAMOU_MINI_FRONT_Z,
    u
  );

  const scale = lerp(
    1,
    camouMiniProjectScale(),
    u
  );

  if (
    Math.abs(camouSecondPlanetGroup.position.z - z) > 1e-7 ||
    Math.abs(camouSecondPlanetGroup.scale.x - scale) > 1e-7
  ) {
    camouSecondPlanetGroup.position.z = z;
    camouSecondPlanetGroup.scale.setScalar(scale);
    sceneNeedsRender = true;
  }
}

function camouFlyToWorld(world, sectionIndex = 0) {
  if (camouWorldFlight) return;
  if (world === camouWorldMode) return;

  velocityX = 0;
  velocityY = 0;

  isDragging = false;
  menuAnimating = false;
  camouNavPhase = "idle";

  pointers.clear();
  pointerStart = null;
  stage.classList.remove("dragging");

  if (world === "planet") {
    // Beim Aufrufen des zweiten Planeten blendet der Hauptloop 3 s aus.
    // Die Windmusik uebernimmt; nach dem Uebergang spielt nur sie.
    camouSwitchSoundscape("planet");
    // Exakte Ausgangsansicht von SCHAU REIN.
    camouPortalView = {
      x: rotationX,
      y: rotationY,
      roll: camera.rotation.z
    };

    // Urspruengliche Position links unten.
    camouSpriteHome = {
      position: camouPlanet.position.clone(),
      scale: camouPlanet.scale.clone()
    };

    camouWorldFlight = {
      to: "planet",
      index: sectionIndex,
      phase: "prepare",
      start: performance.now(),
      fromZoom: currentZoom,
      ready: false,
      planetYaw: CAMOU_PLANET_YAW
    };

    const flight = camouWorldFlight;

    // Auch der erste Besuch verwendet
    // dieselbe fertige Projektoberflaeche.
    camouEnsureSecondPlanet()
      .then(() => {
        if (camouWorldFlight === flight) {
          flight.ready = true;
        }
      })
      .catch(error => {
        console.error(
          "CAMOU Projektplanet:",
          error
        );

        if (camouWorldFlight === flight) {
          camouWorldFlight = null;
          camouSwitchSoundscape("main");
        }
      });

  
} else {
  camouFeatherLeavePlanet();
  // Die zuletzt erkundete Ausrichtung sichern.
  const exploredOrientation =
    camouGetExploreQuaternion().clone();

  camouWorldFlight = {
    to: "camou",
    index: sectionIndex,
    phase: "returnZoom",
    start: performance.now(),
    fromZoom: currentZoom,
fromPlanetZ:
  camouSecondPlanetGroup.position.z,

fromPlanetScale:
  camouSecondPlanetGroup.scale.x,
    planetOrientation:
      exploredOrientation.clone(),

    returnFromOrientation:
      exploredOrientation,

    returnToOrientation:
      new THREE.Quaternion().setFromAxisAngle(
        camouProjectYawAxis,
        CAMOU_PLANET_YAW
      )
  };
    
// CAMOU steht bereits beim Beginn des
// Rueckflugs hinter dem Projektplaneten.
rotationX = camouPortalView.x;
rotationY = camouPortalView.y;

camera.rotation.z =
  camouPortalView.roll;

globeGroup.rotation.set(
  rotationX,
  rotationY,
  0
);

globeGroup.visible = true;
camouSetGlobeFlightOpacity(1);

    camouReturnButton.style.display = "none";
  }

  sceneNeedsRender = true;
}

function camouUpdateWorldFlight(now) {
  const f = camouWorldFlight;
  if (!f) return;

  const elapsed = Math.max(0, now - f.start);

  const progress = duration =>
    smooth(elapsed / duration);

  const next = phase => {
    f.phase = phase;
    f.start = now;
  };

  const portal = camouPortalView;
  const home = camouSpriteHome;

  const overview = CAMOU_WORLD_OVERVIEW;
  const focus = CAMOU_WORLD_FOCUS;

const spriteSlope =
  CAMOU_SPRITE_TRAVEL_SCALE *
  CAMOU_PLANET_SPRITE_RADIUS / 50;

const miniScale =
  (overview - CAMOU_MINI_FRONT_Z) *
  spriteSlope /
  (
    CONFIG.radius *
    Math.sqrt(1 + spriteSlope ** 2)
  );

  /* =====================================
     HINFLUG 1: PLANET ZUR MITTE
  ===================================== */

  if (f.phase === "prepare") {
    if (!f.ready) return;

   
camouSecondPlanetGroup.visible = false;

camouSecondPlanetGroup.position.z =
  CAMOU_MINI_FRONT_Z;

camouSecondPlanetGroup.scale.setScalar(
  miniScale
);

globeGroup.visible = true;
camouSetGlobeFlightOpacity(1);

    camouPlanet.visible = true;
    camouPlanet.material.opacity = 1;

    camouSetPlanetSpriteForeground(true);

    next("move");
  }

  else if (f.phase === "move") {
    const u = progress(CAMOU_ROTATE_MS);

    // CAMOU wird kleiner, waehrend
    // der Planet zur Mitte wandert.
    setZoom(
      lerp(f.fromZoom, overview, u)
    );

    camouPlanet.position
      .copy(home.position)
      .lerp(
        new THREE.Vector3(0, 0, -25),
        u
      );

    const scale = lerp(
      home.scale.x,
      CAMOU_SPRITE_TRAVEL_SCALE,
      u
    );

    camouPlanet.scale.set(
      scale,
      scale,
      1
    );

    if (u >= 1) {
  camouSecondPlanetGroup.scale.setScalar(miniScale);
  camouSecondPlanetGroup.visible = true;
  next("swapIn");
}
}
  
  /* =====================================
     HINFLUG 3: ZUR ECHTEN 3D-KUGEL
  ===================================== */

else if (f.phase === "swapIn") {
  const u = progress(CAMOU_PLANET_SWAP_MS);

  // Der kleine 2D-Planet wird zur 3D-Kugel.
  camouPlanet.material.opacity = 1 - u;

  // CAMOU bleibt die ganze Zeit dahinter.
  if (u >= 1) {
    camouPlanet.visible = false;
    next("planetTurn");
  }
}

    /* =====================================
     HINFLUG 4: PROJEKTBEREICH ANDREHEN
  ===================================== */

  else if (f.phase === "planetTurn") {
    const u = progress(CAMOU_PLANET_TURN_MS);

    // Projektinhalt dreht sich frontal,
    // solange die 3D-Kugel noch klein ist.
    f.planetYaw = lerp(
      CAMOU_PLANET_YAW,
      0,
      u
    );

    if (elapsed >= CAMOU_PLANET_TURN_MS) {
      f.planetYaw = 0;
      next("zoomIn");
    }
  }

  /* =====================================
     HINFLUG 5: MIT INHALT HERANZOOMEN
  ===================================== */

else if (f.phase === "zoomIn") {
  const u = progress(CAMOU_ZOOM_IN_MS);

  camouSecondPlanetGroup.position.z =
    lerp(
      CAMOU_MINI_FRONT_Z,
      CAMOU_FULL_FRONT_Z,
      u
    );

  camouSecondPlanetGroup.scale.setScalar(
    lerp(miniScale, 1, u)
  );

  setZoom(lerp(overview, focus, u));

  if (elapsed >= CAMOU_ZOOM_IN_MS) {
    camouSecondPlanetGroup.position.z =
      CAMOU_FULL_FRONT_Z;

    camouSecondPlanetGroup.scale.setScalar(1);
    setZoom(focus);
      
// CAMOU bleibt hinter dem Projektplaneten
// auf der gespeicherten SCHAU-REIN-Ansicht.
rotationX = camouPortalView.x;
rotationY = camouPortalView.y;
camera.rotation.z = camouPortalView.roll;

camouExploreQuaternion.identity();
     
camouWorldMode = "planet";
camouSetSecondProjectInfo();
camouFeatherArrive();
     
      // Material fuer den spaeteren
      // Rueckflug wiederherstellen.
      camouSetGlobeFlightOpacity(1);

      camouWorldFlight = null;
    }
  }

  /* =====================================
     RUECKFLUG 1: MIT INHALT VERKLEINERN
  ===================================== */



else if (f.phase === "returnZoom") {
  const u = progress(CAMOU_ZOOM_IN_MS);

  // Umgekehrter Hinzoom:
  // Planet, Bild und Text werden kleiner.

// Von der aktuellen manuellen Zoomposition
// ohne Groessensprung zurueckfliegen.
camouSecondPlanetGroup.position.z = lerp(
  f.fromPlanetZ,
  CAMOU_MINI_FRONT_Z,
  u
);

camouSecondPlanetGroup.scale.setScalar(
  lerp(f.fromPlanetScale, miniScale, u)
);

setZoom(
  lerp(f.fromZoom, overview, u)
);

  // CAMOU bleibt unveraendert dahinter.

  if (elapsed >= CAMOU_ZOOM_IN_MS) {
    camouSecondPlanetGroup.position.z =
      CAMOU_MINI_FRONT_Z;

    camouSecondPlanetGroup.scale.setScalar(
      miniScale
    );

    setZoom(overview);
    next("returnTurn");
  }
}

  /* =====================================
     RUECKFLUG 2: PROJEKTBEREICH WEGDREHEN
  ===================================== */

  else if (f.phase === "returnTurn") {
    const u = progress(CAMOU_PLANET_TURN_MS);

    // Der Inhaltsbereich verschwindet
    // durch die Rotation der 3D-Kugel.

// Von der zuletzt erkundeten Ausrichtung
// sanft zur Rueckflugposition drehen.
f.planetOrientation
  .copy(f.returnFromOrientation)
  .slerp(f.returnToOrientation, u);

if (elapsed >= CAMOU_PLANET_TURN_MS) {
  f.planetOrientation.copy(
    f.returnToOrientation
  );

      // Kleine Planetenansicht
      // passend zur 3D-Kugel vorbereiten.
      camouPlanet.position.set(
        0, 0, -25
      );

camouPlanet.scale.set(
  CAMOU_SPRITE_TRAVEL_SCALE,
  CAMOU_SPRITE_TRAVEL_SCALE,
  1
);
      camouPlanet.material.opacity = 0;
      camouPlanet.visible = true;

      camouSetPlanetSpriteForeground(true);

      next("swapOut");
    }
  }

  /* =====================================
     RUECKFLUG 3: ZUR KLEINEN PLANETENANSICHT
  ===================================== */


else if (f.phase === "swapOut") {
  const u = progress(CAMOU_PLANET_SWAP_MS);

  // Gleich grosse kleine Planetendarstellung
  // uebernimmt die 3D-Kugel.
  camouPlanet.material.opacity = u;

  // CAMOU steht dahinter bereits auf
  // SCHAU REIN und bleibt unveraendert.

  if (u >= 1) {
    camouSecondPlanetGroup.visible = false;
    next("returnMove");
  }
}

  /* =====================================
     RUECKFLUG 5: NACH LINKS UNTEN
  ===================================== */

  else if (f.phase === "returnMove") {
    const u = progress(CAMOU_ROTATE_MS);

    // CAMOU zeigt waehrend der gesamten
    // Rueckbewegung unveraendert SCHAU REIN.
    camouPlanet.position
      .set(0, 0, -25)
      .lerp(home.position, u);

    const scale = lerp(
      CAMOU_SPRITE_TRAVEL_SCALE,
      home.scale.x,
      u
    );

    camouPlanet.scale.set(
      scale,
      scale,
      1
    );

    if (u >= 1) {
      camouRestorePlanetSprite();

      camouWorldMode = "camou";
      // Erst wenn die Hauptkugel wieder uebernommen hat, Hauptloop starten.
      camouSwitchSoundscape("main");

      // Erst jetzt CAMOU-Drehung
      // zum gewaehlten Bereich vorbereiten.
      const p = PLACES[f.index];

      f.fromX = rotationX;
      f.fromY = rotationY;
      f.fromRoll = camera.rotation.z;

      f.toX = p.lat * RAD;
      f.toY = -p.lon * RAD;
      f.toRoll =
        CAMOU_PANEL_ROLL_DEG[f.index] * RAD;

      // Kuerzester Drehweg.
      while (f.toY - f.fromY > Math.PI) {
        f.toY -= 2 * Math.PI;
      }

      while (f.toY - f.fromY < -Math.PI) {
        f.toY += 2 * Math.PI;
      }

      while (
        f.toRoll - f.fromRoll > Math.PI
      ) {
        f.toRoll -= 2 * Math.PI;
      }

      while (
        f.toRoll - f.fromRoll < -Math.PI
      ) {
        f.toRoll += 2 * Math.PI;
      }

      next("returnRotate");
    }
  }

  /* =====================================
     RUECKFLUG 6: CAMOU ZUM ZIEL DREHEN
  ===================================== */

  else if (f.phase === "returnRotate") {
    const u = progress(CAMOU_ROTATE_MS);

    rotationX = lerp(
      f.fromX,
      f.toX,
      u
    );

    rotationY = lerp(
      f.fromY,
      f.toY,
      u
    );

    camera.rotation.z = lerp(
      f.fromRoll,
      f.toRoll,
      u
    );

    if (elapsed >= CAMOU_ROTATE_MS) {
      rotationX = f.toX;
      rotationY = f.toY;
      camera.rotation.z = f.toRoll;

      next("returnFocus");
    }
  }

  /* =====================================
     RUECKFLUG 7: CAMOU HERANZOOMEN
  ===================================== */

  else if (f.phase === "returnFocus") {
    const u = progress(CAMOU_ZOOM_IN_MS);

    setZoom(
      lerp(overview, focus, u)
    );

    if (elapsed >= CAMOU_ZOOM_IN_MS) {
      setZoom(focus);

      camouRestorePlanetSprite();

      camouWorldFlight = null;

      lastIndicatorIndex = -1;
      camouOriginalIndicator();
    }
  }

  sceneNeedsRender = true;
}

/* =========================================
   BESTEHENDE NAVIGATION ANBINDEN
========================================= */

const camouOriginalGoToSection = goToSection;

goToSection = function(index) {
  const target = ((index % 5) + 5) % 5;

  // Der gewaehlte Bereich bekommt sofort Vorrang.
  // Weitere VISUALS-Dias erst beim Hebel laden.
  if (camouWorldMode === "planet") {
    camouPrioritizeSection(target);

    camouFlyToWorld("camou", target);
    return;
  }

  if (camouWorldFlight) return;

  camouPrioritizeSection(target);

  camouOriginalGoToSection(target);
};

const camouOriginalIndicator = updateIndicator;

updateIndicator = function() {
  // Auf dem Projektplaneten bleibt PLANET aktiv.
  if (
    camouWorldMode === "planet" &&
    !camouWorldFlight
  ) {
    camouSetSecondProjectInfo();
    return;
  }

  // Waehrend der Planetenfluege keine
  // normale Bereichsanzeige aktualisieren.
  if (camouWorldFlight) return;

  // Manuelles Drehen mit Maus oder Fingern:
  // neu sichtbaren Bereich sofort priorisieren.
  if (
    camouHomeReady &&
    camouWorldMode === "camou"
  ) {
    const visibleIndex = currentIndex();

    if (visibleIndex !== camouLastViewedSection) {
      camouLastViewedSection = visibleIndex;

      camouPrioritizeSection(visibleIndex);
    }
  }

  // Normale CAMOU-Navigation wiederherstellen.
  camouOriginalIndicator();
};

/* =========================================
   KLICK AUF SCHAU REIN
========================================= */

const camouOriginalGlobeClick =
  handleGlobeClick;

handleGlobeClick = function(event) {
  if (camouWorldMode === "planet") {
    // Falls ein Pointer direkt auf dem WebGL-Canvas statt der
    // barrierearmen Schaltflaeche landet, funktioniert der Klick trotzdem.
    if (!camouWorldFlight && camouFeatherMesh?.visible) {
      const box = renderer.domElement.getBoundingClientRect();
      pointer.set(
        (event.clientX - box.left) / box.width * 2 - 1,
        -((event.clientY - box.top) / box.height * 2 - 1)
      );
      camera.updateMatrixWorld(true);
      camouSecondPlanetGroup?.updateWorldMatrix(true, true);
      raycaster.setFromCamera(pointer, camera);
      const pick = raycaster.intersectObject(camouFeatherMesh, false)[0];
      const globeHit = raycaster.intersectObject(
        camouSecondPlanetGroup.children[0], false
      )[0];
      if (pick && (!globeHit || pick.distance <= globeHit.distance + 0.06)) {
        void camouFeatherStartTeaser();
      }
    }
    return;
  }

  const point = texturePoint(event);

  if (
    point?.index === 5 &&
    Math.abs(point.x) < 210 &&
    Math.abs(point.y) < 90
  ) {
    camouFlyToWorld("planet");
    return;
  }

  camouOriginalGlobeClick(event);
};

// Portal auf der Hauptkugel erzeugen.
camouCreatePortal();

/* ENDE CAMOU PROJEKTPLANET 02 */


/* ============================================================
   CAMOU – TRACKLIST + COUNTDOWN
   Zusaetzliche freie Flaechen auf der oberen/unteren Kugelseite
============================================================ */

const CAMOU_TRACKS_PLACE = {
  lon: 72,
  lat: 48,
  tiltR: -13 * RAD
};

const CAMOU_COUNTDOWN_PLACE = {
  lon: 72,
  lat: -43,
  tiltR: 8 * RAD
};

function camouCreateOverlayCanvas(place) {
  const canvas = document.createElement("canvas");
  canvas.width = CAMOU_V2_W;
  canvas.height = CAMOU_V2_H;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(
    renderer.capabilities.getMaxAnisotropy(),
    4
  );

  const mesh = new THREE.Mesh(
    camouV2Geometry(place),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  mesh.renderOrder = 3;
  globeGroup.add(mesh);

  return { canvas, texture, mesh };
}

const camouTracksOverlay = camouCreateOverlayCanvas(CAMOU_TRACKS_PLACE);
const camouCountdownOverlay = camouCreateOverlayCanvas(CAMOU_COUNTDOWN_PLACE);

function camouDrawTracklist() {
  const { canvas, texture } = camouTracksOverlay;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.textBaseline = "middle";

  // Unruhiger, handgezeichneter Orbit als visuelle Klammer.
  ctx.save();
  ctx.strokeStyle = "rgba(38,86,93,.43)";
  ctx.lineWidth = 1.4;
  ctx.setLineDash([3, 10, 18, 6]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 350, 270, -0.24, -0.12, Math.PI * 1.83);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(252,252,252,.42)";
  ctx.beginPath();
  ctx.ellipse(10, -2, 285, 205, 0.34, 0.25, Math.PI * 1.78);
  ctx.stroke();
  ctx.restore();

  // Kleine Stern-/Kreuzmarken, bewusst unregelmaessig verteilt.
  const marks = [
    [-365, -220, 9], [330, -270, 7], [375, 115, 10],
    [-330, 260, 7], [35, -315, 8], [180, 290, 6],
    [-70, 285, 5]
  ];
  for (const [x, y, size] of marks) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.4);
    ctx.strokeStyle = "rgba(192,196,122,.90)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-size, 0);
    ctx.lineTo(size, 0);
    ctx.moveTo(0, -size);
    ctx.lineTo(0, size);
    ctx.stroke();
    ctx.restore();
  }

  // Die alte Ueberschrift TRACKS / FRAGMENTE wird nicht mehr gezeichnet.

  const tracks = [
    { n: "3", title: "verstand gg. leib", x: -205, y: -175, r: -0.10, size: 29 },
    { n: "2", title: "mfg", x: 70, y: -255, r: 0.13, size: 35 },
    { n: "7", title: "SCHOTTER", x: 250, y: -145, r: -0.16, size: 31 },
    { n: "5", title: "06:00, 06:05, 06:10, 06:15…", x: 245, y: 55, r: 0.08, size: 18 },
    { n: "8", title: "suchtbedingt (outro)", x: 105, y: 235, r: -0.11, size: 24 },
    { n: "4", title: "wie die jungs", x: -145, y: 235, r: 0.12, size: 27 },
    { n: "1", title: "sanktgallen (intro)", x: -280, y: 35, r: -0.17, size: 23 },
    { n: "6", title: "moerder", x: -20, y: 80, r: 0.06, size: 33 }
  ];

  for (const track of tracks) {
    ctx.save();
    ctx.translate(track.x, track.y);
    ctx.rotate(track.r);
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(38,86,93,.78)";
    ctx.font = "500 15px 'DM Mono', monospace";
    if (track.n) ctx.fillText(track.n, -8, -21);

    ctx.fillStyle = "#FCFCFC";
    ctx.font = `500 ${track.size}px Manrope, Arial, sans-serif`;
    ctx.shadowColor = "rgba(0,0,0,.48)";
    ctx.shadowBlur = 9;
    ctx.fillText(track.title, 18, 0, 430);
    ctx.shadowBlur = 0;

    ctx.strokeStyle = "rgba(252,252,252,.69)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(18, 17);
    ctx.lineTo(Math.min(245, 26 + track.title.length * track.size * 0.34), 17);
    ctx.stroke();
    ctx.restore();
  }

  // Kleine handschriftliche Akzentlinie.
  ctx.save();
  ctx.translate(5, 5);
  ctx.rotate(-0.18);
  ctx.strokeStyle = "rgba(192,196,122,.82)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-70, -5);
  ctx.bezierCurveTo(-15, -24, 28, 20, 88, -8);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  texture.needsUpdate = true;
  sceneNeedsRender = true;
}

/* =========================================
   CAMOU / SINCE
   ZEIT SEIT DEM ONLINE-START
========================================= */

// Startzeit: 27. November 2026, 00:00 Uhr Schweizer Zeit
const CAMOU_ONLINE_SINCE =
  new Date("2026-11-27T00:00:00+01:00");


function camouDrawCountdown() {

  const { canvas, texture } = camouCountdownOverlay;
  const ctx = canvas.getContext("2d");

  const w = canvas.width;
  const h = canvas.height;

  // Vergangene Zeit seit dem Start berechnen
  const elapsed = Math.max(
    0,
    Math.floor(
      (Date.now() - CAMOU_ONLINE_SINCE.getTime()) / 1000
    )
  );

  const days = Math.floor(elapsed / 86400);
  const hours = Math.floor((elapsed % 86400) / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  ctx.clearRect(0, 0, w, h);

  ctx.save();

  ctx.translate(w / 2, h / 2);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Überschrift
  ctx.fillStyle = "rgba(38,86,93,.85)";
  ctx.font = "500 24px 'DM Mono', monospace";

  ctx.fillText(
    "CAMOU / SINCE",
    0,
    -112
  );

  // Grosse Tagesanzeige
  ctx.fillStyle = "#FCFCFC";
  ctx.shadowColor = "rgba(0,0,0,.48)";
  ctx.shadowBlur = 12;

  ctx.font = "300 112px Manrope, Arial, sans-serif";

  ctx.fillText(
    String(days).padStart(2, "0"),
    0,
    -8
  );

  ctx.shadowBlur = 0;

  // Beschriftung
  ctx.fillStyle = "rgba(38,86,93,.85)";
  ctx.font = "500 19px 'DM Mono', monospace";

  ctx.fillText(
    "TAGE ONLINE",
    0,
    65
  );

  // Stunden, Minuten und Sekunden
  ctx.fillStyle = "#FCFCFC";
  ctx.font = "500 29px 'DM Mono', monospace";

  ctx.fillText(
    `${String(hours).padStart(2, "0")} : ${String(minutes).padStart(2, "0")} : ${String(seconds).padStart(2, "0")}`,
    0,
    119
  );

  // Startdatum
  ctx.fillStyle = "rgba(38,86,93,.78)";
  ctx.font = "500 17px 'DM Mono', monospace";

  ctx.fillText(
    "27 . 11 . 2026",
    0,
    184
  );

  ctx.restore();

  texture.needsUpdate = true;
  sceneNeedsRender = true;
}

// Beide Kugelflächen initial zeichnen
camouDrawTracklist();
camouDrawCountdown();

// Counter jede Sekunde aktualisieren
const camouCountdownTimer = window.setInterval(
  camouDrawCountdown,
  1000
);

/* ENDE CAMOU – TRACKLIST + COUNTDOWN */


// ============================================================
// CAMOU / YOUTUBE FENSTER AUF DER GROSSEN 3D-KUGEL
// ============================================================

const CAMOU_YOUTUBE_ID = "X-5j2UTqLy0";

// ------------------------------------------------------------
// 1. FREIE POSITION AUF DER GROSSEN KUGEL
// ------------------------------------------------------------

// Eigener Ort auf der Hauptkugel.
// Bewusst getrennt vom kleinen Planeten und
// den bereits vorhandenen Inhaltsbereichen.

const CAMOU_YOUTUBE_PLACE = {
  lon: 175,
  lat: -45,
  tiltR: -6 * RAD
};


// ------------------------------------------------------------
// 2. GEKRÜMMTE VIDEO-FENSTER-FLÄCHE ERZEUGEN
// ------------------------------------------------------------

const camouYouTubeOverlay =
  camouCreateOverlayCanvas(CAMOU_YOUTUBE_PLACE);

// Eigene Kennung für die Klickerkennung.
camouYouTubeOverlay.mesh.userData.sectionIndex = 6;

// In die vorhandene 3D-Klickerkennung aufnehmen.
CAMOU_V2_MESHES[6] = camouYouTubeOverlay.mesh;


// ------------------------------------------------------------
// 3. VIDEO-FENSTER ZEICHNEN
// ------------------------------------------------------------

function camouDrawYouTubeWindow(image = null) {

  const canvas = camouYouTubeOverlay.canvas;
  const texture = camouYouTubeOverlay.texture;

  const ctx = canvas.getContext("2d");

  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

// Position und Grösse des Fensters
const x = 55;
const y = 105;
const width = 526;
const height = 390;

  ctx.save();

  // Äusserer Schatten
  ctx.shadowColor = "rgba(0,0,0,.30)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 15;

  // Silberner Fensterrahmen
  const frame = ctx.createLinearGradient(
    x, y, x, y + height
  );

  frame.addColorStop(0, "#F5F7FA");
  frame.addColorStop(.35, "#DCE2E8");
  frame.addColorStop(.75, "#C5CDD5");
  frame.addColorStop(1, "#ADB7C0");

  ctx.fillStyle = frame;

  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 12);
  ctx.fill();

  ctx.restore();

  ctx.save();

  // Rahmenlinie
  ctx.strokeStyle = "rgba(255,255,255,.90)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 12);
  ctx.stroke();

  // ----------------------------------------------------------
  // TITELLEISTE
  // ----------------------------------------------------------

  const titleHeight = 43;

  const titleGradient = ctx.createLinearGradient(
    x, y, x, y + titleHeight
  );

  titleGradient.addColorStop(0, "#F8FAFC");
  titleGradient.addColorStop(1, "#D5DDE5");

  ctx.fillStyle = titleGradient;

  ctx.beginPath();
  ctx.roundRect(
    x + 1,
    y + 1,
    width - 2,
    titleHeight,
    10
  );
  ctx.fill();

  ctx.fillStyle = "#56606B";
  ctx.font = "600 13px Manrope, Arial";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  ctx.fillText(
    "camOu / YouTube",
    x + 20,
    y + titleHeight / 2
  );

  // Fensterpunkte
  const dots = ["#8BC67C", "#E1C565", "#D98A8E"];

  dots.forEach((color, i) => {

    ctx.fillStyle = color;

    ctx.beginPath();

    ctx.arc(
      x + width - 22 - i * 15,
      y + titleHeight / 2,
      4,
      0,
      Math.PI * 2
    );

    ctx.fill();

  });

  // ----------------------------------------------------------
  // VIDEOFLÄCHE
  // ----------------------------------------------------------

// Videofläche im klassischen 16:9-Format
const videoX = x + 14;
const videoY = y + 55;

const videoW = width - 28;
const videoH = Math.round(videoW * 9 / 16);

  // Schwarzer Videorahmen
  ctx.fillStyle = "#101314";

  ctx.fillRect(
    videoX - 3,
    videoY - 3,
    videoW + 6,
    videoH + 6
  );

  // Bild beschneiden
  ctx.save();

  ctx.beginPath();

  ctx.rect(
    videoX,
    videoY,
    videoW,
    videoH
  );

  ctx.clip();

  if (image && image.complete && image.naturalWidth > 0) {

    // Echtes YouTube-Vorschaubild
    cover(
      ctx,
      image,
      videoX,
      videoY,
      videoW,
      videoH
    );

  } else {

    // Ersatzdarstellung, falls YouTube
    // das Vorschaubild nicht bereitstellt.

    const fallback = ctx.createLinearGradient(
      videoX,
      videoY,
      videoX + videoW,
      videoY + videoH
    );

    fallback.addColorStop(0, "#183B42");
    fallback.addColorStop(.5, "#27565F");
    fallback.addColorStop(1, "#101C22");

    ctx.fillStyle = fallback;

    ctx.fillRect(
      videoX,
      videoY,
      videoW,
      videoH
    );

    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.font = "500 23px Manrope, Arial";
    ctx.textAlign = "center";

ctx.fillText(
  "YOUTUBE VIDEO",
  videoX + videoW / 2,
  videoY + 35
);

  }

  // Dezente Abdunklung
  const shade = ctx.createLinearGradient(
    videoX,
    videoY,
    videoX,
    videoY + videoH
  );

  shade.addColorStop(0, "rgba(0,0,0,.08)");
  shade.addColorStop(.65, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,.30)");

  ctx.fillStyle = shade;

  ctx.fillRect(
    videoX,
    videoY,
    videoW,
    videoH
  );

  ctx.restore();

  // Play-Symbol
  playButton(
    ctx,
    videoX + videoW / 2,
    videoY + videoH / 2
  );

  // Untere Statusleiste
  ctx.fillStyle = "#E8EDF2";

  ctx.fillRect(
    x + 1,
    y + height - 34,
    width - 2,
    32
  );

  ctx.fillStyle = "#56606B";
  ctx.font = "500 11px Manrope, Arial";
  ctx.textAlign = "left";

  ctx.fillText(
    "Video abspielen ↗",
    x + 22,
    y + height - 17
  );

  ctx.textAlign = "right";

  ctx.fillText(
    "YOUTUBE",
    x + width - 20,
    y + height - 17
  );

  ctx.restore();

  // Textur aktualisieren
  texture.needsUpdate = true;
  sceneNeedsRender = true;

}


// ------------------------------------------------------------
// 4. YOUTUBE-VORSCHAUBILD LADEN
// ------------------------------------------------------------

const camouYouTubeThumbnail = new Image();

camouYouTubeThumbnail.crossOrigin = "anonymous";

camouYouTubeThumbnail.onload = () => {
  camouDrawYouTubeWindow(camouYouTubeThumbnail);
};

camouYouTubeThumbnail.onerror = () => {
  camouDrawYouTubeWindow(null);
};

// Zuerst Ersatzdarstellung aufbauen.
camouDrawYouTubeWindow(null);

// Danach das echte Vorschaubild laden.
camouYouTubeThumbnail.src =
  `https://img.youtube.com/vi/${CAMOU_YOUTUBE_ID}/hqdefault.jpg`;

// ------------------------------------------------------------
// 5. YOUTUBE PLAYER UND AUDIO-SYNCHRONISATION
// ------------------------------------------------------------

const youtubeModal = $("youtube-modal");
const youtubePlayerHost = $("youtube-modal-player");
const youtubeClose = $("youtube-modal-close");

let camouYouTubePlayer = null;
let camouYouTubeApiPromise = null;

if (youtubeModal) {
  document.body.appendChild(youtubeModal);
}


// Hintergrundmusik gezielt steuern
function camouSetYouTubeAudioSuppressed(suppressed) {
  youtubeVideoPlaying = Boolean(suppressed);
  if (youtubeVideoPlaying) {
    camouPauseBothAmbientLoops();
  } else {
    // Nach YouTube zum aktuellen Planeten-Soundtrack zurueckkehren.
    camouPlaySelectedAmbientIfPossible();
  }
}


// YouTube IFrame API laden
function camouLoadYouTubeAPI() {

  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }

  if (camouYouTubeApiPromise) {
    return camouYouTubeApiPromise;
  }

  camouYouTubeApiPromise = new Promise(
    (resolve, reject) => {

      const previousCallback =
        window.onYouTubeIframeAPIReady;

      window.onYouTubeIframeAPIReady = () => {

        if (typeof previousCallback === "function") {
          previousCallback();
        }

        resolve(window.YT);

      };

      let script = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );

      if (!script) {

        script = document.createElement("script");

        script.src =
          "https://www.youtube.com/iframe_api";

        script.async = true;

        script.onerror = () => {
          camouYouTubeApiPromise = null;
          reject(new Error("YouTube API konnte nicht geladen werden."));
        };

        document.head.appendChild(script);

      }

    }
  );

  return camouYouTubeApiPromise;

}


// Player erzeugen
async function camouEnsureYouTubePlayer() {

  if (camouYouTubePlayer) {
    return camouYouTubePlayer;
  }

  try {

    await camouLoadYouTubeAPI();

    if (!youtubeOpen || camouYouTubePlayer) {
      return camouYouTubePlayer;
    }

    camouYouTubePlayer = new YT.Player(
      "youtube-modal-player",
      {
        width: "100%",
        height: "100%",

        videoId: "X-5j2UTqLy0",

        playerVars: {
          autoplay: 1,
          controls: 1,
          rel: 0,
          playsinline: 1,
          enablejsapi: 1,
          origin: window.location.origin
        },

        events: {

          // Player bereit
          onReady: event => {

            if (youtubeOpen) {
              event.target.playVideo();
            }

          },

          // Tatsächlicher Wiedergabestatus
          onStateChange: event => {

            if (!window.YT) return;

            const state = event.data;

            if (state === YT.PlayerState.PLAYING) {

              // Video läuft: Musik pausieren.
              camouSetYouTubeAudioSuppressed(true);

            } else if (
              state === YT.PlayerState.PAUSED ||
              state === YT.PlayerState.ENDED
            ) {

              // Video pausiert oder beendet:
              // Hintergrundmusik wieder starten.
              camouSetYouTubeAudioSuppressed(false);

            }

          },

          // Fehler beim Abspielen
          onError: event => {

            console.error(
              "CAMOU YouTube Player:",
              event.data
            );

            camouSetYouTubeAudioSuppressed(false);

          },

          // Autoplay möglicherweise vom Browser blockiert
          onAutoplayBlocked: () => {

            console.info(
              "CAMOU: Bitte die Wiedergabe im YouTube-Player starten."
            );

          }

        }

      }
    );

    return camouYouTubePlayer;

  } catch (error) {

    console.error(
      "CAMOU YouTube API:",
      error
    );

    camouSetYouTubeAudioSuppressed(false);

  }

}


// ------------------------------------------------------------
// 6. YOUTUBE FENSTER ÖFFNEN
// ------------------------------------------------------------

function openYouTubeModal() {

  if (!youtubeModal || youtubeOpen) return;

  youtubeOpen = true;
// Während des Öffnens keine Hintergrundmusik abspielen.
camouSetYouTubeAudioSuppressed(true);
   
  // HOME-Video beim Öffnen von YouTube pausieren.
  if (!homeVideo.paused) {
    homeVideo.pause();
    homeVideoPlaying = false;
    stopHomeVideoFrameUpdates();
    updateHomeVideoFrame();
  }


  // Kugelbewegung stoppen.
  velocityX = 0;
  velocityY = 0;

  isDragging = false;
  menuAnimating = false;

  pointers.clear();
  pointerStart = null;

  stage.classList.remove("dragging");

  // Player-Fenster öffnen.
  youtubeModal.hidden = false;
  youtubeModal.style.display = "flex";

  if (camouYouTubePlayer) {

    // Bei erneutem Öffnen das Video von vorne starten.
    camouYouTubePlayer.loadVideoById(
      "X-5j2UTqLy0"
    );

  } else {

    void camouEnsureYouTubePlayer();

  }

  youtubeClose?.focus({
    preventScroll: true
  });

}


// ------------------------------------------------------------
// 7. YOUTUBE FENSTER SCHLIESSEN
// ------------------------------------------------------------

function closeYouTubeModal() {

  if (!youtubeModal) return;

  youtubeOpen = false;

  // Player stoppen.
  camouYouTubePlayer?.stopVideo();

  // Hintergrundmusik wieder freigeben.
  camouSetYouTubeAudioSuppressed(false);

  youtubeModal.hidden = true;
  youtubeModal.style.display = "none";

}


// X-Button
youtubeClose?.addEventListener(
  "click",
  event => {

    event.preventDefault();
    event.stopPropagation();

    closeYouTubeModal();

  }
);


// Hintergrund
youtubeModal?.addEventListener(
  "click",
  event => {

    if (
      event.target === youtubeModal ||
      event.target.closest?.("[data-close-youtube]")
    ) {

      closeYouTubeModal();

    }

  }
);


// Escape
window.addEventListener(
  "keydown",
  event => {

    if (
      event.key === "Escape" &&
      youtubeOpen
    ) {

      closeYouTubeModal();

    }

  }
);

// ------------------------------------------------------------
// 8. KLICKERKENNUNG AUF DER GROSSEN KUGEL
// ------------------------------------------------------------

// Die bestehende Klickfunktion bleibt erhalten.
// Das neue Fenster bekommt nur eine zusätzliche Prüfung.

const camouPreviousGlobeClick = handleGlobeClick;

handleGlobeClick = function(event) {

  if (
    camouWorldMode === "camou" &&
    !camouWorldFlight
  ) {

    const point = texturePoint(event);

    // Nur die sichtbare Videofensterfläche ist klickbar.

if (
  point?.index === 6 &&
  point.x >= -425 &&
  point.x <= 101 &&
  point.y >= -275 &&
  point.y <= 115
) {

      openYouTubeModal();
      return;

    }

  }

  // Alle bisherigen Klickfunktionen unverändert weiterführen.
  camouPreviousGlobeClick(event);

};


// ============================================================
// ENDE CAMOU / YOUTUBE VIDEO-FENSTER
// ============================================================

/* ============================================================
   CTRLZ / V3 - EIN MOND HINTER DER BESTEHENDEN HAUPTKUGEL
   Keine zweite mineralische Kugel. Eine gemeinsame Three.js-Szene.
============================================================ */
const CAMOU_CTRLZ_URL = new URL('./ctrlz/', import.meta.url);
const CAMOU_CTRLZ_PLACE = {lon:168,lat:39,tiltR:7*RAD};
const camouCtrlzCanvas=document.createElement('canvas');
camouCtrlzCanvas.width=CAMOU_V2_W;camouCtrlzCanvas.height=CAMOU_V2_H;
const camouCtrlzCtx=camouCtrlzCanvas.getContext('2d');
camouCtrlzCtx.translate(CAMOU_V2_W/2,CAMOU_V2_H/2);
camouCtrlzCtx.textAlign='center';camouCtrlzCtx.textBaseline='middle';
camouCtrlzCtx.fillStyle='#FCFCFC';camouCtrlzCtx.shadowColor='rgba(0,0,0,.55)';
camouCtrlzCtx.shadowBlur=13;camouCtrlzCtx.font="500 37px 'DM Mono', monospace";
camouCtrlzCtx.fillText('ctrlz  ↗',0,0);
const camouCtrlzTexture=new THREE.CanvasTexture(camouCtrlzCanvas);
camouCtrlzTexture.colorSpace=THREE.SRGBColorSpace;
const camouCtrlzMesh=new THREE.Mesh(camouV2Geometry(CAMOU_CTRLZ_PLACE),
  new THREE.MeshBasicMaterial({map:camouCtrlzTexture,transparent:true,
    depthTest:true,depthWrite:false,side:THREE.DoubleSide}));
camouCtrlzMesh.renderOrder=4;camouCtrlzMesh.userData.sectionIndex=7;
globeGroup.add(camouCtrlzMesh);CAMOU_V2_MESHES[7]=camouCtrlzMesh;

const camouCtrlzReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const camouCtrlzEase=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const camouCtrlzOrigin=new THREE.Vector3(0,0,0);
const camouCtrlzMoonHome=new THREE.Vector3(0,0,-10.5);
const camouCtrlzAxisX=new THREE.Vector3(1,0,0);
const camouCtrlzAxisY=new THREE.Vector3(0,1,0);
const camouCtrlzStep=new THREE.Quaternion();
const camouCtrlzRollAxis=new THREE.Vector3();
const camouCtrlzTarget=new THREE.Vector3();
let camouCtrlzState=null,camouCtrlzMoon=null;
let camouCtrlzPreviousUrl='';
const camouCtrlzTouches=new Map();
let camouCtrlzInertiaX=0,camouCtrlzInertiaY=0;
// Jede Kamerapose des Hinflugs wird mit ihrer Position auf der Zeitachse gespeichert.
// Der Rueckflug spielt exakt diese Posen in umgekehrter Reihenfolge ab.
function camouCtrlzRecordPose(s, progress) {
  const pose = {
    t: progress,
    position: camera.position.clone(),
    quaternion: camera.quaternion.clone()
  };
  const previous = s.flightPath[s.flightPath.length - 1];
  if (previous && Math.abs(previous.t - progress) < 0.000001) {
    s.flightPath[s.flightPath.length - 1] = pose;
  } else {
    s.flightPath.push(pose);
  }
}
function camouCtrlzApplyPose(s, progress) {
  const path = s.flightPath;
  if (!path.length) return;
  progress = clamp(progress, 0, 1);
  let low = 0, high = path.length - 1;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (path[mid].t < progress) low = mid + 1;
    else high = mid;
  }
  const b = path[low];
  const a = path[Math.max(0, low - 1)];
  const mix = b.t === a.t ? 0 : clamp((progress - a.t) / (b.t - a.t), 0, 1);
  camera.position.copy(a.position).lerp(b.position, mix);
  camera.quaternion.copy(a.quaternion).slerp(b.quaternion, mix);
}


// CTRLZ / COSMIC BLOOM V10: geschlossene Knospe, botanische Bluete.
// Flug und Rueckflug bleiben unveraendert. Keine Taste und keine Staubfaeden vor der Oeffnung.
let camouCtrlzPetals=[];
let camouCtrlzStamens=[];
let camouCtrlzKeyTop=null;
let camouCtrlzKeyHitMesh=null;
let camouCtrlzBloom=0;
const camouCtrlzBloomDuration=9000;
const camouCtrlzBloomSmooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function camouCtrlzRoundedShape(w,h,r){
  const s=new THREE.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
}
// Blatt mit zwei echten Geometriezustaenden: geschlossene Knospe und offene Blume.
// Jeder Vertex wird pro Frame zwischen beiden Formen interpoliert.
function camouCtrlzMakePetal(length,width,layer,index,base,tip){
  const rows=64,cols=36,closed=[],opened=[],colors=[],indices=[];
  const c0=new THREE.Color(base),c1=new THREE.Color(tip),shade=new THREE.Color();
  const seed=index*1.37+layer*2.41;
  for(let i=0;i<=rows;i++){
    const t=i/rows;
    const envelope=Math.pow(Math.sin(Math.PI*Math.pow(t,.92)),.76);
    for(let j=0;j<=cols;j++){
      const v=j/cols*2-1;
      const irregular=1+.07*Math.sin(5*t+seed)+.04*Math.sin(11*t+v*2+seed);
      const asym=.07*Math.sin(seed+t*5)*t;
      // Knospe: Blatt steigt entlang der z-Achse nach oben und umschliesst die Mitte.
      // Die Blattspitzen neigen sich zur Mittelachse.
      const budRadius=(.14+.18*Math.sin(Math.PI*t))*(1-.54*t);
      const budAngle=v*.48*envelope;
      closed.push(budRadius*Math.sin(budAngle)+asym*.18,
                  budRadius*Math.cos(budAngle)-.16,
                  -.15+length*.94*t);
      // Offen: duennes, unregelmaessiges Blatt faechert nach aussen auf.
      const breadth=width*envelope*irregular;
      const x=v*breadth+asym;
      const y=length*t;
      const z=.14*Math.sin(Math.PI*t)-.16*v*v*envelope+.19*t*t
          +.055*Math.sin(8*t+seed+v*3)*envelope;
      opened.push(x,y,z);
      shade.copy(c0).lerp(c1,Math.pow(t,.86));
      // Feine Mittelader und seitlich abzweigende Blattadern.
      const centralVein=Math.exp(-Math.pow(v/.028,2));
      // Zwei Familien fein verzweigter Blattadern, mit sanfter Variation.
      const veinA=Math.sin(31*t+Math.abs(v)*15+seed*.12);
      const veinB=Math.sin(31*t-Math.abs(v)*15+seed*.12);
      const branches=Math.pow(Math.max(0,Math.max(veinA,veinB)),20);
      const fineBranches=Math.pow(Math.max(0,Math.sin(73*t+Math.abs(v)*27+seed)),26);
      const fibres=Math.sin(113*t+v*35+seed)*Math.sin(151*t-v*41);
      const mottling=Math.sin(t*13+seed)*Math.sin(v*11-t*6+seed);
      const longitudinal=Math.sin(v*70+2*Math.sin(t*7+seed));
      shade.multiplyScalar(.91+.065*mottling+.018*fibres+.016*longitudinal
        -.075*centralVein-.058*branches-.023*fineBranches);
      colors.push(shade.r,shade.g,shade.b);
      if(i<rows&&j<cols){const k=i*(cols+1)+j;
        indices.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1);}
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(closed.slice(),3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return {geo,closed:new Float32Array(closed),opened:new Float32Array(opened)};
}
// V15: Materialwechsel, ohne Geometrie oder Flugsteuerung zu veraendern.
let camouCtrlzMetalEnvironment=null;
let camouCtrlzMetalBase=[];
function camouCtrlzGetMetalEnvironment(){
  if(camouCtrlzMetalEnvironment)return camouCtrlzMetalEnvironment;
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const g=c.getContext('2d');
  const bg=g.createLinearGradient(0,0,0,256);
  bg.addColorStop(0,'#dce8f4');bg.addColorStop(.42,'#657487');
  bg.addColorStop(.56,'#202a36');bg.addColorStop(1,'#9ba5ad');
  g.fillStyle=bg;g.fillRect(0,0,512,256);
  for(const [x,y,w,h] of [[24,35,78,105],[220,18,40,150],[385,65,92,65]]){
    const light=g.createLinearGradient(x,0,x+w,0);
    light.addColorStop(0,'#ffffff00');light.addColorStop(.25,'#ffffff');
    light.addColorStop(.75,'#e7f2ff');light.addColorStop(1,'#ffffff00');
    g.fillStyle=light;g.fillRect(x,y,w,h);
  }
  const tex=new THREE.CanvasTexture(c);
  tex.mapping=THREE.EquirectangularReflectionMapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  camouCtrlzMetalEnvironment=tex;return tex;
}
function camouCtrlzMetalMaterial(mat,m){
  const env=m>0?camouCtrlzGetMetalEnvironment():null;
  if(mat.envMap!==env){mat.envMap=env;mat.needsUpdate=true;}
  mat.envMapIntensity=1.15*m;
  mat.metalness=.88*m;
  mat.roughness=1-.66*m;
}
function camouCtrlzPetalMetal(item,m){
  const geo=item.mesh.geometry;
  if(item.lastMetal===m&&item.lastMetalGeo===geo)return;
  const attr=geo.attributes.color;
  const a=attr.array, natural=item.naturalColors, metal=item.metalColors;
  for(let i=0;i<a.length;i++)a[i]=natural[i]+(metal[i]-natural[i])*m;
  attr.needsUpdate=true;
  camouCtrlzMetalMaterial(item.mesh.material,m);
  item.lastMetal=m;item.lastMetalGeo=geo;
}
function camouCtrlzCreateMoon(){
  if(camouCtrlzMoon)return camouCtrlzMoon;
  const moon=new THREE.Group();moon.position.copy(camouCtrlzMoonHome);
  camouCtrlzPetals=[];camouCtrlzStamens=[];camouCtrlzMetalBase=[];
  // Kompakter, organischer Blütenboden direkt an der Ansatzstelle der Blätter.
  // Kein abgesetzter, schwebender Körper mehr.
  const calyxMaterial=new THREE.MeshStandardMaterial({
    color:0xa86a8e,roughness:1,metalness:0,side:THREE.DoubleSide
  });
  const calyx=new THREE.Mesh(new THREE.SphereGeometry(.20,32,24),calyxMaterial);
  calyx.scale.set(1,1,.75);
  calyx.position.z=-.055;
  moon.add(calyx);
  // Kleiner Übergang vom Blütenboden zu den Ansatzpunkten der Blätter.
  const receptacle=new THREE.Mesh(new THREE.SphereGeometry(.135,24,16),
    new THREE.MeshStandardMaterial({color:0xbd7b9a,roughness:1,metalness:0}));
  receptacle.position.z=.055;
  moon.add(receptacle);
  camouCtrlzMetalBase=[calyx.material,receptacle.material].map(mat=>({mat,color:mat.color.clone()}));
  const palettes=[
    [0x8f2e7c,0xf5a4bf],[0x9b3768,0xffa47c],[0x8b3c9a,0xe4a4dc],
    [0xa53c73,0xf7c58e],[0x863e91,0xf5b4ce],[0xbd4b70,0xf7b88c]
  ];
  const layers=[{count:8,length:1.77,width:.70,depth:-.10,delay:.02},
                {count:7,length:1.33,width:.55,depth:.06,delay:.28},
                {count:6,length:.93,width:.40,depth:.20,delay:.51}];
  layers.forEach((layer,li)=>{
    for(let i=0;i<layer.count;i++){
      const angle=2*Math.PI*(i+.31*li)/layer.count;
      const pivot=new THREE.Group();pivot.rotation.z=-angle;
      pivot.position.z=layer.depth;
      const pair=palettes[(i+li*2)%palettes.length];
      const data=camouCtrlzMakePetal(layer.length*(.95+.08*Math.sin(i*2.7)),
        layer.width,li,i,pair[0],pair[1]);
      const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,
        roughness:1,metalness:0,transparent:true,opacity:.97,depthWrite:true});
      const mesh=new THREE.Mesh(data.geo,material);
      // Die Knospe und die geöffnete Blüte haben stark unterschiedliche
      // Ausdehnungen. Die ursprüngliche Bounding-Sphere der Knospe darf
      // die geöffneten Blätter beim Herauszoomen nicht weg-cullen.
      mesh.frustumCulled=false;
      pivot.add(mesh);moon.add(pivot);
      // Statische Endgeometrie: beim Zoomen keine dynamisch veraenderte
      // Knospengeometrie weiterverwenden.
      const openGeo=data.geo.clone();
      openGeo.attributes.position.array.set(data.opened);
      openGeo.attributes.position.needsUpdate=true;
      openGeo.computeVertexNormals();
      openGeo.computeBoundingSphere();
      const naturalColors=new Float32Array(data.geo.attributes.color.array);
      const metalColors=new Float32Array(naturalColors.length);
      const silver=new THREE.Color(0xa9b7c7);
      for(let k=0;k<metalColors.length;k+=3){
        const row=Math.floor(k/3/37),col=(k/3)%37;
        const grain=.78+.13*Math.sin(col*2.7+i)+.06*Math.sin(row*.43+col*1.8);
        metalColors[k]=silver.r*grain;metalColors[k+1]=silver.g*grain;metalColors[k+2]=silver.b*grain;
      }
      camouCtrlzPetals.push({pivot,mesh,naturalColors,metalColors,closed:data.closed,opened:data.opened,
        dynamicGeo:data.geo,openGeo,usingOpen:false,
        delay:layer.delay,layer:li,index:i,seed:i*.81+li*1.7});
    }
  });
  // Filigrane, leicht unterschiedliche Staubfaeden um den spaeter sichtbaren Stempel.
  for(let i=0;i<43;i++){
    const angle=i*2.3999632297;
    const reach=.26+.24*((i*7)%13)/12;
    const height=.37+.25*((i*11)%17)/16;
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(.10*Math.cos(angle),.10*Math.sin(angle),.17),
      new THREE.Vector3(reach*.65*Math.cos(angle),reach*.65*Math.sin(angle),.36),
      new THREE.Vector3(reach*Math.cos(angle),reach*Math.sin(angle),height+.22)
    ]);
    const group=new THREE.Group();
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.007,4,false),
      new THREE.MeshStandardMaterial({color:0xf5c66f,roughness:.88,metalness:0})));
    const tip=new THREE.Mesh(new THREE.SphereGeometry(.023+(i%4)*.004,7,6),
      new THREE.MeshStandardMaterial({color:i%3?0xf8df9a:0xf2aa53,roughness:.88}));
    tip.position.copy(curve.getPoint(1));group.add(tip);moon.add(group);
    camouCtrlzStamens.push({group,seed:i*.47});
  }
  // Perlmuttfarbener, kleiner Tastenkappen-Stempel tief im Bluetenzentrum.
  const key=new THREE.Group();key.position.z=.35;moon.add(key);
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(camouCtrlzRoundedShape(.39,.39,.075),{
    depth:.09,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,
    bevelSegments:3,curveSegments:8}),
    new THREE.MeshPhysicalMaterial({color:0xf4e7d8,roughness:.74,metalness:0,
      clearcoat:.12,clearcoatRoughness:.8}));
  body.position.z=-.06;key.add(body);camouCtrlzKeyHitMesh=body;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f4e7d8';ctx.fillRect(0,0,512,512);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#8b5672';
  ctx.font='600 106px Manrope,Arial,sans-serif';ctx.fillText('ctrlz',256,257);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(.355,.355),
    new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
  face.position.z=.06;key.add(face);camouCtrlzKeyTop=key;
  moon.visible=false;scene.add(moon);camouCtrlzMoon=moon;
  camouCtrlzSetBloom(0,0);return moon;
}
function camouCtrlzSetBloom(amount,now=0){
  camouCtrlzBloom=clamp(amount,0,1);
  const phase=camouCtrlzBloom;
  camouCtrlzPetals.forEach(item=>{
    const spread=camouCtrlzBloomSmooth((phase-item.delay)/(.48-item.layer*.035));
    const breathe=phase>.999?.009*Math.sin(now*.0011+item.seed):0;
    const p=phase>=.999 ? 1 : clamp(spread,0,1);
    // Nach der Oeffnung eine feste, vollstaendige Geometrie verwenden.
    // Das verhindert, dass dynamische Vertexdaten beim Zoom verschwinden.
    if(p>=.999){
      if(!item.usingOpen){item.mesh.geometry=item.openGeo;item.usingOpen=true;}
    }else{
      if(item.usingOpen){item.mesh.geometry=item.dynamicGeo;item.usingOpen=false;}
      const positions=item.dynamicGeo.attributes.position;
      const arr=positions.array,from=item.closed,to=item.opened;
      for(let k=0;k<arr.length;k++)arr[k]=from[k]+(to[k]-from[k])*p;
      positions.needsUpdate=true;
      item.dynamicGeo.computeVertexNormals();
      item.dynamicGeo.computeBoundingSphere();
    }
    camouCtrlzPetalMetal(item,1-camouCtrlzBloomSmooth(p));
    item.mesh.visible=true;
    item.mesh.frustumCulled=false;
    // Bounding-Sphere nicht aus dem geschlossenen Knospenzustand übernehmen.
    // frustumCulled=false sichert die Sichtbarkeit bei allen Zoomstufen.
    // In der Knospe stehen alle Blaetter aufrecht, erst beim Oeffnen faechern sie aus.
    item.pivot.rotation.x=(1-p)*.06+p*(.24+item.layer*.11);
    item.pivot.rotation.y=.055*Math.sin(item.seed)*p+breathe;
    item.pivot.position.z=(-.08+item.layer*.09)+p*.07;
  });
  const baseMetal=1-camouCtrlzBloomSmooth(phase/.85);
  for(const {mat,color} of camouCtrlzMetalBase){
    mat.color.copy(color).lerp(new THREE.Color(0x8493a6),baseMetal);
    camouCtrlzMetalMaterial(mat,baseMetal);
  }
  const pollen=camouCtrlzBloomSmooth((phase-.68)/.18);
  camouCtrlzStamens.forEach(({group,seed})=>{
    group.visible=pollen>.001;
    group.scale.setScalar(Math.max(.001,pollen));
    group.rotation.z=.025*Math.sin(now*.001+seed)*pollen;
  });
  const keyReveal=camouCtrlzBloomSmooth((phase-.86)/.13);
  if(camouCtrlzKeyTop){
    camouCtrlzKeyTop.visible=keyReveal>.001;
    camouCtrlzKeyTop.scale.setScalar(Math.max(.001,keyReveal));
    camouCtrlzKeyTop.position.z=.20+.15*keyReveal;
  }
  sceneNeedsRender=true;
}

const camouCtrlzOverlay=document.createElement('div');
Object.assign(camouCtrlzOverlay.style,{position:'fixed',inset:'0',zIndex:'75',
  display:'none',pointerEvents:'none',fontFamily:'Manrope,Arial,sans-serif'});
const camouCtrlzBack=document.createElement('button');
camouCtrlzBack.type='button';camouCtrlzBack.textContent='← ZURÜCK ZU camOu';
Object.assign(camouCtrlzBack.style,{position:'absolute',top:'max(80px,11vh)',
  left:'max(16px,3vw)',padding:'12px 15px',background:'rgba(252,252,252,.9)',
  border:'1px solid #B8C3C5',borderRadius:'5px',color:'#26565D',
  cursor:'pointer',pointerEvents:'auto',font:'500 12px Manrope,Arial,sans-serif'});
camouCtrlzOverlay.append(camouCtrlzBack);document.body.appendChild(camouCtrlzOverlay);

// Lokale MP4: bleibt innerhalb der Website und wird nicht extern geoeffnet.
const camouCtrlzVideoModal=document.createElement('div');
Object.assign(camouCtrlzVideoModal.style,{position:'fixed',inset:'0',zIndex:'150',
  display:'none',alignItems:'center',justifyContent:'center',padding:'20px',
  background:'rgba(9,12,16,.82)'});
camouCtrlzVideoModal.setAttribute('role','dialog');
camouCtrlzVideoModal.setAttribute('aria-modal','true');
camouCtrlzVideoModal.setAttribute('aria-label','ctrlz Video');
const camouCtrlzVideoPanel=document.createElement('div');
Object.assign(camouCtrlzVideoPanel.style,{width:'min(900px,96vw)',position:'relative',
  background:'#15151a',borderRadius:'12px',padding:'44px 12px 12px',boxShadow:'0 24px 80px #0009'});
const camouCtrlzVideoClose=document.createElement('button');
camouCtrlzVideoClose.type='button';camouCtrlzVideoClose.textContent='SCHLIESSEN ×';
Object.assign(camouCtrlzVideoClose.style,{position:'absolute',right:'12px',top:'9px',
  color:'#fff',background:'transparent',border:'0',cursor:'pointer',font:'600 13px Manrope,Arial'});
const camouCtrlzVideo=document.createElement('video');
camouCtrlzVideo.src=new URL('./assets/ctrlz.mp4',import.meta.url).href;
camouCtrlzVideo.controls=true;camouCtrlzVideo.playsInline=true;
camouCtrlzVideo.preload='none';
Object.assign(camouCtrlzVideo.style,{display:'block',width:'100%',maxHeight:'75vh',background:'#000',borderRadius:'5px'});
camouCtrlzVideoPanel.append(camouCtrlzVideoClose,camouCtrlzVideo);
camouCtrlzVideoModal.append(camouCtrlzVideoPanel);document.body.appendChild(camouCtrlzVideoModal);
function camouCtrlzCloseVideo(){
  if(!camouCtrlzVideoOpen)return;
  camouCtrlzVideo.pause();camouCtrlzVideoOpen=false;
  camouCtrlzVideoModal.style.display='none';
  if(!camouCtrlzState)camouPlaySelectedAmbientIfPossible();
}
function camouCtrlzOpenVideo(){
  if(!camouCtrlzState||camouCtrlzState.phase!=='arrived'||camouCtrlzBloom<.995)return;
  camouCtrlzVideoOpen=true;
  camouPauseBothAmbientLoops();
  if(!homeVideo.paused)homeVideo.pause();
  camouCtrlzVideoModal.style.display='flex';
  camouCtrlzVideo.play().catch(()=>{ /* Browser verlangt ggf. Play-Klick */ });
}
camouCtrlzVideoClose.addEventListener('click',camouCtrlzCloseVideo);
camouCtrlzVideoModal.addEventListener('click',e=>{
  if(e.target===camouCtrlzVideoModal)camouCtrlzCloseVideo();
});
camouCtrlzVideo.addEventListener('ended',camouCtrlzCloseVideo);
const camouCtrlzKeyRaycaster=new THREE.Raycaster();
const camouCtrlzKeyPointer=new THREE.Vector2();
let camouCtrlzTapStart=null;
function camouCtrlzHitKey(e){
  if(!camouCtrlzKeyHitMesh||!camouCtrlzKeyTop?.visible)return false;
  const rect=renderer.domElement.getBoundingClientRect();
  camouCtrlzKeyPointer.set((e.clientX-rect.left)/rect.width*2-1,
    -(e.clientY-rect.top)/rect.height*2+1);
  camouCtrlzKeyRaycaster.setFromCamera(camouCtrlzKeyPointer,camera);
  camouCtrlzMoon.updateMatrixWorld(true);
  return camouCtrlzKeyRaycaster.intersectObject(camouCtrlzKeyHitMesh,false).length>0;
}


function camouCtrlzStart(event){
  event?.preventDefault?.();
  if(camouCtrlzState||camouWorldFlight||camouWorldMode!=='camou')return;
  const moon=camouCtrlzCreateMoon();
  // Die Texturen und Inhaltsflaechen der camOu-Hauptkugel bleiben
  // waehrend des gesamten Perspektivflugs sichtbar und mit ihr verbunden.
  // Nur die eigenstaendige interaktive Projektplanet-Gruppe wird pausiert,
  // damit keine losgeloesten Bedienelemente vor der Kamera erscheinen.
  const camouCtrlzHiddenObjects = [
    camouSecondPlanetGroup
  ].filter(Boolean);
  const camouCtrlzVisibility = camouCtrlzHiddenObjects.map(object => ({
    object, visible: object.visible
  }));
  camouCtrlzHiddenObjects.forEach(object => { object.visible = false; });
  // Bestehende Himmelskoerper behalten beim Kameraflug ihre Weltposition.
  // Three.js attach() erhaelt die aktuelle Welttransformation.
  camera.updateMatrixWorld(true);
  const sunLocal={position:camouSun.position.clone(),quaternion:camouSun.quaternion.clone(),scale:camouSun.scale.clone()};
  const planetLocal={position:camouPlanet.position.clone(),quaternion:camouPlanet.quaternion.clone(),scale:camouPlanet.scale.clone()};
  scene.attach(camouSun);
  scene.attach(camouPlanet);
  camouCtrlzPreviousUrl=location.href;
  camouCtrlzState={phase:'out',start:performance.now(),
    fromCamera:camera.position.clone(),fromQuaternion:camera.quaternion.clone(),
    fromRotationX:rotationX,fromRotationY:rotationY,fromZoom:currentZoom,
    fromGlobePosition:globeGroup.position.clone(),fromGlobeScale:globeGroup.scale.clone(),
    hiddenVisibility:camouCtrlzVisibility, sunLocal, planetLocal,
    flightPath:[], moonDistance:4.1, fromFov:camera.fov};
  camouCtrlzRecordPose(camouCtrlzState, 0);
  menuAnimating=false;camouNavPhase='idle';velocityX=velocityY=0;
  isDragging=false;pointers.clear();pointerStart=null;
  stage.classList.remove('dragging');
  if(!homeVideo.paused)homeVideo.pause();
  camouPauseBothAmbientLoops();
  camouCtrlzTouches.clear();camouCtrlzInertiaX=camouCtrlzInertiaY=0;
  moon.visible=true;moon.quaternion.identity();camouCtrlzSetBloom(0);
  // Mond ist von der Ausgangskamera aus hinter der Hauptkugel verdeckt.
  camouCtrlzOverlay.style.display='block';sceneNeedsRender=true;
}
function camouCtrlzReturn(){
  camouCtrlzCloseVideo();
  const s=camouCtrlzState;if(!s||s.phase==='return')return;
  s.phase='return';s.start=performance.now();
  s.returnBloom=camouCtrlzBloom;
  s.returnCamera=camera.position.clone();
  s.returnFov=camera.fov;
  s.returnQuaternion=camera.quaternion.clone();
  // Vom aktuell gezoomten/gedrehten Mond zur letzten Hinflugpose ueberblenden.
  s.returnDuration=(camouCtrlzReduced?400:2200)*4;
  s.returnBlendDuration=camouCtrlzReduced?100:1800;
  camouCtrlzTouches.clear();sceneNeedsRender=true;
}
camouCtrlzBack.addEventListener('click',camouCtrlzReturn);
const camouCtrlzOriginalClick=handleGlobeClick;
handleGlobeClick=function(event){
  if(!camouCtrlzState&&camouWorldMode==='camou'&&!camouWorldFlight){
    const p=texturePoint(event);
    if(p?.index===7&&Math.abs(p.x)<145&&Math.abs(p.y)<65){
      camouCtrlzStart(event);return;
    }
  }
  if(!camouCtrlzState)camouCtrlzOriginalClick(event);
};
const camouCtrlzNav=document.querySelector('.navigation');
if(camouCtrlzNav&&!camouCtrlzNav.querySelector('.camou-ctrlz-link')){
  const link=document.createElement('a');link.className='nav-link camou-ctrlz-link';
  link.href=CAMOU_CTRLZ_URL.href;link.textContent='ctrlz';
  link.setAttribute('aria-label','ctrlz: Single-Welt entdecken');
  link.addEventListener('click',camouCtrlzStart);camouCtrlzNav.appendChild(link);
}
function camouCtrlzRotate(dx,dy){
  if(!camouCtrlzMoon)return;
  camouCtrlzStep.setFromAxisAngle(camouCtrlzAxisY,dx);
  camouCtrlzMoon.quaternion.premultiply(camouCtrlzStep);
  camouCtrlzStep.setFromAxisAngle(camouCtrlzAxisX,dy);
  camouCtrlzMoon.quaternion.premultiply(camouCtrlzStep).normalize();
  sceneNeedsRender=true;
}
// Capture-Handler verhindern eine parallele Steuerung der Hauptkugel.
renderer.domElement.addEventListener('pointerdown',e=>{
  if(!camouCtrlzState)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(camouCtrlzState.phase!=='arrived'||camouCtrlzVideoOpen)return;
  renderer.domElement.setPointerCapture(e.pointerId);
  camouCtrlzTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  camouCtrlzTapStart=camouCtrlzTouches.size===1
    ? {id:e.pointerId,x:e.clientX,y:e.clientY,moved:false} : null;
  camouCtrlzState.pinchDistance=0;
  camouCtrlzState.pinchAngle=null;
  if(camouCtrlzTouches.size===2){
    const [a,b]=camouCtrlzTouches.values();
    camouCtrlzState.pinchDistance=Math.hypot(b.x-a.x,b.y-a.y);
    camouCtrlzState.pinchAngle=Math.atan2(b.y-a.y,b.x-a.x);
  }
  camouCtrlzInertiaX=camouCtrlzInertiaY=0;
},true);
renderer.domElement.addEventListener('pointermove',e=>{
  if(!camouCtrlzState)return;
  e.stopImmediatePropagation();
  if(camouCtrlzState.phase!=='arrived'||!camouCtrlzTouches.has(e.pointerId))return;
  e.preventDefault();
  const old=camouCtrlzTouches.get(e.pointerId);
  const dx=e.clientX-old.x,dy=e.clientY-old.y;
  if(camouCtrlzTapStart?.id===e.pointerId && Math.hypot(e.clientX-camouCtrlzTapStart.x,e.clientY-camouCtrlzTapStart.y)>9)camouCtrlzTapStart.moved=true;
  camouCtrlzTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(camouCtrlzTouches.size===1){
    camouCtrlzRotate(dx*.005,dy*.005);
    camouCtrlzInertiaX=dx*.005;camouCtrlzInertiaY=dy*.005;
  }else if(camouCtrlzTouches.size===2){
    const pts=[...camouCtrlzTouches.values()];
    const vx=pts[1].x-pts[0].x, vy=pts[1].y-pts[0].y;
    const dist=Math.hypot(vx,vy);
    const angle=Math.atan2(vy,vx);
    const state=camouCtrlzState;
    if(dist>2 && state.pinchDistance>2){
      state.moonDistance=clamp(state.moonDistance*state.pinchDistance/dist,2.8,9);
      if(state.pinchAngle!=null){
        const raw=angle-state.pinchAngle;
        const delta=Math.atan2(Math.sin(raw),Math.cos(raw));
        // Rotate around the actual camera-facing axis, not the camera itself.
        camouCtrlzRollAxis.set(0,0,1).applyQuaternion(camera.quaternion).normalize();
        camouCtrlzStep.setFromAxisAngle(camouCtrlzRollAxis,-delta);
        camouCtrlzMoon.quaternion.premultiply(camouCtrlzStep).normalize();
      }
    }
    state.pinchDistance=dist;
    state.pinchAngle=angle;
    camouCtrlzInertiaX=camouCtrlzInertiaY=0;
    sceneNeedsRender=true;
  }
},true);
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  renderer.domElement.addEventListener(type,e=>{
    if(!camouCtrlzState)return;
    e.stopImmediatePropagation();
    if(type==='pointerup'&&camouCtrlzTapStart?.id===e.pointerId&&
       !camouCtrlzTapStart.moved&&camouCtrlzTouches.size===1&&
       camouCtrlzState.phase==='arrived'&&camouCtrlzHitKey(e)){
      camouCtrlzOpenVideo();
    }
    if(camouCtrlzTapStart?.id===e.pointerId)camouCtrlzTapStart=null;
    camouCtrlzTouches.delete(e.pointerId);
    camouCtrlzState.pinchDistance=0;
    camouCtrlzState.pinchAngle=null;
  },true);
}
stage.addEventListener('wheel',e=>{
  if(!camouCtrlzState)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(camouCtrlzState.phase==='arrived'){
    camouCtrlzState.moonDistance=clamp(camouCtrlzState.moonDistance+e.deltaY*.007,2.8,9);
    sceneNeedsRender=true;
  }
},true);
window.addEventListener('keydown',e=>{
  if(!camouCtrlzState)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(camouCtrlzVideoOpen)camouCtrlzCloseVideo();else camouCtrlzReturn();return;}
  const d={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,-.16],ArrowDown:[0,.16]}[e.key];
  if(d){e.preventDefault();e.stopImmediatePropagation();
    if(camouCtrlzState.phase==='arrived')camouCtrlzRotate(d[0],d[1]);
  }
},true);
// Zoom-Tasten benutzen bei Ankunft die Mond-Kamera statt der Hauptkugel.
for(const [id,delta] of [['zoom-in',-.7],['zoom-out',.7],['zoom-reset',0]]){
  const btn=document.getElementById(id);if(!btn)continue;
  btn.addEventListener('click',e=>{
    if(!camouCtrlzState)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(camouCtrlzState.phase==='arrived'){
      camouCtrlzState.moonDistance=id==='zoom-reset'?4.1:
        clamp(camouCtrlzState.moonDistance+delta,2.8,9);
    }
  },true);
}

// Der Kamerapfad ist in Weltkoordinaten an die reale Hauptkugel gebunden.
// Phase 1: herauszoomen. Phase 2: um die Kugel auf die Rueckseite.
// Phase 3: Mond entdecken. Phase 4: direkt auf dem Mond landen.
function camouCtrlzTick(now){
  const s=camouCtrlzState;if(!s)return;
  const moon=camouCtrlzMoon;
  const duration=camouCtrlzReduced?400:2200;
  const u=camouCtrlzEase((now-s.start)/duration);
  const orbitRadius=Math.max(17,s.fromCamera.length()+5);
  if(s.phase==='out'){
    camouCtrlzSetBloom(0,now);
    camera.position.copy(s.fromCamera).lerp(new THREE.Vector3(0,0,orbitRadius),u);
    camera.quaternion.copy(s.fromQuaternion).slerp(new THREE.Quaternion(),u);
    camouCtrlzRecordPose(s, (0+u)/4);
    if(u>=1){s.phase='orbit';s.start=now;}
  }else if(s.phase==='orbit'){
    camouCtrlzSetBloom(0,now);
    // Echter Kamerabogen um die camOu-Hauptkugel, kein neues Planetensystem.
    const angle=u*2.75;
    camera.position.set(orbitRadius*Math.sin(angle),2.0*Math.sin(Math.PI*u),
      orbitRadius*Math.cos(angle));
    camera.lookAt(camouCtrlzOrigin);
    camouCtrlzRecordPose(s, (1+u)/4);
    if(u>=1){s.phase='reveal';s.start=now;}
  }else if(s.phase==='reveal'){
    camouCtrlzSetBloom(0,now);
    // Erst nach dem Umlauf wendet sich der Blick dem Mond zu.
    const start=new THREE.Vector3(orbitRadius*Math.sin(2.75),0,orbitRadius*Math.cos(2.75));
    const end=new THREE.Vector3(5.5,2.3,-13.2);
    camera.position.copy(start).lerp(end,u);
    camera.lookAt(camouCtrlzTarget.copy(camouCtrlzOrigin).lerp(camouCtrlzMoonHome,u));
    camouCtrlzRecordPose(s, (2+u)/4);
    if(u>=1){s.phase='approach';s.start=now;}
  }else if(s.phase==='approach'){
    camouCtrlzSetBloom(0,now);
    const start=new THREE.Vector3(5.5,2.3,-13.2);
    const end=camouCtrlzMoonHome.clone().add(new THREE.Vector3(0,.18,4.1));
    camera.position.copy(start).lerp(end,u);
    camera.lookAt(camouCtrlzMoonHome);
    camouCtrlzRecordPose(s, (3+u)/4);
    if(u>=1){s.phase='arrived';s.start=now;
      history.pushState({camouCtrlz:true},'',CAMOU_CTRLZ_URL.pathname);
    }
  }else if(s.phase==='arrived'){
    // Die eigentliche Bluetenoeffnung beginnt erst NACH der Ankunft.
    const bloomElapsed=Math.max(0,now-s.start);
    const bloomProgress=camouCtrlzReduced ? 1 : camouCtrlzEase(bloomElapsed/camouCtrlzBloomDuration);
    camouCtrlzSetBloom(bloomProgress,now);
    // Keep the camera outside the main globe (radius 3.2, centre near 0).
    // At distance 9 the old camera was at z=-1.5, inside the globe.
    const safeDistance=Math.min(s.moonDistance,6.2);
    const targetFov=THREE.MathUtils.radToDeg(2*Math.atan(
      Math.tan(THREE.MathUtils.degToRad(s.fromFov/2))*s.moonDistance/safeDistance));
    camera.position.lerp(camouCtrlzTarget.copy(camouCtrlzMoonHome).add(
      new THREE.Vector3(0,.18,safeDistance)),.16);
    camera.fov+=(targetFov-camera.fov)*.16;
    camera.updateProjectionMatrix();
    camera.lookAt(camouCtrlzMoonHome);
    if(Math.abs(camouCtrlzInertiaX)+Math.abs(camouCtrlzInertiaY)>.00002){
      camouCtrlzRotate(camouCtrlzInertiaX,camouCtrlzInertiaY);
      camouCtrlzInertiaX*=.88;camouCtrlzInertiaY*=.88;
    }
  }else if(s.phase==='return'){
    const elapsed=Math.max(0,now-s.start);
    if(elapsed<s.returnBlendDuration){
      // Erst weich vom aktuellen Mond-Zoom zur letzten Anflug-Pose.
      const blend=camouCtrlzEase(elapsed/s.returnBlendDuration);
      const last=s.flightPath[s.flightPath.length-1];
      camera.position.copy(s.returnCamera).lerp(last.position,blend);
      camera.quaternion.copy(s.returnQuaternion).slerp(last.quaternion,blend);
      camera.fov=THREE.MathUtils.lerp(s.returnFov,s.fromFov,blend);
      camera.updateProjectionMatrix();
      camouCtrlzSetBloom((1-blend)*s.returnBloom,now);
    }else{
      // Exakt dieselbe Route wie beim Hinflug, aber zeitlich rueckwaerts.
      const reverseElapsed=elapsed-s.returnBlendDuration;
      const reverseProgress=1-clamp(reverseElapsed/s.returnDuration,0,1);
      camera.fov=s.fromFov;camera.updateProjectionMatrix();
      camouCtrlzApplyPose(s,reverseProgress);
      camouCtrlzSetBloom(0,now);
    }
    if(elapsed>=s.returnBlendDuration+s.returnDuration){
      moon.visible=false;
      camera.position.copy(s.fromCamera);camera.quaternion.copy(s.fromQuaternion);
      camera.fov=s.fromFov;camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      camera.attach(camouSun);
      camera.attach(camouPlanet);
      camouSun.position.copy(s.sunLocal.position);
      camouSun.quaternion.copy(s.sunLocal.quaternion);
      camouSun.scale.copy(s.sunLocal.scale);
      camouPlanet.position.copy(s.planetLocal.position);
      camouPlanet.quaternion.copy(s.planetLocal.quaternion);
      camouPlanet.scale.copy(s.planetLocal.scale);
      globeGroup.position.copy(s.fromGlobePosition);
      globeGroup.scale.copy(s.fromGlobeScale);
      rotationX=s.fromRotationX;rotationY=s.fromRotationY;currentZoom=s.fromZoom;
      // Erst nach der Rueckkehr alle urspruenglichen Objekte einblenden.
      // Keine losgeloesten Kompass-, Uhr- oder Projektplanet-Elemente.
      s.hiddenVisibility.forEach(({object,visible}) => { object.visible=visible; });
      camouCtrlzState=null;camouCtrlzOverlay.style.display='none';
      if(location.pathname===CAMOU_CTRLZ_URL.pathname){
        history.replaceState(null,'',camouCtrlzPreviousUrl);
      }
      camouPlaySelectedAmbientIfPossible();
    }
  }
  camera.updateMatrixWorld(true);sceneNeedsRender=true;
}
window.addEventListener('popstate',()=>{
  if(camouCtrlzState&&location.pathname!==CAMOU_CTRLZ_URL.pathname)camouCtrlzReturn();
});
sceneNeedsRender=true;
