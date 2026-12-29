// Laghi: la loro quota e la riva. Modulo puro.
// L'acqua di un lago è un piano; il terreno attorno, che ha una quota ogni chilometro e mezzo, in una valle stretta
// arriverebbe alla riva centinaia di metri più in alto. Nell'ultimo tratto prima della riva il terreno disegnato scende
// quindi fino alla quota del lago (meet).
import { createBins } from "./bins.js";

export const REACH = 1.2;           // km dalla riva entro cui il terreno scende
const FLAT = 0.15;                  // km dalla riva in cui è già alla quota del lago: il poligono è semplificato a 0,1 km
const AROUND = 4;                   // km attorno a un lago in cui la ricerca lo trova
const SIDE = 6;                     // numeri per lato di riva
const SLAB = 1;                     // km: altezza delle fasce in cui water divide una riva

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// Riquadro di un anello: [x minima, x massima, z minima, z massima].
function box(ring) {
  const out = [Infinity, -Infinity, Infinity, -Infinity];
  for (let q = 0; q < ring.length; q += 2) {
    out[0] = Math.min(out[0], ring[q]); out[1] = Math.max(out[1], ring[q]);
    out[2] = Math.min(out[2], ring[q + 1]); out[3] = Math.max(out[3], ring[q + 1]);
  }
  return out;
}

// Restituisce (x, z) → vero se il punto sta sull'acqua del lago di riva ring, [x, z, x, z, …], chiusa, col riquadro dato. I lati
// della riva sono divisi in fasce da ovest a est: contano solo quelli della fascia del punto.
function water(ring, [west, east, north, south]) {
  const slabs = Array.from({ length: Math.floor((south - north) / SLAB) + 1 }, () => []);
  for (let q = 0; q < ring.length - 2; q += 2) {
    const [low, high] = [Math.min(ring[q + 1], ring[q + 3]), Math.max(ring[q + 1], ring[q + 3])];
    for (let k = Math.floor((low - north) / SLAB); k <= Math.floor((high - north) / SLAB); k++) slabs[k].push(q);
  }
  return (x, z) => {
    if (x < west || x > east || z < north || z > south) return false;
    let odd = false;
    for (const q of slabs[Math.floor((z - north) / SLAB)]) {
      const az = ring[q + 1], bz = ring[q + 3];
      if ((az > z) !== (bz > z) && x - ring[q] < (z - az) / (bz - az) * (ring[q + 2] - ring[q])) odd = !odd;
    }
    return odd;
  };
}

// Quota in metri di ogni lago: la mediana dei pixel di quote.png che ci cadono dentro (lì sono tutti alla quota del lago).
export function lakeLevels(lakes, { width, height, metres, bounds: [x0, x1, z0, z1] }) {
  const kx = (x1 - x0) / width, kz = (z1 - z0) / height;
  return lakes.map(([, ring]) => {
    const edge = box(ring), [west, east, north, south] = edge, wet = water(ring, edge), found = [];
    const span = (low, high, from, step, count) => [Math.max(0, Math.floor((low - from) / step)),
      Math.min(count - 1, Math.floor((high - from) / step))];
    const [c0, c1] = span(west, east, x0, kx, width), [r0, r1] = span(north, south, z0, kz, height);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (wet(x0 + (c + 0.5) * kx, z0 + (r + 0.5) * kz)) found.push(metres[r * width + c]);
      }
    }
    if (!found.length) throw new Error("un lago di board.json non ha pixel in quote.png");
    return Math.max(0, found.sort((a, b) => a - b)[found.length >> 1]);
  });
}

// lakes = board.lakes, [[nome, [x, z, …]], …], anelli chiusi; levels = lakeLevels(…).
export function createShores(lakes, levels) {
  const wet = lakes.map(([, ring]) => water(ring, box(ring)));
  // Tutti i lati delle rive, SIDE numeri ognuno: un capo x, z; vettore fino all'altro capo x, z; lunghezza²; lago.
  const list = [], boxes = [];
  lakes.forEach(([, ring], l) => {
    for (let q = 0; q < ring.length - 2; q += 2) {
      const [ax, az, bx, bz] = ring.slice(q, q + 4), ux = bx - ax, uz = bz - az;
      list.push(ax, az, ux, uz, ux * ux + uz * uz || 1, l);
      boxes.push([Math.min(ax, bx), Math.max(ax, bx), Math.min(az, bz), Math.max(az, bz)]);
    }
  });
  const sides = Float64Array.from(list), wide = createBins(boxes, AROUND), tight = createBins(boxes, REACH);
  const lakesAt = createBins(lakes.map(([, ring]) => box(ring)), 0);
  let lake = -1;                    // l'ultimo lago trovato da distance

  // Distanza in km del punto dal lago più vicino, 0 sull'acqua, e il lago in lake; Infinity se è a più di km chilometri.
  function distance(x, z, km) {
    const pool = lakesAt.at(x, z);
    if (pool >= 0) {
      for (let q = lakesAt.start[pool]; q < lakesAt.start[pool + 1]; q++) {
        if (wet[lakesAt.items[q]](x, z)) { lake = lakesAt.items[q]; return 0; }
      }
    }
    const bins = km > REACH ? wide : tight, bin = bins.at(x, z);
    let best = Infinity;
    if (bin < 0) return best;
    for (let q = bins.start[bin]; q < bins.start[bin + 1]; q++) {
      const s = bins.items[q] * SIDE, ux = sides[s + 2], uz = sides[s + 3], vx = x - sides[s], vz = z - sides[s + 1];
      const along = (vx * ux + vz * uz) / sides[s + 4], t = along < 0 ? 0 : along > 1 ? 1 : along;
      const dx = vx - t * ux, dz = vz - t * uz, dd = dx * dx + dz * dz;
      if (dd <= km * km && dd < best) { best = dd; lake = sides[s + 5]; }
    }
    return Math.sqrt(best);
  }

  // Il lago più vicino al punto e la sua distanza, {lake, km}; null se è a più di km chilometri (al più AROUND).
  function near(x, z, km = REACH) {
    const d = distance(x, z, km);
    return d === Infinity ? null : { lake, km: d };
  }

  // Quota disegnata, in metri, del terreno che nel punto (x, z) starebbe alla quota metres.
  function meet(metres, x, z) {
    const d = distance(x, z, REACH);
    return d === Infinity ? metres : levels[lake] + (metres - levels[lake]) * smooth(FLAT, REACH, d);
  }

  return { near, meet };
}
