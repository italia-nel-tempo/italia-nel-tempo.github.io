// palazzetto-dello-sport-roma: la cupola bassa e bianca col bordo a festoni, retta tutt'attorno dai cavalletti inclinati a Y che
// scendono fino a terra. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { TAU, drum, plate, ring, round, shade, wall, work } from "../parts.js";

export default work("palazzetto-dello-sport-roma", {
  diametro_m: 83, cupola_m: 61, altezza_m: 21, cavalletti: 36,
}, (p, fine, m) => {
  const WHITE = "#f0efe9", RIB = "#d9d8d1", CONCRETE = "#dcd6c4", BRICK = "#b2603f", BAND = "#e8dfbd", GLASS = "#33434d", PAVE = "#a49d90", LAWN = "#738f4c";
  const n = m.cavalletti, R = m.cupola_m / 2, out = m.diametro_m / 2, EDGE = 9.6, LIFT = 1.7, TOP = m.altezza_m - 1.4;
  const at = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];

  // il piazzale e il prato attorno al tamburo
  p.land(() => {
    plate(p, round(out, out, n), 0.06, PAVE);
    if (fine) plate(p, round(R + 5, R + 5, n), 0.12, LAWN);
  });
  // il tamburo: mattoni al piede, la fascia chiara e la vetrata fin sotto la cupola
  const f = ring(R - 2.2);
  const tiers = [[0, 3.8, BRICK], ...(fine ? [[3.8, 5.2, BAND]] : []), [fine ? 5.2 : 3.8, EDGE + LIFT, GLASS]];
  for (const [y0, y1, color] of tiers) for (let k = 0; k < n; k++) {
    const a = k / n, b = (k + 1) / n;
    p.quad(f(a, y0), f(b, y0), f(b, y1), f(a, y1), color === GLASS ? [shade(color, 0.8), shade(color, 0.8), color, color] : color);
  }

  // --- la cupola: il bordo sale a festone fra due appoggi, gli appoggi cadono a metà fra i cavalletti ---
  // quota della sfera schiacciata al raggio r
  const rise = TOP - EDGE, S = (R * R + rise * rise) / (2 * rise), high = r => TOP - S + Math.sqrt(S * S - r * r);
  const radii = fine ? [R, R - 2.5, 23, 17, 11, 5.6] : [R, 22, 5.6];
  const half = fine ? 6 : 2, steps = n * half;
  const scallop = j => LIFT * Math.sin(Math.PI * ((j + half / 2) % half) / half);
  const point = (j, i) => {
    const a = j / steps * TAU, r = radii[i], lift = i === 0 ? scallop(j) : i === 1 && fine ? scallop(j) * 0.35 : 0;
    return at(a, r, high(r) + lift);
  };
  for (let j = 0; fine && j < steps; j++) for (let i = 0; i + 1 < radii.length; i++) {
    p.quad(point(j, i), point(j + 1, i), point(j + 1, i + 1), point(j, i + 1), WHITE);
  }
  // nella forma semplice: tre triangoli per festone fino al primo anello, poi un tratto per festone
  for (let j = 0; !fine && j < steps; j += half) {
    const [a, b, c, d, e] = [point(j, 0), point(j + 1, 0), point(j + 2, 0), point(j, 1), point(j + 2, 1)];
    p.tri(a, b, d, WHITE);
    p.tri(b, e, d, WHITE);
    p.tri(b, c, e, WHITE);
    p.quad(d, e, point(j + 2, 2), point(j, 2), WHITE);
  }
  // l'orlo del festone, di cemento
  for (let j = 0; fine && j < steps; j++) {
    const lip = k => { const [x, y, z] = point(k, 0); return [x * 1.004, y - 0.9, z * 1.004]; };
    p.quad(lip(j), lip(j + 1), point(j + 1, 0), point(j, 0), shade(CONCRETE, 0.92));
  }
  // le costole, appena segnate
  if (fine) for (let k = 0; k < n; k++) {
    const a = (k + 0.5) / n * TAU;
    for (let i = 0; i + 1 < radii.length; i++) {
      const lift = [scallop(k * half + half / 2), scallop(k * half + half / 2) * 0.35];
      const [r0, r1] = [radii[i], radii[i + 1]], [y0, y1] = [high(r0) + (lift[i] ?? 0), high(r1) + (lift[i + 1] ?? 0)];
      const w0 = 0.28 / r0, w1 = 0.28 / r1;
      p.quad(at(a - w0, r0, y0 + 0.2), at(a + w0, r0, y0 + 0.2), at(a + w1, r1, y1 + 0.2), at(a - w1, r1, y1 + 0.2), RIB);
    }
  }
  // il coperchio tondo in cima
  drum(p, { n: fine ? 24 : 10, r0: 6.2, y0: high(6.2) - 0.1, y1: m.altezza_m, color: WHITE, low: shade(WHITE, 0.72) });

  // --- i cavalletti a Y: la gamba dal suolo alla forcella e due braccia fino ai due appoggi vicini ---
  const strut = (a, b, wa, wb) => {
    // trave inclinata fra a = [angolo, raggio, quota] e b: dorso e fianchi
    const corner = ([g, r, y], w, s, d) => { const [x, , z] = at(g, r - d, 0); return [x + s * w / 2 * Math.cos(g), Math.max(0, y - d * 0.6), z - s * w / 2 * Math.sin(g)]; };
    p.quad(corner(a, wa, -1, 0), corner(a, wa, 1, 0), corner(b, wb, 1, 0), corner(b, wb, -1, 0), CONCRETE);
    if (!fine) return;
    for (const s of [-1, 1]) p.quad(corner(a, wa, s, 0), corner(a, wa, s, 1.3), corner(b, wb, s, 1.3), corner(b, wb, s, 0), shade(CONCRETE, 0.7));
  };
  const foot = out, mid = (foot + R) / 2, waist = (EDGE - 0.6) * 0.5;
  const W = fine ? 1.5 : 1.8;
  for (let k = 0; k < n; k++) {
    const a = k / n * TAU;
    strut([a, foot - 0.15, 0], [a, mid, waist], W * 1.15, W * 1.25);
    for (const s of [-1, 1]) strut([a, mid, waist], [a + s * Math.PI / n, R + 0.15, EDGE], W, W * 0.8);
  }
  // l'ingresso
  wall(p, ring(R - 2), { u0: -0.022, u1: 0.022, n: 2, y0: 0, y1: 3.6, color: "#2d2620" });
}, { turned: true });
