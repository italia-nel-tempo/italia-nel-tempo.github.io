// Posto dei modelli delle meraviglie sul rilievo. Un'opera sta nel suo punto; si sposta, mai oltre REACH_KM, quando sotto la
// sua impronta il suolo ha un dislivello di oltre STEEP_KM, quando il rilievo la copre per oltre un quinto, quando sta
// troppo vicina a una città o a un'altra opera o quando ha addosso il segnalino di una battaglia; se ha un fiume entro
// MODEL_R dal suo punto, cerca prima fra i posti dove un fiume le passa sotto. La vista è sempre quella della sua scheda: da sud, inclinata di START_POLAR.
// Un traforo (mouth) sta dentro il versante: la base posa sul suolo davanti al portale e il resto del modello entra nel monte.
// Modulo puro: le forme arrivano come triangoli, il suolo come funzione.

export const MODEL_R = 1.4;      // km: massima distanza orizzontale di un modello dal suo centro
export const SPACING_KM = 1.3;   // distanza minima fra i centri di due opere, o di un'opera e di una città (V7.4)
export const REACH_KM = 6;       // un'opera non si allontana di più dal suo punto
export const STEEP_KM = 1;       // dislivello disegnato sotto l'impronta oltre il quale l'opera cerca un posto piano
export const FAR_KM = 2;        // oltre questa distanza dal suo punto un'opera prova a scambiare il posto con una vicina
export const COVERED = 0.2;      // quota del modello che il rilievo può coprire
export const BURIED = 0.3;       // lo stesso per un traforo, contando anche ciò che sta dentro il versante; il portale resta scoperto
export const SOCLE = 1 / 3;      // altezza dello zoccolo di un traforo, in parti di quella del modello, oltre la quale cerca un posto migliore
const NEAR_KM = REACH_KM + SPACING_KM;   // più in là un'opera non arriva, nemmeno con la sua impronta
const STEP_KM = 0.5;             // passo dei posti provati
const SAME_KM = 0.4, RISE_KM = 2;   // stesso fondovalle o versante: fra il punto e il posto il suolo non esce di più dalle quote dei due, che non distano di più
const FLAT_KM = 0.25;            // un posto un po' meno piano del migliore, entro tanto, vince se è più vicino
const BRIDGED = 0.25;            // parte dell'impronta di un ponte, attorno al centro, in cui deve passare il fiume
const CELL_KM = 0.16;            // lato delle celle in cui si divide la sagoma di un modello
const FAR_CELLS = 200;           // sagome così lontane sullo schermo non si toccano
const SIGHT_KM = 12, SIGHT_STEP = 0.4;   // fin dove il rilievo verso la camera può coprire un modello, e passo della ricerca
const EDGE_STEP = 0.1;           // km: passo lungo il contorno dell'impronta
const AROUND = Array.from({ length: 24 }, (_, k) => [MODEL_R * Math.cos(k * Math.PI / 12), MODEL_R * Math.sin(k * Math.PI / 12)]);

// Il suolo come serve qui: surface(x, z) = quota disegnata in km; vertices(x, z, km) = vertici della maglia delle tessere
// attorno a un punto, [[x, z], …]; dry(x, z) = vero sulla terra d'Italia, fuori dai laghi; rivers = tratti dei fiumi di
// board.rivers, [[ax, az, bx, bz], …].
export function groundOf(board, grid, surface) {
  function vertices(x, z, km) {
    const i = grid.hexAt(x, z), near = i >= 0 ? i : grid.nearest(x, z, km + board.d);
    return near < 0 ? [] : grid.within(near, km + 2 * board.d).flatMap(t => [grid.center(t), ...grid.corners(t)]);
  }
  function dry(x, z) {
    const i = grid.hexAt(x, z);
    return grid.isTile(i) && !board.lake[i];
  }
  const rivers = board.rivers.flatMap(([, line]) =>
    Array.from({ length: line.length / 2 - 1 }, (_, k) => line.slice(2 * k, 2 * k + 4)));
  return { surface, vertices, dry, rivers };
}

