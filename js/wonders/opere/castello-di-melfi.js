// castello-di-melfi: sulla rupe, la cinta larga con le dieci torri alte, quadrate e a cinque lati, il palazzo dentro coi tetti
// e il ponte di pietra ad archi sul fossato. Le regole di WORKS (works.js). Fronte verso +z (il ponte). I pezzi comuni sono
// in parts.js.
import { arches, box, crag, drum, faces, jitter, line, mix, pane, plate, roof, shade, tree, work } from "../parts.js";

// contorno e cortili sulla mappa, girati col ponte verso il fronte; DZ li centra insieme al ponte
const OUT = [[5,46],[14.4,46.5],[22.1,47.1],[28,55.6],[34.1,55.3],[36.8,50.6],[32.9,44.4],[37.3,39.3],[39.2,32.9],[39.6,28.2],[43.2,29.1],[44.7,23.2],[40,22.1],[43.2,8.1],[37.1,5.5],[38.1,1.2],[32.9,-0.9],[34.4,-9.6],[35.1,-26.2],[31.6,-26.7],[32.2,-32.1],[31.7,-47],[32,-54.1],[26,-55.6],[17.8,-52.9],[15.6,-55.6],[12.5,-54.4],[12.9,-53.1],[7.7,-51.8],[-3.2,-46.7],[-5.6,-50.2],[-12.2,-45.9],[-9.2,-41.3],[-41.3,-20.8],[-41.6,-18.8],[-42.5,-14],[-44.7,-9.6],[-39.9,-2.8],[-29.7,-3],[-28.9,12.9],[-35.4,13.8],[-34.1,20.4],[-28.1,19.5],[-25.5,27.5],[-21.8,33.5],[-27.6,38.4],[-25.6,44],[-20.6,46.6],[-14.9,41.9],[-6.5,44.7]];
const YARDS = [
  [[-6.8,-14.9],[17.9,-11.9],[15.6,-0.6],[1.7,0.2],[-10.6,-1.5],[-14.9,-0.9],[-14.9,4.5],[-23.2,4.6],[-23.2,-9.9]],
  [[-8.7,33.6],[38.3,26.7],[36.7,36.1],[33.2,42.1],[27.5,44.2],[5,44.1],[-7,42.6]],
  [[-5.8,-41.3],[-9,-18],[-34.8,-13.7],[-38.1,-7.2],[-42,-14.4],[-41,-20.5],[-8.7,-40.5]],
];
// le dieci torri: centro, lati (4 o 5), mezzo lato e cima sopra la rupe
const TOWERS = [[29.6,-50,5,4.5,21],[33.4,-29.3,4,4.2,23],[36.8,2,5,5,21],[41.5,9.1,5,4.4,19],[39.5,24.8,4,4,20],[31.1,49.5,4,5,23],
  [-23.6,41.6,4,4.8,22],[-31,17.7,4,4.5,23],[-7.5,-45.1,4,4.5,17],[-40,-10.3,4,4,22]];
const DZ = -13.8;

