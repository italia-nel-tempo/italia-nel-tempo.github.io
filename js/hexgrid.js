// Geometria della griglia a esagoni (punta a nord e a sud) e proiezione, da board.json aperto (data.expand).
// La cella di riga k e colonna j ha centro x = j·D + (k mod 2)·D/2, z = k·ROW; z cresce verso sud.
// Le celle di terra sono numerate prima le tessere d'Italia (0…italy−1), poi quelle fuori dall'Italia, in ogni
// gruppo riga per riga; dove non c'è terra vale -1.

// Angoli della cella in senso orario da nord (N, NE, SE, S, SO, NO), in unità di (D/2, S/2): l'ordine delle quote di
// board-h.bin.
export const CORNERS = [[0, -2], [1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1]];
const parity = k => k & 1;

export function makeGrid(board) {
  const { n, italy, x, z } = board;
  const D = board.d, S = board.s, ROW = 1.5 * S;
  const [clon, clat] = board.center, [kx, kz] = board.k;

  // Tavola piena delle celle nel rettangolo occupato dalla terra: riga per riga, -1 dove manca.
  const K = new Int32Array(n), J = new Int32Array(n);
  let k0 = Infinity, k1 = -Infinity, j0 = Infinity, j1 = -Infinity;
  for (let i = 0; i < n; i++) {
    const k = K[i] = Math.round(z[i] / ROW), j = J[i] = Math.round((x[i] - parity(k) * D / 2) / D);
    k0 = Math.min(k0, k); k1 = Math.max(k1, k);
    j0 = Math.min(j0, j); j1 = Math.max(j1, j);
  }
  const rows = n ? k1 - k0 + 1 : 0, cols = n ? j1 - j0 + 1 : 0, index = new Int32Array(rows * cols).fill(-1);
  for (let i = 0; i < n; i++) index[(K[i] - k0) * cols + J[i] - j0] = i;
  const cell = (k, j) => (k < k0 || k > k1 || j < j0 || j > j1 ? -1 : index[(k - k0) * cols + j - j0]);

  // Cella che contiene il punto, in near: riga, colonna e centro. Il centro di cella più vicino sta in una delle
  // due righe che racchiudono il punto (il raggio dell'esagono è S, il passo tra le righe 1,5·S).
  const near = { k: 0, j: 0, x: 0, z: 0 };
  function cellAt(px, pz) {
    const low = Math.floor(pz / ROW);
    let bestD = Infinity;
    for (let k = low; k <= low + 1; k++) {
      const off = parity(k) * D / 2;
      const j = Math.round((px - off) / D), cx = j * D + off, cz = k * ROW;
      const d = (px - cx) * (px - cx) + (pz - cz) * (pz - cz);
      if (d < bestD) { bestD = d; near.k = k; near.j = j; near.x = cx; near.z = cz; }
    }
    return near;
  }

  // Cella di terra che contiene il punto, anche fuori dall'Italia; -1 in mare.
  function hexAt(px, pz) {
    const c = cellAt(px, pz);
    return cell(c.k, c.j);
  }

  // Centro {x, z} della cella che contiene il punto, anche in mare.
  function cellCenter(px, pz) {
    const { x, z } = cellAt(px, pz);
    return { x, z };
  }

  // Di ogni cella, le celle attraverso i sei lati (across[i * 6 + e]), da nord-est in senso orario: il lato e sta tra gli angoli e
  // ed e + 1 di corners; -1 in mare. rim = le tessere d'Italia con un lato che dà fuori.
  const across = new Int32Array(n * 6), rim = [];
  for (let i = 0; i < n; i++) {
    const k = K[i], j = J[i], p = parity(k), at = i * 6;
    across[at] = cell(k - 1, j + p); across[at + 1] = cell(k, j + 1); across[at + 2] = cell(k + 1, j + p);
    across[at + 3] = cell(k + 1, j + p - 1); across[at + 4] = cell(k, j - 1); across[at + 5] = cell(k - 1, j + p - 1);
    for (let e = 0; i < italy && e < 6; e++) if (!isTile(across[at + e])) { rim.push(i); break; }
  }

  // Vicini in ordine E, NE, NO, O, SO, SE; -1 in mare.
  function neighbors(i) {
    const [ne, e, se, so, o, no] = sides(i);
    return [e, ne, no, o, so, se];
  }

  // Vicini attraverso i sei lati, nell'ordine di across.
  const sides = i => [...across.subarray(i * 6, i * 6 + 6)];

  const center = i => [x[i], z[i]];

  // I sei angoli [x, z] della cella i, in senso orario da nord.
  const corners = i => CORNERS.map(([a, b]) => [x[i] + a * D / 2, z[i] + b * S / 2]);

  // Vero se la cella i è una tessera d'Italia.
  function isTile(i) { return i >= 0 && i < italy; }

  // Celle con il centro entro km dal punto, con la distanza; scorre solo le celle del quadrato
  // che contiene il cerchio, o tutte quelle di terra se il quadrato ha più celle di loro.
  function around(px, pz, km) {
    const out = [];
    const k1 = Math.ceil((pz - km) / ROW), k2 = Math.floor((pz + km) / ROW);
    const across = 2 * km / D + 1, down = k2 - k1 + 1;
    if (across * down > n) {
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

  // Celle con il centro entro km dal centro della cella i (compresa), in ordine di indice.
  function within(i, km) {
    return around(x[i], z[i], km + 1e-9).map(([t]) => t).sort((a, b) => a - b);
  }

  // Cella di terra col centro più vicino al punto entro maxKm, -1 se non ce n'è; a pari distanza l'indice minore.
  function nearest(px, pz, maxKm) {
    let best = -1, bestD = Infinity;
    for (const [i, d] of around(px, pz, maxKm)) {
      if (d < bestD || (d === bestD && i < best)) { best = i; bestD = d; }
    }
    return best;
  }

  const llToXz = (lon, lat) => [(lon - clon) * kx, -(lat - clat) * kz];
  const xzToLl = (px, pz) => [clon + px / kx, clat - pz / kz];

  return { n, italy, d: D, row: ROW, bounds: board.bounds, table: { k0, j0, rows, cols, index }, hexAt, cellCenter, across, rim,
    neighbors, sides, center, corners, isTile, within, nearest, llToXz, xzToLl };
}

// Quota in metri della superficie delle tessere d'Italia nel punto (x, z), dalle sette quote di ognuna (board.corners):
// ogni tessera è fatta di sei triangoli piani attorno al suo centro. null dove non c'è una tessera.
export function surface(board, grid) {
  const heights = board.corners, corner = CORNERS.map(([a, b]) => [a * board.d / 2, b * board.s / 2]);
  return (px, pz) => {
    const i = grid.hexAt(px, pz);
    if (!grid.isTile(i)) return null;
    const dx = px - board.x[i], dz = pz - board.z[i];
    const turn = Math.atan2(dx, -dz) / (Math.PI / 3);              // giri di 60° in senso orario da nord
    const q = ((Math.floor(turn) % 6) + 6) % 6, r = (q + 1) % 6;
    const [ax, az] = corner[q], [bx, bz] = corner[r], det = ax * bz - az * bx;
    const a = (dx * bz - dz * bx) / det, b = (ax * dz - az * dx) / det;
    const h = heights[i * 7];
    return h + a * (heights[i * 7 + 1 + q] - h) + b * (heights[i * 7 + 1 + r] - h);
  };
}
