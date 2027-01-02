// vittoriano: la montagna di marmo bianco con le scalinate, il portico curvo di 16 colonne in alto, i due propilei con le
// quadrighe di bronzo e al centro la statua equestre dorata di bronzo. Le regole di WORKS (works.js). Il fronte guarda +z.
// I pezzi comuni sono in parts.js.
import { ball, box, columns, drum, faces, line, moved, pane, pediment, plate, shade, wall, work } from "../parts.js";

export default work("vittoriano", {
  larghezza_m: 135, profondita_m: 130, altezza_m: 81, propilei_m: 70, colonne: 16, portico_m: 72, colonna_m: 15, quadrighe: 2, statua_m: 12,
}, (p, fine, m) => {
  const W = "#f1ede3", SOFT = "#e3ddd0", DIM = "#c9c1b2", SHADE = "#8f8676", DARK = "#5a5348", ROOF = "#d8d2c5", BRONZE = "#3f4a44",
    GILT = "#5b5a45", RED = "#b8433a", GREEN = "#3f7f55";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, T = m.propilei_m;
  // un corpo di marmo: più scuro al piede, col piano superiore chiaro
  const block = (x0, x1, y0, y1, z0, z1, color = W, top = ROOF) => box(p, [x0, x1], [y0, y1], [z0, z1], color, { low: shade(color, 0.82), top });
  const ledge = (x0, x1, y, z0, z1) => { if (fine) block(x0 - 0.6, x1 + 0.6, y - 1, y, z0 - 0.6, z1 + 0.6, "#f8f5ee", "#f8f5ee"); };

  // --- il basamento: tre terrazze che salgono verso il portico -------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = (a, b) => s < 0 ? [-b, -a] : [a, b];
    block(...side(21, X), 0, 9, -8, Z - 12, SOFT);
    block(...side(21, X - 9), 9, 15, -8, Z - 30, SOFT);
    ledge(...side(21.6, X - 0.6), 9, -8, Z - 12.6);
    ledge(...side(21.6, X - 9.6), 15, -8, Z - 30.6);
    if (fine) for (const [a, b, y, z] of [[21, X, 9, Z - 12], [21, X - 9, 15, Z - 30]]) {
      const [x0, x1] = side(a, b), f = line([x0, z], [x1, z]);
      for (let k = 0; k < 12; k++) pane(p, f, (k + 0.5) * f.span / 12, 1.2, y - 4.5, y - 2.5, DIM, 0.15);
    }
  }
  block(-X + 4, X - 4, 0, 20, -Z + 8, -8, SOFT);
  block(-36, 36, 0, 28, -Z + 5, -22);
  block(-X + 14, X - 14, 0, 35, -Z, -46);
  ledge(-35, 35, 28, -Z + 6, -23);

  // --- la scalinata centrale, l'altare coi rilievi e le scale laterali -----------------------------------------------
  const stair = (x0, x1, y0, y1, z0, z1, n) => {   // sale da z0 (davanti) a z1
    const steps = fine ? n : 1;
    for (let k = 0; k < steps; k++) {
      const a = z0 + (z1 - z0) * k / steps, b = z0 + (z1 - z0) * (k + 1) / steps, y = y0 + (y1 - y0) * (k + 1) / steps, low = y - (y1 - y0) / steps;
      p.quad([x0, low, a], [x1, low, a], [x1, y, a], [x0, y, a], DIM);
      p.quad([x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b], "#ded8ca");
      for (const x of [x0, x1]) p.quad([x, 0, a], [x, 0, b], [x, y, b], [x, y, a], SOFT);
    }
  };
  stair(-20.5, 20.5, 0, 12, Z, 20, 10);
  block(-21, 21, 0, 12, -8, 20, SOFT);
  block(-19, 19, 12, 20, -6, 6);
  const altar = line([-19, 6], [19, 6]);
  pane(p, altar, 19, 18, 13.6, 18, SHADE, 0.15);
  pane(p, altar, 19, 2.6, 12, 19, "#c9a545", 0.3);
  if (fine) {
    for (let k = 0; k < 30; k++) if (Math.abs(k - 14.5) > 3) pane(p, altar, 2 + k * 1.17, 0.3, 13.8, 16.6 + (k % 3) * 0.4, W, 0.3);
    for (const s of [-1, 1]) { stair(s * 27 - 5, s * 27 + 5, 9, 20, 18, -8, 6); stair(s * 28 - 6, s * 28 + 6, 20, 28, -10, -22, 5); }
  }

  // --- le ali laterali, sotto i propilei: finestre, portale, cornice ------------------------------------------------
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -X + 6 : 34, x1 = x0 + 27.5;
    block(x0, x1, 0, 35, -52, -20);
    ledge(x0, x1, 35, -52, -20); ledge(x0, x1, 22, -52, -20);
    const f = line([x0, -20], [x1, -20]);
    pane(p, f, f.span / 2, 2.4, 20, 29, DARK, 0.15);
    if (fine) {
      for (const u of [5, 8.5, 19, 22.5]) { pane(p, f, u, 1, 24, 28.5, SHADE, 0.15); pane(p, f, u, 1, 30.5, 33, SHADE, 0.15); }
      columns(p, f, { u0: 2.5, u1: 25, n: 5, last: true, y0: 22, y1: 31, r: 0.8, w: 0.3, half: true, color: W });
    }
  }

  // --- il portico curvo: 16 colonne, il fondo in ombra, la trabeazione, le statue delle regioni ----------------------
  const R = 68, Z0 = -43, A = Math.asin(m.portico_m / 2 / R);
  const arc = Object.assign((u, y, w = 0) => { const a = u / R - A; return [(R - w) * Math.sin(a), y, Z0 + R - (R - w) * Math.cos(a)]; }, { span: 2 * A * R });
  const y0 = 35, y1 = y0 + m.colonna_m, parts = fine ? 16 : 4, du = arc.span / parts;
  for (let k = 0; k < parts; k++) {
    const a = k * du, b = a + du;
    const q = (ya, yb, w, color) => p.quad(arc(a, ya, w), arc(b, ya, w), arc(b, yb, w), arc(a, yb, w), color);
    const lid = (y, wa, wb, color) => p.quad(arc(a, y, wa), arc(b, y, wa), arc(b, y, wb), arc(a, y, wb), color);
    q(28, y0, 1.6, SOFT); lid(y0, 1.6, -5, DIM);
    q(y0, y1, -4.5, [shade(DARK, 1.2), shade(DARK, 1.2), DARK, DARK]);
    q(y1, y1 + 3.4, 1.2, "#f8f5ee"); lid(y1 + 3.4, 1.2, 0, ROOF);
    q(y1 + 3.4, 61, 0, W); lid(61, 0, -6, ROOF);
    if (fine || k % 2 === 0) p.quad(arc(a, 35, -6), arc(fine ? b : Math.min(arc.span, a + 2 * du), 35, -6), arc(fine ? b : Math.min(arc.span, a + 2 * du), 61, -6), arc(a, 61, -6), SOFT);   // il retro del portico
    if (fine) { q(57.5, 58.4, 0.3, "#f8f5ee"); q(53.8, 56.6, 0.08, DIM); }
  }
  columns(p, arc, { u0: 1.6, u1: arc.span - 1.6, n: m.colonne - 1, last: true, y0, y1, r: fine ? 1.05 : 1.2, sides: fine ? 7 : 3, color: "#fbf8f1", low: SOFT });
  if (fine) for (let k = 0; k < m.colonne; k++) {
    const [x, , z] = arc(1.6 + k * (arc.span - 3.2) / (m.colonne - 1), 0, 0.5);
    drum(p, { x, z, n: 4, r0: 0.9, r1: 0.35, y0: 61, y1: 64, color: W });
  }

  // --- i propilei: tempietti con quattro colonne, timpano, attico a gradoni e quadriga --------------------------------
  const quadriga = x => p.within(moved(x, T, -36), () => {
    const H = m.altezza_m - T, c = BRONZE, lo = shade(BRONZE, 0.8);
    box(p, [-5.5, 5.5], [0, 1.2], [-3.5, 2.5], W, { low: SOFT });
    const horses = fine ? [-4.2, -1.5, 1.5, 4.2] : [-3, 3];
    if (!fine) box(p, [-5, 5], [1.2, 7.4], [-1.6, 3.8], c, { low: lo });
    for (const u of fine ? horses : []) {
      const half = 0.8;
      box(p, [u - half, u + half], [3.2, 5.6], [-1.6, 2], c, { low: lo });
      box(p, [u - half * 0.55, u + half * 0.55], [1.2, 3.2], [1.2, 1.9], lo);
      p.quad([u - half * 0.6, 4.8, 2], [u + half * 0.6, 4.8, 2], [u + half * 0.5, 7.4, 3], [u - half * 0.5, 7.4, 3], c);
      if (fine) box(p, [u - 0.45, u + 0.45], [6.6, 7.6], [2.4, 3.8], c);
    }
    // la Vittoria alata sul carro
    drum(p, { z: -2, n: 5, r0: 1.5, r1: 0.6, y0: 1.2, y1: H - 2.6, color: c });
    if (fine) ball(p, [0, H - 1.9, -2], 0.8, c, 5);
    for (const s of [-1, 1]) {
      p.tri([0, H - 4, -2], [s * 4.6, H, -2.6], [s * 1.2, H - 5.6, -2.2], c);
      p.tri([0, H - 2.6, -2], [s * 4.6, H, -2.6], [0, H - 4, -2], lo);
    }
  });
  for (const s of [-1, 1]) {
    const x = s * 47;
    if (fine) block(x - 11, x + 11, 35, 37, -50, -26, SOFT);
    block(x - 8, x + 8, 35, 54, -48, -36, DIM);                 // la cella, dietro le colonne
    const front = line([x - 9.5, -29], [x + 9.5, -29]);
    columns(p, front, { n: fine ? 3 : 2, last: true, y0: 37, y1: 54, r: 1.25, sides: fine ? 7 : 3, color: "#fbf8f1", low: SOFT });
    if (fine) for (const side of [line([x + 9.5, -29], [x + 9.5, -47]), line([x - 9.5, -47], [x - 9.5, -29])]) {
      columns(p, side, { u0: 5.5, u1: 16.5, n: 2, last: true, y0: 37, y1: 54, r: 1.1, sides: 6, color: "#fbf8f1", low: SOFT });
    }
    block(x - 11, x + 11, 54, 59, -50, -28);
    pediment(p, line([x - 10.5, -28], [x + 10.5, -28]), 0, 21, 59, 4.6, { color: "#f8f5ee", edge: 0.8, field: DIM, back: fine ? 6 : 0 });
    block(x - 10, x + 10, 59, 66, -50, -31);
    ledge(x - 10, x + 10, 66, -50, -31);
    block(x - 7.5, x + 7.5, 66, T, -44, -31, SOFT);
    quadriga(x);
  }

  // --- la statua equestre sul suo alto piedistallo -------------------------------------------------------------------
  block(-7, 7, 20, 23, -17, -5, SOFT);
  drum(p, { z: -11, n: fine ? 10 : 4, r0: 5, r1: 4.2, y0: 23, y1: 30, color: W, top: ROOF });
  if (fine) drum(p, { z: -11, n: 10, r0: 5.1, r1: 5, y0: 24, y1: 27, color: SHADE, top: null });
  p.within(moved(0, 30, -11), () => {
    const c = GILT, lo = shade(GILT, 0.65), k = m.statua_m / 12 * 1.25;   // 15 m: un quarto più del vero
    const b = (xs, ys, zs, color = c) => box(p, xs.map(v => v * k), ys.map(v => v * k), zs.map(v => v * k), color, { low: lo });
    b([-1.5, 1.5], [4, 7], [-3.8, 3]);
    for (const x of [-1.2, 0.5]) for (const z of [-3.4, 1.9]) if (fine || x < 0) b([x, x + (fine ? 0.7 : 2.4)], [0, 4], [z, z + 0.9], lo);
    b([-0.8, 0.8], [6.2, 9.4], [2.2, 3.8]);                     // collo
    b([-0.7, 0.7], [8.4, 9.9], [3.2, 5.2]);                     // testa
    b([-1, 1], [7, 10.6], [-1.4, 0.4]);                         // il re
    drum(p, { z: -0.5 * k, n: fine ? 6 : 4, r0: 0.8 * k, r1: 0, y0: 10.5 * k, y1: 12 * k, color: c });
  });

  // --- il muro davanti: i piedistalli coi gruppi, quelli di bronzo e quelli di marmo; le fontane ai lati -------------
  for (const s of [-1, 1]) {
    for (const [x, z, h, color] of [[26, Z - 7, 14, BRONZE], [47, Z - 14, 13, W], [X - 3.5, Z - 14, 13, W]]) {
      const at = s * x;
      block(at - 3.5, at + 3.5, 0, h, z - 3.5, z + 3.5, SOFT);
      drum(p, { x: at, z, n: fine ? 6 : 4, r0: 2.6, r1: fine ? 0.9 : 0, y0: h, y1: h + 5, color, top: color });
      if (fine) {
        ball(p, [at, h + 6, z], 1.2, color, 5);
        for (const d of [-1, 1]) p.tri([at, h + 3, z], [at + d * 3.4, h + 7, z], [at + d * 0.8, h + 2, z], color);
      }
    }
    if (fine) {
      block(s * 44 - 9, s * 44 + 9, 0, 3, Z - 12, Z - 2, SOFT, "#6f93a8");
      const f = line([s < 0 ? -X : 21, Z - 12], [s < 0 ? -21 : X, Z - 12]);
      for (let k = 0; k < 9; k++) pane(p, f, (k + 0.5) * f.span / 9, 1.1, 4.5, 7, DIM, 0.15);
      // le due antenne col tricolore
      drum(p, { x: s * 17, z: 24, n: 4, r0: 0.35, y0: 12, y1: 44, color: "#6d6a5a" });
      [GREEN, "#f2efe8", RED].forEach((color, k) => p.quad([s * 17 + k * 1.6, 44, 24], [s * 17 + (k + 1) * 1.6, 43.6, 24], [s * 17 + (k + 1) * 1.6, 38.6, 24], [s * 17 + k * 1.6, 39, 24], color));
    }
  }
  // il suolo dell'opera davanti alle fontane
  p.land(() => plate(p, [[-X, Z], [X, Z], [X, Z - 12], [-X, Z - 12]], 0.05, "#b9b2a4"));
}, { turned: true });
