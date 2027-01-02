// duomo-di-napoli: la facciata neogotica di marmo chiaro con tre portali a cuspide e i due basamenti dei campanili, la lunga
// navata, e a destra la cappella di San Gennaro con la sua cupola. Le regole di WORKS (works.js).
import { TILE, box, cross, dome, drum, faces, hall, light, line, moved, pane, plate, pointed, rose, shade, work } from "../parts.js";

export default work("duomo-di-napoli", {
  larghezza_m: 108, lunghezza_m: 102, altezza_m: 48, facciata_m: 46, portali: 3,
}, (p, fine, m) => {
  const MARBLE = "#dedad0", BAND = "#b3aea3", WALL = "#cdbc98", ROOF = "#aa735b", DARK = "#3a302a", LEAD = "#8e979c", GLASS = "#55606a";
  const F = m.facciata_m / 2, H = m.altezza_m, Z = 27, seg = fine ? 5 : 2;
  const tile = { tile: ROOF, over: 0 };
  p.within(moved(6, 0, 18.42), () => {
    // --- navata, navate laterali, transetto e abside --------------------------------------------------------------------
    hall(p, [-8, 8], [-36, Z - 1], [0, 33, 39], { ...tile, axis: "z", color: WALL });
    for (const s of [-1, 1]) hall(p, s < 0 ? [-17, -8] : [8, 17], [-36, Z - 1], [0, 20, 23], { ...tile, axis: "z", color: WALL, hip: 2 });
    hall(p, [-24, 27], [-52, -36], [0, 34, 40], { ...tile, axis: "x", color: WALL });
    hall(p, [-8, 8], [-62, -52], [0, 30, 35], { ...tile, axis: "z", color: WALL });
    drum(p, { x: 0, z: -62, n: 8, r0: 7, y0: 0, y1: 28, color: WALL, top: null });
    drum(p, { x: 0, z: -62, n: 8, r0: 7.4, r1: 0, y0: 28, y1: 33, color: ROOF });
    // --- Santa Restituta a sinistra, la cappella di San Gennaro a destra con tamburo, cupola e lanterna -------------------
    hall(p, [-48, -17], [-40, 8], [0, 16, 20], { ...tile, axis: "x", color: shade(WALL, 0.95) });
    hall(p, [-60, -48], [-34, -6], [0, 11, 13], { ...tile, axis: "z", color: shade(WALL, 0.9), hip: 4 });
    hall(p, [17, 48], [-46, -12], [0, 22, 25], { ...tile, axis: "x", color: WALL, hip: 8 });
    hall(p, [22, 40], [-68.999, -46], [0, 15, 18], { ...tile, axis: "z", color: shade(WALL, 0.93), hip: 4 });
    const cx = 33, cz = -29;
    drum(p, { x: cx, z: cz, n: 8, r0: 10.5, y0: 22, y1: 32, color: WALL, top: LEAD });
    dome(p, { x: cx, z: cz, y: 32, n: fine ? 12 : 8, profile: pointed(10, 2, 11, 0.1, fine ? 5 : 2), panel: LEAD, rib: fine ? MARBLE : null, width: 0.7, out: 0.2, flat: true });
    drum(p, { x: cx, z: cz, n: 6, r0: 2.2, y0: 43, y1: 45.5, color: MARBLE, top: null });
    drum(p, { x: cx, z: cz, n: 6, r0: 2.6, r1: 0, y0: 45.5, y1: 47, color: LEAD });
    if (fine) for (let k = 0; k < 8; k++) p.within(moved(cx, 0, cz, k * Math.PI / 4), () => {
      const d = 10.5 * Math.cos(Math.PI / 8);
      light(p, line([-3, d], [3, d]), 3, 1.2, 24.5, 28.5, { color: GLASS, w: 0.1 });
    });
    if (fine) for (const f of [line([17, Z - 1], [17, -12]), line([-17, 8], [-17, Z - 1]), line([48, -12], [48, -46])]) {
      for (let u = 3; u < f.span - 2; u += 6) light(p, f, u, 1.1, 9, 14, { keen: true, color: GLASS, seg: 4 });
    }

    // --- la facciata ------------------------------------------------------------------------------------------------------
    const front = line([-F, Z + 4], [F, Z + 4]);
    const gable = (u0, u1, y, top, color = MARBLE) => p.tri(front(u0, y), front(u1, y), front((u0 + u1) / 2, top), color);
    const pinnacle = (x, y, top, r = 1.3) => {
      drum(p, { x, z: Z + 3.6, n: 4, r0: r, y0: y, y1: y + (top - y) * 0.45, color: MARBLE, top: null });
      drum(p, { x, z: Z + 3.6, n: 4, r0: r * 1.25, r1: 0, y0: y + (top - y) * 0.45, y1: top, color: BAND, low: MARBLE });
    };
    // corpo centrale alto, laterali più bassi, basamenti dei campanili
    box(p, [-9, 9], [0, 36], [Z - 1, Z + 4], MARBLE, { low: shade(MARBLE, 0.82) });
    for (const s of [-1, 1]) {
      box(p, s < 0 ? [-15, -9] : [9, 15], [0, 22], [Z - 1, Z + 4], MARBLE, { low: shade(MARBLE, 0.82) });
      box(p, s < 0 ? [-F, -15] : [15, F], [0, 26], [Z - 4, Z + 5], shade(MARBLE, 0.97), { low: shade(MARBLE, 0.8) });
    }
    gable(F - 9, F + 9, 36, 45);
    gable(F - 15, F - 9, 22, 30); gable(F + 9, F + 15, 22, 30);
    for (const x of [-9, 9]) pinnacle(x, 30, 45.5, 1.5);
    for (const x of [-15, 15]) pinnacle(x, 20, 31, 1.1);
    for (const x of [-F + 0.8, F - 0.8]) pinnacle(x, 26, 30, 0.9);
    cross(p, [0, Z + 4], 44.5, H, BAND, 1.1, 0.25);
    // fasce grigie
    for (const y of [12, 21]) pane(p, front, F, F, y, y + 0.7, BAND, 0.12);
    pane(p, front, F, 9, 30, 30.7, BAND, 0.14);
    // i tre portali gotici con la cuspide, e le finestre
    const doors = [[0, 3, 8.5], [-12, 1.8, 6], [12, 1.8, 6]].slice(0, m.portali);
    for (const [x, half, spring] of doors) {
      light(p, front, F + x, half, 0, spring, { keen: true, rise: half * 1.4, seg, color: DARK, frame: shade(MARBLE, 0.86), edge: 1.1, w: 0.2 });
      const top = spring + half * 1.4 + 1;
      for (const s of [-1, 1]) p.quad(front(F + x + s * (half + 1.8), top - 1.2, 0.5), front(F + x + s * (half + 1), top - 1.2, 0.5), front(F + x, top + half * 1.6, 0.5), front(F + x, top + half * 2, 0.5), BAND);
    }
    light(p, front, F, 2.3, 21.5, 28, { keen: true, rise: 3.2, seg, color: GLASS, frame: BAND, edge: 0.6, w: 0.22 });
    for (const x of [-12, 12, -19, 19]) light(p, front, F + x, 1, 13.5, 17.5, { keen: true, rise: 1.5, seg: 3, color: GLASS, w: x * x > 200 ? 1.15 : 0.22 });
    rose(p, front, F, 39, 2.4, { n: fine ? 8 : 0, stone: BAND, seg: fine ? 12 : 6, w: 0.25 });
  });
}, { turned: true });
