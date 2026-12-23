// Battaglie sulla plancia: la scena (due gruppi di soldatini che si scontrano, ognuno nel colore
// della potenza del suo schieramento o in un colore neutro, lampo, anello),
// il solo lampo con l'anello alle velocità alte, i segnalini che restano, il segno sul punto
// della battaglia la cui scheda è aperta, la linea che unisce le battaglie già combattute di una campagna.
// Tutto istanziato: una chiamata di disegno per insieme, qualunque sia il numero di battaglie.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const NEUTRAL = ["#ddd3b8", "#47505b"];   // due colori neutri fissi, uno per gruppo (cards.sideColors)
const TEAM = NEUTRAL.map(c => new THREE.Color(c));
const SCENE_MS = 3600;          // durata della scena completa
const CLASH_MS = 1400;          // i gruppi si toccano: lampo e anello
const FLASH_MS = 450, RING_MS = 1400;
const OUT_MS = 600;             // i soldatini spariscono negli ultimi OUT_MS
const PER_SIDE = 6;             // soldatini per gruppo, in due file da tre
const FROM_KM = 2.3, TO_KM = 0.42, ROW_KM = 0.5, FILE_KM = 0.5;
const SOLDIER = 1.15;           // scala dei soldatini
const MAX_SCENES = 6, MAX_FLASHES = 32;
export const PIN_H = 2.7;       // altezza del segnalino
const PICK = [0.5, 0.012];      // tolleranza del clic sul segnalino: minimo in km, frazione della distanza
// Segno sul punto della battaglia scelta: alone luminoso steso sulla tessera, contorno dorato della
// tessera, anello fisso e anello che si allarga e svanisce, fascio di luce verticale, segnalino più
// grande e acceso. Alone, anelli e contorno si disegnano sopra alture e alberi, che non li coprono;
// i soldatini in scena si disegnano sopra di loro. Alone e anelli hanno la misura della tessera, così due battaglie su tessere vicine
// restano distinte; da lontano non scendono sotto pochi pixel e il punto si trova col fascio, che
// cresce con la distanza della camera.
const S_HEX = 5 / Math.sqrt(3);  // raggio della tessera (dal centro a un vertice), in km
const HALO_KM = 1.3 * S_HEX;    // raggio dell'alone: riempie la tessera e sfuma appena oltre il bordo
const HALO_MIN_PX = 6;          // … ma sullo schermo mai sotto questo raggio (vista d'insieme)
const HALO_BREATH = 0.25;       // l'alone respira: luce ±25%, misura fissa
const RING_KM = 1.2 * S_HEX;    // raggio dell'anello fisso: appena fuori dai vertici della tessera
const RING_MIN_PX = 9;          // … ma sullo schermo mai sotto questo raggio
const PULSE_MS = 1600;          // un'onda dell'anello che si allarga, un respiro dell'alone
const WAVE_FROM = 0.85;         // l'onda parte da questo multiplo del raggio fisso (il bordo della tessera)…
const PULSE_TO = 1.15;          // … e arriva a questo, lontano dal centro delle tessere vicine
const STILL_PULSE = 1;          // con prefers-reduced-motion l'onda resta ferma a questo multiplo
const BEAM_H = 0.2, BEAM_R = 0.003;   // fascio: altezza e raggio in frazione della distanza
const PIN_MARK = 1.9;           // scala del segnalino acceso
// I soldatini si disegnano dopo alone, anelli e contorno del segno: sulla tessera segnata restano
// coi colori dei loro gruppi, e il segno resta visibile attorno a loro.
const SOLDIERS_ORDER = 14;
// Contorno, anelli e alone restano sotto la soglia del bagliore della post-produzione, che altrimenti
// schiarirebbe anche le tessere vicine; il fascio, sottile e alto, la supera e si vede da lontano.
const GOLD = new THREE.Color(1.6, 1.05, 0.2), SHADE = new THREE.Color("#1d1606");
const HALO = new THREE.Color(1.5, 0.95, 0.2);
const BEAM = new THREE.Color(2.3, 1.5, 0.3);

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = s => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return (h >>> 0) / 4294967296; };

