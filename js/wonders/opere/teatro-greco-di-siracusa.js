// teatro-greco-di-siracusa: la grande conca di gradoni bianchi scavata nella roccia, divisa in nove spicchi, con l'orchestra tonda e le grotte del Ninfeo in cima. La cavea si apre verso +z.
import { box, jitter, line, shade, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const SEAT = "#dcd5c2", RISER = "#aba18c", PATH = "#b9ad92", ROCK = "#c4b79b", DARK = "#352b21", GRASS = "#84914f", SAND = "#c8ab7c";

export default work("teatro-greco-di-siracusa", { larghezza_m: 148, profondita_m: 112, altezza_m: 25, diametro_m: 138.6, orchestra_m: 21.4, cunei: 9, grotte: 3 }, (p, fine, m) => {
  const Z = m.profondita_m / 2, R = m.diametro_m / 2, r0 = m.orchestra_m / 2, cz = -Z + 82, W = m.larghezza_m / 2;
  const open = 100 * Math.PI / 180, seg = fine ? 36 : 12, rows = fine ? 18 : 6, top = 17;
  // punto a distanza r e angolo t dall'asse della cavea (0 = in fondo, verso −z)
  const at = (r, t, y) => [r * Math.sin(t), y, cz - r * Math.cos(t)];
  const inner = r0 + 3, tread = (R - inner) / rows, rise = (top - 1) / rows;
  // le file alte restano solo al centro
  const span = r => (r > 48 ? open * (1 - (r - 48) / (R - 48) * 0.28) : open);
  const ring = (ra, rb, ta, tb, y0, y1, color) => p.quad(at(ra, ta, y0), at(ra, tb, y0), at(rb, tb, y1), at(rb, ta, y1), color);
  for (let i = 0; i < rows; i++) {
    const ra = inner + i * tread, rb = ra + tread, y = 1 + (i + 1) * rise, a = span(ra), half = i === Math.floor(rows / 2);
    for (let k = 0; k < seg; k++) {
      const ta = -a + 2 * a * k / seg, tb = -a + 2 * a * (k + 1) / seg;
      ring(ra, ra, ta, tb, y - rise, y, RISER);
      ring(ra, rb, ta, tb, y, y, half ? PATH : shade(SEAT, 0.95 + jitter(i * 41 + k) * 0.1));
    }
    // le testate della cavea
    for (const t of [-a, a]) p.quad(at(ra, t, 0), at(rb, t, 0), at(rb, t, y), at(ra, t, y), shade(ROCK, 0.85));
  }
  // le scalette fra i cunei
  for (let k = 0; k <= m.cunei; k++) {
    const t = -open + 2 * open * k / m.cunei, d = 0.9;
    for (let i = 0; i < rows; i++) {
      const ra = inner + i * tread, rb = ra + tread, y = 1 + (i + 1) * rise;
      if (Math.abs(t) > span(ra) + 0.01) break;
      const a = Math.max(-span(ra), t - d / ra), b = Math.min(span(ra), t + d / ra);
      ring(ra - 0.15, ra - 0.15, a, b, y - rise, y + 0.08, shade(RISER, 0.62));
      ring(ra, rb, a, b, y + 0.08, y + 0.08, shade(RISER, 0.85));
    }
  }
  // l'orchestra col suo canale e i resti della scena
  for (let k = 0; k < seg; k++) {
    const ta = -Math.PI + k * 2 * Math.PI / seg, tb = ta + 2 * Math.PI / seg;
    p.tri(at(0, 0, 1.05), at(r0, ta, 1.05), at(r0, tb, 1.05), SAND);
    if (Math.abs((ta + tb) / 2) < open) ring(r0, inner, ta, tb, 1, 1, shade(RISER, 0.8));
  }
  box(p, [-30, 30], [0, 1], [cz + 4, Z - 6], PATH, { top: shade(PATH, 1.05) });
  if (fine) for (let k = 0; k < 36; k++) {
    const x = -27 + (k % 9) * 6.6 + jitter(k) * 2, z = cz + 12 + Math.floor(k / 9) * 4.4 + jitter(k + 7) * 1.5;
    box(p, [x, x + 2 + jitter(k * 3) * 2], [1, 1.6 + jitter(k * 5) * 1.2], [z, z + 1.6], shade(ROCK, 0.9 + jitter(k * 2) * 0.15));
  }
  // il colle attorno: dall'orlo della cavea fino a terra, e le testate a prato
  p.land(() => {
    const n = fine ? 30 : 10, edge = t => (Math.abs(t) > open ? inner : R);
    for (let k = 0; k < n; k++) {
      const ta = -open + 2 * open * k / n, tb = -open + 2 * open * (k + 1) / n;
      const ya = 1 + rows * rise * (span(R) >= Math.abs(ta) ? 1 : 0.72), yb = 1 + rows * rise * (span(R) >= Math.abs(tb) ? 1 : 0.72);
      const clip = (r, t) => { const q = at(r, t, 0); return [Math.max(-W, Math.min(W, q[0])), Math.max(-Z, q[2])]; };
      const [ia, ib, oa, ob] = [clip(edge(ta), ta), clip(edge(tb), tb), clip(R + 9, ta), clip(R + 9, tb)];
      const mid = y => y * 0.75;
      p.quad([ia[0], mid(ya), ia[1]], [ib[0], mid(yb), ib[1]], [ob[0], 0, ob[1]], [oa[0], 0, oa[1]], GRASS);
    }
    p.quad([-W, 0.1, Z], [W, 0.1, Z], [W, 0.1, -Z], [-W, 0.1, -Z], "#a59a72");
    for (const s of [-1, 1]) for (let k = 0; k < (fine ? 9 : 2); k++) {
      const x = s * (W - 5 - jitter(k + s) * 6), z = fine ? -8 + k * 7 + jitter(k * 5) * 3 : 5 + k * 35;
      tree(p, [x, 0, z], 7 + jitter(k) * 3, 3, "#4d6a37", fine ? 6 : 4);
    }
  });
  // la parete di roccia in cima, con le grotte del Ninfeo
  const zr = -Z + 7;
  const wall = [[-46, -Z + 22], [-26, -Z + 10], [-10, zr], [10, zr], [26, -Z + 10], [46, -Z + 22]];
  for (let i = 0; i + 1 < wall.length; i++) {
    const f = line(wall[i], wall[i + 1]), h = i === 2 ? m.altezza_m : 22 + jitter(i) * 2;
    p.quad(f(0, 0), f(f.span, 0), f(f.span, h), f(0, h), shade(ROCK, 0.9 + (i % 2) * 0.12));
    p.quad(f(0, h), f(f.span, h), f(f.span, h - 3, -6), f(0, h - 3, -6), GRASS);
  }
  const f = line(wall[2], wall[3]);
  for (let k = 0; k < m.grotte; k++) arched(p, f, 4 + k * 6, 1.9, top + 0.6, top + 2.6, { seg: fine ? 5 : 2, color: DARK, w: 0.15 });
}, { turned: true });
