// basilica-dei-santi-giovanni-e-paolo-venezia: il grande mattone gotico con la facciata a salienti e le tre guglie, la cupola
// di piombo col lanternino e dietro le cinque absidi con le finestre altissime. Le regole di WORKS (works.js).
import { box, columns, cross, disc, dome, drum, faces, hall, light, line, pane, prism, rose, shade, work } from "../parts.js";
import { mass } from "../parts-chiese.js";

export default work("basilica-dei-santi-giovanni-e-paolo-venezia", {
  lunghezza_m: 101.6, larghezza_m: 65.5, altezza_m: 55.4, altezza_navata_m: 36, absidi: 5,
}, (p, fine, m) => {
  const BRICK = "#a97258", SIDE = "#a26e55", STONE = "#e9e0d0", ROOF = "#a8694f", LEAD = "#939a9a", GLASS = "#3b4148", DARK = "#3a2a22";
  const H = m.altezza_navata_m, kz = m.lunghezza_m / 103.2, seg = fine ? 4 : 2;
  const roofAt = { color: SIDE, tile: ROOF, over: 0.4 };

  p.within(([a, b, c]) => [a, b, c * kz], () => {
    // --- navata centrale, navatelle a una falda, transetto ------------------------------------------------------------
    const Z0 = -41.8, Z1 = 49.6;
    hall(p, [-4.8, 10.2], [Z0, Z1], [0, H - 3, H - 0.4], { ...roofAt, axis: "z" });
    for (const [x, from] of [[-12.1, -4.8], [17.3, 10.2]]) {
      const s = Math.sign(x - from), f = s > 0 ? line([x, Z1], [x, -28.4]) : line([x, -28.4], [x, Z1]);
      box(p, [Math.min(x, from), Math.max(x, from)], [0, 20], [-28.4, Z1], SIDE, { low: shade(SIDE, 0.75), top: null });
      p.quad([x + s * 0.4, 19.8, -28.4], [x + s * 0.4, 19.8, Z1], [from, 27, Z1], [from, 27, -28.4], ROOF);
      for (let k = 0; fine && k < 7; k++) light(p, f, (k + 0.5) * f.span / 7, 1.2, 9, 15.5, { rise: 2, keen: true, seg, color: GLASS, frame: fine ? STONE : null });
      const g = s > 0 ? line([from, Z1], [from, -12.7]) : line([from, -12.7], [from, Z1]);
      if (fine) for (let k = 0; k < 7; k++) light(p, g, (k + 0.5) * g.span / 7, 0.9, 27.8, 31, { rise: 1.3, keen: true, seg, color: DARK, frame: STONE, edge: 0.3 });
    }
    hall(p, [-19.8, 26], [-28.4, -12.7], [0, H - 3, H - 0.4], { ...roofAt, axis: "x" });
    for (const [g, big] of [[line([26, -12.7], [26, -28.4]), true], [line([-19.8, -28.4], [-19.8, -12.7]), false]]) {
      light(p, g, g.span / 2, big ? 4.6 : 3, 12, 26, { rise: 5, keen: true, seg, color: GLASS, frame: fine ? STONE : null, edge: 0.6 });
      if (fine) for (const d of [-2.3, 0, 2.3]) pane(p, g, g.span / 2 + (big ? d : d * 0.6), 0.2, 12, 29, STONE, 0.3);
      if (fine) pane(p, g, g.span / 2, big ? 4.6 : 3, 19.6, 20.3, STONE, 0.3);
    }

    // --- le cinque absidi ---------------------------------------------------------------------------------------------
    box(p, [-19.8, -4.8], [0, 21], [-36.6, -28.4], SIDE, { low: shade(SIDE, 0.75), top: shade(ROOF, 0.9) });
    box(p, [10.2, 25.9], [0, 21], [-36.6, -28.4], SIDE, { low: shade(SIDE, 0.75), top: shade(ROOF, 0.9) });
    const apse = (x, z, r, tall, eave, tip) => {
      const n = 5, pts = Array.from({ length: n + 1 }, (_, i) => { const a = i * Math.PI / n; return [x + r * Math.cos(a), z - r * tall * Math.sin(a)]; });
      for (let i = 0; i < n; i++) {
        const f = line(pts[i], pts[i + 1]), u = f.span / 2;
        p.quad(f(0, 0), f(f.span, 0), f(f.span, eave), f(0, eave), [shade(BRICK, 0.74), shade(BRICK, 0.74), BRICK, BRICK]);
        p.tri(f(0, eave, 0.3), f(f.span, eave, 0.3), [x, tip, z], LEAD);
        const half = Math.min(1.25, f.span * 0.3);
        if (!fine) { pane(p, f, u, half, eave * 0.13, eave * 0.84, GLASS); continue; }
        // due ordini di finestroni gotici con la cornice chiara
        light(p, f, u, half, eave * 0.13, eave * 0.43, { rise: half * 1.5, keen: true, seg, color: GLASS, frame: STONE, edge: 0.4 });
        light(p, f, u, half, eave * 0.55, eave * 0.84, { rise: half * 1.5, keen: true, seg, color: GLASS, frame: fine ? STONE : null, edge: 0.4 });
        if (fine) { pane(p, f, u, f.span / 2, eave * 0.5, eave * 0.53, STONE, 0.15); pane(p, f, u, f.span / 2, eave - 1, eave, STONE, 0.15); }
      }
    };
    apse(2.7, -41.8, 7.6, 1.29, H - 2.5, H);
    for (const [x, r] of [[-15.6, 4.2], [-8.4, 3.5], [13.9, 3.5], [21.6, 4.3]]) apse(x, -36.6, r, 1.2, 23, 27);

    // --- le cappelle di destra, le ali di sinistra -----------------------------------------------------------------------
    for (const [x, z] of [[26, 17.6], [27, -7.8]]) {
      drum(p, { x, z, n: 8, r0: 6, y0: 0, y1: 15, color: SIDE, top: null });
      drum(p, { x, z, n: 8, r0: 6.4, r1: 0, y0: 15, y1: 18.5, color: LEAD });
    }
    hall(p, [17.3, 26], [11.6, 23.7], [0, 15, 17], { ...roofAt, over: 0 });
    hall(p, [17.3, 27], [-12.7, -1.7], [0, 15, 17], { ...roofAt, over: 0 });
    box(p, [17.3, 26.6], [0, 9], [-1.7, 11.6], SIDE, { low: shade(SIDE, 0.75), top: ROOF });
    hall(p, [17.3, 26.2], [23.7, 37.6], [0, 4.5, 6.5], { ...roofAt, axis: "z", over: 0 });
    hall(p, [-32.7, -21.2], [-46.5 , -18.4], [0, 12, 14], { ...roofAt, axis: "z", over: 0.1 });
    box(p, [-21.2, -19.8], [0, 12], [-28.4, -18.4], SIDE, { top: ROOF });
    hall(p, [25.4, 32.8], [-47, -29.6], [0, 10, 12], { ...roofAt, axis: "z", over: 0 });

    // --- la facciata: salienti, portale di marmo, rosone e due occhi ------------------------------------------------------
    const C = 2.7, F = 51.6, right = [[14.7, 0], [14.7, 22], [7.5, 27], [7.5, 30.5], [0, H + 0.5]];
    mass(p, [...right.map(([x, y]) => [C + x, y]), ...right.slice(0, -1).reverse().map(([x, y]) => [C - x, y])], [Z1, F - 0.8], BRICK, { fade: 12 });
    const f = line([C - 14.7, F - 0.8], [C + 14.7, F - 0.8]), W = 14.7;
    // cornici di pietra sotto i salienti
    for (const s of [-1, 1]) for (const [a, b] of [[[14.7, 22], [7.5, 27]], [[7.5, 30.5], [0, H + 0.5]]]) {
      p.quad(f(W + s * a[0], a[1] - 1, 0.15), f(W + s * b[0], b[1] - 1, 0.15), f(W + s * b[0], b[1], 0.15), f(W + s * a[0], a[1], 0.15), STONE);
    }
    // il portale di marmo con le colonne
    pane(p, f, W, 4.4, 0, 11.5, STONE, 0.12);
    light(p, f, W, 2.5, 0, 7.6, { rise: 3.2, keen: true, seg, color: DARK, w: 0.22 });
    if (fine) for (const d of [-3.7, -2.9, 2.9, 3.7]) columns(p, f, { u0: W + d, u1: W + d + 1, n: 1, y0: 0, y1: 8, r: 0.35, w: 0.5, color: "#c9b9a2" });
    rose(p, f, W, 23.5, 4.8, { n: fine ? 10 : 4, stone: STONE, dark: GLASS, seg: fine ? 16 : 8 });
    for (const s of [-1, 1]) {
      disc(p, f, W + s * 11, 17, 1.9, STONE, 0.12, fine ? 12 : 6);
      disc(p, f, W + s * 11, 17, 1.3, GLASS, 0.2, fine ? 10 : 6);
      if (fine) for (const u of [7.5, 14.4]) pane(p, f, W + s * u, 0.45, 0, u === 7.5 ? 27 : 22, shade(BRICK, 1.15), 0.15);
      if (fine) for (const u of [9.6, 12.4]) light(p, f, W + s * u, 0.9, 1.5, 6, { color: shade(BRICK, 0.6), frame: STONE, edge: 0.25, seg });
    }
    // le tre guglie a tempietto
    for (const [x, y] of [[C, H - 0.8], [C - 7.5, 29.8], [C + 7.5, 29.8]]) {
      box(p, [x - 1.3, x + 1.3], [y, y + 4.6], [F - 2.8, F - 0.2], STONE);
      if (fine) pane(p, line([x - 1.3, F - 0.2], [x + 1.3, F - 0.2]), 1.3, 0.7, y + 0.8, y + 3.6, DARK);
      drum(p, { x, z: F - 1.5, n: 4, r0: 1.9, r1: 0, y0: y + 4.6, y1: y + 9.6, turn: Math.PI / 4, color: STONE });
    }
    // il campanile a vela sul transetto
    box(p, [20.5, 25.6], [H - 3, H + 6], [-17, -15], SIDE, { top: ROOF });
    if (fine) for (const u of [1.4, 3.7]) light(p, line([20.5, -15], [25.6, -15]), u, 0.8, H + 0.8, H + 3.6, { color: DARK, frame: STONE, edge: 0.25, seg });

    // --- la cupola sulla crociera -------------------------------------------------------------------------------------
    const x = 2.7, z = -20.5;
    drum(p, { x, z, n: fine ? 16 : 8, r0: 7.4, y0: H - 4, y1: 42, color: BRICK, top: null });
    drum(p, { x, z, n: fine ? 16 : 8, r0: 7.8, y0: 41.2, y1: 42, color: STONE, top: null });
    if (fine) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, g = line([x + 7.4 * Math.sin(a) - Math.cos(a), z + 7.4 * Math.cos(a) + Math.sin(a)], [x + 7.4 * Math.sin(a) + Math.cos(a), z + 7.4 * Math.cos(a) - Math.sin(a)]);
      light(p, g, 1, 0.7, 37.5, 39.6, { color: DARK, seg }); }
    dome(p, { x, z, y: 42, n: fine ? 16 : 8, profile: [[7.4, 0], [6.9, 2.8], [5.4, 5], [3.3, 6.4], [1.5, 7]], panel: LEAD });
    drum(p, { x, z, n: 8, r0: 1.6, y0: 49, y1: 51.4, color: STONE, top: null });
    dome(p, { x, z, y: 51.4, n: 8, profile: fine ? [[1.9, 0], [1.5, 1.2], [0.3, 2]] : [[1.9, 0], [0.3, 2]], panel: LEAD });
    cross(p, [x, z], 53.2, m.altezza_m, "#b3975a", fine ? 0.7 : 0, 0.22);
  });
}, { turned: true });
