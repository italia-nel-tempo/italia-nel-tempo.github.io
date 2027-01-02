// teatro-di-san-carlo: sulla strada il portico scuro a cinque arcate nel bugnato, con sopra la loggia chiara di colonne
// ioniche, l'attico con l'insegna e il gruppo di statue; dietro, il tetto della sala e la torre della scena. Membro di un
// complesso: sta come nel mondo. Le regole di WORKS (works.js).
import { arc, box, columns, drum, hall, line, moved, pane, pine, shade, slab, wall, work } from "../parts.js";

export default work("teatro-di-san-carlo", {
  larghezza_m: 58, lunghezza_m: 90, facciata_m: 42, altezza_facciata_m: 23, altezza_m: 30, colonne: 14, arcate: 5,
}, (p, fine, m) => {
  const BASE = "#8a8178", CREAM = "#e7dbbd", WHITE = "#f3eee0", RELIEF = "#d6c49a", DARK = "#352c26", ROOF = "#a7705a", SIDE = "#cbb996", GOLD = "#c9a352";
  const ang = 211 * Math.PI / 180, F = m.facciata_m / 2, HF = m.altezza_facciata_m, Z = m.lunghezza_m / 2;
  // locale: la facciata guarda +z e il corpo basso le sta a sinistra; il giro porta la facciata a nord-nord-ovest
  const cx = (m.larghezza_m - m.facciata_m) / 2;
  p.within(moved(0.49, 0, -0.85, ang), () => p.within(moved(cx, 0, 0), () => {
    hall(p, [-F, F], [-Z + 14, Z - 7], [0, HF - 3, HF + 2], { axis: "z", color: CREAM, tile: ROOF, over: 0, hip: 6 });
    hall(p, [-F + 2, F - 2], [-Z, -Z + 16], [0, m.altezza_m - 4, m.altezza_m], { axis: "x", color: SIDE, tile: ROOF, over: 0 });
    hall(p, [-F - (m.larghezza_m - m.facciata_m), -F], [-Z, Z - 14], [0, 13, 15.5], { axis: "z", color: SIDE, tile: ROOF, over: 0, hip: 4 });
    p.land(() => { for (const z of [Z - 10, Z - 3]) pine(p, [-F - 8, 0, z], 12, 4, fine); });

    // finestre sui fianchi
    if (fine) for (const f of [line([F, Z - 7], [F, -Z + 14]), line([-F - 16, -Z], [-F - 16, Z - 14])]) {
      for (let u = 4; u < f.span - 2; u += 6.5) for (const y of [2, 7.5, 12.5]) if (y < 10 || f(0, 0)[0] > 0) pane(p, f, u, 0.9, y, y + 3, DARK, 0.1);
    }

    // sul retro della scena due file di finestre
    if (fine) for (let k = -2; k <= 2; k++) for (const y of [4, 12, 19]) pane(p, line([F - 2, -Z], [-F + 2, -Z]), F - 2 + k * 6.5, 1, y, y + 3, DARK, 0.1);

    // --- portico: cinque arcate nel bugnato, un passo davanti alla sala -------------------------------------------------
    const zf = Z, half = 2.7, step = 7.4, spring = 5.6, y1 = 12.6;
    const front = line([-F, zf], [F, zf]);
    const outline = [[-F, 0]], seg = fine ? 7 : 3;
    for (let k = 0; k < m.arcate; k++) {
      const x = (k - (m.arcate - 1) / 2) * step;
      outline.push([x - half, 0], ...arc(x - half, x + half, spring, half, seg), [x + half, 0]);
    }
    outline.push([F, 0], [F, y1], [-F, y1]);
    slab(p, { outline, z: [zf - 1.4, zf], color: BASE, reveal: shade(BASE, 0.65), cut: (a, b) => a[1] > 0 || b[1] > 0 });
    for (const x of [-F, F]) wall(p, x < 0 ? line([x, zf - 7], [x, zf]) : line([x, zf], [x, zf - 7]), { y0: 0, y1, color: BASE });
    pane(p, front, F, F - 1, 0, 9.4, DARK, -4);
    if (fine) for (let y = 1; y < y1 - 0.5; y += 1.1) for (let k = 0; k <= m.arcate; k++) {
      const a = k ? (k - 1 - (m.arcate - 1) / 2) * step + half + 0.1 : -F, b = k < m.arcate ? (k - (m.arcate - 1) / 2) * step - half - 0.1 : F;
      pane(p, front, F + (a + b) / 2, (b - a) / 2, y, y + 0.1, shade(BASE, 0.72), 0.04);
    }
    // i rilievi chiari sopra le arcate
    for (let k = 0; k < m.arcate; k++) pane(p, front, F + (k - 2) * step, k % 2 ? 1.6 : k === 2 ? 3.6 : 2.4, 9.6, 11.6, RELIEF, 0.1);
    // balcone
    box(p, [-F - 0.6, F + 0.6], [y1, y1 + 0.8], [zf - 7, zf + 0.9], CREAM, { low: shade(BASE, 0.7) });
    wall(p, line([-F, zf + 0.7], [F, zf + 0.7]), { y0: y1 + 0.8, y1: y1 + 1.9, color: shade(CREAM, 0.95), low: shade(CREAM, 0.9) });

    // --- loggia: le colonne davanti al muro, i due blocchi con le lapidi, trabeazione e attico --------------------------
    const zl = zf - 2.6, loggia = line([-F, zl], [F, zl]);
    wall(p, loggia, { y0: y1 + 0.8, y1: 19.6, color: shade(CREAM, 0.9), low: shade(CREAM, 0.85) });
    const side = 7, n = m.colonne, span = 2 * F - 2 * side, bay = span / n;
    for (let k = 0; k < n; k++) {
      const u = side + (k + 0.5) * bay;
      if (fine) columns(p, line([-F, zf - 0.7], [F, zf - 0.7]), { u0: u, n: 1, y0: y1 + 0.8, y1: 19.6, r: 0.48, sides: 7, color: WHITE });
      else pane(p, loggia, u, 0.45, y1 + 0.8, 19.6, WHITE, 1.9);
    }
    if (fine) for (let k = 0; k <= n; k++) pane(p, loggia, side + k * bay, 0.55, y1 + 1.6, 18, DARK, 0.1);
    for (const x0 of [-F, F - side]) {
      box(p, [x0, x0 + side], [y1 + 0.8, 19.6], [zl, zf - 0.3], CREAM, { top: null });
      for (const y of [15, 16.4, 17.8]) pane(p, front, F + x0 + side / 2, 2, y, y + 0.7, shade(RELIEF, 0.85), -0.2);
    }
    box(p, [-F - 0.5, F + 0.5], [19.6, 20.9], [zf - 7, zf + 0.5], CREAM, { low: shade(CREAM, 0.6) });
    box(p, [-F + 0.6, F - 0.6], [20.9, HF], [zf - 6, zf - 0.2], WHITE, { low: CREAM });
    pane(p, front, F, 4.5, 21.3, 22.5, shade(CREAM, 0.72), -0.1);
    for (const d of [-13, 13]) pane(p, front, F + d, 2.6, 21.4, 22.4, GOLD, -0.1);
    // il gruppo di statue della Partenope
    for (const [x, h] of [[-2.4, 1.6], [0, 3.2], [2.4, 1.6]]) drum(p, { x, z: zf - 1.4, n: 5, r0: 1, r1: 0.25, y0: HF, y1: HF + h, color: WHITE });
  }));
}, { turned: false, giro: 100 });
