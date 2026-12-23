// Strato politico: tinta delle tessere secondo chi le governa, confini, lampeggio dei cambi,
// città con il cartiglio nel colore di chi le governa. Con la lente «Terre contese» la tinta è la
// scala delle battaglie entro 30 km e i confini spariscono; con «Rilievo» né tinta né confini. Con
// le due lenti i cartigli sono neutri e il tempo che scorre non cambia la plancia.
// Una città c'è dall'anno della fondazione (t0 di cities.json; senza t0, dall'inizio dell'arco): prima
// non ha né abitato né cartiglio. Quando il tempo, scorrendo, supera t0, l'abitato sale dalla tessera in
// RISE_MS; con un salto nel tempo, o con il movimento ridotto, compare senza animazione.
import * as THREE from "three";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { DEFAULT_LENS, RAMP, bin, lensName } from "./lenses.js";

const NEAR_KM = 200, FAR_KM = 800;          // distanza della camera: sotto tinta leggera, sopra marcata
const TINT = [0.26, 0.58];                  // peso della tinta da vicino e da lontano
const TINT_FOCUS = 0.62, TINT_DIM = 0.08;   // potenza evidenziata e potenze attenuate
const TINT_STEP = 0.015;                    // si ridipinge quando il peso cambia almeno di tanto
const BORDER = [0.27, 0.48];                // spessore del confine, in frazioni del raggio esterno
const BORDER_R = 0.96;                      // raggio esterno del confine, in frazioni del raggio
const BORDER_Y = 0.09;                      // altezza del confine sopra il piano della tessera
const BORDER_FADE = 0.6;                    // niente confine sulle tessere già sfumate nel bordo
const FLASH_MS = 1500, FLASH_PULSES = 3;
const NO_STATE = "#8a877b";                 // cartiglio di una città senza stato nella fonte
const NEUTRAL = "#f3ecd9";                  // cartiglio con le lenti «Terre contese» e «Rilievo»
const CONTESTED_TINT = 1;                   // la scala delle terre contese copre il colore del terreno
export const LABEL_Y = 2.6;         // km: quota del cartiglio sopra il punto della città
export const LABEL_H = 20;          // pixel: altezza del cartiglio
const LABEL_GAP = 4;                // pixel: distanza minima tra due cartigli
export const HOUSE_SCALE = 1.3;
// Le sei case dell'abitato, prima della scala: [x, z, lato, altezza del muro] dal punto della città; il tetto a
// piramide è alto 0,7 volte il lato.
export const HOUSES = [[0, 0, 0.62, 1.5], [0.75, 0.2, 0.5, 0.6], [-0.7, 0.35, 0.5, 0.55],
  [0.15, -0.75, 0.55, 0.65], [-0.55, -0.6, 0.45, 0.5], [0.8, -0.6, 0.4, 0.45]];
export const RISE_MS = 1000;        // l'abitato di una città appena fondata sale in un secondo, come le meraviglie

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// Vertici dell'esagono con la punta a nord e a sud (z cresce verso sud): 0 sud, 1 sud-est,
// 2 nord-est, 3 nord, 4 nord-ovest, 5 sud-ovest. Il lato verso il vicino m (E, NE, NO, O, SO, SE
// come in hexgrid.neighbors) va dal vertice m+1 al vertice m+2.
const CORNER = [...Array(6)].map((_, k) => [Math.sin(k * Math.PI / 3), Math.cos(k * Math.PI / 3)]);

// Abitato: sei case con il tetto, in un'unica geometria con i colori nei vertici.
function houseGeometry() {
  const paint = (g, [r, gr, b]) => {
    const c = new Float32Array(g.attributes.position.count * 3);
    for (let k = 0; k < c.length; k += 3) { c[k] = r; c[k + 1] = gr; c[k + 2] = b; }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    return g;
  };
  const wall = [0.95, 0.92, 0.84], roof = [0.78, 0.34, 0.2], parts = [];
  for (const [x, z, w, h] of HOUSES) {
    parts.push(paint(new THREE.BoxGeometry(w, h, w).translate(x, h / 2, z).toNonIndexed(), wall));
    parts.push(paint(new THREE.ConeGeometry(w * 0.78, w * 0.7, 4).rotateY(Math.PI / 4)
      .translate(x, h + w * 0.35, z).toNonIndexed(), roof));
  }
  return mergeGeometries(parts);
}

