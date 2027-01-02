// Anfiteatro di Pompei: ellisse bassa di archi ciechi con l'ordine alto scuro, la grande scala esterna a doppia rampa e l'arena erbosa.
import { TAU, bow, box, jitter, line, pane, plate, shade, wall, work } from "../parts.js";

const STONE = "#b59b76", BRICK = "#b4785a", DARK = "#857764", SEAT = "#c4b495", GRASS = "#7c9350", SAND = "#c9b184", SHADOW = "#55412f";

export default work("anfiteatro-romano-di-pompei", { asse_maggiore_m: 135, asse_minore_m: 104, altezza_m: 11, scale_sporgenza_m: 5, rampe: 2 }, (p, fine, m) => {
  const A = m.asse_maggiore_m / 2, B = m.asse_minore_m / 2, H = m.altezza_m, out = m.scale_sporgenza_m;
  const z0 = -out / 2;                                   // l'ellisse arretra: con le scale la pianta resta centrata
  const at = (a, k, y) => [A * k * Math.sin(a), y, z0 + B * k * Math.cos(a)], flat = (a, k) => [A * k * Math.sin(a), z0 + B * k * Math.cos(a)];
  const ring = (n, k0, y0, k1, y1, color) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n * TAU, (i + 1) / n * TAU];
      p.quad(at(a, k0, y0), at(b, k0, y0), at(b, k1, y1), at(a, k1, y1), typeof color === "function" ? color(i) : color);
    }
  };
  const n = fine ? 48 : 16, amb = 7;
  // ordine basso: pilastri e archi ciechi
  for (let i = 0; i < n; i++) {
    const f = line(flat(i / n * TAU, 1), flat((i + 1) / n * TAU, 1));
    wall(p, f, { y0: 0, y1: amb, color: STONE, low: shade(STONE, 0.75) });
    const u = f.span / 2, half = f.span * 0.34, edge = bow(u, half, 3.6, 2.6, fine ? 6 : 2);
    const pts = [[u - half, 0], ...edge, [u + half, 0]];
    for (let k = 1; k + 1 < pts.length; k++) p.tri(f(...pts[0], 0.15), f(...pts[k], 0.15), f(...pts[k + 1], 0.15), SHADOW);
    if (fine) for (let k = 0; k + 1 < edge.length; k++) {
      const up = ([x, y]) => [u + (x - u) * 1.18, y + 0.55];
      p.quad(f(...edge[k], 0.3), f(...edge[k + 1], 0.3), f(...up(edge[k + 1]), 0.3), f(...up(edge[k]), 0.3), BRICK);
    }
  }
  // ambulacro e ordine alto, arretrato
  ring(n, 1, amb, 0.94, amb, shade(SEAT, 1.08));
  for (let i = 0; i < n; i++) {
    const f = line(flat(i / n * TAU, 0.94), flat((i + 1) / n * TAU, 0.94));
    wall(p, f, { y0: amb, y1: H, color: DARK, low: shade(DARK, 0.85) });
    if (fine) pane(p, f, f.span / 2, f.span * 0.17, amb + 0.4, H - 1.3, SHADOW, 0.15);
  }
  ring(n, 0.94, H, 0.89, H, shade(STONE, 1.1));
  // gradinate: in pietra in basso e a spicchi, erbose in alto
  const rows = fine ? 6 : 2;
  for (let j = 0; j < rows; j++) {
    const k = q => 0.89 - (0.89 - 0.55) * q / rows, y = q => H - (H - 2.2) * q / rows;
    const color = i => (j < rows / 2 && i % 4 ? shade(GRASS, 0.9 + jitter(i * 3 + j) * 0.2) : shade(SEAT, (j % 2 ? 0.88 : 1) + jitter(i + j) * 0.06));
    ring(n, k(j), y(j), k(j + 1), y(j), color);
    ring(n, k(j + 1), y(j), k(j + 1), y(j + 1), i => shade(color(i), 0.72));
  }
  ring(n, 0.55, 2.2, 0.55, 0.3, shade(DARK, 0.95));
  plate(p, Array.from({ length: n }, (_, i) => flat(i / n * TAU, 0.55)), 0.3, GRASS);
  plate(p, Array.from({ length: n }, (_, i) => flat(i / n * TAU, 0.3)), 0.4, SAND);
  // ingressi alle estremità
  for (const s of [-1, 1]) {
    const x = s * (A - 0.3), f = line([x, z0 + 6 * s], [x, z0 - 6 * s]);
    wall(p, f, { y0: 0, y1: amb + 0.6, color: BRICK, w: 0.3 });
    pane(p, f, 6, 3.6, 0, 5.4, SHADOW, 0.5);
  }
  // la scala sul fronte: due rampe che salgono al pianerottolo, sopra tre archi per parte
  const wallZ = z0 + B * 0.955, front = z0 + B + out;
  for (const s of [-1, 1]) {
    const ramp = [[s * 30, 0], [s * 5, amb], [0, amb], [0, 0]];
    for (const z of [front, wallZ]) {
      for (let k = 1; k + 1 < ramp.length; k++) p.tri([...ramp[0], z], [...ramp[k], z], [...ramp[k + 1], z], shade(STONE, z === front ? 1.08 : 0.8));
    }
    p.quad([s * 30, 0, wallZ], [s * 30, 0, front], [s * 5, amb, front], [s * 5, amb, wallZ], shade(SEAT, 0.8));
    p.quad([s * 5, amb, wallZ], [s * 5, amb, front], [0, amb, front], [0, amb, wallZ], SEAT);
    const f = line([-30, front], [30, front]);
    for (const [x, half, h] of [[4.5, 2.6, 4.6], [11, 2.3, 3.3], [16.5, 1.7, 1.8]]) {
      const u = 30 + s * x, pts = [[u - half, 0], ...bow(u, half, h - half * 0.7, half * 0.7, fine ? 6 : 2), [u + half, 0]];
      for (let k = 1; k + 1 < pts.length; k++) p.tri(f(...pts[0], 0.15), f(...pts[k], 0.15), f(...pts[k + 1], 0.15), SHADOW);
    }
    // parapetto chiaro lungo la rampa e gradini
    p.quad([s * 30, 0, front + 0.01], [s * 5, amb, front + 0.01], [s * 5, amb + 1.1, front + 0.01], [s * 30, 1.1, front + 0.01], "#d6c7a4");
    if (fine) for (let k = 1; k < 14; k++) {
      const x = s * (30 - 25 * k / 14), y = amb * k / 14;
      box(p, [x - 0.35, x + 0.35], [y - 0.1, y + 0.25], [wallZ, front - 0.5], shade(SEAT, 1.1), { top: "#ded0ad" });
    }
  }
}, { turned: true });
