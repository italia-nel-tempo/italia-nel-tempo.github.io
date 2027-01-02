// mura-di-cittadella: la cinta ellittica di mattoni merlata, con le torri a passo regolare, le quattro porte coi torrioni, il
// fossato tutto attorno e le case dentro. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { TAU, WATER, box, faces, jitter, lerp, light, line, merlons, moved, plate, roof, shade, work } from "../parts.js";

// Il filo esterno delle mura, dai contorni sulla mappa: 32 punti [x, z] dal sud verso est.
const RING = [[0, 243], [49.1, 247], [103.6, 250.1], [149.6, 223.9], [176.8, 176.8], [196.4, 131.2], [210.6, 87.3], [218.9, 43.5],
  [224.3, 0], [222, -44.2], [208.9, -86.5], [191, -127.6], [171.6, -171.6], [138, -206.6], [96.3, -232.6], [50, -251.2], [0, -239.6],
  [-44.4, -223.1], [-81.4, -196.5], [-112.7, -168.7], [-136.5, -136.5], [-153, -102.2], [-176, -72.9], [-198.5, -39.5], [-222.8, 0],
  [-220.1, 43.8], [-203.9, 84.5], [-181.3, 121.1], [-153.2, 153.2], [-122.1, 182.7], [-88, 212.5], [-47.2, 237.5]];
const radius = RING.map(([x, z]) => Math.hypot(x, z));

