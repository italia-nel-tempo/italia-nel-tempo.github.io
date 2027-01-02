// teatro-romano-di-aosta: l'altissimo muro di facciata coi contrafforti e quattro ordini di aperture da parte a parte, le
// gradinate basse della cavea, i resti della scena. Le regole di WORKS (works.js). Sta come nel mondo (la facciata a sud,
// girata come le vie romane). I pezzi comuni sono in parts.js.
import { TAU, bow, box, jitter, line, moved, plate, shade, slab, work } from "../parts.js";

const STONE = "#968e7f", LIGHT = "#b0a895", DEEP = "#6e675b", GRAVEL = "#a89e8d";

export default work("teatro-romano-di-aosta", {
  larghezza_m: 53.3, profondita_m: 33.6, altezza_m: 22, facciata_larga_m: 39, contrafforti: 5, luce_contrafforti_m: 5.5,
  raggio_orchestra_m: 10,
}, (p, fine, m) => p.within(moved(0, 0, 0, 21.5 * Math.PI / 180), () => {
  const H = m.altezza_m, Zf = m.profondita_m / 2 - 0.9, X = m.larghezza_m / 2, W0 = X - m.facciata_larga_m;
  const seg = fine ? 7 : 3, T = 1.3, z = [Zf - T, Zf], tint = y => shade(STONE, 0.76 + 0.24 * Math.min(1, y / 6));
  const first = W0 + 5.8, bay = m.luce_contrafforti_m + 1.2, last = first + bay * (m.contrafforti - 1), END = X - 0.3;

  // --- la facciata ------------------------------------------------------------------------------------------------------
  const arch = (u, half, sill, spring, rise, n = seg) => [[u - half, sill], ...bow(u, half, spring, rise, n), [u + half, sill]];
  const doors = [W0 + 2.9, ...Array.from({ length: m.contrafforti - 1 }, (_, k) => first + bay * (k + 0.5))];
  const outline = [[W0, 0]];
  for (const u of doors) outline.push(...arch(u, 1.9, 0, 3, 1.9));
  // in cima: il tratto alto, a est la campata rotta a gradoni, a ovest l'arco basso
  outline.push([END, 0], [END, 5], [END - 1.6, 7], [END - 2.4, 10.5], [last + 3.2, 13], [last + 1.8, 15.5], [last, 16], [last, H - 0.6],
    [first, H - 0.6], [first, 6.4], [W0 + 3.6, 6.2], [W0 + 1.2, 5.6], [W0, 5]);
  const holes = [];
  for (let k = 0; k + 1 < m.contrafforti; k++) {
    const u = first + bay * (k + 0.5);
    holes.push(arch(u, 1.45, 15.4, 18.6, 1.45));
    for (const d of [-1.65, 0, 1.65]) {
      if (fine) {
        holes.push(arch(u + d, 0.6, 9.8, 12.2, 0.6, 4));
        holes.push([[u + d - 0.55, 6.2], [u + d - 0.55, 8], [u + d + 0.55, 8], [u + d + 0.55, 6.2]]);
      }
    }
    if (!fine) for (const [a, b] of [[9.8, 12.8], [6.2, 8]]) holes.push([[u - 2.2, a], [u - 2.2, b], [u + 2.2, b], [u + 2.2, a]]);
  }
  slab(p, { outline, holes, z, color: tint, reveal: DEEP, cut: (a, b) => a[1] > 0 || b[1] > 0 });
  // cornice in cima, ghiere e ricorsi sulle due facce
  box(p, [first - 0.7, last + 0.7], [H - 0.6, H], [Zf - T - 0.25, Zf + 0.25], LIGHT, { low: DEEP });
  for (const f of [line([W0, Zf], [END, Zf]), line([END, Zf - T], [W0, Zf - T])]) {
    const south = f(0, 0)[0] < 0, at = x => (south ? x - W0 : END - x);
    const ring = (x, half, spring, edge) => {
      const a = bow(at(x), half, spring, half, seg), b = bow(at(x), half + edge, spring, half + edge, seg);
      for (let i = 0; i < seg; i++) p.quad(f(...a[i], 0.1), f(...a[i + 1], 0.1), f(...b[i + 1], 0.1), f(...b[i], 0.1), shade(LIGHT, i % 2 ? 0.92 : 1.04));
    };
    if (fine) for (const u of doors) ring(u, 1.9, 3, 0.8);
    if (fine) for (let k = 0; k + 1 < m.contrafforti; k++) ring(first + bay * (k + 0.5), 1.45, 18.6, 0.6);
    for (const y of [5.5, 8.6, 14.6]) {
      const [a, b] = [at(first), at(last)].sort((q, r) => q - r);
      p.quad(f(a, y, 0.12), f(b, y, 0.12), f(b, y + 0.45, 0.12), f(a, y + 0.45, 0.12), LIGHT);
    }
  }
  // i contrafforti a blocchi, sporgenti verso sud
  for (let k = 0; k < m.contrafforti; k++) {
    const u = first + bay * k, top = H - (k && k < m.contrafforti - 1 ? 0.6 : 0);
    const steps = fine ? 8 : 1;
    for (let j = 0; j < steps; j++) {
      const [y0, y1] = [top * j / steps, top * (j + 1) / steps], c = shade(LIGHT, fine ? 0.86 + jitter(k * 11 + j) * 0.2 : 0.96);
      box(p, [u - 0.6, u + 0.6], [y0, y1], [Zf - T - 0.2, Zf + 0.9], c, { low: shade(c, 0.9), top: j === steps - 1 ? c : null });
    }
  }

  // --- il muro di cinta a est, con due archi rotti -------------------------------------------------------------------------
  const from = -Zf + 11.5, to = Zf - T, mid = (from + to) / 2, half = (to - from) / 2;
  p.within(moved(END - 0.5, 0, mid, Math.PI / 2), () => {
    slab(p, { outline: [[-half, 0], ...arch(-half * 0.42, 2.6, 0, 3, 2.6), ...arch(half * 0.38, 2.6, 0, 3, 2.6), [half, 0], [half, 6.5],
      [half * 0.6, 7.2], [half * 0.15, 5.2], [-half * 0.15, 6.8], [-half * 0.55, 6.6], [-half * 0.8, 4.2], [-half, 4]],
      z: [-0.8, 0.8], color: tint, reveal: DEEP, cut: (a, b) => a[1] > 0 || b[1] > 0 });
  });

  // --- la cavea: gradoni bassi attorno all'orchestra, aperti a nord -------------------------------------------------------
  const cx = -X + 22.5, cz = -Zf + 9, R = m.raggio_orchestra_m, n = fine ? 20 : 8, rows = fine ? 6 : 2, wide = 12.4 / rows;
  const at = (k, r, y) => { const a = -TAU / 4 + TAU / 2 * k / n; return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)]; };
  for (let j = 0; j < rows; j++) {
    const r0 = R + j * wide, r1 = r0 + wide, y = 3.6 * (j + 1) / rows, under = 3.6 * j / rows;
    for (let k = 0; k < n; k++) {
      const c = shade(j % 2 ? STONE : LIGHT, 0.92 + jitter(k * 5 + j * 17) * 0.16);
      p.quad(at(k, r0, under), at(k + 1, r0, under), at(k + 1, r0, y), at(k, r0, y), DEEP);
      p.quad(at(k, r0, y), at(k + 1, r0, y), at(k + 1, r1, y), at(k, r1, y), c);
      if (j === rows - 1) p.quad(at(k, r1, 0), at(k + 1, r1, 0), at(k + 1, r1, y), at(k, r1, y), DEEP);
    }
    for (const k of [0, n]) p.quad(at(k, r0, 0), at(k, r1, 0), at(k, r1, y), at(k, r0, y), STONE);
  }
  plate(p, Array.from({ length: n + 1 }, (_, k) => { const q = at(k, R, 0); return [q[0], q[2]]; }), 0.15, GRAVEL);
  if (fine) for (let k = 2; k < n; k += 4) {
    const a = -TAU / 4 + TAU / 2 * k / n;
    for (let j = 0; j < 4; j++) {
      const r = R + 1.5 + j * 2.8, [x, zz] = [cx + r * Math.sin(a), cz + r * Math.cos(a)];
      box(p, [x - 0.6, x + 0.6], [0, 1.4 + j * 0.8], [zz - 0.6, zz + 0.6], STONE, { top: LIGHT });
    }
  }

  // --- la scena: ne restano le fondazioni ------------------------------------------------------------------------------------
  const back = -m.profondita_m / 2;
  for (const [x0, x1, z0, h] of [[cx - 20, cx + 20, back, 1.4], [cx - 16, cx + 16, back + 4, 0.9]]) box(p, [x0, x1], [0, h], [z0, z0 + 1.2], STONE, { top: LIGHT });
  for (let k = 0; k < (fine ? 9 : 3); k++) {
    const x = cx - 16 + k * (fine ? 4 : 16);
    box(p, [x - 0.6, x + 0.6], [0, fine ? 0.8 + jitter(k) * 1.6 : 1.4], [back + 1.2, back + 4], shade(STONE, 0.92), { top: LIGHT });
  }
}));
