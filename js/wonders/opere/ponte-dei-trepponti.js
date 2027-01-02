// ponte-dei-trepponti: a Comacchio, cinque scalinate di mattoni che salgono a un unico piano sopra i canali, le due torrette col
// tetto di coppi e i pilastrini a punta. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono in parts.js.
import { box, ball, bow, drum, jitter, line, pane, plate, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("ponte-dei-trepponti", {
  larghezza_m: 29.5, profondita_m: 38.3, altezza_m: 13, scalinate: 5, archi: 5, torrette: 2,
}, (p, fine, m) => {
  const BRICK = "#b26f52", OLD = "#96604a", CAP = "#ded6c6", STEP = "#b9947c", WATERS = "#466b72", QUAY = "#b7aa97", TILE = "#a65f45", DARK = "#3a2b23";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, DECK = 5.6, CX = 11.5, CZ = 16.8;   // gli angoli smussati: il terreno non va più in là dei piedi delle scalinate

  // i canali e le rive selciate
  p.land(() => {
    plate(p, [[-X, CZ], [-CX, Z], [CX, Z], [X, CZ], [X, -CZ], [CX, -Z], [-CX, -Z], [-X, -CZ]], 0.3, WATERS);
    for (const [x, z] of [[[-X, -10.4], [2, CZ]], [[12.6, X], [-1, CZ]], [[-X, -X + 2.4], [-CZ, 2]], [[-4.4, 5], [-Z, -Z + 0.8]]]) {
      box(p, x, [0, 0.9], z, QUAY, { top: shade(QUAY, 1.08) });
    }
  });

  // il piano: un giro di cinque lati ad arco fra le cinque scalinate
  const deck = [[-7.5, 7.8], [-3.8, 8.5], [5.8, 6.8], [9, 5.8], [11.4, -0.8], [11.6, -2.2], [8.3, -1.8], [2.3, -3.7], [-0.2, -3.1], [-7.1, -0.8], [-9.8, 0.2]];
  plate(p, deck, DECK, STEP);
  const seg = fine ? 8 : 4;
  for (let k = 0; k < deck.length; k++) {
    const a = deck[k], b = deck[(k + 1) % deck.length], f = line(a, b), arch = f.span > 5;
    if (!arch) { p.quad(f(0, 0), f(f.span, 0), f(f.span, DECK), f(0, DECK), BRICK); continue; }
    const half = Math.min(f.span * 0.4, 3.6), mid = f.span / 2, edge = bow(mid, half, 1.4, 2.9, seg);
    for (const w of [0, -0.7]) {
      const c = w ? shade(BRICK, 0.7) : BRICK;
      for (const [s, t] of [[0, mid - half], [mid + half, f.span]]) p.quad(f(s, 0, w), f(t, 0, w), f(t, DECK, w), f(s, DECK, w), c);
      for (let i = 0; i < seg; i++) p.quad(f(...edge[i], w), f(...edge[i + 1], w), f(edge[i + 1][0], DECK, w), f(edge[i][0], DECK, w), c);
    }
    const rim = [[mid - half, 0], ...edge, [mid + half, 0]];
    for (let i = 0; i + 1 < rim.length; i++) p.quad(f(...rim[i]), f(...rim[i + 1]), f(...rim[i + 1], -0.7), f(...rim[i], -0.7), OLD);
    // ghiera dell'arco e parapetto col filo di pietra
    for (let i = 0; i < seg; i++) {
      const up = ([u, y]) => f(mid + (u - mid) * 1.14, 1.4 + (y - 1.4) * 1.18, 0.1);
      p.quad(f(...edge[i], 0.1), f(...edge[i + 1], 0.1), up(edge[i + 1]), up(edge[i]), shade(BRICK, 1.22));
    }
    p.quad(f(0, DECK, 0.05), f(f.span, DECK, 0.05), f(f.span, DECK + 0.9, 0.05), f(0, DECK + 0.9, 0.05), OLD);
    p.quad(f(0, DECK + 0.9, 0.2), f(f.span, DECK + 0.9, 0.2), f(f.span, DECK + 1.15, 0.2), f(0, DECK + 1.15, 0.2), CAP);
  }

  // le scalinate: gradini fra due spallette che scendono, col filo di pietra; [capo sinistro, capo destro, piede sinistro, piede destro]
  const flights = [
    [[5.8, 6.8], [9, 5.8], [9.7, 17.8], [13, 16.7]], [[-7.5, 7.8], [-3.8, 8.5], [-9.8, 18.2], [-6.7, 19.1]],
    [[-9.8, 0.2], [-7.6, -2.1], [-14.75, -14.3], [-11, -15.4]], [[-5.2, -2.6], [0.6, -3.4], [-4.4, -18], [3.9, -Z]],
    [[8.3, -1.8], [11.6, -2.2], [11.5, -17.4], [14.75, -16.8]],
  ];
  const steps = fine ? 12 : 4;
  for (const [tl, tr, bl, br] of flights) {
    const go = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const at = ([x, z], y) => [x, y, z];
    const high = t => DECK - (DECK - 0.9) * t;
    for (let i = 0; i < steps; i++) {
      const [a, b] = [i / steps, (i + 1) / steps], y = high(a + (b - a) * 0.5);
      const [l0, r0, l1, r1] = [go(tl, bl, a), go(tr, br, a), go(tl, bl, b), go(tr, br, b)];
      const tone = shade(STEP, i % 2 ? 0.92 : 1.06);
      p.quad(at(l0, y), at(r0, y), at(r1, y), at(l1, y), tone);
      p.quad(at(l1, y - (DECK - 0.9) / steps), at(r1, y - (DECK - 0.9) / steps), at(r1, y), at(l1, y), shade(STEP, 0.66));
    }
    for (const [top, foot] of [[tl, bl], [tr, br]]) {
      p.quad(at(top, 0), at(foot, 0), at(foot, high(1) + 0.9), at(top, DECK + 0.9), BRICK);
      const [t2, f2] = [[top[0] * 0.999, top[1]], [foot[0], foot[1]]];
      p.quad(at(t2, DECK + 0.9), at(f2, high(1) + 0.9), at(f2, high(1) + 1.3), at(t2, DECK + 1.3), CAP);
    }
    p.quad(at(bl, 0), at(br, 0), at(br, high(1)), at(bl, high(1)), OLD);
  }

  // i pilastrini a punta agli angoli del piano
  for (const [x, z] of [[-7.3, 7.4], [-3.8, 7.9], [5.6, 6.3], [8.6, 5.4], [-9.2, 0.1], [10.9, -1.4]]) {
    box(p, [x - 0.5, x + 0.5], [DECK, 9.6], [z - 0.5, z + 0.5], shade(BRICK, 1.06), { top: null });
    box(p, [x - 0.65, x + 0.65], [9.6, 10], [z - 0.65, z + 0.65], CAP);
    drum(p, { x, z, n: 4, r0: 0.75, r1: 0, y0: 10, y1: 10.9, color: CAP });
    if (fine) ball(p, [x, 11, z], 0.3, CAP, 5);
  }

  // le torrette: porta ad arco, lapide e tetto di coppi
  for (const [x, z] of [[-5.6, -0.8], [7, -0.8]]) {
    const r = 1.8;
    box(p, [x - r, x + r], [DECK, 11.2], [z - r, z + r], shade(BRICK, 0.95 + jitter(x) * 0.08), { top: null });
    box(p, [x - r - 0.3, x + r + 0.3], [11.2, 11.6], [z - r - 0.3, z + r + 0.3], CAP);
    drum(p, { x, z, n: 4, r0: (r + 0.35) * Math.SQRT2, r1: 0, y0: 11.6, y1: m.altezza_m, color: TILE });
    const f = line([x - r, z + r], [x + r, z + r]);
    arched(p, f, r, 0.7, DECK, DECK + 1.6, { seg: fine ? 5 : 2, color: DARK });
    pane(p, f, r, 0.8, 8.8, 9.8, CAP, 0.1);
  }
}, { turned: true });