// Confini: per ogni lato tra stati diversi una striscia lungo il bordo interno della tessera.
// I vertici interni hanno in inset il vettore verso il centro: lo spessore lo decide la
// variabile width dello shader, senza ricostruire la geometria quando la camera si allontana.
function borderMaterial(width) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = shader => {
    shader.uniforms.width = width;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 inset;\nuniform float width;")
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position);\ntransformed.xz += inset * width;");
  };
  return m;
}

// view = createScene(...); terrain = createTerrain(...) (tinta sulle tessere e piano delle tessere);
// states = states.json; cities = cities.json; contested = contested.json.
export function createPolitics(view, grid, board, states, cities, terrain, contested, hudBoxes = () => []) {
  const { n } = board;
  const R = board.s * 0.975 * BORDER_R;
  const powerOf = new Int16Array(Math.max(...states.states.map(st => st.id)) + 1).fill(-1);
  for (const st of states.states) powerOf[st.id] = st.power;
  const color = states.powers.map(p => new THREE.Color(p.color));

  const state = new Int16Array(n);   // stato mostrato per tessera, 0 = nessuno o tratto non caricato
  let focus = null, weight = TINT[1], painted = -1, lens = DEFAULT_LENS;
  // Passo della scala delle terre contese per tessera (0 = nessuna battaglia entro il raggio).
  const steps = Uint8Array.from(contested.count, c => bin(c, contested.max));
  const ramp = RAMP.map(c => new THREE.Color(c));
  let tinted = 0, segments = 0;      // tessere con la tinta e lati di confine disegnati, per le prove
  const flashes = new Map();         // tessera → millisecondi dall'inizio del lampeggio

  const neighbors = new Int32Array(n * 6);
  for (let i = 0; i < n; i++) neighbors.set(grid.neighbors(i), i * 6);

  // Peso e colore della tinta della tessera i, secondo la lente.
  function tint(i, out) {
    if (lens === "rilievo") return 0;
    if (lens === "contese") {
      const k = steps[i];
      if (k === 0) return 0;
      out.copy(ramp[k - 1]);
      return CONTESTED_TINT;
    }
    const s = state[i];
    if (s === 0) return 0;
    const p = powerOf[s];
    out.copy(color[p]);
    return focus === null ? weight : focus === p ? TINT_FOCUS : TINT_DIM;
  }
  function glow(i) {
    const ms = flashes.get(i);
    if (ms === undefined) return 0;
    const f = ms / FLASH_MS;
    return Math.sin(Math.PI * FLASH_PULSES * f) ** 2 * (1 - 0.5 * f);
  }
  function repaint(list = null) {
    if (list) return terrain.paint(tint, flashes.size ? glow : null, list);
    let count = 0;
    terrain.paint((i, out) => {
      const w = tint(i, out);
      if (w > 0) count++;
      return w;
    }, flashes.size ? glow : null);
    tinted = count;
    painted = weight;
  }

  // Confini.
  const width = { value: BORDER[1] };
  const borders = new THREE.Mesh(new THREE.BufferGeometry(), borderMaterial(width));
  borders.frustumCulled = false;
  view.scene.add(borders);
  function buildBorders() {
    const pos = [], inset = [], col = [];
    const last = lens === "potenze" ? n : 0;   // con le altre lenti nessun confine: la geometria resta vuota
    for (let i = 0; i < last; i++) {
      const s = state[i];
      if (s === 0 || terrain.fade(i) > BORDER_FADE) continue;
      const p = powerOf[s];
      if (focus !== null && p !== focus) continue;
      const c = color[p], x = board.x[i], z = board.z[i], y = terrain.top(i) + BORDER_Y;
      for (let m = 0; m < 6; m++) {
        const j = neighbors[i * 6 + m];
        if (j >= 0 && state[j] === s) continue;
        const [ax, az] = CORNER[(m + 1) % 6], [bx, bz] = CORNER[(m + 2) % 6];
        const A = [x + ax * R, y, z + az * R], B = [x + bx * R, y, z + bz * R];
        pos.push(...A, ...B, ...B, ...A, ...B, ...A);
        inset.push(0, 0, 0, 0, -bx * R, -bz * R, 0, 0, -bx * R, -bz * R, -ax * R, -az * R);
        for (let v = 0; v < 6; v++) col.push(c.r * 1.25, c.g * 1.25, c.b * 1.25);
      }
    }
    borders.geometry.dispose();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("inset", new THREE.Float32BufferAttribute(inset, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    borders.geometry = g;
    segments = pos.length / 18;
  }

  // Città: abitati istanziati e cartigli.
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const houseGeo = houseGeometry();
  houseGeo.computeBoundingBox();
  const houseH = houseGeo.boundingBox.max.y * HOUSE_SCALE;
  const houses = new THREE.InstancedMesh(houseGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true }), cities.length);
  houses.castShadow = houses.receiveShadow = true;
  houses.frustumCulled = false;
  const labels = new CSS2DRenderer();
  labels.domElement.id = "labels";
  labels.setSize(innerWidth, innerHeight);
  document.body.append(labels.domElement);
  const m4 = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const towns = cities.map((c, k) => {
    const y = c.hex >= 0 ? terrain.top(c.hex) : 0;
    const el = document.createElement("div");
    el.className = "city";
    el.textContent = c.name;
    const label = new CSS2DObject(el);
    label.position.set(c.x, y + LABEL_Y, c.z);
    view.scene.add(label);
    return { k, hex: c.hex, el, label, at: label.position, w: 0, x: c.x, y, z: c.z,
             t0: typeof c.t0 === "number" ? c.t0 : -Infinity, rise: null };
  });
  const born = [...towns].sort((a, b) => a.t0 - b.t0);   // in ordine di fondazione
  let shown = 0;                                          // città con t0 ≤ t: le prime shown di born
  view.scene.add(houses);

  // progress null = città non ancora fondata (niente abitato né cartiglio); tra 0 e 1 = l'abitato sale;
  // 1 = al suo posto.
  function place(town, progress) {
    if (progress === null) houses.setMatrixAt(town.k, zero);
    else {
      const below = houseH * (1 - progress) ** 3;   // facilità in uscita, come le meraviglie
      houses.setMatrixAt(town.k, m4.makeScale(HOUSE_SCALE, HOUSE_SCALE, HOUSE_SCALE).setPosition(town.x, town.y - below, town.z));
    }
    town.label.visible = progress !== null;
    if (progress === null) town.el.style.display = "none";
    houses.instanceMatrix.needsUpdate = true;
  }

  // Quante città hanno t0 ≤ t.
  function upTo(t) {
    let lo = 0, hi = born.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (born[mid].t0 <= t) lo = mid + 1; else hi = mid; }
    return lo;
  }
  // Si vedono le città fondate entro t; restituisce quante sono. flowing: il tempo sta scorrendo, e
  // l'abitato di quelle appena fondate sale dalla tessera; altrimenti (un salto) ognuna è al suo posto o
  // assente, senza animazione.
  function showCities(t, flowing) {
    const k = upTo(t);
    if (flowing && !still && k > shown) {
      for (let i = shown; i < k; i++) { born[i].rise = 0; place(born[i], 0); }
    } else if (!flowing || k < shown || (still && k !== shown)) {
      born.forEach((town, i) => { town.rise = null; place(town, i < k ? 1 : null); });
    }
    shown = k;
    return k;
  }
  addEventListener("resize", () => labels.setSize(innerWidth, innerHeight));

  // Porta il cartiglio della città k (indice in cities) a dy km sopra il suo punto (LABEL_Y per rimetterlo).
  function liftLabel(k, dy) {
    towns[k].label.position.y = towns[k].y + dy;
  }

  function paintCities() {
    for (const t of towns) {
      if (lens !== "potenze") {
        t.el.style.setProperty("--c", NEUTRAL);
        t.el.classList.remove("dim");
        continue;
      }
      const s = t.hex >= 0 ? state[t.hex] : 0, p = s ? powerOf[s] : -1;
      t.el.style.setProperty("--c", p >= 0 ? states.powers[p].color : NO_STATE);
      t.el.classList.toggle("dim", focus !== null && p !== focus);
    }
  }

  // Cartigli che si sovrappongono: resta quello che viene prima in cities.json (prima i capoluoghi
  // di regione), gli altri si nascondono finché la camera non li separa. Si nascondono anche i
  // cartigli che cadrebbero sotto una casella dei comandi o sulle figure della battaglia scelta (hudBoxes, in
  // pixel della finestra).
  const sp = new THREE.Vector3(), boxes = [];
  function declutter() {
    boxes.length = 0;
    boxes.push(...hudBoxes());
    for (const t of towns) {
      if (!t.label.visible) continue;
      sp.copy(t.at).project(view.camera);
      if (sp.z > 1) continue;
      if (!t.w) t.w = t.el.offsetWidth;
      const x = (sp.x + 1) / 2 * innerWidth, y = (1 - sp.y) / 2 * innerHeight;
      const box = [x - t.w / 2 - LABEL_GAP, x + t.w / 2 + LABEL_GAP, y - LABEL_H / 2, y + LABEL_H / 2];
      const hit = boxes.some(b => box[0] < b[1] && b[0] < box[1] && box[2] < b[3] && b[2] < box[3]);
      t.el.classList.toggle("crowded", hit);
      if (!hit) boxes.push(box);
    }
  }

  // owners = {state, origin} di Timeline.ownersAt (si copia: quegli array cambiano alla chiamata
  // successiva), oppure null se il tratto non è caricato: niente tinta. flashTiles = tessere che
  // hanno appena cambiato stato. Con le lenti diverse da «Potenze» lo stato si tiene per quando si
  // torna a quella lente, ma la plancia non cambia e non lampeggia.
  function apply(owners, flashTiles = []) {
    if (owners) state.set(owners.state); else state.fill(0);
    flashes.clear();
    if (lens !== "potenze") return;
    if (owners) for (const i of flashTiles) flashes.set(i, 0);
    redraw();
  }

  function redraw() {
    repaint();
    buildBorders();
    paintCities();
  }

  // Potenza evidenziata (le altre si attenuano), null per nessuna; si vede con la lente «Potenze».
  function highlight(power) {
    focus = power;
    if (lens === "potenze") redraw();
  }

  // Lente: "potenze", "contese" o "rilievo" (lenses.LENSES); un nome non valido vale «Potenze».
  function setLens(name) {
    lens = lensName(name);
    flashes.clear();
    redraw();
  }

  // Tinta e confini più marcati man mano che la camera si allontana.
  function setCameraDistance(d) {
    const f = smooth(NEAR_KM, FAR_KM, d);
    weight = THREE.MathUtils.lerp(TINT[0], TINT[1], f);
    width.value = THREE.MathUtils.lerp(BORDER[0], BORDER[1], f);
    if (lens !== "potenze") return;   // le altre lenti non cambiano con la distanza
    if (Math.abs(weight - painted) >= TINT_STEP || (weight !== painted && (f === 0 || f === 1))) repaint();
  }

  // Avanza il lampeggio e gli abitati che salgono di dtMs e rimette i cartigli sopra le città, senza
  // sovrapposizioni.
  function update(dtMs) {
    for (const town of born) {
      if (town.rise === null) continue;
      town.rise = Math.min(1, town.rise + dtMs / RISE_MS);
      place(town, town.rise);
      if (town.rise >= 1) town.rise = null;
    }
    if (flashes.size) {
      const list = [...flashes.keys()];
      for (const i of list) {
        const ms = flashes.get(i) + dtMs;
        if (ms >= FLASH_MS) flashes.delete(i); else flashes.set(i, ms);
      }
      repaint(list);
    }
    labels.render(view.scene, view.camera);
    declutter();
  }

  // flashing = tessere che lampeggiano, borders = lati di confine disegnati, tinted = tessere con la tinta,
  // cities = città mostrate (anche quelle il cui abitato sta salendo), cityRise = avanzamento di quelle che salgono.
  const stats = () => ({ flashing: flashes.size, borders: segments, tinted, cities: shown,
                         cityRise: born.filter(t => t.rise !== null).map(t => t.rise) });

  apply(null);
  born.forEach(town => place(town, null));
  return { apply, highlight, setLens, setCameraDistance, showCities, update, stats, houses, liftLabel };
}