// Tessere col centro sotto l'impronta outline posata in (x, z).
export function tilesUnder(grid, outline, x, z) {
  const i = grid.hexAt(x, z), near = i >= 0 ? i : grid.nearest(x, z, 2 * MODEL_R);
  return near < 0 ? [] : grid.within(near, 3 * MODEL_R).filter(t => { const [cx, cz] = grid.center(t); return inside(outline, cx - x, cz - z); });
}

// Vero se uno dei tratti rivers passa sotto il contorno convesso outline posato in (x, z).
export function riverUnder(rivers, outline, x, z) {
  const far = Math.max(...outline.map(([a, b]) => Math.hypot(a, b)));
  return rivers.some(([ax, az, bx, bz]) => {
    if (Math.min(ax, bx) > x + far || Math.max(ax, bx) < x - far || Math.min(az, bz) > z + far || Math.max(az, bz) < z - far) return false;
    let from = 0, to = 1;                                   // la parte del tratto dentro il contorno, lato per lato
    outline.forEach(([px, pz], k) => {
      const [qx, qz] = outline[(k + 1) % outline.length], ex = qx - px, ez = qz - pz;
      const at = ex * (az - z - pz) - ez * (ax - x - px), slope = ex * (bz - az) - ez * (bx - ax);
      if (slope > 0) from = Math.max(from, -at / slope);
      else if (slope < 0) to = Math.min(to, -at / slope);
      else if (at < 0) to = -1;
    });
    return from <= to;
  });
}

// Contorno convesso dei punti [[x, z], …], in senso antiorario.
export function hull(points) {
  const ends = new Map();                    // per ogni x bastano i due punti estremi: gli altri non stanno sul contorno
  for (const [x, z] of points) {
    const e = ends.get(x);
    if (!e) ends.set(x, [z, z]);
    else if (z < e[0]) e[0] = z;
    else if (z > e[1]) e[1] = z;
  }
  const sorted = [...ends].sort((a, b) => a[0] - b[0]).flatMap(([x, [a, b]]) => (a < b ? [[x, a], [x, b]] : [[x, a]]));
  const half = list => {
    const out = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 1e-9) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

// Vero se il punto sta dentro il contorno convesso ring, allargato di km.
export function inside(ring, x, z, km = 0) {
  return ring.every(([ax, az], k) => {
    const [bx, bz] = ring[(k + 1) % ring.length];
    return (bx - ax) * (z - az) - (bz - az) * (x - ax) >= -1e-9 - (km && km * Math.hypot(bx - ax, bz - az));
  });
}

// Forma di un modello dai suoi triangoli (positions = x, y, z di ogni vertice, uno dopo l'altro; base a y = 0), vista
// con la camera inclinata di polar: outline = contorno dell'impronta; front = per ogni cella della sagoma il punto del
// modello che la camera vede, [x, y, z, colonna, riga]; cells = le celle della sagoma, allargata di una per lato.
const key = (c, r) => (c + 512) * 1024 + r + 512;
export function shapeOf(positions, polar) {
  const sp = Math.sin(polar), cp = Math.cos(polar), points = [], seen = new Map();
  for (let v = 0; v < positions.length; v += 3) points.push([positions[v], positions[v + 2]]);
  const at = v => {
    const [x, y, z] = [positions[v], positions[v + 1], positions[v + 2]];
    return [x / CELL_KM, (y * sp - z * cp) / CELL_KM, y * cp + z * sp];      // colonna, riga, vicinanza alla camera
  };
  for (let v = 0; v < positions.length; v += 9) {
    const [a, b, c] = [at(v), at(v + 3), at(v + 6)], det = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(det) < 1e-9) continue;
    const span = k => [Math.ceil(Math.min(a[k], b[k], c[k])), Math.floor(Math.max(a[k], b[k], c[k]))];
    const [c0, c1] = span(0), [r0, r1] = span(1);
    for (let col = c0; col <= c1; col++) {
      for (let row = r0; row <= r1; row++) {
        const s = ((col - a[0]) * (c[1] - a[1]) - (row - a[1]) * (c[0] - a[0])) / det;
        const t = ((b[0] - a[0]) * (row - a[1]) - (b[1] - a[1]) * (col - a[0])) / det;
        if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue;
        const near = a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2]), was = seen.get(key(col, row));
        if (was && was.near >= near) continue;
        const mix = q => positions[v + q] + s * (positions[v + 3 + q] - positions[v + q]) + t * (positions[v + 6 + q] - positions[v + q]);
        seen.set(key(col, row), { near, point: [col * CELL_KM, mix(1), mix(2), col, row] });
      }
    }
  }
  const front = [...seen.values()].map(s => s.point), cells = new Set();
  for (const [, , , col, row] of front) for (let c = -1; c <= 1; c++) for (let r = -1; r <= 1; r++) cells.add(key(col + c, row + r));
  return { outline: hull(points), front, cells };
}

