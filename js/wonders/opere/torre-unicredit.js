// torre-unicredit: la torre di vetro a mezzaluna con la guglia a spirale e le due torri più basse, disposte ad arco attorno alla
// piazza rialzata. La piazza guarda +z. I pezzi comuni sono in parts.js.
import { TAU, WATER, drum, line, plate, prism, round, shade, work } from "../parts.js";

export default work("torre-unicredit", {
  larghezza_m: 145, profondita_m: 126, altezza_m: 231, guglia_m: 80.5, torre_b_m: 110, torre_c_m: 50, torri: 3, podio_m: 6,
}, (p, fine, m) => {
  const GLASS = "#3f6488", SKY = "#7497b5", SHADE = "#d5dde0", STEEL = "#c4ccd2", ROOF = "#8d979e", PAVE = "#c9c4b8";
  const H = m.altezza_m, roofA = H - m.guglia_m, podium = m.podio_m, [ox, oz] = [2.5, 11];   // l'ingombro centrato
  // i contorni sulla mappa, girati con la piazza verso +z
  const towers = [
    { top: roofA, tilt: 7, pts: fine
      ? [[41.4, 1.5], [39, -17.6], [28.7, -32.8], [46.7, -50.8], [47, -54.9], [58.4, -41.4], [66.6, -25], [70.2, 3.2], [66.8, 19.1], [55.4, 15.6], [49.9, 19.6],
        [44.9, 15.8], [46.6, 10], [40.5, 8.4]]
      : [[41.4, 1.5], [39, -17.6], [28.7, -32.8], [47, -54.9], [66.6, -25], [70.2, 3.2], [66.8, 19.1], [49.9, 19.6], [40.5, 8.4]] },
    { top: m.torre_b_m, tilt: 0, pts: fine
      ? [[38.6, -62], [21.9, -38.3], [6.1, -44.6], [-5.6, -45.4], [-22.5, -40.2], [-35.9, -66.2], [-19.7, -72.1], [1, -74.3], [21.4, -70.3]]
      : [[38.6, -62], [21.9, -38.3], [-5.6, -45.4], [-22.5, -40.2], [-35.9, -66.2], [1, -74.3]] },
    { top: m.torre_c_m, tilt: 0, pts: fine
      ? [[-63.6, -34.5], [-71.9, -22.5], [-74.8, -8.2], [-74.6, 4], [-72.2, 17.3], [-67.8, 28.3], [-59.4, 42.5], [-50.7, 51.6], [-29.9, 29.6], [-40.8, 15.4],
        [-44.9, -0.4], [-43.5, -11.2], [-39.5, -22.2]]
      : [[-63.6, -34.5], [-74.6, 4], [-67.8, 28.3], [-50.7, 51.6], [-29.9, 29.6], [-44.9, -0.4], [-39.5, -22.2]] },
  ];
  for (const t of towers) {
    const pts = t.pts.map(([x, z]) => [x + ox, z + oz]);
    const middle = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length], [0, 0]);
    // la cima della torre alta sale verso la guglia
    const high = ([, z]) => t.top - t.tilt * (1 - Math.max(0, Math.min(1, (z - oz + 55) / 70)));
    pts.forEach((a, k) => {
      const b = pts[(k + 1) % pts.length];
      // le facce verso la piazza hanno i frangisole chiari
      const dx = (a[0] + b[0]) / 2 - middle[0], dz = (a[1] + b[1]) / 2 - middle[1];
      let nx = -(b[1] - a[1]), nz = b[0] - a[0];
      if (nx * dx + nz * dz < 0) [nx, nz] = [-nx, -nz];
      const inward = nx * (ox - (a[0] + b[0]) / 2) + nz * (oz - (a[1] + b[1]) / 2) > 0;
      const u = k / pts.length, hue = shade(GLASS, 0.85 + 0.35 * Math.abs(Math.sin(u * TAU)));
      p.quad([a[0], podium, a[1]], [b[0], podium, b[1]], [b[0], high(b), b[1]], [a[0], high(a), a[1]], [shade(hue, 0.75), shade(hue, 0.75), SKY, SKY]);
      p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], podium, b[1]], [a[0], podium, a[1]], "#3a4650");
      const n = Math.hypot(nx, nz) || 1, [ex, ez] = [nx / n * 0.25, nz / n * 0.25], step = fine ? 8 : 25;
      for (let y = podium + step; y < Math.min(high(a), high(b)) - 3; y += step) {
        p.quad([a[0] + ex, y, a[1] + ez], [b[0] + ex, y, b[1] + ez], [b[0] + ex, y + (inward ? 1.8 : 0.6), b[1] + ez], [a[0] + ex, y + (inward ? 1.8 : 0.6), a[1] + ez],
          inward ? SHADE : shade(SKY, 1.1));
      }
      p.quad([a[0] + ex, high(a) - 2, a[1] + ez], [b[0] + ex, high(b) - 2, b[1] + ez], [b[0] + ex, high(b), b[1] + ez], [a[0] + ex, high(a), a[1] + ez], STEEL);
    });
    // il tetto, appena sotto il filo
    const roof = pts.map(q => [q[0], high(q) - 1.5, q[1]]);
    for (let k = 0; k < pts.length; k++) {
      const a = roof[k], b = roof[(k + 1) % pts.length];
      p.tri([middle[0], high(middle) - 1.5, middle[1]], a, b, ROOF);
    }
  }

  // la guglia: l'asta e il nastro che le gira attorno stringendosi
  const [sx, sz] = [50.3 + ox, 14.5 + oz], y0 = roofA - 4, rise = H - y0;
  drum(p, { x: sx, z: sz, n: fine ? 8 : 5, r0: 3.4, r1: 0.7, y0, y1: H, color: STEEL, low: shade(STEEL, 0.7), top: STEEL });
  const turns = fine ? 5 : 2, seg = fine ? 12 : 8;
  const at = (i, out) => {
    const t = i / (turns * seg), a = t * turns * TAU, r = out ? 10 * (1 - t) + 1 : 2.8 * (1 - t);
    return [sx + r * Math.sin(a), y0 + rise * t * 0.9, sz + r * Math.cos(a)];
  };
  for (let i = 0; i < turns * seg; i++) {
    const a = at(i, true), b = at(i + 1, true), tall = 4.4 * (1 - i / (turns * seg)) + 0.6;
    p.quad(a, b, [b[0], b[1] + tall, b[2]], [a[0], a[1] + tall, a[2]], i % 2 ? STEEL : shade(STEEL, 1.15));
    if (fine) p.quad(at(i, false), at(i + 1, false), b, a, shade(STEEL, 0.75));
  }

  // la piazza rialzata, con la vasca
  const disc = round(50, 39, fine ? 28 : 12).map(([x, z]) => [x + ox, z + 24]);
  prism(p, disc, 0, podium, { color: shade(PAVE, 0.82), low: shade(PAVE, 0.6), top: PAVE });
  plate(p, round(20, 17, fine ? 20 : 8).map(([x, z]) => [x + ox, z + 24]), podium + 0.25, WATER);
  if (fine) {
    const rim = round(22.5, 19.5, 20);
    rim.forEach(([x, z], k) => {
      const [u, v] = rim[(k + 1) % rim.length], f = line([x + ox, z + 24], [u + ox, v + 24]);
      p.quad(f(0, podium, 0), f(f.span, podium, 0), f(f.span, podium + 0.9, 0), f(0, podium + 0.9, 0), "#e4e0d4");
    });
  }
}, { turned: true });
