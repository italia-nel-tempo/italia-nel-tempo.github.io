// bosco-verticale: due torri grigio scuro di altezza diversa, coi balconi bianchi sfalsati pieni di alberi e cespugli su tutti i
// lati e sul tetto. La torre più alta sta a destra, davanti. I pezzi comuni sono in parts.js.
import { TAU, box, drum, faces, jitter, moved, pane, shade, work } from "../parts.js";

export default work("bosco-verticale", {
  larghezza_m: 92, profondita_m: 41.2, altezza_m: 110, altezza_minore_m: 76, aggetto_balconi_m: 3.25, torri: 2,
}, (p, fine, m) => {
  const OX = -1.4, OZ = -0.1;
  const WALL = "#55524f", WHITE = "#dcdad2", ROOF = "#77736c";
  const GREENS = ["#568535", "#6d9a42", "#416d32", "#629139", "#849f47"], out = m.aggetto_balconi_m;
  // una chioma: due coni opposti
  const clump = (x, y, z, r, k) => {
    const green = GREENS[Math.floor(jitter(k * 5 + 3) * GREENS.length)], n = fine ? 5 : 4, h = r * 1.9, low = shade(green, 0.72), high = shade(green, 1.14);
    const at = i => [x + r * Math.sin((i + k) / n * TAU), y + h * 0.4, z + r * Math.cos((i + k) / n * TAU)];
    for (let i = 0; i < n; i++) {
      p.tri(at(i), at(i + 1), [x, y - h * 0.1, z], low);
      p.tri(at(i), at(i + 1), [x, y + h, z], [green, green, high]);
    }
  };
  // i lati delle torri stanno girati rispetto alla linea che le unisce
  const turn = 0.812, c = Math.cos(turn), s = Math.sin(turn);
  // centro, mezza larghezza, mezza profondità, quota della cima
  [[-27, 9.4, 12.55, m.altezza_minore_m, 1], [27, 16.2, 9.65, m.altezza_m, 2]].forEach(([px, a, b, top, seed]) => p.within(moved(px + OX, 0, OZ, turn), () => {
    const cx = 0, cz = 0;
    const roof = top - 4.6, floors = fine ? Math.round(roof / 4.2) : 7;
    const f = faces([cx - a, cx + a], [cz - b, cz + b]);
    box(p, [cx - a, cx + a], [0, roof], [cz - b, cz + b], WALL, { low: shade(WALL, 0.75), top: ROOF });
    f.forEach((g, side) => {
      const rows = floors, h = roof / rows, cols = fine ? Math.round(g.span / 4.6) : 2, w = g.span / cols;
      // il verde che copre il muro, a macchie: resta scoperto il grigio fra l'una e l'altra
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = seed * 911 + side * 131 + j * 17 + i * 5;
        if (fine && jitter(k) > 0.84) continue;
        const half = w * (fine ? 0.38 + 0.12 * jitter(k + 1) : 0.42 + 0.07 * jitter(k + 1));
        const u = (i + 0.5) * w + (jitter(k + 2) - 0.5) * (w - 2 * half);
        const y = j * h + jitter(k + 3) * (fine ? 0.8 : 3);
        pane(p, g, u, half, y, Math.min(roof, y + h * (fine ? 0.86 : 0.6 + 0.3 * jitter(k + 6))), shade(GREENS[(k + j) % GREENS.length], (fine ? 0.72 : 1.2) + 0.25 * jitter(k + 4)), 0.1);
      }
      // i balconi, sottili, sfalsati di piano in piano; il primo in basso gira tutto il lato
      for (let j = 1; j < rows; j++) {
        const k = seed * 1000 + side * 200 + j * 7;
        const len = j === 1 ? g.span : g.span * (0.2 + 0.14 * jitter(k)), u0 = (g.span - len) * jitter(k + 11), u1 = u0 + len, y = j * h;
        p.quad(g(u0, y - 0.2, out), g(u1, y - 0.2, out), g(u1, y + 0.2, out), g(u0, y + 0.2, out), WHITE);
        p.quad(g(u0, y + 0.2, out), g(u1, y + 0.2, out), g(u1, y + 0.2, 0), g(u0, y + 0.2, 0), shade(WHITE, 0.8));
      }
      // le chiome: fitte nella forma piena, poche e grosse in quella semplice
      const n = fine ? Math.round(g.span / 7.5) : 1;
      for (let j = fine ? 1 : 1 + side % 2; j < rows; j += fine ? 1 : 2) for (let i = 0; i < n; i++) {
        const k = seed * 5000 + side * 700 + j * 11 + i * 3;
        const r = fine ? 1.8 + 1.2 * jitter(k) : 3.2;
        const u = g.span * (i + 0.15 + 0.7 * jitter(k + 1)) / n;
        const [x, , z] = g(Math.max(r * 0.5, Math.min(g.span - r * 0.5, u)), 0, Math.max(0.2, out - r - jitter(k + 2) * 0.4));
        clump(x, j * h + 0.2 - (fine ? jitter(k + 3) * 1.2 : 0), z, r, k);
      }
    });
    // il bosco sul tetto: la chioma più alta tocca la cima
    const spots = fine ? [[-0.6, -0.5], [0.1, -0.6], [0.65, -0.3], [-0.3, 0.1], [0.35, 0.35], [-0.65, 0.55], [0.7, 0.65], [0, 0.65]] : [[-0.4, -0.3], [0.35, 0.35]];
    spots.forEach(([u, t], k) => {
      const r = 3, h = k === 0 ? top - roof : (top - roof) * (0.5 + 0.4 * jitter(k + seed)), green = GREENS[(k + seed) % GREENS.length];
      drum(p, { x: cx + u * a, z: cz + t * b, n: fine ? 6 : 4, r0: r, r1: 0, y0: roof, y1: roof + h, color: green, low: shade(green, 0.65) });
    });
  }));
}, { turned: true });
