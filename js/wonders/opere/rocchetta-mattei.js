// rocchetta-mattei: sulla rupe, il castello di fantasia con le cupole a cipolla dorate, la torre a strisce, la porta moresca e il
// mastio merlato. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono in parts.js.
import { box, dome, drum, jitter, line, pane, plate, shade, tree, wall, work, WINDOW } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("rocchetta-mattei", {
  larghezza_m: 88.4, profondita_m: 44.1, altezza_m: 31, rupe_m: 10, cupole_oro: 2,
}, (p, fine, m) => {
  const STONE = "#ddd0b4", PALE = "#e9dfc8", GREY = "#b9b2a4", RED = "#b4604a", BLACK = "#3e3a38", WHITE = "#f1ead8", GOLD = "#d9a93c", LEAD = "#a8a9a6",
    TILE = "#b56a4d", YELLOW = "#e4bc62", DARK = "#3a302a", ROCK = "#998c78";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, R = m.rupe_m, n = fine ? 12 : 5;

  // la rupe e il bosco ai suoi piedi
  p.land(() => {
    const foot = [[-X, -6], [-36, -Z], [-8, -17], [18, -18], [38, -13], [X, -2], [42, 13], [22, 15], [6, Z], [-14, 20], [-34, Z], [-X, 10]];
    const top = foot.map(([x, z]) => [x * 0.94, z * 0.86]);
    for (let k = 0; k < foot.length; k++) {
      const j = (k + 1) % foot.length, [a, b, c, d] = [foot[k], foot[j], top[j], top[k]];
      p.tri([a[0], 0, a[1]], [b[0], 0, b[1]], [c[0], R, c[1]], shade(ROCK, 0.85 + jitter(k) * 0.2));
      p.tri([a[0], 0, a[1]], [c[0], R, c[1]], [d[0], R, d[1]], shade(ROCK, 0.95 + jitter(k + 20) * 0.2));
    }
    plate(p, top, R, "#6f8a4a");
    const many = fine ? 40 : 18;
    for (let k = 0; k < many; k++) {
      const a = (k + 0.5) / many * Math.PI * 2, edge = fine ? 0 : 1.6, x = (X - 6 - edge) * Math.sin(a), z = (Z - 4 - edge) * Math.cos(a) * (Math.abs(x) > 30 ? 0.7 : 1);
      tree(p, [x, 0, z], 8 + jitter(k * 3) * 5, fine ? 3.6 : 4.6, shade("#486b38", 0.8 + jitter(k) * 0.35), fine ? 6 : 3);
    }
  });

  p.within(([x, y, z]) => [x, y + R, z], () => {
    const sides = ([x0, x1], [z0, z1]) => [line([x0, z1], [x1, z1]), line([x1, z1], [x1, z0]), line([x1, z0], [x0, z0]), line([x0, z0], [x0, z1])];
    // merli lungo il giro di un blocco
    const merlons = (xs, zs, y, color, step = 2.6, h = 1.5) => {
      for (const f of sides(xs, zs)) {
        const k = Math.max(2, Math.round(f.span / (fine ? step : step * 2.4)));
        for (let i = 0; i < k; i++) {
          const u = (i + 0.25) * f.span / k, w = f.span / k * 0.55;
          p.quad(f(u, y), f(u + w, y), f(u + w, y + h), f(u, y + h), color);
        }
      }
    };
    // torre tonda col cappello: cap = "oro", "piombo" (cipolle) o "coppi" (cono)
    const onion = (x, z, y, r, color) => dome(p, { x, z, y, n: fine ? 10 : 4, panel: color,
      profile: fine ? [[r * 0.72, 0], [r, r * 0.45], [r * 0.92, r * 0.85], [r * 0.5, r * 1.25], [r * 0.16, r * 1.6], [0, r * 2]]
        : [[r * 0.72, 0], [r * 1.1, r * 0.6], [0, r * 2]] });
    const tower = (x, z, r, y1, color, y0 = 0) => drum(p, { x, z, n, r0: r, y0, y1, color });
    // fascia a strisce di sbieco
    const striped = (x, z, r, y0, y1, dark, light) => {
      const at = (k, y) => { const a = k / n * Math.PI * 2; return [x + r * Math.sin(a), y, z + r * Math.cos(a)]; };
      const rows = fine ? 2 : 1;
      for (let j = 0; j < rows; j++) for (let k = 0; k < n; k++) {
        const a = y0 + (y1 - y0) * j / rows, b = y0 + (y1 - y0) * (j + 1) / rows;
        p.tri(at(k, a), at(k + 1, a), at(k + 1, b), dark);
        p.tri(at(k, a), at(k + 1, b), at(k, b), light);
      }
    };

    // palazzo moresco a sinistra, con le fasce di mattoni, gli archi e la cresta bianca
    box(p, [-42, -22], [0, 16], [-14, 11], STONE, { top: TILE });
    for (const f of sides([-42, -22], [-14, 11])) {
      pane(p, f, f.span / 2, f.span / 2, 1.4, 2.2, BLACK, 0.1);
      pane(p, f, f.span / 2, f.span / 2, 13, 15.2, RED, 0.1);
      const k = Math.round(f.span / (fine ? 6 : 10));
      for (let i = 0; i < k; i++) {
        const u = (i + 0.5) * f.span / k;
        if (fine) arched(p, f, u, 1.9, 4, 8.5, { color: RED, w: 0.12 });
        arched(p, f, u, 1.3, 4, 8.5, { seg: fine ? 4 : 2, color: WINDOW, w: 0.2 });
      }
    }
    merlons([-42, -22], [-14, 11], 16, WHITE, 1.8, 1.8);
    // torre d'angolo a strisce bianche e nere, col tamburo rosso e la prima cupola dorata
    tower(-30, 12, 4.6, 12, STONE);
    striped(-30, 12, 4.65, 12, 18, BLACK, WHITE);
    tower(-30, 12, 4.8, 19.5, RED, 18);
    plate(p, Array.from({ length: n }, (_, k) => [-30 + 4.8 * Math.sin((k - 0.5) / n * Math.PI * 2), 12 + 4.8 * Math.cos((k - 0.5) / n * Math.PI * 2)]), 19.5, TILE);
    striped(-30, 12, 2.9, 19.5, 23, RED, WHITE);
    onion(-30, 12, 23, 3.1, GOLD);
    // la torre maggiore con la grande cipolla dorata
    box(p, [-28, -20], [0, 21], [-5, 5], PALE, { top: STONE });
    merlons([-28, -20], [-5, 5], 21, STONE, 2, 1.2);
    tower(-24, 0, 3, 24.4, WHITE, 21);
    onion(-24, 0, 24.4, 3.3, GOLD);
    drum(p, { x: -24, z: 0, n: 4, r0: 0.35, r1: 0, y0: 30.6, y1: m.altezza_m, color: BLACK });
    // torre rossa dietro, coi pinnacoli
    tower(-18, -10, 3.4, 24, RED);
    striped(-18, -10, 3.45, 13, 17, BLACK, WHITE);
    onion(-18, -10, 24, 2.4, LEAD);
    if (fine) for (const [x, z] of [[-15, -8], [-21, -8], [-18, -13.5]]) { tower(x, z, 0.8, 26, RED, 20); onion(x, z, 26, 1, LEAD); }
    // ala gialla a finestre, con due torrette a cipolla
    box(p, [-22, -8], [0, 14], [-2, 8], STONE);
    box(p, [-22, -8], [14, 18], [-2, 8], YELLOW, { top: YELLOW });
    box(p, [-22.4, -7.6], [18, 18.8], [-2.4, 8.4], TILE);
    const loggia = line([-22, 8], [-8, 8]);
    for (let i = 0; i < (fine ? 7 : 3); i++) arched(p, loggia, (i + 0.5) * 14 / (fine ? 7 : 3), fine ? 0.65 : 1.5, 14.6, 16.6, { seg: fine ? 3 : 2, color: WINDOW });
    for (const x of [-16, -8.5]) { tower(x, 8, 1.5, 21.5, GREY, 14); onion(x, 8, 21.5, 1.9, LEAD); }

    // la porta moresca col grande arco, la torre tonda e il corpo di mezzo
    box(p, [-6, 8], [0, 13], [9, 18], PALE, { top: TILE });
    const gate = line([-6, 18], [8, 18]);
    arched(p, gate, 7, 5, 0, 6, { seg: fine ? 8 : 3, color: RED, w: 0.12 });
    arched(p, gate, 7, 4.2, 0, 6, { seg: fine ? 8 : 3, color: WHITE, w: 0.18 });
    arched(p, gate, 7, 2.8, 0, 5.2, { seg: fine ? 6 : 2, color: DARK, w: 0.26 });
    if (fine) for (const x of [-5.4, 7.4]) { tower(x, 17.4, 0.8, 16, STONE); onion(x, 17.4, 16, 0.9, LEAD); }
    tower(11.5, 12, 3.8, 17, STONE);
    drum(p, { x: 11.5, z: 12, n, r0: 4.4, r1: 0, y0: 17, y1: 20.4, color: TILE });
    if (fine) for (let k = -2; k <= 2; k++) { const a = k * 0.45; pane(p, line([11.5 + 3.75 * Math.sin(a - 0.12), 12 + 3.75 * Math.cos(a - 0.12)],
      [11.5 + 3.75 * Math.sin(a + 0.12), 12 + 3.75 * Math.cos(a + 0.12)]), 0.45, 0.4, 13, 15, DARK, 0.15); }
    box(p, [-8, 12], [0, 11], [-12, 6], STONE, { top: TILE });
    box(p, [-2, 7], [11, 15], [-9, -1], PALE);
    drum(p, { x: 2.5, z: -5, n: 4, r0: 6.8, r1: 0, y0: 15, y1: 18, color: TILE });

    // cortina merlata e mastio quadrato con le torrette agli angoli
    box(p, [12, 30], [0, 9], [0, 10], GREY, { top: STONE });
    merlons([12, 30], [0, 10], 9, GREY);
    box(p, [16, 23], [9, 14], [1, 8], GREY, { top: STONE });
    merlons([16, 23], [1, 8], 14, GREY);
    box(p, [30, 42], [0, 21], [-9, 5], shade(STONE, 0.93), { top: GREY });
    merlons([30, 42], [-9, 5], 21, GREY);
    for (const f of sides([30, 42], [-9, 5])) for (const u of [-1.6, 1.6]) arched(p, f, f.span / 2 + u, 1.1, 14.5, 18, { seg: fine ? 4 : 2, color: DARK, w: 0.14 });
    for (const x of [31, 41]) for (const z of [-8, 4]) {
      box(p, [x - 1.5, x + 1.5], [19, 25], [z - 1.5, z + 1.5], STONE);
      drum(p, { x, z, n: 4, r0: 2.4, r1: 0, y0: 25, y1: 27.4, color: TILE });
    }
  });
}, { turned: true });