// Suolo sotto l'impronta outline (km attorno a x, z): [quota più bassa, quota più alta]. Ogni faccia del terreno è piana,
// quindi bastano i suoi vertici dentro l'impronta e i punti del contorno. Oltre il dislivello limit smette di cercare.
export function groundUnder({ surface, vertices }, outline, x, z, limit = Infinity) {
  let low = Infinity, high = -Infinity;
  const see = y => { low = Math.min(low, y); high = Math.max(high, y); };
  const far = Math.max(...outline.map(([a, b]) => Math.hypot(a, b)));
  if (inside(outline, 0, 0)) see(surface(x, z));
  for (const [vx, vz] of vertices(x, z, far)) if (inside(outline, vx - x, vz - z)) see(surface(vx, vz));
  for (const [k, [ax, az]] of outline.entries()) {
    if (high - low > limit) break;
    const [bx, bz] = outline[(k + 1) % outline.length], parts = Math.ceil(Math.hypot(bx - ax, bz - az) / EDGE_STEP);
    for (let q = 0; q < parts; q++) see(surface(x + ax + (bx - ax) * q / parts, z + az + (bz - az) * q / parts));
  }
  return [low, high];
}

// Vero se il punto [px, py, pz] di una forma, con la base alla quota y e nel punto (x, z), sta dentro il suolo.
const buried = (surface, [px, py, pz], x, y, z) => surface(x + px, z + pz) > y + py;
// Quota della forma che sta dentro il suolo.
export const buriedShare = (surface, { front }, x, y, z) => front.filter(p => buried(surface, p, x, y, z)).length / front.length;

// Quota della forma, con la base alla quota y e nel punto (x, z), che il rilievo nasconde alla camera; con sunk = true conta
// anche ciò che, pur in vista, sta dentro il suolo. I punti di una colonna guardano lungo la stessa retta: per ognuna si
// cammina una volta sola sul rilievo, dal lato della camera.
export function hiddenShare(surface, shape, x, y, z, polar, sunk = false) {
  const slope = 1 / Math.tan(polar), columns = new Map();   // km di salita dello sguardo per ogni km verso la camera
  for (const point of shape.front) columns.set(point[0], [...(columns.get(point[0]) ?? []), point]);
  let n = 0;
  for (const [px, points] of columns) {
    points.sort((a, b) => b[2] - a[2]);
    let at = points[0][2] + SIGHT_KM, top = -Infinity;      // top = il punto del rilievo che sale più in alto verso lo sguardo
    for (const point of points) {
      const [, py, pz] = point;
      for (; at >= pz + SIGHT_STEP; at -= SIGHT_STEP) top = Math.max(top, surface(x + px, z + at) - at * slope);
      if (top > y + py - pz * slope || (sunk && buried(surface, point, x, y, z))) n++;
    }
  }
  return n / shape.front.length;
}

