// metaponto-sito-archeologico: la cavea del teatro coi sedili grigi e il pezzo di parete dorica rialzato, le tre colonne ioniche
// con la trabeazione e le basi dei templi. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono in parts.js.
import { box, column, disc, drum, jitter, line, mix, plate, poplar, shade, work, meadow } from "../parts.js";

export default work("metaponto-sito-archeologico", {
  larghezza_m: 112, profondita_m: 56, altezza_m: 13, teatro_diametro_m: 62, colonne_ioniche: 3,
}, (p, fine, m) => {
  const EARTH = "#b2a27a", BLOCK = "#c9b588", PALE = "#e2d2a8", SEAT = "#7d838a", RISER = "#5d6268", GRASSY = "#7e9150", RAIL = "#e8e6de";
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, R = m.teatro_diametro_m / 2, CX = W - R - 1, CZ = 3;

  p.land(() => {
    plate(p, [[-W, D], [W, D], [W, -D], [-W, -D]], 0, EARTH);
    for (let k = 0; k < (fine ? 110 : 8); k++) {
      const x = (jitter(k * 3) - 0.5) * (2 * W - 8), z = (jitter(k * 7) - 0.5) * (2 * D - 8), r = 1.5 + jitter(k * 11) * 2.5;
      if (Math.hypot(x - CX, z - CZ) < R + 3) continue;
      plate(p, [[x - r, z], [x, z + r * 0.7], [x + r, z], [x, z - r * 0.7]], 0.04 + k * 0.0004, meadow(x * 2, 0, z * 2));
    }
    for (let k = 0; k < (fine ? 16 : 5); k++) {
      const x = -W + 4 + k * (2 * W - 8) / (fine ? 15 : 4);
      if (x > CX - 20 && x < CX + 6) continue;
      poplar(p, [x, 0, -D + 2.4], 7 + jitter(k) * 2, 2, fine);
    }
  });

  // la cavea: gradoni a semicerchio attorno all'orchestra, aperta verso +z
  const n = fine ? 24 : 10, rows = fine ? 6 : 3, r0 = 11, dr = (R - r0) / rows;
  const pt = (r, k, y) => { const a = Math.PI + k / n * Math.PI; return [CX + r * Math.cos(a), y, CZ + r * Math.sin(a)]; };
  for (let j = 0; j < rows; j++) {
    const a = r0 + j * dr, y0 = j * 4.2 / rows, y1 = (j + 1) * 4.2 / rows;
    for (let k = 0; k < n; k++) {
      const stair = k % (n / 2) === n / 4;
      p.quad(pt(a, k, y0), pt(a, k + 1, y0), pt(a, k + 1, y1), pt(a, k, y1), stair ? PALE : RISER);
      p.quad(pt(a, k, y1), pt(a, k + 1, y1), pt(a + dr, k + 1, y1), pt(a + dr, k, y1), stair ? BLOCK : SEAT);
    }
    for (const k of [0, n]) p.quad(pt(a, k, 0), pt(a + dr, k, 0), pt(a + dr, k, y1), pt(a, k, y1), PALE);
  }
  for (let k = 0; k < n; k++) p.quad(pt(R, k, 0), pt(R, k + 1, 0), pt(R, k + 1, 4.2), pt(R, k, 4.2), shade(BLOCK, 0.85));
  for (let k = 0; k < n; k++) p.tri([CX, 0.15, CZ], pt(r0, k, 0.15), pt(r0, k + 1, 0.15), GRASSY);
  for (let k = 0; k < (fine ? 22 : 0); k++) {
    const x = CX - R + 1 + k * (2 * R - 3) / (fine ? 21 : 3);
    if (Math.abs(x - CX) < 9) continue;
    box(p, [x, x + 1.8], [0, 0.9 + jitter(k) * 0.4], [CZ + 0.4, CZ + 1.8], BLOCK, { low: shade(BLOCK, 0.7) });
  }

  // il pezzo rialzato dietro la cavea: muro di blocchi, semicolonne doriche e trabeazione
  const wx = CX - 27, wz = CZ - 22, tall = (x, z) => ([a, b, c]) => [x + (a - x) * 1.15, b * 1.3, z + (c - z) * 1.15];
  p.within(tall(wx, wz), () => {
  box(p, [wx - 8, wx + 8], [0, 5], [wz - 2, wz + 1], BLOCK, { low: shade(BLOCK, 0.75) });
  for (let i = 0; i < 6; i += fine ? 1 : 2) column(p, wx - 6.5 + i * 2.6, wz, { y0: 5, y1: 8.4, r0: 0.6, r1: 0.5, n: fine ? 10 : 4, cap: [0.75, 0.3, 0.25], color: PALE });
  box(p, [wx - 8, wx + 8], [8.4, 10], [wz - 1, wz + 1], PALE, { low: shade(PALE, 0.8) });
  if (fine) for (let i = 0; i < 9; i++) box(p, [wx - 7.6 + i * 1.8, wx - 7.1 + i * 1.8], [9, 9.6], [wz + 1, wz + 1.1], shade(PALE, 0.6));
  for (let i = 0; i < 2; i++) box(p, [wx + 8 + i * 1.2, wx + 9.2 + i * 1.2], [0, 3.4 - i * 1.6], [wz - 1, wz + 0.5], RAIL, { low: SEAT });
  });

  // le tre colonne ioniche rialzate, con le volute, l'architrave e il fregio; la base vuota accanto
  const ix = -28, iz = 17;
  p.within(tall(ix, iz), () => {
  box(p, [ix - 11, ix + 9], [0, 0.5], [iz - 2, iz + 2], PALE, { low: shade(PALE, 0.8) });
  for (let i = 0; i < m.colonne_ioniche; i++) {
    const x = ix - 7.5 + i * 5.4;
    drum(p, { x, z: iz, n: fine ? 10 : 5, r0: 1.3, r1: 1.1, y0: 0.5, y1: 1.8, color: PALE });
    drum(p, { x, z: iz, n: fine ? 10 : 5, r0: 0.75, r1: 0.68, y0: 1.8, y1: 4.6, color: PALE, top: null });
    box(p, [x - 1.5, x + 1.5], [4.6, 5.7], [iz - 0.9, iz + 0.9], PALE, { low: shade(PALE, 0.8) });
    for (const s of [-1, 1]) disc(p, line([x - 2, iz + 0.9], [x + 2, iz + 0.9]), 2 + s * 1.15, 4.9, 0.6, shade(PALE, 0.72), 0.1, fine ? 10 : 5);
  }
  const mid = ix - 7.5 + 5.4 * 1.5;
  box(p, [mid - 3.4, mid + 3.4], [5.7, 7.5], [iz - 0.9, iz + 0.9], BLOCK, { low: shade(BLOCK, 0.85) });
  box(p, [mid - 3.7, mid + 3.7], [7.5, 8.6], [iz - 1, iz + 1], PALE, { low: shade(PALE, 0.85) });
  box(p, [mid - 3.7, mid + 3.7], [8.6, 10], [iz - 0.9, iz + 0.9], BLOCK, { low: shade(BLOCK, 0.75) });
  if (fine) for (let i = 0; i < 8; i++) box(p, [mid - 3.2 + i * 0.85, mid - 2.85 + i * 0.85], [8.8, 9.7], [iz + 0.9, iz + 1], shade(BLOCK, 0.55));
  drum(p, { x: ix + 7.5, z: iz, n: fine ? 10 : 5, r0: 1.3, r1: 1.1, y0: 0.5, y1: 1.8, color: PALE });
  });

  // le basi dei templi a ovest: platee di blocchi, rocchi e pezzi allineati
  for (const [x, z, w, d, seed] of [[-34, 0, 36, 15, 1], [-36, -18, 30, 11, 2], [-8, 14, 14, 18, 3]]) {
    box(p, [x - w / 2, x + w / 2], [0, 0.7], [z - d / 2, z + d / 2], shade(BLOCK, 0.9), { low: shade(BLOCK, 0.65), top: mix(EARTH, BLOCK, 0.6) });
    const nx = fine ? Math.round(w / 2.6) : 2;
    for (let i = 0; i < nx; i++) for (const s of [-1, 1]) {
      const cx = x - w / 2 + (i + 0.5) * w / nx, cz = z + s * (d / 2 - 1.4), h = 0.7 + 0.5 + jitter(seed * 17 + i * 3 + s) * 1.5;
      if (fine && jitter(seed * 5 + i + s * 9) < 0.6) drum(p, { x: cx, z: cz, n: 7, r0: 0.95, r1: 0.85, y0: 0.7, y1: h, color: BLOCK, top: PALE });
      else box(p, [cx - 0.9, cx + 0.9], [0.7, h], [cz - 0.7, cz + 0.7], BLOCK, { low: shade(BLOCK, 0.75), top: PALE });
    }
  }
}, { turned: true });
