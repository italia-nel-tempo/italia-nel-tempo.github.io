// torre-del-mangia: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  TAU, WINDOW, arcade, band, box, columns, corbels, disc, drum, faces, flat, jitter, lightTorri, merlons, moved, pane, roof,
  shade, sweep, wall, windows, work,
} from "../parts.js";


// Torre del Mangia: fusto di mattoni altissimo, corona bianca a sbalzo, cella campanaria; ai piedi la Cappella di Piazza. Sta
// come nel mondo: la fronte sulla piazza del Campo guarda a nord-ovest.
export default work("torre-del-mangia", {
  altezza_m: 88, larghezza_torre_m: 7, quota_corona_m: 68, larghezza_corona_m: 10.3, archi_corona_per_lato: 4, altezza_cappella_m: 16,
}, (p, fine, m) => {
  const BRICK = "#bd8468", WHITE = "#f3eee0", H = m.altezza_m, t = m.larghezza_torre_m / 2;
  p.within(moved(2.23, 0, 1.78, -2.247), () => p.within(moved(-t, 0, t - 1.6), () => {
    // la torre
    const c = m.quota_corona_m, at = faces([0, 2 * t], [1.6 - 2 * t, 1.6]);
    const courses = fine ? 6 : 1;
    at.forEach((f, k) => {
      for (let j = 0; j < courses; j++) {
        const y0 = j / courses * c, y1 = (j + 1) / courses * c, q = shade(BRICK, 0.94 + jitter(j * 3 + 2) * 0.12);
        wall(p, f, { y0, y1, color: q, low: fine && !j ? shade(q, 0.76) : q });
      }
      if (fine) {
        for (const y of [40, 50]) pane(p, f, t, 0.35, y, y + 1.6, WINDOW);
        lightTorri(p, f, t, 0.55, 62.6, 64.8, { keen: true });
      }
      if (k === 0) {
        disc(p, f, t, 33, 2.3, WHITE, 0.14, fine ? 16 : 6);
        if (fine) { pane(p, f, t, 0.14, 31.4, 34.8, "#5b4a3c", 0.22); disc(p, f, t, 33, 0.5, "#5b4a3c", 0.24, 6); }
      }
    });
    // corona di travertino: quattro archi a sbalzo per lato, ballatoio merlato, cella con le campane
    const out = (m.larghezza_corona_m - 2 * t) / 2, cx = t, cz = 1.6 - t;
    at.forEach(f => {
      const g = Object.assign((u, y, w = 0) => { const v = Math.max(0, Math.min(1, (y - c) / 7)); return f(t + (u - t) * (1 + out / t * v), y, w + out * v); }, { span: 2 * t });
      sweep(p, g, { n: 1, profile: [[0, c], [0, c + 7]], colors: [[shade(WHITE, 0.72), WHITE]] });
      for (let k = 0; k < m.archi_corona_per_lato; k++) lightTorri(p, g, 2 * t * (k + 0.5) / 4, 0.55, c + 1.8, c + 5,
        { rise: 0.8, keen: true, color: fine ? "#5a4a3d" : "#6d5c4c", seg: fine ? 6 : 2, w: 0.14 });
    });
    const ledge = t + out, deck = c + 9, box4 = h => [[cx - h, cx + h], [cz - h, cz + h]];
    faces(...box4(ledge)).forEach(f => {
      wall(p, f, { y0: c + 7, y1: deck, color: WHITE, low: shade(WHITE, 0.88) });
      if (fine) { band(p, f, { y0: c + 7.2, y1: c + 7.9, out: 0.35, color: WHITE }); windows(p, f, { n: 9, half: 0.28, rows: [[c + 6.5, c + 7]], color: "#6d5c4c" }); }
      merlons(p, f, { n: 5, y: deck, h: 1.8, color: WHITE, plain: !fine });
    });
    flat(p, ...box4(ledge), deck - 0.6, "#c9bda4", 0);
    const b = 3.2, bell = H - 2.8;
    faces(...box4(b)).forEach(f => {
      arcade(p, f, { n: 1, y0: deck - 0.6, y1: bell - 2.2, open: 0.34, sill: deck + 0.4, spring: 81.3, rise: 1.1, depth: fine ? 1.4 : 0, color: WHITE, dark: "#3a3029" });
      corbels(p, f, { u0: -0.7, u1: f.span + 0.7, n: fine ? 6 : 3, y0: bell - 2.2, y1: bell - 1.1, out: 0.7, lip: 1.1, color: WHITE, dark: "#8d7f6b" });
    });
    flat(p, ...box4(b + 0.7), bell - 0.3, "#c9bda4", 0);
    faces(...box4(b + 0.7)).forEach(f => merlons(p, f, { n: 4, y: bell, h: 1.4, deep: 0.7, color: WHITE, plain: !fine }));
    // campanone nel suo castello di ferro, la banderuola in cima
    drum(p, { x: cx, z: cz, n: fine ? 8 : 4, r0: 1, r1: 0.5, y0: bell + 0.6, y1: bell + 2, color: "#5d6a5c" });
    if (fine) for (let k = 0; k < 4; k++) p.within(moved(cx, 0, cz, k * TAU / 4), () => {
      const arch = [[2, bell - 0.3], [1.9, bell + 1.2], [1.2, bell + 2], [0, bell + 2.4]];
      for (let i = 0; i < 3; i++) p.quad([arch[i][0], arch[i][1], -0.15], [arch[i][0], arch[i][1], 0.15], [arch[i + 1][0], arch[i + 1][1], 0.15], [arch[i + 1][0], arch[i + 1][1], -0.15], "#4a453f");
    });
    box(p, [cx - 0.12, cx + 0.12], [bell + 2, H], [cz - 0.12, cz + 0.12], "#4a453f");
    // Cappella di Piazza: loggia di marmo ai piedi della torre
    const [x0, x1, z0, z1] = [t - 4.7, t + 4.7, 1.6, 8.6], top = m.altezza_cappella_m;
    box(p, [x0, x1], [0, 1.1], [z0, z1], "#d9d0bd");
    faces([x0, x1], [z0, z1]).forEach((f, k) => {
      if (k === 2) return;
      arcade(p, f, { n: 1, y0: 1.1, y1: 12.4, open: k ? 0.6 : 0.62, sill: k ? 2.4 : 1.25, spring: 8, rise: 2.7, seg: fine ? 8 : 3, depth: fine ? 3 : 0,
        color: WHITE, dark: "#574a3e", jamb: "#cfc5b2" });
      if (fine) {
        band(p, f, { u0: -0.4, u1: f.span + 0.4, y0: 12.4, y1: 13.6, out: 0.4, color: WHITE });
        columns(p, f, { u0: 0.9, u1: f.span - 0.9, n: 1, last: true, y0: 1.1, y1: 12.4, r: 0.65, sides: 5, half: true, color: WHITE });
      }
    });
    if (!fine) box(p, [x0 - 0.4, x1 + 0.4], [12.4, 13.6], [z0, z1 + 0.4], WHITE);
    roof(p, [x0 - 0.6, x1 + 0.6], [z0, z1 + 0.6], [13.6, top], { axis: "x", hip: 3.8, color: "#b9b2a4" });
  }));
}, { turned: false, giro: 138 });