// Vero se le sagome di a e b, {x, y, z, shape}, si toccano sullo schermo: una coprirebbe l'altra.
export function overlap(a, b, polar) {
  const sp = Math.sin(polar), cp = Math.cos(polar);
  const dc = Math.round((a.x - b.x) / CELL_KM), dr = Math.round(((a.y - b.y) * sp - (a.z - b.z) * cp) / CELL_KM);
  if (Math.abs(dc) > FAR_CELLS || Math.abs(dr) > FAR_CELLS) return false;
  return a.shape.front.some(([, , , col, row]) => b.shape.cells.has(key(col + dc, row + dr)));
}

const OFFSETS = [];
for (let i = -REACH_KM / STEP_KM; i <= REACH_KM / STEP_KM; i++) {
  for (let j = -REACH_KM / STEP_KM; j <= REACH_KM / STEP_KM; j++) {
    const km = Math.hypot(i, j) * STEP_KM;
    if (km > 0 && km <= REACH_KM) OFFSETS.push([i * STEP_KM, j * STEP_KM, km]);
  }
}
OFFSETS.sort((a, b) => a[2] - b[2]);

// works = [{x, z, shape, bridge, mouth, weight}], weight = quanto conta che stia vicina al suo punto (1 se manca), holds = scambiando il posto non lascia il fiume che ha sotto, in ordine di precedenza, ma prima i ponti (bridge) che hanno un fiume vicino; mouth = per un
// traforo, il contorno convesso della parte che resta fuori dal monte (portale e trincea), altrimenti null;
// towns = [{x, y, z, shape}], fermi; ground = groundOf(…); polar = inclinazione della camera; pins = [{x, z, r}], i segnalini
// delle battaglie, fermi, con il raggio della base. Restituisce per ogni opera {x, z, y, low, moved, why, by}: y = quota più
// alta del suolo sotto il modello, o sotto mouth, dove sta la base, low = la più bassa, moved = km dal suo punto, why = "pendio", "vicini",
// "rilievo", "segnalino" o null, by = indice dell'opera vicina che l'ha spostata, o null. Un segnalino sotto l'impronta si
// evita finché c'è un posto senza. Lancia un errore se un'opera non ha un posto.
export function placeWorks(works, towns, ground, polar, pins = []) {
  const { surface, dry, rivers } = ground, placed = works.map(() => null);
  // i tratti che un'opera può incontrare, dal suo punto e dai posti dove può andare
  const near = works.map(({ x, z }) => rivers.filter(([ax, az, bx, bz]) => Math.min(ax, bx) < x + NEAR_KM && Math.max(ax, bx) > x - NEAR_KM
    && Math.min(az, bz) < z + NEAR_KM && Math.max(az, bz) > z - NEAR_KM));
  const river = works.map(({ x, z }, k) => riverUnder(near[k], AROUND, x, z)), first = k => works[k].bridge && river[k];
  const order = works.map((_, k) => k).sort((a, b) => first(b) - first(a) || a - b);
  const spotAt = ({ shape, mouth = null }, x, z, limit) => {
    const [low, high] = groundUnder(ground, shape.outline, x, z, mouth ? Infinity : limit);
    return { x, z, y: mouth ? groundUnder(ground, mouth, x, z)[1] : high, low, shape };
  };
  const drop = spot => spot.y - spot.low, most = ({ shape, mouth }) => (mouth ? SOCLE * Math.max(...shape.front.map(q => q[1])) : STEEP_KM);
  const close = (x, z) => o => o !== null && Math.hypot(x - o.x, z - o.z) < SPACING_KM;
  const clash = spot => o => o !== null && (close(spot.x, spot.z)(o) || overlap(spot, o, polar));
  const portals = works.map(({ shape, mouth }) => mouth && { front: shape.front.filter(([x, , z]) => inside(mouth, x, z)) });
  const covered = ({ shape, x, y, z }, k) => {
    const hidden = hiddenShare(surface, shape, x, y, z, polar, !!portals[k]);
    return portals[k] ? hidden > BURIED || hiddenShare(surface, portals[k], x, y, z, polar) > 0 : hidden > COVERED;
  };
  // il segnalino è evitato se sta dentro l'impronta: niente guardia sulla distanza dal centro, che per una sagoma lunga
  // (un ponte) scarterebbe un pin dentro l'impronta ma lontano dal centro
  const pinned = ({ outline }, x, z) => pins.some(p => inside(outline, p.x - x, p.z - z, p.r));

  // Prima chi può restare dov'è, poi gli altri: così nessuno si sposta per chi si è già spostato.
  const waiting = [];
  for (const k of order) {
    const { x, z, shape } = works[k], spot = spotAt(works[k], x, z), other = placed.findIndex(clash(spot)), beside = other >= 0 || towns.some(clash(spot));
    const why = drop(spot) > most(works[k]) ? "pendio" : beside ? "vicini" : covered(spot, k) ? "rilievo" : pinned(shape, x, z) ? "segnalino" : null;
    if (why) waiting.push({ k, why, by: why === "vicini" && other >= 0 ? other : null });
    else placed[k] = { ...spot, moved: 0, why, by: null };
  }
  const find = (k, steep) => {
    const tries = [[true, true], [false, true], [true, false], [false, false]];
    if (works[k].bridge) tries.sort((a, b) => b[0] - a[0]);              // un ponte tiene il fiume anche col segnalino
    let spot = null;
    for (const [onRiver, clear] of tries) if (!spot && (river[k] || !onRiver)) spot = search(k, near[k], steep, onRiver, clear);
    return spot;
  };
  for (const { k, why, by } of waiting) {
    const work = works[k], spot = find(k, why === "pendio");
    if (!spot) throw new Error(`nessun posto entro ${REACH_KM} km da (${work.x.toFixed(1)}, ${work.z.toFixed(1)})`);
    placed[k] = { ...spot, why, by };
  }
  closer();

  // Il primo che arriva prende il posto più vicino, e chi viene dopo può finire lontano: chi sta oltre FAR_KM dal suo punto
  // libera un'opera che gli sta in mezzo e riprova prima di lei, se la somma dei quadrati delle due distanze, pesata con weight, cala. I
  // ponti e chi cerca un posto piano restano dove sono, e chi ha il fiume sotto, se è holds, lo tiene.
  function closer() {
    const fixed = k => works[k].bridge || works[k].mouth || placed[k].why === "pendio", cost = (k, a, j, b) => (works[k].weight ?? 1) * a.moved ** 2 + (works[j].weight ?? 1) * b.moved ** 2;
    const stay = k => {
      const { x, z, shape } = works[k], spot = spotAt(works[k], x, z);
      return drop(spot) > most(works[k]) || [...placed, ...towns].some(clash(spot)) || covered(spot, k) || pinned(shape, x, z) ? null : { ...spot, moved: 0 };
    };
    const wets = (k, spot) => works[k].holds && river[k] && riverUnder(near[k], works[k].shape.outline, spot.x, spot.z);
    const keeps = (k, was, spot) => spot && (!spot.moved || !wets(k, was) || wets(k, spot)) ? spot : null, swapped = new Set();
    for (let round = 0; round < 3; round++) {
      let changed = false;
      for (const k of order) {
        if (fixed(k) || placed[k].moved <= FAR_KM) continue;
        const { x, z } = works[k], mine = placed[k];
        let best = null;
        for (const j of order) {
          const other = placed[j];
          if (j === k || fixed(j) || Math.hypot(other.x - x, other.z - z) > mine.moved + MODEL_R) continue;
          placed[k] = placed[j] = null;
          const a = placed[k] = keeps(k, mine, stay(k) ?? find(k, false)), b = a && keeps(j, other, stay(j) ?? find(j, false));
          const gain = b ? cost(k, mine, j, other) - cost(k, a, j, b) : 0;
          if (gain > (best?.gain ?? 0.5)) best = { j, a, b, gain };
          placed[k] = mine; placed[j] = other;
        }
        if (!best) continue;
        changed = true;
        const { j, a, b } = best;
        for (const [i, spot, was] of [[k, a, mine], [j, b, placed[j]]]) {
          placed[i] = { ...spot, why: spot.moved ? was.why ?? "vicini" : null, by: null };
          swapped.add(i);
        }
      }
      if (!changed) break;
    }
    for (const k of swapped) if (placed[k].why === "vicini") {             // chi, fermo nel suo punto, occupa quello dell'opera
      const at = clash(spotAt(works[k], works[k].x, works[k].z)), by = placed.findIndex((o, i) => i !== k && o.moved === 0 && at(o));
      placed[k].by = by < 0 ? null : by;
    }
  }

  // Il posto libero più vicino o, se steep, il più piano; con onRiver solo fra quelli con uno dei tratti rivers sotto, con clear solo fra
  // quelli senza segnalini; null se non c'è.
  // Un ponte il fiume lo attraversa: gli passa vicino al centro, dentro BRIDGED della sua impronta.
  function search(k, rivers, steep, onRiver, clear) {
    const { x, z, shape, bridge } = works[k];
    const crossed = bridge ? shape.outline.map(p => p.map(v => v * BRIDGED)) : shape.outline;
    const home = surface(x, z), wet = (px, pz) => shape.outline.filter(([a, b]) => !dry(px + a, pz + b)).length, own = wet(x, z);
    // vero se fra il punto e il posto non c'è né una cresta né un fondovalle
    function same(px, pz, km) {
      const there = surface(px, pz), top = Math.max(home, there) + SAME_KM, bottom = Math.min(home, there) - SAME_KM;
      if (Math.abs(there - home) > RISE_KM) return false;
      for (let d = STEP_KM; d < km; d += STEP_KM) {
        const y = surface(x + (px - x) * d / km, z + (pz - z) * d / km);
        if (y > top || y < bottom) return false;
      }
      return true;
    }
    let best = null, limit = steep ? Infinity : most(works[k]);
    for (const [dx, dz, km] of OFFSETS) {
      const px = x + dx, pz = z + dz;
      if (!dry(px, pz) || (onRiver && !riverUnder(rivers, crossed, px, pz)) || wet(px, pz) > own || [...placed, ...towns].some(close(px, pz)) || !same(px, pz, km)
        || (clear && pinned(shape, px, pz))) continue;
      const spot = spotAt(works[k], px, pz, limit);
      if (drop(spot) > limit || [...placed, ...towns].some(clash(spot)) || covered(spot, k)) continue;
      best = { ...spot, moved: km };
      if (!steep) break;
      limit = drop(spot) - FLAT_KM;
    }
    return best;
  }
  return placed.map(({ shape, ...spot }) => spot);
}

// Opere che la scheda mostra insieme: quelle della stessa tessera (tiles[k] = tessera dell'opera k) e quelle spostate dalla
// stessa opera vicina, con lei. Restituisce per ogni opera l'indice della prima del suo gruppo.
export function groupsOf(tiles, placed) {
  const first = tiles.map((_, k) => k), root = k => (first[k] === k ? k : root(first[k]));
  const join = (a, b) => { const [p, q] = [root(a), root(b)]; first[Math.max(p, q)] = Math.min(p, q); };
  tiles.forEach((tile, k) => join(k, tiles.indexOf(tile)));
  placed.forEach(({ by }, k) => { if (by !== null) join(k, by); });
  return first.map((_, k) => root(k));
}
