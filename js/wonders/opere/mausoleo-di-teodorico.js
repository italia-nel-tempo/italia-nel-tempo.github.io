// mausoleo-di-teodorico: due piani di pietra chiara, il decagono con le grandi nicchie ad arco sotto, il tamburo tondo sopra e la
// cupola di un blocco solo con le dodici anse. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono in parts.js.
import { box, drum, line, moved, pane, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("mausoleo-di-teodorico", {
  larghezza_m: 14.2, altezza_m: 15.6, lato_m: 4.4, cupola_m: 10.76, lati: 10, anse: 12,
}, (p, fine, m) => {
  const STONE = "#d9d3c2", LOW = "#c3bcaa", WHITE = "#e6e1d2", JOINT = "#a39c8b", DOME = "#85775f", DARK = "#2f2a24", IRON = "#35352f";
  const R = m.larghezza_m / 2 - 0.18, H = 7, n = fine ? 20 : 10;

  // piano terra: dieci lati, ognuno con la sua nicchia ad arco e i conci
  for (const f of sides(m.lati, R)) {
    wall(p, f, { y0: 0, y1: H, color: STONE, low: LOW });
    const u = f.span / 2;
    if (fine) {
      arched(p, f, u, 2.05, 3.7, 3.7, { seg: 6, color: JOINT, w: 0.06 });
      arched(p, f, u, 1.5, 3.7, 3.7, { seg: 6, color: shade(WHITE, 1.02), w: 0.12 });
      pane(p, f, u, f.span / 2, 3.35, 3.7, shade(WHITE, 0.92), 0.22);
    }
    arched(p, f, u, 1.22, 0, 3.7, { seg: fine ? 6 : 2, color: "#8f877a", w: 0.18 });
    pane(p, f, u, f.span / 2, H - 0.35, H, shade(WHITE, 0.94), 0.18);
  }
  drum(p, { n: m.lati, r0: R - 0.05, y0: H - 0.02, y1: H, color: LOW, top: shade(LOW, 0.9) });
  const door = line([-2.2, R * Math.cos(Math.PI / 10)], [2.2, R * Math.cos(Math.PI / 10)]);
  arched(p, door, 2.2, 0.8, 0, 2.9, { rise: 0.05, seg: 2, color: DARK, w: 0.3 });

  // ringhiera di ferro sul terrazzo
  for (const f of sides(m.lati, R - 0.2)) {
    pane(p, f, f.span / 2, f.span / 2, H + 0.95, H + 1.1, IRON, 0);
    for (let k = 0; k < (fine ? 7 : 1); k++) pane(p, f, k * f.span / (fine ? 7 : 1) + 0.05, 0.05, H, H + 1, IRON, 0);
  }

  // piano alto: tamburo tondo con le archeggiature, la porta e il cornicione
  const r = 5.65;
  drum(p, { n, r0: r, y0: H, y1: 12, color: WHITE, low: shade(WHITE, 0.86), top: null });
  const round = sides(n, r);
  if (fine) for (const f of round) {
    arched(p, f, f.span / 2, f.span * 0.4, 9.6, 9.9, { seg: 4, color: JOINT, w: 0.05 });
    arched(p, f, f.span / 2, f.span * 0.28, 9.2, 9.75, { seg: 4, color: shade(WHITE, 0.94), w: 0.1 });
  }
  drum(p, { n, r0: r + 0.22, y0: 10.35, y1: 10.75, color: shade(WHITE, 1.04), low: shade(WHITE, 0.7), top: shade(WHITE, 0.9) });
  const up = line([-1.2, r + 0.02], [1.2, r + 0.02]);
  arched(p, up, 1.2, 0.95, H, 10, { rise: 0.05, seg: 2, color: WHITE, w: 0.1 });
  arched(p, up, 1.2, 0.68, H, 9.7, { rise: 0.05, seg: 2, color: DARK, w: 0.18 });
  drum(p, { n, r0: 5.7, r1: 5.9, y0: 11.8, y1: 12.15, color: shade(WHITE, 1.04), low: shade(WHITE, 0.68), top: null });
  drum(p, { n, r0: 5.9, y0: 12.15, y1: 12.6, color: shade(WHITE, 0.98), top: shade(LOW, 0.85) });

  // la cupola monolitica, ribassata, con le dodici anse
  const C = m.cupola_m / 2;
  const profile = fine ? [[C, 12.6], [C * 0.96, 13.35], [C * 0.83, 14.15], [C * 0.6, 14.8], [C * 0.3, 15.2], [0.75, 15.35]] :
    [[C, 12.6], [C * 0.83, 14.15], [C * 0.45, 15], [0.75, 15.35]];
  for (let k = 0; k + 1 < profile.length; k++) {
    drum(p, { n, r0: profile[k][0], r1: profile[k + 1][0], y0: profile[k][1], y1: profile[k + 1][1], color: k ? DOME : shade(DOME, 0.72),
      low: shade(DOME, k ? 0.92 : 0.7), top: k + 2 === profile.length ? DOME : null });
  }
  drum(p, { n: 6, r0: 0.6, y0: 15.35, y1: m.altezza_m, color: LOW });
  for (let k = 0; k < m.anse; k++) p.within(moved(0, 0, 0, (k + 0.5) * Math.PI * 2 / m.anse), () => {
    box(p, [-0.45, 0.45], [12.6, 14.45], [C - 0.75, C + 0.12], shade(STONE, 0.9), { top: STONE });
    if (fine) box(p, [-0.24, 0.24], [13.2, 13.85], [C + 0.1, C + 0.14], DARK);
  });
}, { turned: true });
