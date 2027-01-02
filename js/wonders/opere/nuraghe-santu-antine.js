// nuraghe-santu-antine: la torre centrale alta e tronca dentro un bastione triangolare di pietra scura con tre torri agli angoli e il cortile davanti. Ingresso verso +z (sud).
import { box, drum, jitter, line, plate, shade, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#807866", LIGHT = "#968c76", DARK = "#2e2a24", GRASS = "#a39461";

export default work("nuraghe-santu-antine", { larghezza_m: 39, profondita_m: 38.8, altezza_m: 17.55, torri: 3, diametro_torre_m: 15 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, R = 6.5, n = fine ? 18 : 10;
  const towers = [[-X + R, Z - R], [X - R, Z - R], [0, -Z + R]];
  // corsi di blocchi: anelli di tinta diversa, rastremati
  const tower = (x, z, r0, r1, h, courses, sides = n) => {
    for (let c = 0; c < courses; c++) {
      const [a, b] = [c / courses, (c + 1) / courses], tone = shade(c % 2 ? LIGHT : STONE, 0.93 + 0.14 * jitter(c * 3 + x));
      const [q, t] = [r0 + (r1 - r0) * a, r0 + (r1 - r0) * b], at = (k, r, y) => { const g = (k - 0.5) * Math.PI * 2 / sides; return [x + r * Math.sin(g), y, z + r * Math.cos(g)]; };
      for (let k = 0; k < sides; k++) {
        const stone = fine ? shade(tone, 0.85 + 0.3 * jitter(k * 7 + c * 31 + x)) : tone;
        p.quad(at(k, q, h * a), at(k + 1, q, h * a), at(k + 1, t, h * b), at(k, t, h * b), stone);
        if (c + 1 === courses) p.tri([x, h, z], at(k, t, h), at(k + 1, t, h), shade(LIGHT, 1.05));
      }
    }
  };
  // le torri sono rotte in cima, ognuna a un'altezza diversa, coi blocchi rimasti sul bordo
  towers.slice(0, m.torri).forEach(([x, z], k) => {
    const h = [9.2, 10, 10.8][k];
    tower(x, z, R, R - 0.8, h, fine ? 10 : 3);
    for (let i = 0; i < (fine ? 14 : 5); i++) {
      const a = i / (fine ? 14 : 5) * Math.PI * 2 + k, r = R - 1.7, s = fine ? 0.75 : 1.2, up = 0.3 + 1.3 * jitter(i * 3 + k * 17);
      if (jitter(i * 5 + k) < 0.75) box(p, [x + r * Math.sin(a) - s, x + r * Math.sin(a) + s], [h, h + up], [z + r * Math.cos(a) - s, z + r * Math.cos(a) + s], shade(i % 2 ? STONE : LIGHT, 0.85 + 0.25 * jitter(i + k)));
    }
  });
  tower(0, 0, m.diametro_torre_m / 2, 5.1, H, fine ? 16 : 4, fine ? 24 : 12);
  // le cortine fra le torri, a corsi, con la cima spezzata
  const curtain = (a, b, h) => {
    const f = line(a, b), parts = fine ? 9 : 2, rows = fine ? 7 : 2;
    for (let k = 0; k < parts; k++) {
      const [u0, u1] = [f.span * k / parts, f.span * (k + 1) / parts], top = h + (fine ? (jitter(k * 11 + h + a[0]) - 0.5) * 1.6 : 0);
      for (let c = 0; c < rows; c++) {
        const tone = shade(c % 2 ? LIGHT : STONE, 0.9 + 0.18 * jitter(k * 5 + c * 7));
        wall(p, f, { u0, u1, y0: top * c / rows, y1: top * (c + 1) / rows, color: tone, low: shade(tone, 0.88) });
      }
      p.quad(f(u0, top, 0), f(u1, top, 0), f(u1, top, -3), f(u0, top, -3), shade(LIGHT, 1.02));
      p.quad(f(u0, 0, -3), f(u1, 0, -3), f(u1, top, -3), f(u0, top, -3), shade(STONE, 0.75));
    }
    return f;
  };
  const south = curtain([-13, Z - 2], [13, Z - 2], 8.4);
  curtain([X - 2.6, Z - 10], [4.5, -Z + 5], 8);
  curtain([-4.5, -Z + 5], [-X + 2.6, Z - 10], 8);
  // il riempimento del bastione attorno alla torre, col cortile libero a sud
  plate(p, [[-13, 8], [-14.5, 5], [-4, -13], [4, -13], [14.5, 5], [13, 8]], 7.2, shade(LIGHT, 0.95));
  for (const s of [-1, 1]) {
    const f = s < 0 ? line([-9.5, 8], [-9.5, Z - 5]) : line([9.5, Z - 5], [9.5, 8]);
    box(p, s < 0 ? [-14, -9.5] : [9.5, 14], [0, 7.6], [8, Z - 5], STONE, { top: LIGHT });
    arched(p, f, f.span / 2, 0.8, 0, 1.6, { rise: 0.8, seg: 2, color: DARK, w: 0.1 });
  }
  box(p, [-9.5, 9.5], [0, 7.2], [7.9, 8], STONE, { top: null });
  plate(p, [[-9.5, Z - 5], [9.5, Z - 5], [9.5, 8], [-9.5, 8]], 0.15, GRASS);
  // l'ingresso a sud e la finestra della torre centrale
  arched(p, south, 13, 1.1, 0, 2.4, { rise: 0.6, seg: 2, color: DARK, w: 0.15 });
  const front = line([-2, 6.5], [2, 6.5]);
  arched(p, front, 2, 0.75, 9.4, 11.4, { rise: 0.3, seg: 2, color: DARK, w: 0.05 });
}, { turned: true });
