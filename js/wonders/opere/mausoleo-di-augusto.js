// Mausoleo di Augusto come si vede oggi: muri tondi di mattoni uno dentro l'altro, l'anello di cipressi sulla terra fra i
// muri e il grande ingresso ad arco sul fronte.
import { TAU, disc, drum, jitter, line, plate, ring, shade, sweep, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const BRICK = "#a8785c", TUFF = "#99826a", CROWN = "#b9714f", EARTH = "#8d7b55", CYPRESS = "#3f5d3c", TRIM = "#d3bd98", DARK = "#30241b";

export default work("mausoleo-di-augusto", {
  diametro_m: 89.7, diametro_tamburo_m: 60, altezza_tamburo_m: 22, altezza_m: 26, anelli: 3,
}, (p, fine, m) => {
  const R = m.diametro_m / 2, D = m.diametro_tamburo_m / 2, T = m.altezza_tamburo_m, LOW = 6, MID = 19, C = 20.5;
  const n = fine ? 48 : 16, circle = r => ring(r), disk = (r, y, color) => plate(p, Array.from({ length: n }, (_, k) => [r * Math.sin(k / n * TAU), r * Math.cos(k / n * TAU)]), y, color);
  // muro esterno di tufo, aperto a sud dove entra il corridoio
  const gap = 3.5 / R / TAU, outer = circle(R);
  sweep(p, outer, { u0: gap, u1: 1 - gap, n, profile: [[0, 0], [0, LOW - 1]], colors: [[shade(TUFF, 0.7), TUFF]] });
  sweep(p, outer, { u0: gap, u1: 1 - gap, n, profile: [[0, LOW - 1], [0, LOW], [-2.2, LOW]], colors: [BRICK, shade(TRIM, 0.85)] });
  // la terra fra il muro esterno e il tamburo
  sweep(p, outer, { u0: gap, u1: 1 - gap, n, profile: [[-2.2, LOW], [D - R, LOW + 2.5]], colors: [[shade(EARTH, 1.1), EARTH]] });
  // le spallette del corridoio
  const z1 = Math.sqrt(R * R - 3.5 * 3.5);
  for (const s of [-1, 1]) {
    const f = line(...(s < 0 ? [[-3.5, D], [-3.5, z1]] : [[3.5, z1], [3.5, D]]));
    wall(p, f, { y0: 0, y1: LOW + 2.5, color: shade(BRICK, 0.9) });
    wall(p, line([s * 3.5, D], [s * 3.5, z1]), { y0: 0, y1: LOW + 2.5, w: 0.02, color: BRICK });
    p.quad([s * 3.5, LOW + 2.5, D], [s * 5.5, LOW + 2.5, D], [s * 5.5, LOW, z1], [s * 3.5, LOW, z1], shade(TUFF, 1.08));
  }
  // il tamburo di mattoni, con le chiazze di mattone più rosso e il bordo
  const barrel = circle(D), steps = n;
  for (let k = 0; k < steps; k++) {
    const c = shade(BRICK, 0.86 + jitter(k * 5) * 0.26), [a, b] = [k / steps, (k + 1) / steps];
    sweep(p, barrel, { u0: a, u1: b, profile: [[0.6, 0], [0, 9], [0, MID - 0.7 - (fine ? jitter(k * 9) * 1.2 : 0.6)]],
      colors: [[shade(TUFF, 0.75), TUFF], [shade(c, 0.9), c]] });
  }
  sweep(p, barrel, { n, profile: [[0, MID - 2], [0, MID - 0.6], [-1.6, MID - 0.6]], colors: [shade(BRICK, 1.06), shade(TRIM, 0.8)] });
  disk(D - 1.4, MID - 2, shade(TUFF, 0.9));
  // la corona di mattoni rossi con le finestrelle
  const crown = circle(C);
  sweep(p, crown, { n, profile: [[0, MID - 2], [0, T], [-1.6, T]], colors: [[shade(CROWN, 0.85), CROWN], shade(CROWN, 1.15)] });
  disk(C - 1.5, T - 1.6, shade(EARTH, 0.95));
  if (fine) for (let k = 0; k < 16; k++) {
    const u = (k + 0.25) / 16, [x0, , z0] = crown(u - 0.006, 0, 0.25), [x1, , z1b] = crown(u + 0.006, 0, 0.25);
    p.quad([x0, T - 2.1, z0], [x1, T - 2.1, z1b], [x1, T - 0.9, z1b], [x0, T - 0.9, z0], DARK);
  }
  // l'ingresso: la porta alta ad arco e la finestra sopra, sul fronte del tamburo
  const front = line([-6, D + 0.75], [6, D + 0.75]);
  arched(p, front, 6, 4.6, 0, 9.4, { rise: 4.6, seg: fine ? 8 : 3, color: TRIM, w: 0.05 });
  arched(p, front, 6, 3.2, 0, 8.6, { rise: 3.2, seg: fine ? 8 : 3, color: DARK, w: 0.2 });
  arched(p, front, 6, 3, 13.4, 15.2, { rise: 3, seg: fine ? 6 : 2, color: TRIM, w: 0.15 });
  arched(p, front, 6, 2.1, 13.6, 15.2, { rise: 2.1, seg: fine ? 6 : 2, color: DARK, w: 0.3 });
  if (fine) for (const [u, y] of [[-14, 12], [14, 10], [-22, 8]]) {
    const f = line([u - 1, Math.sqrt(D * D - u * u) + 0.5], [u + 1, Math.sqrt(D * D - u * u) + 0.5]);
    disc(p, f, 1, y, 0.9, DARK, 0.3, 6);
  }
  // l'anello di cipressi, col posto libero davanti all'ingresso
  const many = fine ? 32 : 13, r = (R + D) / 2 - 1;
  for (let k = 0; k < many; k++) {
    const u = (k + 0.5) / many;
    if (u < 0.09 || u > 0.91) continue;
    const a = u * TAU, h = k === Math.floor(many / 2) ? 1 : 0.72 + jitter(k * 3) * 0.24, wide = fine ? 2.5 : 3.6;
    const y = LOW + 0.8, tall = (m.altezza_m - y) * h;
    const [x, z] = [r * Math.sin(a), r * Math.cos(a)], c = shade(CYPRESS, 0.9 + jitter(k * 7) * 0.4), sides = fine ? 6 : 4;
    // a fuso: stretto al piede, la punta in alto
    drum(p, { x, z, n: sides, r0: wide * 0.5, r1: wide, y0: y, y1: y + tall * 0.34, color: c, low: shade(c, 0.7), top: null });
    drum(p, { x, z, n: sides, r0: wide, r1: 0, y0: y + tall * 0.34, y1: y + tall, color: shade(c, 1.15), low: c });
  }
}, { turned: true });
