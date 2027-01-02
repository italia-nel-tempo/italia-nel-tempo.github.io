// chiesa-di-nostra-signora-di-mesumundu: una rotonda bassa con la cupola e i corpi tondi aggiunti, in pietra nera a fasce di mattoni rossi. Fronte verso +z (sud).
import { box, drum, faces, line, shade, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const DARKSTONE = "#76665f", BRICK = "#c97a52", DOMED = "#bd7f68", WOOD = "#5f4a37", GROUND = "#b9a27c";

export default work("chiesa-di-nostra-signora-di-mesumundu", { larghezza_m: 12.7, profondita_m: 14.6, altezza_m: 8.5, finestre_cupola: 2 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, cz = -1;
  // fronti a fasce: pietra vulcanica e corsi di mattoni
  const banded = (f, h) => {
    const step = fine ? 0.9 : 2;
    for (let y = 0; y < h - 0.01; y += step) {
      const a = Math.min(h, y + step * 0.58), b = Math.min(h, y + step);
      wall(p, f, { y0: y, y1: a, color: shade(DARKSTONE, y ? 1 : 0.85), low: shade(DARKSTONE, y ? 1 : 0.85) });
      if (b > a) wall(p, f, { y0: a, y1: b, color: BRICK, low: BRICK });
    }
  };
  const block = (xs, zs, h) => {
    for (const f of faces(xs, zs)) banded(f, h);
    const [x0, x1] = xs, [z0, z1] = zs;
    p.quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], DOMED);
  };
  const round = (x, z, r, h, up, n) => {
    const at = k => { const a = (k - 0.5) * Math.PI * 2 / n; return [x + r * Math.sin(a), z + r * Math.cos(a)]; };
    for (let k = 0; k < n; k++) banded(line(at(k), at(k + 1)), h);
    drum(p, { x, z, n, r0: r, r1: r * 0.65, y0: h, y1: h + up * 0.65, color: DOMED, top: null });
    drum(p, { x, z, n, r0: r * 0.65, r1: 0, y0: h + up * 0.65, y1: h + up, color: shade(DOMED, 1.08) });
  };
  // la rotonda con la cupola
  const R = 4.1;
  round(0, cz, R, H - 1.6, 1.6, fine ? 20 : 12);
  // braccio ovest con la porta, braccio sud absidato con la finestra, abside est e corpo a nord
  block([-X, -2.6], [cz - 3, cz + 3], 4.8);
  block([-2.8, 2.8], [cz + 2.5, Z - 2.8], 3.9);
  round(0, Z - 2.8, 2.8, 3.9, 1.3, fine ? 16 : 12);
  round(X - 2.2, cz, 2.2, 3.4, 1.2, fine ? 14 : 8);
  block([-2.3, 2.3], [-Z, cz - 3], 3);
  const door = line([-X, cz + 3], [-2.6, cz + 3]);
  arched(p, door, door.span / 2, 0.95, 0, 2.6, { rise: 0.3, seg: 2, color: BRICK, w: 0.06 });
  arched(p, door, door.span / 2, 0.6, 0, 2.4, { rise: 0.05, seg: 1, color: WOOD, w: 0.14 });
  // la grande finestra dell'abside sud
  const apse = line([-1.4, Z + 0.02], [1.4, Z + 0.02]);
  arched(p, apse, 1.4, 1.35, 1.1, 2.4, { rise: 0.95, seg: fine ? 6 : 2, color: BRICK, w: -0.08 });
  arched(p, apse, 1.4, 1, 1.1, 2.3, { rise: 0.7, seg: fine ? 6 : 2, color: WOOD, w: -0.03 });
  // le due grandi finestre ribassate nella parte alta della rotonda
  for (let k = 0; k < m.finestre_cupola; k++) {
    const a = k ? -Math.PI / 2 * 1.05 : Math.PI / 9, d = R * 1.005, c = [d * Math.sin(a), cz + d * Math.cos(a)], t = [Math.cos(a), -Math.sin(a)];
    const f = line([c[0] - t[0] * 1.6, c[1] - t[1] * 1.6], [c[0] + t[0] * 1.6, c[1] + t[1] * 1.6]);
    arched(p, f, 1.6, 1.35, 4.3, 5.8, { rise: 0.9, seg: fine ? 6 : 2, color: BRICK, w: 0.06 });
    arched(p, f, 1.6, 1, 4.6, 5.7, { rise: 0.65, seg: fine ? 6 : 2, color: WOOD, w: 0.14 });
  }
}, { turned: true });
