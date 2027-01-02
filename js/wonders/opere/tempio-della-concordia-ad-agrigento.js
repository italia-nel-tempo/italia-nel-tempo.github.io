// tempio-della-concordia-ad-agrigento: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, arcade, beam, box, column, doric, faces, flat, jitter, line, moved, openwork, plate, shade, steps, wall, work,
} from "../parts.js";


// Tempio della Concordia: più piccolo e dorato, alto sul ciglio di roccia; la cella è in piedi, forata da sei arcate per lato
// quando diventò chiesa, e sui fianchi resta quasi solo l'architrave. Girato con la fronte verso la vista predefinita.
export default work("tempio-della-concordia-ad-agrigento", {
  lunghezza_m: 39.42, larghezza_m: 16.92, colonne_fronte: 6, colonne_fianco: 13, altezza_colonne_m: 6.67, gradini: 4,
  cella_lunga_m: 28.36, cella_larga_m: 9.4, arcate_della_cella: 12, altezza_m: 13.48,
}, (p, fine, m) => {
  const STONE = "#dc9a4c", ROCK = "#c08e5c", CRAG = 4.2;
  p.within(moved(0, CRAG, 0, -1.2), () => {
    const step = 0.55, beam = [1.05, 1.05, 0.5], gable = m.altezza_m - m.gradini * step - m.altezza_colonne_m - beam[0] - beam[1] - beam[2];
    const S = doric(p, fine, { L: m.lunghezza_m, W: m.larghezza_m, nx: m.colonne_fianco, nz: m.colonne_fronte, steps: m.gradini, step, tread: 0.55,
      h: m.altezza_colonne_m, r0: 0.71, r1: 0.55, beam, gable, stone: STONE, flutes: 10, torn: true });
    // il ciglio di roccia: balze irregolari dal prato al piede dei gradini, lette su ventiquattro punti del loro contorno
    const X = m.lunghezza_m / 2 + 1.65, Z = m.larghezza_m / 2 + 1.65;
    const foot = faces([-X, X], [-Z, Z]), rim = [[foot.s, 8], [foot.e, 4], [foot.n, 8], [foot.w, 4]].flatMap(([f, c]) => Array.from({ length: c }, (_, k) => {
      const [x, , z] = f(k / c * f.span, 0), [a, , b] = f(0, 0, 1), [u, , v] = f(0, 0);           // k = 0 è uno spigolo: là esce in diagonale
      return { x, z, dx: k ? a - u : Math.sign(x) * 0.6, dz: k ? b - v : Math.sign(z) * 0.6, mid: k > 0 };
    })).filter((_, k) => fine || k % 2 === 0), n = rim.length;
    const rows = fine ? [[4.4, 0], [3.6, 1.5], [2.7, 1.8], [2, 3.1], [1, 3.4], [0.5, CRAG], [-0.2, CRAG]] : [[4.4, 0], [2.7, 1.8], [-0.2, CRAG]];
    const tier = rows.map(([d, y], j) => rim.map((q, k) => {
      const i = fine ? k : 2 * k, out = d > 0.5 ? d * (q.mid ? 0.85 + jitter(i * 7) * 0.7 : 0.8) : d;
      return [q.x + q.dx * out, y - CRAG + (d > 0.5 && y ? (jitter(i * 5 + j) - 0.5) * 0.6 : 0), q.z + q.dz * out];
    }));
    for (let j = 0; j + 1 < tier.length; j++) for (let k = 0; k < n; k++) {
      const flat = fine && j % 2, tone = shade(ROCK, (flat ? 1.05 : 0.8) + jitter(k * 11 + j * 5) * 0.25), i = (k + 1) % n;
      p.quad(tier[j][k], tier[j][i], tier[j + 1][i], tier[j + 1][k], [shade(tone, 0.85), shade(tone, 0.85), tone, tone]);
    }
    const [cx, cz] = [m.cella_lunga_m / 2, m.cella_larga_m / 2], top = S + 7.6, WALL = shade(STONE, 1.08), half = m.arcate_della_cella / 2;
    const f = faces([-cx, cx], [-cz, cz]);
    plate(p, [[-cx, cz], [cx, cz], [cx, -cz], [-cx, -cz]], S + 0.05, shade(STONE, 0.5));
    for (const g of [f.s, f.n]) {
      if (fine) openwork(p, g, { u0: 4.4, u1: g.span - 4.4, n: half, y0: S, y1: top, open: 0.5, spring: S + 2.9, rise: 0.82, seg: 6, thick: 0.8, color: WALL });
      else arcade(p, g, { u0: 4.4, u1: g.span - 4.4, n: half, y0: S, y1: top, open: 0.5, spring: S + 3.6, color: WALL, dark: "#6b4a2a" });
      for (const [a, b] of [[0, 4.4], [g.span - 4.4, g.span]]) wall(p, g, { u0: a, u1: b, y0: S, y1: top, color: WALL });
    }
    for (const s of [-1, 1]) {
      // testate della cella: il muro col vano della porta e il suo frontoncino, più avanti due colonne fra le ante
      const x = s * (cx - 4.4), g = s > 0 ? line([x, cz], [x, -cz]) : line([x, -cz], [x, cz]);
      if (fine) openwork(p, g, { n: 1, y0: S, y1: top, open: 0.3, spring: S + 5.4, rise: 0, thick: 1, color: WALL });
      else arcade(p, g, { n: 1, y0: S, y1: top, open: 0.3, spring: S + 5.4, color: WALL, dark: "#6b4a2a" });
      p.tri(g(0, top), g(g.span, top), g(cz, top + 1.7), WALL);
      for (const q of [-1, 1]) {
        box(p, [s * (cx - 0.5) - 0.5, s * (cx - 0.5) + 0.5], [S, top], [q * (cz - 0.5) - 0.5, q * (cz - 0.5) + 0.5], shade(STONE, 1.02));
        column(p, s * (cx - 0.5), q * 1.6, { y0: S, y1: top - 1.4, r0: 0.62, r1: 0.48, n: fine ? 8 : 4, flute: fine ? 0.78 : 1, cap: fine ? [0.75, 0.35, 0.3] : null,
          color: STONE });
      }
      box(p, [s * (cx - 0.5) - 0.5, s * (cx - 0.5) + 0.5], [top - 1.4, top], [-cz, cz], STONE);
    }
  });
}, { turned: true });
