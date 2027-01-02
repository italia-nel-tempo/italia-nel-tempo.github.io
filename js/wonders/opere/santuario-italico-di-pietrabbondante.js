// santuario-italico-di-pietrabbondante: il teatro dei Sanniti, con l'orchestra a ferro di cavallo, i tre giri di sedili di
// pietra chiara, il pendio d'erba chiuso dal muro tondo, i due muri di sostegno obliqui con l'arco, i resti della scena e
// dietro, più in alto, il podio del tempio grande. Scena verso +z. I pezzi sono in parts.js.
import { TAU, box, column, faces, jitter, mix, plate, shade, slab, work } from "../parts.js";

export default work("santuario-italico-di-pietrabbondante", {
  larghezza_m: 56, profondita_m: 88, cavea_larghezza_m: 54, scena_lunghezza_m: 37.3, tempio_larghezza_m: 22, tempio_lunghezza_m: 35,
  altezza_m: 13, sedili: 3,
}, (p, fine, m) => {
  const STONE = "#d3d2c9", SEAT = "#c2c1b8", OLD = "#a9a89d", DIRT = "#a99e78", DARK = "#5f5c52";
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, R = m.cavea_larghezza_m / 2, C = D - 17.1;   // C = centro dell'orchestra
  const n = fine ? 28 : 9, IN = 6.2, ROW = 1.4, OUT = IN + m.sedili * ROW + 2.4, WALL = 5.4;

  // l'anello fra i raggi r0 e r1 alle quote y0 e y1, sul mezzo giro che guarda la scena
  const at = (k, r, y) => { const a = Math.PI / 2 + k / n * Math.PI; return [r * Math.sin(a), y, C + r * Math.cos(a)]; };
  const ring = (r0, y0, r1, y1, color) => {
    for (let k = 0; k < n; k++) p.quad(at(k, r0, y0), at(k + 1, r0, y0), at(k + 1, r1, y1), at(k, r1, y1), typeof color === "function" ? color(k) : color);
  };

  // il prato attorno e la terra dell'orchestra
  p.land(() => {
    box(p, [-W, W], [0, 0.4], [-D, D], "#6d7d44", { top: "#7f944f" });
    for (let k = 1; k < n; k++) p.tri(at(0, IN, 0.45), at(k, IN, 0.45), at(k + 1, IN, 0.45), DIRT);
  });

  // i tre giri di sedili con la spalliera, il camminamento e il muretto
  for (let i = 0; i < m.sedili; i++) {
    const a = IN + i * ROW, y = 0.4 + i * 0.75;
    ring(a, y, a, y + 0.75, shade(SEAT, 0.72));
    if (fine) ring(a, y + 0.75, a + ROW * 0.65, y + 0.75, STONE);
    ring(a + (fine ? ROW * 0.65 : 0), y + 0.75, a + ROW, y + 0.75, k => shade(SEAT, 0.9 + jitter(k + i * 9) * 0.18));
  }
  const walk = 0.4 + m.sedili * 0.75, edge = IN + m.sedili * ROW;
  ring(edge, walk, OUT - 0.6, walk, OLD);
  ring(OUT - 0.6, walk, OUT - 0.6, walk + 0.8, SEAT);
  ring(OUT - 0.6, walk + 0.8, OUT, walk + 0.8, STONE);

  // la parte alta, d'erba, e il muro di contenimento in grandi blocchi
  p.land(() => ring(OUT, walk + 0.6, R - 1.7, WALL - 0.4, k => mix("#748f49", "#849b52", jitter(k * 3))));
  ring(R - 1.7, WALL - 0.8, R - 1.7, WALL, shade(STONE, 0.82));
  ring(R - 1.7, WALL, R, WALL, STONE);
  ring(R, 0.4, R, WALL, k => shade(OLD, 0.88 + jitter(k + 2) * 0.24));
  for (let i = 0; i < (fine ? 5 : 0); i++) {               // le scalette del giro alto
    const k = Math.round((i + 1) * n / 6);
    p.quad(at(k - 0.25, OUT, walk + 0.75), at(k + 0.25, OUT, walk + 0.75), at(k + 0.18, R - 1.7, WALL - 0.25), at(k - 0.18, R - 1.7, WALL - 0.25), SEAT);
  }

  // i due muri di sostegno a trapezio, alti fuori e bassi verso il centro, con l'arco dell'ingresso
  for (const s of [-1, 1]) {
    const pts = [[12, 0.4], [19, 0.4], [19, 2.4], ...Array.from({ length: 7 }, (_, i) => [21 - 2 * Math.cos(Math.PI * i / 6), 2.4 + 2 * Math.sin(Math.PI * i / 6)]),
      [23, 2.4], [23, 0.4], [R, 0.4], [R, 6.2], [23, 6.2], [12, 1.6]];
    const outline = pts.filter((q, i) => !i || Math.abs(q[0] - pts[i - 1][0]) + Math.abs(q[1] - pts[i - 1][1]) > 0.01).map(([x, y]) => [s * x, y]);
    slab(p, { outline, z: [C, C + 1.8], color: y => shade(STONE, 0.8 + Math.min(0.2, y / 30)), reveal: OLD, cut: (a, b) => a[1] > 0.5 || b[1] > 0.5 });
    const tip = [[12, 1.6], [23, 6.2], [R, 6.2]];
    for (let i = 0; i < 2; i++) {
      const [[a, b], [c, d]] = [tip[i], tip[i + 1]];
      p.quad([s * a, b + 0.15, C - 0.2], [s * c, d + 0.15, C - 0.2], [s * c, d + 0.15, C + 2], [s * a, b + 0.15, C + 2], shade(STONE, 1.08));
    }
  }

  // la scena: i muretti dei sei ambienti e i blocchi rimasti del fronte
  const L = m.scena_lunghezza_m / 2, z0 = C + 7, z1 = D - 0.1;
  const low = (x0, x1, za, zb, h, color = OLD) => box(p, [x0, x1], [0.4, 0.4 + h], [za, zb], color, { low: shade(color, 0.75), top: shade(color, 1.12) });
  low(-L, L, z1 - 0.9, z1, 1.1);
  low(-L, L, z0 + 4, z0 + 4.8, 0.9);
  for (let k = 0; k <= 6; k += fine ? 1 : 3) { const x = -L + k * (2 * L - 0.8) / 6; low(x, x + 0.8, z0 + 4.8, z1 - 0.9, 0.9 + jitter(k) * 0.5); }
  for (const x of [-13, -4.8, 4.8, 13]) {
    low(x - 2.2, x + 2.2, z0, z0 + 1.3, 1, STONE);
    low(x - 1.9, x + 0.4 + jitter(x) * 1.4, z0 + 0.1, z0 + 1.2, 2.1, STONE);
  }

  // il tempio grande dietro il teatro: terrazzo, podio con la gradinata, le tre celle, i tronchi di colonna e il pilastro rimasto
  const T = m.tempio_larghezza_m / 2, back = -D + 0.6, fore = back + m.tempio_lunghezza_m;
  p.land(() => box(p, [-T - 5, T + 5], [0.4, 3.2], [-D, fore + 2], "#8c8a6a", { low: "#727052", top: "#89994f" }));
  box(p, [-T, T], [3.2, 5.9], [back, fore - 4], STONE, { low: shade(STONE, 0.72), top: "#bdb9a8" });
  for (const x of [-1, 1]) box(p, [x < 0 ? -T : 4, x < 0 ? -4 : T], [3.2, 5.9], [fore - 4, fore], STONE, { low: shade(STONE, 0.72) });
  for (let k = 0; k < 5; k++) box(p, [-4, 4], [3.2, 5.9 - (k + 1) * 0.5], [fore - 4 + k * 0.8, fore - 4 + (k + 1) * 0.8], shade(STONE, 0.96 - k * 0.02), { top: STONE });
  if (fine) for (const g of [faces([-T, T], [back, fore - 4]).e, faces([-T, T], [back, fore - 4]).w]) {
    for (const y of [3.5, 5.4]) p.quad(g(0, y, 0.25), g(g.span, y, 0.25), g(g.span, y + 0.5, 0.25), g(0, y + 0.5, 0.25), shade(STONE, 1.08));
  }
  const cella = (x0, x1, za, zb, h) => box(p, [x0, x1], [5.9, 5.9 + h], [za, zb], OLD, { top: shade(OLD, 1.15) });
  cella(-8, 8, back + 2, back + 3, 2.2);
  for (const x of [-8.5, -3.5, 2.5, 7.5]) cella(x, x + 1, back + 3, back + 16, 1.4);
  for (const x of [-7.5, -2.6, 2.6, 7.5]) column(p, x, fore - 7, { y0: 5.9, y1: 7.6 + jitter(x) * 1.2, r0: 0.75, n: fine ? 8 : 4, color: STONE });
  box(p, [6.2, 8.6], [5.9, 10], [back + 2, back + 4], STONE);
  box(p, [6.8, 8.1], [10, m.altezza_m], [back + 2.4, back + 3.6], shade(STONE, 0.94));
}, { turned: true });
