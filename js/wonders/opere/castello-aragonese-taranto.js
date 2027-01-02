// castello-aragonese-taranto: il quadrilatero di pietra dorata coi quattro torrioni tondi, larghi quanto alti, e il cortile, in
// riva al canale navigabile. Le regole di WORKS (works.js). Fronte verso +z (il lato sul canale). I pezzi comuni sono in parts.js.
import { box, corbels, drum, light, line, pane, plate, prism, ringAt, shade, work, jitter, WATER, WOOD } from "../parts.js";

// dal contorno sulla mappa (est, sud), girato perché il lato sul canale guardi a +z e centrato
const C = Math.cos(-78 * Math.PI / 180), S = Math.sin(-78 * Math.PI / 180);
const turn = ([x, z]) => [x * C + z * S - 6.2, -x * S + z * C - 1.4];
// torrioni: [centro, raggio]. Ordine: sud (grande, a sinistra sul canale), est, nord, ovest
const TOWERS = [[[31, 49], 12], [[45, -12], 9.5], [[-17, -41], 9.5], [[-44, 4], 9.5]].map(([c, r]) => [turn(c), r]);
const YARD = [[12, 28], [19, 3], [-6, -21], [-23, 7]].map(turn);
const WING = [[45, -12], [50, -53], [31, -61], [9, -28]].map(turn);

export default work("castello-aragonese-taranto", {
  larghezza_m: 120.4, profondita_m: 118, altezza_m: 20, torrione_diametro_m: 20, torrioni: 4,
}, (p, fine, m) => {
  const STONE = "#c9ad76", LOW = "#a98f62", TOPC = "#dcc596", FLOOR = "#b39d7a", DARK = "#3f3324", QUAY = "#c8bda4", GREEN = "#55733a";
  const H = 17, corner = TOWERS.map(t => t[0]);

  // le quattro ali fra i torrioni e il cortile
  corner.forEach((a, k) => {
    const b = corner[(k + 1) % 4], ya = YARD[k], yb = YARD[(k + 1) % 4];
    const flip = k => [k[0], k[1]];
    const out = line(flip(a), flip(b));
    p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], [LOW, LOW, STONE, STONE]);
    p.quad([ya[0], 0, ya[1]], [yb[0], 0, yb[1]], [yb[0], H, yb[1]], [ya[0], H, ya[1]], shade(LOW, 0.85));
    p.quad([a[0], H, a[1]], [b[0], H, b[1]], [yb[0], H, yb[1]], [ya[0], H, ya[1]], FLOOR);
    const L = out.span, w = (u, y, d = 0) => out(u, y, d);
    // la fascia di archetti, le feritoie e il parapetto
    const sign = (() => { const [x, , z] = out(L / 2, 0, 1); return Math.hypot(x, z) > Math.hypot(...[out(L / 2, 0)[0], out(L / 2, 0)[2]]) ? 1 : -1; })();
    const f = Object.assign((u, y, d = 0) => w(u, y, d * sign), { span: L });
    corbels(p, f, { u0: 6, u1: L - 6, n: fine ? Math.round(L / 2.4) : 5, y0: 9.4, y1: 10.5, out: 0.6, lip: 0.4, color: TOPC, dark: DARK });
    p.quad(f(0, H - 0.9, 0.35), f(L, H - 0.9, 0.35), f(L, H + 0.4, 0.35), f(0, H + 0.4, 0.35), TOPC);
    if (fine) {
      for (let u = 13; u < L - 10; u += 5) { pane(p, f, u, 0.6, 13, 14.6, DARK, 0.25); if (jitter(u + k) < 0.5) pane(p, f, u + 2, 0.5, 6, 7, DARK, 0.25); }
      for (let i = 0; i < 40; i++) {
        const u = 6 + jitter(i * 3 + k) * (L - 14), y = 1 + jitter(i * 7 + k) * 14;
        if (y > 8.6 && y < 11.2) continue;
        pane(p, f, u, 0.9, y, y + 0.5, i % 3 ? shade(STONE, 0.86) : TOPC, 0.06);
      }
    }
    // l'ingresso sul canale
    if (k === 0) {
      pane(p, f, L * 0.52, 4, 0, H + 1.6, shade(STONE, 1.06), 0.5);
      light(p, f, L * 0.52, 1.9, 0, 3.6, { color: DARK, frame: TOPC, w: 0.62 });
      light(p, f, L * 0.52, 1.6, 8, 11.5, { color: DARK, frame: TOPC, w: 0.62 });
    }
  });
  plate(p, YARD, 0.3, shade(FLOOR, 1.06));
  prism(p, WING, 0, 14, { color: STONE, low: LOW, top: FLOOR });
  // le case del castello sulle terrazze
  box(p, [-24, -12], [H, H + 2.8], [6, 16], TOPC, { top: "#b07a5e" });

  // i quattro torrioni
  const n = fine ? 24 : 10;
  TOWERS.forEach(([[x, z], r], k) => {
    const h = m.altezza_m;
    drum(p, { x, z, n, r0: r + 0.7, r1: r, y0: 0, y1: 6, color: STONE, low: LOW, top: null });
    drum(p, { x, z, n, r0: r, y0: 6, y1: h - 1, color: shade(STONE, 1.03), low: STONE, top: null });
    drum(p, { x, z, n, r0: r + 0.15, y0: h - 1, y1: h, color: TOPC, top: FLOOR });
    const ring = ringAt(x, z, r);
    corbels(p, ring, { n: fine ? 28 : 8, y0: 9.4, y1: 10.6, out: 0.7, lip: 0.4, color: TOPC, dark: DARK, cut: n });
    if (fine) {
      drum(p, { x, z, n, r0: r + 0.35, y0: 5.8, y1: 6.4, color: TOPC, top: null });
      for (let i = 0; i < 8; i++) pane(p, ring, (i + 0.5) / 8, 0.012, i % 2 ? 13 : 15, i % 2 ? 14.2 : 16.2, DARK, 0.2);
    }
  });

  // la banchina, le aiuole e il canale davanti
  p.land(() => {
    const [a, b] = [TOWERS[0][0], TOWERS[1][0]], z = Math.max(a[1] + 13, b[1] + 11);
    plate(p, [[-60.2, z + 1], [51, z + 1], [51, a[1]], [-60.2, a[1]]], 0.12, QUAY);
    plate(p, [[-60.2, 59], [60.2, 59], [60.2, z + 1], [-60.2, z + 1]], 0, WATER);
    plate(p, [[51, z + 1], [60.2, z + 1], [60.2, -59], [51, -59]], 0, WATER);
    for (const x of [-22, -12, -2]) box(p, [x - 3, x + 3], [0, 1], [z - 8, z - 4], GREEN, { low: shade(GREEN, 0.7) });
    drum(p, { x: 36, z: z - 4, n: 5, r0: 0.5, y0: 0, y1: 6, color: WOOD, top: null });
    drum(p, { x: 36, z: z - 4, n: 7, r0: 3.4, r1: 0, y0: 5.4, y1: 7.6, color: GREEN });
  });
}, { turned: true });
