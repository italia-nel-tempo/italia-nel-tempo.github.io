// palazzo-reale-napoli: la lunga facciata di mattoni rosati e piperno grigio sulla piazza del Plebiscito, con le statue nelle
// nicchie tra le arcate, due piani di finestre e la torretta dell'orologio; dietro, i cortili. Membro di un complesso: sta
// come nel mondo. Le regole di WORKS (works.js).
import { box, drum, faces, line, light, moved, pane, plate, prism, roof, shade, wall, work } from "../parts.js";

export default work("palazzo-reale-napoli", {
  larghezza_m: 233, lunghezza_m: 137, altezza_facciata_m: 31, altezza_m: 37, finestre_piano: 21, statue: 8,
}, (p, fine, m) => {
  const BRICK = "#c4846a", PIPERNO = "#8a8580", TRIM = "#a39d95", DARK = "#3c332d", GLASS = "#e4e0d4", ROOF = "#a9765c", EAST = "#c9906f", MARBLE = "#efebe0";
  const H = m.altezza_facciata_m, ang = 30 * Math.PI / 180, ry = ang;
  // il contorno della mappa, in metri: u verso est-nord-est, v verso nord-nord-ovest
  const OUT = [[9, -71], [33, -71], [33, -51], [118, -50], [213, -49], [213, -69], [241, -69], [241, 10], [102, 9], [101, 53], [79, 52], [79, 44], [29, 43], [28, 66], [8, 66]];
  const c = Math.cos(ang), s = Math.sin(ang), world = OUT.map(([u, v]) => [u * c - v * s, -(u * s + v * c)]);
  const mid = i => (Math.min(...world.map(q => q[i])) + Math.max(...world.map(q => q[i]))) / 2;
  // locale: x = u, z = −v
  p.within(moved(-mid(0) + 0.35, 0, -mid(1) - 0.45, ry), () => {
    const block = (u0, u1, v0, v1, h, color, rise = 4.5) => {
      box(p, [u0, u1], [0, h], [-v1, -v0], color, { low: shade(color, 0.76), top: null });
      const along = u1 - u0 >= v1 - v0;
      roof(p, [u0, u1], [-v1, -v0], [h, h + rise], { axis: along ? "x" : "z", hip: Math.min(u1 - u0, v1 - v0) / 2, color: ROOF, wall: color });
    };
    // --- i corpi attorno ai cortili ------------------------------------------------------------------------------------
    block(9, 37, -50, 43, H, BRICK, 5);
    block(9, 33, -71, -50, H - 1, BRICK);
    block(9, 28, 43, 66, H - 1, BRICK);
    block(37, 101, 16, 44, H - 3, BRICK);
    block(79, 101, 44, 52, H - 5, EAST, 3);
    block(37, 72, -50, -20, H - 1, BRICK);
    block(72, 118, -50, 10, H - 2, BRICK, 5);
    block(118, 212, -49, -32, H - 4, EAST);
    block(118, 212, -17, 9, H - 4, EAST);
    block(212, 241, -43, 10, H - 4, EAST);
    block(213, 241, -69, -43, H - 2, EAST);

    // --- le finestre degli altri fronti ----------------------------------------------------------------------------------
    const rows = (a, b, h) => {
      const f = line([a[0], -a[1]], [b[0], -b[1]]);
      pane(p, f, f.span / 2, f.span / 2, h - 1.4, h - 0.2, PIPERNO, 0.5);
      if (!fine) { for (const y of [10.5, 19]) pane(p, f, f.span / 2, f.span / 2 - 1.5, y, y + 3.2, shade(PIPERNO, 0.8), 0.4); return; }
      pane(p, f, f.span / 2, f.span / 2, 8.6, 9.5, PIPERNO, 0.5);
      const n = Math.max(1, Math.round(f.span / 8));
      for (let i = 0; i < n; i++) for (const [y0, y1] of [[2, 6], [11, 15.5], [19, 23]]) pane(p, f, (i + 0.5) * f.span / n, 1.2, y0, y1, DARK, 0.4);
    };
    // ogni tratto del contorno si guarda da fuori
    OUT.forEach((a, k) => {
      const b = OUT[(k + 1) % OUT.length];
      if (a[0] < 10 && b[0] < 10) return;                      // la facciata sulla piazza è a parte
      const h = Math.max(a[0], b[0]) > 110 ? H - 4 : H - 2;
      rows(a, b, h);
    });

    // le finestre nei due cortili
    if (fine) for (const [u0, u1, v0, v1] of [[37, 72, -20, 16], [118, 212, -32, -17]]) {
      for (const [a, b] of [[[u0, v1], [u1, v1]], [[u1, v0], [u0, v0]], [[u1, v1], [u1, v0]], [[u0, v0], [u0, v1]]]) rows(a, b, H - 4);
    }

    // --- la facciata sulla piazza del Plebiscito --------------------------------------------------------------------------
    const front = line([8.6, -66], [8.6, 71]), n = m.finestre_piano, bay = front.span / n;
    wall(p, front, { y0: 0, y1: H, w: 0.4, color: BRICK, low: shade(BRICK, 0.85) });
    pane(p, front, front.span / 2, front.span / 2, 0, 9.4, PIPERNO, 0.5);
    for (const [y0, y1, out] of [[9.4, 10.6, 1], [17.8, 18.8, 0.8], [H - 1.6, H, 1.4]]) {
      pane(p, front, front.span / 2, front.span / 2, y0, y1, TRIM, out);
      p.quad(front(0, y1, out), front(front.span, y1, out), front(front.span, y1, 0.4), front(0, y1, 0.4), shade(TRIM, 1.08));
    }
    let statue = 0;
    const niches = new Set([1, 3, 5, 7, 13, 15, 17, 19].slice(0, m.statue));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * bay;
      // piano terra: arcate scure e, nelle nicchie, le statue bianche
      if (niches.has(i)) {
        light(p, front, u, bay * 0.3, 0.6, 5.4, { rise: bay * 0.3, seg: fine ? 5 : 2, color: "#b8765d", w: 0.65 });
        if (fine) { pane(p, front, u, 0.8, 1.6, 5.6, MARBLE, 0.8); pane(p, front, u, 0.45, 5.6, 6.5, MARBLE, 0.8); } else pane(p, front, u, 0.8, 1.6, 6.4, MARBLE, 0.8);
        statue++;
      } else light(p, front, u, bay * 0.33, 0, 5.4, { rise: bay * 0.33, seg: fine ? 5 : 2, color: DARK, w: 0.65 });
      // due piani di finestre bianche nelle cornici grigie
      for (const [y0, y1] of [[11.2, 15.4], [20.2, 24.2]]) {
        pane(p, front, u, 1.25, y0, y1, GLASS, 0.62);
        if (!fine) continue;
        pane(p, front, u, 1.7, y1, y1 + 0.5, PIPERNO, 0.7);
        p.tri(front(u - 1.7, y1 + 0.5, 0.7), front(u + 1.7, y1 + 0.5, 0.7), front(u, y1 + 1.6, 0.7), PIPERNO);
      }
      if (fine || i % 3 === 0) { pane(p, front, i * bay + 0.05, 0.5, 10.6, 17.8, PIPERNO, 0.6); pane(p, front, i * bay + 0.05, 0.5, 18.8, H - 1.6, PIPERNO, 0.6); }
    }
    // --- portale centrale con le colonne, balcone e torretta dell'orologio -------------------------------------------------
    const u = front.span / 2;
    light(p, front, u, 3.1, 0, 6, { rise: 3.1, seg: fine ? 6 : 2, color: DARK, w: 0.9 });
    for (const d of [-5.2, -3.8, 3.8, 5.2]) if (fine) pane(p, front, u + d, 0.4, 0, 8.6, "#b9b4ac", 1.4);
    pane(p, front, u, 6.4, 8.8, 10.4, MARBLE, 1.6);
    const tower = (y0, y1, half, color) => box(p, [9, 13], [y0, y1], [-2.5 - half, -2.5 + half], color);
    tower(H, H + 3.8, 2.6, TRIM);
    pane(p, front, u, 1.4, H + 0.7, H + 3.3, MARBLE, 0.4 - (9 - 8.6) + 0.1);
    tower(H + 3.8, H + 5, 1.6, PIPERNO);
    drum(p, { x: 11, z: -2.5, n: 6, r0: 1.3, r1: 0, y0: H + 5, y1: m.altezza_m, color: PIPERNO });
  });
}, { turned: false, giro: 100 });
