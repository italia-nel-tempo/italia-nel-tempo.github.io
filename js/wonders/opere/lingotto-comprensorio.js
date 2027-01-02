// lingotto-comprensorio: la fabbrica lunghissima a cinque piani di vetrate, con la pista di prova sul tetto e le due curve sopraelevate,
// la bolla di vetro con l'eliporto, lo scrigno su sostegni e le rampe a elica nei cortili. Le regole di WORKS (works.js). Lunghezza
// accorciata; il lato lungo guarda +z. I pezzi comuni sono in parts.js.
import { TAU, band, box, drum, line, pane, plate, shade, wall, work } from "../parts.js";

export default work("lingotto-comprensorio", {
  larghezza_m: 340, lunghezza_m: 81, altezza_m: 41, tetto_m: 28, piani: 5, curve: 2, rampe: 2, traverse: 5,
}, (p, fine, m) => {
  const STONE = "#d9c9a6", PALE = "#ebdfc0", GLASS = "#7896aa", FRAME = "#6f8a72", ASPHALT = "#5d5a58", EDGE = "#c9c3b4", COURT = "#a89c88",
    GREEN = "#6c8a4a", STEEL = "#b9bfc2", BUBBLE = "#3f8f9e", WHITE = "#eef0ee", DARK = "#5a4d3c";
  const L = m.larghezza_m / 2, W = m.lunghezza_m / 2, H = m.tetto_m, wing = 23, xc = L - W, r0 = W - wing + 2;

  // --- le due maniche lunghe, le traverse e le testate -----------------------------------------------------------------------
  const vetrate = (f, h = H) => {
    const step = (h - 1.5) / m.piani;
    for (let k = 0; k < m.piani; k++) pane(p, f, f.span / 2, f.span / 2 - 0.6, 2.4 + k * step, 0.4 + (k + 1) * step, k % 2 ? GLASS : shade(GLASS, 0.9), 0.12);
    const n = Math.max(1, Math.round(f.span / (fine ? 8 : 34)));
    const half = fine ? 0.7 : 1.4;
    for (let k = 0; k <= n; k++) pane(p, f, Math.max(half, Math.min(f.span - half, f.span * k / n)), half, 0, h - 0.8, PALE, 0.3);
    if (fine) for (let k = 0; k < n; k++) for (let j = 0; j < m.piani; j++) pane(p, f, f.span * (k + 0.5) / n, 0.18, 2.4 + j * step, 0.4 + (j + 1) * step, FRAME, 0.22);
    band(p, f, { y0: h - 0.9, y1: h, out: 0.7, color: PALE });
  };
  const block = (x0, x1, z0, z1) => box(p, [x0, x1], [0, H], [z0, z1], STONE, { low: shade(STONE, 0.8), top: "#9b968c" });
  for (const s of [-1, 1]) {
    block(-xc, xc, ...(s > 0 ? [W - wing, W] : [-W, -W + wing]));
    const out = s > 0 ? line([-xc, W], [xc, W]) : line([xc, -W], [-xc, -W]), inn = s > 0 ? line([xc, W - wing], [-xc, W - wing]) : line([-xc, -W + wing], [xc, -W + wing]);
    vetrate(out);
    if (fine) vetrate(inn);
    // le testate, un poco più alte della fabbrica
    const x = s > 0 ? [xc, L] : [-L, -xc];
    box(p, x, [0, H], [-W, W], STONE, { low: shade(STONE, 0.8), top: "#9b968c" });
    for (const f of [line([x[0], W], [x[1], W]), line([x[1], W], [x[1], -W]), line([x[1], -W], [x[0], -W]), line([x[0], -W], [x[0], W])]) vetrate(f);
  }
  const mids = Array.from({ length: m.traverse - 2 }, (_, k) => -xc + 2 * xc * (k + 1) / (m.traverse - 1));
  for (const x of mids) block(x - 7, x + 7, -W + wing, W - wing);
  plate(p, [[-xc, W - wing], [xc, W - wing], [xc, -W + wing], [-xc, -W + wing]], 0.2, COURT);

  // --- la pista sul tetto: due rettilinei e le due curve sopraelevate --------------------------------------------------------------
  const y = H + 0.25;
  for (const s of [-1, 1]) {
    const z = s * (W - 10.5);
    p.quad([-xc, y, z - 8.5], [xc, y, z - 8.5], [xc, y, z + 8.5], [-xc, y, z + 8.5], ASPHALT);
    for (const e of [-9.2, 8.5]) p.quad([-xc, y + 0.05, z + e], [xc, y + 0.05, z + e], [xc, y + 0.05, z + e + 0.7], [-xc, y + 0.05, z + e + 0.7], EDGE);
  }
  for (const s of [-1, 1].slice(0, m.curve)) {
    const n = fine ? 16 : 8, at = (k, r, h) => { const a = Math.PI * k / n; return [s * (xc + r * Math.sin(a)), h, r * Math.cos(a)]; };
    for (let k = 0; k < n; k++) {
      const h0 = y + 5.5 * Math.sin(Math.PI * k / n) ** 0.6, h1 = y + 5.5 * Math.sin(Math.PI * (k + 1) / n) ** 0.6;
      const mid0 = (h0 + y) / 2 - (h0 - y) * 0.2, mid1 = (h1 + y) / 2 - (h1 - y) * 0.2, rm = r0 + (W - r0) * 0.55;
      p.quad(at(k, r0, y), at(k + 1, r0, y), at(k + 1, rm, mid1), at(k, rm, mid0), ASPHALT);
      p.quad(at(k, rm, mid0), at(k + 1, rm, mid1), at(k + 1, W, h1), at(k, W, h0), shade(ASPHALT, 1.2));
      p.quad(at(k, W, H), at(k + 1, W, H), at(k + 1, W, h1), at(k, W, h0), EDGE);
    }
  }
  // le isole verdi del giardino
  if (fine) for (let x = -xc + 14; x < xc - 10; x += 26) for (const s of [-1, 1]) {
    const z = s * (W - 20.5);
    p.quad([x - 7, y + 0.1, z - 1.6], [x + 7, y + 0.1, z - 1.6], [x + 7, y + 0.1, z + 1.6], [x - 7, y + 0.1, z + 1.6], GREEN);
  }

  // --- le rampe a elica nei cortili di testa --------------------------------------------------------------------------------------
  const R = W - wing - 1.5;
  for (const s of [-1, 1].slice(0, m.rampe)) {
    const x = s * (xc - R - 3), turns = 4, n = (fine ? 12 : 6) * turns;
    const at = (k, r, h) => { const a = k / n * turns * TAU; return [x + r * Math.sin(a), h, r * Math.cos(a)]; };
    drum(p, { x, n: fine ? 10 : 6, r0: R * 0.45, y0: 0, y1: H, color: DARK, top: "#b9b2a2" });
    for (let k = 0; k < n; k++) {
      const h0 = (H - 2) * k / n, h1 = (H - 2) * (k + 1) / n;
      p.quad(at(k, R * 0.45, h0 + 1), at(k + 1, R * 0.45, h1 + 1), at(k + 1, R, h1 + 1), at(k, R, h0 + 1), STONE);
      if (fine) p.quad(at(k, R, h0 + 1), at(k + 1, R, h1 + 1), at(k + 1, R, h1 + 2.4), at(k, R, h0 + 2.4), PALE);
    }
  }

  // --- la bolla e l'eliporto, lo scrigno su sostegni -----------------------------------------------------------------------------
  const bx = 58, bz = -W + 12, top = m.altezza_m;
  box(p, [bx - 3, bx + 3], [H, H + 4], [bz - 3, bz + 3], STEEL, { top: null });
  box(p, [bx - 13, bx + 24], [H + 4, H + 5.5], [bz - 3.5, bz + 3.5], STEEL, { low: shade(STEEL, 0.8) });
  const n = fine ? 12 : 8, prof = [[5.5, H + 5.5], [8, H + 8], [7.6, H + 10.5], [5, H + 12.3], [0, top]];
  for (let i = 0; i + 1 < prof.length; i++) drum(p, { x: bx - 6, z: bz, n, r0: prof[i][0], r1: prof[i + 1][0], y0: prof[i][1], y1: prof[i + 1][1], color: shade(BUBBLE, 1 + i * 0.12), top: null });
  drum(p, { x: bx + 19, z: bz, n: fine ? 14 : 8, r0: 11.5, y0: H + 7.4, y1: H + 8.4, color: "#8d9296", top: "#a9adae" });
  box(p, [bx + 16, bx + 18], [H + 5.5, H + 7.4], [bz - 1, bz + 1], STEEL, { top: null });
  const sx = -74, sz = W - 11;
  for (const dx of [-13, 13]) for (const dz of [-5, 5]) box(p, [sx + dx - 0.7, sx + dx + 0.7], [H, H + 5], [sz + dz - 0.7, sz + dz + 0.7], STEEL, { top: null });
  box(p, [sx - 17, sx + 17], [H + 5, H + 10], [sz - 8, sz + 8], "#c3c9cc", { low: "#a8b0b4" });
  for (let k = 0; k < (fine ? 8 : 3); k++) { const u = sx - 18 + k * (36 / (fine ? 8 : 3)); box(p, [u, u + 36 / (fine ? 8 : 3) - 1], [H + 11, H + 11.6], [sz - 9.5, sz + 9.5], WHITE); }
}, { turned: true });
