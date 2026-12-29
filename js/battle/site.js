// Il luogo di una battaglia animata: dal punto della battaglia e dalla plancia, il suolo su cui si combatte, l'acqua, la
// copertura e la neve; dove il posto non basta il centro della scena si sposta, e se non basta ancora la scena si riduce.
// Funzione pura. La costa non cambia, e il segno della battaglia resta sul suo punto: si sposta solo la scena.
//
// Misure in metri della scena (site.scale km della plancia per metro), x verso est, z verso sud, dal centro. La quota zero è
// il livello del mare: il gruppo della scena sta in (center[0], 0, center[1]) con scala site.scale.
import { createShores } from "../shores.js";
import { FIELD, FORMS, HULL, TYPES, compose, spots } from "./script.js";
import { clamp, smooth } from "./util.js";

export const SCALE = 0.14;                                 // km della plancia per metro
const SMALLER = [SCALE, 0.12, 0.1, 0.09, 0.08];            // dove non c'è posto; in mare 0,12 vuol dire due navi per lato, da 0,09 una
const ISLET = [0.07, 0.06, 0.05, 0.04, 0.03];              // a terra ancora meno: un'isola può essere larga un chilometro e mezzo
export const FLAT = 45, JOIN = 75;                         // m dal centro: fin dove il suolo è un piano, e da dove è il rilievo vero
export const STEEP = 12, CLIMB = 6;                        // gradi: pendenza massima del piano, e minima dove si tenne un'altura
export const OFFSHORE = 10, INLAND = 6;                    // km: spostamento massimo in mare e a terra
export const SAIL = 12;                                    // m che una nave può fare durante la scena
export const SWING = 40;                                   // gradi di cui può virare, da una parte o dall'altra
export const RETREAT = 4;                                  // m che chi è a terra può fare all'indietro oltre il posto di partenza
const STEP = 0.5;                                          // km fra i posti provati
const EASE = 2, FOLD = 4;                                  // m: dove il pendio dell'altura comincia piano, e quanto è smussata la sua cresta
const LAKE = { half: 19.5, long: 38 };                     // m: mezza larghezza e mezza lunghezza del lago disegnato dalla scena
const BEACH = 0.04;                                        // km di quota disegnata sotto cui, su un'isoletta, si può essere già sull'acqua
const WAVY = 2.6;                                          // m: di quanto la riva dipinta dal campo (field.js) oscilla attorno alla costa disegnata
const BANK = 1.5;                                          // m di riva attorno all'acqua disegnata dalla scena
// La costa disegnata (terra.webp) taglia le tessere e le celle di mare: a queste distanze (km) dal centro di una cella di mare
// si è sulla terra, e dal centro di una di terra si è sull'acqua. Lo controlla pipeline/tests/test_sites.py.
const FROM_SEA = 3.4, FROM_LAND = 2;
const SNOW_M = [2000, 2900];                               // m: la neve comincia e copre tutto, come in suolo.webp (pipeline/relief.py)

const tan = degrees => Math.tan(degrees * Math.PI / 180);

// La plancia come serve qui: board aperta (data.expand), grid = makeGrid(board), surface(x, z) = quota disegnata in km
// (terrain.surfaceAt), coast(x, z, km) = la costa disegnata lì attorno (ground.coastOf), se c'è un'immagine da leggere. lake(x, z, km) = c'è l'acqua di un lago entro km chilometri (al più 4).
export function worldOf(board, grid, surface, coast = null) {
  const shores = createShores(board.lakes, []);
  // I centri delle celle entro km dal punto: di terra (con la loro cella) e di mare
  function cells(x, z, km) {
    const land = [], sea = [], { d, row } = grid;
    for (let k = Math.ceil((z - km) / row); k <= (z + km) / row; k++) {
      const off = (k & 1) * d / 2;
      for (let j = Math.ceil((x - km - off) / d); j <= (x + km - off) / d; j++) {
        const cx = j * d + off, cz = k * row, i = grid.hexAt(cx, cz);
        if (Math.hypot(cx - x, cz - z) <= km) (i < 0 ? sea : land).push([cx, cz, i]);
      }
    }
    return { land, sea };
  }
  const lake = (x, z, km = 0) => shores.near(x, z, km) !== null;
  return { surface, coast, exag: board.exag, side: board.d, cells, lake, sea: (x, z) => grid.hexAt(x, z) < 0,
    cover: i => (board.lake[i] ? -1 : board.cov[i]) };
}