// Una parte del modello: geometria spostata (e ruotata attorno a z o a x), coi colori nei vertici.
function part(geo, color, [x, y, z], { rz = 0, rx = 0 } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (rx) g.rotateX(rx);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  const c = new THREE.Color(color), a = new Float32Array(g.attributes.position.count * 3);
  for (let k = 0; k < a.length; k += 3) { a[k] = c.r; a[k + 1] = c.g; a[k + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
}

const SKIN = "#d6a27a", STEEL = "#aeb3b8", WOOD = "#7a5532", DARK = "#2e2a27", WHITE = "#ece6d6", LEATHER = "#6a4a2c";
const BRONZE = "#b0813e", CREST = "#8e2a1f";
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r1, r2, h, s = 7) => new THREE.CylinderGeometry(r1, r2, h, s);
const head = () => part(new THREE.SphereGeometry(0.095, 8, 6), SKIN, [0, 0.86, 0]);
const legs = color => [part(box(0.09, 0.34, 0.1), color, [-0.06, 0.17, 0]), part(box(0.09, 0.34, 0.1), color, [0.06, 0.17, 0])];
const torso = () => part(cyl(0.12, 0.17, 0.44), "#ffffff", [0, 0.56, 0]);

// Fogge dei soldatini, modelli originali fatti di forme semplici e rivolti verso +z.
// cloth: le parti nel colore del gruppo; gear: le altre, coi loro colori.
const FIGURES = {
  // antica: elmo tondo di bronzo con la cresta, grande scudo rotondo con bordo e umbone di bronzo, lancia,
  // gambe scoperte con gli schinieri
  0: () => ({
    cloth: [torso(), part(cyl(0.25, 0.25, 0.04, 14), "#ffffff", [-0.17, 0.56, 0.12], { rz: Math.PI / 2 })],
    gear: [head(), part(box(0.07, 0.34, 0.08), SKIN, [-0.06, 0.17, 0]), part(box(0.07, 0.34, 0.08), SKIN, [0.06, 0.17, 0]),
      part(box(0.085, 0.17, 0.095), BRONZE, [-0.06, 0.12, 0.005]), part(box(0.085, 0.17, 0.095), BRONZE, [0.06, 0.12, 0.005]),
      part(new THREE.SphereGeometry(0.115, 9, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), BRONZE, [0, 0.87, 0]),
      part(box(0.035, 0.1, 0.24), CREST, [0, 1.0, -0.01]),
      part(cyl(0.275, 0.275, 0.03, 14), BRONZE, [-0.155, 0.56, 0.12], { rz: Math.PI / 2 }),
      part(new THREE.SphereGeometry(0.05, 6, 4), BRONZE, [-0.2, 0.56, 0.12]),
      part(cyl(0.017, 0.017, 1.55, 5), WOOD, [0.2, 0.72, 0.05]), part(new THREE.ConeGeometry(0.035, 0.16, 5), BRONZE, [0.2, 1.57, 0.05])],
  }),
  // medievale: elmo conico, scudo a mandorla, lancia
  1: () => ({
    cloth: [torso(), part(box(0.04, 0.34, 0.24), "#ffffff", [-0.19, 0.55, 0.06])],
    gear: [head(), ...legs("#4a3a2a"), part(new THREE.ConeGeometry(0.11, 0.2, 7), STEEL, [0, 0.98, 0]),
      part(cyl(0.018, 0.018, 1.3, 5), WOOD, [0.2, 0.62, 0.05]), part(new THREE.ConeGeometry(0.04, 0.13, 5), STEEL, [0.2, 1.33, 0.05])],
  }),
  // moderna: cappello a tesa larga, corsaletto, picca lunga
  2: () => ({
    cloth: [torso()],
    gear: [head(), ...legs("#3b3631"), part(cyl(0.13, 0.155, 0.2), STEEL, [0, 0.66, 0]),
      part(cyl(0.19, 0.19, 0.025, 10), DARK, [0, 0.95, 0]), part(cyl(0.08, 0.1, 0.12, 8), DARK, [0, 1.02, 0]),
      part(cyl(0.016, 0.016, 1.9, 5), WOOD, [0.2, 0.86, 0]), part(new THREE.ConeGeometry(0.035, 0.12, 5), STEEL, [0.2, 1.87, 0])],
  }),
  // ottocentesca: colbacco alto col pennacchio, bandoliere bianche incrociate, fucile con baionetta
  3: () => ({
    cloth: [torso()],
    gear: [head(), ...legs(WHITE), part(cyl(0.075, 0.085, 0.2, 8), DARK, [0, 1.0, 0]),
      part(new THREE.SphereGeometry(0.035, 6, 4), WHITE, [0, 1.13, 0.05]),
      part(box(0.03, 0.5, 0.02), WHITE, [0, 0.57, 0.15], { rz: 0.6 }), part(box(0.03, 0.5, 0.02), WHITE, [0, 0.57, 0.15], { rz: -0.6 }),
      part(box(0.03, 1.0, 0.03), WOOD, [0.19, 0.62, 0.02]), part(new THREE.ConeGeometry(0.015, 0.2, 4), STEEL, [0.19, 1.22, 0.02])],
  }),
  // novecentesca: elmetto tondo con la tesa, zaino, fucile puntato in avanti
  4: () => ({
    cloth: [torso()],
    gear: [head(), ...legs("#4b4c3e"),
      part(new THREE.SphereGeometry(0.125, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), "#585d4b", [0, 0.9, 0]),
      part(cyl(0.16, 0.16, 0.02, 10), "#585d4b", [0, 0.9, 0]), part(box(0.18, 0.22, 0.09), LEATHER, [0, 0.62, -0.16]),
      part(box(0.03, 0.85, 0.03), WOOD, [0.14, 0.66, 0.2], { rx: 1.0 })],
  }),
};
const STYLES = Object.keys(FIGURES).map(Number);
// Foggia disegnata per uno style: quelle che mancano prendono la più vicina.
const figureOf = style => Math.min(STYLES.at(-1), Math.max(STYLES[0], style));

// Segnalino: asta sottile con la losanga dorata in cima, su una base esagonale.
function pinGeometry() {
  return mergeGeometries([
    part(cyl(0.32, 0.36, 0.08, 6), "#3a3226", [0, 0.04, 0]),
    part(cyl(0.05, 0.06, PIN_H - 0.5, 6), "#d9a641", [0, (PIN_H - 0.5) / 2, 0]),
    part(new THREE.OctahedronGeometry(0.34).scale(1, 1.45, 1), "#ffd25e", [0, PIN_H - 0.3, 0]),
  ]);
}

function instanced(geo, mat, count, shadow) {
  const m = new THREE.InstancedMesh(geo, mat, count);
  m.count = 0;
  m.visible = false;
  m.frustumCulled = false;
  m.castShadow = shadow;
  return m;
}

// scene = scena di three; grid = makeGrid(board) (centro delle tessere); top(i) = altezza del
// piano della tessera i; seaY = altezza del mare, dove stanno le battaglie navali; teams(b) =
// colori "#rrggbb" dei due gruppi della battaglia b (colori delle potenze o colori neutri, NEUTRAL).
export function createBattleFx(scene, grid, top, seaY, teams = () => NEUTRAL) {
  const cap = MAX_SCENES * PER_SIDE * 2;
  const figures = new Map();
  for (const s of STYLES) {
    const f = FIGURES[s]();
    // materiali opachi ma nell'elenco dei trasparenti, per disegnarsi dopo il segno (SOLDIERS_ORDER)
    const cloth = instanced(mergeGeometries(f.cloth),
      new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true, transparent: true }), cap, true);
    const gear = instanced(mergeGeometries(f.gear),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true, transparent: true }), cap, true);
    cloth.renderOrder = gear.renderOrder = SOLDIERS_ORDER;
    for (let k = 0; k < cap; k++) cloth.setColorAt(k, TEAM[0]);
    scene.add(cloth, gear);
    figures.set(s, { cloth, gear });
  }
  const glow = () => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const flashMesh = instanced(new THREE.SphereGeometry(1, 14, 10), glow(), MAX_SCENES + MAX_FLASHES, false);
  const ringMesh = instanced(new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), glow(), MAX_SCENES + MAX_FLASHES, false);
  for (const m of [flashMesh, ringMesh]) { m.setColorAt(0, TEAM[0]); scene.add(m); }
  const pinGeo = pinGeometry();
  const pinMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.1, flatShading: true, emissive: "#3d2c06" });
  let pins = instanced(pinGeo, pinMat, 1, true);
  scene.add(pins);
  const markParts = createMark(pinGeo);
  scene.add(markParts.group);
  const trailParts = createTrail(scene);

  // Colori dei gruppi: uno per colore, fatto la prima volta che serve, sugli stessi materiali per
  // tutte le battaglie.
  const palette = new Map(NEUTRAL.map((hex, g) => [hex, TEAM[g]]));
  function teamColors(b) {
    return teams(b).map(hex => {
      if (!palette.has(hex)) palette.set(hex, new THREE.Color(hex));
      return palette.get(hex);
    });
  }

  const scenes = [];     // {b, x, y, z, a, style, soldiers, colors, slots, ms}
  let drawn = [];        // soldatini disegnati per foggia, all'ultimo aggiornamento
  const flashes = [];    // {x, y, z, ms}
  const markers = [];    // {q, t, x, y, z} in ordine di data
  let shown = 0;         // segnalini visibili: i primi shown di markers

  // Punto della battaglia: il centro della tessera, oppure il punto in mare.
  function where(b) {
    if (b.hex >= 0) {
      const [x, z] = grid.center(b.hex);
      return { x, y: top(b.hex), z };
    }
    return { x: b.x, y: seaY, z: b.z };
  }

  // Scena completa della battaglia b; per una battaglia navale solo lampo e anello.
  function play(b) {
    if (scenes.length >= MAX_SCENES) scenes.shift();
    scenes.push({ b, ...where(b), a: hash(b.q) * Math.PI * 2, style: figureOf(b.style), soldiers: b.hex >= 0,
      colors: teamColors(b), slots: [-1, -1], ms: 0 });
  }

  // Solo lampo e anello (velocità alte).
  function flash(b) {
    if (flashes.length >= MAX_FLASHES) flashes.shift();
    flashes.push({ ...where(b), ms: 0 });
  }

  // I segnalini si aggiungono in ordine di data.
  const m4 = new THREE.Matrix4();
  function writePin(k) {
    const m = markers[k];
    pins.setMatrixAt(k, m4.makeRotationY(hash(m.q) * Math.PI).setPosition(m.x, m.y, m.z));
  }
  function addMarker(b) {
    if (markers.length && b.t < markers.at(-1).t) throw new Error(`segnalino fuori ordine: ${b.q}`);
    markers.push({ q: b.q, t: b.t, ...where(b) });
    if (markers.length > pins.instanceMatrix.count) {
      scene.remove(pins);
      pins.dispose();
      pins = instanced(pinGeo, pinMat, Math.max(16, markers.length * 2), true);
      scene.add(pins);
      for (let k = 0; k < markers.length - 1; k++) writePin(k);
    }
    writePin(markers.length - 1);
    pins.instanceMatrix.needsUpdate = true;
    pins.count = shown;
    pins.visible = shown > 0;
  }

  // Si vedono i segnalini delle battaglie con data ≤ t.
  function setMarkersUpTo(t) {
    let lo = 0, hi = markers.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (markers[mid].t <= t) lo = mid + 1; else hi = mid; }
    shown = lo;
    pins.count = shown;
    pins.visible = shown > 0;
  }

  // Battaglia del segnalino più vicino al raggio (entro la tolleranza), null se nessuno.
  const tip = new THREE.Vector3(), base = new THREE.Vector3();
  function pickMarker(ray) {
    let best = null, bestD = Infinity;
    for (let k = 0; k < shown; k++) {
      const m = markers[k];
      base.set(m.x, m.y, m.z);
      tip.set(m.x, m.y + PIN_H, m.z);
      const d2 = ray.distanceSqToSegment(base, tip);
      const tol = Math.max(PICK[0], PICK[1] * ray.origin.distanceTo(base));
      if (d2 <= tol * tol && d2 < bestD) { best = m.q; bestD = d2; }
    }
    return best;
  }

  // Avanza le scene di dtMs e scrive le istanze.
  const o = new THREE.Object3D(), c = new THREE.Color();
  const used = new Map();
  let glows = 0;
  function glowAt(x, y, z, ms) {
    if (ms < 0) return;
    const f = ms / FLASH_MS, r = ms / RING_MS;
    if (f < 1) {
      o.position.set(x, y + 0.7, z);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(0.25 + 0.6 * smooth(0, 1, Math.sqrt(f)));
      o.updateMatrix();
      flashMesh.setMatrixAt(glows, o.matrix);
      flashMesh.setColorAt(glows, c.setRGB(3, 2.3, 1.2).multiplyScalar((1 - f) ** 2));
    } else {
      flashMesh.setColorAt(glows, c.setRGB(0, 0, 0));
    }
    if (r < 1) {
      o.position.set(x, y + 0.08, z);
      o.scale.setScalar(0.6 + 2.8 * (1 - (1 - r) ** 2));
      o.updateMatrix();
      ringMesh.setMatrixAt(glows, o.matrix);
      ringMesh.setColorAt(glows, c.setRGB(2.4, 1.75, 0.65).multiplyScalar(1 - r));
    } else {
      ringMesh.setColorAt(glows, c.setRGB(0, 0, 0));
    }
    glows++;
  }

  function soldiers(s) {
    const fig = figures.get(s.style);
    const ux = Math.cos(s.a), uz = Math.sin(s.a), sec = s.ms / 1000;
    const advance = smooth(150, CLASH_MS, s.ms);
    const size = SOLDIER * smooth(0, 300, s.ms) * (1 - smooth(SCENE_MS - OUT_MS, SCENE_MS, s.ms));
    for (let g = 0; g < 2; g++) {
      const side = g ? 1 : -1;
      for (let k = 0; k < PER_SIDE; k++) {
        const row = k >= PER_SIDE / 2 ? 1 : 0, file = (k % (PER_SIDE / 2)) - 1;
        let d = THREE.MathUtils.lerp(FROM_KM, TO_KM, advance) + row * ROW_KM;
        if (s.ms > CLASH_MS) d -= 0.16 * Math.max(0, Math.sin(sec * 11 + k * 1.7 + g * 2.1));
        const lat = file * FILE_KM + (hash(s.b.q + g + k) - 0.5) * 0.12;
        const bob = advance < 1 ? 0.07 * Math.abs(Math.sin(sec * 13 + k)) : 0;
        o.position.set(s.x + ux * side * d - uz * lat, s.y + bob, s.z + uz * side * d + ux * lat);
        o.rotation.set(0, Math.atan2(-side * ux, -side * uz), 0);
        o.scale.setScalar(size);
        o.updateMatrix();
        const n = used.get(s.style) ?? 0;
        if (k === 0) s.slots[g] = n;
        fig.cloth.setMatrixAt(n, o.matrix);
        fig.gear.setMatrixAt(n, o.matrix);
        fig.cloth.setColorAt(n, s.colors[g]);
        used.set(s.style, n + 1);
      }
    }
  }

  function update(dtMs) {
    for (const s of scenes) s.ms += dtMs;
    for (const f of flashes) f.ms += dtMs;
    for (let k = scenes.length - 1; k >= 0; k--) {
      const s = scenes[k], end = s.soldiers ? SCENE_MS : RING_MS;
      if (s.ms >= end) scenes.splice(k, 1);
    }
    for (let k = flashes.length - 1; k >= 0; k--) if (flashes[k].ms >= RING_MS) flashes.splice(k, 1);
    used.clear();
    glows = 0;
    for (const s of scenes) {
      if (s.soldiers) soldiers(s);
      glowAt(s.x, s.y, s.z, s.soldiers ? s.ms - CLASH_MS : s.ms);
    }
    for (const f of flashes) glowAt(f.x, f.y, f.z, f.ms);
    for (const [style, { cloth, gear }] of figures) {
      const n = used.get(style) ?? 0;
      for (const m of [cloth, gear]) {
        m.count = n;
        m.visible = n > 0;
        m.instanceMatrix.needsUpdate = true;
      }
      cloth.instanceColor.needsUpdate = true;
    }
    drawn = [0, 1, 2, 3, 4].map(st => used.get(st) ?? 0);
    for (const m of [flashMesh, ringMesh]) {
      m.count = glows;
      m.visible = glows > 0;
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
  }

  // Toglie scene e lampi in corso (un salto nel tempo); i segnalini restano.
  function clear() {
    scenes.length = 0;
    flashes.length = 0;
    update(0);
  }

  // Segno sulla battaglia b, null per spegnerlo. Non dipende dalla data mostrata: resta finché
  // chi lo ha acceso non lo spegne. setCamera(camera, dist, heightPx): camera, sua distanza dal
  // punto guardato, altezza della finestra in pixel.
  let marked = null, cam = null, dist = 200, heightPx = 720;
  function mark(b) {
    marked = b ? { q: b.q, ...where(b), hex: b.hex >= 0 } : null;
    markParts.set(marked, cam, dist, heightPx);
  }
  function setCamera(camera, d, h) {
    cam = camera;
    dist = d;
    heightPx = h;
    trailParts.follow(camera, d, h);
  }

  // Linea della campagna sui punti delle battaglie list (in ordine), vuota per toglierla.
  function setTrail(list) {
    trailParts.set(list.map(where), cam, dist, heightPx);
  }

  // Colore di un gruppo per le prove: "#rrggbb", oppure "neutral" se è uno dei due colori neutri.
  // Il confronto è sul colore in "#rrggbb": quello riletto dalle istanze ha la precisione dei float a 32 bit.
  const label = color => {
    const hex = `#${color.getHexString()}`;
    return NEUTRAL.includes(hex) ? "neutral" : hex;
  };
  // Colori dei due gruppi delle scene coi soldatini, letti dalle istanze disegnate.
  const read = new THREE.Color();
  function drawnTeams() {
    return scenes.filter(s => s.soldiers && s.slots[0] >= 0).map(s => {
      const cloth = figures.get(s.style).cloth;
      return { q: s.b.q, colors: s.slots.map(n => (cloth.getColorAt(n, read), label(read))) };
    });
  }
  // Colori dei due gruppi della battaglia b: quelli disegnati se la sua scena è in corso, altrimenti
  // quelli che la scena prenderebbe.
  function colorsOf(b) {
    return drawnTeams().find(s => s.q === b.q)?.colors ?? teamColors(b).map(c => label(c));
  }

  const active = () => scenes.length;
  const stats = () => ({ scenes: scenes.length, flashes: flashes.length, markers: shown, soldiers: drawn,
    teams: drawnTeams(), mark: markParts.state(marked, cam, heightPx) });

  return {
    play, flash, addMarker, setMarkersUpTo, pickMarker, active, clear, stats, mark, setCamera, colorsOf, setTrail,
    trail: () => trailParts.stats(),
    marked: () => marked?.q ?? null,
    update(dtMs) {
      update(dtMs);
      markParts.update(dtMs, marked, cam, dist, heightPx);
    },
  };
}

