// chiesa-di-san-biagio-montepulciano: il tempio di travertino a croce greca coi quattro timpani, la cupola chiara sul
// tamburo e il campanile staccato nell'angolo, con la cuspide. Fronte verso +z, il campanile a sinistra.
import { TAU, band, box, columns, dome, drum, faces, light, line, pane, pediment, pointed, rail, ringAt, roof, shade, wall, work } from "../parts.js";

const STONE = "#d8bd8c", PALE = "#ead8b0", LEAD = "#c4c2c0", TILE = "#a3684d", WINDOW = "#4a3d30", DOOR = "#3c2a1c";

export default work("chiesa-di-san-biagio-montepulciano", {
  larghezza_m: 37.1, lunghezza_m: 46, altezza_m: 49.5, cupola_diametro_m: 13, bracci: 4, campanili: 1,
}, (p, fine, m) => {
  const X = 0.6, Z = 4.6, T = m.larghezza_m / 2 - 0.4, F = m.lunghezza_m / 2 - 0.35, EAVE = 19.3, MID = 11.5, APEX = 23.4;
  const cornice = (f, y0, y1, out, u0 = 0, u1 = f.span) => band(p, f, { u0, u1, y0, y1, out, color: PALE });
  const walls = f => {
    wall(p, f, { y0: 0, y1: EAVE, color: STONE });
    cornice(f, MID - 1, MID, 0.35);
    cornice(f, EAVE - 0.9, EAVE, 0.35);
    if (!fine) return;
    cornice(f, 1, 1.7, 0.2);
    for (const u of [0.35, f.span - 0.35]) for (const [a, b] of [[1.7, MID - 1], [MID, EAVE - 0.9]]) pane(p, f, u, 0.45, a, b, PALE, 0.2);
  };
  // i quattro bracci: [fronte di testata, punti del braccio]
  const arms = [
    { x: [X - 9, X + 9], z: [Z, F], end: "s", axis: "z" }, { x: [X - 9, X + 9], z: [-F + 9.1, Z], end: "n", axis: "z" },
    { x: [-T, X], z: [Z - 9, Z + 9], end: "w", axis: "x" }, { x: [X, T], z: [Z - 9, Z + 9], end: "e", axis: "x" },
  ].slice(0, m.bracci);
  for (const a of arms) {
    const f = faces(a.x, a.z), along = a.axis === "z" ? [f.e, f.w] : [f.s, f.n], end = f[a.end];
    for (const g of [...along, end]) walls(g);
    const e = 0.35, [x0, x1] = a.x, [z0, z1] = a.z;
    roof(p, a.axis === "z" ? [x0 - e, x1 + e] : [x0, x1], a.axis === "z" ? [z0, z1] : [z0 - e, z1 + e], [EAVE, APEX], { axis: a.axis, color: TILE, wall: STONE });
    if (fine) pediment(p, end, -0.35, end.span + 0.35, EAVE, APEX - EAVE + 0.2, { color: PALE, field: STONE, edge: 0.7, out: 0.3 });
    const u = end.span / 2;
    light(p, end, u, 0.9, EAVE + 1.4, EAVE + 1.4, { rise: 0.9, color: WINDOW, frame: fine ? PALE : null, edge: 0.35, seg: fine ? 6 : 1 });
    light(p, end, u, 1, 13.4, 16.2, { rise: 0.01, color: WINDOW, frame: fine ? PALE : null, edge: 0.6, seg: 1 });
    light(p, end, u, 1.6, 0.2, 6, { rise: 0.01, color: DOOR, frame: fine ? PALE : null, edge: 0.8, seg: 1 });
    if (fine) {
      pediment(p, end, u - 2.6, u + 2.6, 7.1, 1.6, { color: PALE, edge: 0.4, out: 0.5 });
      for (const v of [3.4, end.span - 3.4]) for (const [y0, y1] of [[2.2, MID - 1.4], [MID + 0.6, EAVE - 1.5]]) pane(p, end, v, 1.9, y0, y1, shade(STONE, 0.9), 0.06);
    }
  }
  // la sacrestia semicircolare dietro, col terrazzo e la balaustra
  const n = fine ? 10 : 4, zb = -F + 9.1, at = k => { const a = -Math.PI / 2 + Math.PI * k / n; return [X + 9 * Math.sin(a), zb - 9 * Math.cos(a)]; };
  for (let k = 0; k < n; k++) {
    const a = at(k), b = at(k + 1), f = line(b, a);
    wall(p, f, { y0: 0, y1: MID, color: STONE });
    cornice(f, MID - 1, MID, 0.35);
    p.tri([a[0], MID, a[1]], [b[0], MID, b[1]], [X, MID, zb], shade(STONE, 0.9));
    if (!fine) continue;
    rail(p, f, { y: MID, h: 1.5, n: 3, color: PALE });
    pane(p, f, 0.3, 0.3, 1.7, MID - 1, PALE, 0.2);
    if (k % 3 === 1) light(p, f, f.span / 2, 0.6, 4, 5.4, { color: WINDOW, frame: PALE, edge: 0.3, seg: 3 });
  }
  // il corpo quadrato sopra la crociera, il tamburo, la cupola e la lanterna
  for (const f of faces([X - 8, X + 8], [Z - 8, Z + 8])) {
    wall(p, f, { y0: EAVE, y1: 27.4, color: STONE });
    cornice(f, 26.6, 27.4, 0.5);
    if (fine) for (const u of [3, 13]) light(p, f, u, 0.8, 23.2, 24.8, { color: WINDOW, frame: PALE, edge: 0.3, seg: 3 });
  }
  box(p, [X - 8, X + 8], [27.35, 27.45], [Z - 8, Z + 8], TILE);
  const R = m.cupola_diametro_m / 2 + 1, sides = fine ? 16 : 8;
  drum(p, { x: X, z: Z, n: sides, r0: R, y0: 27.4, y1: 35, color: STONE, top: PALE });
  drum(p, { x: X, z: Z, n: sides, r0: R + 0.5, y0: 34.2, y1: 35, color: PALE, top: PALE });
  const ring = ringAt(X, Z, R * Math.cos(Math.PI / sides) + 0.05);
  for (let k = 0; k < 8; k++) {
    if (fine) { columns(p, ring, { u0: (k + 0.5) / 8, u1: (k + 1.5) / 8, n: 1, y0: 28, y1: 34.2, r: 0.4, sides: 4, color: PALE }); }
    light(p, ring, k / 8, 0.028, 29.4, 31.6, { rise: 1, color: WINDOW, frame: fine ? PALE : null, edge: 0.008, lift: 0.4, seg: fine ? 4 : 1 });
  }
  dome(p, { x: X, z: Z, y: 35, n: sides, profile: pointed(R - 0.2, 1.7, 8.6, 0.06, fine ? 6 : 3), panel: LEAD, rib: fine ? "#dddbd8" : null, width: 0.35, out: 0.2, flat: true });
  drum(p, { x: X, z: Z, n: 8, r0: 1.9, y0: 43.4, y1: 46.4, color: PALE });
  if (fine) for (let k = 0; k < 8; k++) pane(p, ringAt(X, Z, 1.79), k / 8, 0.03, 44, 45.8, WINDOW);
  drum(p, { x: X, z: Z, n: 8, r0: 2.1, r1: 0.25, y0: 46.4, y1: 48.4, color: LEAD });
  box(p, [X - 0.25, X + 0.25], [48.2, m.altezza_m], [Z - 0.25, Z + 0.25], "#b59449");

  // --- il campanile nell'angolo, e il basamento dell'altro, mai alzato ---
  const CX = -14.4, CZ = 17.7, C = 3.9;
  for (let t = 0; t < m.campanili; t++) {
    for (const [y0, y1, h] of [[0, MID, C], [MID, 20.5, C - 0.25]]) {
      for (const f of faces([CX - h, CX + h], [CZ - h, CZ + h])) {
        wall(p, f, { y0, y1, color: STONE });
        cornice(f, y1 - 0.9, y1, 0.45);
        for (const u of fine ? [0.45, 2, f.span - 2, f.span - 0.45] : [0.45, f.span - 0.45]) pane(p, f, u, 0.35, y0 + 0.6, y1 - 0.9, PALE, 0.2);
        light(p, f, f.span / 2, 0.75, y0 + 3, y0 + 5.2, { color: WINDOW, frame: fine ? PALE : null, edge: 0.4, seg: fine ? 4 : 1 });
      }
      box(p, [CX - h, CX + h], [y1 - 0.02, y1], [CZ - h, CZ + h], PALE);
    }
    drum(p, { x: CX, z: CZ, n: 8, r0: 3.5, y0: 20.5, y1: 29.6, color: STONE, top: PALE });
    drum(p, { x: CX, z: CZ, n: 8, r0: 3.9, y0: 28.8, y1: 29.6, color: PALE });
    const bell = ringAt(CX, CZ, 3.5 * Math.cos(Math.PI / 8) + 0.03);
    for (let k = 0; k < 8; k += 2) light(p, bell, k / 8, 0.045, 22, 26, { rise: 1, color: WINDOW, seg: fine ? 4 : 1 });
    drum(p, { x: CX, z: CZ, n: 8, r0: 3, y0: 29.6, y1: 35, color: STONE });
    drum(p, { x: CX, z: CZ, n: 8, r0: 3.3, y0: 34.2, y1: 35, color: PALE });
    if (fine) for (let k = 0; k < 8; k++) light(p, ringAt(CX, CZ, 2.8), k / 8, 0.028, 31.8, 31.8, { rise: 0.5, color: WINDOW, seg: 6 });
    drum(p, { x: CX, z: CZ, n: 8, r0: 2.8, r1: 0.1, y0: 35, y1: 44.6, color: shade(PALE, 0.92), top: null });
    drum(p, { x: CX, z: CZ, n: 4, r0: 0.3, y0: 44.4, y1: 45.4, color: "#b59449" });
  }
  for (const f of faces([10.4, 18.2], [CZ - C, CZ + C])) { wall(p, f, { y0: 0, y1: 9.6, color: STONE }); cornice(f, 8.8, 9.6, 0.4); }
  box(p, [10.4, 18.2], [9.55, 9.6], [CZ - C, CZ + C], PALE);
}, { turned: true });
