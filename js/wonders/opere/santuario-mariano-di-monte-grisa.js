// santuario-mariano-di-monte-grisa: la piramide tronca di cemento con le due fronti a maglia di triangoli, i fianchi lisci
// inclinati, la chiesa bassa che sporge davanti e la croce in cima, sul basamento a terrazza. Il bosco è paesaggio. I pezzi
// comuni sono in parts.js.
import { box, cross, faces, jitter, pane, plate, round, shade, tree, woodland, work } from "../parts.js";

const CONCRETE = "#d6cdbb", SIDE = "#c3beb2", HOLE = "#5b5349", PAVE = "#a9a397", DARK = "#3a3530", IRON = "#2f2c2a", GREEN = "#486840";

export default work("santuario-mariano-di-monte-grisa", {
  larghezza_m: 60, profondita_m: 64, chiesa_bassa_m: 17, altezza_m: 49, chiese: 2,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, BASE = 4;

  // tronco di piramide dalla quota y0: mezze misure a, b in basso e c, d in alto, attorno a z = at; le fronti ±z a maglia
  const trunk = (at, y0, high, [a, b], [c, d], rows) => {
    const top = y0 + high, corner = (hx, hz, y) => [[-hx, y, at + hz], [hx, y, at + hz], [hx, y, at - hz], [-hx, y, at - hz]];
    const low = corner(a, b, y0), up = corner(c, d, top);
    for (const k of [1, 3]) p.quad(low[k], low[(k + 1) % 4], up[(k + 1) % 4], up[k], [shade(SIDE, 0.8), shade(SIDE, 0.8), SIDE, SIDE]);
    p.quad(...up, shade(CONCRETE, 1.04));
    for (const s of [1, -1]) {
      // punto della fronte: x in metri, y dal piede, e = sporgenza
      const on = (x, y, e = 0) => [s * x, y0 + y, at + s * (b + (d - b) * y / high + e)];
      const half = y => a + (c - a) * y / high;
      p.quad(on(-a, 0), on(a, 0), on(c, high), on(-c, high), HOLE);
      const h = high / rows, side = 2 * h / Math.sqrt(3), w = 0.42;
      // le tre famiglie di nervature: quelle di piatto e le due a sessanta gradi, tagliate sul trapezio
      for (let j = 0; j <= rows; j++) {
        const y = Math.min(high - 2 * w, Math.max(0, j * h - w));
        p.quad(on(-half(y), y, 0.5), on(half(y), y, 0.5), on(half(y + 2 * w), y + 2 * w, 0.5), on(-half(y + 2 * w), y + 2 * w, 0.5), CONCRETE);
      }
      const lean = 1 / Math.sqrt(3), edge = (a - c) / high, reach = Math.ceil((a + high * lean) / side);
      for (const way of [1, -1]) for (let i = -reach; i <= reach; i++) {
        // la retta x = i·side + way·y·lean, fra le quote in cui sta dentro i due lati inclinati
        const x0 = i * side;
        let from = 0, to = high;
        for (const sgn of [1, -1]) {
          const slope = sgn * way * lean + edge, room = a - sgn * x0;       // sgn·x(y) ≤ half(y)
          if (slope > 1e-6) to = Math.min(to, room / slope); else if (slope < -1e-6) from = Math.max(from, room / slope); else if (room < 0) to = -1;
        }
        if (to - from < 1) continue;
        const q = y => x0 + way * y * lean;
        p.quad(on(q(from) - w, from, 0.35), on(q(from) + w, from, 0.35), on(q(to) + w, to, 0.35), on(q(to) - w, to, 0.35), shade(CONCRETE, way > 0 ? 0.97 : 0.92));
      }
      // i due spigoli
      for (const t of [1, -1]) p.quad(on(t * a, 0, 0.55), on(t * (a - 1.4), 0, 0.55), on(t * (c - 1.4), high, 0.55), on(t * c, high, 0.55), CONCRETE);
    }
  };

  // il basamento a terrazza con le finestre basse
  box(p, [-W, W], [0, BASE], [-D, D], PAVE, { low: shade(PAVE, 0.75) });
  for (const f of faces([-W, W], [-D, D])) for (let k = 0; k < (fine ? 14 : 4); k++) {
    pane(p, f, f.span * (k + 0.5) / (fine ? 14 : 4), fine ? 1.4 : 4, 0.9, 2.8, DARK, 0.1);
  }
  const body = m.altezza_m - BASE - 8;
  trunk(-6, BASE, body, [26, 21], [12, 15], fine ? 8 : 4);                       // la chiesa alta
  trunk(20, BASE, m.chiesa_bassa_m, [21, 9], [13, 5], fine ? 4 : 2);              // la chiesa bassa, davanti
  cross(p, [0, -6 + 14], BASE + body, m.altezza_m, IRON, 2.6, 0.35);

  p.land(() => {
    // pini e lecci del monte attorno alla terrazza
    const n = fine ? 44 : 10;
    for (let k = 0; k < n; k++) {
      const a = (k + jitter(k) * 0.5) / n * Math.PI * 2, r = 0.96 + jitter(k * 7) * 0.08;
      const x = Math.sin(a) * (W + 8) * r, z = Math.cos(a) * (D + 8) * r;
      if (z > D - 2 && Math.abs(x) < 30) continue;                                 // davanti resta il piazzale
      tree(p, [x, 0, z], 8 + jitter(k * 3) * 4, fine ? 3.6 : 5, shade(GREEN, 0.85 + jitter(k * 5) * 0.3), fine ? 6 : 3);
    }
    plate(p, round(W + 16, D + 16, 16), 0.1, woodland(1, 0, 2));
  });
}, { turned: true });
