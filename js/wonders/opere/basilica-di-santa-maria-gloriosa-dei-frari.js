// basilica-di-santa-maria-gloriosa-dei-frari: il mattone gotico, la facciata a coronamento curvo coi tre pinnacoli bianchi e il
// rosone, il campanile alto con la cima a otto lati e l'abside a finestroni. Le regole di WORKS (works.js).
import { box, cross, disc, dome, drum, faces, hall, light, line, pane, rose, shade, work } from "../parts.js";
import { mass } from "../parts-chiese.js";

export default work("basilica-di-santa-maria-gloriosa-dei-frari", {
  lunghezza_m: 102, larghezza_m: 57.2, altezza_m: 61, altezza_facciata_m: 34, pinnacoli: 3,
}, (p, fine, m) => {
  const BRICK = "#b0694c", FRONT = "#a87c5e", STONE = "#ebe3d3", ROOF = "#a5644c", LEAD = "#939a9a", GLASS = "#3b4148", DARK = "#3a2a22";
  const Z = m.lunghezza_m / 2, A = -2.8, F = Z - 1.4, seg = fine ? 4 : 2, roofAt = { color: BRICK, tile: ROOF, over: 0.4 };

  p.within(([a, b, c]) => [a - 1.7, b, c], () => {
    // --- navata, navatelle a una falda, transetto -----------------------------------------------------------------------
    hall(p, [A - 7.7, A + 7.7], [-40, F - 1.4], [0, 26, 30.5], { ...roofAt, axis: "z" });
    for (const s of [-1, 1]) {
      const x = A + s * 15.5, from = A + s * 7.7;
      box(p, [Math.min(x, from), Math.max(x, from)], [0, 18], [-16, F - 1.4], BRICK, { low: shade(BRICK, 0.74), top: null });
      p.quad([x + s * 0.4, 17.8, -16], [x + s * 0.4, 17.8, F - 1.4], [from, 24, F - 1.4], [from, 24, -16], ROOF);
      const f = s > 0 ? line([x, F - 1.4], [x, -16]) : line([x, -16], [x, F - 1.4]);
      for (let k = 0; fine && k < 6; k++) {
        const u = (k + 0.5) * f.span / 6;
        light(p, f, u, 1.2, 5, 12.5, { rise: 2, keen: true, seg, color: GLASS, frame: STONE, edge: 0.3 });
        pane(p, f, u - f.span / 12, 0.6, 0, 17.6, shade(BRICK, 1.08), 0.5);
      }
    }
    hall(p, [A - 24.1, A + 23.5], [-31.8, -15.9], [0, 25, 30], { ...roofAt, axis: "x" });
    for (const g of [line([A + 23.5, -15.9], [A + 23.5, -31.8]), line([A - 24.1, -31.8], [A - 24.1, -15.9])]) {
      light(p, g, g.span / 2, 3.2, 8, 20, { rise: 4, keen: true, seg, color: GLASS, frame: STONE, edge: 0.5 });
      if (fine) { pane(p, g, g.span / 2, 3.2, 14, 14.7, STONE, 0.3); pane(p, g, g.span / 2, 0.2, 8, 23, STONE, 0.3); }
    }

    // --- l'abside maggiore e le sei cappelle minori --------------------------------------------------------------------------
    const apse = (cx, z, r, deep, eave, tip, tall) => {
      const n = 5, pts = Array.from({ length: n + 1 }, (_, i) => { const a = i * Math.PI / n; return [cx + r * Math.cos(a), z - deep * Math.sin(a)]; });
      for (let i = 0; i < n; i++) {
        const f = line(pts[i], pts[i + 1]), u = f.span / 2, half = Math.min(1.1, f.span * 0.28);
        p.quad(f(0, 0), f(f.span, 0), f(f.span, eave), f(0, eave), [shade(BRICK, 0.74), shade(BRICK, 0.74), BRICK, BRICK]);
        p.tri(f(0, eave, 0.3), f(f.span, eave, 0.3), [cx, tip, z], ROOF);
        if (!fine) { pane(p, f, u, half, eave * 0.15, eave * 0.85, GLASS); continue; }
        if (tall) for (const [a, b] of [[0.13, 0.41], [0.55, 0.83]]) light(p, f, u, half, eave * a, eave * b, { rise: half * 1.5, keen: true, seg, color: GLASS, frame: STONE, edge: 0.35 });
        else light(p, f, u, half * 0.8, eave * 0.25, eave * 0.7, { rise: half, keen: true, seg, color: GLASS, frame: STONE, edge: 0.25 });
        pane(p, f, u, f.span / 2, eave - 0.9, eave, STONE, 0.15);
        if (tall) pane(p, f, u, f.span / 2, eave * 0.49, eave * 0.52, STONE, 0.15);
      }
    };
    apse(A, -41, 7.7, 9.8, 27, 31, true);
    for (const s of [-1, 1]) {
      box(p, [Math.min(A + s * 7.7, A + s * 23.5), Math.max(A + s * 7.7, A + s * 23.5)], [0, 15], [-36, -31.8], BRICK, { low: shade(BRICK, 0.74), top: ROOF });
      for (const d of [10.4, 15.6, 20.8]) apse(A + s * d, -36, 2.6, 4, 15, 18.5, false);
      // le guglie agli angoli dell'abside
      drum(p, { x: A + s * 7.7, z: -41.5, n: 4, r0: 1, y0: 24, y1: 32, color: BRICK, top: null });
      drum(p, { x: A + s * 7.7, z: -41.5, n: 4, r0: 1.3, r1: 0, y0: 32, y1: 35, color: STONE });
    }
    // sagrestia e cappella d'angolo
    hall(p, [20.7, 30.3], [-40, -15.9], [0, 18, 22], { ...roofAt, axis: "z", hip: 4, over: 0 });
    drum(p, { x: 25, z: -45.7, n: 8, r0: 3.2, y0: 0, y1: 8.5, color: BRICK, top: null });
    drum(p, { x: 25, z: -45.7, n: 8, r0: 3.5, r1: 0, y0: 8.5, y1: 11, color: ROOF });

    // --- il campanile ------------------------------------------------------------------------------------------------------------
    const x = A - 19.5, z = -11.5, r = 4.6, TOP = 49;
    box(p, [x - r, x + r], [0, TOP], [z - r, z + r], "#a8714f", { low: shade(BRICK, 0.72), top: null });
    for (const y of [20, 38, TOP - 0.8]) box(p, [x - r - 0.35, x + r + 0.35], [y, y + 1], [z - r - 0.35, z + r + 0.35], STONE);
    for (const f of faces([x - r, x + r], [z - r, z + r])) {
      for (const d of fine ? [-2.5, 0, 2.5] : [0]) light(p, f, f.span / 2 + d, fine ? 0.85 : 3, 41, 45.4, { color: DARK, frame: fine ? STONE : null, edge: 0.25, seg });
      if (fine) for (const d of [-2.1, 2.1]) light(p, f, f.span / 2 + d, 1.4, 22, 35, { color: shade(BRICK, 0.72), seg });
    }
    drum(p, { x, z, n: 8, r0: 3.9, y0: TOP, y1: 57, color: "#a8714f", top: null });
    drum(p, { x, z, n: 8, r0: 4.3, y0: 56.2, y1: 57.4, color: STONE });
    if (fine) for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), d = 3.65;
      light(p, line([x + d * s - c, z + d * c + s], [x + d * s + c, z + d * c - s]), 1, 0.7, 51, 53.8, { color: DARK, frame: STONE, edge: 0.25, seg });
    }
    drum(p, { x, z, n: 8, r0: 4, r1: 0, y0: 57.4, y1: 59.8, color: ROOF });
    cross(p, [x, z], 59.5, m.altezza_m, "#8a7c55", fine ? 0.5 : 0, 0.18);

    // --- la facciata: coronamento curvo, rosone, due occhi, portale e tre pinnacoli ------------------------------------------------
    const W = 16, H = m.altezza_facciata_m;
    const right = [[W, 0], [W, 19.5], [13, 20.6], [12, 23], [10.5, 24], [8.6, 24.6], [8.2, 27.5], [6, 28.3], [4.8, 30.8], [2.4, 31.4], [0, H]];
    mass(p, [...right.map(([x, y]) => [A + x, y]), ...right.slice(0, -1).reverse().map(([x, y]) => [A - x, y])], [F - 1.4, F], FRONT, { fade: 10 });
    const f = line([A - W, F], [A + W, F]);
    for (let k = 1; k + 1 < right.length; k++) for (const s of [-1, 1]) {
      const [a, b] = [right[k], right[k + 1]];
      p.quad(f(W + s * a[0], a[1] - 0.8, 0.15), f(W + s * b[0], b[1] - 0.8, 0.15), f(W + s * b[0], b[1] + 0.1, 0.15), f(W + s * a[0], a[1] + 0.1, 0.15), STONE);
    }
    pane(p, f, W, 3.8, 0, 9.5, STONE, 0.12);
    light(p, f, W, 2.2, 0, 7, { rise: 3, keen: true, seg, color: DARK, w: 0.22 });
    p.tri(f(W - 3.8, 9.5, 0.2), f(W + 3.8, 9.5, 0.2), f(W, 13.5, 0.2), STONE);
    rose(p, f, W, 22.5, 4, { n: fine ? 10 : 4, stone: STONE, dark: GLASS, seg: fine ? 16 : 8 });
    disc(p, f, W, 29, 1.1, STONE, 0.12, fine ? 10 : 6);
    disc(p, f, W, 29, 0.7, GLASS, 0.2, 6);
    for (const s of [-1, 1]) {
      disc(p, f, W + s * 11, 14.5, 2.1, STONE, 0.12, fine ? 12 : 6);
      disc(p, f, W + s * 11, 14.5, 1.4, GLASS, 0.2, fine ? 10 : 6);
      if (fine) for (const u of [7.8, 15.4]) pane(p, f, W + s * u, 0.55, 0, u < 10 ? 24 : 19.5, shade(FRONT, 1.12), 0.18);
    }
    for (const [dx, y] of [[0, H - 1], [-8.4, 27], [8.4, 27]].slice(0, m.pinnacoli)) {
      box(p, [A + dx - 1.1, A + dx + 1.1], [y, y + 4.4], [F - 2, F], STONE);
      if (fine) pane(p, line([A + dx - 1.1, F], [A + dx + 1.1, F]), 1.1, 0.6, y + 0.8, y + 3.4, DARK);
      drum(p, { x: A + dx, z: F - 1, n: 4, r0: 1.5, r1: 0, y0: y + 4.4, y1: y + 10, turn: Math.PI / 4, color: STONE });
    }
  });
}, { turned: true });
