// Strato politico: tinta delle celle secondo chi le governa e confini (li disegna tint.js), lampeggio dei cambi,
// città con il cartiglio nel colore di chi le governa. Con la lente «Terre contese» la tinta è la
// scala delle battaglie entro 30 km e i confini spariscono; con «Rilievo» né tinta né confini. Con
// le due lenti i cartigli sono neutri e il tempo che scorre non cambia la plancia.
// Una città c'è dall'anno della fondazione (t0 di cities.json; senza t0, dall'inizio dell'arco): prima
// non ha né abitato né cartiglio. Quando il tempo, scorrendo, supera t0, l'abitato sale dal suolo in
// RISE_MS; con un salto nel tempo, o con il movimento ridotto, compare senza animazione.
import * as THREE from "three";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { groundUnder } from "./placing.js";
import { DEFAULT_LENS, RAMP, bin, lensName } from "./lenses.js";

const NEAR_KM = 200, FAR_KM = 800;          // distanza della camera: sotto tinta leggera, sopra marcata
const TINT = [0.26, 0.58];                  // peso della tinta da vicino e da lontano
const TINT_FOCUS = 0.62, TINT_DIM = 0.08;   // potenza evidenziata e potenze attenuate
const TINT_STEP = 0.015;                    // si ridipinge quando il peso cambia almeno di tanto
const BORDER_LIGHT = 1.25;                  // il confine è il colore della potenza, più chiaro di tanto
const FLASH_MS = 1500, FLASH_PULSES = 3;
const NO_STATE = "#8a877b";                 // cartiglio di una città senza stato nella fonte
const NEUTRAL = "#f3ecd9";                  // cartiglio con le lenti «Terre contese» e «Rilievo»
const CONTESTED_TINT = 1;                   // la scala delle terre contese copre il colore del terreno
export const LABEL_Y = 1.9;         // km: quota del cartiglio sopra la base della casa centrale
export const LABEL_H = 20;          // pixel: altezza del cartiglio
const LABEL_GAP = 4;                // pixel: distanza minima tra due cartigli
const HOUSE_SCALE = 0.65;
// Le sei case dell'abitato, prima della scala: [x, z, lato, altezza del muro] dal punto della città; il tetto a
// piramide è alto 0,7 volte il lato.
const HOUSES = [[0, 0, 0.62, 1.5], [0.75, 0.2, 0.5, 0.6], [-0.7, 0.35, 0.5, 0.55],
  [0.15, -0.75, 0.55, 0.65], [-0.55, -0.6, 0.45, 0.5], [0.8, -0.6, 0.4, 0.45]];
export const RISE_MS = 1000;        // l'abitato di una città appena fondata sale in un secondo, come le meraviglie

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// Quota della gronda e lunghezza del muro di una casa di housesOf mentre l'abitato sale, progress tra 0 (tutta sotto il suolo)
// e 1 (al suo posto): il muro scende dalla gronda fin sotto il punto più basso del suo suolo.
export function houseAt({ wall, roof, y, low }, progress) {
  const long = wall + y - low + 0.05;
  return { eaves: y + wall - (long + roof) * (1 - progress) ** 3, long };             // facilità in uscita, come le meraviglie
}

// Case dell'abitato della città c, in km, posate sul suolo ground (placing.groundOf): [{x, z, w, wall, roof, y, low}], w = lato,
// wall e roof = altezze del muro e del tetto, y = quota della base, la più alta del suolo sotto la casa, low = la più bassa,
// fin dove scende il muro.
export function housesOf(ground, c) {
  return HOUSES.map(numbers => numbers.map(v => v * HOUSE_SCALE)).map(([dx, dz, w, wall]) => {
    const x = c.x + dx, z = c.z + dz, a = w / 2, [low, y] = groundUnder(ground, [[-a, -a], [a, -a], [a, a], [-a, a]], x, z);
    return { x, z, w, wall, roof: 0.7 * w, y, low };
  });
}

