// palazzo-farnese-caprarola: il palazzo a cinque lati coi cinque bastioni a punta, il cortile perfettamente rotondo al centro, la
// doppia scalinata davanti, le cinque grandi finestre ad arco e i muri giallo ocra e bianco. Le regole di WORKS (works.js). La
// facciata con la scalinata guarda +z. I pezzi comuni sono in parts.js.
import { TAU, arcade, box, inside, light, line, moved, pane, plate, ring, shade, sides, wall, work } from "../parts.js";

export default work("palazzo-farnese-caprarola", {
  larghezza_m: 82.5, profondita_m: 77.4, scalinata_m: 12, altezza_m: 35, cortile_m: 21.4, lati: 5,
}, (p, fine, m) => {
  const OCHRE = "#e6c583", WHITE = "#eee8d8", GREY = "#a29c90", STONE = "#c9b98f", TILE = "#a9785c", GLASS = "#3f5067", DARK = "#4a3a2c";
  const A = 30, R = A / Math.cos(Math.PI / m.lati), C = m.cortile_m / 2, H = m.altezza_m, base = 9;
  // il centro del cortile sta spostato dal centro dell'ingombro, che va dalla punta dietro al piede della scalinata
  const back = 43.2;

  const dz = back - (m.profondita_m + m.scalinata_m) / 2;
  p.within(moved(0, 0, dz), () => {
    // --- i cinque lati -------------------------------------------------------------------------------------------------
    sides(m.lati, R).forEach((f, side) => {
      const u = f.span / 2;
      wall(p, f, { y0: 0, y1: base, w: 0.4, color: GREY, low: shade(GREY, 0.75) });
      wall(p, f, { y0: base, y1: 25.6, color: WHITE, low: shade(WHITE, 0.86) });
      wall(p, f, { y0: 25.6, y1: H - 1.2, color: OCHRE, low: shade(OCHRE, 0.95) });
      // le fasce marcapiano e il cornicione
      for (const [y0, y1, w] of [[base - 0.4, base + 0.4, 0.8], [17.4, 18.2, 0.5], [25, 25.9, 0.7], [H - 1.2, H, 1]]) {
        p.quad(f(-w * 0.7, y0, w), f(f.span + w * 0.7, y0, w), f(f.span + w * 0.7, y1, w), f(-w * 0.7, y1, w), WHITE);
        p.quad(f(-w * 0.7, y1, w), f(f.span + w * 0.7, y1, w), f(f.span, y1), f(0, y1), shade(WHITE, 1.05));
      }
      const win = (at, half, y0, y1) => { pane(p, f, at, half * 1.5, y0 - 0.4, y1 + 0.4, WHITE, 0.12); pane(p, f, at, half, y0, y1, GLASS, 0.22); };
      // le cinque grandi arcate vetrate del piano nobile, coi riquadri rossi sopra
      for (let k = -2; k <= 2; k++) {
        const at = u + k * 4.9;
        if (!fine) { pane(p, f, at, 1.7, 18.5, 23.6, GLASS, 0.2); continue; }
        light(p, f, at, 1.55, 18.5, 22, { color: GLASS, seg: 5, w: 0.2 });
        pane(p, f, at, 1.7, 24, 24.8, "#bd7a55", 0.15);
        pane(p, f, at + 2.45, 0.28, 18.2, 25, shade(WHITE, 1.05), 0.3);
      }
      if (!fine) { for (let k = -3; k <= 3; k++) pane(p, f, u + k * 5.6, 1, 27, 31.5, GLASS, 0.15); return; }
      for (const s of [-1, 1]) { win(u + s * 16, 0.9, 19.4, 22.4); win(u + s * 15, 0.9, 11, 14); }
      // le lesene del piano alto e le sue due file di finestre
      for (let k = -4; k <= 4; k++) {
        const at = u + k * 4.9;
        win(at, 0.8, 27.4, 29.8); win(at, 0.7, 31.4, 32.8);
        if (k < 4) pane(p, f, at + 2.45, 0.4, 25.9, H - 1.2, WHITE, 0.2);
      }
      // le finestre inferriate del piano dei Prelati
      for (let k = -2; k <= 2; k++) if (side || k) win(u + k * 5.4, 1, 10.6, 14.4);
    });

    // --- i cinque bastioni a punta con la loro terrazza ------------------------------------------------------------------
    for (let k = 0; k < m.lati; k++) {
      const a = (k + 0.5) * TAU / m.lati, s = Math.sin(a), c = Math.cos(a);
      const pts = [[-7.2, 31], [-8.8, 36.2], [0, 43.2], [8.8, 36.2], [7.2, 31]].map(([u, r]) => [r * s + u * c, r * c - u * s]);
      const foot = pts.map(([x, z]) => [x * 1.02, z * 1.02]);
      for (let i = 0; i < 4; i++) {
        const g = line(pts[i], pts[i + 1]), [q, t] = [foot[i], foot[i + 1]];
        p.quad([q[0], 0, q[1]], [t[0], 0, t[1]], [pts[i + 1][0], base, pts[i + 1][1]], [pts[i][0], base, pts[i][1]], [shade(GREY, 0.75), shade(GREY, 0.75), GREY, GREY]);
        wall(p, g, { y0: base, y1: 17, color: OCHRE, low: shade(OCHRE, 0.88) });
        wall(p, g, { y0: 17, y1: 19, w: 0.3, color: WHITE });
        if (fine) { pane(p, g, 0.9, 0.9, base, 17, WHITE, 0.15); pane(p, g, g.span - 0.9, 0.9, base, 17, WHITE, 0.15); }
      }
      plate(p, pts, 17.6, "#c8bca4");
    }

    // --- il cortile rotondo a due ordini di logge ------------------------------------------------------------------------
    const round = inside(ring(C), 0);
    if (fine) {
      for (const [y0, y1] of [[base, 18], [18, 27]]) {
        arcade(p, round, { n: 10, y0, y1, open: 0.7, sill: y0 + 0.4, spring: y0 + 4.6, rise: 2.2, seg: 3, depth: 1.6, color: WHITE, low: shade(WHITE, 0.85), dark: "#7d6a52" });
      }
      for (let k = 0; k < 20; k++) {
        const u = k / 20;
        p.quad(round(u, 27), round(u + 0.05, 27), round(u + 0.05, H - 1), round(u, H - 1), OCHRE);
        for (const y of [18, 27]) p.quad(round(u, y - 0.3, 0.4), round(u + 0.05, y - 0.3, 0.4), round(u + 0.05, y + 0.3, 0.4), round(u, y + 0.3, 0.4), WHITE);
        if (k % 2) pane(p, round, u, 0.012, 28.5, 31.5, GLASS, 0.15);
      }
    } else {
      for (let k = 0; k < 10; k++) {
        p.quad(round(k / 10, base), round((k + 1) / 10, base), round((k + 1) / 10, H - 1), round(k / 10, H - 1), OCHRE);
        pane(p, round, (k + 0.5) / 10, 0.028, 19, 25, DARK, 0.15);
      }
    }
    const circle = Array.from({ length: 20 }, (_, k) => [C * Math.sin(k / 20 * TAU), C * Math.cos(k / 20 * TAU)]);
    plate(p, circle, base, "#b9ab92");

    // --- il tetto basso, dal pentagono al cerchio del cortile ------------------------------------------------------------
    const edge = a => { const step = TAU / m.lati, off = ((a + step / 2) % step + step) % step - step / 2; return A / Math.cos(off); };
    const n = fine ? 20 : 10;
    const at = (k, r, y) => { const a = k / n * TAU; return [r(a) * Math.sin(a), y, r(a) * Math.cos(a)]; };
    const mid = a => (edge(a) + C) / 2;
    for (let k = 0; k < n; k++) {
      // lati del pentagono: il fronte è il lato intorno ad a = 0, gli angoli a metà passo
      const tone = shade(TILE, 0.86 + 0.14 * Math.cos((k + 0.5) / n * TAU));
      p.quad(at(k, edge, H - 0.6), at(k + 1, edge, H - 0.6), at(k + 1, mid, H), at(k, mid, H), tone);
      p.quad(at(k, mid, H), at(k + 1, mid, H), at(k + 1, () => C, H - 1), at(k, () => C, H - 1), shade(tone, 0.85));
    }

    // --- la doppia scalinata a forbice, col portone a bugne al piano della piazza --------------------------------------
    const z0 = A + 0.4, z1 = A + 3.4 + m.scalinata_m;
    box(p, [-5, 5], [0, base], [z0, z1 - 5], shade(GREY, 1.05), { top: "#c8bca4" });
    const door = line([-5, z1 - 5], [5, z1 - 5]);
    light(p, door, 5, 1.8, 0, 4.4, { frame: GREY, edge: 1.1, color: "#6b4a30", seg: fine ? 5 : 2, w: 0.2 });
    light(p, line([-5, z0], [5, z0]), 5, 1.7, base, base + 3.6, { color: DARK, seg: fine ? 5 : 2, w: 0.5 });
    for (const s of [-1, 1]) {
      // due rampe per parte: da terra verso il centro, la prima davanti e la seconda dietro
      for (const [x0, x1, y0, y1, za, zb] of [[29, 8, 0, 5, z1 - 5, z1], [24, 5, 4, base, z0, z1 - 5]]) {
        const a = [s * x0, y0], b = [s * x1, y1];
        p.quad([a[0], y0, za], [a[0], y0, zb], [b[0], y1, zb], [b[0], y1, za], "#d8cdb4");
        p.quad([a[0], 0, zb], [b[0], 0, zb], [b[0], y1, zb], [a[0], y0, zb], STONE);
        p.quad([a[0], 0, za], [b[0], 0, za], [b[0], y1, za], [a[0], y0, za], shade(STONE, 0.9));
        p.quad([a[0], y0 + 1.1, zb], [b[0], y1 + 1.1, zb], [b[0], y1 + 0.5, zb], [a[0], y0 + 0.5, zb], WHITE);
        if (fine) for (let k = 0; k <= 8; k++) {
          const x = a[0] + (b[0] - a[0]) * k / 8, y = y0 + (y1 - y0) * k / 8;
          pane(p, line([x - 1, zb], [x + 1, zb]), 1, 0.25, y, y + 0.9, WHITE, 0.05);
        }
        p.quad([b[0], 0, za], [b[0], 0, zb], [b[0], y1, zb], [b[0], y1, za], shade(STONE, 0.85));
      }
      box(p, [s > 0 ? 5 : -8, s > 0 ? 8 : -5], [0, 5], [z1 - 5, z1], STONE, { top: "#d8cdb4" });
    }
  });
}, { turned: true });
