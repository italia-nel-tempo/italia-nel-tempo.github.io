// Il confine di terra: accanto alle tessere il rilievo dei paesi vicini prende la loro quota. Modulo puro.
// Le due superfici vengono da misure diverse e lungo il confine distano anche centinaia di metri: negli ultimi SEAM_KM
// quella di fuori sale o scende un poco alla volta fino a quella delle tessere (join).
import { createBins } from "./bins.js";

export const SEAM_KM = 4;
const FAR_KM = 7;                   // fin qui near trova i lati di confine
const SIDE = 7;                     // numeri per lato: un capo x, z; vettore fino all'altro capo x, z; 1 / lunghezza²; quota al capo; dislivello

const smooth = t => t * t * (3 - 2 * t);

// heights = board.corners. outside(x, z) = quota in metri, di suo, della superficie di fuori.
export function createSeam(grid, heights, outside) {
  const list = [];
  for (const i of grid.rim) {
    const c = grid.corners(i);
    grid.sides(i).forEach((j, e) => {
      if (j < grid.italy) return;              // una tessera, o il mare
      const f = (e + 1) % 6, [ax, az] = c[e], ux = c[f][0] - ax, uz = c[f][1] - az, h = heights[i * 7 + 1 + e];
      list.push(ax, az, ux, uz, 1 / (ux * ux + uz * uz), h, heights[i * 7 + 1 + f] - h);
    });
  }
  const sides = Float64Array.from(list), count = sides.length / SIDE;
  // Quanto la tessera sta sopra la superficie di fuori nel punto t del lato che comincia al posto s di sides; ai due capi, dove
  // cade la maggior parte dei punti più vicini, si calcola una volta sola.
  const step = (s, t) => sides[s + 5] + t * sides[s + 6] - outside(sides[s] + t * sides[s + 2], sides[s + 1] + t * sides[s + 3]);
  const ends = Float64Array.from({ length: count * 2 }, (_, q) => step((q >> 1) * SIDE, q & 1));
  const boxes = Array.from({ length: count }, (_, s) => {
    const [ax, az, ux, uz] = sides.subarray(s * SIDE, s * SIDE + 4);
    return [Math.min(ax, ax + ux), Math.max(ax, ax + ux), Math.min(az, az + uz), Math.max(az, az + uz)];
  });
  const wide = createBins(boxes, FAR_KM), bins = createBins(boxes, SEAM_KM);

  // Dove sta, da un capo (0) all'altro (1), il punto più vicino a (x, z) del lato che comincia al posto s di sides.
  const along = (s, x, z) => {
    const t = ((x - sides[s]) * sides[s + 2] + (z - sides[s + 1]) * sides[s + 3]) * sides[s + 4];
    return t < 0 ? 0 : t > 1 ? 1 : t;
  };

  // C'è un lato di confine a meno di km chilometri dal punto? (km al più FAR_KM)
  function near(x, z, km) {
    const b = wide.at(x, z);
    if (b < 0) return false;
    for (let q = wide.start[b]; q < wide.start[b + 1]; q++) {
      const s = wide.items[q] * SIDE, t = along(s, x, z);
      const dx = x - sides[s] - t * sides[s + 2], dz = z - sides[s + 1] - t * sides[s + 3];
      if (dx * dx + dz * dz < km * km) return true;
    }
    return false;
  }

  // Quota disegnata, in metri, della superficie di fuori nel punto (x, z): sul confine quella della tessera; lo scarto si
  // spegne allontanandosi. Dove più lati sono vicini conta di più il più vicino.
  function join(x, z) {
    const b = bins.at(x, z);
    if (b < 0) return outside(x, z);
    let sum = 0, all = 0, closest = SEAM_KM * SEAM_KM;
    for (let q = bins.start[b]; q < bins.start[b + 1]; q++) {
      const side = bins.items[q], s = side * SIDE, t = along(s, x, z), px = sides[s] + t * sides[s + 2], pz = sides[s + 1] + t * sides[s + 3];
      const dd = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (dd >= SEAM_KM * SEAM_KM) continue;
      const w = (1 - Math.sqrt(dd) / SEAM_KM) / (dd + 1e-6);
      sum += w * w * (t === 0 || t === 1 ? ends[side * 2 + t] : step(s, t));
      all += w * w;
      if (dd < closest) closest = dd;
    }
    return outside(x, z) + (all ? sum / all * (1 - smooth(Math.sqrt(closest) / SEAM_KM)) : 0);
  }

  return { near, join };
}

// inland(x, z, kx, kz) dice se il rettangolo di lati kx e kz km (al più 3,2) che comincia in (x, z) sta tutto sotto le tessere,
// con un terzo di lato in più tutt'attorno. In mezzo all'Italia basta la tessera del centro, se ne ha attorno due giri.
export function createInland(grid) {
  const deep = new Uint8Array(grid.italy).fill(1);      // 1 dove attorno alla tessera ce ne sono altri due giri
  for (const i of grid.rim) {
    deep[i] = 0;
    for (const j of grid.sides(i)) if (grid.isTile(j)) deep[j] = 0;
  }
  return (x, z, kx, kz) => {
    const at = grid.hexAt(x + kx / 2, z + kz / 2);
    if (!grid.isTile(at)) return false;
    if (deep[at]) return true;
    for (let a = -1; a <= 4; a++) {
      for (let b = -1; b <= 4; b++) if (!grid.isTile(grid.hexAt(x + a / 3 * kx, z + b / 3 * kz))) return false;
    }
    return true;
  };
}