// Linea della campagna: unisce in ordine i punti delle battaglie già combattute, con un bollo su ogni punto.
// Quattro nastri, larghi un numero fisso di pixel sullo schermo qualunque sia la distanza della camera: un alone
// rosso che copre il fondo e sfuma verso i bordi, perché la linea brilli sulla terra e sul mare senza virare al
// viola sull'azzurro; un bordo scuro, che la stacca dalle potenze rosse o arancio e dalle terre contese; la linea
// rossa; un'anima chiara sottile al centro. Niente blu: in mare sparirebbe. Colori fuori dalla resa tonale, che
// li sbiadirebbe verso l'arancio, e sotto la soglia del bagliore della post-produzione; nessuna animazione. Si
// disegna sopra alture e alberi, sotto il segno della battaglia scelta.
const TRAIL_PX = 4, TRAIL_GLOW_PX = 18, TRAIL_EDGE_PX = 6.4, TRAIL_CORE_PX = 0.9;
const TRAIL_DOT = 1.4, TRAIL_LIFT = 0.15;
const TRAIL_RED = new THREE.Color(1, 0.035, 0.015), TRAIL_CORE = new THREE.Color(1, 0.8, 0.68);
const TRAIL_GLOW = new THREE.Color(1, 0.05, 0.02), TRAIL_GLOW_ALPHA = 0.75;
function createTrail(scene) {
  const make = (material, order) => {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), material);
    m.renderOrder = order;
    m.frustumCulled = false;
    m.visible = false;
    scene.add(m);
    return m;
  };
  const flat = (color, opacity, toneMapped = true) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, toneMapped, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const glow = make(new THREE.MeshBasicMaterial({ color: TRAIL_GLOW, vertexColors: true, transparent: true, toneMapped: false,
    depthTest: false, depthWrite: false, side: THREE.DoubleSide }), 5);
  const edge = make(flat(SHADE, 0.55), 6), line = make(flat(TRAIL_RED, 1, false), 7), core = make(flat(TRAIL_CORE, 0.9, false), 8);
  const parts = [[glow, TRAIL_GLOW_PX], [edge, TRAIL_EDGE_PX], [line, TRAIL_PX], [core, TRAIL_CORE_PX]];
  let points = [], kmPerPx = 0, camera = null, heightPx = 720;

  // Triangoli del nastro largo w (km) e dei bolli di raggio r sui punti. Con soft, ogni metà del nastro e ogni
  // bollo va dal centro (coprente per TRAIL_GLOW_ALPHA) al bordo (trasparente) passando per un anello a metà:
  // trasparenza nei vertici.
  const SOFT = [[0, 1], [0.45, 0.3], [1, 0]];
  function ribbon(w, r, soft) {
    const v = [], c = [];
    const tri = (...pts) => { for (const [x, y, z, f] of pts) { v.push(x, y, z); c.push(1, 1, 1, f * TRAIL_GLOW_ALPHA); } };
    const rings = soft ? SOFT : [[0, 1], [1, 1]];
    for (let k = 1; k < points.length; k++) {
      const a = points[k - 1], b = points[k], dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
      if (len < 1e-6) continue;
      for (const side of [1, -1]) {
        const nx = -dz / len * w / 2 * side, nz = dx / len * w / 2 * side;
        for (let j = 1; j < rings.length; j++) {
          const [u0, f0] = rings[j - 1], [u1, f1] = rings[j];
          const A0 = [a.x + nx * u0, a.y, a.z + nz * u0, f0], B0 = [b.x + nx * u0, b.y, b.z + nz * u0, f0];
          const A1 = [a.x + nx * u1, a.y, a.z + nz * u1, f1], B1 = [b.x + nx * u1, b.y, b.z + nz * u1, f1];
          tri(A0, B0, B1); tri(A0, B1, A1);
        }
      }
    }
    for (const p of points) {
      for (let j = 0; j < 16; j++) {
        const u = j / 16 * Math.PI * 2, u2 = (j + 1) / 16 * Math.PI * 2;
        for (let i = 1; i < rings.length; i++) {
          const [r0, f0] = rings[i - 1], [r1, f1] = rings[i];
          const at = (rr, ang, f) => [p.x + r * rr * Math.cos(ang), p.y, p.z + r * rr * Math.sin(ang), f];
          tri(at(r0, u, f0), at(r1, u, f1), at(r1, u2, f1));
          if (r0 > 0) tri(at(r0, u, f0), at(r1, u2, f1), at(r0, u2, f0));
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    if (soft) g.setAttribute("color", new THREE.Float32BufferAttribute(c, 4));
    return g;
  }

  function build(k) {
    kmPerPx = k;
    for (const [m, px] of parts) {
      m.geometry.dispose();
      const w = px * k;
      m.geometry = ribbon(w, m === glow ? w / 2 : w / 2 * TRAIL_DOT, m === glow);
      m.visible = points.length > 0;
    }
  }

  // Chilometri che fanno un pixel sullo schermo alla distanza dist della camera.
  const kmOf = (cam, dist, h) => cam ? 2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) / h : 0.6 / TRAIL_PX;

  // Larghezza in pixel sullo schermo di w km posti di traverso al punto p, nella direzione della destra della camera.
  const at = new THREE.Vector3(), side = new THREE.Vector3(), right = new THREE.Vector3();
  function screenPx(p, w) {
    if (!camera) return 0;
    camera.updateMatrixWorld();
    right.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    at.set(p.x, p.y, p.z);
    side.copy(at).addScaledVector(right, w).project(camera);
    at.project(camera);
    return Math.hypot((side.x - at.x) * camera.aspect, side.y - at.y) / 2 * heightPx;
  }
  // Metà del primo tratto: in km e in pixel della finestra (sx, sy), null senza tratti.
  function mid() {
    if (points.length < 2 || !camera) return null;
    const [a, b] = points, p = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
    camera.updateMatrixWorld();
    at.set(p.x, p.y, p.z).project(camera);
    const w = heightPx * camera.aspect;
    return { ...p, sx: (at.x + 1) / 2 * w, sy: (1 - at.y) / 2 * heightPx };
  }

  return {
    // pts = [{x, y, z}] in ordine; la larghezza segue la camera.
    set(pts, cam, dist, h) {
      points = pts.map(p => ({ x: p.x, y: p.y + TRAIL_LIFT, z: p.z }));
      camera = cam;
      heightPx = h;
      build(kmOf(cam, dist, h));
    },
    // La camera si è spostata: i nastri si rifanno solo se la larghezza cambia di oltre il 10%.
    follow(cam, dist, h) {
      camera = cam;
      heightPx = h;
      const k = kmOf(cam, dist, h);
      if (points.length && Math.abs(k - kmPerPx) > 0.1 * kmPerPx) build(k);
    },
    // Per le prove: punti, visibilità, colore della linea, alone e anima accesi, larghezze in pixel misurate
    // sullo schermo a metà del primo tratto, e quella metà.
    stats() {
      const m = mid();
      const px = n => (m ? screenPx(m, n * kmPerPx) : 0);
      return { points: points.length, visible: line.visible, color: `#${TRAIL_RED.getHexString()}`,
        glow: glow.visible, core: core.visible, px: px(TRAIL_PX), glowPx: px(TRAIL_GLOW_PX), corePx: px(TRAIL_CORE_PX), mid: m };
    },
  };
}

// Alone: luce stesa sulla tessera, un esagono con le punte a nord e a sud (un disco per le battaglie
// in mare), più accesa verso il bordo e sfumata appena oltre, fino a HALO_KM. Disegnata una volta su
// una tela 128 × 128 che copre il quadrato di lato 2 · HALO_KM.
function haloTexture(hex) {
  const n = 128, c = document.createElement("canvas");
  c.width = c.height = n;
  const ctx = c.getContext("2d"), img = ctx.createImageData(n, n);
  const a = Math.sqrt(3) / 2;   // apotema della tessera, in raggi di tessera
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      // punto in raggi di tessera; d = 1 sul bordo della tessera (o del disco)
      const px = (x + 0.5 - n / 2) / (n / 2) * HALO_KM / S_HEX, py = (y + 0.5 - n / 2) / (n / 2) * HALO_KM / S_HEX;
      const d = hex ? Math.max(Math.abs(px), Math.abs(px / 2 + py * a), Math.abs(-px / 2 + py * a)) / a : Math.hypot(px, py);
      const v = (0.45 + 0.4 * smooth(0.3, 1, d)) * (1 - smooth(1, 1.28, d));
      const k = 4 * (y * n + x);
      img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.round(255 * v);
      img.data[k + 3] = Math.round(255 * v);
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

// Le parti del segno, in un gruppo che si sposta sul punto della battaglia. Alone, anelli e contorno
// si disegnano senza prova di profondità, dopo il resto della scena salvo i soldatini: nessuna altura
// li nasconde.
// L'anello fisso e il contorno hanno sotto un bordo scuro, che li stacca anche dalle tinte chiare, e
// si disegnano dopo l'alone: la sua luce non si somma al loro oro.
// Con prefers-reduced-motion niente pulsazione né rotazione: onda e alone restano fermi.
function createMark(pinGeo) {
  const group = new THREE.Group();
  group.visible = false;
  const flatMat = (color, opacity) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  });
  const flat = (inner, outer, segments, start = 0) =>
    new THREE.RingGeometry(inner, outer, segments, 1, start).rotateX(-Math.PI / 2);
  // contorno della tessera: esagono con la punta a nord e a sud, raggio S della griglia (5/√3 km)
  const S = S_HEX;
  const hexShade = new THREE.Mesh(flat(S * 0.8, S * 1.06, 6, Math.PI / 2), flatMat(SHADE, 0.7));
  const hexEdge = new THREE.Mesh(flat(S * 0.86, S, 6, Math.PI / 2), flatMat(GOLD, 1));
  const shade = new THREE.Mesh(flat(0.84, 1.06, 64), flatMat(SHADE, 0.7));
  const ring = new THREE.Mesh(flat(0.89, 1, 64), flatMat(GOLD, 1));
  const wave = new THREE.Mesh(flat(0.9, 1, 64), flatMat(GOLD, 0.8));
  // fascio: cilindro aperto, acceso in basso e spento in cima (colori nei vertici, somma additiva)
  const beamGeo = new THREE.CylinderGeometry(0.55, 1, 1, 16, 8, true).translate(0, 0.5, 0);
  const pos = beamGeo.attributes.position, col = new Float32Array(pos.count * 3);
  for (let k = 0; k < pos.count; k++) {
    const f = (1 - pos.getY(k)) ** 2;
    col[3 * k] = BEAM.r * f; col[3 * k + 1] = BEAM.g * f; col[3 * k + 2] = BEAM.b * f;
  }
  beamGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false,
    side: THREE.DoubleSide,
  }));
  const pin = new THREE.Mesh(pinGeo, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.4, metalness: 0.1, flatShading: true, emissive: "#b07a10",
  }));
  pin.castShadow = true;
  // alone: quadrato steso sulla tessera, luce additiva sopra tutto salvo i soldatini; esagono o disco secondo il punto
  const haloMaps = { hex: haloTexture(true), sea: haloTexture(false) };
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
    map: haloMaps.hex, color: HALO, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false,
  }));
  halo.position.y = 0.14;
  halo.renderOrder = 12;
  for (const [m, order] of [[hexShade, 10], [shade, 10], [hexEdge, 13], [ring, 13], [wave, 13]]) {
    m.position.y = 0.12;
    m.renderOrder = order;
  }
  beam.renderOrder = 9;
  group.add(hexShade, hexEdge, shade, ring, wave, beam, pin, halo);

  const reduce = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  const still = () => !!reduce?.matches;
  let ms = 0, radius = RING_KM, pulse = 1, glow = 1;
  const at = new THREE.Vector3();

  // Chilometri che fanno px pixel sullo schermo alla distanza del punto dalla camera.
  function kmOfPx(camera, heightPx, px) {
    if (!camera) return 0;
    group.getWorldPosition(at);
    return px / heightPx * 2 * camera.position.distanceTo(at) * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  }

  function layout(m, camera, dist, heightPx) {
    radius = Math.max(RING_KM, kmOfPx(camera, heightPx, RING_MIN_PX));
    const f = still() ? null : (ms % PULSE_MS) / PULSE_MS;
    pulse = f === null ? STILL_PULSE : WAVE_FROM + (PULSE_TO - WAVE_FROM) * (1 - (1 - f) ** 2);
    ring.scale.setScalar(radius);
    shade.scale.setScalar(radius);
    // sulla tessera l'anello fisso serve solo da lontano, quando la tessera è troppo piccola: da vicino
    // la indica il suo contorno dorato; in mare l'anello resta sempre
    ring.visible = shade.visible = !m.hex || radius > RING_KM;
    wave.scale.setScalar(radius * pulse);
    wave.material.opacity = f === null ? 0.55 : 0.85 * (1 - f);
    hexEdge.visible = hexShade.visible = m.hex;
    beam.scale.set(BEAM_R * dist, BEAM_H * dist, BEAM_R * dist);
    pin.scale.setScalar(PIN_MARK);
    pin.rotation.y = still() ? 0 : ms / 1000 * 0.9;
    halo.material.map = m.hex ? haloMaps.hex : haloMaps.sea;
    halo.scale.setScalar(Math.max(HALO_KM, kmOfPx(camera, heightPx, HALO_MIN_PX)));
    glow = f === null ? 1 : 1 + HALO_BREATH * Math.sin(f * Math.PI * 2);
    halo.material.color.copy(HALO).multiplyScalar(glow);
    group.updateMatrixWorld();
  }

  function set(m, camera, dist, heightPx) {
    group.visible = m !== null;
    if (!m) return;
    ms = 0;
    group.position.set(m.x, m.y, m.z);
    layout(m, camera, dist, heightPx);
  }

  function update(dtMs, m, camera, dist, heightPx) {
    if (!m) return;
    ms += dtMs;
    layout(m, camera, dist, heightPx);
  }

  // Raggio dell'alone in pixel sullo schermo: dal centro proiettato a un punto a un raggio di
  // distanza, nella direzione della destra della camera.
  const right = new THREE.Vector3(), edge = new THREE.Vector3();
  function haloPx(camera, heightPx) {
    if (!camera) return 0;
    camera.updateMatrixWorld();
    halo.getWorldPosition(at);
    right.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    edge.copy(at).addScaledVector(right, halo.scale.x).project(camera);
    at.project(camera);
    return Math.hypot((edge.x - at.x) * camera.aspect, edge.y - at.y) / 2 * heightPx;
  }

  // Il segno com'è nella scena (per le prove), null se spento.
  function state(m, camera, heightPx) {
    if (!m || !group.visible) return null;
    const { x, y, z } = group.position;
    return { q: m.q, x, y, z, hex: hexEdge.visible, radius, pulse, pulsing: !still(),
      halo: { km: halo.scale.x, px: haloPx(camera, heightPx), glow, onTop: !halo.material.depthTest } };
  }

  return { group, set, update, state };
}
