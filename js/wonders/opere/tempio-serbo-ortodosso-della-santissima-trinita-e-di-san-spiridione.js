// tempio-serbo-ortodosso-della-santissima-trinita-e-di-san-spiridione: la grande cupola azzurra sul tamburo finestrato, le quattro
// torrette con le cupolette azzurre, l'abside a semicupola e la facciata a fasce coi mosaici d'oro. Fronte verso +z. I pezzi
// comuni sono in parts.js.
import { arc, band, box, cross, dome, drum, faces, light, line, moved, pane, pointed, shade, sides, slab, wall, work } from "../parts.js";

const STONE = "#e4ddcd", GREY = "#c2bbac", TRIM = "#f3eee0", BLUE = "#5f86ad", LEAD = "#8097ac", GOLD = "#e3ae3c", DARK = "#352d27";

export default work("tempio-serbo-ortodosso-della-santissima-trinita-e-di-san-spiridione", {
  larghezza_m: 31, lunghezza_m: 38, altezza_m: 40, cupole_azzurre: 5, torrette: 4, statue: 9,
}, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, TOP = m.altezza_m, n = fine ? 16 : 8;
  // cupola azzurra a tutto sesto, con le costole chiare, e la croce d'oro
  const cupola = (x, z, y, r, n, tip) => {
    dome(p, { x, z, y, n, profile: pointed(r, 0.15, r * 0.98, 0.04, fine ? 5 : 2), panel: BLUE, low: shade(BLUE, 0.8), rib: fine ? "#9bb8d2" : null,
      width: r * 0.06, out: r * 0.025, flat: true });
    cross(p, [x, z], y + r * 0.9, tip, GOLD, fine ? r * 0.17 : 0, r * 0.035);
  };
  // muri a fasce orizzontali
  const striped = (f, y0, y1) => {
    wall(p, f, { y0, y1, color: STONE, low: shade(STONE, 0.86) });
    if (fine) for (let y = y0 + 1.6; y < y1 - 1; y += 2.4) pane(p, f, f.span / 2, f.span / 2, y, y + 0.8, GREY, 0.04);
  };
  const block = ([x0, x1], [z0, z1], h) => {
    for (const f of faces([x0, x1], [z0, z1])) { striped(f, 0, h); if (fine) band(p, f, { y0: h - 0.6, y1: h, out: 0.35, color: TRIM }); }
    box(p, [x0, x1], [h - 0.05, h], [z0, z1], LEAD);
  };
  // braccio col tetto a botte di piombo, lungo z o x, e il lunettone in testa
  const vaulted = ([x0, x1], [z0, z1], h, rise, axis) => {
    block([x0, x1], [z0, z1], h);
    const along = axis === "z", [a, b] = along ? [x0, x1] : [z0, z1], [c, d] = along ? [z0, z1] : [x0, x1];
    const edge = arc(a, b, h, rise, fine ? 8 : 3), at = ([u, y], v) => (along ? [u, y, v] : [v, y, u]);
    for (let i = 0; i + 1 < edge.length; i++) p.quad(at(edge[i], c), at(edge[i + 1], c), at(edge[i + 1], d), at(edge[i], d), shade(LEAD, 0.85 + 0.25 * (edge[i][1] - h) / rise));
    for (const v of [c, d]) for (let i = 1; i + 1 < edge.length; i++) p.tri(at(edge[0], v), at(edge[i], v), at(edge[i + 1], v), STONE);
  };
  block([-11.5, 11.5], [-11.5, 11.5], 20);
  vaulted([-8, 8], [11.5, Z - 0.4], 17, 5, "z");
  vaulted([-X + 0.4, -11.5], [-7, 7], 15, 4, "x");
  vaulted([11.5, X - 0.4], [-7, 7], 15, 4, "x");
  // l'abside tonda in fondo con la semicupola azzurra
  const back = -Z + 7.4;
  box(p, [-7, 7], [0, 14], [back, -11.5], STONE, { top: LEAD });
  {
    const k = fine ? 8 : 4, at = (i, r, y) => { const a = Math.PI / 2 + Math.PI * i / k; return [r * Math.sin(a), y, back + r * Math.cos(a)]; };
    for (let i = 0; i < k; i++) {
      p.quad(at(i, 7.4, 0), at(i + 1, 7.4, 0), at(i + 1, 7.4, 12), at(i, 7.4, 12), [shade(STONE, 0.8), shade(STONE, 0.8), STONE, STONE]);
      const tone = shade(BLUE, i % 2 ? 0.94 : 1.06);
      p.quad(at(i, 7.4, 12), at(i + 1, 7.4, 12), at(i + 1, 5.4, 15.8), at(i, 5.4, 15.8), tone);
      p.tri(at(i, 5.4, 15.8), at(i + 1, 5.4, 15.8), [0, 18, back], tone);
      if (fine) { const f = line([at(i, 7.4, 0)[0], at(i, 7.4, 0)[2]], [at(i + 1, 7.4, 0)[0], at(i + 1, 7.4, 0)[2]]); light(p, f, f.span / 2, 0.55, 4, 7.6, { color: DARK, frame: TRIM, edge: 0.25 }); }
    }
  }
  // il tamburo finestrato e la cupola maggiore
  const R = 8.6;
  drum(p, { n, r0: R, y0: 20, y1: 30, color: STONE, top: null });
  drum(p, { n, r0: R + 0.5, y0: 29.4, y1: 30.2, color: TRIM, top: LEAD });
  if (fine) drum(p, { n, r0: R + 0.9, r1: R, y0: 20, y1: 21.4, color: LEAD, top: LEAD });
  for (const f of sides(n, R)) {
    if (!fine) { pane(p, f, f.span / 2, f.span * 0.24, 22.6, 27.6, DARK, 0.08); continue; }
    light(p, f, f.span / 2, f.span * 0.25, 22.6, 26.6, { color: DARK, frame: TRIM, edge: 0.3 });
    pane(p, f, f.span / 2, 0.08, 22.6, 27, TRIM, 0.28);
  }
  cupola(0, 0, 30, R, n, TOP);
  // le quattro torrette con la cella ad archi
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]].slice(0, m.torrette)) {
    const cx = x * 10.6, cz = z * 10.6, k = fine ? 8 : 6, r = 3.5;
    drum(p, { x: cx, z: cz, n: k, r0: r, y0: 0, y1: 21.4, color: STONE, top: null });
    if (fine) for (let y = 3; y < 20; y += 3.4) drum(p, { x: cx, z: cz, n: k, r0: r + 0.06, y0: y, y1: y + 0.9, color: GREY, top: null });
    if (fine) drum(p, { x: cx, z: cz, n: k, r0: r + 0.4, y0: 21, y1: 21.8, color: TRIM });
    drum(p, { x: cx, z: cz, n: k, r0: r - 0.3, y0: 21.8, y1: 27, color: STONE, top: null });
    p.within(moved(cx, 0, cz), () => sides(k, r - 0.3).forEach(f => {
      if (!fine) { pane(p, f, f.span / 2, f.span * 0.28, 22.4, 25.8, DARK, 0.08); return; }
      light(p, f, f.span / 2, f.span * 0.3, 22.4, 25, { color: DARK, frame: TRIM, edge: 0.2 });
    }));
    drum(p, { x: cx, z: cz, n: k, r0: r + 0.2, y0: 27, y1: 27.8, color: TRIM });
    cupola(cx, cz, 27.8, r - 0.1, k, 33);
  }
  // la facciata: il timpano ad arco, il grande arco col mosaico, i portali e le statue
  const h = 8, z = Z - 0.4, f = line([-h, z], [h, z]);
  const gable = arc(-h, h, 17, 5.6, fine ? 10 : 4);
  slab(p, { outline: [[-h, 16.8], [h, 16.8], ...gable.slice(1, -1).reverse()], z: [z - 0.3, Z - 0.1], color: STONE, reveal: TRIM });
  band(p, f, { y0: 16.4, y1: 17, out: 0.4, color: TRIM });
  light(p, f, h, 4.2, 9.4, 12.6, { color: "#5a4c41", frame: TRIM, edge: 0.7, w: 0.12, seg: fine ? 8 : 4 });
  if (fine) for (const u of [-1.4, 0, 1.4]) pane(p, f, h + u, 0.13, 9.4, 15.6, TRIM, 0.34);
  light(p, f, h, 2.4, 18, 18.4, { rise: 2.4, color: GOLD, frame: TRIM, edge: 0.45, w: 0.12, seg: fine ? 8 : 4 });
  for (const [u, half, top] of [[h, 1.9, 4.6], [h - 5.2, 1.2, 3.6], [h + 5.2, 1.2, 3.6]]) {
    light(p, f, u, half, 0, top, { color: DARK, frame: fine ? TRIM : null, edge: 0.4, w: 0.12, seg: fine ? 6 : 2 });
    if (fine) light(p, f, u, half * 0.75, top + 1.3, top + 1.5, { color: GOLD, w: 0.16, seg: fine ? 6 : 2 });
  }
  for (const u of [0.6, 2 * h - 0.6]) pane(p, f, u, 0.45, 0, 16.4, TRIM, 0.18);
  // le nove statue nelle nicchie sopra i portali
  if (fine) for (let k = 0; k < m.statue; k++) {
    const u = 1.9 + k * (2 * h - 3.8) / (m.statue - 1);
    pane(p, f, u, 0.52, 7, 9, "#9d968a", 0.2);
    pane(p, f, u, 0.24, 7, 8.4, "#fbf8f0", 0.28);
    pane(p, f, u, 0.15, 8.45, 8.85, "#fbf8f0", 0.28);
  }
  cross(p, [0, Z - 0.35], 22.4, 25, GOLD, fine ? 0.7 : 0, 0.14);
  // le bifore dei bracci laterali
  if (fine) for (const s of [-1, 1]) {
    const g = s > 0 ? line([X - 0.4, 7], [X - 0.4, -7]) : line([0.4 - X, -7], [0.4 - X, 7]);
    for (const u of [4.6, 7, 9.4]) light(p, g, u, 0.85, 7, 11, { color: DARK, frame: TRIM, edge: 0.3 });
    light(p, g, 7, 1.6, 0, 3.4, { color: DARK, frame: TRIM, edge: 0.4 });
  }
}, { turned: true });
