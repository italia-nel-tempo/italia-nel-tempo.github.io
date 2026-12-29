// L'inquadratura di una scena, dentro il riquadro che scheda e comandi lasciano libero. Il totale, all'inizio e nel finale, tiene
// tutte le unità in azione e la parte del campo che il copione vuole in vista; in mezzo, a terra e negli assedi, il primo piano sta
// sul gruppo più fitto della mischia, largo quanto dice il copione. Per mare è sempre un totale. Le posizioni si leggono in
// anticipo da una prova della recita, che è sempre la stessa: così la ripresa si muove prima di chi la guida, e senza scatti.
// Solo calcolo, in metri della scena.
import { CREW, END, HULL, TYPES as T, spots } from "./script.js";
import { clamp, lerp, smooth } from "./util.js";

const TAN = Math.tan(21 * Math.PI / 180);                  // metà dell'apertura verticale di SCENE_FOV
const STEP = 1 / 60, EVERY = 0.25, LAST = END / EVERY;     // s: passo della recita, e fra una posizione letta e l'altra
const MOVED = 0.15, BUSY = ["slash", "thrust", "parry", "fire", "hit", "climb"];   // in azione: chi si sposta di tanti metri fra due letture, o combatte: questi stati
const SPOT = 0.28, WIDEST = 6;                             // raggio della parte di campo sempre in vista, in frazioni della larghezza chiesta dal copione, e al più in m
const SOON = 9;                                            // letture: con tanto anticipo si inquadra chi sta per muoversi
const NEAREST = 4;                                         // figure di ogni schieramento sempre in vista, anche ferme: le più vicine al centro della ripresa
const TALL = 2.2, MAST = 0.85, RAM = 1.2;                  // m: una figura in piedi; altezza degli alberi e punta dello sperone, in frazioni di mezzo scafo
// blend = s su cui si sfuma il movimento della ripresa; ahead = letture prima e dopo che ne tengono conto, più di blend; inside = quanta
// parte del riquadro si usa. Le navi si muovono piano, e si possono stringere di più.
const LAND = { blend: 1.25, ahead: 6, inside: 0.95 }, SEA = { blend: 0.75, ahead: 4, inside: 0.98 };
const LEAST = 8;                                           // m: altezza del quadro al punto guardato, la più piccola
// Il primo piano
const CLOSER = [2.5, 4], WIDER = [7, 8.5];               // s: quando ci si avvicina, e quando si torna al totale
const LOW = 0.62, UPRIGHT = 0.86;                          // altezza da tenere in vista, in frazioni della larghezza; quanto si stringe in una finestra alta
const GROUP = 0.2;                                         // raggio del gruppo, in frazioni della larghezza
const CHEST = 1;                                           // m: altezza a cui si mira
const MELEE = ["slash", "thrust", "parry", "hit", "climb"];
const FIRING = 0.25, MOVING = 0.1, STANDING = 0.03;        // quanto conta chi spara, chi si sposta e chi sta fermo, accanto a uno che è nella mischia
const LASTS = 3;                                           // letture: combatte ancora, o già, chi lo fa a tanta distanza da adesso
const PACE = 0.5, HOME = 0.08;                             // quanto costa al fuoco, in uomini, spostarsi di 1 m fra due letture; e in un assedio stare a 1 m dal punto attaccato, in parti del gruppo più fitto
// Negli assedi: altezza delle mura da tenere in vista e fin dove, a destra e a sinistra del punto attaccato, m; a quanti gradi dalla
// perpendicolare alla cinta si mette la ripresa nel totale d'inizio e poi, e quanto di quell'angolo segue ancora il copione (0–1); quanto è alta una macchina, e quanto dietro al trabucco stanno i serventi, m
const RAMPART = 5.6, ALONG = 4.9, FACING = [44, 22], DRIFT = 0.25, MACHINE = 4, SERVERS = 3.5;
const WALLS = [T.MURA_ANTICHE, T.MURA_MEDIEVALI, T.MURA_MODERNE], ENGINES = [T.ARIETE, T.TRABUCCO, T.CANNONE_ASSEDIO];
const RAD = Math.PI / 180, AROUND = Array.from({ length: 8 }, (_, k) => [Math.cos(k * Math.PI / 4), Math.sin(k * Math.PI / 4)]);

