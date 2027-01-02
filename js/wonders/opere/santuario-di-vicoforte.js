// La cupola ellittica di rame verde con la grande lanterna fra quattro campanili dal tetto rosso.
import { box, cross, drum, dome, faces, pane, pointed, roof, shade, sides, work, WINDOW } from "../parts.js";
import { arched, casement } from "../parts-chiese.js";

const STONE = "#b9ab90", PALE = "#d6cbb2", BRICK = "#a87c5c", COPPER = "#7fae9b", TILE = "#a4533b", SLATE = "#8b8d8c";

export default work("santuario-di-vicoforte", {
  larghezza_m: 53.6, profondita_m: 72.7, altezza_m: 74, cupola_asse_maggiore_m: 37.15, cupola_asse_minore_m: 24.8, campanili: 4,
}, (p, fine, form) => {
  const W = form.larghezza_m / 2 - 0.45, D = form.profondita_m / 2 - 0.25, H = form.altezza_m;
  const low = { low: shade(STONE, 0.68), top: shade(SLATE, 0.92) };
  // frontone di pietra sul fronte di un avancorpo, coi due spioventi di lastre
  const gable = (half, z0, z1, y0, y1, along) => roof(p, along === "z" ? [-half, half] : [z0, z1], along === "z" ? [z0, z1] : [-half, half],
    [y0, y1], { axis: along, color: SLATE, wall: PALE });

  // corpo basso di pietra, facciata davanti e le due sui fianchi
  box(p, [-21.5, 21.5], [0, 17], [-28, 27], STONE, low);
  box(p, [-22, 22], [0, 14], [26, D], STONE, low);
  box(p, [-13, 13], [0, 17], [-D, -27], STONE, low);
  for (const s of [-1, 1]) box(p, s > 0 ? [21, W] : [-W, -21], [0, 14], [-12, 12], STONE, low);
  gable(14.5, 26, D, 14, 19.7, "z");
  gable(10.5, 18, W, 14, 18.6, "x");
  gable(10.5, -W, -18, 14, 18.6, "x");
  const front = faces([-22, 22], [26, D]).s;
  for (const u of [4, 12, 18.5, 25.5, 32, 40]) casement(p, front, u, 1.3, 6.5, 11);
  arched(p, front, 22, 2.2, 0, 4.6, { seg: fine ? 5 : 2 });
  if (fine) {
    box(p, [-22, 22], [12.6, 13.6], [D - 0.4, D], PALE);
    for (const x of [-21, -14.6, -8.5, -4.6, 4.6, 8.5, 14.6, 21]) box(p, [x - 0.6, x + 0.6], [0, 12.6], [D - 0.4, D], PALE, { low: shade(PALE, 0.7) });
    for (const s of [-1, 1]) {
      const f = faces(s > 0 ? [21, W] : [-W, -21], [-12, 12])[s > 0 ? "e" : "w"];
      for (const u of [4, 12, 20]) casement(p, f, u, 1.3, 6, 11);
    }
  }

  // corpo di mattoni a pianta ellittica: finestroni sotto, occhi tondi sotto la cupola
  const oval = (rx, rz, y0, y1, color, top = color) => p.within(([x, y, z]) => [x, y, z * rz / rx], () =>
    drum(p, { n: fine ? 24 : 10, r0: rx, y0, y1, color, low: shade(color, 0.8), top }));
  oval(16.4, 22.5, 14, 29, BRICK);
  oval(17, 23.2, 29, 30.2, PALE);
  oval(14.9, 20.6, 30.2, 40, BRICK);
  oval(15.3, 21.1, 40, 41.2, PALE);
  const windows = (rx, rz, n, draw) => {
    const at = k => { const a = (k - 0.5) * 2 * Math.PI / n; return [rx * Math.sin(a), rz * Math.cos(a)]; };
    for (let k = 0; k < n; k++) {
      const [x0, z0] = at(k), [x1, z1] = at(k + 1), span = Math.hypot(x1 - x0, z1 - z0);
      const f = Object.assign((u, y, w = 0) => [x0 + (x1 - x0) / span * u - (z1 - z0) / span * w, y, z0 + (z1 - z0) / span * u + (x1 - x0) / span * w], { span });
      draw(f, span / 2, k);
    }
  };
  if (fine) {
    windows(16.4, 22.5, 24, (f, m, k) => { if (k % 2 === 0) arched(p, f, m, 1.15, 20, 25.5, { color: WINDOW, seg: 4 }); });
    windows(15.45, 21.35, 12, (f, m) => {
      const ring = (r, color, w) => { for (let i = 0; i < 10; i++) p.tri(f(m, 35, w), f(m + r * Math.cos(i / 5 * Math.PI), 35 + r * Math.sin(i / 5 * Math.PI), w), f(m + r * Math.cos((i + 1) / 5 * Math.PI), 35 + r * Math.sin((i + 1) / 5 * Math.PI), w), color); };
      ring(2.5, PALE, 0.15);
      ring(1.9, WINDOW, 0.25);
    });
  }

  // cupola ellittica coperta di rame
  p.within(([x, y, z]) => [x, y, z * form.cupola_asse_maggiore_m / form.cupola_asse_minore_m], () =>
    dome(p, { y: 41.2, n: 16, profile: pointed(14.1, 5.2, 10, 0, fine ? 6 : 3), panel: COPPER, rib: fine ? shade(COPPER, 1.14) : null, width: 0.6, out: 0.35, flat: true }));

  // lanterna alta: balaustra, ottagono finestrato, cupolino, guglia e croce
  drum(p, { n: fine ? 16 : 8, r0: 6.6, y0: 50.6, y1: 52, color: PALE, low: shade(PALE, 0.7) });
  drum(p, { n: 8, r0: 4.9, y0: 52, y1: 60.2, color: STONE, top: null });
  drum(p, { n: 8, r0: 5.8, y0: 60.2, y1: 61.3, color: PALE, low: shade(PALE, 0.7) });
  for (const f of sides(8, 4.9)) arched(p, f, f.span / 2, f.span * 0.24, 53.4, 58, { seg: fine ? 4 : 2, color: WINDOW });
  dome(p, { y: 61.3, n: 8, profile: pointed(4.5, 1.2, 4.9, 0.1, fine ? 4 : 2), panel: shade(COPPER, 0.72) });
  if (fine) for (const f of sides(8, 5.4)) { const [x, , z] = f(0, 0); drum(p, { x, z, n: 4, r0: 0.45, r1: 0, y0: 61.3, y1: 64.4, color: PALE }); }
  drum(p, { n: fine ? 6 : 4, r0: 1.5, r1: 0.5, y0: 66, y1: 69.6, color: shade(COPPER, 0.6) });
  drum(p, { n: 6, r0: 0.9, y0: 69.6, y1: 70.8, color: shade(COPPER, 0.6) });
  cross(p, [0, 0], 70.8, H, "#8d7f52", 1.7, 0.4);

  // quattro campanili uguali agli angoli
  for (const x of [-18, 18]) for (const z of [-22, 22]) {
    box(p, [x - 4.4, x + 4.4], [0, 41.4], [z - 4.4, z + 4.4], STONE, low);
    for (const y of fine ? [17, 29, 35, 41.4] : [29, 41.4]) box(p, [x - 4.8, x + 4.8], [y - 0.8, y], [z - 4.8, z + 4.8], PALE, { low: shade(PALE, 0.65) });
    drum(p, { x, z, n: 4, r0: 5.2 * Math.SQRT2, r1: 0, y0: 41.4, y1: 45.4, color: TILE, low: shade(TILE, 0.75) });
    for (const f of faces([x - 4.4, x + 4.4], [z - 4.4, z + 4.4])) {
      arched(p, f, f.span / 2, 1.35, 35.8, 38.6, { seg: fine ? 4 : 2, color: shade(BRICK, 0.72) });
      if (fine) arched(p, f, f.span / 2, 1.5, 19.5, 25, { seg: fine ? 4 : 2, color: shade(BRICK, 0.72) });
      if (!fine) continue;
      pane(p, f, f.span / 2, 1.5, 30.6, 33.6, "#efeadc", 0.12);
      for (const u of [0.9, 2.2, 6.6, 7.9]) { pane(p, f, u, 0.28, 19, 27.5, PALE); pane(p, f, u, 0.28, 35.4, 40, PALE); }
    }
  }
}, { turned: true });