export default work("mura-di-cittadella", {
  ingombro_x_m: 515, ingombro_z_m: 569, diametro_m: 450, mura_m: 14, torrione_m: 30, porte: 4, torri: 12, torresini: 16, altezza_m: 66,
}, (p, fine, m) => p.within(moved(-1, 0, 0), () => {
  const BRICK = "#c7926a", WARM = "#b57c58", PALE = "#dcc5a2", ROOF = "#a9604a", GRASS = "#7d9350", STONE = "#cdbb9d", DARK = "#3b2b20";
  const UP = m.altezza_m / m.torrione_m, HIGH = m.mura_m * UP, BODY = HIGH - 5;
  // il punto del filo in direzione a (radianti, 0 a sud), spostato di w verso fuori
  const at = (a, w = 0) => {
    const t = ((a / TAU) % 1 + 1) % 1 * RING.length, k = Math.floor(t), r = lerp(radius[k % RING.length], radius[(k + 1) % RING.length], t - k) + w;
    return [r * Math.sin(a), r * Math.cos(a)];
  };
  const around = (n, w) => Array.from({ length: n }, (_, k) => at(k * TAU / n, w));
  const gates = Array.from({ length: m.porte }, (_, k) => (10 + 90 * k) * Math.PI / 180);
  const strip = (outer, inner, y, color) => outer.forEach((a, k) => {
    const j = (k + 1) % outer.length, b = outer[j];
    p.quad([a[0], y, a[1]], [b[0], y, b[1]], [inner[j][0], y, inner[j][1]], [inner[k][0], y, inner[k][1]], color);
  });

  // le mura: due facce e il cammino di ronda, poi i merli
  const n = fine ? 64 : 24, out = around(n, 0), inn = around(n, -7);
  out.forEach((a, k) => {
    const j = (k + 1) % n, b = out[j], color = shade(BRICK, 0.94 + 0.12 * jitter(k));
    p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], BODY, b[1]], [a[0], BODY, a[1]], [shade(color, 0.72), shade(color, 0.72), color, color]);
    p.quad([inn[k][0], 0, inn[k][1]], [inn[j][0], 0, inn[j][1]], [inn[j][0], BODY, inn[j][1]], [inn[k][0], BODY, inn[k][1]], WARM);
    if (fine) merlons(p, line(a, b), { n: 4, y: BODY, h: HIGH - BODY, share: 0.58, color, plain: true });
  });
  strip(out, inn, BODY, PALE);

  // una torre sporgente: w e d = larghezza e profondità, merli in cima
  const tower = (a, w, d, y, color, teeth) => {
    const [x, z] = at(a, -d / 2 + 5);
    p.within(moved(x, 0, z, a), () => {
      box(p, [-w / 2, w / 2], [0, y], [-d / 2, d / 2], color, { top: PALE });
      if (fine && teeth) for (const f of faces([-w / 2, w / 2], [-d / 2, d / 2])) merlons(p, f, { n: teeth, y, h: 4, color, plain: true });
    });
  };
  for (const g of gates) {
    for (let j = 1; j < 8; j++) {
      const a = g + j * TAU / 32;
      if (j % 2) { if (fine) tower(a, 12, 12, 35, WARM, 0); }
      else tower(a, 17, 15, 48.4, BRICK, 2);
    }
    // la porta: il torrione con l'arco dentro e fuori e il ponte sul fossato
    tower(g, 26, 26, fine ? 62 : m.altezza_m, "#bd8a62", 3);
    const [x, z] = at(g, -8);
    p.within(moved(x, 0, z, g), () => {
      for (const f of [line([-13, 13.1], [13, 13.1]), line([13, -13.1], [-13, -13.1])]) {
        light(p, f, 13, 6, 0.3, 11, { color: DARK, seg: fine ? 5 : 2, frame: fine ? PALE : null, edge: 1.6 });
        if (fine) for (const u of [7, 13, 19]) light(p, f, u, 1.8, 40, 45, { color: DARK, seg: 2 });
      }
      box(p, [-7, 7], [0.2, 2.4], [13, 44], STONE);
    });
  }

  p.land(() => {
    const k = fine ? 64 : 32, shore = around(k, 17), far = around(k, 34);
    strip(far, shore, 0.2, WATER);
    if (fine) strip(shore, around(k, 0), 0.25, GRASS);
    plate(p, around(fine ? 64 : 24, -6), 0.3, "#9aa06a");
    // le due strade in croce fra le porte
    if (fine) for (const g of [gates[0], gates[1]]) {
      const [a, b] = [at(g, -20), at(g + Math.PI, -20)], s = [Math.cos(g) * 7, -Math.sin(g) * 7];
      p.quad([a[0] - s[0], 0.5, a[1] - s[1]], [a[0] + s[0], 0.5, a[1] + s[1]], [b[0] + s[0], 0.5, b[1] + s[1]], [b[0] - s[0], 0.5, b[1] - s[1]], PALE);
    }
    // le case: isolati a scacchiera, coi muri chiari e i tetti di coppi
    const step = fine ? 42 : 92, reach = fine ? 4 : 2;
    p.within(moved(12, 0, 8, 10 * Math.PI / 180), () => {
      let seed = 0;
      for (let i = -reach; i < reach; i++) for (let j = -reach; j < reach; j++) {
        const x = (i + 0.5) * step, z = (j + 0.5) * step;
        if (Math.hypot(x, z) > (fine ? 185 : 170) || (fine && i === 0 && j === 0)) continue;
        const r = jitter(seed++), w = step * (0.3 + 0.08 * r), d = step * 0.26, h = 12 + 8 * jitter(seed);
        const wall = [PALE, "#d8b48a", "#c99b7d", "#e6d5b5"][seed % 4];
        box(p, [x - w, x + w], [0, h], [z - d, z + d], wall, { top: null });
        roof(p, [x - w, x + w], [z - d, z + d], [h, h + 7], { axis: "x", color: shade(ROOF, 0.9 + 0.2 * r), wall });
      }
      // il duomo col campanile
      if (fine) {
        box(p, [8, 38], [0, 26], [10, 40], "#d9c3a0", { top: null });
        roof(p, [8, 38], [10, 40], [26, 37], { axis: "z", color: ROOF, wall: "#d9c3a0" });
        box(p, [-2, 7], [0, 48], [12, 21], WARM, { top: ROOF });
      }
    });
  });
}), { turned: true });
