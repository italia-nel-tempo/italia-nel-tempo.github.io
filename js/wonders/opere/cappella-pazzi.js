// cappella-pazzi: il portico a sei colonne con l'arco in mezzo, la tettoia scura sopra e la cupoletta conica col lanternino.
// Membro del complesso di Santa Croce: sta come nel mondo, col portico rivolto verso ovest-nord-ovest. Le regole di WORKS.
import { TILE, box, column, cross, disc, drum, faces, line, moved, pane, plate, shade, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export const ASSE = 29.5 * Math.PI / 180, SPOSTA = [-1.22, -1.27];

export default work("cappella-pazzi", {
  lunghezza_m: 26.6, larghezza_m: 18.6, altezza_m: 27, altezza_portico_m: 12.6, colonne: 6,
}, (p, fine, m) => {
  const STONE = "#d8ccb4", TRIM = "#eee6d4", SERENA = "#8f897e", PLASTER = "#e8d6bd", OCHRE = "#d8b781", ROOF = "#95604b", DARK = "#33302c";
  const D = m.lunghezza_m / 2, W = m.larghezza_m / 2, H = m.altezza_portico_m, T = m.altezza_m;
  const front = -D, wallX = front + 5.3, CAP = 7.6, SPRING = CAP + 1.4;
  // qui x va dal portico verso il fondo e z a destra di chi guarda la facciata
  p.within(moved(-SPOSTA[0], 0, -SPOSTA[1], -ASSE), () => {
    // --- il portico: sei colonne, l'arco di mezzo e l'attico a riquadri -------------------------------------------------
    const zs = [-8.5, -5.6, -2.7, 2.7, 5.6, 8.5];
    for (const z of zs.slice(0, m.colonne)) {
      column(p, front + 0.6, z, { y0: 0, y1: CAP, r0: 0.52, r1: 0.44, n: fine ? 8 : 4, flute: 1, cap: fine ? [0.68, 0.35, 0.3] : null, color: TRIM });
    }
    const f = line([front, -W], [front, W]);
    for (const s of [-1, 1]) {
      const zz = s < 0 ? [-W, -2.7] : [2.7, W];
      box(p, [front, wallX], [CAP, CAP + 0.9], zz, TRIM, { low: SERENA });
      box(p, [front + 0.2, wallX], [CAP + 0.9, H], zz, STONE, { low: STONE });
      if (fine) for (let k = 0; k < 3; k++) {
        const u = W + s * (3.9 + k * 1.9);
        pane(p, f, u, 0.72, CAP + 1.4, H - 0.9, shade(STONE, 0.8), -0.15);
      }
      box(p, [front - 0.15, wallX], [H - 0.5, H], zz, TRIM, { low: SERENA });
    }
    // l'arco di mezzo: ghiera chiara, fondo in ombra
    const seg = fine ? 10 : 4;
    arched(p, f, W, 2.7, CAP, SPRING, { seg, color: TRIM, w: -0.12 });
    box(p, [front + 0.25, wallX], [CAP, H], [-2.7, 2.7], STONE, { low: STONE });
    arched(p, f, W, 2.2, CAP, SPRING, { seg, color: shade(SERENA, 0.75), w: -0.04 });
    disc(p, f, W, SPRING + 0.7, 0.8, TRIM, 0.04, fine ? 10 : 6);
    // il muro dietro il portico, con la porta e le finestre centinate
    const g = line([wallX, -W], [wallX, W]);
    wall(p, g, { y0: 0, y1: CAP, w: 0.05, color: STONE, low: shade(STONE, 0.7) });
    pane(p, g, W, 1.5, 0, 4.6, SERENA, 0.14);
    pane(p, g, W, 1.1, 0, 4.2, DARK, 0.22);
    for (const u of [-7, -4.1, 4.1, 7]) arched(p, g, W + u, 0.75, 1.6, 5.2, { seg: fine ? 6 : 2, color: DARK, w: 0.14 });

    // --- la tettoia sul portico, scura sotto -----------------------------------------------------------------------------
    for (const z of [-W + 0.5, -5.6, -2.7, 2.7, 5.6, W - 0.5]) box(p, [front + 0.3, front + 0.75], [H, H + 2.4], [z - 0.22, z + 0.22], "#5a4636");
    box(p, [front + 2.6, wallX], [H, H + 2.4], [-W, W], shade(OCHRE, 0.62), { top: null });
    p.quad([front, H + 2.3, -W], [front, H + 2.3, W], [wallX + 0.5, H + 4.1, W], [wallX + 0.5, H + 4.1, -W], ROOF);
    p.quad([front, H + 1.95, -W], [front, H + 1.95, W], [front, H + 2.3, W], [front, H + 2.3, -W], "#5a4636");

    // --- il corpo della cappella e la scarsella ---------------------------------------------------------------------------
    box(p, [wallX, D - 5], [0, H + 3], [-W, W], OCHRE, { low: shade(OCHRE, 0.72), top: null });
    p.quad([wallX, H + 3, -W], [wallX, H + 3, W], [0, H + 4.4, W], [0, H + 4.4, -W], ROOF);
    p.quad([0, H + 4.4, -W], [0, H + 4.4, W], [D - 5, H + 3, W], [D - 5, H + 3, -W], shade(ROOF, 0.9));
    for (const z of [-W, W]) p.tri([wallX, H + 3, z], [D - 5, H + 3, z], [0, H + 4.4, z], OCHRE);
    box(p, [D - 5, D], [0, 10.5], [-4.6, 4.6], OCHRE, { low: shade(OCHRE, 0.72), top: ROOF });
    if (fine) for (const h of faces([wallX, D - 5], [-W, W])) if (h.span > 15) for (const u of [h.span * 0.3, h.span * 0.7]) pane(p, h, u, 0.7, 10, 13, DARK);

    // --- il tamburo con gli occhi, il cono di coppi e il lanternino -------------------------------------------------------
    const cx = 2, n = fine ? 20 : 10, R = 6.7, y0 = H + 3.4, y1 = y0 + 4.4;
    drum(p, { x: cx, n, r0: R, y0, y1, color: PLASTER, low: shade(PLASTER, 0.82), top: null });
    drum(p, { x: cx, n, r0: R + 0.5, y0: y1, y1: y1 + 0.35, color: SERENA, top: null });
    drum(p, { x: cx, n, r0: R + 0.5, r1: 3.6, y0: y1 + 0.35, y1: y1 + 2.4, color: ROOF, top: null });
    drum(p, { x: cx, n, r0: 3.6, r1: 1.4, y0: y1 + 2.4, y1: y1 + 3.5, color: shade(ROOF, 1.08), top: PLASTER });
    for (let k = 0; k < 12; k += fine ? 1 : 3) {
      const a = (k + 0.5) / 12 * Math.PI * 2, [s, c] = [Math.sin(a), Math.cos(a)];
      const eye = (u, y, w) => [cx + (R + w) * s + u * c, y, (R + w) * c - u * s];
      disc(p, eye, 0, y0 + 2.3, 0.62, SERENA, 0.1, fine ? 8 : 4);
      if (fine) disc(p, eye, 0, y0 + 2.3, 0.4, DARK, 0.18, 8);
    }
    const base = y1 + 3.5;
    if (fine) for (let k = 0; k < 6; k++) {
      const a = k / 6 * Math.PI * 2;
      box(p, [cx + Math.sin(a) - 0.18, cx + Math.sin(a) + 0.18], [base, base + 1.8], [Math.cos(a) - 0.18, Math.cos(a) + 0.18], TRIM);
    } else drum(p, { x: cx, n: 6, r0: 0.9, y0: base, y1: base + 1.8, color: SERENA, top: null });
    drum(p, { x: cx, n: fine ? 8 : 6, r0: 1.45, r1: 0, y0: base + 1.8, y1: T - 0.8, color: ROOF });
    cross(p, [cx, 0], T - 1.2, T, "#6b6458", fine ? 0.35 : 0, 0.14);
  });
}, { giro: 120 });
