// santuario-nuragico-di-santa-cristina: il pozzo sacro con la scala a trapezio che scende, dentro il recinto a serratura di pietre e l'anello ellittico fra gli ulivi. La scala guarda +z.
import { ball, box, drum, jitter, round, shade, work } from "../parts.js";

const SOIL = "#a9775f", GRASS = "#74914b", STONE = "#b2a797", BASALT = "#6f6a66", LIGHT = "#a59d95", DARK = "#1c1916", OLIVE = "#7d8f6a", TRUNK = "#6e5a45";

export default work("santuario-nuragico-di-santa-cristina", { larghezza_m: 26, profondita_m: 20, altezza_m: 6, gradini: 25, scala_alta_m: 3.5, scala_bassa_m: 1.4 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, G = 2.6;
  // la scala: larga in cima (z1), stretta al fondo (z0), accentuata di un terzo
  const z0 = -1.2, z1 = 7.6, top = m.scala_alta_m * 0.66, low = m.scala_bassa_m * 0.66;
  const half = z => low + (top - low) * (z - z0) / (z1 - z0);
  const hole = [[-low, z0], [low, z0], [top, z1], [-top, z1]], centre = [0, 3];
  // il terreno: un anello dal bordo dell'ellisse al taglio della scala
  const cast = a => {
    const d = [Math.sin(a), Math.cos(a)];
    let best = Infinity;
    for (let k = 0; k < 4; k++) {
      const [q, r] = [hole[k], hole[(k + 1) % 4]], e = [r[0] - q[0], r[1] - q[1]], det = d[0] * -e[1] + d[1] * e[0];
      if (Math.abs(det) < 1e-9) continue;
      const w = [q[0] - centre[0], q[1] - centre[1]], t = (w[0] * -e[1] + w[1] * e[0]) / det, s = (d[0] * w[1] - d[1] * w[0]) / det;
      if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) best = Math.min(best, t);
    }
    return [centre[0] + d[0] * best, centre[1] + d[1] * best];
  };
  const edge = round(X, Z, fine ? 44 : 16), angle = ([x, z]) => Math.atan2(x - centre[0], z - centre[1]);
  const angles = [...edge.map(angle), ...hole.map(angle)].sort((a, b) => a - b);
  const outer = a => {
    const [dx, dz] = [Math.sin(a), Math.cos(a)], A = (dx / X) ** 2 + (dz / Z) ** 2, B = 2 * (centre[1] * dz) / Z ** 2, C = (centre[1] / Z) ** 2 - 1;
    const t = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
    return [dx * t, centre[1] + dz * t];
  };
  angles.forEach((a, k) => {
    const b = angles[(k + 1) % angles.length], [o, q, i, j] = [outer(a), outer(b), cast(a), cast(b)];
    p.quad([i[0], G, i[1]], [o[0], G, o[1]], [q[0], G, q[1]], [j[0], G, j[1]], (k % 3 ? GRASS : shade(GRASS, 1.08)));
  });
  edge.forEach(([x, z], k) => {
    const [a, b] = edge[(k + 1) % edge.length];
    p.quad([x, 0, z], [a, 0, b], [a, G, b], [x, G, z], shade(SOIL, 0.8));
    if (fine || k % 2 === 0) {
      const s = 0.55 + 0.15 * jitter(k * 3);
      box(p, [x * 0.94 - s, x * 0.94 + s], [G, G + 0.7 + 0.35 * jitter(k * 9)], [z * 0.94 - s * 0.8, z * 0.94 + s * 0.8], shade(STONE, 0.85 + 0.25 * jitter(k)));
    }
  });
  // i gradini di basalto e le pareti a filari della scala
  const n = fine ? m.gradini : 6;
  for (let k = 0; k < n; k++) {
    const [a, b] = [z0 + (z1 - z0) * k / n, z0 + (z1 - z0) * (k + 1) / n], y = 0.15 + (G - 0.25) * (k + 1) / n;
    p.quad([-half(a), y, a], [half(a), y, a], [half(b), y, b], [-half(b), y, b], shade(LIGHT, k % 2 ? 1.08 : 0.86));
    p.quad([-half(a), y - (G - 0.25) / n, a], [half(a), y - (G - 0.25) / n, a], [half(a), y, a], [-half(a), y, a], shade(BASALT, 0.7));
  }
  const rows = fine ? 5 : 1;
  for (let c = 0; c < rows; c++) {
    const [a, b] = [G * c / rows, G * (c + 1) / rows], tone = shade(BASALT, c % 2 ? 1.1 : 0.88);
    for (const s of [-1, 1]) p.quad([s * low, a, z0], [s * top, a, z1], [s * top, b, z1], [s * low, b, z0], tone);
    p.quad([-low, a, z0], [low, a, z0], [low, b, z0], [-low, b, z0], shade(tone, 0.6));
  }
  box(p, [-0.6, 0.6], [0, 1.5], [z0, z0 + 0.06], DARK);
  // le soglie chiare sull'orlo e le lastre sopra il fondo della scala
  for (const s of [-1, 1]) p.quad([s * low, G + 0.05, z0], [s * top, G + 0.05, z1], [s * (top + 0.6), G + 0.05, z1], [s * (low + 0.6), G + 0.05, z0], shade(STONE, 1.08));
  box(p, [-low - 0.4, low + 0.4], [G, G + 0.5], [z0 - 0.2, z0 + 0.7], BASALT);
  // il foro del pozzo dietro la scala
  drum(p, { x: 0, z: -3.2, n: fine ? 14 : 8, r0: 1.15, y0: G, y1: G + 0.35, color: BASALT, top: LIGHT });
  drum(p, { x: 0, z: -3.2, n: fine ? 10 : 6, r0: 0.5, y0: G + 0.35, y1: G + 0.4, color: DARK });
  // il recinto a serratura: tondo dietro, con i due bracci lungo la scala
  const key = [];
  for (let k = 0; k <= 16; k++) { const a = Math.PI * (0.3 + 1.4 * k / 16); key.push([4.3 * Math.sin(a), -3 + 4.3 * Math.cos(a)]); }
  const arm = s => Array.from({ length: 6 }, (_, k) => [s * (3.6 + 0.2 * k), 0.4 + k * 1.5]);
  const line = [...arm(1).reverse(), ...key, ...arm(-1)];
  line.forEach(([x, z], k) => {
    if (k + 1 === line.length) return;
    const [u, v] = line[k + 1], parts = fine ? Math.max(1, Math.round(Math.hypot(u - x, v - z) / 0.8)) : 1;
    if (!fine && k % 2) return;
    for (let i = 0; i < parts; i++) {
      const t = (i + 0.5) / parts, [cx, cz] = [x + (u - x) * t, z + (v - z) * t], s = fine ? 0.5 : 0.75, h = 0.8 + 0.4 * jitter(k * 7 + i);
      box(p, [cx - s, cx + s], [G, G + h], [cz - s, cz + s], shade(STONE, 0.85 + 0.25 * jitter(k * 5 + i)));
    }
  });
  // il vialetto di terra rossa davanti
  p.quad([-top - 0.6, G + 0.04, z1], [top + 0.6, G + 0.04, z1], [1.6, G + 0.04, Z - 0.8], [-1.6, G + 0.04, Z - 0.8], SOIL);
  // gli ulivi
  p.land(() => {
  for (const [x, z, h] of [[-8.6, -3.4, H], [-4.6, -6.8, H - 0.6], [6.4, -6, H - 0.2], [9.2, -0.6, H - 0.8], [-9.4, 2.6, H - 1]]) {
    const r = (h - G) * 0.42;
    drum(p, { x, z, n: fine ? 5 : 3, r0: 0.4, r1: 0.25, y0: G, y1: h - r * 1.5, color: TRUNK, top: null });
    ball(p, [x, h - r, z], r, shade(OLIVE, 0.9 + 0.2 * jitter(x)), fine ? 7 : 5);
    if (fine) ball(p, [x + r * 0.7, h - r * 1.6, z + r * 0.3], r * 0.7, shade(OLIVE, 0.8), 6);
  }
  });
}, { turned: true });