// Gli aerei passano sopra e i marinai stanno sulle loro navi: la ripresa non li segue.
const followed = p => p.type !== T.AEREO && p.type !== T.EQUIPAGGIO;
// Dell'esultanza non si seguono i serventi dei pezzi, che stanno lontani.
const fights = p => BUSY.includes(p.state) || (p.state === "cheer" && CREW[p.type] === undefined);
const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
// La figura p è in azione se da before (la stessa, EVERY s prima) si è spostata o se combatte o esulta; le navi lo sono sempre.
const acting = (p, before) => followed(p) && (Boolean(HULL[p.type]) || fights(p) || (!!before && far(p, before) > MOVED));
// I punti [x, y, z] che una figura o una nave occupa
function extent({ type, x, y, z, yaw }) {
  if (!HULL[type]) return [[x, y, z], [x, y + TALL, z]];
  const [half, wide] = HULL[type], s = Math.sin(yaw), c = Math.cos(yaw), at = (f, w, up) => [x + s * f + c * w, y + up, z + c * f - s * w];
  return [at(half * RAM, 0, 0), ...[-1, 1].flatMap(f => [-1, 1].map(side => at(half * f, wide * side, 0))), at(0, 0, half * MAST)];
}

// Dove sta il gruppo più fitto a ogni lettura: un cammino su una griglia di un metro, che vale quanti combattono entro r(k) metri e
// costa quanto si sposta. siege = {side: chi difende le mura, x, z: il punto attaccato}, da cui non ci si allontana, o null: contano gli
// assalitori, e dei difensori chi è nella mischia.
function focusOf(read, r, siege) {
  const lately = (k, n, states) => read.slice(Math.max(0, k - LASTS), k + LASTS + 1).some(f => states.includes(f[n].state));
  const worth = (p, k, n) => (lately(k, n, MELEE) ? 1 : p.side === siege?.side ? 0 : lately(k, n, ["fire"]) ? FIRING : k && far(p, read[k - 1][n]) > MOVED ? MOVING : STANDING);
  const fighting = read.map((figures, k) => figures.map((p, n) => ({ x: p.x, z: p.z, w: p.alive && followed(p) && p.side >= 0 ? worth(p, k, n) : 0 })).filter(p => p.w));
  const all = fighting.flat(), low = name => Math.floor(Math.min(...all.map(p => p[name]))), high = name => Math.ceil(Math.max(...all.map(p => p[name])));
  const x0 = low("x"), z0 = low("z"), nx = high("x") - x0 + 1, nz = high("z") - z0 + 1, from = [];
  let best = new Float64Array(nx * nz);
  fighting.forEach((list, k) => {
    const heat = new Float64Array(nx * nz), R = r(k), next = new Float64Array(nx * nz), back = new Int32Array(nx * nz);
    for (const p of list) for (let j = Math.max(0, Math.ceil(p.z - R) - z0); j <= Math.min(nz - 1, Math.floor(p.z + R) - z0); j++) for (let i = Math.max(0, Math.ceil(p.x - R) - x0); i <= Math.min(nx - 1, Math.floor(p.x + R) - x0); i++) {
      heat[j * nx + i] += p.w * Math.max(0, 1 - ((x0 + i - p.x) ** 2 + (z0 + j - p.z) ** 2) / (R * R));
    }
    const top = Math.max(...heat);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      let most = -Infinity;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (i + di < 0 || i + di >= nx || j + dj < 0 || j + dj >= nz) continue;
        const n = (j + dj) * nx + i + di, v = best[n] - PACE * (di * di + dj * dj);
        if (v > most) { most = v; back[j * nx + i] = n; }
      }
      next[j * nx + i] = most + heat[j * nx + i] - (siege ? HOME * top * Math.hypot(x0 + i - siege.x, z0 + j - siege.z) : 0);
    }
    best = next;
    from.push(back);
  });
  const path = [];
  for (let k = read.length - 1, n = best.indexOf(Math.max(...best)); k >= 0; n = from[k--][n]) path[k] = { x: x0 + n % nx, z: z0 + Math.floor(n / nx) };
  return path;
}

