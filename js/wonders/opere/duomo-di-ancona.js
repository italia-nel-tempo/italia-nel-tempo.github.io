// duomo-di-ancona: San Ciriaco, la croce greca romanica di pietra bianca coi tetti rossi, la cupola a dodici spicchi al
// centro, il portico coi leoni sulla facciata e il campanile staccato.
import { box, disc, dome, drum, line, pane, pointed, shade, slab, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#d5d0c2", WHITE = "#e8e4d8", TILE = "#b5664c", COPPER = "#6aa38f", DARK = "#3c322a", PINK = "#b9735f";

export default work("duomo-di-ancona", {
  larghezza_m: 64.9, profondita_m: 65, altezza_m: 28, bracci: 4, spicchi_cupola: 12, leoni: 2,
}, (p, fine, m) => {
  const cx = -10.95, cz = -3.5, low = c => shade(c, 0.74), seg = fine ? 8 : 2;

  // un braccio, disegnato verso +z da quanto parte dal centro fino a end, poi girato di quarti
  const arm = (turn, end, facade) => {
    const c = [1, 0, -1, 0][turn], s = [0, 1, 0, -1][turn];
    p.within(([x, y, z]) => [x * c + z * s + cx, y, -x * s + z * c + cz], () => {
      // la navata di mezzo con la sua fronte a capanna
      slab(p, { outline: [[-4.3, 0], [4.3, 0], [4.3, 13.5], [0, 16.4], [-4.3, 13.5]], z: [end - 0.8, end], color: y => shade(STONE, 0.8 + 0.2 * Math.min(1, y / 9)), reveal: shade(STONE, 0.8) });
      for (const x of [-4.3, 4.3]) {
        const f = x > 0 ? line([x, end], [x, 0]) : line([x, 0], [x, end]);
        p.quad(f(0, 0), f(f.span, 0), f(f.span, 13.5), f(0, 13.5), [low(STONE), low(STONE), STONE, STONE]);
        if (fine) for (let i = 0; i < f.span / 1.6 - 1; i++) arched(p, f, 0.9 + i * 1.6, 0.5, 12.2, 12.6, { seg: 3, color: shade(STONE, 0.6), w: 0.12 });
        if (fine) for (let i = 0; i < 3; i++) arched(p, f, 6 + i * 5, 0.45, 10.2, 11, { seg: 3, color: DARK });
      }
      for (const x of [-4.8, 4.8]) p.quad([x, 13.4, end], [0, 16.6, end], [0, 16.6, 0], [x, 13.4, 0], [shade(TILE, 0.86), TILE, TILE, shade(TILE, 0.86)]);
      // le navatelle, col tetto a una falda
      for (const k of [-1, 1]) {
        const a = k * 4.3, b = k * 8.6, e = end - 0.6;
        const f = k > 0 ? line([b, e], [b, 4]) : line([b, 4], [b, e]);
        p.quad(f(0, 0), f(f.span, 0), f(f.span, 8.5), f(0, 8.5), [low(STONE), low(STONE), STONE, STONE]);
        if (fine) for (let i = 0; i < f.span / 1.6 - 1; i++) arched(p, f, 0.9 + i * 1.6, 0.5, 7.2, 7.6, { seg: 3, color: shade(STONE, 0.6), w: 0.12 });
        if (fine) for (let i = 0; i < 2; i++) arched(p, f, 4 + i * 6, 0.5, 3.2, 5, { seg: 4, color: DARK });
        const front = k > 0 ? [[a, 0], [b, 0], [b, 8.5], [a, 11.2]] : [[b, 0], [a, 0], [a, 11.2], [b, 8.5]];
        slab(p, { outline: front, z: [e - 0.6, e], color: y => shade(STONE, 0.8 + 0.2 * Math.min(1, y / 9)), reveal: shade(STONE, 0.8) });
        p.quad([a, 11.4, e], [b + k * 0.4, 8.5, e], [b + k * 0.4, 8.5, 4], [a, 11.4, 4], [TILE, shade(TILE, 0.84), shade(TILE, 0.84), TILE]);
      }
      if (facade) facade(line([-8.6, end], [8.6, end]), end);
    });
  };
  // l'abside tonda in testa ai bracci del transetto
  const apse = f => { for (const s of [-1, 1]) {
    const x = cx + s * 17.4;
    drum(p, { x, z: cz, n: fine ? 14 : 8, r0: 4.1, y0: 0, y1: 9.5, color: STONE, low: low(STONE), top: null });
    drum(p, { x, z: cz, n: fine ? 14 : 8, r0: 4.1, r1: 0, y0: 9.5, y1: 12, color: TILE, top: null });
  } };

  arm(0, 22, (f, z) => {
    const u = f.span / 2;
    disc(p, f, u, 11.6, 1.9, DARK, 0.15, fine ? 16 : 8);
    // il portico: arco strombato, timpano e le due colonne sui leoni
    arched(p, f, u, 3.6, 0, 5.2, { seg, color: shade(PINK, 1.15), w: 0.2 });
    arched(p, f, u, 2.6, 0, 5, { seg, color: shade(STONE, 0.72), w: 0.3 });
    arched(p, f, u, 1.5, 1.2, 4, { seg, color: DARK, w: 0.4 });
    for (const x of [-3.9, 3.9]) {
      box(p, [x - 0.75, x + 0.75], [1.2, 2.5], [z + 1.8, z + 3.6], PINK, { low: low(PINK) });
      if (fine) box(p, [x - 0.5, x + 0.5], [2.5, 3], [z + 3, z + 3.7], PINK);
      box(p, [x - 0.35, x + 0.35], [2.5, 6], [z + 2.2, z + 2.9], PINK);
    }
    slab(p, { outline: [[-4.4, 6], [-3, 6], [-2.1, 8.2], [0, 9], [2.1, 8.2], [3, 6], [4.4, 6], [4.4, 7.4], [0, 10.4], [-4.4, 7.4]], z: [z + 2, z + 3.2], color: WHITE, reveal: shade(WHITE, 0.72) });
    for (const x of [-4.6, 4.6]) p.quad([x, 7.5, z + 3.3], [0, 10.7, z + 3.3], [0, 10.7, z], [x, 7.5, z], TILE);
    for (let i = 0; i < (fine ? 4 : 2); i++) box(p, [-6.5 + i * 0.5, 6.5 - i * 0.5], [0, 1.2 * (i + 1) / (fine ? 4 : 2)], [z, z + 7 - i * (fine ? 1 : 2)], WHITE, { low: shade(STONE, 0.8) });
    for (const x of [-6.4, 6.4]) arched(p, f, u + x, 0.5, 3.4, 5.6, { seg: 3, color: DARK });
  });
  arm(1, 17.4, null);
  arm(2, 29, null);
  arm(3, 17.4, null);
  apse();

  // il tamburo a dodici lati e la cupola verde di rame con la lanterna
  drum(p, { x: cx, z: cz, n: 12, r0: 5.9, y0: 11, y1: 18, color: STONE, low: low(STONE), top: null });
  drum(p, { x: cx, z: cz, n: 12, r0: 6.3, y0: 18, y1: 18.8, color: WHITE, top: WHITE });
  dome(p, { x: cx, z: cz, y: 18.8, n: 12, profile: pointed(5.6, 0.9, 6.4, 0.12, fine ? 6 : 3), panel: COPPER, rib: fine ? shade(COPPER, 1.15) : null, width: 0.35, out: 0.15, flat: true });
  drum(p, { x: cx, z: cz, n: 8, r0: 0.9, y0: 25.2, y1: 26.6, color: COPPER, top: null });
  drum(p, { x: cx, z: cz, n: 8, r0: 1.1, r1: 0, y0: 26.6, y1: m.altezza_m, color: shade(COPPER, 0.86), top: null });

  // il campanile staccato
  const bx = cx + 39.4, bz = cz + 32, h = 4;
  box(p, [bx - h, bx + h], [0, 21], [bz - h, bz + h], "#d2cdbd", { low: low(STONE), top: STONE });
  for (const y of [15.5, 20.6]) box(p, [bx - h - 0.35, bx + h + 0.35], [y, y + 0.6], [bz - h - 0.35, bz + h + 0.35], WHITE);
  for (const [a, b] of [[[-h, h], [h, h]], [[h, h], [h, -h]], [[h, -h], [-h, -h]], [[-h, -h], [-h, h]]]) {
    const f = line([bx + a[0], bz + a[1]], [bx + b[0], bz + b[1]]);
    for (const u of [-1.6, 1.6]) {
      arched(p, f, h + u, 0.85, 17, 19, { seg: fine ? 5 : 2, color: DARK, w: 0.1 });
      if (fine) arched(p, f, h + u, 0.6, 12.5, 14.2, { seg: 4, color: DARK });
    }
  }
  drum(p, { x: bx, z: bz, n: 8, r0: 3.4, y0: 21.5, y1: 23, color: "#d9c9a4", top: null });
  const bulb = fine ? [[3.6, 23], [3.2, 24.6], [2.1, 25.8], [0.5, 26.4]] : [[3.6, 23], [2.5, 25.5], [0.5, 26.4]];
  for (let k = 0; k + 1 < bulb.length; k++) drum(p, { x: bx, z: bz, n: 10, r0: bulb[k][0], r1: bulb[k + 1][0], y0: bulb[k][1], y1: bulb[k + 1][1], color: "#b4573f", top: null });
  drum(p, { x: bx, z: bz, n: 4, r0: 0.5, r1: 0, y0: 26.4, y1: 27.4, color: WHITE, top: null });
}, { turned: true });
