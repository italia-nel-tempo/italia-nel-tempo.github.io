// castello-di-rocca-calascio: sulla cresta di roccia, il mastio quadrato spezzato al centro e le quattro torri tonde scarpate
// in rovina, di pietra bianca, col ponticello di legno. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono
// in parts.js.
import { box, crag, jitter, line, mix, pane, plate, shade, sides, tree, work, TAU, WOOD } from "../parts.js";

export default work("castello-di-rocca-calascio", {
  castello_lato_m: 26, larghezza_m: 52, profondita_m: 40, altezza_m: 33, torri: 4,
}, (p, fine, m) => {
  const STONE = "#d9d0bb", OLD = "#c2b7a0", ROCK = "#c9c6bb", GRASS = "#768248", DARK = "#4a4033";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, G = 10, S = m.castello_lato_m / 2 - 3.2;

  // la cresta: fasce di roccia chiara ed erba fino al ripiano del castello
  p.land(() => {
    const n = fine ? 24 : 12;
    const ring = (rx, rz) => Array.from({ length: n + 1 }, (_, k) => {
      const a = (k % n) / n * TAU, swell = v => Math.sign(v) * Math.abs(v) ** 0.75;
      // i fianchi rientrano a caso; ai quattro capi della cresta la misura resta piena
      const dent = k % (n / 4) ? 1 - jitter((k % n) * 24 / n * 11 + rx) * 0.16 : 1;
      return [rx * dent * swell(Math.sin(a)), rz * dent * swell(Math.cos(a))];
    });
    const rows = crag(p, {
      rows: [{ y: 0, pts: ring(X, Z) }, { y: 3.5, pts: ring(X - 5, Z - 3.5) }, { y: 7, pts: ring(X - 8, Z - 6) }, { y: G, pts: ring(15.5, 15) }],
      color: (y, k) => mix(mix(GRASS, ROCK, y / G * 0.5 + 0.2), jitter(k * 3) < 0.35 ? ROCK : "#7d7f55", jitter(k) * 0.6),
    });
    const top = rows.at(-1);
    for (let k = 0; k < n; k++) p.tri([0, G, 0], top[k], top[k + 1], mix(GRASS, ROCK, 0.35));
    // massi e cespugli sulla cresta
    for (let k = 0; k < (fine ? 40 : 12); k++) {
      const a = jitter(k * 5 + 1) * TAU, r = 0.72 + jitter(k * 7) * 0.12;
      const x = (X - 7) * r * Math.sin(a), z = (Z - 5) * r * Math.cos(a), y = 2 + (1 - r) * 22;
      tree(p, [x, y, z], 2.5 + jitter(k) * 3, 1.6 + jitter(k + 2), k % 3 ? ROCK : "#5f7040", fine ? 5 : 3);
    }
  });

  // le torri d'angolo: scarpa larga in basso, fusto, e la cima rotta a denti
  const n = fine ? 14 : 8;
  const tower = (x, z, high, seed) => {
    const at = (k, r, y) => [x + r * Math.sin(k / n * TAU), y, z + r * Math.cos(k / n * TAU)];
    const rim = k => G + high - jitter(seed + (k % n)) * 1.8;
    for (let k = 0; k < n; k++) {
      p.quad(at(k, 4.6, G - 1), at(k + 1, 4.6, G - 1), at(k + 1, 3.1, G + 6.5), at(k, 3.1, G + 6.5), [shade(OLD, 0.85), shade(OLD, 0.85), STONE, STONE]);
      p.quad(at(k, 3.1, G + 6.5), at(k + 1, 3.1, G + 6.5), at(k + 1, 3.1, rim(k)), at(k, 3.1, rim(k)), STONE);
      p.quad(at(k, 3.1, rim(k)), at(k + 1, 3.1, rim(k)), at(k + 1, 2.2, rim(k)), at(k, 2.2, rim(k)), shade(STONE, 1.08));
      p.quad(at(k, 2.2, rim(k)), at(k + 1, 2.2, rim(k)), at(k + 1, 2.2, G + high - 2.5), at(k, 2.2, G + high - 2.5), "#958b78");
      p.tri(at(k, 2.2, G + high - 2.5), at(k + 1, 2.2, G + high - 2.5), [x, G + high - 2.5, z], "#8a8170");
      if (fine) p.quad(at(k, 3.35, G + 6.5), at(k + 1, 3.35, G + 6.5), at(k + 1, 3.1, G + 7), at(k, 3.1, G + 7), shade(STONE, 1.08));
    }
  };
  tower(-S, S, 15, 3); tower(S, S, 15.5, 11); tower(S, -S, 13.5, 23); tower(-S, -S, 16, 37);

  // le cortine col coronamento a merli sul fronte
  const walls = [line([-S, S], [S, S]), line([S, S], [S, -S]), line([S, -S], [-S, -S]), line([-S, -S], [-S, S])];
  walls.forEach((f, side) => {
    const high = G + 8.5, k = fine ? 9 : 5, step = f.span / k;
    p.quad(f(0, G - 1, 1), f(f.span, G - 1, 1), f(f.span, G + 4, 0), f(0, G + 4, 0), [shade(OLD, 0.8), shade(OLD, 0.8), OLD, OLD]);
    p.quad(f(0, G + 4), f(f.span, G + 4), f(f.span, high), f(0, high), [OLD, OLD, STONE, STONE]);
    p.quad(f(0, high, -1.2), f(f.span, high, -1.2), f(f.span, G, -1.2), f(0, G, -1.2), shade(STONE, 0.78));
    p.quad(f(0, high), f(f.span, high), f(f.span, high, -1.2), f(0, high, -1.2), shade(STONE, 1.08));
    for (let i = 0; i < k; i++) if (!side || i % 3) p.quad(f(i * step + step * 0.2, high), f(i * step + step * 0.8, high), f(i * step + step * 0.8, high + 1.4), f(i * step + step * 0.2, high + 1.4), STONE);
  });

  // il mastio al centro, spezzato: le facce salgono a quote diverse
  const M = 5.2, top = G + 23;
  const keep = [[-M, M], [-1.2, M], [0.6, M], [M, M], [M, 0], [M, -M], [0, -M], [-M, -M], [-M, 0]];
  const rise = [top - 0.5, top, top - 3.5, top - 0.8, top - 2.6, top, top - 1.8, top - 0.3, top - 3];
  keep.forEach((a, k) => {
    const j = (k + 1) % keep.length, b = keep[j];
    p.quad([a[0], G, a[1]], [b[0], G, b[1]], [b[0], rise[j], b[1]], [a[0], rise[k], a[1]], [OLD, OLD, STONE, STONE]);
    // lo spessore del muro in cima, la faccia interna e il fondo
    const c = [a[0] * 0.72, a[1] * 0.72], d = [b[0] * 0.72, b[1] * 0.72];
    p.quad([a[0], rise[k], a[1]], [b[0], rise[j], b[1]], [d[0], rise[j], d[1]], [c[0], rise[k], c[1]], shade(STONE, 1.08));
    p.quad([c[0], rise[k], c[1]], [d[0], rise[j], d[1]], [d[0], top - 5, d[1]], [c[0], top - 5, c[1]], "#958b78");
    p.tri([c[0], top - 5, c[1]], [d[0], top - 5, d[1]], [0, top - 5, 0], "#8a8170");
  });
  for (const f of sides(4, M * Math.SQRT2)) {
    pane(p, f, f.span * 0.5, 0.6, G + 16, G + 17.8, DARK, 0.1);
    if (fine) { pane(p, f, f.span * 0.25, 0.35, G + 11.5, G + 12.5, DARK, 0.1); p.quad(f(0, G + 13.5, 0.2), f(f.span, G + 13.5, 0.2), f(f.span, G + 14, 0.2), f(0, G + 14, 0.2), shade(STONE, 1.08)); }
  }
  pane(p, walls[0], S, 1, G + 4.5, G + 6.5, DARK, 0.15);

  // il ponticello di legno verso la cresta, sulla sinistra
  box(p, [-X + 8, -S - 1], [G - 0.4, G + 0.1], [1, 3], WOOD);
  if (fine) for (const z of [1.1, 2.9]) for (const x of [-20, -16, -12]) box(p, [x - 0.15, x + 0.15], [G + 0.1, G + 1.2], [z - 0.15, z + 0.15], WOOD);
  p.land(() => box(p, [-X + 7, -X + 10], [1, G - 0.4], [0.5, 3.5], ROCK));
}, { turned: true });
