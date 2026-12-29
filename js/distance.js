// Distanza di ogni pixel dal bordo dell'area piena più vicina, 0 al suo interno (trasformata euclidea esatta, una passata per le
// colonne e una per le righe). Modulo puro.

const NONE = -1;

// cover: Uint8Array w × h, quanto ogni pixel è coperto (0–255), pieno da metà in su. Restituisce le distanze in pixel, esatte
// fino a most e oltre almeno tanto; in un pixel coperto in parte il bordo sta alla sua frazione, così non fa scalini.
export function distanceTo(cover, w, h, most = Infinity) {
  const size = w * h, from = new Int32Array(size);      // la riga del pixel pieno più vicino in colonna
  for (let i = 0, y = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i++) from[i] = cover[i] > 127 ? y : y ? from[i - w] : NONE;
  }
  for (let y = h - 2, i = size - w - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--, i--) {
      const below = from[i + w];
      if (below > y && (from[i] === NONE || below - y < y - from[i])) from[i] = below;
    }
  }

  // In ogni riga la distanza è la più piccola di (x - p)² + f[p], con f il quadrato della distanza in colonna: l'inviluppo
  // delle parabole con vertice in p. v = i vertici che ne fanno parte, start = da dove ognuna è la più bassa.
  const full = i => cover[i] > 127, reach = most + 0.5;            // il bordo sta a mezzo pixel, al più, dal centro
  const d = new Float32Array(size), f = new Float64Array(w), v = new Int32Array(w), start = new Float64Array(w);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let k = -1;
    for (let q = 0; q < w; q++) {
      const p = from[row + q];
      if (p === NONE || p > y + reach || p < y - reach) continue;
      if (p === y && q && q < w - 1 && from[row + q - 1] === y && from[row + q + 1] === y) continue;   // dentro un tratto pieno
      f[q] = (p - y) * (p - y);
      let s = -Infinity;
      while (k >= 0) {
        const last = v[k];
        s = (f[q] + q * q - f[last] - last * last) / (2 * (q - last));
        if (s > start[k]) break;
        s = -Infinity;
        k--;
      }
      v[++k] = q;
      start[k] = s;
    }
    const count = k + 1;
    for (let x = 0, a = 0; x < w; x++) {
      if (full(row + x)) continue;
      if (!count) { d[row + x] = Infinity; continue; }
      while (a + 1 < count && start[a + 1] < x) a++;
      const p = v[a], far = Math.sqrt((x - p) * (x - p) + f[p]);
      d[row + x] = Math.max(0, far - cover[from[row + p] * w + p] / 255 + 0.5);
    }
  }
  return d;
}