// view = createScene(...); terrain = createTerrain(...) (tinta delle celle e quota della superficie);
// states = states.json; cities = cities.json, ognuna con houses (housesOf); contested = contested.json.
export function createPolitics(view, board, states, cities, terrain, contested, hudBoxes = () => []) {
  const { n } = board, { tint } = terrain, last = Math.max(...states.states.map(st => st.id));
  const powerOf = new Int16Array(last + 1).fill(-1);
  for (const st of states.states) powerOf[st.id] = st.power;
  const color = states.powers.map(p => new THREE.Color(p.color));

  const state = new Int16Array(n);   // stato mostrato per cella, 0 = nessuno o tratto non caricato
  let focus = null, lens = DEFAULT_LENS;
  let weight = TINT[1], painted = weight;       // peso della tinta a questa distanza, e quello con cui è dipinta la plancia
  // Passo della scala delle terre contese per cella (0 = nessuna battaglia entro il raggio, o cella fuori dall'Italia).
  const steps = new Uint8Array(n);
  contested.count.forEach((c, i) => { steps[i] = bin(c, contested.max); });
  const ramp = RAMP.map(c => new THREE.Color(c));
  let flashing = [], flashMs = 0;    // celle che lampeggiano insieme e millisecondi dall'inizio

  // Peso e colore della tinta della cella i, secondo la lente.
  function colorOf(i, out) {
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
    return focus === null ? painted : focus === p ? TINT_FOCUS : TINT_DIM;
  }
  // Ridipinge tutte le celle.
  function repaint() {
    painted = weight;
    tint.paint(colorOf);
    paintFlash();
  }
  // Da qui lampeggiano le celle di list.
  function flash(list) {
    flashing = list;
    flashMs = 0;
    tint.setGlow(list);
  }
  // Ridipinge le celle che lampeggiano.
  function paintFlash() {
    if (!flashing.length) return;
    const f = flashMs / FLASH_MS, light = Math.sin(Math.PI * FLASH_PULSES * f) ** 2 * (1 - 0.5 * f);
    tint.paint(colorOf, () => light, flashing);
  }

  // Confini: con la lente «Potenze», di tutti gli stati o della sola potenza evidenziata.
  function drawLines() {
    tint.setLines(last, (s, out) => {
      const p = powerOf[s];
      if (lens !== "potenze" || p < 0 || (focus !== null && p !== focus)) return false;
      out.copy(color[p]).multiplyScalar(BORDER_LIGHT);
      return true;
    });
  }

  // Città: abitati istanziati e cartigli.
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Muri e tetti, un insieme per parte: il muro, alto 1 sotto la gronda, si allunga fino al suolo.
  const housePart = (geometry, color) => {
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.7, flatShading: true }),
      cities.reduce((n, c) => n + c.houses.length, 0));
    mesh.frustumCulled = false;
    return mesh;
  };
  const walls = housePart(new THREE.BoxGeometry(1, 1, 1).translate(0, -0.5, 0), new THREE.Color(0.95, 0.92, 0.84));
  const roofs = housePart(new THREE.ConeGeometry(0.78, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0), new THREE.Color(0.78, 0.34, 0.2));
  const houses = new THREE.Group().add(walls, roofs);
  const labels = new CSS2DRenderer();
  labels.domElement.id = "labels";
  labels.setSize(innerWidth, innerHeight);
  document.body.append(labels.domElement);
  const m4 = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  let homes = 0;
  const towns = cities.map(c => {
    const y = c.houses[0].y, first = homes;                    // first = posto della sua prima casa in walls e roofs
    homes += c.houses.length;
    const el = document.createElement("div");
    el.className = "city";
    el.textContent = c.name;
    const label = new CSS2DObject(el);
    label.position.set(c.x, y + LABEL_Y, c.z);
    view.scene.add(label);
    return { first, houses: c.houses, hex: c.hex, el, label, at: label.position, w: 0, y,
             t0: typeof c.t0 === "number" ? c.t0 : -Infinity, rise: null };
  });
  const born = [...towns].sort((a, b) => a.t0 - b.t0);   // in ordine di fondazione
  let shown = 0;                                          // città con t0 ≤ t: le prime shown di born
  view.scene.add(houses);

  // progress null = città non ancora fondata (niente abitato né cartiglio); tra 0 e 1 = l'abitato sale;
  // 1 = al suo posto. Le case nel campo di una battaglia in scena rientrano nel suolo (clear).
  let field = null;
  const inField = ({ x, z, w }) => field !== null && Math.hypot(x - field.x, z - field.z) < field.r + w;
  function place(town, progress) {
    town.progress = progress;
    town.houses.forEach((house, k) => {
      const up = progress === null ? 0 : inField(house) ? progress * (1 - field.k) : progress, hidden = progress === null || (up <= 0 && inField(house));
      const slot = town.first + k, { x, z, w, roof } = house, { eaves, long } = houseAt(house, up);
      walls.setMatrixAt(slot, hidden ? zero : m4.makeScale(w, long, w).setPosition(x, eaves, z));
      roofs.setMatrixAt(slot, hidden ? zero : m4.makeScale(w, roof, w).setPosition(x, eaves, z));
    });
    town.label.visible = progress !== null;
    if (progress === null) town.el.style.display = "none";
    walls.instanceMatrix.needsUpdate = roofs.instanceMatrix.needsUpdate = true;
  }

  // Campo di una battaglia in scena, area = {x, z, r} in km: k = quanto è libero, da 0 (le case ci sono tutte) a 1 (nessuna).
  function clear(area, k) {
    if (k === (field?.k ?? 0) && (!field || (field.x === area.x && field.z === area.z))) return;
    field = { ...area, k };
    for (const town of towns) if (town.houses.some(inField)) place(town, town.progress);
    if (!k) field = null;
  }

  // Quante città hanno t0 ≤ t.
  function upTo(t) {
    let lo = 0, hi = born.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (born[mid].t0 <= t) lo = mid + 1; else hi = mid; }
    return lo;
  }
  // Si vedono le città fondate entro t; restituisce quante sono. flowing: il tempo sta scorrendo, e
  // l'abitato di quelle appena fondate sale dal suolo; altrimenti (un salto) ognuna è al suo posto o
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

  // Porta il cartiglio della città k (indice in cities) a dy km sopra la base della sua casa centrale (LABEL_Y per rimetterlo).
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
  // successiva), oppure null se il tratto non è caricato: niente tinta. flashTiles = celle che
  // hanno appena cambiato stato. Si ridipingono solo le celle cambiate e quelle che lampeggiavano. Con le lenti
  // diverse da «Potenze» lo stato si tiene in pari (tint.ownerAt), ma tinta e confini non cambiano e niente lampeggia.
  function apply(owners, flashTiles = []) {
    if (owners) state.set(owners.state); else state.fill(0);
    const changed = tint.setOwners(state);
    if (lens !== "potenze") return;
    const before = flashing;
    flash(owners ? flashTiles : []);
    tint.paint(colorOf, null, before);
    tint.paint(colorOf, null, changed);
    paintCities();
  }

  function redraw() {
    tint.setOwners(state);
    drawLines();
    repaint();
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
    flash([]);
    redraw();
  }

  // Tinta più marcata man mano che la camera si allontana.
  function setCameraDistance(d) {
    const f = smooth(NEAR_KM, FAR_KM, d);
    weight = THREE.MathUtils.lerp(TINT[0], TINT[1], f);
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
    if (flashing.length) {
      flashMs += dtMs;
      if (flashMs < FLASH_MS) paintFlash();
      else {
        tint.paint(colorOf, null, flashing);
        flash([]);
      }
    }
    labels.render(view.scene, view.camera);
    declutter();
  }

  // flashing = celle che lampeggiano, borders = lati di confine disegnati in Italia, tinted = tessere con la tinta,
  // cities = città mostrate (anche quelle il cui abitato sta salendo), cityRise = avanzamento di quelle che salgono.
  const stats = () => ({ flashing: flashing.length, ...tint.stats(), cities: shown,
                         cityRise: born.filter(t => t.rise !== null).map(t => t.rise) });

  redraw();
  born.forEach(town => place(town, null));
  return { apply, highlight, setLens, setCameraDistance, showCities, update, stats, houses, liftLabel, clear };
}
