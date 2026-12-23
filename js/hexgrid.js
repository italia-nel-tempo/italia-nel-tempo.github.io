// Geometria della griglia a esagoni (punta a nord e a sud) e proiezione, da board.json.
// La cella di riga k e colonna j ha centro x = j·D + (k mod 2)·D/2, z = k·ROW; z cresce verso sud.
// Le tessere di terra sono numerate riga per riga; le celle senza tessera valgono -1.

const KEY = (k, j) => k * 65536 + j;
const parity = k => ((k % 2) + 2) % 2;

export function makeGrid(board) {
  const { n, x, z } = board;
  const D = board.d, ROW = 1.5 * board.s;
  const [clon, clat] = board.center, [kx, kz] = board.k;

  const K = new Int32Array(n), J = new Int32Array(n), cells = new Map();
  for (let i = 0; i < n; i++) {
    const k = Math.round(z[i] / ROW);
    const j = Math.round((x[i] - parity(k) * D / 2) / D);
    K[i] = k; J[i] = j; cells.set(KEY(k, j), i);
  }
  const cell = (k, j) => cells.get(KEY(k, j)) ?? -1;

  // Cella che contiene il punto, in near: riga, colonna e centro. Il centro di cella più vicino sta in una delle
  // due righe che racchiudono il punto (il raggio dell'esagono è S, il passo tra le righe 1,5·S).
  const near = { k: 0, j: 0, x: 0, z: 0 };
  function cellAt(px, pz) {
    const k0 = Math.floor(pz / ROW);
    let bestD = Infinity;
    for (let k = k0; k <= k0 + 1; k++) {
      const off = parity(k) * D / 2;
      const j = Math.round((px - off) / D), cx = j * D + off, cz = k * ROW;
      const d = Math.hypot(px - cx, pz - cz);
      if (d < bestD) { bestD = d; near.k = k; near.j = j; near.x = cx; near.z = cz; }
    }
    return near;
  }

  // Tessera che contiene il punto, -1 se la cella non ne ha una.
  function hexAt(px, pz) {
    const c = cellAt(px, pz);
    return cell(c.k, c.j);
  }

  // Centro {x, z} della cella che contiene il punto, anche dove non c'è una tessera (il mare).
  function cellCenter(px, pz) {
    const { x, z } = cellAt(px, pz);
    return { x, z };
  }

  // Vicini in ordine E, NE, NO, O, SO, SE; -1 dove la cella non ha tessera.
  function neighbors(i) {
    const k = K[i], j = J[i], p = parity(k);
    return [cell(k, j + 1), cell(k - 1, j + p), cell(k - 1, j + p - 1),
      cell(k, j - 1), cell(k + 1, j + p - 1), cell(k + 1, j + p)];
  }

  const center = i => [x[i], z[i]];

  // Tessere con il centro entro km dal punto, con la distanza; scorre solo le celle del quadrato
  // che contiene il cerchio, o tutte le tessere se il quadrato è più grande della tavola.
  function around(px, pz, km) {
    const out = [];
    const k1 = Math.ceil((pz - km) / ROW), k2 = Math.floor((pz + km) / ROW);
    const cols = 2 * km / D + 1, rows = k2 - k1 + 1;
    if (rows * cols > n) {
      for (let i = 0; i < n; i++) {
        const d = Math.hypot(x[i] - px, z[i] - pz);
        if (d <= km) out.push([i, d]);
      }
      return out;
    }
    for (let k = k1; k <= k2; k++) {
      const off = parity(k) * D / 2;
      for (let j = Math.ceil((px - km - off) / D), j2 = Math.floor((px + km - off) / D); j <= j2; j++) {
        const i = cell(k, j);
        if (i < 0) continue;
        const d = Math.hypot(x[i] - px, z[i] - pz);
        if (d <= km) out.push([i, d]);
      }
    }
    return out;
  }

  // Tessere con il centro entro km dal centro della tessera i (compresa), in ordine di indice.
  function within(i, km) {
    return around(x[i], z[i], km + 1e-9).map(([t]) => t).sort((a, b) => a - b);
  }

  // Tessera col centro più vicino al punto entro maxKm, -1 se non ce n'è; a pari distanza l'indice minore.
  function nearest(px, pz, maxKm) {
    let best = -1, bestD = Infinity;
    for (const [i, d] of around(px, pz, maxKm)) {
      if (d < bestD || (d === bestD && i < best)) { best = i; bestD = d; }
    }
    return best;
  }

  const llToXz = (lon, lat) => [(lon - clon) * kx, -(lat - clat) * kz];
  const xzToLl = (px, pz) => [clon + px / kx, clat - pz / kz];

  return { n, hexAt, cellCenter, neighbors, center, within, nearest, llToXz, xzToLl };
}
