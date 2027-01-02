// Battaglie sulla plancia: la scena (due gruppi che si scontrano, ognuno nel colore della potenza del suo
// schieramento o in un colore neutro, lampo, anello), coi drappelli di battle/band.js: soldatini a terra, navi in mare;
// la scena della battaglia la cui scheda è aperta, che resta finché la scheda è aperta;
// il solo lampo con l'anello alle velocità alte, i segnalini che restano, il segno sul punto
// della battaglia la cui scheda è aperta, la linea che unisce le battaglie già combattute di una campagna.
// Ogni figura poggia sul suolo che ha sotto; il segno e la sua luce sono stesi sul rilievo.
// Una chiamata di disegno per ogni drappello in scena e per ogni altro insieme, qualunque sia il numero di battaglie.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CONTACT, MAN_KM, createBands, rams } from "./battle/band.js";
import { drape, flatRing, nearer } from "./drape.js";

export const NEUTRAL = ["#ddd3b8", "#47505b"];   // due colori neutri fissi, uno per gruppo (cards.sideColors)
const TEAM = NEUTRAL.map(c => new THREE.Color(c));
const SCENE_MS = 3600;          // durata della scena completa
const CLASH_MS = CONTACT * 1000; // i gruppi si toccano: lampo e anello
const FLASH_MS = 450, RING_MS = 1400;
const OUT_MS = 600;             // le figure spariscono negli ultimi OUT_MS
const FLASH_RING_KM = 2.5;      // l'anello del lampo è un disco piano: il suolo del suo punto lo taglia solo se sale di più
const MAX_SCENES = 6, MAX_FLASHES = 32;
// Scena della scheda aperta: da vicino ha la misura delle altre, da lontano cresce perché un soldatino non scenda
// sotto HELD_MIN_PX pixel e la battaglia scelta si veda anche dalla vista d'insieme. A terra, e in mare oltre HELD_ABOVE
// volte la misura, si disegna sopra il rilievo e i modelli vicini, che altrimenti la coprirebbero.
const HELD_MIN_PX = 32, HELD_ABOVE = 1.8;
const HELD = 2;                 // scene in più: quella della scheda aperta e quella che svanisce
const OFFSHORE_KM = 2.6;       // spazio che le navi occupano attorno al centro della scena
const OFFSHORE_REACH_KM = 8;    // le navi non si allontanano di più dal punto della battaglia
const LIE_KM = 1.7;             // dove si misura la giacitura del suolo per l'anello del lampo
const SPARK_MS = 220, SPARKS = 16;       // un colpo di cannone; colpi insieme, al massimo
export const PIN_H = 2.7;       // altezza del segnalino
export const PIN_R = 0.36;      // raggio della sua base
const ROD_R = 0.06, GEM = { y: PIN_H - 0.3, r: 0.34, h: 0.49 };   // asta; losanga: centro, metà larghezza, metà altezza
const PICK = [0.5, 0.012];      // tolleranza del clic vicino al segnalino: minimo in km, frazione della distanza
// Segno sul punto della battaglia scelta: velo dorato, contorno esagonale dorato (in mare niente), anello fisso e
// anello che si allarga e svanisce, stesi sul rilievo; fascio di luce verticale, segnalino più grande e acceso. Velo,
// anelli e contorno si vedono, più tenui, anche dietro un monte; le figure in scena si disegnano sopra di loro. La misura
// è fissa, in km: a terra tiene dentro le figure della battaglia; vicino alla costa le navi possono stare più al largo, nel
// mare libero, e il segno resta sul punto. Da lontano non scende sotto pochi pixel e il punto si trova col fascio, che cresce
// con la distanza della camera.
const HEX_KM = 5 / Math.sqrt(3); // raggio del contorno esagonale (dal centro a un vertice)
const HALO_KM = 1.3 * HEX_KM;   // raggio dell'alone: riempie il contorno e sfuma appena oltre
const HALO_MIN_PX = 6;          // … ma sullo schermo mai sotto questo raggio (vista d'insieme)
const HALO_BREATH = 0.25;       // l'alone respira: opacità ±25%, misura fissa
const HALO_ALPHA = [0.16, 0.34]; // opacità del velo al centro e verso il bordo: suolo e modelli si leggono sotto
const MARK_NEAR_KM = 0.4, BEHIND = 0.5;   // pieghe del suolo che non coprono il segno; opacità di ciò che sta dietro un monte
const RING_KM = 1.2 * HEX_KM;   // raggio dell'anello fisso: appena fuori dai vertici del contorno
const RING_MIN_PX = 9;          // … ma sullo schermo mai sotto questo raggio
const PULSE_MS = 1600;          // un'onda dell'anello che si allarga, un respiro dell'alone
const WAVE_FROM = 0.85;         // l'onda parte da questo multiplo del raggio fisso (il contorno)…
const PULSE_TO = 1.15;          // … e arriva a questo
const STILL_PULSE = 1;          // con prefers-reduced-motion l'onda resta ferma a questo multiplo
const BEAM_H = 0.2, BEAM_R = 0.003;   // fascio: altezza e raggio in frazione della distanza
const PIN_MARK = 1.9;           // scala del segnalino acceso
// Le figure si disegnano dopo alone, anelli e contorno del segno: dentro il segno restano
// coi colori dei loro gruppi, e il segno resta visibile attorno a loro.
const FIGURES_ORDER = 14;
// Colori del segno: contorno, anelli e velo come sono sullo schermo, fuori dalla resa dei toni; il fascio, sottile e alto,
// prima della resa dei toni, è il più chiaro e si vede da lontano.
const GOLD = new THREE.Color("#f2d27c"), SHADE = new THREE.Color("#1d1606");
const HALO = new THREE.Color("#f0c65c");
const STAGED_HALO = 0.25;       // l'alone, mentre la battaglia è in scena (battle/stage.js)
const BEAM = new THREE.Color(2.3, 1.5, 0.3);

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = s => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return (h >>> 0) / 4294967296; };