// I punti più lontani che gli angoli dello scafo toccano durante la scena: la nave ferma, o avanzata di SAIL accostando fino a
// SWING gradi da una parte o dall'altra.
function sweep(u) {
  const [half, wide] = HULL[u.type], out = [];
  for (let a = -SWING; a <= SWING; a += SWING / 4) for (const go of [0, 0.5, 1]) for (const run of [0, SAIL]) {
    const [x, z] = along({ ...u, yaw: u.yaw + a * go * Math.PI / 180 }, run, 0), at = { x, z, yaw: u.yaw + a * Math.PI / 180 };
    for (const f of [-half, half]) for (const w of [-wide, wide]) out.push(along(at, f, w));
  }
  return out;
}
// Raggio del campo, m: dentro stanno tutte le figure e le navi, da dove partono a dove possono arrivare. A terra è almeno
// quello del campo del copione, ridotto con la scala.
function radiusOf(units, least) {
  let far = least;
  for (const u of units) {
    if (HULL[u.type]) for (const p of sweep(u)) far = Math.max(far, Math.hypot(...p));
    else if (u.type !== TYPES.AEREO) for (const p of spots(u)) far = Math.max(far, Math.hypot(p.x, p.z) + RETREAT);
  }
  return far;
}
// Il punto f metri avanti e w di fianco all'unità
const along = ({ x, z, yaw }, f, w) => [x + Math.sin(yaw) * f + Math.cos(yaw) * w, z + Math.cos(yaw) * f - Math.sin(yaw) * w];

// Il posto più vicino al punto, a passi di STEP fino a max km, dove sta un campo di raggio km; a pari distanza quello con più
// spazio attorno. sea = si cerca acqua. null se non c'è.
function search({ x, z }, world, km, max, sea) {
  const margin = sea ? FROM_LAND : FROM_SEA, near = world.cells(x, z, max + km + margin), bad = sea ? near.land : near.sea;
  const room = (cx, cz) => bad.reduce((d, [bx, bz]) => Math.min(d, Math.hypot(bx - cx, bz - cz)), Infinity) - margin;
  // Le celle a cui si arriva dal punto di vicina in vicina: la scena non salta dall'altra parte di una penisola o di un golfo.
  // Si può saltare una cella: uno stretto, sulle tessere, può sembrare chiuso.
  const left = (sea ? near.sea : near.land).map(([a, c]) => [a, c, Math.hypot(a - x, c - z)]).filter(c => c[2] <= max + STEP).sort((p, q) => p[2] - q[2]);
  const met = left.splice(0, 1);
  for (const [a, c] of met) for (let q = left.length; q--;) if (Math.hypot(left[q][0] - a, left[q][1] - c) < 1.8 * world.side) met.push(...left.splice(q, 1));
  const joined = (cx, cz) => met.some(([a, c]) => Math.hypot(a - cx, c - cz) <= 0.6 * world.side);
  for (let d = 0; d <= max; d += STEP) {
    let best = null;
    for (let k = 0, n = Math.max(1, Math.ceil(2 * Math.PI * d / STEP)); k < n; k++) {
      const cx = x + d * Math.cos(2 * Math.PI * k / n), cz = z + d * Math.sin(2 * Math.PI * k / n), free = room(cx, cz);
      if (free < km || (best && free <= best.free) || !joined(cx, cz) || (!sea && world.lake(cx, cz, Math.min(4, km)))) continue;
      best = { center: [cx, cz], shift: d, free };
    }
    if (best) return best;
  }
  return null;
}

