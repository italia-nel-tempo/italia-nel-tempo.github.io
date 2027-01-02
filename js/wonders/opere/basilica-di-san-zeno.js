// basilica-di-san-zeno: la facciata di tufo chiaro col grande rosone della Ruota della Fortuna e il protiro, il campanile a fasce
// di cotto e tufo staccato a destra e la torre abbaziale merlata a sinistra. Le regole di WORKS (works.js). I pezzi in parts.js.
import { band, box, columns, cross, disc, drum, faces, light, line, merlons, moved, pane, plate, rose, roof, slab, wall, work } from "../parts.js";

export default work("basilica-di-san-zeno", {
  lunghezza_m: 85, larghezza_m: 28.2, campanile_m: 62, torre_m: 26, facciata_m: 29, rosone_m: 7.4, ingombro_x_m: 49.4, ingombro_z_m: 100, altezza_m: 62,
}, (p, fine, m) => p.within(moved(0.8, 0, -7.65), () => {
  const TUFA = "#dcc59c", PALE = "#ead9b6", PINK = "#c4937a", BRICK = "#a9644a", ROOF = "#9c6a54", DARK = "#42342a", STONE = "#efe4c9";
  const X = m.larghezza_m / 2, F = m.lunghezza_m / 2, N = 6.8, H = m.facciata_m;
  const EAVE = 13, RISE = 19.5, NAVE = 23;

  // --- la facciata: un solo schermo col colmo al centro e le due ali basse
  slab(p, { outline: [[-X, 0], [X, 0], [X, EAVE], [N, RISE], [N, 24.4], [0, H], [-N, 24.4], [-N, RISE], [-X, EAVE]], z: [F - 0.9, F], color: TUFA });
  const front = line([-X, F], [X, F]), mid = X;
  // cornici inclinate del timpano e delle ali
  const slant = (x0, y0, x1, y1) => p.quad([x0, y0 - 0.5, F + 0.2], [x1, y1 - 0.5, F + 0.2], [x1, y1, F + 0.2], [x0, y0, F + 0.2], STONE);
  for (const s of [-1, 1]) {
    slant(s * N, 24.4, 0, H);
    slant(s * X, EAVE, s * N, RISE);
    pane(p, front, mid + s * N, 0.45, 0, 24.2, PALE, 0.2);
    pane(p, front, mid + s * (X - 0.5), 0.5, 0, EAVE, PINK, 0.2);
  }
  if (fine) {
    for (const u of [-3.4, -1.15, 1.15, 3.4]) pane(p, front, mid + u, 0.18, 24, 27.6 - Math.abs(u) * 0.55, PINK, 0.15);
    // la fascia degli archetti sulle ali
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) light(p, front, mid + s * (N + 0.9 + k * 0.95), 0.28, 8.4, 9.9, { color: BRICK, seg: 2, w: 0.15 });
    pane(p, front, mid, X, 7.6, 8.1, PINK, 0.12);
    rose(p, front, mid, 18.6, m.rosone_m / 2, { n: 12, stone: STONE, dark: "#34425a", w: 0.25, seg: 16 });
  } else {
    disc(p, front, mid, 18.6, m.rosone_m / 2, STONE, 0.2, 10);
    disc(p, front, mid, 18.6, m.rosone_m / 2 - 0.9, "#34425a", 0.35, 10);
  }
  // il portale e il protiro: due colonne, la lunetta e il tettuccio a due falde
  pane(p, front, mid, 2, 0, 5.4, "#4a2f22", 0.25);
  light(p, front, mid, 2.4, 5.8, 6.6, { color: PINK, seg: 5, w: 0.25 });
  for (const s of [-1, 1]) {
    box(p, [s * 3 - 0.35, s * 3 + 0.35], [0, 9.6], [F + 2.4, F + 3.1], PALE);
    pane(p, front, mid + s * 4.4, 1, 0.4, 7.4, PALE, 0.12);
  }
  slab(p, { outline: [[-3.6, 9.6], [-2.6, 9.6], [-1.8, 11], [0, 11.6], [1.8, 11], [2.6, 9.6], [3.6, 9.6], [3.6, 11], [0, 13.8], [-3.6, 11]], z: [F + 2.4, F + 3.1], color: STONE });
  for (const s of [-1, 1]) p.quad([s * 3.9, 11, F], [s * 3.9, 11, F + 3.4], [0, 14, F + 3.4], [0, 14, F], ROOF);
  box(p, [-4.6, 4.6], [0, 0.6], [F, F + 4], "#d5c6a8");

  // --- navata alta, navatelle a fasce di cotto e tufo, abside
  const back = -F + 10.5, z1 = F - 0.9;
  for (const s of [-1, 1]) {
    const side = s < 0 ? line([-X + 0.2, back + 3], [-X + 0.2, z1]) : line([X - 0.2, z1], [X - 0.2, back + 3]);
    wall(p, side, { y0: 0, y1: EAVE - 0.3, color: TUFA });
    if (fine) for (let y = 1.6; y < EAVE - 3; y += 1.7) band(p, side, { y0: y, y1: y + 0.55, out: 0.08, color: BRICK });
    else pane(p, side, side.span / 2, side.span / 2, 4, 6, BRICK);
    band(p, side, { y0: EAVE - 1.1, y1: EAVE - 0.3, out: 0.35, color: PINK });
    if (fine) for (let k = 0; k < 9; k++) light(p, side, (k + 0.5) * side.span / 9, 0.55, 9, 10.6, { color: DARK, seg: 2 });
    p.quad([s * X, EAVE - 0.3, back + 3], [s * X, EAVE - 0.3, z1], [s * N, RISE - 0.6, z1], [s * N, RISE - 0.6, back + 3], ROOF);
    p.tri([s * (X - 0.2), EAVE - 0.3, back + 3], [s * N, EAVE - 0.3, back + 3], [s * N, RISE - 0.6, back + 3], TUFA);
    p.quad([s * (X - 0.2), 0, back + 3], [s * N, 0, back + 3], [s * N, EAVE - 0.3, back + 3], [s * (X - 0.2), EAVE - 0.3, back + 3], TUFA);
  }
  const nave = faces([-N, N], [back, z1]);
  for (const f of [nave.e, nave.w, nave.n]) {
    wall(p, f, { y0: 0, y1: NAVE, color: TUFA });
    if (fine && f !== nave.n) {
      band(p, f, { y0: NAVE - 1, y1: NAVE, out: 0.3, color: PINK });
      for (let k = 0; k < 9; k++) light(p, f, (k + 0.5) * f.span / 9, 0.5, 20, 21, { color: DARK, seg: 2 });
    }
  }
  roof(p, [-N - 0.4, N + 0.4], [back, z1], [NAVE, 27.6], { axis: "z", color: ROOF, wall: TUFA });
  // l'abside poligonale col suo tetto
  const arc = Array.from({ length: fine ? 8 : 5 }, (_, i, all) => {
    const a = Math.PI * i / ((fine ? 8 : 5) - 1);
    return [-N * Math.cos(a), back - (back + F) * Math.sin(a)];
  });
  for (let i = 0; i + 1 < arc.length; i++) {
    const f = line(arc[i + 1], arc[i]);
    wall(p, f, { y0: 0, y1: 17, color: TUFA });
    if (fine) light(p, f, f.span / 2, 0.45, 9, 13, { color: DARK, seg: 2 });
    p.tri([arc[i][0], 17, arc[i][1]], [arc[i + 1][0], 17, arc[i + 1][1]], [0, 21, back], ROOF);
  }

  // --- il campanile, staccato sul fianco destro
  const cx = 19.7, cz = -19.7, w = 4.12, TOP = 50;
  const bell = faces([cx - w, cx + w], [cz - w, cz + w]);
  box(p, [cx - w, cx + w], [0, 7], [cz - w, cz + w], PALE, { top: null });
  const stripes = fine ? 18 : 6;
  for (let k = 0; k < stripes; k++) {
    const y0 = 7 + (TOP - 7) * k / stripes, y1 = 7 + (TOP - 7) * (k + 1) / stripes;
    for (const f of bell) wall(p, f, { y0, y1, color: k % 2 ? TUFA : "#c07c5c", low: k % 2 ? TUFA : "#c07c5c" });
  }
  for (const f of bell) {
    for (const y of [36.5, 43.5]) {
      if (fine) {
        pane(p, f, w, 2.9, y - 0.6, y + 4.8, STONE, 0.1);
        for (const d of [-1.7, 0, 1.7]) light(p, f, w + d, 0.65, y, y + 3.2, { color: DARK, seg: 2, w: 0.2 });
      } else pane(p, f, w, 2.6, y, y + 4, DARK, 0.15);
    }
    if (fine) {
      pane(p, f, 0.5, 0.5, 7, TOP, PALE, 0.15);
      pane(p, f, 2 * w - 0.5, 0.5, 7, TOP, PALE, 0.15);
    }
  }
  box(p, [cx - w - 0.35, cx + w + 0.35], [TOP, TOP + 1], [cz - w - 0.35, cz + w + 0.35], STONE);
  drum(p, { x: cx, z: cz, n: 8, r0: 3.6, r1: 0, y0: TOP + 1, y1: m.campanile_m - 0.9, color: BRICK, top: null });
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
    drum(p, { x: cx + dx * 3.3, z: cz + dz * 3.3, n: 4, r0: 1, r1: 0, y0: TOP + 1, y1: TOP + 5, color: BRICK, top: null });
  }
  cross(p, [cx, cz], m.campanile_m - 1.2, m.campanile_m, DARK, 0, 0.25);

  // --- la torre abbaziale merlata, a sinistra e davanti, col corpo basso accanto
  const tx = -20.9, tz = 54.2, hx = 4.5, hz = 3.6, CROWN = m.torre_m - 2.4;
  box(p, [tx - hx, tx + hx], [0, CROWN], [tz - hz, tz + hz], BRICK, { top: "#8a5a44" });
  box(p, [tx - hx, tx + hx], [0, 3], [tz - hz - 0.05, tz + hz], "#b9987a", { top: null });
  for (const f of faces([tx - hx, tx + hx], [tz - hz, tz + hz])) {
    merlons(p, f, { n: 4, y: CROWN, h: 2.4, color: BRICK, plain: !fine });
    if (fine) for (const y of [8, 13, 18.5]) for (const t of [0.3, 0.7]) light(p, f, f.span * t, 0.5, y, y + 1.6, { color: DARK, seg: 2 });
  }
  box(p, [tx - hx, tx + 1], [0, 11], [tz - 11, tz - hz], "#b27258", { top: ROOF });
  plate(p, [[-X, F - 0.9], [X, F - 0.9], [X, F], [-X, F]], 0.05, TUFA);
}), { turned: true });
