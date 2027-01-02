// cisternone-livorno: il portico a otto colonne e sopra, grande, la nicchia a mezza cupola coi cassettoni; le due ali basse
// ai lati e la cisterna spoglia dietro. Fronte verso +z.
import { band, box, columns, faces, light, line, pane, plate, shade, wall, work } from "../parts.js";

const OCHRE = "#cbb286", PALE = "#dccca5", STAIN = "#7d7460", HOLLOW = "#c2ab80", COFFER = "#735e40", WINDOW = "#4d3a2a", DOOR = "#4a3322", TILE = "#a86f55", SHELL = "#b3a585";

export default work("cisternone-livorno", {
  larghezza_m: 46.3, profondita_m: 56.1, altezza_m: 24, colonne: 8, nicchia_m: 19,
}, (p, fine, m) => {
  const X = m.larghezza_m / 2 - 0.4, F = m.profondita_m / 2, ZB = -F, ZW = F - 1.6, ZN = F - 4.6, ZM = F - 22;
  const W = 12.6, R = m.nicchia_m / 2 - 1.4, OUT = m.nicchia_m / 2, SPRING = m.altezza_m - OUT, DECK = 11.4, WING = 15.4;

  // --- la cisterna dietro, a T, liscia ---
  for (const [x, z0, z1] of [[20.5, ZB + 12, ZM], [16, ZB, ZB + 12]]) {
    for (const f of faces([-x, x], [z0, z1])) { wall(p, f, { y0: 0, y1: 11.5, color: shade(OCHRE, 0.92) }); if (fine) band(p, f, { y0: 10.7, y1: 11.5, out: 0.3, color: PALE }); }
    box(p, [-x, x], [11.45, 11.5], [z0, z1], TILE);
  }
  // --- le ali: due piani, lunetta in basso, tre finestre in alto ---
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? W : -X, x1 = s > 0 ? X : -W, f = faces([x0, x1], [ZM, ZW]);
    for (const g of [f.s, s > 0 ? f.e : f.w, s > 0 ? f.w : f.e, f.n]) {
      wall(p, g, { y0: 0, y1: WING, color: OCHRE });
      band(p, g, { y0: 9.3, y1: 10, out: 0.4, color: PALE });
      band(p, g, { y0: WING - 0.8, y1: WING, out: 0.4, color: STAIN });
    }
    box(p, [x0, x1], [WING - 0.05, WING], [ZM, ZW], TILE);
    light(p, f.s, f.s.span / 2, 1.7, 5.4, 5.4, { rise: 1.7, color: WINDOW, frame: fine ? PALE : null, edge: 0.4, seg: fine ? 8 : 2 });
    for (let k = 0; k < 3; k++) pane(p, f.s, f.s.span * (k + 0.5) / 3, 0.6, 11, 13.6, WINDOW, 0.1);
    if (!fine) continue;
    pane(p, f.s, f.s.span / 2, 0.35, 1.2, 4, WINDOW);
    const side = s > 0 ? f.e : f.w;
    for (let k = 0; k < 4; k++) { pane(p, side, side.span * (k + 0.5) / 4, 0.6, 11, 13.6, WINDOW); pane(p, side, side.span * (k + 0.5) / 4, 0.4, 2, 6, WINDOW); }
  }
  // --- il portico: muro di fondo con le porte, le otto colonne tuscaniche, la trabeazione col terrazzo ---
  const back = line([-W, ZN], [W, ZN]);
  wall(p, back, { y0: 0, y1: DECK, color: shade(OCHRE, 0.78) });
  for (const x of [-7, 0, 7]) pane(p, back, x + W, 1.25, 0, 5.2, DOOR);
  const front = line([-W + 1, F - 0.9], [W - 1, F - 0.9]);
  columns(p, front, { n: m.colonne - 1, last: true, y0: 0.5, y1: 8.4, r: 0.8, sides: fine ? 10 : 4, color: PALE });
  if (fine) columns(p, front, { n: m.colonne - 1, last: true, y0: 8.4, y1: 8.9, r: 1.05, sides: 4, color: PALE });
  box(p, [-W, W], [0, 0.5], [ZN, F], shade(OCHRE, 0.86));
  box(p, [-W, W], [8.8, DECK - 0.6], [ZN, F - 0.15], PALE, { low: shade(PALE, 0.9) });
  box(p, [-W - 0.3, W + 0.3], [DECK - 0.6, DECK], [ZN, F], STAIN, { top: shade(OCHRE, 0.9) });
  if (fine) { const t = line([-W, F - 0.15], [W, F - 0.15]); for (let k = 0; k <= 28; k++) pane(p, t, 0.4 + (t.span - 0.8) * k / 28, 0.2, 9.5, 10.4, shade(PALE, 0.78), 0.06); }

  // --- i due piloni ai lati della nicchia e il muro curvo sotto l'imposta, con le finestrelle ---
  for (const s of [-1, 1]) {
    const x = s > 0 ? [R, W] : [-W, -R];
    box(p, x, [DECK, WING], [ZN - 5, ZN + 0.2], OCHRE);
    box(p, [x[0] - 0.25, x[1] + 0.25], [WING - 0.6, WING], [ZN - 5.2, ZN + 0.45], STAIN);
    // i gradini ai piedi dell'arco
    for (let k = 0; k < (fine ? 4 : 2); k++) {
      const h = fine ? 0.9 : 1.8, x2 = OUT + (fine ? 0.65 : 1.3) * (fine ? 4 - k : 2 - k);
      box(p, s > 0 ? [R, x2] : [-x2, -R], [WING + k * h, WING + (k + 1) * h], [ZN - 1, ZN + 0.25], shade(OCHRE, 0.9), { top: STAIN });
    }
  }
  const na = fine ? 12 : 6, ne = fine ? 5 : 3;
  const at = (r, e, a) => [r * Math.cos(e) * Math.sin(a), SPRING + r * Math.sin(e), ZN - r * Math.cos(e) * Math.cos(a)];
  for (let i = 0; i < na; i++) {
    const a0 = -Math.PI / 2 + Math.PI * i / na, a1 = a0 + Math.PI / na;
    const [x0, , z0] = at(R, 0, a0), [x1, , z1] = at(R, 0, a1), g = line([x0, z0], [x1, z1]);
    wall(p, g, { y0: DECK, y1: SPRING, color: HOLLOW });
    if (fine) { band(p, g, { y0: SPRING - 0.5, y1: SPRING, out: 0.35, color: PALE }); if (i % 2) pane(p, g, g.span / 2, 0.5, DECK + 0.4, DECK + 1.9, WINDOW); }
    // la mezza cupola: dentro i cassettoni, fuori il guscio
    for (let j = 0; j < ne; j++) {
      const e0 = Math.PI / 2 * j / ne, e1 = Math.PI / 2 * (j + 1) / ne;
      const cell = [at(R, e0, a0), at(R, e0, a1), at(R, e1, a1), at(R, e1, a0)];
      p.quad(...cell, j === ne - 1 ? PALE : HOLLOW);
      p.quad(at(OUT - 0.1, e0, a0), at(OUT - 0.1, e0, a1), at(OUT - 0.1, e1, a1), at(OUT - 0.1, e1, a0), SHELL);
      if (j < ne - 1 && (fine || (i + j) % 2)) {
        const da = (a1 - a0) * 0.17, de = (e1 - e0) * 0.17;
        p.quad(at(R - 0.08, e0 + de, a0 + da), at(R - 0.08, e0 + de, a1 - da), at(R - 0.08, e1 - de, a1 - da), at(R - 0.08, e1 - de, a0 + da), COFFER);
      }
    }
  }
  // l'arco di pietra sul fronte della nicchia
  const n = fine ? 20 : 10, rim = (r, k, z) => [r * Math.cos(Math.PI * k / n), SPRING + r * Math.sin(Math.PI * k / n), z];
  for (let k = 0; k < n; k++) {
    p.quad(rim(R, k, ZN + 0.4), rim(R, k + 1, ZN + 0.4), rim(OUT, k + 1, ZN + 0.4), rim(OUT, k, ZN + 0.4), k % 2 ? PALE : shade(PALE, 0.95));
    p.quad(rim(OUT, k, ZN + 0.4), rim(OUT, k + 1, ZN + 0.4), rim(OUT, k + 1, ZN - 0.8), rim(OUT, k, ZN - 0.8), STAIN);
    p.quad(rim(R, k, ZN + 0.4), rim(R, k + 1, ZN + 0.4), rim(R, k + 1, ZN), rim(R, k, ZN), shade(OCHRE, 0.8));
  }
  // il tetto del corpo centrale dietro la nicchia
  for (const s of [-1, 1]) box(p, s > 0 ? [OUT, W] : [-W, -OUT], [0, DECK], [ZM, ZN - 5], OCHRE, { top: TILE });
  box(p, [-OUT, OUT], [0, DECK], [ZM, ZN - OUT], OCHRE, { top: TILE });
  plate(p, [[-OUT, ZN], [OUT, ZN], [OUT, ZN - OUT], [-OUT, ZN - OUT]], DECK - 0.02, shade(PALE, 0.86));
}, { turned: true });
