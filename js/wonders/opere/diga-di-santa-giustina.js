// diga-di-santa-giustina: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  TILE, WATER, box, broadleaf, conifer, hills, jitter, lerp, line, meadow, mix, plate, roof, scatter, shade, smooth,
  wall, woodland, work,
} from "../parts.js";


// Diga di Santa Giustina: la lastra ad arco che chiude una forra stretta dalle pareti a picco, coi camminamenti orizzontali uno sopra
// l'altro; ai lati l'altopiano coi frutteti, dietro il lago pieno.
export default work("diga-di-santa-giustina", {
  altezza_m: 102.5, coronamento_m: 124.2, corda_m: 95, passerelle: 8, lago_sotto_il_ciglio_m: 2.5,
}, (p, fine, m) => {
  const G = 0.5, H = m.altezza_m, CONCRETE = "#f0eadb", LAKE = G + H - m.lago_sotto_il_ciglio_m;
  // mezzo angolo dell'arco del coronamento, dal rapporto fra la corda e lo sviluppo; il paramento a monte è un cilindro verticale
  let half = 1;
  for (let k = 0; k < 30; k++) half -= (Math.sin(half) / half - m.corda_m / m.coronamento_m) / ((half * Math.cos(half) - Math.sin(half)) / half ** 2);
  const R = m.coronamento_m / 2 / half, CROWN = -34, gorge = y => 10.5 + (m.corda_m / 2 - 10.5) * Math.max(0, y / H) ** 4.2;       // mezza larghezza della forra
  const face = (s, y, d) => { const a = s * Math.asin(Math.min(Math.sin(half), (gorge(y) + (y > H - 2 ? 0 : 6.5)) / R)); return [(R - d) * Math.sin(a), G + y, CROWN + R - (R - d) * Math.cos(a)]; };
  const thick = y => lerp(16.5, 3.5, (y / H) ** 0.8), cols = fine ? 20 : 6, rows = fine ? 16 : 3;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols), [y0, y1] = [j, j + 1].map(v => v / rows * H);
    const c = y => shade(CONCRETE, (fine ? 0.94 + jitter(i * 3) * 0.08 : 1) * (0.66 + 0.36 * Math.min(1, y / H * 1.4)));
    p.quad(face(a, y0, thick(y0)), face(b, y0, thick(y0)), face(b, y1, thick(y1)), face(a, y1, thick(y1)), [c(y0), c(y0), c(y1), c(y1)]);
  }
  for (let i = 0; i < cols; i++) {
    const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols);
    p.quad(face(a, H, 0), face(b, H, 0), face(b, H, 4.6), face(a, H, 4.6), "#d8d0be");                                  // il ciglio, con la strada
    p.quad(face(a, H - 1, 4.6), face(b, H - 1, 4.6), face(b, H, 4.6), face(a, H, 4.6), "#8f887b");
    p.quad(face(a, H - 6, 0), face(b, H - 6, 0), face(b, H, 0), face(a, H, 0), "#b5ad9d");
    for (let k = 0; k < m.passerelle; k++) {
      const y = H - 6.5 - 10.7 * k, d = thick(y) + 1.7, tall = fine ? 1.5 : 2;
      p.quad(face(a, y, d), face(b, y, d), face(b, y + tall, d), face(a, y + tall, d), "#5f584d");
      if (fine) p.quad(face(a, y + tall, d), face(b, y + tall, d), face(b, y + tall, thick(y) - 0.5), face(a, y + tall, thick(y) - 0.5), "#a59d8e");
    }
  }
  // la forra e l'altopiano
  const near = fine ? [0, 0.17, 0.34, 0.5, 0.64, 0.78, 0.9, 1] : [0, 0.5, 0.85, 1], wall = near.map(v => [gorge(v * H), v * H]);
  const line = [...wall, [57, 106], [80, 108], ...(fine ? [[97, 103], [106, 80], [113, 49], [119, 19]] : [[99, 101], [112, 52]]), [123, 0]];
  const shore = t => { const a = Math.PI * t; return [Math.cos(a) * (m.corda_m / 2 + 1 + 30 * Math.sin(a) ** 0.7), -38 - 58 * Math.sin(a) ** 0.9]; };
  const rock = (x, y, z) => mix("#968d7d", "#c9c0ad", 0.5 + 0.3 * Math.sin(y / 4.5 + x / 9) + 0.2 * Math.sin(z / 5 + y / 13));
  const [land] = hills(p, { line, rz: 116, wide: 36, z0: -38, n: fine ? 14 : 5, open: 0.5, rough: fine ? 5 : 0, swell: 0.025, lake: { y: LAKE, rim: near.length - 1, rows: fine ? 24 : 8, shore },
    color: (x, y, z) => mix(rock(x, y, z), y > 100 ? meadow(x, y, z) : woodland(x, y, z),
      Math.max(smooth((y - 97) / 5), smooth((Math.abs(x) - 62) / 14), smooth((-z - 60) / 10), 0.75 * smooth(Math.sin(x / 8 + z / 9 + y / 17) * 3 - 1.2))) });
  plate(p, [[-15, -36], [15, -36], [37, 109], [-37, 109]], 0.2, "#8d9168");
  p.quad([-6, G, -20], [6, G, -20], [8, G, 110], [-8, G, 110], WATER);
  // il lago: dal paramento a monte alla sponda
  const n = fine ? 10 : 4, bank = [...Array.from({ length: 2 * n + 1 }, (_, k) => { const [x, , z] = face(-1 + k / n, H, 0); return [x, z]; }),
    ...Array.from({ length: 15 }, (_, k) => shore(k / 14))];
  plate(p, bank, LAKE, "#417391");
  if (fine) {
    // filari di meli sull'altopiano, boschi sui fianchi
    for (const s of [-1, 1]) for (let r = 0; r < 5; r++) for (let k = 0; k < 9; k++) {
      const x = s * (59 + r * 5.6), z = -34 + k * 8.5;
      if (z < 34 - r * 2) broadleaf(p, [x, 105.8 + r * 0.45, z], 2.1, k + r * 9);
    }
    scatter(land, { count: 230, v: [0.52, 0.95], seed: 3, ok: (x, y, z) => y > 12 && Math.hypot(x, z) > 90 && y < 99 || z < -88 && y > LAKE },
      (q, i) => conifer(p, q, Math.min(112.6 - q[1], 11 + jitter(i) * 6), i));
    scatter(land, { count: 90, v: [0.1, 0.5], seed: 71, ok: (x, y, z) => y > 20 && z > 8 }, (q, i) => broadleaf(p, q, 2.6 + jitter(i) * 2, i));
    box(p, [60, 70], [105, 109.4], [-51, -43], "#ead9b4"); roof(p, [59, 71], [-52, -42], [109, 112.2], { color: TILE });
  }
}, { turned: true });
