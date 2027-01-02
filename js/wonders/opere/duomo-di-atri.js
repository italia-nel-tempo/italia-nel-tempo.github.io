// duomo-di-atri: la facciata di pietra, quadra e liscia, col rosone a dodici raggi sotto la ghimberga e il portale strombato,
// e dietro a sinistra il campanile quadrato che finisce con l'ottagono di mattoni e la guglia. Le regole di WORKS (works.js).
// Fronte verso +z. I pezzi comuni sono in parts.js.
import { box, disc, drum, faces, line, mix, pane, roof, rose, shade, sides, work, TILE } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("duomo-di-atri", {
  chiesa_lunghezza_m: 56.6, facciata_m: 24.7, larghezza_m: 30, altezza_m: 57, facciata_alta_m: 21, raggi_rosone: 12,
}, (p, fine, m) => {
  const STONE = "#c9b48c", OLD = "#b59f78", TRIM = "#ded0ae", WHITE = "#ebe5d6", BRICK = "#c29468", DARK = "#3a2d22", DOOR = "#6a4329";
  const Z = m.chiesa_lunghezza_m / 2, W = m.facciata_m / 2, CX = (m.larghezza_m - m.facciata_m) / 2, H = m.facciata_alta_m, EAVE = 14, RIDGE = 19.5;

  // il corpo: fianchi, retro e tetto a due falde
  const x = [CX - W + 0.25, CX + W - 0.25];
  box(p, x, [0, EAVE], [-Z, Z - 1.2], OLD, { top: null });
  roof(p, [CX - W, CX + W], [-Z, Z - 1.2], [EAVE, RIDGE], { axis: "z", color: TILE, wall: OLD });
  // sul fianco destro le lesene, le finestre alte e strette e i tre portali bianchi con la ghimberga
  const side = line([x[1], Z - 1.2], [x[1], -Z]);
  for (let k = 0; k < (fine ? 9 : 5); k++) {
    const u = (k + 0.5) * side.span / (fine ? 9 : 5);
    arched(p, side, u, 0.45, 6.5, 11.6, { seg: 2, color: "#3f5560" });
    if (fine) pane(p, side, u + side.span / 18, 0.4, 0, EAVE - 0.2, TRIM, 0.15);
  }
  for (const u of [9, 24, 45]) {
    pane(p, side, u, 2.4, 0, 6, WHITE, 0.3);
    p.tri(side(u - 2.4, 6, 0.3), side(u + 2.4, 6, 0.3), side(u, 8.8, 0.3), WHITE);
    arched(p, side, u, 1.4, 0, 4.4, { seg: fine ? 5 : 2, color: DOOR, w: 0.45 });
  }

  // la facciata: uno schermo quadro, più alto del tetto
  box(p, [CX - W, CX + W], [0, H - 1], [Z - 1.2, Z - 0.3], STONE, { low: shade(STONE, 0.8) });
  const f = line([CX - W, Z - 0.3], [CX + W, Z - 0.3]), mid = W;
  // zoccolo, cornice a metà, lesene ai capi e il fregio di archetti in cima
  box(p, [CX - W, CX + W], [0, 0.8], [Z - 0.4, Z], OLD);
  box(p, [CX - W, CX + W], [10, 10.35], [Z - 0.4, Z - 0.05], TRIM);
  box(p, [CX - W, CX + W], [H - 1, H], [Z - 1.4, Z], TRIM, { low: shade(TRIM, 0.75) });
  for (const u of [0.4, W * 0.55, W * 1.45, 2 * W - 0.4]) pane(p, f, u, 0.4, 0.8, H - 1, TRIM, 0.08);
  for (let k = 0; k < (fine ? 20 : 8); k++) arched(p, f, (k + 0.5) * f.span / (fine ? 20 : 8), f.span / (fine ? 56 : 24), H - 2, H - 1.5, { seg: 2, color: DARK, w: 0.12 });
  // il portale strombato con la lunetta
  arched(p, f, mid, 4, 0, 6, { seg: fine ? 10 : 4, color: WHITE, w: 0.14 });
  arched(p, f, mid, 3, 0, 6, { seg: fine ? 10 : 4, color: OLD, w: 0.24 });
  arched(p, f, mid, 2.2, 0, 6, { seg: fine ? 10 : 4, color: "#c8a28a", w: 0.34 });
  pane(p, f, mid, 2.2, 0, 5.6, DOOR, 0.44);
  pane(p, f, mid, 2.3, 5.6, 6.1, WHITE, 0.5);
  // il rosone sotto la ghimberga
  const y = 14.2, R = 3.1;
  for (const s of [-1, 1]) p.quad(f(mid + s * 4.6, y + 0.6, 0.16), f(mid + s * 4.1, y + 0.6, 0.16), f(mid, y + 4.9, 0.16), f(mid, y + 5.6, 0.16), WHITE);
  if (fine) rose(p, f, mid, y, R, { n: m.raggi_rosone, stone: WHITE, w: 0.18, seg: 24 });
  else { disc(p, f, mid, y, R, WHITE, 0.18, 10); disc(p, f, mid, y, R * 0.72, DARK, 0.28, 10); }
  // le buche pontaie della facciata
  if (fine) for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) {
    const u = 2 + i * 3.45;
    if (Math.abs(u - mid) > 5.5) pane(p, f, u, 0.18, 3 + j * 4.2 + (i % 2), 3.35 + j * 4.2 + (i % 2), DARK, 0.06);
  }

  // il campanile: fusto quadrato, cella con le aperture, i quattro pinnacoli, l'ottagono di mattoni e la guglia
  const tx = -m.larghezza_m / 2 + 4.5, tz = -14, S = 4.3;
  const bx = [tx - S, tx + S], bz = [tz - S, tz + S];
  box(p, bx, [0, 36], bz, STONE, { low: shade(STONE, 0.8), top: null });
  for (const y0 of [24, 35]) box(p, [tx - 4.5, tx + 4.5], [y0, y0 + 1], [tz - 4.5, tz + 4.5], TRIM, { low: shade(TRIM, 0.72) });
  for (const g of faces(bx, bz)) {
    arched(p, g, g.span / 2, 1.7, 27, 31.5, { seg: fine ? 6 : 2, color: TRIM, w: 0.08 });
    arched(p, g, g.span / 2, 1.2, 27.4, 31.5, { seg: fine ? 6 : 2, color: DARK, w: 0.16 });
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    drum(p, { x: tx + a * 3.6, z: tz + b * 3.6, n: 4, r0: 0.9, y0: 36, y1: 38.6, color: TRIM, top: null });
    drum(p, { x: tx + a * 3.6, z: tz + b * 3.6, n: 4, r0: 1.1, r1: 0, y0: 38.6, y1: 41.4, color: BRICK });
  }
  drum(p, { x: tx, z: tz, n: 8, r0: 3.5, y0: 36, y1: 46, color: BRICK, top: null });
  drum(p, { x: tx, z: tz, n: 8, r0: 3.9, y0: 45.4, y1: 46.2, color: TRIM });
  for (const g of sides(8, 3.5)) {
    const at = (u, y0, w) => { const [a, b, c] = g(u, y0, w); return [a + tx, b, c + tz]; };
    arched(p, at, g.span / 2, 0.6, 37.5, 40.2, { seg: fine ? 4 : 2, color: DARK });
    if (fine) disc(p, at, g.span / 2, 43, 0.6, DARK, 0.1, 8);
  }
  if (fine) for (const k of [0, 1, 2, 3]) {
    const a = (k + 0.5) * Math.PI / 2;
    drum(p, { x: tx + 3.2 * Math.sin(a), z: tz + 3.2 * Math.cos(a), n: 4, r0: 0.55, r1: 0, y0: 46.2, y1: 48.6, color: TRIM });
  }
  drum(p, { x: tx, z: tz, n: 8, r0: 2.9, r1: 0, y0: 46.2, y1: 55.6, color: mix(BRICK, TRIM, 0.35), low: BRICK });
  box(p, [tx - 0.15, tx + 0.15], [55, m.altezza_m], [tz - 0.15, tz + 0.15], "#6d6250");
  drum(p, { x: tx, z: tz, n: 5, r0: 0.5, y0: 55.6, y1: 56.2, color: "#a88c46" });
}, { turned: true });
