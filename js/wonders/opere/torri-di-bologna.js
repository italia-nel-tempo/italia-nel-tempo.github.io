// torri-di-bologna: due torri di mattoni vicine, l'Asinelli altissima e sottile con la rocchetta al piede, la Garisenda bassa e
// molto inclinata. Le regole di WORKS (works.js). La vista è quella da via Rizzoli, da ovest. I pezzi comuni sono in parts.js.
import { box, dome, drum, jitter, line, pane, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("torri-di-bologna", {
  asinelli_m: 97.2, garisenda_m: 48, rocchetta_m: 15.2, lato_garisenda_m: 7.6, distanza_m: 22, strapiombo_asinelli_m: 2.2,
  strapiombo_garisenda_m: 3.2, torri: 2,
}, (p, fine, m) => {
  const BRICK = "#bd8767", OLD = "#a8765a", STONE = "#cfc4b0", DARK = "#33261f", ROCK = "#b0684d", COPPER = "#6f9a8a";
  const H = m.asinelli_m, G = m.garisenda_m, half = (m.distanza_m + m.rocchetta_m / 2 + m.lato_garisenda_m / 2) / 2;
  const ax = half - m.rocchetta_m / 2, gx = -half + m.lato_garisenda_m / 2, LEAN = m.strapiombo_garisenda_m * 1.8;

  // fusto quadrato fra due quote: at(y) = centro, side(y) = mezzo lato; top = faccia superiore
  const ring = (at, s, y) => { const [x, z] = at(y); return [[x - s, y, z + s], [x + s, y, z + s], [x + s, y, z - s], [x - s, y, z - s]]; };
  const shaft = (at, side, y0, y1, n, color, top = null) => {
    for (let j = 0; j < n; j++) {
      const a = y0 + (y1 - y0) * j / n, b = y0 + (y1 - y0) * (j + 1) / n, c = shade(color, 0.94 + jitter(j * 7 + side(a) * 3) * 0.12);
      const q = ring(at, side(a), a), t = ring(at, side(b), b);
      for (let k = 0; k < 4; k++) p.quad(q[k], q[(k + 1) % 4], t[(k + 1) % 4], t[k], k % 2 ? shade(c, 0.9) : c);
    }
    if (top) p.quad(...ring(at, side(y1), y1), top);
  };
  // file di buche pontaie sulle quattro facce
  const holes = (at, side, y0, y1, n) => {
    for (let j = 0; j < n; j++) {
      const y = y0 + (y1 - y0) * (j + 0.5) / n, c = ring(at, side(y) + 0.06, y);
      for (let k = 0; k < 4; k++) {
        const [a, b] = [c[k], c[(k + 1) % 4]], mid = t => a.map((v, i) => v + (b[i] - v) * t);
        for (const t of j % 2 ? [0.5] : [0.25, 0.75]) {
          const [u, w] = [mid(t - 0.05), mid(t + 0.05)];
          p.quad(u, w, [w[0], w[1] + 0.8, w[2]], [u[0], u[1] + 0.8, u[2]], DARK);
        }
      }
    }
  };
  // merli lungo il bordo di un quadrato
  const crown = (at, s, y, h, color, n) => {
    const [x, z] = at(y);
    for (let i = 0; i < n; i++) {
      const u = -s + 2 * s * i / n, w = s / n;
      box(p, [x + u, x + u + w], [y, y + h], [z + s - w, z + s], color);
      box(p, [x + s - w, x + s], [y, y + h], [z - u - w, z - u], color);
      box(p, [x - u - w, x - u], [y, y + h], [z - s, z - s + w], color);
      box(p, [x - s, x - s + w], [y, y + h], [z + u, z + u + w], color);
    }
  };

  // Asinelli: pende verso ovest, cioè verso chi guarda
  const aAt = y => [ax, m.strapiombo_asinelli_m * y / H];
  const aSide = y => 4.7 - 1.1 * y / H;
  shaft(aAt, aSide, 0, 34, fine ? 3 : 1, OLD);
  shaft(aAt, y => aSide(y) - 0.3, 34, 90, fine ? 6 : 2, BRICK);
  shaft(aAt, () => 4.4, 34, 35.2, 1, BRICK, shade(BRICK, 1.15));
  if (fine) { crown(aAt, 4.4, 35.2, 1.4, BRICK, 5); holes(aAt, aSide, 12, 32, 5); holes(aAt, y => aSide(y) - 0.3, 40, 86, 11); }
  // coronamento sporgente, merli e lanterna col cupolino di rame
  shaft(aAt, () => 4.1, 88.5, 91, 1, shade(BRICK, 1.08), shade(BRICK, 1.18));
  crown(aAt, 4.1, 91, 1.6, shade(BRICK, 1.08), fine ? 4 : 2);
  const [tx, tz] = aAt(H);
  drum(p, { x: tx, z: tz, n: fine ? 8 : 4, r0: 1.9, y0: 91, y1: 94.4, color: STONE });
  dome(p, { x: tx, z: tz, y: 94.4, n: fine ? 8 : 4, panel: COPPER, profile: [[2, 0], [1.4, 1.5], [0, 2.8]] });

  // Rocchetta: il giro merlato coi portici al piede
  const R = m.rocchetta_m / 2, [rx, rz] = [ax, 0];
  box(p, [rx - R + 0.35, rx + R - 0.35], [0, 8.4], [rz - R + 0.35, rz + R - 0.35], ROCK, { top: "#a8624a" });
  box(p, [rx - R, rx + R], [8.4, 9.4], [rz - R, rz + R], shade(ROCK, 1.15), { top: "#b56e55" });
  crown(() => [rx, rz], R, 9.4, 2, ROCK, fine ? 7 : 3);
  const s = R - 0.35;
  for (const f of [line([rx - s, rz + s], [rx + s, rz + s]), line([rx + s, rz + s], [rx + s, rz - s]), line([rx + s, rz - s], [rx - s, rz - s]),
    line([rx - s, rz - s], [rx - s, rz + s])]) {
    if (fine) for (let k = 0; k < 4; k++) arched(p, f, (k + 0.5) * f.span / 4, 1.25, 0, 4.4, { color: DARK });
    else for (let k = 0; k < 4; k++) pane(p, f, (k + 0.5) * f.span / 4, 1.1, 0, 5, DARK);
  }

  // Garisenda: bassa, cima piatta, piegata verso l'altra torre e verso il fondo
  const gAt = y => [gx + LEAN * y / G, -LEAN * 0.45 * y / G];
  const gSide = y => m.lato_garisenda_m / 2 - 0.35 * y / G;
  shaft(gAt, gSide, 0, 4.5, 1, STONE);
  shaft(gAt, gSide, 4.5, G, fine ? 6 : 2, OLD, shade(OLD, 1.2));
  if (fine) {
    holes(gAt, gSide, 10, 44, 8);
    for (const y of [15, 30]) shaft(gAt, h => gSide(h) + 0.12, y, y + 0.5, 1, "#4a4440");
  }
}, { turned: true });
