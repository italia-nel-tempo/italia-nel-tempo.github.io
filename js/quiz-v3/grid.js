// Griglia a esagoni di 5 km della 3.3 (punta a nord e a sud) per il quiz congelato, da board.json di docs/quiz-v3/: le
// tessere vicine e le coordinate geografiche di un punto. La cella di riga k e colonna j ha centro
// x = j·D + (k mod 2)·D/2, z = k·ROW; z cresce verso sud.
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

  // Vicini in ordine E, NE, NO, O, SO, SE; -1 dove la cella non ha tessera.
  function neighbors(i) {
    const k = K[i], j = J[i], p = parity(k);
    return [cell(k, j + 1), cell(k - 1, j + p), cell(k - 1, j + p - 1),
      cell(k, j - 1), cell(k + 1, j + p - 1), cell(k + 1, j + p)];
  }

  const xzToLl = (px, pz) => [clon + px / kx, clat - pz / kz];

  return { neighbors, xzToLl };
}