// Una parte del segnalino: geometria alta y, coi colori nei vertici.
function part(geo, color, y) {
  const g = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(color);
  g.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [c.r, c.g, c.b]).flat(), 3));
  return g.translate(0, y, 0);
}
// Segnalino: asta sottile con la losanga dorata in cima, su una base esagonale.
function pinGeometry() {
  return mergeGeometries([
    part(new THREE.CylinderGeometry(0.32, PIN_R, 0.08, 6), "#3a3226", 0.04),
    part(new THREE.CylinderGeometry(0.05, ROD_R, PIN_H - 0.5, 6), "#d9a641", (PIN_H - 0.5) / 2),
    part(new THREE.OctahedronGeometry(GEM.r).scale(1, GEM.h / GEM.r, 1), "#ffd25e", GEM.y),
  ]);
}

function instanced(geo, mat, count) {
  const m = new THREE.InstancedMesh(geo, mat, count);
  m.count = 0;
  m.visible = false;
  m.frustumCulled = false;
  return m;
}

// scene = scena di three; grid = makeGrid(board); surface(x, z) = quota del suolo in km (terrain.surfaceAt); teams(b) =
// colori "#rrggbb" dei due gruppi della battaglia b (colori delle potenze o colori neutri, NEUTRAL).
export function createBattleFx(scene, grid, surface, teams = () => NEUTRAL) {
  const glow = () => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  // Le scene che scorrono si disegnano a PASSING, coperte dai monti che hanno davanti; quella della scheda aperta a FIGURES_ORDER, sopra
  // tutto (above). I colpi di cannone di ognuna, subito dopo le sue figure.
  const bands = createBands(scene), PASSING = FIGURES_ORDER - 0.7;
  const sparks = new Map([PASSING, FIGURES_ORDER].map(order => {
    const mesh = instanced(new THREE.SphereGeometry(1, 8, 6), glow(), SPARKS);
    mesh.renderOrder = order + 0.1;
    mesh.setColorAt(0, TEAM[0]);
    scene.add(mesh);
    return [order, { mesh, n: 0 }];
  }));
  // Prima delle figure della scheda aperta, quando vanno sopra il rilievo: toglie la profondità già scritta, così
  // nessun monte le copre; tra loro si coprono come sempre.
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
  const flashMesh = instanced(new THREE.SphereGeometry(1, 14, 10), glow(), MAX_SCENES + HELD + MAX_FLASHES);
  // anelli del lampo: quelli delle battaglie che scorrono li copre un monte, quello della scheda aperta si vede sopra tutto
  const ringGeo = new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2);
  const ringMesh = instanced(ringGeo, nearer(glow(), FLASH_RING_KM), MAX_SCENES + MAX_FLASHES);
  const frontRing = instanced(ringGeo, Object.assign(glow(), { depthTest: false }), HELD + MAX_FLASHES);
  for (const m of [flashMesh, ringMesh, frontRing]) { m.setColorAt(0, TEAM[0]); scene.add(m); }
  const pinGeo = pinGeometry();
  const pinMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.1, flatShading: true, emissive: "#3d2c06" });
  let pins = instanced(pinGeo, pinMat, 1);
  scene.add(pins);
  const markParts = createMark(pinGeo, surface);
  scene.add(markParts.group);
  const trailParts = createTrail(scene);

  // {b, point, x, y, z, band, ms, k, out}: point = punto della battaglia con la giacitura del suolo, dove stanno lampo e anello
  // (pointOf); x, y, z = centro delle figure; band = il drappello (battle/band.js), k = ingrandimento, out = millisecondi da quando
  // svanisce (null finché resta)
  const scenes = [];
  let held = null;       // scena della battaglia la cui scheda è aperta
  let leaving = null;    // quella della scheda appena chiusa, mentre svanisce
  const flashes = [];    // {b, point, ms}
  const markers = [];    // {q, t, x, y, z} in ordine di data
  let shown = 0;         // segnalini visibili: i primi shown di markers

  // Punto della battaglia: il centro della tessera, oppure il punto in mare.
  function where(b) {
    if (b.hex < 0) return { x: b.x, y: 0, z: b.z };
    const [x, z] = grid.center(b.hex);
    return { x, y: surface(x, z), z };
  }

  // Giacitura del suolo attorno al punto, presa a LIE_KM verso i quattro lati: {y, turn} = quota media e rotazione che
  // porta un disco orizzontale sul piano del pendio.
  const UP = new THREE.Vector3(0, 1, 0);
  function lieOf({ x, z }) {
    const [e, w, s, n] = [[LIE_KM, 0], [-LIE_KM, 0], [0, LIE_KM], [0, -LIE_KM]].map(([dx, dz]) => surface(x + dx, z + dz));
    const normal = new THREE.Vector3((w - e) / (2 * LIE_KM), 1, (n - s) / (2 * LIE_KM)).normalize();
    return { y: (e + w + s + n) / 4, turn: new THREE.Quaternion().setFromUnitVectors(UP, normal) };
  }
  const pointOf = b => { const at = where(b); return { ...at, lie: lieOf(at) }; };

  // Centro delle navi di una battaglia in mare: il suo punto, o vicino alla costa il punto più vicino con attorno
  // OFFSHORE_KM di mare, perché non finiscano sulla terra; entro OFFSHORE_REACH_KM, altrimenti il suo punto.
  function offshore(b) {
    const around = (r, n, x, z) => Array.from({ length: n }, (_, k) =>
      [x + r * Math.cos(k * 2 * Math.PI / n), z + r * Math.sin(k * 2 * Math.PI / n)]);
    const clear = ([x, z]) => [...around(OFFSHORE_KM, 12, x, z), ...around(OFFSHORE_KM / 2, 6, x, z), [x, z]]
      .every(([px, pz]) => grid.hexAt(px, pz) < 0);
    for (let r = 0; r <= OFFSHORE_REACH_KM; r += 0.5) {
      const free = around(r, 24, b.x, b.z).find(clear);
      if (free) return { x: free[0], z: free[1] };
    }
    return null;
  }

  function sceneOf(b) {
    // nella vista d'apertura, da sud, le navi si vedono di fianco; a terra il verso dello scontro è uno qualunque
    const chance = hash(b.q), turn = (chance - 0.5) * 0.7, a = b.kind !== "naval" ? chance * Math.PI * 2 : rams(b) ? turn : Math.PI / 2 + turn;
    return { b, point: pointOf(b), ...where(b), ...(b.hex < 0 ? offshore(b) : null), band: bands.raise(b, teams(b), a, Math.floor(chance * 2 ** 32)), ms: 0, k: 1, out: null };
  }
  const dismiss = s => s?.band.dismiss();

  // Scena completa della battaglia b; se la sua scheda è aperta le figure ci sono già: solo lampo e anello.
  function play(b) {
    if (held?.b.q === b.q) return flash(b);
    if (scenes.length >= MAX_SCENES) dismiss(scenes.shift());
    scenes.push(sceneOf(b));
  }

  // Scena che resta: quella della battaglia b, o nessuna (null). Se la battaglia è già in scena continua da lì.
  function hold(b) {
    if (b && held?.b.q === b.q) return;
    if (held) { dismiss(leaving); leaving = { ...held, out: 0 }; }
    held = null;
    if (!b) return;
    const k = scenes.findIndex(s => s.b.q === b.q);
    held = k >= 0 ? scenes.splice(k, 1)[0] : sceneOf(b);
  }

  // Solo lampo e anello (velocità alte).
  function flash(b) {
    if (flashes.length >= MAX_FLASHES) flashes.shift();
    flashes.push({ b, point: pointOf(b), ms: 0 });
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
      pins = instanced(pinGeo, pinMat, Math.max(16, markers.length * 2));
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

  // Battaglia del segnalino più vicino al raggio, null se nessuno: entro la tolleranza PICK o, con px, solo se il raggio ne
  // tocca l'asta o la losanga con px pixel di margine.
  const tip = new THREE.Vector3(), base = new THREE.Vector3(), near = new THREE.Vector3();
  function pickMarker(ray, px = null) {
    let best = null, bestD = Infinity;
    for (let k = 0; k < shown; k++) {
      const m = markers[k];
      base.set(m.x, m.y, m.z);
      tip.set(m.x, m.y + PIN_H, m.z);
      const d2 = ray.distanceSqToSegment(base, tip, undefined, near), far = ray.origin.distanceTo(base);
      const wide = Math.max(ROD_R, GEM.r * (1 - Math.abs(near.y - m.y - GEM.y) / GEM.h));      // metà larghezza a quell'altezza
      const tol = px === null ? Math.max(PICK[0], PICK[1] * far) : wide + px * kmPerPx(far);
      if (d2 <= tol * tol && d2 < bestD) { best = m.q; bestD = d2; }
    }
    return best;
  }

  // Avanza le scene di dtMs e scrive le istanze.
  const o = new THREE.Object3D(), c = new THREE.Color();
  let glows = 0, rings = 0, frontRings = 0;
  const reduce = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  const still = () => !!reduce?.matches;
  // Lampo e anello nel punto {x, y, z} con la giacitura lie, a ms millisecondi dal contatto; open = della scheda aperta.
  function glowAt({ x, y, z, lie }, ms, open) {
    if (ms < 0) return;
    const f = ms / FLASH_MS, r = ms / RING_MS;
    if (f < 1) {
      o.position.set(x, y + 0.7, z);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(0.25 + 0.6 * smooth(0, 1, Math.sqrt(f)));
      o.updateMatrix();
      flashMesh.setMatrixAt(glows, o.matrix);
      flashMesh.setColorAt(glows++, c.setRGB(3, 2.3, 1.2).multiplyScalar((1 - f) ** 2));
    }
    if (r < 1) {
      o.position.set(x, lie.y + 0.08, z);
      o.quaternion.copy(lie.turn);
      o.scale.setScalar(0.6 + 2.8 * (1 - (1 - r) ** 2));
      o.updateMatrix();
      const mesh = open ? frontRing : ringMesh, n = open ? frontRings++ : rings++;
      mesh.setMatrixAt(n, o.matrix);
      mesh.setColorAt(n, c.setRGB(2.4, 1.75, 0.65).multiplyScalar(1 - r));
    }
  }

  // Colpo di cannone della scena s a (dx, dz) km dal suo centro, h sopra il suolo: un lampo piccolo ogni period millisecondi, sfasato
  // di shift periodi.
  function shot(s, order, dx, dz, h, period, shift) {
    const f = ((s.ms / period + shift) % 1) * period / SPARK_MS, set = sparks.get(order);
    if (f >= 1 || still() || set.n >= SPARKS) return;
    o.position.set(s.x + dx, s.y + h, s.z + dz);
    o.rotation.set(0, 0, 0);
    o.scale.setScalar((0.08 + 0.16 * f) * s.k);
    o.updateMatrix();
    set.mesh.setMatrixAt(set.n, o.matrix);
    set.mesh.setColorAt(set.n++, c.setRGB(2.6, 1.7, 0.7).multiplyScalar((1 - f) ** 1.5));
  }

  // Le figure di una scena: avvicinamento fino a CLASH_MS, poi lo scontro; una scena che scorre si chiude a
  // SCENE_MS, quella della scheda aperta svanisce in OUT_MS alla chiusura. Con prefers-reduced-motion la scena
  // della scheda aperta è ferma, a scontro cominciato.
  function figures(s, stays) {
    const frozen = stays && still(), order = stays ? FIGURES_ORDER : PASSING;
    const gone = stays ? (s.out === null ? 0 : smooth(0, OUT_MS, s.out)) : smooth(SCENE_MS - OUT_MS, SCENE_MS, s.ms);
    s.band.draw({
      x: s.x, y: s.y, z: s.z, k: s.k, sec: s.ms / 1000, still: frozen, fade: (frozen ? 1 : smooth(0, 300, s.ms)) * (1 - gone), order,
      // in una scena ingrandita, disegnata sopra il rilievo, il suolo conta meno quanto più è grande
      ground: (dx, dz) => (s.b.hex < 0 ? 0 : (surface(s.x + dx, s.z + dz) - s.y) / Math.max(1, s.k / HELD_ABOVE)),
      shot: (...at) => shot(s, order, ...at),
    });
  }

  // Chilometri che fanno un pixel sullo schermo a far km dalla camera.
  const kmPerPx = far => (cam ? 2 * far * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) / heightPx : 0);
  // Altezza in pixel sullo schermo di un soldatino alla misura delle altre scene, nel punto della scena s.
  const soldierPx = s => MAN_KM / kmPerPx(cam.position.distanceTo(o.position.set(s.x, s.y, s.z)));
  // Ingrandimento della scena s perché un soldatino non scenda sotto HELD_MIN_PX pixel.
  const zoomOf = s => (cam ? Math.max(1, HELD_MIN_PX / soldierPx(s)) : 1);

  function update(dtMs) {
    pins.visible = shown > 0 && !staged;
    for (const s of scenes) s.ms += dtMs;
    for (const f of flashes) f.ms += dtMs;
    for (let k = scenes.length - 1; k >= 0; k--) if (scenes[k].ms >= SCENE_MS) dismiss(scenes.splice(k, 1)[0]);
    for (let k = flashes.length - 1; k >= 0; k--) if (flashes[k].ms >= RING_MS) flashes.splice(k, 1);
    if (leaving && ((leaving.out += dtMs) >= OUT_MS || still())) { dismiss(leaving); leaving = null; }
    for (const set of sparks.values()) set.n = 0;
    glows = rings = frontRings = 0;
    for (const s of scenes) {
      figures(s, false);
      glowAt(s.point, s.ms - CLASH_MS, false);
    }
    const stay = staged ? [] : [held, leaving].filter(Boolean);
    for (const s of stay) {
      s.ms += dtMs;
      s.k = zoomOf(s);
      figures(s, true);
      if (s === held) glowAt(s.point, s.ms - CLASH_MS, true);
    }
    if (staged) held?.band.hide();
    above.visible = stay.some(s => s.b.hex >= 0 || s.k > HELD_ABOVE);
    for (const f of flashes) glowAt(f.point, f.ms, f.b.q === held?.b.q);
    const count = (m, n) => {
      m.count = n;
      m.visible = n > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    };
    for (const { mesh, n } of sparks.values()) count(mesh, n);
    count(flashMesh, glows);
    count(ringMesh, rings);
    count(frontRing, frontRings);
  }

  // Toglie scene e lampi in corso (un salto nel tempo); i segnalini e la scena della scheda aperta restano.
  function clear() {
    scenes.splice(0).forEach(dismiss);
    flashes.length = 0;
    update(0);
  }

  // on = una battaglia è in scena (battle/stage.js): sulla plancia ne resta solo l'alone, tenue, steso sul suo campo; lift =
  // quanto il campo ha lasciato il rilievo, 0–1. Alla fine le figure della scheda aperta ricompaiono.
  let staged = false;
  function setStaged(on, lift = 0) {
    markParts.setStaged(on, lift);
    if (staged === on) return;
    staged = on;
    if (on) clear();
    if (held) held.ms = 0;
    dismiss(leaving);
    leaving = null;
    trailParts.show(!on);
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

  // Colori dei due gruppi per le prove, "#rrggbb", oppure "neutral" se è uno dei due colori neutri: quelli delle scene in corso, letti
  // dalle figure disegnate, e quelli della battaglia b, che la sua scena prende o prenderebbe.
  const label = color => (NEUTRAL.includes(color) ? "neutral" : color);
  const drawnTeams = () => [...scenes, held].filter(s => s && !staged).map(s => ({ q: s.b.q,
    colors: s.band.marks.map(rgb => label(`#${rgb.map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`)) }));
  const colorsOf = b => drawnTeams().find(s => s.q === b.q)?.colors ?? teams(b).map(label);

  // Riquadro sullo schermo delle figure della scheda aperta, [sinistra, destra, alto, basso] in pixel, null senza:
  // i cartigli delle città lo lasciano libero.
  function heldBox() {
    if (!held || !cam || staged) return null;
    const px = soldierPx(held) * held.k / MAN_KM;       // pixel di un km della scena
    const half = held.b.kind === "naval" ? OFFSHORE_KM : 1.6;
    o.position.set(held.x, held.y, held.z).project(cam);
    const x = (o.position.x + 1) / 2 * heightPx * cam.aspect, y = (1 - o.position.y) / 2 * heightPx;
    return [x - half * px, x + half * px, y - 2 * px, y + 0.9 * px];
  }

  const active = () => scenes.length;
  // Per le prove: figures = figure disegnate, per tipo (TYPES di battle/script.js); models e crowds = modelli e folle dei drappelli costruiti; held = la scena della scheda aperta, con
  // l'ingrandimento k, l'altezza in pixel di un soldatino (px) e il riquadro delle figure (box, come heldBox).
  function drawn() {
    const out = {};
    for (const s of [...scenes, ...(staged ? [] : [held, leaving])]) if (s) out[s.band.type] = (out[s.band.type] ?? 0) + s.band.count;
    return out;
  }
  const stats = () => ({ scenes: scenes.length, flashes: flashes.length, markers: shown, figures: drawn(), models: bands.models(), crowds: bands.crowds(),
    held: held && { q: held.b.q, k: held.k, px: cam ? held.k * soldierPx(held) : 0, ms: held.ms, box: heldBox() },
    leaving: leaving?.b.q ?? null, teams: drawnTeams(), mark: markParts.state(marked, cam, heightPx) });

  return {
    play, flash, prepare: bands.prepare, addMarker, setMarkersUpTo, pickMarker, active, clear, stats, mark, setStaged, heldBox, setCamera, colorsOf, setTrail,
    // le mesh dei segni delle battaglie (segnalini e marca scelta): si spengono nelle misure del rilievo
    signs: () => [pins, markParts.group],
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
// li sbiadirebbe verso l'arancio; nessuna animazione. Si disegna sopra il rilievo, sotto il segno della battaglia
// scelta.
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
  let points = [], kmPerPx = 0, camera = null, heightPx = 720, seen = true;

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
      m.visible = points.length > 0 && seen;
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
    show(on) {
      seen = on;
      for (const [m] of parts) m.visible = points.length > 0 && seen;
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

// Alone: un velo esagonale con le punte a nord e a sud, dentro il contorno (un disco per le battaglie in mare), appena più
// fitto verso il bordo e sfumato oltre, fino a HALO_KM: opacità di un colore pieno. Disegnato una volta su una tela
// 128 × 128 che copre il quadrato di lato 2 · HALO_KM.
function haloTexture(hex) {
  const n = 128, c = document.createElement("canvas");
  c.width = c.height = n;
  const ctx = c.getContext("2d"), img = ctx.createImageData(n, n);
  const a = Math.sqrt(3) / 2;   // apotema del contorno, in raggi del contorno
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      // punto in raggi del contorno; d = 1 sul contorno (o sul bordo del disco)
      const px = (x + 0.5 - n / 2) / (n / 2) * HALO_KM / HEX_KM, py = (y + 0.5 - n / 2) / (n / 2) * HALO_KM / HEX_KM;
      const d = hex ? Math.max(Math.abs(px), Math.abs(px / 2 + py * a), Math.abs(-px / 2 + py * a)) / a : Math.hypot(px, py);
      const v = (HALO_ALPHA[0] / HALO_ALPHA[1] + (1 - HALO_ALPHA[0] / HALO_ALPHA[1]) * smooth(0.3, 1, d)) * (1 - smooth(0.92, 1.28, d));
      const k = 4 * (y * n + x);
      img.data[k] = img.data[k + 1] = img.data[k + 2] = 255;
      img.data[k + 3] = Math.round(255 * v);
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

// Le parti del segno, in un gruppo che si sposta sul punto della battaglia. Alone, anelli e contorno
// sono stesi sul suolo (surface) e si disegnano dopo il resto della scena salvo le figure, due volte: la parte che la camera
// vede, in un solo strato anche sui pendii ripidi, e più tenue (BEHIND) quella dietro un monte o un modello.
// L'anello fisso e il contorno hanno sotto un bordo scuro, che li stacca anche dalle tinte chiare, e
// si disegnano dopo l'alone: la sua luce non si somma al loro oro.
// Con prefers-reduced-motion niente pulsazione né rotazione: onda e alone restano fermi.
function createMark(pinGeo, surface) {
  const group = new THREE.Group();
  group.visible = false;
  // lay = la stende (drape); show(on) = accesa o spenta; fade(v) = opacità; look(opts) = proprietà dei due materiali
  const lying = (geometry, look, lift, order) => {
    const material = depthFunc => nearer(new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, depthFunc, ...look }), MARK_NEAR_KM);
    const { mesh, lay } = drape(geometry, material(THREE.LessEqualDepth), surface, lift);
    const behind = new THREE.Mesh(geometry, material(THREE.GreaterDepth)), both = [mesh, behind];
    behind.frustumCulled = false;
    for (const m of both) { m.renderOrder = order; group.add(m); }
    const fade = v => { mesh.material.opacity = v; behind.material.opacity = v * BEHIND; };
    fade(look.opacity);
    return { lay, fade, show: (on, hidden = on) => { mesh.visible = on; behind.visible = hidden; }, on: () => mesh.visible,
      look: opts => { for (const m of both) Object.assign(m.material, opts); } };
  };
  const line = (inner, outer, color, opacity, order, hex = false) =>
    lying(flatRing(inner, outer, 192, hex), { color, opacity, toneMapped: false }, 0.12, order);
  const hexShade = line(0.92, 1.03, SHADE, 0.4, 10, true), hexEdge = line(0.95, 1, GOLD, 1, 13, true);
  const shade = line(0.89, 1.03, SHADE, 0.4, 10), ring = line(0.92, 1, GOLD, 1, 13);
  const wave = line(0.95, 1, GOLD, 0.8, 13);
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
  // alone: quadrato steso sul suolo; esagono o disco secondo il punto
  const haloMaps = { hex: haloTexture(true), sea: haloTexture(false) };
  const halo = lying(new THREE.PlaneGeometry(2, 2, 40, 40).rotateX(-Math.PI / 2),
    { map: haloMaps.hex, color: HALO, opacity: HALO_ALPHA[1], toneMapped: false }, 0.14, 12);
  beam.renderOrder = 9;
  group.add(beam, pin);

  const reduce = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  const still = () => !!reduce?.matches;
  let ms = 0, radius = RING_KM, haloKm = HALO_KM, pulse = 1, glow = 1;
  const at = new THREE.Vector3();

  // Chilometri che fanno px pixel sullo schermo alla distanza del punto dalla camera.
  function kmOfPx(camera, heightPx, px) {
    if (!camera) return 0;
    group.getWorldPosition(at);
    return px / heightPx * 2 * camera.position.distanceTo(at) * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  }

  // Mentre la battaglia è in scena il segno è il solo alone, tenue.
  let staged = false, lift = 0;
  function setStaged(on, to) {
    lift = to;
    if (staged === on) return;
    staged = on;
    beam.visible = pin.visible = !on;
    halo.show(true, !on);
    if (on) for (const part of [ring, shade, wave, hexEdge, hexShade]) part.show(false);
    else wave.show(true);
  }

  // Anelli, onda e contorno sul punto m; f = fase dell'onda, null se sta ferma.
  function rings(m, f) {
    // a terra l'anello fisso serve solo da lontano, quando il contorno è troppo piccolo; in mare resta sempre
    const ringOn = !m.hex || radius > RING_KM;
    for (const part of [ring, shade]) { part.show(ringOn); if (ringOn) part.lay(m, radius); }
    wave.lay(m, radius * pulse);
    wave.fade(f === null ? 0.55 : 0.85 * (1 - f));
    for (const part of [hexEdge, hexShade]) { part.show(m.hex); if (m.hex) part.lay(m, HEX_KM); }
  }

  function layout(m, camera, dist, heightPx) {
    radius = Math.max(RING_KM, kmOfPx(camera, heightPx, RING_MIN_PX));
    const f = still() ? null : (ms % PULSE_MS) / PULSE_MS;
    pulse = f === null ? STILL_PULSE : WAVE_FROM + (PULSE_TO - WAVE_FROM) * (1 - (1 - f) ** 2);
    if (!staged) rings(m, f);
    beam.scale.set(BEAM_R * dist, BEAM_H * dist, BEAM_R * dist);
    pin.scale.setScalar(PIN_MARK);
    pin.rotation.y = still() ? 0 : ms / 1000 * 0.9;
    halo.look({ map: m.hex ? haloMaps.hex : haloMaps.sea });
    haloKm = Math.max(HALO_KM, kmOfPx(camera, heightPx, HALO_MIN_PX));
    halo.lay(m, haloKm, lift);
    glow = f === null ? 1 : 1 + HALO_BREATH * Math.sin(f * Math.PI * 2);
    halo.fade(HALO_ALPHA[1] * glow * (staged ? STAGED_HALO : 1));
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
    group.getWorldPosition(at);
    right.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    edge.copy(at).addScaledVector(right, haloKm).project(camera);
    at.project(camera);
    return Math.hypot((edge.x - at.x) * camera.aspect, edge.y - at.y) / 2 * heightPx;
  }

  // Il segno com'è nella scena (per le prove), null se spento.
  function state(m, camera, heightPx) {
    if (!m || !group.visible) return null;
    const { x, y, z } = group.position;
    return { q: m.q, x, y, z, hex: hexEdge.on(), radius, pulse, pulsing: !still(),
      halo: { km: haloKm, px: haloPx(camera, heightPx), glow } };
  }

  return { group, set, setStaged, update, state };
}
