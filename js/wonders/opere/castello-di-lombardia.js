// castello-di-lombardia: la grande cinta irregolare color miele sulla rupe, coi cortili in fila, le torri quadrate e la Pisana merlata più alta di tutte. Vista da ovest, dal piazzale (+z); a sinistra il nord.
import { GRASS, box, jitter, line, merlons, pane, plate, prism, shade, tree, work } from "../parts.js";

const STONE = "#c7a872", LIGHT = "#d9bd88", ROCK = "#9f8f72", COURT = "#a39a68", DARK = "#4a3a28";
// contorno delle mura e piante delle torri dalla mappa: metri est, nord dal punto dell'opera
const WALL = [[-4, 142], [-36, 98], [-29, 94], [-38, 59], [-63, 42], [-75, 28], [-43, -46], [-32, -44], [17, -35], [27, -33], [62, -16], [97, 24], [112, 48], [83, 95], [50, 101], [6, 132]];
const TOWERS = {   // nome: pianta, cima del torrione
  pisana: [[-13, 87], [-18, 77], [-28, 83], [-24, 93]],
  campana: [[-65, 24], [-53, 32], [-58, 41], [-70, 34]],
  guardia: [[-42, -39], [-35, -36], [-32, -44], [-40, -46]],
  sud: [[15, -30], [26, -31], [27, -33], [18, -37], [16, -32]],
  zecca: [[-4, 142], [-11, 133], [1, 125], [7, 134]],
  est: [[80, 90], [83, 95], [89, 91], [85, 86]],
};
const HIGH = { campana: 17, guardia: 15, sud: 14, zecca: 13, est: 15 };
const COURTS = [[[-39, 1], [-26, -38], [15, -29], [20, -26], [3, 16]], [[27, -28], [78, 11], [106, 48], [81, 83], [56, 95], [62, 72], [26, 49], [7, 40]],
  [[17, 108], [53, 79], [27, 64], [2, 91]]];
const INNER = [[[-39, 1], [3, 16]], [[3, 16], [20, -26]], [[7, 40], [27, -28]], [[7, 40], [26, 49]], [[26, 49], [62, 72]], [[62, 72], [56, 95]], [[2, 91], [27, 64]], [[27, 64], [53, 79]], [[-38, 59], [7, 40]]];

const at = ([e, n]) => [-(n - 48.17), -(e - 18.85)];
const grow = (pts, k) => { const c = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]); return pts.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]); };

export default work("castello-di-lombardia", { larghezza_m: 194.6, profondita_m: 193.5, altezza_m: 45, torri: 6 }, (p, fine) => {
  const G = 9, wall = WALL.map(at);
  // la rupe a strati sotto le mura e il suolo dei cortili
  p.land(() => {
    const rows = [[0, 1.035], [3.2, 1.02], [3.4, 1.032], [6.2, 1.012], [6.4, 1.022], [G, 1]];
    const rings = (fine ? rows : [rows[0], rows.at(-1)]).map(([y, k]) => [y, grow(wall, k)]);
    for (let j = 0; j + 1 < rings.length; j++) wall.forEach((_, i) => {
      const n = (i + 1) % wall.length, [y0, a] = rings[j], [y1, b] = rings[j + 1], tone = shade(ROCK, 0.82 + jitter(i * 7 + j * 3) * 0.28);
      p.quad([a[i][0], y0, a[i][1]], [a[n][0], y0, a[n][1]], [b[n][0], y1, b[n][1]], [b[i][0], y1, b[i][1]], [shade(tone, 0.8), shade(tone, 0.8), tone, tone]);
    });
    plate(p, wall, G, COURT);
    for (const [k, c] of COURTS.entries()) plate(p, c.map(at), G + 0.15, [GRASS, "#b5a677", "#87915a"][k]);
    // gli alberi del grande cortile, verso il fondo
    for (let k = 0; k < (fine ? 44 : 7); k++) {
      const e = 66 + jitter(k * 3) * 28 - (fine ? 0 : 4), n = 10 + (fine ? (k % 11) * 6 + jitter(k) * 4 : k * 10);
      tree(p, [at([e, n])[0], G, at([e, n])[1]], 11 + jitter(k * 5) * 5, fine ? 3.6 : 6, shade("#3f5c38", 0.9 + jitter(k * 9) * 0.25), fine ? 6 : 4);
    }
  });
  // le cortine: fuori, dentro e cammino di ronda, alte diverse da un tratto all'altro
  const curtain = (a, b, y1, thick, inner, crown) => {
    const f = line(a, b);
    p.quad(f(0, G), f(f.span, G), f(f.span, y1), f(0, y1), [shade(STONE, 0.74), shade(STONE, 0.74), LIGHT, LIGHT]);
    p.quad(f(f.span, G, -thick), f(0, G, -thick), f(0, y1, -thick), f(f.span, y1, -thick), inner);
    p.quad(f(0, y1), f(f.span, y1), f(f.span, y1, -thick), f(0, y1, -thick), shade(LIGHT, 1.06));
    if (fine && crown) merlons(p, f, { n: Math.max(2, Math.round(f.span / 5)), y: y1, h: 1.7, color: LIGHT, plain: true });
  };
  const high = [17, 18, 17, 19, 20, 18, 20, 18, 17, 18, 17, 16, 18, 17, 17, 18];
  wall.forEach((a, i) => curtain(a, wall[(i + 1) % wall.length], high[i], 3, shade(STONE, 0.82), i % 3 !== 1));
  for (const [i, [a, b]] of INNER.entries()) curtain(at(a), at(b), 15 + (i % 3), 2.4, shade(STONE, 0.86), i % 2 === 0);
  // le sei torri
  const tower = (pts, y0, y1, k) => {
    const ring = grow(pts.map(at), k);
    prism(p, ring, y0, y1, { color: LIGHT, low: shade(STONE, 0.76), top: shade(STONE, 0.92) });
    const turn = ring.reduce((s, a, i) => { const b = ring[(i + 1) % ring.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0;
    const sides = ring.map((a, i) => { const b = ring[(i + 1) % ring.length]; return turn ? line(b, a) : line(a, b); });
    for (const f of sides) {
      if (f.span < 4) continue;
      merlons(p, f, { n: fine ? 4 : 3, y: y1, h: 2, color: LIGHT, plain: true });
      if (fine) pane(p, f, f.span / 2, 0.8, y1 - 5.5, y1 - 2.8, DARK, 0.15);
    }
  };
  for (const [name, h] of Object.entries(HIGH)) tower(TOWERS[name], G - 2, G + h - 2, 1.15);
  tower(TOWERS.pisana, G - 2, 25, 1.75);
  tower(TOWERS.pisana, 25, 43, 1.25);
  // la porta sul piazzale
  const gate = line(wall[4], wall[5]);
  pane(p, gate, gate.span / 2, 2.4, G, G + 5, DARK, 0.25);
  box(p, [-6, 6], [G + 0.15, G + 0.3], [40, 52], "#b7a57c");
}, { turned: true });