// Un'isola troppo piccola perché le tessere ne diano la riva: si sta al centro delle sue quote attorno al punto, lontano dall'orlo.
function islet({ x, z }, world) {
  let sum = 0, sx = 0, sz = 0;
  for (let a = -1.25; a <= 1.25; a += 0.25) for (let c = -1.25; c <= 1.25; c += 0.25) {
    const h = world.sea(x + a, z + c) ? 0 : world.surface(x + a, z + c);
    sum += h; sx += h * a; sz += h * c;
  }
  const dx = sum ? sx / sum : 0, dz = sum ? sz / sum : 0;
  return { center: [x + dx, z + dz], shift: Math.hypot(dx, dz) };
}

// Il piano che meglio approssima il rilievo entro FLAT metri: [a, gx, gz], quota a + gx·x + gz·z in metri della scena, e mean, la
// quota media. null se lì attorno non c'è terra.
// La plancia disegna le quote moltiplicate per exag (4), le distanze no: la pendenza della scena è quella vera per exag, e la
// scala, che divide quote e distanze insieme, non la cambia. Il limite di 12° cade quindi a una pendenza vera del 5,3%.
// climb = la fonte dice che si tenne un'altura: la salita si deve vedere, almeno di CLIMB gradi (verso est se il terreno è piatto).
function planeOf([cx, cz], scale, world, climb) {
  const p = [];
  for (let x = -FLAT; x <= FLAT; x += 1.5) for (let z = -FLAT; z <= FLAT; z += 1.5) {
    const wx = cx + x * scale, wz = cz + z * scale;
    if (x * x + z * z <= FLAT * FLAT && !world.sea(wx, wz) && !world.lake(wx, wz)) p.push([x, world.surface(wx, wz) / scale, z]);
  }
  if (!p.length) return null;
  const mean = q => p.reduce((s, v) => s + v[q], 0) / p.length, x0 = mean(0), y0 = mean(1), z0 = mean(2);
  let xx = 0, xz = 0, zz = 0, xy = 0, zy = 0;
  for (const [x, y, z] of p) { const a = x - x0, b = z - z0, h = y - y0; xx += a * a; xz += a * b; zz += b * b; xy += a * h; zy += b * h; }
  const det = xx * zz - xz * xz || 1, fx = (xy * zz - zy * xz) / det, fz = (zy * xx - xy * xz) / det, steep = Math.hypot(fx, fz);
  const even = steep < 1e-6, k = even ? 0 : clamp(1, climb ? tan(CLIMB) / steep : 0, tan(STEEP) / steep);
  const gx = even && climb ? tan(CLIMB) : fx * k, gz = fz * k, a = y0 - gx * x0 - gz * z0;
  return { plane: [Math.max(a, FLAT * Math.hypot(gx, gz)), gx, gz], mean: y0 };   // entro FLAT metri mai sotto il livello del mare
}

// L'acqua che disegna la scena, dalle unità fiume e lago del copione: [{type, x, z, yaw, half, long, bank}], strisce con
// l'asse lungo yaw, mezza larghezza half e mezza lunghezza long; tutt'attorno bank metri di riva.
function poolsOf(units) {
  const boats = units.filter(u => HULL[u.type]);
  return units.filter(u => u.type === TYPES.FIUME || u.type === TYPES.LAGO).map(({ type, x, z, yaw, form }) => {
    // il fiume su cui stanno le navi è largo e lungo quanto serve alla loro formazione
    const around = form === FORMS.ATTORNO, s = Math.sin(yaw), c = Math.cos(yaw), hulls = around ? boats.flatMap(sweep) : [];
    const reach = f => Math.max(...hulls.map(([hx, hz]) => Math.abs(f(hx - x, hz - z)))) + BANK;
    const half = around ? reach((dx, dz) => dx * c - dz * s) : form === FORMS.IN_MEZZO ? FIELD.gap : FIELD.water;
    if (type === TYPES.LAGO) {
      // la riva verso il campo sta dov'è quella di un fiume; l'altra è lontana, oltre ciò che le riprese mostrano
      const d = Math.hypot(x, z), k = (d - FIELD.water + LAKE.half) / d;
      return { type, x: x * k, z: z * k, yaw, ...LAKE, bank: BANK };
    }
    return { type, x, z, yaw, half, long: around ? Math.max(FLAT, reach((dx, dz) => dx * s + dz * c)) : FLAT, bank: BANK };
  });
}
// Il punto (x, z) sull'asse e di traverso dell'acqua disegnata pool: quanti metri è fuori lungo l'uno e l'altro, negativi dentro
const beyond = ({ x: px, z: pz, yaw, half, long }, x, z) => {
  const s = Math.sin(yaw), c = Math.cos(yaw), dx = x - px, dz = z - pz;
  return [Math.abs(dx * c - dz * s) - half, Math.abs(dx * s + dz * c) - long];
};
// Il punto (x, z) sta sull'acqua disegnata pool
export const inPool = (pool, x, z) => beyond(pool, x, z).every(d => d <= 0);
// Metri dal punto alla riva esterna dell'acqua disegnata più vicina; 0 sull'acqua e sulla riva, Infinity senza acqua
const ashore = (pools, x, z) => Math.min(Infinity, ...pools.map(p => Math.hypot(...beyond(p, x, z).map(d => Math.max(0, d - p.bank)))));

