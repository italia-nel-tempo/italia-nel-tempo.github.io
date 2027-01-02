// castel-dell-ovo: la lunga massa di tufo giallo che sorge dal mare sul suo isolotto, con le mura alte a scarpa, due torrioni
// più alti e il pontile verso la riva. Il fronte mostra il fianco lungo, con la riva a sinistra. Le regole di WORKS (works.js).
import { WATER, box, jitter, line, moved, pane, plate, prism, shade, work } from "../parts.js";

export default work("castel-dell-ovo", {
  larghezza_m: 214, lunghezza_m: 55, altezza_m: 34, corpi_alti: 2,
}, (p, fine, m) => {
  const TUFA = "#c0a06c", LOW = "#a2845a", HIGH = "#b79663", DARK = "#3b2d22", ROCK = "#8d7a5d";
  // il contorno della mappa girato: x lungo il castello (a sinistra la riva, a nord), z verso chi guarda (il mare a ovest)
  const OUT = [[-79, 1], [-68, 11], [-75, 31], [-72, 36], [-56, 41], [-38, 34], [-7, 41], [2, 38], [8, 38], [13, 37], [20, 31], [37, 25], [56, 22], [98, 21], [127, 15], [135, 11],
    [135, -9], [111, -9], [109, -1], [84, -6], [69, -6], [57, -5], [30, -14], [-24, -14], [-46, -11], [-56, 0], [-70, -10], [-75, -4]];
  const W = m.larghezza_m, mx = (135 - 79) / 2, mz = (41 - 14) / 2, H = m.altezza_m;
  p.within(moved(-mx + 8.76, 0, -mz), () => {
    // --- il mare, gli scogli e il pontile ---------------------------------------------------------------------------------
    const around = (k, extra) => OUT.map(([x, z]) => [mx + (x - mx) * k, mz + (z - mz) * k + Math.sign(z - mz) * extra]);
    p.land(() => {
      plate(p, around(1.07, 11), 0, WATER);
      const toe = around(1.035, 5), lip = around(0.99, 0.5);
      toe.forEach((a, k) => {
        const j = (k + 1) % toe.length, b = toe[j];
        p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [lip[j][0], 3 + jitter(j) * 2, lip[j][1]], [lip[k][0], 3 + jitter(k) * 2, lip[k][1]], shade(ROCK, 0.85 + jitter(k * 7) * 0.35));
      });
      box(p, [-104, -74], [0, 3], [-12, -3], "#b3a58a");
    });
    // --- le mura a scarpa, con le merlature --------------------------------------------------------------------------------
    const cen = (x0, z0) => [x0, z0];
    const wallH = OUT.map(([x]) => (x < -40 ? 22 : x > 100 ? 23 : 20));
    const top = around(0.985, -1);
    OUT.forEach((a, k) => {
      const j = (k + 1) % OUT.length, b = OUT[j], tone = shade(TUFA, 0.86 + jitter(k * 5) * 0.22), h = (wallH[k] + wallH[j]) / 2;
      p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [top[j][0], h, top[j][1]], [top[k][0], h, top[k][1]], [shade(tone, 0.68), shade(tone, 0.68), tone, tone]);
      let f = line(cen(...top[k]), cen(...top[j]));
      const out = d => Math.hypot(f(f.span / 2, 0, d)[0] - mx, (f(f.span / 2, 0, d)[2] - mz) * 4);
      if (out(1) < out(-1)) f = line(top[j], top[k]);
      if (fine) {
        for (let u = 2; u < f.span - 2; u += 5.5) pane(p, f, u, 1.3, h - 0.1, h + 1.6, tone, 0.05);
        for (let u = 5; u < f.span - 3; u += 11) for (const y of [8, 14]) pane(p, f, u, 0.8, y, y + 2, DARK, 0.6);
      }
    });
    plate(p, top, 20, shade(LOW, 1.05));
    // --- i corpi sopra le mura ---------------------------------------------------------------------------------------------
    const block = (x0, x1, z0, z1, h, color, merli = true) => {
      box(p, [x0, x1], [20, h], [z0, z1], color, { low: shade(color, 0.85), top: shade(color, 1.08) });
      if (!fine || !merli) return;
      for (const f of [line([x0, z1], [x1, z1]), line([x1, z0], [x0, z0])]) {
        for (let u = 3; u < f.span - 2; u += 7) pane(p, f, u, 0.9, h - 5, h - 2.6, DARK, 0.1);
        for (let u = 1; u < f.span - 1; u += 4) pane(p, f, u, 0.9, h, h + 1.2, color, 0.02);
      }
    };
    block(-62, -38, -6, 24, H - 2, HIGH);                  // il torrione verso la riva
    block(-38, 20, -8, 22, 27, TUFA);
    block(20, 62, -2, 14, 25, LOW);
    block(62, 88, -3, 15, H - 5, HIGH);
    block(96, 126, -6, 13, 26, TUFA);
    block(-56, -44, 2, 16, H, shade(HIGH, 0.94), false);
    // il corpo basso davanti, verso la riva
    prism(p, [[-70, 38], [-30, 45], [-30, 30], [-68, 26]], 0, 10, { color: LOW, top: shade(LOW, 1.15) });
  });
}, { turned: true });
