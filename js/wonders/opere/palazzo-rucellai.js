// palazzo-rucellai: la facciata chiara e piatta scandita a griglia da tre ordini di lesene, una sopra l'altra, con le due
// trabeazioni scolpite, le bifore ad arco, i due portali e il cornicione poco sporgente con la loggetta. La facciata su via
// della Vigna Nuova guarda +z. I pezzi comuni sono in parts.js.
import { box, disc, light, line, pane, shade, wall, work } from "../parts.js";

export default work("palazzo-rucellai", {
  larghezza_m: 26.9, profondita_m: 37.9, altezza_m: 23, finestre: 7, lesene: 8,
}, (p, fine, m) => {
  const STONE = "#c9b48a", PILASTER = "#e2d2aa", TRIM = "#ead9b2", RING = "#d9c599", GLASS = "#352b23", PLASTER = "#d9c296",
    TILE = "#92604a", IRON = "#5c4a3a";
  const out = 1.3, X = m.larghezza_m / 2, D = m.profondita_m / 2, Z = D - out, H = m.altezza_m;
  const front = line([-X, Z], [X, Z]), span = front.span, bay = span / m.finestre;

  // --- il blocco: fianchi e retro intonacati, la facciata di pietraforte piatta ------------------------------------------
  box(p, [-X, X], [0, H - 1.4], [-D, Z - 0.02], PLASTER, { low: shade(PLASTER, 0.76), top: shade(TILE, 0.85) });
  wall(p, front, { y0: 0, y1: H - 1.4, color: STONE, low: shade(STONE, 0.74) });
  // le righe del bugnato liscio
  if (fine) for (let y = 1.6, row = 0; y < H - 2; y += 0.72, row++) {
    pane(p, front, span / 2, span / 2, y, y + 0.08, shade(STONE, 0.72), 0.03);
    for (let u = (row % 2) * 0.8 + 0.6; u < span - 0.2; u += 1.7) pane(p, front, u, 0.04, y, y + 0.72, shade(STONE, 0.72), 0.035);
  }
  // la panca di via, le due trabeazioni e il cornicione
  const ledge = (y0, y1, w, color) => {
    p.quad(front(0, y0, w), front(span, y0, w), front(span, y1, w), front(0, y1, w), color);
    p.quad(front(0, y1, w), front(span, y1, w), front(span, y1), front(0, y1), shade(color, 1.1));
  };
  ledge(0, 0.6, 0.8, shade(STONE, 0.8));
  for (const y of [8.4, 14.9]) {
    ledge(y, y + 0.75, 0.5, TRIM);
    if (fine) for (let u = 0.5; u < span - 0.3; u += 0.75) pane(p, front, u, 0.2, y + 0.16, y + 0.55, shade(TRIM, 0.72), 0.53);
  }
  ledge(H - 2, H - 1.4, 0.4, TRIM);
  ledge(H - 1.4, H - 0.6, 0.5, shade(STONE, 0.45));
  if (fine) for (let k = 0; k <= 26; k++) {
    const u = 0.3 + k * (span - 0.6) / 26;
    p.quad(front(u - 0.22, H - 1.4, 0.55), front(u + 0.22, H - 1.4, 0.55), front(u + 0.22, H - 0.6, 1.1), front(u - 0.22, H - 0.6, 1.1), TRIM);
  }
  ledge(H - 0.6, H, out, shade(TRIM, 0.9));

  // --- le lesene dei tre ordini, coi capitelli --------------------------------------------------------------------------
  const half = 0.42;
  for (let k = 0; k < m.lesene; k++) {
    const u = Math.max(half, Math.min(span - half, k * bay));
    for (const [y0, y1] of [[0.6, 8.4], [9.15, 14.9], [15.65, H - 2]]) {
      pane(p, front, u, half, y0, y1, PILASTER, 0.36);
      if (!fine) continue;
      for (const s of [-1, 1]) p.quad(front(u + s * half, y0), front(u + s * half, y0, 0.36), front(u + s * half, y1, 0.36), front(u + s * half, y1), shade(PILASTER, 0.7));
      pane(p, front, u, half + 0.16, y1 - 0.55, y1, TRIM, 0.42);
    }
  }

  // --- le bifore dei due piani alti e i portali con le finestrelle quadrate ---------------------------------------------
  for (let k = 0; k < m.finestre; k++) {
    const u = (k + 0.5) * bay;
    for (const y of [10, 16.5]) {
      light(p, front, u, 1.05, y, y + 2.5, { frame: RING, edge: 0.5, color: GLASS, seg: fine ? 6 : 2, w: 0.1 });
      if (!fine) continue;
      pane(p, front, u, 0.1, y, y + 2.5, TRIM, 0.24);
      disc(p, front, u, y + 3, 0.24, TRIM, 0.24, 6);
      pane(p, front, u, 1.05, y + 2.45, y + 2.62, TRIM, 0.24);
    }
    const door = k === 1 || k === 4;
    if (door) {
      pane(p, front, u, 1.35, 0, 5.2, TRIM, 0.16); pane(p, front, u, 0.95, 0, 4.6, "#2c231b", 0.22);
    }
    if (!fine) continue;
    pane(p, front, u, 0.75, 5.9, 7.3, TRIM, 0.12); pane(p, front, u, 0.5, 6.1, 7.1, GLASS, 0.18);
    if (!door) pane(p, front, u, 0.3, 2.4, 3, GLASS, 0.12);
  }
  for (const k of [2, 5]) disc(p, front, k * bay, 13.9, 0.6, "#efe2c0", 0.55, fine ? 8 : 4, 1.4);
  // a destra la facciata interrotta: le pietre di attesa a denti
  if (fine) for (let y = 0.8; y < H - 2.4; y += 1.44) pane(p, front, span - 0.45, 0.45, y, y + 0.7, shade(STONE, 1.14), 0.2);

  // --- la loggetta arretrata sopra il cornicione, coi suoi pilastrini, e il tetto --------------------------------------------
  if (fine) for (let x = -X + 0.6; x < X - 0.4; x += 1.1) box(p, [x - 0.08, x + 0.08], [H - 1.4, H - 0.2], [Z - 2.4, Z - 2.2], "#b9a583");
  p.quad([-X, H - 1.4, Z - 2.5], [X, H - 1.4, Z - 2.5], [X, H - 0.1, Z - 2.5], [-X, H - 0.1, Z - 2.5], IRON);
  p.quad([-X, H - 0.4, Z - 1], [X, H - 0.4, Z - 1], [X, H, Z - 7], [-X, H, Z - 7], TILE);
  p.quad([-X, H, Z - 7], [X, H, Z - 7], [X, H - 1.4, -D], [-X, H - 1.4, -D], shade(TILE, 0.82));

  // --- le finestre dei fianchi ----------------------------------------------------------------------------
  if (!fine) return;
  for (const f of [line([X, Z], [X, -D]), line([-X, -D], [-X, Z]), line([X, -D], [-X, -D])]) {
    for (let u = 3; u < f.span - 2; u += 4.4) for (const y of [5, 10.5, 16.5]) pane(p, f, u, 0.65, y, y + 2.4, shade(GLASS, 1.3), 0.06);
  }
}, { turned: true });
