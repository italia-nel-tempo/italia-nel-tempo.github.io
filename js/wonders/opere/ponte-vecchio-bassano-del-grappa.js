// ponte-vecchio-bassano-del-grappa: il ponte coperto di legno scuro col tetto di coppi a due falde, su quattro piloni a
// sperone nel Brenta. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { WATER, beam, box, jitter, plate, shade, strut, tiled, work } from "../parts.js";

export default work("ponte-vecchio-bassano-del-grappa", { lunghezza_m: 65, larghezza_m: 8, altezza_m: 13, campate: 5, piloni: 4, ingombro_z_m: 20 }, (p, fine, m) => {
  const WOOD = "#6d3c2e", DARK = "#4a2a21", RAIL = "#7f4a37", TILE = "#b26a4c", STONE = "#bdb09a";
  const L = m.lunghezza_m / 2, W = m.larghezza_m / 2, bay = m.lunghezza_m / m.campate;
  const FLOOR = 6.8, EAVE = 10.9, H = m.altezza_m;
  const piers = Array.from({ length: m.piloni }, (_, k) => -L + (k + 1) * bay);

  // il piano: il tavolato e la grande trave
  beam(p, { from: -L, to: L, n: 1, z: [-W, W], y0: FLOOR - 1.1, y1: FLOOR, color: WOOD, top: "#8a6a52" });
  for (const x of piers) {
    // lo sperone: pali fitti che salgono inclinati da monte e da valle
    for (const s of [-1, 1]) {
      const tip = [x, 0, s * m.ingombro_z_m / 2], crest = [x, 3.5, s * (W - 0.4)];
      for (const t of [-1, 1]) {
        const a = [x + t * 2.5, 0, s * (W - 0.4)], c = [x + t * 1.1, 3.5, s * (W - 0.4)];
        p.tri(a, tip, crest, DARK);
        p.tri(a, crest, c, WOOD);
        if (fine) for (const y of [0.9, 1.8, 2.6]) {
          const k = y / 3.5, at = u => [x + t * (2.5 - 1.4 * k) * (1 - u) + t * 0.02, y, s * (W - 0.4 + (m.ingombro_z_m / 2 - W + 0.4) * (1 - k) * u)];
          p.quad(at(0), at(1), [at(1)[0] + t * 0.06, y + 0.25, at(1)[2]], [at(0)[0] + t * 0.06, y + 0.25, at(0)[2]], RAIL);
        }
      }
    }
    box(p, [x - 1.1, x + 1.1], [0, 3.5], [-W + 0.4, W - 0.4], DARK);
    // i pali e i saettoni che si aprono verso le campate
    for (const z of fine ? [-W + 0.6, 0, W - 0.6] : [-W + 0.6, W - 0.6]) {
      strut(p, [x, 3.5, z, 0.45, 0.3], [x, FLOOR - 1.1, z, 0.45, 0.3], WOOD);
      for (const t of [-1, 1]) strut(p, [x + t * 0.7, 3.2, z, 0.35, 0.25], [x + t * 4.2, FLOOR - 1.1, z, 0.35, 0.25], WOOD, { top: null });
    }
  }
  for (const s of [-1, 1]) {
    box(p, [s * L - (s > 0 ? 1.8 : 0), s * L + (s < 0 ? 1.8 : 0)], [0, FLOOR - 1.1], [-W - 0.3, W + 0.3], STONE);
  }
  // il portico: colonne sui due fianchi, parapetto, trave di gronda e tetto a due falde
  const per = fine ? 5 : 2, n = m.campate * per;
  for (const s of [-1, 1]) {
    const z = s * (W - 0.6);
    for (let k = 0; k <= n; k++) {
      const x = -L + 0.35 + (m.lunghezza_m - 0.7) * k / n;
      box(p, [x - 0.3, x + 0.3], [FLOOR, EAVE - 0.6], [z - 0.22, z + 0.22], DARK, { top: null });
    }
    beam(p, { from: -L, to: L, z: [z - 0.3, z + 0.3], y0: EAVE - 0.6, y1: EAVE, color: WOOD });
    const r = s * (W - 0.15);
    beam(p, { from: -L, to: L, z: [r - 0.14, r + 0.14], y0: FLOOR + 1, y1: FLOOR + 1.3, color: RAIL });
    if (fine) for (let k = 0; k < 90; k++) {
      const x = -L + m.lunghezza_m * (k + 0.5) / 90;
      p.quad([x - 0.13, FLOOR, r], [x + 0.13, FLOOR, r], [x + 0.13, FLOOR + 1, r], [x - 0.13, FLOOR + 1, r], RAIL);
    } else p.quad([-L, FLOOR, r], [L, FLOOR, r], [L, FLOOR + 0.6, r], [-L, FLOOR + 0.6, r], RAIL);
    const eave = s * W, a = [-L, EAVE, eave], b = [L, EAVE, eave], c = [L, H, 0], d = [-L, H, 0];
    if (fine) tiled(p, a, b, c, d, 26, TILE); else p.quad(a, b, c, d, TILE);
    p.quad([-L, EAVE - 0.35, eave], [L, EAVE - 0.35, eave], b, a, shade(TILE, 0.6));
  }
  for (const x of [-L, L]) p.tri([x, EAVE, -W], [x, EAVE, W], [x, H, 0], WOOD);

  p.land(() => {
    const z = m.ingombro_z_m / 2;
    // il fiume a strisce appena diverse, con la corrente
    for (let k = 0; k < 20; k++) {
      const [a, b] = [k, k + 1].map(i => -L + 2 * L * i / 20);
      plate(p, [[a, z], [b, z], [b, -z], [a, -z]], 0.1, shade(WATER, 0.94 + jitter(k) * 0.12));
    }
    if (fine) for (let k = 0; k < 10; k++) {
      const x = -27 + 6 * k, at = (k % 2 ? 1 : -1) * 8.4;
      p.quad([x - 1.6, 0.14, at], [x + 1.6, 0.14, at], [x + 1.6, 0.14, at + 0.22], [x - 1.6, 0.14, at + 0.22], "#8fb0c2");
    }
  });
}, { turned: true });
