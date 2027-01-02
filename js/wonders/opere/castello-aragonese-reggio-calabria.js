// castello-aragonese-reggio-calabria: i due torrioni tondi, scarpati, con la corona di archetti a due terzi, e fra loro
// l'alta cortina merlata di pietrame. Le regole di WORKS (works.js). Fronte verso +z (i torrioni). I pezzi comuni sono in
// parts.js.
import { corbels, drum, jitter, line, merlons, pane, plate, ringAt, shade, work } from "../parts.js";

// contorno sulla mappa, con la cortina fra i torrioni messa lungo x
const OUT = [[-14.9,17.5],[13.5,17.4],[23,10.7],[22.3,-12.4],[17.8,-14.7],[26.1,-15.8],[24.4,-23.5],[18,-25.9],[11.5,-25.7],[7.6,-23.4],[5.1,-16],[12.9,-15.3],[2.2,-12.2],[2.5,-8.8],[-16.5,-7.8],[-20.6,-2.7],[-20.3,10.7]];
// torrioni: centro e cima
const TOWERS = [[-21.5, 18.2, 21], [21.5, 18.4, 22]];

export default work("castello-aragonese-reggio-calabria", {
  larghezza_m: 58.4, profondita_m: 52.3, altezza_m: 22, torrione_diametro_m: 15, torrioni: 2,
}, (p, fine, m) => {
  const STONE = "#bda781", LOW = "#9a8666", TOP = "#d2bd96", PLASTER = "#d6c8a6", DARK = "#3c3125", FLOOR = "#a8957a";
  const R = m.torrione_diametro_m / 2, H = 18;

  // i muri dietro, più bassi e rotti, lungo il contorno
  OUT.forEach((a, k) => {
    const b = OUT[(k + 1) % OUT.length];
    if (k === 0) return;
    const h = 11 + jitter(k * 3) * 3;
    p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], [LOW, LOW, STONE, STONE]);
  });
  plate(p, OUT, 9, FLOOR);

  // la cortina del fronte: il muro alto, la fascia di archetti e i merli
  const front = line([-18, 17.4], [18, 17.4]);
  p.quad(front(0, 0), front(36, 0), front(36, H), front(0, H), [LOW, LOW, STONE, STONE]);
  p.quad(front(0, 0, 1.2), front(36, 0, 1.2), front(36, 4, 0), front(0, 4, 0), [shade(LOW, 0.9), shade(LOW, 0.9), LOW, LOW]);
  p.quad(front(6, 6, 0.08), front(30, 6, 0.08), front(30, 12.4, 0.08), front(6, 12.4, 0.08), PLASTER);
  p.quad(front(0, H), front(36, H), front(36, H, -2), front(0, H, -2), TOP);
  p.quad(front(0, 9, -2), front(36, 9, -2), front(36, H, -2), front(0, H, -2), shade(STONE, 0.8));
  merlons(p, front, { u0: 6, u1: 30, n: fine ? 9 : 5, y: H, h: 1.2, share: 0.66, deep: 1, color: STONE, plain: !fine });
  if (fine) {
    corbels(p, front, { u0: 4, u1: 32, n: 20, y0: 12.6, y1: 14.2, out: 0.7, lip: 0.5, color: TOP, dark: DARK });
    for (const [u, y] of [[14, 7.5], [22, 7.5], [19, 15.8]]) pane(p, front, u, 0.6, y, y + 1.2, DARK, 0.2);
  } else corbels(p, front, { u0: 4, u1: 32, n: 6, y0: 12.6, y1: 14.2, out: 0.7, lip: 0.5, color: TOP, dark: DARK });

  // le pietre a vista del pietrame sulla cortina
  if (fine) for (let k = 0; k < 120; k++) {
    const u = 4 + jitter(k * 3) * 28, y = 0.8 + jitter(k * 7) * 16;
    if (y > 12 && y < 15.2) continue;
    p.quad(front(u, y, y < 4 ? 1.3 - y * 0.3 : 0.1), front(u + 0.8, y, y < 4 ? 1.3 - y * 0.3 : 0.1), front(u + 0.8, y + 0.4, y < 4 ? 1.18 - y * 0.3 : 0.1),
      front(u, y + 0.4, y < 4 ? 1.18 - y * 0.3 : 0.1), k % 3 ? shade(STONE, 0.82) : TOP);
  }

  // i due torrioni
  const n = fine ? 28 : 12;
  for (const [x, z, top] of TOWERS) {
    drum(p, { x, z, n, r0: R + 0.25, r1: R - 0.5, y0: 0, y1: 6, color: STONE, low: LOW, top: null });
    drum(p, { x, z, n, r0: R - 0.5, y0: 6, y1: top - 0.9, color: shade(STONE, 1.04), low: STONE, top: FLOOR });
    drum(p, { x, z, n, r0: R - 0.75, y0: top - 0.9, y1: top, color: TOP, top: shade(TOP, 0.9) });
    if (fine) drum(p, { x, z, n, r0: R - 0.3, y0: 5.8, y1: 6.4, color: TOP, top: null });
    const ring = ringAt(x, z, R - 0.5);
    corbels(p, ring, { n: fine ? 24 : 8, y0: 12.6, y1: 14.4, out: 0.8, lip: 0.6, color: TOP, dark: DARK, cut: n });
    if (fine) for (let k = 0; k < 90; k++) {
      const u = jitter(k * 5 + x), y = 7 + jitter(k * 11 + x) * 13;
      if (y > 12 && y < 15.6 || y > top - 1.4) continue;
      p.quad(ring(u, y, 0.04), ring(u + 0.014, y, 0.04), ring(u + 0.014, y + 0.4, 0.04), ring(u, y + 0.4, 0.04), k % 3 ? shade(STONE, 0.82) : TOP);
    }
    if (fine) for (const u of [0.06, 0.9]) pane(p, ring, u, 0.018, 8, 9.4, DARK, 0.2);
  }
}, { turned: true });
