// stadio-olimpico-roma: l'anello ovale col telo bianco a raggiera, la travatura bianca a zig-zag sul bordo e, dentro, le gradinate
// azzurre attorno alla pista e al prato. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { TAU, drum, plate, round, shade, work } from "../parts.js";

export default work("stadio-olimpico-roma", {
  lunghezza_m: 283, larghezza_m: 212, altezza_m: 29, raggi: 78,
}, (p, fine, m) => {
  const CLOTH = "#f4f1e8", FOLD = "#d3d1c9", STEEL = "#eceae2", STONE = "#d8cfba", SHADOW = "#4a4d50", SEATS = "#8396ab", SEATS2 = "#6d819a",
    TRACK = "#5f86ad", GRASS = "#5c8a45", CONCRETE = "#bcb6a8";
  const A = m.lunghezza_m / 2, B = m.larghezza_m / 2, H = m.altezza_m;
  // punto del giro u (0 a sud, verso est) sull'ovale di semiassi rx, rz, un poco squadrato
  const oval = (u, rx, rz, y) => {
    const s = Math.sin(u * TAU), c = Math.cos(u * TAU), sw = v => Math.sign(v) * Math.abs(v) ** 0.9;
    return [rx * sw(s), y, rz * sw(c)];
  };
  const band = (n, [ax, az, ay], [bx, bz, by], color, shift = 0) => {
    for (let k = 0; k < n; k++) {
      const u = (k + shift) / n, v = (k + 1 + shift) / n;
      p.quad(oval(u, ax, az, ay), oval(v, ax, az, ay), oval(v, bx, bz, by), oval(u, bx, bz, by), typeof color === "function" ? color(k) : color);
    }
  };
  const n = fine ? m.raggi : 32;

  // --- il catino: il muro di fuori in travertino con la fascia in ombra delle gradinate alte, e le gradinate di dentro ---
  const O = [A - 6, B - 6];
  band(n, [...O, 0], [...O, 9], STONE);
  band(n, [...O, 9], [...O, fine ? 14 : 17], SHADOW);
  if (fine) band(n, [...O, 14], [...O, 17], shade(STONE, 1.05));
  if (fine) band(n, [...O, 17], [A - 18, B - 18, 19], CONCRETE);
  band(n, fine ? [A - 18, B - 18, 19] : [...O, 17], [88, 55, 8], k => (k % (fine ? 6 : 3) ? SEATS : SEATS2));
  band(n, [88, 55, 8], fine ? [74, 47, 2] : [73, 46, 1], SEATS2);
  if (fine) band(n, [74, 47, 2], [73, 46, 1], shade(SEATS2, 0.8));
  p.land(() => {
    plate(p, round(A - 6, B - 6, fine ? 32 : 16, 0.9), 0.05, CONCRETE);
  });
  plate(p, round(74, 47, fine ? 48 : 20, 0.9), 1, TRACK);
  const [L, W] = [52.5, 34];
  p.quad([-L, 1.1, W], [L, 1.1, W], [L, 1.1, -W], [-L, 1.1, -W], GRASS);
  if (fine) for (let k = 0; k < 5; k++) p.quad([-L + (2 * k + 1) * L / 5.5, 1.15, W], [-L + (2 * k + 2) * L / 5.5, 1.15, W],
    [-L + (2 * k + 2) * L / 5.5, 1.15, -W], [-L + (2 * k + 1) * L / 5.5, 1.15, -W], shade(GRASS, 1.12));

  // --- il telo: dall'anello di fuori all'orlo sull'apertura, a pieghe lungo i raggi ---
  const rim = [A - 3, B - 3, 27], crown = [(A + 98) / 2 + 4, (B + 62) / 2 + 4, 28.2], lip = [98, 62, 24.5];
  const lift = ([rx, rz, y], d) => [rx, rz, y + d];
  for (const [a, b] of [[rim, crown], [crown, lip]]) {
    if (!fine) { band(n, a, b, k => (k % 2 ? CLOTH : FOLD)); continue; }
    for (let k = 0; k < n; k++) {
      const [u, mid, v] = [k / n, (k + 0.5) / n, (k + 1) / n], at = (t, [rx, rz, y]) => oval(t, rx, rz, y);
      p.quad(at(u, a), at(mid, lift(a, 0.8)), at(mid, lift(b, 0.8)), at(u, b), CLOTH);
      p.quad(at(mid, lift(a, 0.8)), at(v, a), at(v, b), at(mid, lift(b, 0.8)), FOLD);
    }
  }
  // l'anello di funi sull'apertura
  if (fine) band(n, lip, [97, 61, 23.5], shade(STEEL, 0.75));

  // --- la travatura di bordo: corrente alto e basso e le diagonali ---
  const top = [A, B, H], low = [A - 1, B - 1, 24];
  band(n, [A, B, H - 1.4], top, STEEL);
  if (fine) band(n, top, [A - 2.5, B - 2.5, H - 0.4], STEEL);
  if (fine) band(n, [...low.slice(0, 2), 23], low, STEEL);
  const teeth = fine ? 64 : 0;
  for (let k = 0; k < teeth; k++) for (const [s, t] of [[0, 0.5], [1, 0.5]]) {
    const [u, v] = [(k + s) / teeth, (k + t) / teeth], w = 0.12 / teeth;
    p.quad(oval(u - w, low[0], low[1], 24), oval(u + w, low[0], low[1], 24), oval(v + w, A - 0.4, B - 0.4, H - 1), oval(v - w, A - 0.4, B - 0.4, H - 1), STEEL);
  }
  if (!fine) band(n, low, [A - 1, B - 1, H - 1.4], k => (k % 2 ? STEEL : shade(STEEL, 0.72)));

  // --- i sedici piloni: dodici d'acciaio e quattro con le scale a chiocciola ---
  for (let k = 0; k < 16; k++) {
    const u = (k + 0.5) / 16, [x, , z] = oval(u, A - 3.2, B - 3.2, 0);
    const stair = k === 1 || k === 6 || k === 9 || k === 14;
    drum(p, { x, z, n: stair ? (fine ? 10 : 4) : fine ? 5 : 3, r0: stair ? 3.2 : 1.1, y0: 0, y1: stair ? 23.5 : 25, color: stair ? CONCRETE : STEEL, top: null });
    if (stair && fine) for (let y = 4; y < 23; y += 3.6) drum(p, { x, z, n: 10, r0: 3.4, y0: y, y1: y + 0.8, color: STEEL, top: null });
  }
}, { turned: true });
