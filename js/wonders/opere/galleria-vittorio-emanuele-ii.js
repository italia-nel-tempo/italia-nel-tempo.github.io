// galleria-vittorio-emanuele-ii: la croce di volte di vetro e ferro con la cupola al centro, fra quattro isolati di pietra
// chiara, e il grande arco di trionfo sulla piazza del Duomo. Le regole di WORKS (works.js).
import { TILE, arc, box, drum, faces, jitter, line, moved, pane, plate, pointed, dome, prism, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("galleria-vittorio-emanuele-ii", {
  larghezza_m: 105, lunghezza_m: 196, altezza_m: 47, larghezza_bracci_m: 14.5, diametro_cupola_m: 39, altezza_arco_m: 37, bracci: 4,
}, (p, fine, m) => {
  const STONE = "#dcc7a0", WARM = "#cfa98a", TRIM = "#eee3c8", DARK = "#3b2e26", GLASS = "#8d9ea6", RIB = "#d5dcdc", PAVE = "#b9a78c", GREY = "#8a857e";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, A = m.larghezza_bracci_m / 2, O = 18.3, H = 27, seg = fine ? 4 : 2;

  // --- il pavimento a croce e l'ottagono --------------------------------------------------------------------------------
  p.quad([-A, 0.2, Z], [A, 0.2, Z], [A, 0.2, -Z], [-A, 0.2, -Z], PAVE);
  p.quad([-X, 0.25, A], [X, 0.25, A], [X, 0.25, -A], [-X, 0.25, -A], PAVE);

  // --- i quattro isolati, con l'angolo tagliato sull'ottagono ------------------------------------------------------------
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const color = sx * sz > 0 ? STONE : shade(WARM, 1.08), far = Z - 2;
    const pts = [[A, O], [O, A], [X, A], [X, far], [A, far]].map(([x, z]) => [sx * x, sz * z]);
    if (sx * sz < 0) pts.reverse();
    prism(p, pts, 0, H, { color, low: shade(color, 0.76), top: null });
    // tetto di coppi che sale verso l'interno dell'isolato
    const inner = [[A + 5, O + 4], [O + 4, A + 6], [X - 7, A + 6], [X - 7, far - 7], [A + 5, far - 7]].map(([x, z]) => [sx * x, sz * z]);
    if (sx * sz < 0) inner.reverse();
    pts.forEach(([x, z], k) => {
      const j = (k + 1) % pts.length;
      p.quad([x, H, z], [pts[j][0], H, pts[j][1]], [inner[j][0], H + 3.5, inner[j][1]], [inner[k][0], H + 3.5, inner[k][1]], shade(TILE, 0.92 + 0.08 * (k % 2)));
    });
    plate(p, inner, H + 3.5, shade(GREY, 1.1));
    // le finestre in fila e i portici a terra, su tutti i lati
    pts.forEach((a, k) => {
      const b = pts[(k + 1) % pts.length], one = line(a, b), other = line(b, a);
      // il fronte guarda fuori dall'isolato
      const mid = one(one.span / 2, 0, 1), centre = [sx * (X + A) / 2, sz * (far + O) / 2];
      const f = Math.hypot(mid[0] - centre[0], mid[2] - centre[1]) > Math.hypot(other(other.span / 2, 0, 1)[0] - centre[0], other(other.span / 2, 0, 1)[2] - centre[1]) ? one : other;
      const n = Math.max(1, Math.round(f.span / (fine ? 7.5 : 30)));
      pane(p, f, f.span / 2, f.span / 2, H - 1.6, H - 0.4, TRIM, 0.14);
      // da lontano bastano la fascia scura dei portici e quella delle finestre
      if (!fine) { for (const [lo, hi] of [[0, 6.6], [13.2, 24.4]]) pane(p, f, f.span / 2, f.span / 2 - 2, lo, hi, shade(color, 0.6), 0.1); return; }
      for (const y of [11.4, 19]) pane(p, f, f.span / 2, f.span / 2, y, y + 0.7, TRIM, 0.14);
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) * f.span / n;
        arched(p, f, u, f.span / n * 0.32, 0, 6.6, { seg: 3, color: DARK, w: 0.1 });
        pane(p, f, u, 1.1, 13.2, 17.4, DARK, 0.1);
        pane(p, f, u, 1.1, 20.8, 24.4, DARK, 0.1);
      }
    });
  }

  // --- le quattro volte di vetro sui bracci ------------------------------------------------------------------------------
  const y0 = H + 0.6, rise = 6.4, ring = arc(-A - 0.8, A + 0.8, y0, rise, fine ? 6 : 3);
  const arm = (ry, from, to) => p.within(moved(0, 0, 0, ry), () => {
    for (let i = 0; i + 1 < ring.length; i++) {
      const [a, b] = [ring[i], ring[i + 1]];
      p.quad([...a, from], [...b, from], [...b, to], [...a, to], shade(GLASS, 0.84 + 0.3 * (b[1] - y0) / rise));
      p.tri([...a, to], [...b, to], [0, y0, to], shade(GLASS, 0.75));
    }
    const bays = fine ? Math.round((to - from) / 6) : 0;
    for (let k = 1; k < bays; k++) for (let i = 0; i + 1 < ring.length; i++) {
      const [a, b] = [ring[i], ring[i + 1]], z = from + k * (to - from) / bays;
      p.quad([a[0], a[1] + 0.15, z - 0.35], [b[0], b[1] + 0.15, z - 0.35], [b[0], b[1] + 0.15, z + 0.35], [a[0], a[1] + 0.15, z + 0.35], RIB);
    }
    if (fine) p.quad([-0.6, y0 + rise + 0.2, from], [0.6, y0 + rise + 0.2, from], [0.6, y0 + rise + 0.2, to], [-0.6, y0 + rise + 0.2, to], RIB);
  });
  [[0, Z - 4], [Math.PI / 2, X], [Math.PI, Z - 2], [-Math.PI / 2, X]].slice(0, m.bracci).forEach(([ry, to]) => arm(ry, O - 1, to));

  // --- la cupola sull'ottagono, con la lanterna ---------------------------------------------------------------------------
  const R = m.diametro_cupola_m / 2, n = fine ? 16 : 8;
  drum(p, { n: 8, r0: R, y0: H, y1: 33, color: TRIM, low: STONE, top: GREY });
  dome(p, { y: 33, n, profile: pointed(R - 0.6, 4.4, 9.4, 0, fine ? 5 : 2), panel: GLASS, rib: fine ? RIB : null, width: 0.6, out: 0.15, flat: true });
  drum(p, { n: 8, r0: 4.2, y0: 42.2, y1: 44.4, color: RIB, low: GREY, top: null });
  drum(p, { n: 8, r0: 5.4, r1: 0, y0: 44.4, y1: m.altezza_m, color: GLASS, low: shade(GLASS, 0.8) });

  // --- l'arco di trionfo sulla piazza del Duomo, e l'ingresso dalla parte della Scala -------------------------------------
  const gate = (ry, z, half, h, deep) => p.within(moved(0, 0, 0, ry), () => {
    const hole = 7.4, spring = h * 0.5, zs = [z - deep, z];
    for (const s of [-1, 1]) box(p, s < 0 ? [-half, -hole] : [hole, half], [0, h - 7], zs, TRIM, { low: shade(STONE, 0.86), top: null });
    // il pieno sopra l'arco, sagomato sul vano
    const curve = arc(-hole, hole, spring, hole, fine ? 8 : 4);
    for (let i = 0; i + 1 < curve.length; i++) {
      const [a, b] = [curve[i], curve[i + 1]];
      p.quad([...a, z], [...b, z], [b[0], h - 7, z], [a[0], h - 7, z], TRIM);
      p.quad([...a, z], [...b, z], [...b, z - deep], [...a, z - deep], shade(STONE, 0.62));
    }
    box(p, [-half - 0.8, half + 0.8], [h - 7, h - 5.4], [z - deep, z + 0.8], TRIM, { low: shade(STONE, 0.8), top: STONE });
    box(p, [-half + 1.5, half - 1.5], [h - 5.4, h], [z - deep + 0.5, z - 0.5], STONE, { top: TRIM });
    const f = line([-half, z], [half, z]);
    pane(p, f, half, 6, h - 4, h - 1.6, shade(STONE, 0.78), 0.6);
    for (const s of [-1, 1]) {
      const u = half + s * (hole + half) / 2;
      arched(p, f, u, 2.4, 0, 10, { seg, color: DARK, w: 0.1 });
      arched(p, f, u, 2.4, 15.5, h - 13, { seg, color: DARK, w: 0.1 });
      for (const q of fine ? [-1, 1] : []) pane(p, f, u + q * 3.6, 0.6, 0, h - 7, shade(STONE, 0.9), 0.5);
    }
  });
  gate(0, Z, 17.5, m.altezza_arco_m, 4);
  gate(Math.PI, Z, 12, 32, 2.5);
}, { turned: true });