export default work("castello-di-melfi", {
  contorno_lunghezza_m: 111.3, contorno_larghezza_m: 89.4, larghezza_m: 95, profondita_m: 140, altezza_m: 28, torri: 10,
}, (p, fine, m) => {
  const STONE = "#a8967a", LOW = "#857660", TOP = "#c0b095", PALACE = "#b9a482", ROCK = "#8f8166", GRASS = "#75803f", DARK = "#2f2822", TILE = "#a5664a", MOAT = "#5f7038";
  const G = 5, H = G + 11;
  const at = ([x, z]) => [x, z + DZ];
  // nella forma semplice il contorno salta un punto su due fra quelli vicini
  const out = (fine ? OUT : OUT.filter(([x, z], k) => !(k % 2) || [0, 1].some(i => Math.abs([x, z][i]) > [41, 54][i]))).map(at);

  // il fossato e la rupe sotto la cinta
  p.land(() => {
    const ends = m.profondita_m / 2;
    plate(p, [[-22, ends], [28, ends], [47.5, 42], [47.5, -50], [28, -ends], [-22, -ends], [-47.5, -45], [-47.5, 40]], 0, MOAT);
    const foot = out.map(([x, z]) => [x * 1.06, DZ + (z - DZ) * 1.01]);
    const close = pts => [...pts, pts[0]];
    crag(p, { rows: [{ y: 0, pts: close(foot) }, { y: G, pts: close(out) }], color: (y, k) => mix(jitter(k) < 0.45 ? GRASS : ROCK, "#6d6450", jitter(k * 5) * 0.6) });
    for (let k = 0; k < (fine ? 26 : 10); k++) {
      const side = k % 2 ? 1 : -1, z = -52 + (k * 37 % 100) + jitter(k) * 4;
      tree(p, [side * (44 + jitter(k * 3) * 1.5), 0, z + DZ], 4 + jitter(k * 7) * 4, 1.8, "#4f6233", fine ? 6 : 3);
    }
  });

  // il piano del castello, i cortili e le mura a filo del contorno
  plate(p, out, G + 0.02, "#9b8c72");
  for (const yard of fine ? YARDS : []) plate(p, yard.map(at), G + 0.1, "#877960");
  out.forEach((a, k) => {
    const b = out[(k + 1) % out.length];
    p.quad([a[0], G, a[1]], [b[0], G, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], [LOW, LOW, STONE, STONE]);
    const c = [a[0] * 0.93, DZ + (a[1] - DZ) * 0.95], d = [b[0] * 0.93, DZ + (b[1] - DZ) * 0.95];
    p.quad([a[0], H, a[1]], [b[0], H, b[1]], [d[0], H, d[1]], [c[0], H, c[1]], TOP);
    if (fine) p.quad([c[0], H, c[1]], [d[0], H, d[1]], [d[0], G, d[1]], [c[0], G, c[1]], shade(STONE, 0.75));
    if (fine && Math.hypot(b[0] - a[0], b[1] - a[1]) > 6) {
      const f = line(b, a), n = Math.floor(f.span / 3.4);
      for (let i = 0; i < n; i++) {
        const u = (i + 0.2) * f.span / n, w = u + f.span / n * 0.55;
        p.quad(f(u, H), f(w, H), f(w, H + 1.2), f(u, H + 1.2), STONE);
      }
    }
  });

  // il palazzo al centro e le ali, coi tetti a coppi
  const house = (x0, x1, z0, z1, high, axis) => {
    box(p, [x0, x1], [G, G + high], [z0 + DZ, z1 + DZ], PALACE, { low: shade(PALACE, 0.75), top: null });
    roof(p, [x0 - 0.4, x1 + 0.4], [z0 + DZ - 0.4, z1 + DZ + 0.4], [G + high, G + high + 2.6], { axis, hip: 2.5, color: TILE, wall: PALACE });
    if (!fine) return;
    const sides = faces([x0, x1], [z0 + DZ, z1 + DZ]);
    for (const f of sides) {
      const n = Math.max(2, Math.round(f.span / 5));
      for (let i = 0; i < n; i++) for (const y of [G + high - 4, G + high - 9]) {
        const u = (i + 0.5) * f.span / n;
        pane(p, f, u, 0.65, y, y + 2, DARK);
      }
    }
  };
  house(-9, 31, 5, 22, 15, "x");
  house(19, 30, -30, 5, 14, "z");
  house(-23, -10, 8, 33, 13, "z");
  house(2, 17, -34, -18, 12, "x");

  // le dieci torri, a quattro e a cinque lati
  for (const [x, z, n, r, high] of TOWERS) {
    const radius = n === 4 ? r * Math.SQRT2 : r * 1.25, turn = n === 4 ? 0.12 : jitter(x) * 0.4, y = G + high;
    drum(p, { x, z: z + DZ, n, r0: radius * 1.1, r1: radius, y0: G - 2, y1: G + 4, turn, color: STONE, low: LOW, top: null });
    drum(p, { x, z: z + DZ, n, r0: radius, y0: G + 4, y1: y, turn, color: shade(STONE, 1.05), low: shade(STONE, 0.95), top: TOP });
    if (!fine) continue;
    drum(p, { x, z: z + DZ, n, r0: radius + 0.4, y0: y - 1.4, y1: y - 0.7, turn, color: TOP, top: TOP });
    for (let k = 0; k < n; k++) {
      const a = turn + k * 2 * Math.PI / n, d = radius * Math.cos(Math.PI / n) + 0.1, u = [Math.cos(a) * 0.5, -Math.sin(a) * 0.5];
      const cx = x + Math.sin(a) * d, cz = z + DZ + Math.cos(a) * d;
      for (const level of [y - 5, y - 10]) p.quad([cx - u[0], level, cz - u[1]], [cx + u[0], level, cz + u[1]], [cx + u[0], level + 1.8, cz + u[1]], [cx - u[0], level + 1.8, cz - u[1]], DARK);
    }
  }

  // il ponte di pietra sul fossato, fino alla porta
  const Z0 = 45 + DZ, Z1 = m.profondita_m / 2;
  p.within(([x, y, z]) => [z, y, x], () => arches(p, { from: Z0, to: Z1, z: [9.5, 15.5], openings: [[Z0 + 11, Z0 + 18], [Z0 + 21, Z0 + 28]],
    spring: 1.4, rise: 2.6, top: G, seg: fine ? 8 : 3, color: STONE }));
  box(p, [9.3, 15.7], [G - 0.2, G + 0.1], [Z0, Z1], TOP);
  for (const x of [9.3, 15.2]) box(p, [x, x + 0.5], [G, G + 1.2], [Z0 + 10, Z1], STONE);
  const gate = line([6, 46.4 + DZ], [19, 47 + DZ]);
  pane(p, gate, 6.5, 2.2, G, G + 5, DARK, 0.3);
}, { turned: true });
