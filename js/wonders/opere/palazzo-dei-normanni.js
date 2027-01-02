// palazzo-dei-normanni: la torre Pisana alta con le arcate cieche, la lunga ala rinascimentale a tre ordini di finestre, il muro merlato e i corpi attorno ai cortili. Fronte sulla piazza del Parlamento verso +z.
import { box, dome, drum, faces, line, merlons, shade, slab, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#b99766", WARM = "#c9a66c", OLD = "#a2865f", LIGHT = "#d6bd8e", ROOF = "#b0714f", FLAT = "#9a8566", COPPI = "#a7765a", DARK = "#3d2e22", SHUTTER = "#5d4634";

export default work("palazzo-dei-normanni", { larghezza_m: 211, profondita_m: 111, altezza_m: 44, cortili: 3, ordini_finestre: 3 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m;
  // corpo a pianta qualsiasi [[x, z], …] alto h, coi cortili in holes: muri e piano del tetto
  const mass = (outline, h, wall, top, holes = []) => p.within(([a, b, c]) => [a, c, b], () => slab(p, { outline, holes, z: [0, h], color: top, reveal: wall }));
  const row = (f, n, y0, y1, half, keen = false, color = DARK) => {
    for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, half, y0, y1, { keen, rise: keen ? half * 1.5 : half * 0.35, seg: 2, color, w: 0.15 });
  };
  const crown = (f, y) => { if (fine) merlons(p, f, { n: Math.round(f.span / 3), y, h: 1.8, color: LIGHT, plain: true }); };
  // i corpi attorno ai due cortili maggiori
  const yard = (pts) => (fine ? pts : [pts[0], pts[1], pts[3]]);
  // finestre sui muri esterni: due file lungo i lati più lunghi di 10 metri
  const around = (outline, h) => {
    if (!fine) return;
    for (let k = 0; k < outline.length; k++) {
      const f = line(outline[(k + 1) % outline.length], outline[k]);
      if (f.span > 10) for (const y of [h * 0.35, h * 0.68]) row(f, Math.round(f.span / 7), y, y + 2.2, 0.8);
    }
  };
  around([[-105, -16], [-X, -41], [-89, -Z + 2], [-68, -Z], [-46, -50], [-36, -41], [10, -27], [22, -10]], 18);
  around([[20, 1], [34, -7], [82, 6], [X - 4, 12], [X, 13], [98, 27]], 15);
  mass([[-X, -41], [-89, -Z + 2], [-68, -Z], [-46, -50], [-36, -41], [10, -27], [22, -10], [20, 1], [-1, 20], [-86, 31], [-85, 4], [-96, 4], [-93, -18], [-105, -16]], 18, STONE, COPPI,
    [yard([[-8, -9], [-33, -15], [-37, 4], [-12, 6]]), yard([[-56, -26], [-79, -31], [-84, -9], [-61, -4]])]);
  // l'ala rinascimentale sulla piazza, più alta, col tetto di coppi
  const wa = [-86, 32.5], wb = [0, 20.8];
  mass([wa, wb, [-3, 6], [-85, 17]], 24, WARM, ROOF);
  const front = line(wa, wb);
  for (let k = 0; k < (fine ? m.ordini_finestre : 1); k++) {
    const y = fine ? 7 + k * 5.6 : 12.6;
    row(front, fine ? 17 : 6, y, y + (k === m.ordini_finestre - 1 ? 2 : 3), fine ? 1 : 2.2, false, SHUTTER);
    if (fine) for (let j = 0; j < 17; j++) { const u = (j + 0.5) * front.span / 17; p.quad(front(u - 1.5, y + 3.5, 0.2), front(u + 1.5, y + 3.5, 0.2), front(u + 1.2, y + 4, 0.2), front(u - 1.2, y + 4, 0.2), LIGHT); }
  }
  if (fine) {
    row(front, 17, 2, 3.6, 0.8);
    p.quad(front(0, 22.6, 0.25), front(front.span, 22.6, 0.25), front(front.span, 23.4, 0.25), front(0, 23.4, 0.25), LIGHT);
    arched(p, front, front.span * 0.62, 2.4, 0, 4.4, { color: DARK, w: 0.3 });
  }
  // il tratto a nord, più basso e antico, col terzo cortile, e il muro verso Porta Nuova
  mass([[20, 1], [34, -7], [82, 6], [X - 4, 12], [X, 13], [98, 27], [95, 45], [92, Z], [34, 27], [0, 20.8], [-3, 6]], 15, OLD, COPPI,
    [yard([[46, 28], [44, 14], [68, 16], [70, 30]])]);
  for (const f of [line([0, 20.8], [34, 27]), line([34, 27], [92, Z]), line([98, 27], [X, 13])]) {
    row(f, Math.max(2, Math.round(f.span / (fine ? 7 : 20))), 8, 11, 0.9, true);
    crown(f, 15);
  }
  if (fine) for (const t of [0.25, 0.75]) { const f = line([34, 27], [92, Z]); arched(p, f, f.span * t, 2.2, 0, 3.6, { keen: true, rise: 2.4, color: DARK, w: 0.2 }); }
  // il grande corpo sul retro, con le alte arcate a sesto acuto e i merli
  const rear = [[-104, -17], [-104, -42], [-89, -54], [-68, -55], [-52, -49], [-52, -33], [-62, -31], [-83, -33], [-86, -17]];
  mass(rear, 27, WARM, FLAT);
  for (let k = 0; k < rear.length; k++) {
    const f = line(rear[k], rear[(k + 1) % rear.length]);
    row(f, Math.max(1, Math.round(f.span / (fine ? 5 : 16))), 21, 23.5, fine ? 1.4 : 3, true, "#7d6040");
    if (fine && f.span > 12) { row(f, Math.round(f.span / 6), 12, 15, 0.8); row(f, Math.round(f.span / 6), 5, 7, 0.7); }
    crown(f, 27);
  }
  // la torre Pisana, con le arcate cieche rientranti
  const xs = [24, 44], zs = [8, 30];
  box(p, xs, [0, 39], zs, STONE, { low: shade(STONE, 0.74), top: FLAT });
  for (const f of faces(xs, zs)) {
    for (let k = 0; k < 3; k++) {
      const u = (k + 0.5) * f.span / 3;
      arched(p, f, u, f.span / 7, 20, 32, { keen: true, rise: 3.4, seg: fine ? 5 : 2, color: LIGHT, w: 0.1 });
      arched(p, f, u, f.span / 9, 20, 31.8, { keen: true, rise: 2.6, seg: fine ? 5 : 2, color: shade(STONE, 0.78), w: 0.16 });
      if (fine) { arched(p, f, u, 0.9, 24, 27, { keen: true, rise: 1.2, seg: 3, color: DARK, w: 0.22 }); arched(p, f, u, 0.8, 34, 36, { seg: 3, color: DARK, w: 0.16 }); arched(p, f, u, 0.9, 16, 18, { seg: 3, color: DARK, w: 0.16 }); }
    }
    crown(f, 39);
  }
  // la specola in cima alla torre
  box(p, [35, 43], [39, 43], [12, 20], LIGHT, { top: FLAT });
  if (fine) for (const f of faces([35, 43], [12, 20])) arched(p, f, 4, 1, 40, 41.6, { color: DARK });
  dome(p, { x: 39, z: 16, y: 43, n: fine ? 10 : 6, profile: [[3, 0], [2.2, (H - 43) * 0.75], [0, H - 43]], panel: "#8b8f8c" });
  // la cupoletta della Cappella Palatina
  drum(p, { x: 6, z: -4, n: 8, r0: 4, y0: 15, y1: 22, color: STONE, top: null });
  dome(p, { x: 6, z: -4, y: 22, n: fine ? 10 : 6, profile: [[3.8, 0], [2.8, 2.6], [0, 3.6]], panel: "#b8705a" });
}, { turned: true });