// Il pendio dell'altura dove c'è anche l'acqua disegnata: quanti metri il punto sta sopra l'acqua. Il campo è in piano dal lato di
// chi attacca e lungo la riva; da lì sale verso top (l'unità altura), a STEEP gradi: la salita comincia solo dopo la riva, e più
// dolce chi tiene l'altura sarebbe quasi alla pari. Le distanze da una retta e dall'acqua crescono al più di un metro per metro, e
// così la minore delle due, smussata: il pendio non supera mai STEEP.
const hillOf = (top, pools) => (x, z) => {
  const up = -x * Math.sin(top.yaw) - z * Math.cos(top.yaw), dry = ashore(pools, x, z), h = Math.max(0, 1 - Math.abs(up - dry) / FOLD);
  const d = Math.min(up, dry) - h * h * FOLD / 4;
  return tan(STEEP) * (d <= 0 ? 0 : d < EASE ? d * d / (2 * EASE) : d - EASE / 2);
};

// b = battaglia di battles.json, world = worldOf(…). Restituisce:
// center = punto della plancia [x, z] in cui sta l'origine della scena; shift = km fra il punto della battaglia e il centro;
// scale = km per metro; radius = raggio in m, dal centro, che le figure e le navi hanno libero: tutta terra o tutta acqua;
// ground(x, z) → [a, gx, gz], il piano del suolo in quel punto (sulle navi è il livello dell'acqua): fino a FLAT metri un piano
// solo, in piano dove la scena disegna l'acqua, salvo che ci sia anche un'altura: allora dalla riva sale verso chi la tiene;
// rise = [gx, gz], direzione in cui sale il rilievo attorno: la legge compose per mettere sull'altura chi la tiene; la pendenza
// della scena la danno ground e slope;
// water(x, z) = c'è l'acqua della plancia o quella disegnata dalla scena; pools = quella disegnata (poolsOf);
// dry(x, z, room) = terra asciutta anche per come la costa è disegnata, con room metri attorno: lì può crescere qualcosa;
// ripe = si sa che la battaglia è di giugno o luglio, quando il grano è maturo;
// cover = copertura prevalente del campo, come board.cov, −1 in mare; snow = quanto è coperto di neve, 0–1;
// slope = pendenza del suolo in gradi, la massima.
// Il centro si raggiunge dal punto della battaglia restando sulla terra, o sull'acqua: la scena non passa dall'altra parte di una
// penisola o di un golfo, anche se lì il posto è più vicino. Se il posto non c'è è un errore, col nome della battaglia.
export function siteOf(b, world) {
  const naval = b.kind === "naval", river = naval && b.scene.items.includes("fiume"), sea = naval && !river;
  const fail = what => { throw new Error(`${b.name} (${b.q}): ${what}`); };
  const unitsAt = (scale, rise) => compose(b, { scale, rise }, { level: "alto" }).units;
  let scale, radius, found = river ? { center: [b.x, b.z], shift: 0 } : null;
  for (const s of river ? [SCALE] : sea ? SMALLER : [...SMALLER, ...ISLET]) {
    scale = s;
    radius = radiusOf(unitsAt(s, [0, 0]), naval ? 0 : FIELD.radius * s / SCALE);
    found ??= search(b, world, radius * s, sea ? OFFSHORE : INLAND, sea);
    if (found) break;
  }
  if (!found && sea) fail(`entro ${OFFSHORE} km non c'è acqua per le navi`);
  found ??= islet(b, world);
  const { center, shift } = found, [cx, cz] = center;

  const { plane: slant, mean } = sea ? { plane: [0, 0, 0], mean: 0 } : planeOf(center, scale, world, b.scene.items.some(i => i.startsWith("altura"))) ?? fail("attorno al punto non c'è terra");
  const rise = slant.slice(1), units = unitsAt(scale, rise), pools = poolsOf(units), top = units.find(u => u.type === TYPES.ALTURA);
  const plane = pools.length ? [mean, 0, 0] : slant, hill = pools.length && top ? hillOf(top, pools) : null;
  const real = (x, z) => world.surface(cx + x * scale, cz + z * scale) / scale;
  // Fuori dai FLAT metri, e dall'acqua disegnata che ne esce agli angoli, il suolo passa al rilievo vero, che comincia a JOIN
  const height = (x, z) => {
    const r = Math.hypot(x, z), out = Math.min(r - FLAT, ashore(pools, x, z)), w = r >= JOIN ? 1 : out <= 0 ? 0 : smooth(0, 1, out / (out + JOIN - r));
    const flat = plane[0] + plane[1] * x + plane[2] * z + (hill?.(x, z) ?? 0);
    return w ? flat + (real(x, z) - flat) * w : flat;
  };
  function ground(x, z) {
    if (sea || (!hill && Math.hypot(x, z) <= FLAT) || ashore(pools, x, z) === 0) return plane;
    const e = 0.5, y = height(x, z), gx = (height(x + e, z) - height(x - e, z)) / (2 * e), gz = (height(x, z + e) - height(x, z - e)) / (2 * e);
    return [y - gx * x - gz * z, gx, gz];
  }

  function water(x, z) {
    const wx = cx + x * scale, wz = cz + z * scale;
    return world.sea(wx, wz) || world.lake(wx, wz) || pools.some(p => inPool(p, x, z));
  }

  // Un'isoletta è tutta entro FROM_SEA dal mare: lì decide la costa disegnata o, senza, il rilievo, che sull'acqua è a zero
  const small = scale < SMALLER.at(-1), shore = small && !sea && world.cells(cx, cz, FROM_SEA).sea.length ? world.coast?.(cx, cz, JOIN * scale) : null;
  function dry(x, z, room = 0) {
    const wx = cx + x * scale, wz = cz + z * scale, km = room * scale;
    if (ashore(pools, x, z) <= room || world.lake(wx, wz, km)) return false;
    if (shore) return !world.sea(wx, wz) && shore(wx, wz) > (WAVY + room) * scale;
    if (!small) return !world.cells(wx, wz, FROM_SEA + km).sea.length;
    return [[0, 0], [km, 0], [-km, 0], [0, km], [0, -km]].every(([a, c]) => !world.sea(wx + a, wz + c) && world.surface(wx + a, wz + c) > BEACH);
  }

  const votes = Array(6).fill(0);
  if (!sea) for (const [, , i] of world.cells(cx, cz, FIELD.radius * SCALE).land) if (world.cover(i) >= 0) votes[world.cover(i)]++;
  const cover = sea ? -1 : votes.indexOf(Math.max(...votes)), metres = mean * scale / world.exag * 1000;
  return { center, shift, scale, radius, ground, rise, water, dry, pools, cover, ripe: b.prec !== "year" && [6, 7].includes(b.ymd?.[1]), snow: clamp((metres - SNOW_M[0]) / (SNOW_M[1] - SNOW_M[0])),
    slope: hill ? STEEP : Math.atan(Math.hypot(plane[1], plane[2])) * 180 / Math.PI };
}
