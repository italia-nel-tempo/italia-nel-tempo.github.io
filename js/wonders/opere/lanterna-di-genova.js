// lanterna-di-genova: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, TAU, WINDOW, box, columns, corbels, disc, drum, faces, jitter, line, moved, pane, plate, ring, roof, shade,
  sides, wall, windows, work,
} from "../parts.js";


// Lanterna di Genova: due tronchi quadrati di pietra uno sull'altro, ognuno col suo terrazzo su beccatelli, lo stemma della città
// sul tronco di sotto e in cima la lanterna di vetro; ai piedi il bastione.
export default work("lanterna-di-genova", {
  altezza_m: 77, tronchi: 2, lato_inferiore_m: 9, lato_superiore_m: 7, quota_terrazzo_inferiore_m: 36, quota_terrazzo_superiore_m: 69.95,
  diametro_lanterna_m: 4, bastione_m: 9,
}, (p, fine, m) => {
  const STONE = "#c9b79c", ROCK = "#a39a88", PALE = "#d3c4b0", base = m.bastione_m, H = base + m.altezza_m, dark = "#4b4138";
  p.within(moved(0, 0, 0, -0.5), () => {
    // bastione a scarpa con la garitta tonda, il piano e la casa del guardiano
    const foot = [[-15, 12], [9, 14], [16, 4], [13, -13], [-12, -14], [-17, -2]], top = foot.map(([x, z]) => [x * 0.76, z * 0.76]);
    foot.forEach((a, k) => {
      const b = foot[(k + 1) % 6], [c, d] = [top[k], top[(k + 1) % 6]], rows = fine ? 4 : 1;
      for (let j = 0; j < rows; j++) {
        const g = (q, r, v) => [q[0] + (r[0] - q[0]) * v, base * v, q[1] + (r[1] - q[1]) * v], [s, t] = [j / rows, (j + 1) / rows], tone = shade(ROCK, 0.8 + 0.2 * s + jitter(k * 7 + j) * 0.08);
        p.quad(g(a, c, s), g(b, d, s), g(b, d, t), g(a, c, t), [shade(tone, 0.92), shade(tone, 0.92), tone, tone]);
      }
      if (fine) { const f = line(c, d); pane(p, f, f.span / 2, f.span / 2, base, base + 1, PALE, 0); }
    });
    plate(p, top, base, "#b8ad97");
    drum(p, { x: -8.4, z: 7.6, n: fine ? 14 : 8, r0: 4.6, r1: 4, y0: 0, y1: base + 5, color: ROCK, top: "#b8ad97" });
    if (fine) { drum(p, { x: -8.4, z: 7.6, n: 14, r0: 4.3, y0: base + 4.6, y1: base + 5.2, color: PALE }); pane(p, line([-10.4, 11.75], [-6.4, 11.75]), 2, 0.7, base + 2.4, base + 3.6, WINDOW); }
    box(p, [2, 9.4], [base, base + 4.4], [-9, -3], PALE, { top: null });
    roof(p, [1.6, 9.8], [-9.4, -2.6], [base + 4.4, base + 6], { axis: "x", hip: 2.6, color: "#9a6a55" });
    // i due tronchi: feritoie, beccatelli su due file, parapetto
    const trunk = (h, y0, y1, crown, out, n) => {
      const f4 = faces([-h, h], [-h, h]), wide = faces([-h - out, h + out], [-h - out, h + out]), rows = fine ? 5 : 1;
      f4.forEach((f, k) => {
        for (let j = 0; j < rows; j++) {
          const [a, b] = [j, j + 1].map(v => y0 + (y1 - crown - y0) * v / rows), q = shade(STONE, 0.94 + jitter(j * 5 + h) * 0.1);
          wall(p, f, { y0: a, y1: b, color: q, low: j ? q : shade(q, 0.82) });
        }
        for (let j = 0; j < 2; j++) corbels(p, f,
          { u0: -out * (j + 0.5) / 2, u1: f.span + out * (j + 0.5) / 2, n: fine ? n : 4, y0: y1 - crown + j * crown * 0.4,
          y1: y1 - crown + (j + 1) * crown * 0.4,
          w: out * j / 2, out: out / 2, color: PALE, dark });
        if (fine) for (const [v, e] of [[0.12, 0.3], [0.3, -0.2], [0.76, 0.1]]) pane(p, f, h + e * h, 0.32, y0 + (y1 - y0) * v + k * 0.8, y0 + (y1 - y0) * v + 1.2 + k * 0.8, WINDOW);
      });
      wide.forEach(f => {
        wall(p, f, { y0: y1 - crown * 0.2, y1, color: PALE, low: PALE });
        if (fine) { pane(p, f, f.span / 2, f.span / 2, y1, y1 + 0.9, shade(PALE, 0.9), 0);
          windows(p, f, { n: 7, half: f.span / 7 * 0.36, rows: [[y1 + 0.15, y1 + 0.72]], color: "#8a7b6a", w: 0.06 }); }
      });
      plate(p, [[-h - out, h + out], [h + out, h + out], [h + out, -h - out], [-h - out, -h - out]], y1, "#b3a48f");
    };
    const y1 = base + m.quota_terrazzo_inferiore_m, y2 = base + m.quota_terrazzo_superiore_m;
    trunk(m.lato_inferiore_m / 2, base, y1, 6, 1.5, 9);
    trunk(m.lato_superiore_m / 2, y1, y2, 4.2, 1.1, 7);
    // stemma di Genova: croce rossa in un ovale bianco, cornice d'oro, corona
    const f = line([-m.lato_inferiore_m / 2, m.lato_inferiore_m / 2], [m.lato_inferiore_m / 2, m.lato_inferiore_m / 2]), mid = m.lato_inferiore_m / 2, y = base + 21;
    disc(p, f, mid, y, 3.3, "#dcae45", 0.14, fine ? 14 : 6, 1.42);
    disc(p, f, mid, y, 2.1, "#fbf7ec", 0.24, fine ? 14 : 6, 1.42);
    pane(p, f, mid, 0.42, y - 2.8, y + 2.8, "#c2322d", 0.34); pane(p, f, mid, 1.95, y - 0.45, y + 0.45, "#c2322d", 0.34);
    p.quad(f(mid - 1.5, y + 3.9, 0.3), f(mid + 1.5, y + 3.9, 0.3), f(mid + 1.9, y + 5.4, 0.3), f(mid - 1.9, y + 5.4, 0.3), "#b8352f");
    if (fine) for (const e of [-1.5, 0, 1.5]) p.tri(f(mid + e * 0.85 - 0.62, y + 5.3, 0.34), f(mid + e * 0.85 + 0.62, y + 5.3, 0.34), f(mid + e, y + 6.5, 0.34), "#dcae45");
    // la lanterna: basamento, vetri, cupolino a spicchi bianchi e rossi
    const r = m.diametro_lanterna_m / 2, n = fine ? 12 : 6;
    drum(p, { n, r0: r + 0.5, y0: y2, y1: y2 + 1, color: "#d9cfc0", top: "#8d8478" });
    drum(p, { n, r0: r, y0: y2 + 1, y1: y2 + 4.44, color: "#8fb0b4", low: "#5d7f86", top: null });
    if (fine) {
      columns(p, ring(r + 0.05), { n: 12, y0: y2 + 1, y1: y2 + 4.44, r: 0.11, sides: 3, color: "#4c5a56" });
      for (const v of [1, 2.7, 4.35]) drum(p, { n, r0: r + 0.12, y0: y2 + v, y1: y2 + v + 0.18, color: "#4c5a56", top: null });
    }
    const cap = [[r + 0.3, 4.44], [r * 0.86, 5.4], [r * 0.45, 6.05], [0.25, 6.3]], spin = (k, [q, v]) => [q * Math.sin((k - 0.5) * TAU / n), y2 + v, q * Math.cos((k - 0.5) * TAU / n)];
    for (let k = 0; k < n; k++) for (let i = 0; i < 3; i++) p.quad(spin(k, cap[i]), spin(k + 1, cap[i]), spin(k + 1, cap[i + 1]), spin(k, cap[i + 1]),
      k % (fine ? 4 : 2) < (fine ? 2 : 1) ? "#c93a31" : "#f6f1e6");
    drum(p, { n: 4, r0: 0.22, r1: 0.08, y0: y2 + 6.3, y1: H, color: "#5a5650" });
  });
}, { turned: true });
