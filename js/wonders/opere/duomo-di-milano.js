// duomo-di-milano: la selva di guglie di marmo chiaro, la maggiore con la Madonnina d'oro, e la facciata a capanna larga
// a cinque campi fra sei contrafforti. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { box, drum, light, line, pane, prism, shade, wall, band, work } from "../parts.js";

export default work("duomo-di-milano", {
  lunghezza_m: 156.8, larghezza_m: 88.7, facciata_m: 67, altezza_m: 108.5, guglie: 135, campate_facciata: 5, madonnina_m: 4.16,
}, (p, fine, m) => {
  const MARBLE = "#f7efe9", PALE = "#fffaf1", SHAFT = "#f1e9dc", ROOF = "#bdb7ad", GLASS = "#5a5c66", DOOR = "#4a4335", STATUE = "#cbc2b2", GOLD = "#e8b23a", FACE = "#fff8ee";
  const L = m.lunghezza_m / 2, T = m.larghezza_m / 2, W = m.facciata_m / 2, H = m.altezza_m;
  const zF = L - 2, X = W - 2, XT = T - 1.8, CROSS = -23, BACK = -65;

  // guglia: fusto, collarino a punte, cuspide e la statuina in cima
  let left = m.guglie - 1;
  const spire = (x, z, y0, y1, r = 1.4, minor = false, tone = PALE) => {
    if (!left) return;
    left--;
    const h = y1 - y0, mid = y0 + h * 0.48;
    // nella forma semplice un cono solo
    if (!fine) { if (!minor) drum(p, { x, z, n: 3, r0: r, r1: 0, y0, y1, color: tone, low: SHAFT }); return; }
    drum(p, { x, z, n: 4, r0: r, r1: r * 0.72, y0, y1: mid, color: tone === PALE ? SHAFT : tone, low: shade(SHAFT, 0.82), top: null });
    drum(p, { x, z, n: 4, r0: r * 1.25, r1: 0, y0: mid - h * 0.04, y1: mid + h * 0.17, turn: Math.PI / 4, color: tone, low: shade(SHAFT, 0.8) });
    drum(p, { x, z, n: 4, r0: r * 0.72, r1: 0, y0: mid, y1: y1 - 1.1, color: tone, low: shade(SHAFT, 0.9) });
    drum(p, { x, z, n: 3, r0: 0.42, r1: 0, y0: y1 - 1.5, y1, color: STATUE, low: STATUE });
  };
  // merletto di ghimberghe lungo una linea in salita del fronte f
  const lace = (f, [u0, y0], [u1, y1], tall, w = 0.2) => {
    const n = Math.max(1, Math.round(Math.abs(u1 - u0) / (fine ? 2.3 : 8))), du = (u1 - u0) / n, dy = (y1 - y0) / n;
    for (let k = 0; k < n; k++) {
      const u = u0 + k * du, y = y0 + k * dy;
      p.tri(f(u, y, w), f(u + du, y + dy, w), f(u + du / 2, y + dy / 2 + tall, w), PALE);
      if (fine) p.tri(f(u + du * 0.3, y + dy * 0.3 + 0.2, w + 0.1), f(u + du * 0.7, y + dy * 0.7 + 0.2, w + 0.1), f(u + du / 2, y + dy / 2 + tall * 0.55, w + 0.1), shade(MARBLE, 0.68));
    }
  };

  // --- corpo delle cinque navate: fianchi, tetti a gradoni di marmo ---
  const section = [[X, 25], [19, 29], [19, 32.5], [9, 36], [9, 41], [0, 47]];
  for (const s of [-1, 1]) {
    wall(p, s > 0 ? line([X, zF], [X, BACK]) : line([-X, BACK], [-X, zF]), { y0: 0, y1: 25, color: MARBLE, low: shade(MARBLE, 0.7) });
    for (let i = 0; i + 1 < section.length; i++) {
      const [[a, ya], [b, yb]] = [section[i], section[i + 1]], c = a === b ? shade(MARBLE, 0.84) : ROOF;
      p.quad([s * a, ya, zF], [s * a, ya, BACK], [s * b, yb, BACK], [s * b, yb, zF], c);
    }
  }
  const back = [...section.map(([x, y]) => [-x, y]), ...section.slice(0, -1).reverse()];
  const ends = [[-X, 0], ...back, [X, 0]];
  for (let i = 0; i + 1 < ends.length; i++) p.tri([0, 0, BACK], [...ends[i], BACK], [...ends[i + 1], BACK], shade(MARBLE, 0.9));

  // --- facciata: orlo a gradoni che sale al centro, cinque portali coi timpani, finestre grandi ---
  const front = line([-X, zF], [X, zF]), at = x => x + X, SHADE = shade(FACE, 0.6);
  for (const [a, b, ya, yb] of [[-X, -18.7, 29, 29], [-18.7, -8, 38.5, 38.5], [-8, 0, 48, 54], [0, 8, 54, 48], [8, 18.7, 38.5, 38.5], [18.7, X, 29, 29]]) {
    p.quad([a, 0, zF], [b, 0, zF], [b, yb, zF], [a, ya, zF], FACE);
    // cornice chiara con l'ombra sotto, e sopra il merletto
    p.quad(front(at(a), ya - 0.3, 0.5), front(at(b), yb - 0.3, 0.5), front(at(b), yb + 0.9, 0.5), front(at(a), ya + 0.9, 0.5), FACE);
    if (!fine) continue;
    p.quad(front(at(a), ya - 1.5, 0.3), front(at(b), yb - 1.5, 0.3), front(at(b), yb - 0.3, 0.3), front(at(a), ya - 0.3, 0.3), SHADE);
    lace(front, [at(a), ya + 0.9], [at(b), yb + 0.9], 4.2, 0.5);
  }
  const gable = (u, half, y, rise) => {
    p.tri(front(u - half, y, 0.6), front(u + half, y, 0.6), front(u, y + rise, 0.6), SHADE);
    if (fine) p.tri(front(u - half * 0.7, y + 0.35, 0.75), front(u + half * 0.7, y + 0.35, 0.75), front(u, y + rise * 0.78, 0.75), FACE);
  };
  const bays = [-24, -14, 0, 14, 24].slice(0, m.campate_facciata);
  for (const x of bays) {
    const u = at(x), mid = !x, outer = Math.abs(x) > 20, hw = mid ? 3.7 : outer ? 2.7 : 2.3, door = mid ? 9.6 : 6.8;
    gable(u, hw + 1, door + 0.3, mid ? 3.8 : 2.8);
    if (!fine) {
      pane(p, front, u, hw, 0, door, DOOR, 0.3);
      pane(p, front, u, mid ? 2.6 : 1.9, mid ? 18 : 12.5, mid ? 25 : 18, GLASS, 0.3);
      if (!outer) pane(p, front, u, mid ? 3.3 : 2.2, mid ? 31 : 22, mid ? 43 : 32, GLASS, 0.3);
      continue;
    }
    light(p, front, u, hw, 0, door - hw * 0.6, { rise: hw * 0.6, color: DOOR, frame: shade(FACE, 0.8), edge: 0.7, w: 0.3 });
    // finestre del Seicento col timpano
    const [a, b, half] = mid ? [17.6, 23.2, 2.5] : [12.6, 16.4, 1.9];
    light(p, front, u, half, a, b, { color: GLASS, frame: SHADE, edge: 0.5, w: 0.3 });
    gable(u, half + 1, b + half + 0.4, 2);
    pane(p, front, u, half + 1, a - 1, a - 0.2, SHADE, 0.55);
    if (!outer) light(p, front, u, mid ? 3.4 : 2.2, mid ? 30.5 : 22, mid ? 39 : 28.5, { keen: true, rise: mid ? 5 : 3.4, color: GLASS, frame: SHADE, edge: 0.6, w: 0.3 });
  }
  // sei pilastri sporgenti: in cima le guglie, doppie e staccate alle estremità e attorno al portale maggiore
  for (const s of [-1, 1]) for (const [a, b, y, tips, tip] of [[W - 4.6, W, 33, 2, 55], [17.4, 20.2, 41, 1, 65], [5.6, 9.6, 50, 2, 76]]) {
    const [x0, x1] = s > 0 ? [a, b] : [-b, -a];
    box(p, [x0, x1], [0, y], [zF - 0.3, L], FACE, { low: shade(FACE, 0.9), top: ROOF });
    // il filo d'ombra accanto al pilastro
    if (fine) for (const [e, d] of [[x0, -1], [x1, 1]]) if (Math.abs(e) < X - 0.5) pane(p, front, at(e + d * 0.45), 0.45, 0, y - 4, SHADE, 0.2);
    for (let k = 0; k < tips; k++) spire(x0 + (x1 - x0) * (tips === 1 ? 0.5 : 0.16 + 0.68 * k), L - 1.2, y - 0.2, tip, tips === 1 ? 1.8 : 1.5, false, FACE);
    if (!fine) continue;
    const f = line([x0, L], [x1, L]);
    pane(p, f, f.span / 2, 0.25, 12, y - 3, shade(FACE, 0.72), 0.06);
    for (const yy of [9.5, 20, 30, y - 0.7]) if (yy < y) band(p, f, { y0: yy, y1: yy + 0.7, out: 0.01, w: 0.08, color: SHADE });
  }

  // --- fianchi: contrafforti, finestroni, merletto, archi rampanti e le file di guglie ---
  const rows = [68, 58.5, 49, 39.5, 30, 20.5, 11, 3];
  for (const s of [-1, 1]) {
    const side = s > 0 ? line([X, zF], [X, 1]) : line([-X, 1], [-X, zF]), u = z => (s > 0 ? zF - z : z - 1);
    if (fine) lace(side, [0, 25], [side.span, 25], 3.4, 0.1);
    rows.forEach((z, k) => {
      if (!fine && !(k % 2)) return;
      if (fine) {
        light(p, side, u(z + (k ? 4.75 : 3)), 2.1, 5, 17, { keen: true, rise: 4, color: GLASS, frame: PALE, edge: 0.5 });
        for (const [a, ya, b, yb] of [[X, 27.5, 19, 33], [19, 34, 9, 41.5]]) p.quad([s * a, ya, z], [s * b, yb, z], [s * b, yb + 1.4, z], [s * a, ya + 1.4, z], PALE);
      }
      box(p, s > 0 ? [X - 0.2, W] : [-W, 0.2 - X], [0, 28], [z - 1.3, z + 1.3], shade(MARBLE, 0.97), { low: shade(MARBLE, 0.68), top: fine ? ROOF : null });
      spire(s * (W - 1.8), z, 28, 43);
      if (fine) { spire(s * 19, z, 32, 48); spire(s * 9, z, 40, 58); }
      if (fine) { spire(s * 25.5, z, 27, 40, 1); spire(s * 14, z, 34, 47, 1); }
    });
  }

  // --- transetto ---
  box(p, [-XT, XT], [0, 27], [-44.6, -0.6], MARBLE, { low: shade(MARBLE, 0.72), top: ROOF });
  for (const [z0, z1, y0, y1] of [[-44.6, CROSS - 9, 27, 34], [CROSS + 9, -0.6, 34, 27]]) p.quad([-XT, y0, z0], [XT, y0, z0], [XT, y1, z1], [-XT, y1, z1], ROOF);
  for (const [za, zb] of [[CROSS - 9, CROSS], [CROSS + 9, CROSS]]) p.quad([-XT, 37, za], [XT, 37, za], [XT, 46, zb], [-XT, 46, zb], ROOF);
  for (const z of [CROSS - 9, CROSS + 9]) p.quad([-XT, 34, z], [XT, 34, z], [XT, 37, z], [-XT, 37, z], shade(MARBLE, 0.84));
  for (const s of [-1, 1]) {
    const end = s > 0 ? line([XT, -0.6], [XT, -44.6]) : line([-XT, -44.6], [-XT, -0.6]);
    const gable = [[0, 27], [13, 34], [13, 37], [end.span / 2, 46], [end.span - 13, 37], [end.span - 13, 34], [end.span, 27]];
    for (let i = 1; i + 1 < gable.length; i++) p.tri(end(...gable[0], 0), end(...gable[i], 0), end(...gable[i + 1], 0), MARBLE);
    if (fine) lace(end, [0, 27], [end.span / 2, 45], 3.4, 0.15); if (fine) lace(end, [end.span / 2, 45], [end.span, 27], 3.4, 0.15);
    light(p, end, end.span / 2, 4, 6, 22, { keen: true, rise: 8, color: GLASS, frame: PALE, edge: 0.8, seg: fine ? 5 : 2 });
    if (fine) for (const q of [0.14, 0.86]) light(p, end, end.span * q, 2.2, 6, 18, { keen: true, rise: 4, color: GLASS, frame: PALE, edge: 0.5 });
    [0.1, -11.5, -34, -45.2].forEach(z => {
      box(p, s > 0 ? [XT - 0.2, T] : [-T, 0.2 - XT], [0, 29], [z - 1.2, z + 1.2], shade(MARBLE, 0.97), { low: shade(MARBLE, 0.68), top: ROOF });
      spire(s * (T - 1.8), z, 29, 45);
    });
    spire(s * (XT - 0.8), CROSS, 44, 58, 1.4, true);
    for (const z of [-11.5, CROSS, -34]) spire(s * 33, z, 33, 48, 1.4, true);
    // i due tratti di parete fra il corpo e il braccio
    if (fine) for (const z of [-0.6, -44.6]) lace(line([s > 0 ? X : -XT, z], [s > 0 ? XT : -X, z]), [0, 27], [XT - X, 27], 3, z > -20 ? 0.15 : -0.15);
  }

  // --- coro, abside coi tre finestroni e sagrestie ---
  for (const s of [-1, 1]) {
    for (const z of [-52, -62]) {
      box(p, s > 0 ? [X - 0.2, W] : [-W, 0.2 - X], [0, 28], [z - 1.3, z + 1.3], shade(MARBLE, 0.97), { low: shade(MARBLE, 0.68), top: fine ? ROOF : null });
      spire(s * (W - 1.8), z, 28, 43); spire(s * 19, z, 32, 48, 1.4, true); spire(s * 9, z, 40, 56, 1.4, true);
    }
    box(p, s > 0 ? [22, X] : [-X, -22], [0, 22], [-69, BACK], MARBLE, { low: shade(MARBLE, 0.7), top: ROOF });
    for (const x of [23, X - 1]) spire(s * x, -68, 22, 42, 1.4, true);
  }
  const apse = [[-20, BACK], [-9, -L + 2], [9, -L + 2], [20, BACK]];
  prism(p, apse, 0, 29, { color: MARBLE, low: shade(MARBLE, 0.7), top: ROOF });
  [[[20, BACK], [9, -L + 2]], [[9, -L + 2], [-9, -L + 2]], [[-9, -L + 2], [-20, BACK]]].forEach(([a, b]) => {
    const f = line(a, b);
    light(p, f, f.span / 2, f.span * 0.32, 6, 19, { keen: true, rise: 8, color: GLASS, frame: PALE, edge: 0.6, seg: fine ? 5 : 2 });
    if (fine) lace(f, [0, 29], [f.span, 29], 3.6, 0.1);
  });
  for (const [x, z] of apse) {
    const k = Math.abs(x) > 15 ? 0 : 1;
    box(p, [x - 1.2, x + 1.2], [0, 31], [k ? -L : z - 1.4, z + 1.2], shade(MARBLE, 0.97), { low: shade(MARBLE, 0.68), top: ROOF });
    spire(x, k ? -L + 1.8 : z, 31, 47);
    spire(x * 0.55, z + 7, 36, 52, 1.4, true);
  }

  // --- tiburio ottagono, i quattro gugliotti e la guglia maggiore con la Madonnina ---
  drum(p, { z: CROSS, n: 8, r0: 11.5, y0: 40, y1: 57, color: MARBLE, low: shade(MARBLE, 0.8), top: null });
  drum(p, { z: CROSS, n: 8, r0: 11.5, r1: 4.6, y0: 57, y1: 65, color: ROOF, top: ROOF });
  for (let k = 0; k < 8; k++) {
    const a = (k + 0.5) * Math.PI / 4, x = 11.3 * Math.sin(a), z = CROSS + 11.3 * Math.cos(a);
    if (k % 2 === 0) spire(x, z, 52, 73, 2);
    else if (fine) drum(p, { x, z, n: 4, r0: 0.7, r1: 0, y0: 56, y1: 66, color: PALE, low: SHAFT });
    if (!fine) continue;
    const b = k * Math.PI / 4, ap = 11.5 * Math.cos(Math.PI / 8), f = line(
      [ap * Math.sin(b) - 4 * Math.cos(b), CROSS + ap * Math.cos(b) + 4 * Math.sin(b)], [ap * Math.sin(b) + 4 * Math.cos(b), CROSS + ap * Math.cos(b) - 4 * Math.sin(b)]);
    light(p, f, 4, 1.8, 44, 51, { keen: true, rise: 3, color: GLASS, frame: PALE, edge: 0.5 });
    lace(f, [0, 57], [8, 57], 3.4, 0.2);
    // colonnine traforate della guglia e i loro archetti rampanti
    const cx = 4.2 * Math.sin(a), cz = CROSS + 4.2 * Math.cos(a);
    drum(p, { x: cx, z: cz, n: 3, r0: 0.55, y0: 64, y1: 77, color: PALE, low: SHAFT, top: null });
    drum(p, { x: cx, z: cz, n: 3, r0: 0.7, r1: 0, y0: 77, y1: 82, color: PALE, low: SHAFT });
    p.tri([cx, 73, cz], [cx, 76, cz], [0, 82, CROSS], SHAFT);
  }
  drum(p, { z: CROSS, n: 8, r0: 2.4, r1: 2, y0: 64, y1: 79, color: SHAFT, top: null });
  drum(p, { z: CROSS, n: 8, r0: 3.1, r1: 2.2, y0: 79, y1: 81, color: PALE, top: null });
  drum(p, { z: CROSS, n: fine ? 8 : 4, r0: 2.2, r1: 1.3, y0: 81, y1: 91, color: SHAFT, top: PALE });
  drum(p, { z: CROSS, n: fine ? 8 : 4, r0: 1.7, r1: 0.45, y0: 91, y1: H - 5, color: PALE, low: SHAFT, top: PALE });
  // la Madonnina: veste, testa e l'alabarda
  drum(p, { z: CROSS, n: fine ? 6 : 3, r0: 1.25, r1: 0.45, y0: H - 5, y1: H - 1.6, color: GOLD, low: GOLD });
  drum(p, { z: CROSS, n: fine ? 6 : 3, r0: 0.62, r1: 0, y0: H - 1.7, y1: H - 0.4, color: GOLD, low: GOLD });
  if (fine) box(p, [0.9, 1.15], [H - 4, H], [CROSS - 0.12, CROSS + 0.12], GOLD);
  else box(p, [-0.15, 0.15], [H - 1, H], [CROSS - 0.15, CROSS + 0.15], GOLD);
}, { turned: true });
