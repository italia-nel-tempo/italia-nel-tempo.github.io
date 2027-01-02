// palazzina-di-caccia-di-stupinigi: il salone ovale con la cupola verde e il cervo in cima, i quattro bracci a croce di
// Sant'Andrea e le ali curve che chiudono la corte d'onore. La corte guarda il fronte.
import { ball, box, drum, line, moved, pane, plate, round, shade, wall, work } from "../parts.js";

export default work("palazzina-di-caccia-di-stupinigi", {
  larghezza_m: 168, profondita_m: 162, altezza_m: 40, bracci: 4, altezza_salone_m: 23,
}, (p, fine, m) => {
  const CREAM = "#e4dbc4", TRIM = "#f3eee0", COPPER = "#5c8a73", ROOF = "#9a8474", STAG = "#2f4a40", GRAVEL = "#cdb482", LAWN = "#6f8f45";
  const Z0 = -91 + 40;                                      // il centro del salone: il braccio di dietro finisce a −91
  const glass = "#55504a";

  p.within(moved(0, 0, 10), () => {

    // un corpo lungo un tratto, da a a b in pianta, largo 2 × half, alto h: finestre sui due fianchi, balaustra e tetto
    const wing = ([x0, z0], [x1, z1], half, h, floors) => {
      const len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0);
      p.within(moved((x0 + x1) / 2, 0, (z0 + z1) / 2, ry), () => {
        const L = len / 2;
        box(p, [-L, L], [0, h], [-half, half], CREAM, { low: shade(CREAM, 0.82), top: ROOF });
        if (fine) for (const s of [-1, 1]) box(p, [-L, L], [h, h + 1.2], [s * (half - 0.4) - 0.4, s * (half - 0.4) + 0.4], TRIM);
        const sides = [line([-L, half], [L, half]), line([L, -half], [-L, -half])];
        for (const f of sides) {
          const n = Math.max(1, Math.floor(len / (fine ? 6 : 30)));
          for (let k = 0; k < n; k++) for (let j = 0; j < (fine ? floors : 1); j++) {
            const y = fine ? 1.6 + j * (h - 1.6) / floors : h * 0.25;
            pane(p, f, (k + 0.5) * len / n, fine ? 1 : 1.4, y, y + (fine ? (h - 1.6) / floors * 0.58 : h * 0.5), glass, 0.1);
          }
          if (fine) p.quad(f(0, h - 1, 0.3), f(len, h - 1, 0.3), f(len, h, 0.3), f(0, h, 0.3), TRIM);
        }
      });
    };

    // i quattro bracci a croce di Sant'Andrea, col padiglione in testa
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const end = [sx * 31, Z0 + sz * 31];
      wing([sx * 12, Z0 + sz * 12], end, 7, 15, 3);
      box(p, [end[0] - 8, end[0] + 8], [0, 17], [end[1] - 8, end[1] + 8], CREAM, { low: shade(CREAM, 0.82), top: ROOF });
      box(p, [end[0] - 8.6, end[0] + 8.6], [17, 18.2], [end[1] - 8.6, end[1] + 8.6], TRIM, { top: ROOF });
      for (const [f] of [[line([end[0] - 8, end[1] + 8], [end[0] + 8, end[1] + 8])], [line([end[0] + 8, end[1] - 8], [end[0] - 8, end[1] - 8])],
        [line([end[0] + 8, end[1] + 8], [end[0] + 8, end[1] - 8])], [line([end[0] - 8, end[1] - 8], [end[0] - 8, end[1] + 8])]]) {
        for (const u of fine ? [3, 8, 13] : []) for (const y of fine ? [2, 6.6, 11] : [4]) pane(p, f, u, fine ? 1 : 3, y, y + (fine ? 2.8 : 7), glass, 0.1);
      }
    }

    // le ali basse che dalle teste dei bracci davanti si allargano e tornano a chiudere la corte
    const court = [[31, Z0 + 31], [58, -6], [76, 14], [77, 36], [66, 54], [46, 66]];
    for (const s of [-1, 1]) {
      const pts = fine ? court : [court[0], court[2], court[3], court[5]];
      for (let k = 0; k + 1 < pts.length; k++) wing([s * pts[k][0], pts[k][1]], [s * pts[k + 1][0], pts[k + 1][1]], 5, k ? 12 : 10, 2);
      box(p, [s * 46 - 9, s * 46 + 9], [0, 14], [56, 71], CREAM, { low: shade(CREAM, 0.82), top: ROOF });
      box(p, [s * 46 - 9, s * 46 + 9], [14, 15], [56, 71], TRIM, { top: ROOF });
      for (const u of fine ? [4, 9, 14] : [9]) pane(p, line([s * 46 - 9, 71], [s * 46 + 9, 71]), u, 1.2, 2, fine ? 5 : 11, glass, -0.05);
      // le scuderie in fondo al fianco
      wing([s * 76, 14], [s * 84, 14], 5, 10, 2);
    }

    // il salone ovale: il fronte bombato coi finestroni, la balaustra, la cupola di rame a costoloni e il cervo
    const n = fine ? 24 : 10, oval = (rx, rz) => round(rx, rz, n).map(([x, z]) => [x, z + Z0]);
    const ringWall = (rx, rz, y0, y1, color) => {
      const pts = oval(rx, rz);
      pts.forEach((a, k) => wall(p, line(a, pts[(k + 1) % n]), { y0, y1, color, low: shade(color, 0.88) }));
      return pts;
    };
    const drumPts = ringWall(22, 19, 0, m.altezza_salone_m, CREAM);
    drumPts.forEach((a, k) => {
      const f = line(a, drumPts[(k + 1) % n]);
      if (k % (fine ? 2 : 3)) return;
      pane(p, f, f.span / 2, f.span * 0.28, 14, 21, glass, 0.15);
      pane(p, f, f.span / 2, f.span * 0.28, 2, 9, glass, 0.15);
    });
    ringWall(23, 20, m.altezza_salone_m, m.altezza_salone_m + 1.4, TRIM);
    plate(p, oval(23, 20), m.altezza_salone_m + 1.4, shade(COPPER, 0.85));
    // cupola: tre fasce che si chiudono
    const rows = [[18, 24.4], [16, 29], [10.5, 32.4], [4, 33.6]];
    for (let j = 0; j + 1 < rows.length; j++) {
      const [lo, up] = [oval(rows[j][0], rows[j][0] * 0.88), oval(rows[j + 1][0], rows[j + 1][0] * 0.88)];
      for (let k = 0; k < n; k++) {
        const next = (k + 1) % n, c = shade(COPPER, (k % 2 ? 0.86 : 1.04) + j * 0.03);
        p.quad([lo[k][0], rows[j][1], lo[k][1]], [lo[next][0], rows[j][1], lo[next][1]], [up[next][0], rows[j + 1][1], up[next][1]], [up[k][0], rows[j + 1][1], up[k][1]], c);
      }
    }
    plate(p, oval(4, 3.5), 33.6, COPPER);
    if (fine) for (const a of [-0.55, 0, 0.55, Math.PI]) {
      const [x, z] = [15 * Math.sin(a), Z0 + 13.4 * Math.cos(a)];
      box(p, [x - 1.3, x + 1.3], [25, 29], [z - 1.3, z + 1.3], TRIM, { top: COPPER });
      box(p, [x - 0.8, x + 0.8], [25.4, 28.2], [z + (a === Math.PI ? -1.4 : 1.2), z + (a === Math.PI ? -1.2 : 1.4)], glass);
    }
    // il cervo di bronzo, ingrandito: zampe, corpo, collo e palchi
    const y = 33.6;
    for (const dx of [-1.8, 1.6]) box(p, [dx - 0.35, dx + 0.35], [y, y + 1.7], [Z0 - 0.4, Z0 + 0.4], STAG);
    box(p, [-2.4, 2.2], [y + 1.7, y + 3], [Z0 - 0.7, Z0 + 0.7], STAG, { low: STAG });
    box(p, [1.4, 2.4], [y + 3, y + 3.9], [Z0 - 0.4, Z0 + 0.4], STAG, { low: STAG });
    box(p, [1.6, 3.4], [y + 3.6, y + 4.2], [Z0 - 0.4, Z0 + 0.4], STAG, { low: STAG });
    for (const s of [-1, 1]) {
      box(p, [1.5, 1.9], [y + 4.2, m.altezza_m], [Z0 + s * 0.9 - 0.2, Z0 + s * 0.9 + 0.2], STAG, { low: STAG });
      if (fine) box(p, [0.5, 1.5], [m.altezza_m - 0.6, m.altezza_m - 0.2], [Z0 + s * 0.9 - 0.2, Z0 + s * 0.9 + 0.2], STAG, { low: STAG });
    }
    if (fine) for (const [x, z] of oval(22.4, 19.4).filter((_, k) => !(k % 3))) ball(p, [x, m.altezza_salone_m + 1.6, z], 0.8, TRIM, 4);

    // la corte di ghiaia con le aiuole
    p.land(() => {
      const yard = [[-24, -24], [24, -24], [53, -4], [70, 15], [72, 36], [61, 52], [37, 66], [-37, 66], [-61, 52], [-72, 36], [-70, 15], [-53, -4]];
      plate(p, yard, 0.15, GRAVEL);
      for (const s of [-1, 1]) for (const [x0, x1, z0, z1] of fine ? [[5, 30, -10, 20], [5, 30, 27, 52], [38, 60, 8, 40]] : [[5, 58, -6, 50]]) {
        box(p, [Math.min(s * x0, s * x1), Math.max(s * x0, s * x1)], [0.15, 0.7], [z0, z1], LAWN, { top: shade(LAWN, 1.12) });
      }
    });
  });
}, { turned: true });
