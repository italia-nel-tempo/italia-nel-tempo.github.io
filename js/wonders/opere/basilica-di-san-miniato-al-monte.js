// basilica-di-san-miniato-al-monte: la facciata di marmo bianco a disegni verdi, cinque arcate in basso, il mosaico d'oro
// e il timpano; di fianco il campanile tozzo di pietra bruna. Le regole di WORKS (works.js).
import { TILE, box, cross, disc, drum, faces, hall, line, moved, pane, shade, wall, work } from "../parts.js";
import { apse, arched, mass, rake } from "../parts-chiese.js";

export default work("basilica-di-san-miniato-al-monte", {
  lunghezza_m: 54.9, larghezza_m: 29.3, facciata_m: 22, altezza_m: 28, altezza_facciata_m: 21, arcate_facciata: 5, campanili: 1,
}, (p, fine, m) => {
  const WHITE = "#efece2", GREEN = "#3f5a4c", GOLD = "#d2a845", STONE = "#a58a68", BROWN = "#8d7054", DARK = "#33281f", ROOF = "#a9705a";
  const Z = m.lunghezza_m / 2, W = m.facciata_m / 2, H = m.altezza_facciata_m, cx = 3.65, C = 6.6, front = Z - 0.5;
  const LOW = 9.4, SIDE = 11.2, MID = 13.6, EAVE = H - 3.4;

  p.within(moved(cx, 0, 0), () => {
    // --- facciata ------------------------------------------------------------------------------------------------------
    mass(p, [[-W, 0], [W, 0], [W, SIDE], [C, MID], [C, EAVE], [0, H - 0.25], [-C, EAVE], [-C, MID], [-W, SIDE]], [front - 2.5, front], WHITE, { fade: 5 });
    const f = line([-W, front], [W, front]);
    const bar = (u0, u1, y0, y1, w = 0.08, color = GREEN) => p.quad(f(W + u0, y0, w), f(W + u1, y0, w), f(W + u1, y1, w), f(W + u0, y1, w), color);
    const panel = (u, half, y0, y1, e = 0.22, w = 0.1) => {
      bar(u - half, u + half, y0, y1, w);
      bar(u - half + e, u + half - e, y0 + e, y1 - e, w + 0.06, WHITE);
    };
    // le cinque arcate cieche con le colonne; tre porte
    const step = 2 * W / m.arcate_facciata;
    for (let k = 0; k < m.arcate_facciata; k++) {
      const u = -W + (k + 0.5) * step, half = step * 0.44, door = k % 2 === 0;
      arched(p, f, W + u, half, 0.4, 6, { seg: fine ? 8 : 3, color: GREEN, w: 0.12 });
      arched(p, f, W + u, half - 0.42, 0.4, 6, { seg: fine ? 8 : 3, color: WHITE, w: 0.18 });
      if (door) bar(u - 0.75, u + 0.75, 0, 4.2, 0.24, DARK);
      else if (fine) panel(u, 1.1, 1, 5.4, 0.22, 0.24);
    }
    for (let k = 0; k <= m.arcate_facciata; k++) {
      const u = Math.max(-W + 0.35, Math.min(W - 0.35, -W + k * step));
      box(p, [u - 0.3, u + 0.3], [0, 6], [front, front + 0.5], shade(WHITE, 0.9));
    }
    bar(-W, W, LOW - 0.35, LOW, 0.2);
    box(p, [-W, W], [LOW, LOW + 0.6], [front - 0.2, front + 0.5], WHITE, { low: GREEN });
    // il piano alto: quattro lesene verdi, la finestra col suo timpanetto, il mosaico e le due ruote
    for (const u of [-C + 0.3, -2.5, 2.5, C - 0.3]) bar(u - 0.28, u + 0.28, LOW + 0.6, EAVE - 0.3, 0.14);
    bar(-2.1, 2.1, 13.6, EAVE - 0.3, 0.16, GOLD);
    if (fine) bar(-0.55, 0.55, 14.1, 16.4, 0.22, shade(GREEN, 1.1));
    bar(-1.1, 1.1, 10.5, 13.3, 0.16);
    bar(-0.65, 0.65, 10.8, 12.8, 0.24, DARK);
    for (const s of [-1, 1]) {
      panel(s * 4.4, 1.6, 10.4, 13.1);
      disc(p, f, W + s * 4.4, 15.4, 1.5, GREEN, 0.12, fine ? 14 : 6);
      disc(p, f, W + s * 4.4, 15.4, 1, WHITE, 0.18, fine ? 12 : 6);
      disc(p, f, W + s * 4.4, 15.4, 0.4, DARK, 0.24, 6);
      // le mezze falde col disegno a losanghe
      const a = W - 0.9, b = C + 0.5;
      p.tri(f(W + s * a, LOW + 0.9, 0.1), f(W + s * b, LOW + 0.9, 0.1), f(W + s * b, MID - 0.6, 0.1), GREEN);
      p.tri(f(W + s * (a - 1.1), LOW + 1.15, 0.16), f(W + s * (b + 0.25), LOW + 1.15, 0.16), f(W + s * (b + 0.25), MID - 1, 0.16), WHITE);
      if (fine) for (const u of [C + 1.4, C + 2.6]) {
        const y = LOW + 1.9;
        p.quad(f(W + s * u - 0.4, y, 0.22), f(W + s * u, y - 0.6, 0.22), f(W + s * u + 0.4, y, 0.22), f(W + s * u, y + 0.6, 0.22), GREEN);
      }
    }
    // cornice con le archeggiature e il timpano
    box(p, [-C, C], [EAVE - 0.35, EAVE], [front - 0.2, front + 0.4], WHITE, { low: GREEN });
    if (fine) for (let k = 0; k < 9; k++) arched(p, f, W - C + (k + 0.5) * 2 * C / 9, 0.45, EAVE + 0.2, EAVE + 0.8, { seg: 3, color: GREEN, w: 0.1 });
    p.tri(f(W - 2.6, EAVE + 1.45, 0.14), f(W + 2.6, EAVE + 1.45, 0.14), f(W, H - 0.9, 0.14), GREEN);
    p.tri(f(W - 1.7, EAVE + 1.65, 0.2), f(W + 1.7, EAVE + 1.65, 0.2), f(W, H - 1.25, 0.2), WHITE);
    for (const [a, b] of [[[-C, EAVE], [0, H]], [[0, H], [C, EAVE]], [[-W, SIDE], [-C, MID]], [[C, MID], [W, SIDE]]]) {
      rake(p, a, b, 0.6, [front - 2.5, Z], WHITE, fine);
      rake(p, [a[0], a[1] - 0.6], [b[0], b[1] - 0.6], 0.3, [front - 0.2, front + 0.3], GREEN, false);
    }
    cross(p, [0, front - 0.6], H - 0.3, H + 1.8, DARK, 0.6, 0.18);

    // --- navata, navatelle e abside -------------------------------------------------------------------------------------
    const back = -Z + 5;
    hall(p, [-C + 0.2, C - 0.2], [back, front - 2.5], [0, EAVE - 0.4, H - 0.9], { axis: "z", color: STONE, tile: ROOF, over: 0.3 });
    for (const s of [-1, 1]) {
      box(p, s < 0 ? [-W + 0.2, -C + 0.2] : [C - 0.2, W - 0.2], [0, SIDE - 0.6], [back, front - 2.5], STONE, { low: shade(STONE, 0.72), top: null });
      p.quad([s * (W - 0.1), SIDE - 0.6, back], [s * (W - 0.1), SIDE - 0.6, front - 2.5], [s * (C - 0.2), MID - 0.5, front - 2.5], [s * (C - 0.2), MID - 0.5, back], ROOF);
      p.tri([s * (W - 0.2), SIDE - 0.6, back], [s * (C - 0.2), SIDE - 0.6, back], [s * (C - 0.2), MID - 0.5, back], shade(STONE, 0.9));
      if (!fine) continue;
      for (const [x, y0, y1] of [[W - 0.2, 4, 7], [C - 0.2, 14.4, 16.2]]) {
        const g = s > 0 ? line([x, front - 2.5], [x, back]) : line([-x, back], [-x, front - 2.5]);
        for (let k = 0; k < 7; k++) arched(p, g, (k + 0.5) * g.span / 7, 0.55, y0, y1, { seg: 3, color: DARK });
      }
    }
    p.within(([a, b, c]) => [-a, b, -(c + Z - 2.5)], () => apse(p, { w: 12, d: 5, h: 17, color: STONE, trim: shade(STONE, 1.15), tile: ROOF, fine }));
  });

  // --- il campanile ------------------------------------------------------------------------------------------------------
  const tx = -10.9, tz = -13.7, R = 3.75, T = m.altezza_m;
  box(p, [tx - R, tx + R], [0, T - 1.6], [tz - R, tz + R], BROWN, { low: shade(BROWN, 0.72), top: null });
  for (const y of [15, T - 8.4]) box(p, [tx - R - 0.15, tx + R + 0.15], [y, y + 0.5], [tz - R - 0.15, tz + R + 0.15], shade(BROWN, 1.25));
  box(p, [tx - R, tx + R], [T - 1.6, T], [tz - R, tz + R], shade(BROWN, 1.18), { low: shade(BROWN, 0.6), top: shade(ROOF, 0.85) });
  for (const f of faces([tx - R, tx + R], [tz - R, tz + R])) {
    const mid = f.span / 2;
    arched(p, f, mid, 1.9, 15.8, 19, { seg: fine ? 6 : 2, color: shade(BROWN, 0.72) });
    for (const s of [-1, 1]) arched(p, f, mid + s * 0.75, 0.55, 15.8, 18.6, { seg: fine ? 4 : 2, color: DARK, w: 0.16 });
    disc(p, f, mid, T - 4.6, 1.5, shade(BROWN, 0.66), 0.1, fine ? 10 : 6);
    if (fine) disc(p, f, mid, T - 4.6, 0.8, DARK, 0.18, 8);
  }
}, { turned: true });