// La ripresa della recita show del copione script sul luogo site. at(t, w, h, aspect) dà la vista {x, z, dist,
// polar, azimuth} all'istante t in un riquadro largo w e alto h, in frazioni dell'altezza di una finestra di proporzioni aspect: il
// punto guardato sta al centro del riquadro.
export function createFraming(show, site, script) {
  const wall = script.units.find(u => u.side >= 0 && WALLS.includes(u.type)) ?? null;      // la cinta attaccata
  const S = show.shots, seen = [], height = (x, z) => { const [a, gx, gz] = site.ground(x, z); return a + gx * x + gz * z; };
  // le mura si guardano di tre quarti, sempre da sud e da fuori: così fanno da fondo e non da quinta
  const facing = wall && Math.atan2(Math.sin(wall.yaw), Math.cos(wall.yaw)) / RAD;
  function shot(t) {
    const k = Math.max(0, S.findLastIndex(s => s.t <= t)), a = S[k], b = S[Math.min(k + 1, S.length - 1)], u = b.t > a.t ? smooth(0, 1, (t - a.t) / (b.t - a.t)) : 0;
    const v = Object.fromEntries(["x", "z", "wide", "polar", "azimuth"].map(name => [name, lerp(a[name], b[name], u)]));
    if (wall) v.azimuth = facing - Math.sign(facing) * lerp(...FACING, smooth(CLOSER[0], CLOSER[1] + 1, t)) + (v.azimuth - S[0].azimuth) * DRIFT;
    return v;
  }
  // La prova: a ogni lettura dove sta ognuno. Lascia la recita all'istante zero.
  const read = [];
  show.reset();
  for (let k = 0; k <= LAST; k++) {
    while (show.now() < k * EVERY - 1e-6) show.step(STEP);
    read.push(show.stats().figures);
  }
  show.reset();
  // I punti da tenere nel riquadro: chi è in azione o sta per entrarci, i più vicini dei due schieramenti, la parte di campo
  const busy = read.map((figures, k) => figures.map((p, n) => acting(p, read[k - 1]?.[n])));
  read.forEach((figures, k) => {
    const { x, z, wide } = shot(k * EVERY), r = Math.min(WIDEST, wide * SPOT), off = p => Math.hypot(p.x - x, p.z - z);
    const soon = figures.filter((p, n) => busy.slice(k, k + SOON + 1).some(b => b[n]));
    const close = [0, 1].flatMap(side => figures.filter(p => p.side === side && p.alive && followed(p)).sort((a, b) => off(a) - off(b)).slice(0, NEAREST));
    seen.push([...[...soon, ...close].flatMap(extent), ...AROUND.map(([c, s]) => [x + c * r, height(x, z), z + s * r])]);
  });

  // all'inizio di un assedio anche la macchina, coi suoi serventi
  const engines = wall ? script.units.filter(u => ENGINES.includes(u.type)).flatMap(u => spots(u).flatMap(p => (u.type === T.TRABUCCO ? [0, SERVERS] : [0]).map(d => [p.x - Math.sin(u.yaw) * d, p.z - Math.cos(u.yaw) * d])))
    .flatMap(([x, z]) => [0, MACHINE].map(up => [x, height(x, z) + up, z])) : [];

  // Il primo piano: il gruppo si legge solo nei secondi che lo mostrano, più quelli su cui si sfuma
  const sea = read[0].some(p => HULL[p.type]), { blend, ahead, inside } = sea ? SEA : LAND, start = Math.floor((CLOSER[0] - blend) / EVERY), end = Math.min(LAST, Math.ceil((WIDER[1] + blend) / EVERY));
  const path = sea ? null : focusOf(read.slice(start, end + 1), k => shot((start + k) * EVERY).wide * GROUP, wall && { ...shot((CLOSER[1] + WIDER[0]) / 2), side: wall.side });
  const ramparts = wall ? [-ALONG, ALONG].flatMap(w => [0, RAMPART].map(up => { const x = wall.x + Math.cos(wall.yaw) * w, z = wall.z - Math.sin(wall.yaw) * w; return [x, height(x, z) + up, z]; })) : [];
  // La media su blend secondi attorno a t di ciò che value(k) dà a ogni lettura fra first e last
  function mean(t, first, last, value) {
    const out = [0, 0, 0];
    let sum = 0;
    for (let k = Math.max(first, Math.ceil((t - blend) / EVERY)); k <= Math.min(last, (t + blend) / EVERY); k++) {
      const m = Math.cos((k * EVERY - t) / blend * Math.PI / 2) ** 2;
      value(k).forEach((v, c) => { out[c] += m * v; });
      sum += m;
    }
    return out.map(v => v / sum);
  }

  return function at(t, w, h, aspect) {
    const { wide, polar, azimuth } = shot(t), sa = Math.sin(azimuth * RAD), ca = Math.cos(azimuth * RAD), sp = Math.sin(polar * RAD), cp = Math.cos(polar * RAD);
    const tx = w * TAN * inside, ty = h * TAN * inside;
    // Gli assi della camera: r a destra, u in alto, f in avanti. Un punto sta nel riquadro se r e u distano dalla camera al più tx e ty
    // volte la distanza in avanti: di un gruppo di punti bastano gli estremi, col punto più lontano e il più vicino.
    const axes = ([x, y, z]) => [x * ca - z * sa, y * sp - (x * sa + z * ca) * cp, -(x * sa + z * ca) * sp - y * cp];
    const none = () => [-Infinity, Infinity, -Infinity, Infinity, -Infinity, Infinity], join = (e, o) => { for (let c = 0; c < 6; c++) e[c] = c % 2 ? Math.min(e[c], o[c]) : Math.max(e[c], o[c]); };
    const ends = points => points.reduce((e, p) => { const [r, u, f] = axes(p); join(e, [r - tx * f, r + tx * f, u - ty * f, u + ty * f, f, f]); return e; }, none());
    const nearest = e => Math.min((e[1] - e[0]) / (2 * tx), (e[3] - e[2]) / (2 * ty));      // fin dove la camera può avanzare
    // Quanto dista il suolo dalla camera eye lungo l'asse, e dove
    function floor([r, u, f]) {
      const x = r * ca - u * cp * sa - f * sp * sa, y = u * sp - f * cp, z = -r * sa - u * cp * ca - f * sp * ca;
      let dist = y / cp;
      for (let k = 0; k < 5; k++) dist = (y - height(x - dist * sp * sa, z - dist * sp * ca)) / cp;
      return { x: x - dist * sp * sa, z: z - dist * sp * ca, dist };
    }

    // Il totale: la camera più vicina che tiene dentro tutto ciò che accade attorno a ogni lettura; la media di più letture è dentro anche lei
    function whole() {
      const all = [];
      const eye = mean(t, 0, LAST, k => {
        const e = none();
        for (let j = Math.max(0, k - ahead); j <= Math.min(LAST, k + ahead); j++) join(e, all[j] ??= ends(j * EVERY <= CLOSER[0] ? [...seen[j], ...engines] : seen[j]));
        // in altezza l'agio che resta si divide in parti uguali sullo schermo, dove le cose vicine sono più grandi
        const f = nearest(e), far = e[4] - f, close = e[5] - f;
        return [(e[0] + e[1]) / 2, (e[2] + e[3]) / 2 + ((e[3] - e[2]) / 2 - ty * f) * (far - close) / (far + close), f];
      });
      eye[2] -= Math.max(0, LEAST / (2 * TAN * h) - floor(eye).dist);
      return eye;
    }
    // Il primo piano: il fuoco al centro, alla distanza che mostra nella finestra intera la larghezza del copione; più lontano solo se il gruppo, o
    // il tratto attaccato delle mura, non ci sta
    function group() {
      const [x, z] = mean(t, start, end, k => [path[k - start].x, path[k - start].z]), y = height(x, z), r = wide * GROUP;
      const e = ends([...AROUND.flatMap(([c, s]) => [0, TALL].map(up => [x + c * r, y + up, z + s * r])), ...ramparts]);
      const aim = axes([x, y + CHEST, z]), room = wide * (aspect < 0.8 ? UPRIGHT : 1), f = Math.min(nearest(e), aim[2] + CHEST * cp - Math.max(room / aspect, room * LOW) / (2 * TAN));
      return [clamp(aim[0], e[0] + tx * f, e[1] - tx * f), clamp(aim[1], e[2] + ty * f, e[3] - ty * f), f];
    }
    const near = path ? smooth(...CLOSER, t) * (1 - smooth(...WIDER, t)) : 0;
    let eye = near < 1 ? whole() : group();
    if (near > 0 && near < 1) {
      // si passa dall'uno all'altro avvicinandosi sempre dello stesso tanto
      const a = eye, b = group(), from = floor(a).dist, to = floor(b).dist, k = Math.abs(from / to - 1) < 0.01 ? near : (from - from * (to / from) ** near) / (from - to);
      eye = a.map((v, c) => lerp(v, b[c], k));
    }
    return { ...floor(eye), polar, azimuth };
  };
}
