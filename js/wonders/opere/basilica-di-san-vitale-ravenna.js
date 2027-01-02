// basilica-di-san-vitale-ravenna: l'ottagono di mattoni a due piani col tiburio ottagonale che sale dal centro, i contrafforti ad
// arco, l'abside a sud-est fra due cappelle, il nartece di sbieco e il campanile tondo. Le regole di WORKS (works.js). Sta com'è nel
// mondo: +x est, +z sud. I pezzi comuni sono in parts.js.
import { box, cross, drum, line, moved, pane, plate, prism, roof, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("basilica-di-san-vitale-ravenna", {
  larghezza_m: 53.4, profondita_m: 53.9, altezza_m: 44, lato_m: 15.2, tiburio_m: 29.5, lati: 8,
}, (p, fine, m) => {
  const BRICK = "#c49c7e", OLD = "#b48a6d", TOWER = "#c6a478", TILE = "#a56e55", MARBLE = "#ece6da", GLASS = "#4d4138", METAL = "#a9a6a2";
  const cx = -1.8, cz = -0.95, R = m.lato_m / (2 * Math.sin(Math.PI / m.lati)), A = R * Math.cos(Math.PI / m.lati), H = 17.5, Rt = 10.1, Ht = 26.5;
  const rad = d => d * Math.PI / 180;
  // dal centro dell'ottagono, col davanti (+z del tratto) rivolto all'azimut az
  const toward = (az, draw) => p.within(moved(cx, 0, cz, rad(180 - az)), draw);

  // nartece di sbieco: l'ala bassa fra l'ottagono e le due torri
  const corner = az => [cx + R * Math.sin(rad(az)), cz - R * Math.cos(rad(az))];
  const outer = [[-23.7, 0.85], [-13.4, -25.25]], inner = [corner(249.5), corner(294.5), corner(339.5)];
  prism(p, [outer[0], ...inner, outer[1]], 0, 7.5, { color: OLD, top: null });
  // la falda sale dal filo di fuori verso l'ottagono
  const low = ([x, z]) => [x, 7.5, z], high = ([x, z]) => [x, 10.5, z];
  p.tri(low(outer[0]), high(inner[0]), high(inner[1]), TILE);
  p.tri(low(outer[0]), high(inner[1]), low(outer[1]), shade(TILE, 0.95));
  p.tri(high(inner[1]), high(inner[2]), low(outer[1]), TILE);

  // ottagono: muri, cornici, lesene, finestre dei due piani e falde fino al tiburio
  toward(182, () => {
    for (const f of sides(m.lati, R)) {
      wall(p, f, { y0: 0, y1: H, color: BRICK });
      const s = f.span;
      pane(p, f, s / 2, s / 2, H - 0.7, H, shade(BRICK, 0.72), 0.25);
      if (fine) pane(p, f, s / 2, s / 2, 8.3, 8.8, shade(BRICK, 0.75), 0.2);
      for (const u of fine ? [0.5, s / 3, 2 * s / 3, s - 0.5] : [0.5, s - 0.5]) pane(p, f, u, 0.45, 0, H - 0.7, shade(BRICK, 0.85), 0.15);
      for (const k of [0, 1, 2]) {
        const u = (k + 0.5) * s / 3;
        if (!fine) { pane(p, f, u, 0.95, 3, 7, GLASS, 0.2); pane(p, f, u, 0.95, 10.5, 15, GLASS, 0.2); continue; }
        for (const [y0, y1] of [[2.8, 6], [10.4, 13.8]]) {
          arched(p, f, u, 1.5, y0, y1, { color: shade(BRICK, 0.74), w: 0.06 });
          arched(p, f, u, 1.1, y0, y1, { color: GLASS, w: 0.14 });
        }
      }
    }
    const at = (r, y, k) => { const a = (k - 0.5) * Math.PI / 4; return [r * Math.sin(a), y, r * Math.cos(a)]; };
    for (let k = 0; k < 8; k++) p.quad(at(R + 0.5, H, k), at(R + 0.5, H, k + 1), at(Rt, 20.4, k + 1), at(Rt, 20.4, k),
      [shade(TILE, 0.85), shade(TILE, 0.85), TILE, TILE]);
    // tiburio
    for (const f of sides(8, Rt)) {
      wall(p, f, { y0: 20, y1: Ht, color: BRICK });
      const u = f.span / 2;
      if (fine) arched(p, f, u, 2.3, 20.6, 23.3, { color: shade(BRICK, 0.75), w: 0.06 });
      arched(p, f, u, 1.3, 21, 23.6, { seg: fine ? 4 : 2, color: GLASS, w: 0.16 });
    }
    drum(p, { n: 8, r0: Rt + 0.7, y0: Ht - 0.4, y1: Ht, color: shade(BRICK, 0.65), top: null });
    drum(p, { n: 8, r0: Rt + 0.7, r1: 0, y0: Ht, y1: m.tiburio_m, color: TILE, low: shade(TILE, 0.85) });
  });
  cross(p, [cx, cz], m.tiburio_m - 0.4, m.tiburio_m + 1.8, "#5f594f", fine ? 0.7 : 0);

  // contrafforti ad arco agli spigoli di nord-est
  for (const az of [24.5, 69.5]) toward(az, () => {
    const z0 = R - 0.4, z1 = R + 5.8;
    const top = [[z0, 13.5], [z1, 3.5]];
    for (const x of [-0.8, 0.8]) {
      p.quad([x, 0, z1 - 1.6], [x, 0, z1], [x, top[1][1], z1], [x, 5.6, z1 - 1.6], OLD);
      p.quad([x, 5.6, z0], [x, 5.6, z1 - 1.6], [x, top[1][1], z1], [x, top[0][1], z0], OLD);
    }
    p.quad([-0.8, top[0][1], z0], [0.8, top[0][1], z0], [0.8, top[1][1], z1], [-0.8, top[1][1], z1], shade(OLD, 1.18));
    p.quad([-0.8, 0, z1], [0.8, 0, z1], [0.8, top[1][1], z1], [-0.8, top[1][1], z1], shade(OLD, 0.9));
    p.quad([-0.8, 5.6, z0], [0.8, 5.6, z0], [0.8, 5.6, z1 - 1.6], [-0.8, 5.6, z1 - 1.6], shade(OLD, 0.55));
  });

  // presbiterio alto col timpano a sud-est, e l'abside poligonale
  toward(137, () => {
    box(p, [-6.4, 6.4], [0, 19.5], [A - 7, A + 3], BRICK, { top: null });
    roof(p, [-6.9, 6.9], [A - 8, A + 3], [19.5, 22.8], { axis: "z", color: TILE, wall: BRICK });
    const front = line([-6.4, A + 3], [6.4, A + 3]);
    for (const x of fine ? [-2.2, 0, 2.2] : [0]) arched(p, front, 6.4 + x, fine ? 0.85 : 2.6, 14.6, 17, { seg: fine ? 3 : 2, color: GLASS, w: 0.15 });
    const apse = [[-5, A + 3], [-5, A + 4.4], [-2.6, A + 6.7], [2.6, A + 6.7], [5, A + 4.4], [5, A + 3]];
    prism(p, apse, 0, 13, { color: BRICK, top: null });
    for (let k = 0; k + 1 < apse.length; k++) {
      p.tri([apse[k][0], 13, apse[k][1]], [apse[k + 1][0], 13, apse[k + 1][1]], [0, 15, A + 3], TILE);
      if (fine && k > 0 && k < 4) {
        const f = line(apse[k], apse[k + 1]);
        arched(p, f, f.span / 2, 0.9, 5, 9, { color: GLASS, w: 0.12 });
      }
    }
  });

  // le due cappelle ai lati dell'abside: corpo tondo e stanza rettangolare col tetto a capanna
  for (const az of [108, 159]) toward(az, () => {
    drum(p, { z: A + 2, n: fine ? 12 : 8, r0: 4.4, y0: 0, y1: 11, color: BRICK, top: null });
    drum(p, { z: A + 2, n: fine ? 12 : 8, r0: 4.9, r1: 0, y0: 11, y1: 13.4, color: TILE });
    box(p, [-3.1, 3.1], [0, 6.8], [A + 2, 28.3], BRICK, { top: null });
    roof(p, [-3.5, 3.5], [A + 2, 28.3], [6.8, 8.9], { axis: "z", color: TILE, wall: BRICK });
    const f = line([-3.1, 28.3], [3.1, 28.3]);
    arched(p, f, 3.1, 1.2, 2, 4.6, { seg: fine ? 4 : 2, color: GLASS, w: 0.15 });
  });

  // portale di marmo sul lato sud
  toward(182, () => {
    const f = line([-R * 0.38, A], [R * 0.38, A]), u = R * 0.38;
    arched(p, f, u, 2.9, 0, 5.6, { seg: fine ? 6 : 3, color: MARBLE, w: 0.35 });
    arched(p, f, u, 1.7, 0, 4.6, { rise: 0.2, seg: 2, color: "#6f7a70", w: 0.45 });
  });

  // torre scalare a nord, col tetto a cono
  const n = fine ? 14 : 8;
  drum(p, { x: -8.7, z: -23.25, n, r0: 3.85, y0: 0, y1: 19, color: OLD, top: null });
  drum(p, { x: -8.7, z: -23.25, n, r0: 4.15, r1: 0, y0: 19, y1: 21.8, color: TILE });

  // campanile tondo a sud-ovest: canna, cella con gli archi, tamburo di piombo e cupolino a squame
  const tx = -23.1, tz = 10.55, r = 3.5;
  const ledge = (y0, y1, out) => drum(p, { x: tx, z: tz, n, r0: r + out, y0, y1, color: shade(TOWER, 1.08), low: shade(TOWER, 0.65) });
  drum(p, { x: tx, z: tz, n, r0: r, y0: 0, y1: 36.6, color: TOWER, low: shade(TOWER, 0.75), top: null });
  ledge(29.6, 30.5, 0.25);
  ledge(36, 37, 0.35);
  p.within(moved(tx, 0, tz), () => {
    for (const f of sides(n, r).filter((_, k) => !(k % 2))) arched(p, f, f.span / 2, fine ? 0.5 : 0.8, 31, 34, { seg: fine ? 4 : 2, color: GLASS, w: 0.15 });
  });
  drum(p, { x: tx, z: tz, n: 8, r0: r * 0.92, y0: 37, y1: 38.4, color: METAL, top: null });
  const dome = fine ? [[r * 0.97, 38.4], [r * 0.85, 39.9], [r * 0.55, 41], [0.7, 41.8]] : [[r * 0.97, 38.4], [r * 0.72, 40.4], [0.7, 41.8]];
  for (let k = 0; k + 1 < dome.length; k++) drum(p, { x: tx, z: tz, n: 8, r0: dome[k][0], r1: dome[k + 1][0], y0: dome[k][1], y1: dome[k + 1][1],
    color: k % 2 ? shade(METAL, 0.82) : METAL, low: shade(METAL, 0.75), top: null });
  drum(p, { x: tx, z: tz, n: fine ? 6 : 4, r0: 0.75, r1: 0, y0: 41.7, y1: 43.4, color: "#bfa98a" });
  cross(p, [tx, tz], 43, m.altezza_m, "#55504a", fine ? 0.55 : 0, 0.12);
}, { turned: false, giro: 320 });
