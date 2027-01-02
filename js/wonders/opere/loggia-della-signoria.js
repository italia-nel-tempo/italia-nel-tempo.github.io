// loggia-della-signoria: tre grandi arcate a tutto sesto aperte sulla piazza, sui pilastri di pietra forte, col coronamento
// a mensole e la balaustrata, e le statue nell'ombra. Sta come nel mondo (le arcate guardano a nord, il fianco aperto a est).
// Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { box, corbels, disc, drum, faces, frame, ghiera, line, moved, openwork, plate, rail, shade, wall, band, work } from "../parts.js";

export default work("loggia-della-signoria", {
  fronte_m: 39, profondita_m: 14, altezza_m: 25, arcate: 3,
}, (p, fine, m) => p.within(moved(0, 0, 0, 2.743), () => {
  const STONE = "#b99a6c", PALE = "#d6c49c", INNER = "#e4ddcd", FLOOR = "#a99e8a", BRONZE = "#4d6256", MARBLE = "#f0ece2";
  const X = m.fronte_m / 2 - 0.8, Z = m.profondita_m / 2 - 0.8, H = m.altezza_m;
  const front = line([-X, Z], [X, Z]), sideB = line([X, Z], [X, -Z]), back = line([X, -Z], [-X, -Z]), east = line([-X, -Z], [-X, Z]);
  box(p, [-X, X], [0, 1.4], [-Z, Z], FLOOR, { low: shade(FLOOR, 0.7) });

  // le arcate vere: tre sulla piazza e una sul fianco
  const arches = (f, n, open) => {
    openwork(p, f, { n, y0: 1.4, y1: 21.5, open, sill: 1.4, spring: 12.4, rise: f.span / n * open / 2, seg: fine ? 10 : 4, thick: 2, color: STONE, back: 0.8 });
    if (!fine) return;
    const step = f.span / n;
    for (let k = 0; k < n; k++) ghiera(p, f, (k + 0.5) * step, step * open / 2, 12.4, { seg: 10, edge: 0.7, color: PALE });
    for (let k = 0; k <= n; k++) {
      const u = Math.max(0.9, Math.min(f.span - 0.9, k * step));
      band(p, f, { u0: u - 1.5, u1: u + 1.5, y0: 11.6, y1: 12.6, out: 0.35, color: PALE });
      disc(p, f, u, 18.3, 1.1, MARBLE, 0.15, 6);
    }
  };
  arches(front, m.arcate, 0.76);
  arches(east, 1, 0.74);
  // i muri chiusi: fuori di pietra, dentro intonacati
  for (const f of [sideB, back]) {
    wall(p, f, { y0: 1.4, y1: 21.5, color: STONE, low: shade(STONE, 0.75) });
    p.quad(f(1, 1.4, -1.2), f(f.span - 1, 1.4, -1.2), f(f.span - 1, 21.5, -1.2), f(1, 21.5, -1.2), [shade(INNER, 0.55), shade(INNER, 0.55), INNER, INNER]);
  }
  // cornice su mensole, terrazza e balaustrata
  for (const f of [front, sideB, back, east]) {
    wall(p, f, { y0: 21.5, y1: H - 3.4, color: STONE });
    corbels(p, f, { n: Math.round(f.span / (fine ? 1.6 : 6)), y0: H - 3.4, y1: H - 2, out: 0.8, color: PALE, dark: "#4d3d2a" });
    rail(p, f, { u0: -0.8, u1: f.span + 0.8, y: H - 2, h: 2, w: 0.8, n: Math.round(f.span / (fine ? 1.8 : 7)), color: PALE, dark: "#6d604c" });
  }
  plate(p, [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], H - 2, shade(STONE, 0.85));

  // le statue: bronzo a sinistra di chi guarda dalla porta orientale, marmo le altre
  const figure = (x, z, h, color) => {
    box(p, [x - 0.9, x + 0.9], [1.4, 4], [z - 0.9, z + 0.9], MARBLE);
    drum(p, { x, z, n: fine ? 6 : 3, r0: 0.9, r1: 0.45, y0: 4, y1: 4 + h * 0.75, color });
    drum(p, { x, z, n: fine ? 5 : 3, r0: 0.6, r1: 0, y0: 4 + h * 0.72, y1: 4 + h, color });
  };
  figure(-13, 4, 4.6, BRONZE);
  figure(13, 4, 5.2, MARBLE);
  figure(0, -3.5, 4.2, MARBLE);
  if (fine) for (const x of [-9, -4, 4, 9]) figure(x, -4.2, 3.4, MARBLE);
}), { turned: false, giro: 135 });
