// Battaglie sulla plancia: la scena (due gruppi che si scontrano, ognuno nel colore della potenza del suo
// schieramento o in un colore neutro, lampo, anello): soldatini a terra, navi in mare, soldatini davanti alle
// mura negli assedi, coi modelli dell'epoca (battlemodels.js, scelti da battles.cast); la scena della battaglia la
// cui scheda è aperta, che resta finché la scheda è aperta;
// il solo lampo con l'anello alle velocità alte, i segnalini che restano, il segno sul punto
// della battaglia la cui scheda è aperta, la linea che unisce le battaglie già combattute di una campagna.
// Tutto istanziato: una chiamata di disegno per insieme, qualunque sia il numero di battaglie.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { cast } from "./battles.js";
import { box, cyl, ENGINES, part, SHIPS, SOLDIERS, WALLS } from "./battlemodels.js";

export const NEUTRAL = ["#ddd3b8", "#47505b"];   // due colori neutri fissi, uno per gruppo (cards.sideColors)
const TEAM = NEUTRAL.map(c => new THREE.Color(c));
const SCENE_MS = 3600;          // durata della scena completa
const CLASH_MS = 1400;          // i gruppi si toccano: lampo e anello
const FLASH_MS = 450, RING_MS = 1400;
const OUT_MS = 600;             // le figure spariscono negli ultimi OUT_MS
const PER_SIDE = 6;             // soldatini per gruppo, in due file da tre
const SHIPS_PER_SIDE = 3;       // navi per gruppo
const FROM_KM = 2.3, TO_KM = 0.42, ROW_KM = 0.5, FILE_KM = 0.5;
const SOLDIER = 1.15;           // scala dei modelli
const MAX_SCENES = 6, MAX_FLASHES = 32;
// Scena della scheda aperta: da vicino ha la misura delle altre, da lontano cresce perché un soldatino non scenda
// sotto HELD_MIN_PX pixel e la battaglia scelta si veda anche dalla vista d'insieme. Oltre HELD_ABOVE volte la
// misura si disegna sopra alture e modelli vicini, che altrimenti la coprirebbero.
const HELD_MIN_PX = 32, HELD_ABOVE = 1.8;
const HELD = 2;                 // scene in più: quella della scheda aperta e quella che svanisce
// Assedio: mura sul lato lontano, macchina, gruppi scostati per lasciarle posto (km dal centro)
const WALLS_KM = 1.75, SIEGE_GAP_KM = 0.45, SIEGE_SHIFT_KM = 0.55;
const RAM_KM = 0.62, ENGINE_KM = 1.95;   // l'ariete sta alla porta, trabucco e cannone dietro i gruppi
// Mare: galee e triremi si speronano, le navi coi cannoni si affiancano e sparano
const RAMMING = new Set(["trireme", "galea"]);
const RAM_FROM_KM = 3.2, RAM_TO_KM = 1.12, RAM_FILE_KM = 0.95;
const LINE_FROM_KM = 2.1, LINE_TO_KM = 0.85, LINE_FILE_KM = 1.7;
const LINE_SHIP = 0.72;         // le navi in linea sono più piccole, perché tre in fila stiano nella cella
const OFFSHORE_KM = 2.6;       // spazio che le navi occupano attorno al centro della scena
const SPARK_MS = 220, SPARKS = 8;        // un colpo di cannone; colpi insieme per scena, al massimo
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
// Le figure si disegnano dopo alone, anelli e contorno del segno: sulla tessera segnata restano
// coi colori dei loro gruppi, e il segno resta visibile attorno a loro.
const FIGURES_ORDER = 14;
// Contorno, anelli e alone restano sotto la soglia del bagliore della post-produzione, che altrimenti
// schiarirebbe anche le tessere vicine; il fascio, sottile e alto, la supera e si vede da lontano.
const GOLD = new THREE.Color(1.6, 1.05, 0.2), SHADE = new THREE.Color("#1d1606");
const HALO = new THREE.Color(1.5, 0.95, 0.2);
const BEAM = new THREE.Color(2.3, 1.5, 0.3);

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = s => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return (h >>> 0) / 4294967296; };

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

