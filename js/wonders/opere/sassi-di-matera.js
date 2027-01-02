// sassi-di-matera: il pendio di case di tufo chiaro una sopra l'altra, coi tetti di coppi e le porte scure nella roccia, e in
// cima il duomo col campanile alto. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono in parts.js.
import { box, cross, disc, drum, faces, jitter, line, mix, pane, pediment, plate, roof, shade, slope, smooth, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("sassi-di-matera", {
  larghezza_m: 150, profondita_m: 110, altezza_m: 78, duomo_lunghezza_m: 36, campanile_m: 52, ordini_di_case: 5,
}, (p, fine, m) => {
  const TUFF = ["#d8c49c", "#cdb78d", "#e2d2ad", "#c3ac82", "#d2bd98"], ROCK = "#ab9870", DARK = "#3a2e22", TILE = "#a98064", CHURCH = "#dccaa2", GRASS = "#6f7d42";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, G = 26;
  // la quota della rupe: sale dal fronte, piana in cima dove sta il duomo, e scende ai fianchi e dietro
  const high = (x, z) => G * smooth((Z - z) / 58) ** 0.9 * smooth((X - Math.abs(x)) / 30) * smooth((z + Z) / 10);

  p.land(() => {
    slope(p, {
      nx: fine ? 24 : 8, nz: fine ? 18 : 7,
      at: (i, j) => {
        const x = -X + 2 * X * i / (fine ? 24 : 8), z = -Z + 2 * Z * j / (fine ? 18 : 7);
        return [x, high(x, z), z];
      },
      color: (x, y, z) => mix(jitter(Math.round(x / 9) * 7 + Math.round(z / 7)) < 0.18 ? GRASS : ROCK, "#c9b78f", jitter(x + z * 3) * 0.5),
    });
    for (let k = 0; k < (fine ? 22 : 12); k++) {
      const x = -66 + jitter(k * 11) * 132, z = -12 + jitter(k * 5 + 2) * 60;
      tree(p, [x, high(x, z) - 0.5, z], 3.5 + jitter(k) * 3, 1.8, "#57703a", fine ? 6 : 3);
    }
  });

  // le case: cinque ordini a terrazze, fitte, ognuna coi muri di tufo, il tetto piano o a coppi e i vani scuri
  const rows = [45, 34, 23, 12, 1];
  rows.forEach((z, r) => {
    const n = fine ? 15 - r : 6, span = (X - 13 - r * 4) * 2;
    for (let i = 0; i < n; i++) {
      const k = r * 31 + i * 7 + (fine ? 0 : 3), w = span / n * (0.92 + jitter(k) * 0.3), d = 7 + jitter(k + 1) * 5;
      const x = -span / 2 + (i + 0.5) * span / n + (jitter(k + 2) - 0.5) * 2, cz = z + (jitter(k + 3) - 0.5) * 5;
      const y = high(x, cz), h = 4.5 + jitter(k + 4) * 4.5, wall = TUFF[k % TUFF.length];
      const x0 = x - w / 2, x1 = x + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, foot = Math.max(0, Math.min(high(x0, z1), high(x1, z1)) - 1.5);
      box(p, [x0, x1], [foot, y + h], [z0, z1], wall, { low: shade(wall, 0.74), top: shade(wall, 1.06) });
      if (jitter(k + 5) < 0.4) roof(p, [x0 - 0.3, x1 + 0.3], [z0 - 0.3, z1 + 0.3], [y + h, y + h + 2], { axis: "x", color: TILE, wall });
      if (!fine) { if (i % 2) pane(p, line([x0, z1], [x1, z1]), w / 2, 1.1, y, y + 3, DARK, 0.1); continue; }
      const f = line([x0, z1], [x1, z1]);
      arched(p, f, w * 0.3, 0.75, y, y + 1.9, { color: DARK, w: 0.1, seg: 3 });
      for (const u of [w * 0.68, w * 0.3]) if (u > w * 0.5 || h > 6) pane(p, f, u, 0.55, y + h - 2.8, y + h - 1.2, DARK, 0.1);
      pane(p, line([x1, z1], [x1, z0]), d / 2, 0.55, y + h - 3, y + h - 1.4, DARK, 0.1);
    }
  });

  // il duomo in cima: la facciata a capanna col rosone, le navate, e il campanile a sinistra
  const ZF = -8, ZB = ZF - m.duomo_lunghezza_m, Y = G;
  box(p, [-22, 32], [Y - 6, Y + 1], [ZB - 2, ZF + 4], ROCK, { low: shade(ROCK, 0.7), top: "#bfae88" });
  box(p, [4, 27], [Y, Y + 17], [ZB, ZF], CHURCH, { low: shade(CHURCH, 0.8), top: null });
  roof(p, [9, 22], [ZB, ZF - 0.4], [Y + 23, Y + 29], { axis: "z", color: TILE, wall: CHURCH });
  box(p, [9, 22], [Y + 16, Y + 23], [ZB, ZF], CHURCH, { top: null });
  for (const [x0, x1, y0, y1] of [[4, 9, Y + 17, Y + 21], [27, 22, Y + 17, Y + 21]]) {
    p.quad([x0, y0, ZB], [x0, y0, ZF], [x1, y1, ZF], [x1, y1, ZB], TILE);
    p.tri([x0, y0, ZF], [x1, y0, ZF], [x1, y1, ZF], CHURCH);
    p.tri([x0, y0, ZB], [x1, y0, ZB], [x1, y1, ZB], CHURCH);
  }
  const face = line([9, ZF], [22, ZF]);
  pediment(p, face, 0, 13, Y + 23, 7, { color: shade(CHURCH, 1.06), edge: 1, out: 0.4, field: CHURCH });
  disc(p, face, 6.5, Y + 19, 3.2, shade(CHURCH, 0.7), 0.15, fine ? 16 : 8);
  disc(p, face, 6.5, Y + 19, 2.3, DARK, 0.3, fine ? 16 : 8);
  arched(p, face, 6.5, 1.6, Y, Y + 5, { color: DARK, w: 0.15, seg: fine ? 5 : 2 });
  const aisles = line([4, ZF], [27, ZF]);
  for (const u of [2.5, 20.5]) arched(p, aisles, u, 1.1, Y, Y + 4, { color: DARK, w: 0.15, seg: fine ? 4 : 2 });
  if (fine) for (const f of [line([27, ZF], [27, ZB]), line([4, ZB], [4, ZF])]) for (let u = 5; u < m.duomo_lunghezza_m - 2; u += 7) arched(p, f, u, 0.9, Y + 9, Y + 12, { color: DARK });

  // il campanile: fusto quadrato a quattro piani con le bifore, e la cuspide a piramide con la croce
  const cx = -5, cz = ZF - 5, half = 4.75, top = Y + m.campanile_m, spire = top - 11;
  box(p, [cx - half, cx + half], [Y, spire], [cz - half, cz + half], shade(CHURCH, 1.03), { low: shade(CHURCH, 0.82) });
  for (const f of faces([cx - half, cx + half], [cz - half, cz + half])) {
    for (const [k, y] of (fine ? [Y + 15, Y + 23, Y + 31] : [Y + 31]).entries()) {
      for (const u of fine ? [-1.5, 1.5] : [0]) arched(p, f, half + u, fine ? 1.1 : 2.2, y, y + 3.4 + k * 0.4, { color: DARK, w: 0.1, seg: fine ? 4 : 2 });
      if (fine) pane(p, f, half, half, y - 1.6, y - 1, shade(CHURCH, 1.14), 0.2);
    }
    pane(p, f, half, half, spire - 0.8, spire, shade(CHURCH, 1.14), 0.25);
  }
  drum(p, { x: cx, z: cz, n: 4, r0: half * 1.1, r1: 0, y0: spire, y1: top - 2.5, turn: 0, color: shade(CHURCH, 0.9) });
  cross(p, [cx, cz], top - 3.5, top, DARK, fine ? 1 : 0, 0.3);
}, { turned: true });
