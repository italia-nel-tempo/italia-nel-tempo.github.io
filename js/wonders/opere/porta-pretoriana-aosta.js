// porta-pretoriana-aosta: due cortine parallele di blocchi di puddinga, ognuna con un grande arco fra due piccoli, il cortile
// d'armi in mezzo e la torre a nord. Le regole di WORKS (works.js). Sta come nel mondo (la fronte esterna, col marmo, verso
// est-nord-est). I pezzi comuni sono in parts.js.
import { bow, box, faces, jitter, line, moved, pane, roof, shade, slab, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#928a79", DEEP = "#6d665a", BLOCK = "#aba290", MARBLE = "#d9d5c8", GREY = "#8c9096", PALE = "#b1a998", SLATE = "#55524e", DARK = "#2f261e";

export default work("porta-pretoriana-aosta", {
  larghezza_m: 20.9, lunghezza_m: 32.6, altezza_m: 18, muro_est_m: 11.5, muro_ovest_m: 8.5, fornice_centrale_largo_m: 7,
  fornice_laterale_largo_m: 2.65, fornici: 6,
}, (p, fine, m) => p.within(moved(0, 0, 0, 21 * Math.PI / 180), () => {
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, seg = fine ? 10 : 4;
  const MID = 5.8, LEN = 20.7, R = m.fornice_centrale_largo_m / 2, r = m.fornice_laterale_largo_m / 2;
  const doors = [[-6.3, r, 2.7], [0, R, 3.2], [6.3, r, 2.7]].slice(0, m.fornici / 2);
  const tint = y => shade(STONE, 0.78 + 0.22 * Math.min(1, y / 4));

  // una cortina fra x0 e x1: lastra col profilo dei tre fornici; out = la faccia verso fuori
  const curtain = (x0, x1, h, outer) => {
    const t = x1 - x0, half = LEN / 2, windows = [];
    // nella slab a corre da sud a nord (−z) e d verso est (+x)
    p.within(moved((x0 + x1) / 2, 0, MID, Math.PI / 2), () => {
      const outline = [[-half, 0]];
      for (const [c, rad, spring] of doors) outline.push([c - rad, 0], ...bow(c, rad, spring, rad, seg), [c + rad, 0]);
      outline.push([half, 0], [half, h]);
      // la cima: spianata a est, sbrecciata a ovest
      if (!outer) outline.push([half * 0.45, h], [half * 0.38, h - 0.8], [-half * 0.1, h - 0.8], [-half * 0.18, h]);
      outline.push([-half, h]);
      if (outer && fine) for (let k = 0; k < 7; k++) {
        const c = -7.5 + k * 2.5;
        windows.push([[c - 0.5, 8], ...bow(c, 0.5, 9, 0.5, 4), [c + 0.5, 8]]);
      }
      slab(p, { outline, holes: windows, z: [-t / 2, t / 2], color: tint, reveal: DEEP, cut: (a, b) => a[1] > 0 || b[1] > 0 });
    });
    // le due facce: ghiere dei fornici e blocchi
    for (const s of [-1, 1]) {
      const x = s > 0 ? x1 : x0, f = s > 0 ? line([x, MID + half], [x, MID - half]) : line([x, MID - half], [x, MID + half]);
      const marble = outer && s > 0;
      for (const [c, rad, spring] of doors) {
        const u = half + s * c, inner = bow(u, rad, spring, rad, seg), ext = bow(u, rad + (rad > 2 ? 1 : 0.6), spring, rad + (rad > 2 ? 1 : 0.6), seg);
        for (let i = 0; i < seg; i++) {
          p.quad(f(...inner[i], 0.15), f(...inner[i + 1], 0.15), f(...ext[i + 1], 0.15), f(...ext[i], 0.15), shade(marble ? GREY : PALE, i % 2 ? 1 : 1.12));
        }
      }
      if (marble) {
        for (const [y0, y1, w, color] of [[8, 8.35, 0.25, GREY], [h - 1.9, h - 0.9, 0.2, MARBLE], [h - 0.9, h, 0.35, shade(MARBLE, 0.9)]]) {
          if (fine && y0 < 9) continue;
          pane(p, f, half, half, y0, y1, color, w);
        }
        if (!fine) continue;
        p.quad(f(half - 4.6, 6, 0.22), f(half + 4.6, 6, 0.22), f(half + 4.6, 7.4, 0.22), f(half - 4.6, 7.4, 0.22), shade(MARBLE, 0.88));
      } else if (!fine) continue;
      for (let k = 0; k < 60; k++) {
        const u = 0.9 + jitter(k * 7 + x) * (LEN - 1.8), y = 0.3 + jitter(k * 13 + s) * (Math.min(h, outer ? 7.6 : h) - 1.5);
        const free = doors.every(([c, rad, spring]) => Math.abs(u - half - s * c) > rad + 1.9 || y > spring + rad + 1.3);
        if (free) pane(p, f, u, 0.45 + jitter(k) * 0.4, y, y + 0.6, shade(BLOCK, 0.82 + jitter(k * 3) * 0.3), 0.06);
      }
    }
  };
  curtain(-X + 0.15, -X + 4.85, m.muro_ovest_m, false);
  curtain(X - 5.85, X - 0.35, m.muro_est_m, true);

  // --- la torre a nord, con l'ala più bassa verso est --------------------------------------------------------------------
  const H = m.altezza_m, back = -Z, front = -Z + 12.1, west = [-X + 2.25, -X + 8], east = [-X + 8, -X + 11.45];
  box(p, west, [0, H - 1.5], [back, front], STONE, { low: shade(STONE, 0.76), top: null });
  roof(p, [west[0] - 0.4, west[1] + 0.4], [back, front + 0.4], [H - 1.5, H], { axis: "z", hip: 2.8, color: SLATE });
  box(p, east, [0, 11], [back + 0.6, front - 0.4], shade(STONE, 1.06), { low: shade(STONE, 0.8), top: null });
  roof(p, [east[0], east[1] + 0.3], [back + 0.6, front - 0.4], [11, 12.4], { axis: "z", color: SLATE, wall: STONE });
  for (const [xs, z1, rows, high] of [[west, front, [7, 10.8], true], [east, front - 0.4, [4.5, 8], false]]) {
    const f = faces(xs, [back, z1]);
    for (const g of [f.s, f.n]) {
      for (const y of rows) pane(p, g, g.span / 2, 0.55, y, y + 1.4, DARK, 0.08);
      arched(p, g, g.span / 2, 1, 0, 2.2, { seg: fine ? 5 : 2, color: DARK });
    }
    if (high) for (const g of [f.s, f.n, f.w, f.e]) for (const s of [-1, 1]) pane(p, g, g.span / 2 + s * g.span * 0.22, 0.4, H - 3, H - 2, DARK, 0.08);
  }
}));