// scene = scena di three; grid = makeGrid(board) (centro delle tessere e delle celle); top(i) = altezza del
// piano della tessera i; seaY = altezza del mare, dove stanno le battaglie navali; teams(b) =
// colori "#rrggbb" dei due gruppi della battaglia b (colori delle potenze o colori neutri, NEUTRAL).
export function createBattleFx(scene, grid, top, seaY, teams = () => NEUTRAL) {
  // Modelli per nome ("0"–"4" i soldatini, poi navi, mura e macchine): {cloth (assente senza parti colorate), gear}.
  const models = new Map();
  // materiali opachi ma nell'elenco dei trasparenti, per disegnarsi dopo il segno (FIGURES_ORDER)
  const matte = opts => new THREE.MeshStandardMaterial({ flatShading: true, transparent: true, side: THREE.DoubleSide, ...opts });
  const clothMat = matte({ roughness: 0.85 }), gearMat = matte({ vertexColors: true, roughness: 0.7 });
  for (const [set, each] of [[SOLDIERS, PER_SIDE * 2], [SHIPS, SHIPS_PER_SIDE * 2], [WALLS, 1], [ENGINES, 1]]) {
    const cap = (MAX_SCENES + HELD) * each;
    for (const [name, make] of Object.entries(set)) {
      const { cloth, gear } = make(), m = { gear: instanced(mergeGeometries(gear), gearMat, cap, true) };
      if (cloth) {
        m.cloth = instanced(mergeGeometries(cloth), clothMat, cap, true);
        for (let k = 0; k < cap; k++) m.cloth.setColorAt(k, TEAM[0]);
      }
      for (const mesh of Object.values(m)) { mesh.renderOrder = FIGURES_ORDER; scene.add(mesh); }
      models.set(name, m);
    }
  }
  // Prima delle figure, quando quelle della scheda aperta sono ingrandite: toglie la profondità già scritta, così
  // nessuna altura le copre; tra loro si coprono come sempre.
  const above = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(9, 3)),
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, colorWrite: false }));
  above.renderOrder = FIGURES_ORDER - 0.5;
  above.frustumCulled = false;
  above.visible = false;
  above.onBeforeRender = renderer => {
    renderer.state.buffers.depth.setMask(true);
    renderer.clearDepth();
  };
  scene.add(above);
  const glow = () => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const flashMesh = instanced(new THREE.SphereGeometry(1, 14, 10), glow(), MAX_SCENES + HELD + MAX_FLASHES, false);
  const ringMesh = instanced(new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), glow(), MAX_SCENES + HELD + MAX_FLASHES, false);
  const sparkMesh = instanced(new THREE.SphereGeometry(1, 8, 6), glow(), (MAX_SCENES + HELD) * SPARKS, false);
  for (const m of [flashMesh, ringMesh, sparkMesh]) { m.setColorAt(0, TEAM[0]); scene.add(m); }
  sparkMesh.renderOrder = FIGURES_ORDER + 1;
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

  // {b, x, y, z, a, cast, colors, slots, ms, k, out}: cast = modelli (battles.cast), slots = prima istanza di ogni
  // gruppo, k = ingrandimento, out = millisecondi da quando svanisce (null finché resta)
  const scenes = [];
  let held = null;       // scena della battaglia la cui scheda è aperta
  let leaving = null;    // quella della scheda appena chiusa, mentre svanisce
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

  // Centro della scena di una battaglia in mare: il suo punto, o vicino alla costa il centro della cella di mare
  // che lo contiene, perché le navi non finiscano sulla terra.
  function offshore(b) {
    for (let k = 0; k < 6; k++) {
      const u = k * Math.PI / 3;
      if (grid.hexAt(b.x + OFFSHORE_KM * Math.cos(u), b.z + OFFSHORE_KM * Math.sin(u)) >= 0) return grid.cellCenter(b.x, b.z);
    }
    return null;
  }

  function sceneOf(b) {
    const models = cast(b), turn = (hash(b.q) - 0.5) * 0.7;
    // nella vista d'apertura, da sud, l'assedio ha le mura sul lato lontano e le navi si vedono di fianco; a terra
    // il verso dello scontro è uno qualunque
    const a = models.walls || RAMMING.has(models.ship) ? turn : models.ship ? Math.PI / 2 + turn : hash(b.q) * Math.PI * 2;
    return { b, ...where(b), ...(b.hex < 0 ? offshore(b) : null), a, cast: models, colors: teamColors(b), slots: [-1, -1], ms: 0, k: 1, out: null };
  }

  // Scena completa della battaglia b; se la sua scheda è aperta le figure ci sono già: solo lampo e anello.
  function play(b) {
    if (held?.b.q === b.q) return flash(b);
    if (scenes.length >= MAX_SCENES) scenes.shift();
    scenes.push(sceneOf(b));
  }

  // Scena che resta: quella della battaglia b, o nessuna (null). Se la battaglia è già in scena continua da lì.
  function hold(b) {
    if (b && held?.b.q === b.q) return;
    if (held) leaving = { ...held, out: 0 };
    held = null;
    if (!b) return;
    const k = scenes.findIndex(s => s.b.q === b.q);
    held = k >= 0 ? scenes.splice(k, 1)[0] : sceneOf(b);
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
  let glows = 0, sparks = 0;
  const reduce = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  const still = () => !!reduce?.matches;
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

  // Un'istanza del modello name, col gruppo g (−1 senza colore), nel punto a (d, lat) km dal centro della scena s
  // lungo l'asse dello scontro e di traverso, y km sopra il suolo, verso dir, col rollio roll.
  function put(s, name, g, d, lat, y, dir, size, roll = 0) {
    const m = models.get(name), n = used.get(name) ?? 0, ux = Math.cos(s.a), uz = Math.sin(s.a);
    o.position.set(s.x + (ux * d - uz * lat) * s.k, s.y + y * s.k, s.z + (uz * d + ux * lat) * s.k);
    o.rotation.set(0, dir, roll, "YXZ");
    o.scale.setScalar(size * s.k);
    o.updateMatrix();
    m.gear.setMatrixAt(n, o.matrix);
    if (m.cloth) {
      m.cloth.setMatrixAt(n, o.matrix);
      m.cloth.setColorAt(n, s.colors[g]);
      if (s.slots[g] < 0) s.slots[g] = n;
    }
    used.set(name, n + 1);
  }

  // Colpo di cannone: un lampo piccolo a (d, lat, y) km, ogni period millisecondi, sfasato di shift periodi.
  function shot(s, d, lat, y, period, shift) {
    const f = ((s.ms / period + shift) % 1) * period / SPARK_MS;
    if (f >= 1 || still() || sparks >= sparkMesh.instanceMatrix.count) return;
    const ux = Math.cos(s.a), uz = Math.sin(s.a);
    o.position.set(s.x + (ux * d - uz * lat) * s.k, s.y + y * s.k, s.z + (uz * d + ux * lat) * s.k);
    o.rotation.set(0, 0, 0);
    o.scale.setScalar((0.08 + 0.16 * f) * s.k);
    o.updateMatrix();
    sparkMesh.setMatrixAt(sparks, o.matrix);
    sparkMesh.setColorAt(sparks++, c.setRGB(2.6, 1.7, 0.7).multiplyScalar((1 - f) ** 1.5));
  }

  function soldiers(s, size, advance, sec) {
    const siege = !!s.cast.walls;
    for (let g = 0; g < 2; g++) {
      const side = g ? 1 : -1, dir = Math.atan2(-side * Math.cos(s.a), -side * Math.sin(s.a));
      for (let k = 0; k < PER_SIDE; k++) {
        const row = k >= PER_SIDE / 2 ? 1 : 0, file = (k % (PER_SIDE / 2)) - 1;
        let d = THREE.MathUtils.lerp(FROM_KM, TO_KM, advance) + row * ROW_KM + (siege ? SIEGE_GAP_KM : 0);
        if (advance >= 1) d -= 0.16 * Math.max(0, Math.sin(sec * 11 + k * 1.7 + g * 2.1));
        const lat = file * FILE_KM + (hash(s.b.q + g + k) - 0.5) * 0.12 + (siege ? SIEGE_SHIFT_KM : 0);
        const bob = advance < 1 ? 0.07 * Math.abs(Math.sin(sec * 13 + k)) : 0;
        put(s, String(s.cast.soldier), g, side * d, lat, bob, dir, size);
      }
    }
    if (!siege) return;
    const front = Math.atan2(-Math.sin(s.a), Math.cos(s.a));       // verso i gruppi; la macchina guarda le mura
    put(s, s.cast.walls, -1, 0, -WALLS_KM, 0, front, size);
    const ram = s.cast.engine === "ariete";
    const lat = ram ? -WALLS_KM + RAM_KM + 1 + 0.12 * Math.sin(sec * 3) : ENGINE_KM;
    put(s, s.cast.engine, -1, 0, lat, 0, front + Math.PI, size);
    if (s.cast.engine === "cannone" && advance >= 1) shot(s, 0, ENGINE_KM - 1.0, 0.65, 2600, 0);
  }

  function ships(s, size, advance, sec) {
    const ram = RAMMING.has(s.cast.ship);
    for (let g = 0; g < 2; g++) {
      const side = g ? 1 : -1;
      for (let k = 0; k < SHIPS_PER_SIDE; k++) {
        const file = k - (SHIPS_PER_SIDE - 1) / 2, turn = k * 1.9 + g * 2.6;
        let d, lat, dir;
        if (ram) {               // prua contro prua, a file sfalsate
          d = THREE.MathUtils.lerp(RAM_FROM_KM, RAM_TO_KM, advance) + Math.abs(file) * 0.3;
          if (advance >= 1) d -= 0.1 * Math.max(0, Math.sin(sec * 2.4 + turn));
          lat = file * RAM_FILE_KM + side * 0.16;
          dir = Math.atan2(-side * Math.cos(s.a), -side * Math.sin(s.a)) + 0.08 * Math.sin(sec * 0.9 + turn);
        } else {                 // due linee affiancate che si incrociano
          d = THREE.MathUtils.lerp(LINE_FROM_KM, LINE_TO_KM, advance);
          lat = file * LINE_FILE_KM - side * (1 - advance) * 1.2 + side * 0.2 * Math.sin(sec * 0.5);
          dir = Math.atan2(-side * Math.sin(s.a), side * Math.cos(s.a));
          if (advance >= 1) shot(s, side * (d - 0.22), lat, 0.22, 1900, hash(s.b.q + g + k));
        }
        put(s, s.cast.ship, g, side * d, lat, 0.03 * Math.sin(sec * 1.7 + turn), dir, ram ? size : size * LINE_SHIP, 0.07 * Math.sin(sec * 1.3 + turn));
      }
    }
  }

  // Le figure di una scena: avvicinamento fino a CLASH_MS, poi lo scontro; una scena che scorre si chiude a
  // SCENE_MS, quella della scheda aperta svanisce in OUT_MS alla chiusura. Con prefers-reduced-motion la scena
  // della scheda aperta è ferma, a scontro cominciato.
  function figures(s, stays) {
    const frozen = stays && still(), ms = frozen ? CLASH_MS : s.ms;
    const gone = stays ? (s.out === null ? 0 : smooth(0, OUT_MS, s.out)) : smooth(SCENE_MS - OUT_MS, SCENE_MS, ms);
    const size = SOLDIER * (frozen ? 1 : smooth(0, 300, ms)) * (1 - gone), advance = smooth(150, CLASH_MS, ms);
    s.slots = [-1, -1];
    (s.cast.ship ? ships : soldiers)(s, size, advance, frozen ? 0 : ms / 1000);
  }

  // Altezza in pixel sullo schermo di un soldatino alla misura delle altre scene, nel punto della scena s.
  function soldierPx(s) {
    const far = cam.position.distanceTo(o.position.set(s.x, s.y, s.z));
    return SOLDIER * heightPx / (2 * far * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
  }
  // Ingrandimento della scena s perché un soldatino non scenda sotto HELD_MIN_PX pixel.
  const zoomOf = s => (cam ? Math.max(1, HELD_MIN_PX / soldierPx(s)) : 1);

  function update(dtMs) {
    for (const s of scenes) s.ms += dtMs;
    for (const f of flashes) f.ms += dtMs;
    for (let k = scenes.length - 1; k >= 0; k--) if (scenes[k].ms >= SCENE_MS) scenes.splice(k, 1);
    for (let k = flashes.length - 1; k >= 0; k--) if (flashes[k].ms >= RING_MS) flashes.splice(k, 1);
    if (leaving && ((leaving.out += dtMs) >= OUT_MS || still())) leaving = null;
    used.clear();
    glows = sparks = 0;
    for (const s of scenes) {
      figures(s, false);
      glowAt(s.x, s.y, s.z, s.ms - CLASH_MS);
    }
    const stay = [held, leaving].filter(Boolean);
    for (const s of stay) {
      s.ms += dtMs;
      s.k = zoomOf(s);
      figures(s, true);
      if (s === held) glowAt(s.x, s.y, s.z, s.ms - CLASH_MS);
    }
    above.visible = stay.some(s => s.k > HELD_ABOVE);
    for (const f of flashes) glowAt(f.x, f.y, f.z, f.ms);
    for (const [name, m] of models) {
      const n = used.get(name) ?? 0;
      for (const mesh of Object.values(m)) {
        mesh.count = n;
        mesh.visible = n > 0;
        mesh.instanceMatrix.needsUpdate = true;
      }
      if (m.cloth) m.cloth.instanceColor.needsUpdate = true;
    }
    for (const [m, n] of [[flashMesh, glows], [ringMesh, glows], [sparkMesh, sparks]]) {
      m.count = n;
      m.visible = n > 0;
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
  }

  // Toglie scene e lampi in corso (un salto nel tempo); i segnalini e la scena della scheda aperta restano.
  function clear() {
    scenes.length = 0;
    flashes.length = 0;
    update(0);
  }

  // Segno e scena che resta sulla battaglia b, null per toglierli. Non dipendono dalla data mostrata: restano
  // finché chi li ha accesi non li toglie. setCamera(camera, dist, heightPx): camera, sua distanza dal
  // punto guardato, altezza della finestra in pixel.
  let marked = null, cam = null, dist = 200, heightPx = 720;
  function mark(b) {
    marked = b ? { q: b.q, ...where(b), hex: b.hex >= 0 } : null;
    markParts.set(marked, cam, dist, heightPx);
    hold(b);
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
  // Colori dei due gruppi delle scene in corso, letti dalle istanze disegnate.
  const read = new THREE.Color();
  function drawnTeams() {
    return [...scenes, held].filter(s => s && s.slots[0] >= 0).map(s => {
      const cloth = models.get(s.cast.ship ?? String(s.cast.soldier)).cloth;
      return { q: s.b.q, colors: s.slots.map(n => (cloth.getColorAt(n, read), label(read))) };
    });
  }
  // Colori dei due gruppi della battaglia b: quelli disegnati se la sua scena è in corso, altrimenti
  // quelli che la scena prenderebbe.
  function colorsOf(b) {
    return drawnTeams().find(s => s.q === b.q)?.colors ?? teamColors(b).map(c => label(c));
  }

  // Riquadro sullo schermo delle figure della scheda aperta, [sinistra, destra, alto, basso] in pixel, null senza:
  // i cartigli delle città lo lasciano libero.
  function heldBox() {
    if (!held || !cam) return null;
    const px = soldierPx(held) * held.k / SOLDIER;       // pixel di un km della scena
    const half = held.cast.ship ? OFFSHORE_KM : held.cast.walls ? 1.9 : 1.4;
    o.position.set(held.x, held.y, held.z).project(cam);
    const x = (o.position.x + 1) / 2 * heightPx * cam.aspect, y = (1 - o.position.y) / 2 * heightPx;
    return [x - half * px, x + half * px, y - 2 * px, y + 0.9 * px];
  }

  const active = () => scenes.length;
  // Per le prove: soldiers = soldatini disegnati per foggia; figures = tutti i modelli disegnati, per nome; held =
  // la scena della scheda aperta, con l'ingrandimento k, l'altezza in pixel di un soldatino intero (px) e il riquadro
  // delle figure (box, come heldBox).
  const stats = () => ({ scenes: scenes.length, flashes: flashes.length, markers: shown,
    soldiers: Object.keys(SOLDIERS).map(name => used.get(name) ?? 0), figures: Object.fromEntries(used),
    held: held && { q: held.b.q, k: held.k, px: cam ? held.k * soldierPx(held) : 0, ms: held.ms, box: heldBox() },
    leaving: leaving?.b.q ?? null, teams: drawnTeams(), mark: markParts.state(marked, cam, heightPx) });

  return {
    play, flash, addMarker, setMarkersUpTo, pickMarker, active, clear, stats, mark, heldBox, setCamera, colorsOf, setTrail,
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
