// chiesa-del-gesu: la facciata di travertino a due ordini, stretta sopra e legata a quella bassa da due grandi volute, col
// timpano in cima; dietro, la navata coi coppi e la cupola a otto spicchi sul tamburo. Le regole di WORKS (works.js). I pezzi
// comuni sono in parts.js e parts-chiese.js.
import { box, disc, dome, drum, line, pointed, roof, shade, sides, wall, band, columns, pediment, cross, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("chiesa-del-gesu", {
  larghezza_m: 40.6, lunghezza_m: 79.7, facciata_m: 35, altezza_facciata_m: 37, altezza_m: 58, volute: 2, portali: 3,
}, (p, fine, m) => {
  const STONE = "#e8e0cd", TRIM = "#f6f0e1", SCROLL = "#fbf6e8", BRICK = "#c09a74", TILES = "#b5704e", LEAD = "#a9abaa", RIB = "#93766f",
    DOOR = "#2f4038", GLASS = "#3c4148", NICHE = "#8c8270", STATUE = "#fbf8ef";
  const W = m.larghezza_m / 2, L = m.lunghezza_m / 2, F = m.facciata_m / 2, HF = m.altezza_facciata_m, zf = L - 1.2;
  const LOW = 18, ATTIC = 21.5, TOP = 30.5, U = F * 0.66;

  // --- il corpo: cappelle basse ai lati, navata alta, transetto e abside ---
  const EAVE = 27, RIDGE = 33, N = 12.5, CHAP = 18, zD = -13, T = 10, zA = -L + 8.5;
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? N : -W, x1 = s > 0 ? W : -N;
    box(p, [x0, x1], [0, CHAP], [zA, zf - 2], BRICK, { top: null });
    p.quad([s * W, CHAP, zf - 2], [s * W, CHAP, zA], [s * N, CHAP + 4, zA], [s * N, CHAP + 4, zf - 2], shade(TILES, 0.9));
    if (!fine) continue;
    const f = s > 0 ? line([W, zf - 2], [W, zA]) : line([-W, zA], [-W, zf - 2]);
    band(p, f, { y0: CHAP - 0.8, y1: CHAP, out: 0.3, color: TRIM });
    for (let k = 0; k < 9; k++) arched(p, f, (k + 0.5) * f.span / 9, 1.1, 7, 10);
  }
  box(p, [-N, N], [0, EAVE], [zA, zf - 1], BRICK, { top: null });
  roof(p, [-N - 0.4, N + 0.4], [zA, zf - 1], [EAVE - 0.2, RIDGE], { axis: "z", color: TILES, wall: BRICK });
  box(p, [-W, W], [0, EAVE], [zD - T, zD + T], BRICK, { top: null });
  roof(p, [-W, W], [zD - T - 0.4, zD + T + 0.4], [EAVE - 0.2, RIDGE], { color: TILES, wall: BRICK });
  // l'abside tonda col tetto di piombo
  const apse = fine ? 10 : 5, at = k => { const a = Math.PI * (0.5 + k / apse); return [11 * Math.sin(a), zA + 8.5 * Math.cos(a)]; };
  for (let k = 0; k < apse; k++) {
    const [a, b] = [at(k), at(k + 1)];
    wall(p, line(b, a), { y0: 0, y1: 17, color: BRICK });
    p.tri([a[0], 17, a[1]], [b[0], 17, b[1]], [0, 23, zA], LEAD);
  }
  if (fine) for (const s of [-1, 1]) {
    const f = s > 0 ? line([W, zD + T], [W, zD - T]) : line([-W, zD - T], [-W, zD + T]);
    arched(p, f, T, 2.4, 14, 20);
    band(p, f, { y0: EAVE - 0.9, y1: EAVE - 0.1, out: 0.4, color: TRIM });
  }

  // --- la cupola: tamburo a otto lati coi finestroni, attico con gli abbaini, spicchi di piombo, lanterna ---
  p.within(([x, y, z]) => [x, y, z + zD], () => {
    const R = 12, drumTop = 40, neck = 2.7;
    drum(p, { n: 8, r0: R, y0: EAVE, y1: drumTop, color: BRICK, top: null });
    drum(p, { n: 8, r0: R + 0.6, y0: drumTop - 1, y1: drumTop, color: TRIM });
    drum(p, { n: 8, r0: R * 0.93, y0: drumTop, y1: 42.5, color: BRICK, top: null });
    for (const f of sides(8, R)) {
      arched(p, f, f.span / 2, 1.4, 33, 37.5, { seg: fine ? 4 : 2 });
      if (fine) {
        pediment(p, f, f.span / 2 - 2.2, f.span / 2 + 2.2, 38.3, 1, { color: TRIM, edge: 0.4, out: 0.35 });
      }
    }
    dome(p, { y: 42.5, n: 8, profile: pointed(R * 0.9, neck, 8.5, 0.12, fine ? 6 : 2), panel: LEAD, rib: fine ? RIB : null, width: 1, out: 0.3, flat: true });
    if (fine) for (const f of sides(8, R * 0.86)) {
      const u = f.span / 2;
      p.quad(f(u - 1, 42.5, 0.5), f(u + 1, 42.5, 0.5), f(u + 1, 44.6, 0.5), f(u - 1, 44.6, 0.5), TRIM);
      p.quad(f(u - 0.55, 43, 0.62), f(u + 0.55, 43, 0.62), f(u + 0.55, 44.2, 0.62), f(u - 0.55, 44.2, 0.62), GLASS);
      p.tri(f(u - 1.3, 44.6, 0.55), f(u + 1.3, 44.6, 0.55), f(u, 45.5, 0.55), TRIM);
    }
    drum(p, { n: 8, r0: neck + 0.5, y0: 50.5, y1: 51.2, color: TRIM });
    drum(p, { n: 8, r0: neck * 0.85, y0: 51.2, y1: 54.4, color: TRIM, top: null });
    if (fine) for (const f of sides(8, neck * 0.85)) arched(p, f, f.span / 2, f.span * 0.24, 51.6, 53.3);
    drum(p, { n: 8, r0: neck, r1: 0, y0: 54.4, y1: 56.4, color: LEAD });
    cross(p, [0, 0], 56, m.altezza_m, "#6a6258", fine ? 0.8 : 0, 0.2);
  });

  // --- la facciata ---
  const f = line([-F, zf], [F, zf]), g = line([-U, zf], [U, zf]), mid = F;
  box(p, [-F, F], [0, LOW], [zf - 1.6, zf], STONE, { top: TRIM });
  box(p, [-F, F], [LOW, ATTIC], [zf - 1.6, zf - 0.2], STONE, { top: TRIM });
  box(p, [-U, U], [ATTIC, TOP], [zf - 1.6, zf - 0.2], STONE, { top: TRIM });
  box(p, [-F, F], [0, 0.6], [zf, L], shade(TRIM, 0.85), { top: TRIM });                      // i gradini, fino al filo del sagrato
  band(p, f, { y0: LOW - 1.6, y1: LOW, out: 0.8, color: TRIM });
  band(p, f, { y0: ATTIC - 0.6, y1: ATTIC, out: 0.4, w: -0.2, color: TRIM });
  band(p, g, { y0: TOP - 1.4, y1: TOP, out: 0.6, w: -0.2, color: TRIM });
  pediment(p, g, -0.3, 2 * U + 0.3, TOP, HF - TOP, { color: TRIM, edge: 0.9, out: 0.6, back: 1.4, field: STONE });
  // le paraste a coppie dei due ordini
  const pilaster = (h, u, y0, y1, w) => {
    p.quad(h(u - 0.55, y0, w + 0.25), h(u + 0.55, y0, w + 0.25), h(u + 0.55, y1, w + 0.25), h(u - 0.55, y1, w + 0.25), TRIM);
    if (!fine) return;
    p.quad(h(u + 0.55, y0, w + 0.27), h(u + 0.85, y0, w + 0.05), h(u + 0.85, y1, w + 0.05), h(u + 0.55, y1, w + 0.27), shade(STONE, 0.66));
    p.quad(h(u - 0.75, y1 - 1.1, w + 0.4), h(u + 0.75, y1 - 1.1, w + 0.4), h(u + 0.75, y1, w + 0.4), h(u - 0.75, y1, w + 0.4), shade(TRIM, 0.86));
  };
  for (const x of fine ? [16.6, 14.8, 11, 9.2] : [15.7, 10.1]) for (const s of [-1, 1]) pilaster(f, mid + s * x, 1.5, LOW - 1.6, 0);
  for (const x of fine ? [10.9, 9.3, 5.6, 4] : [10.1, 4.8]) for (const s of [-1, 1]) pilaster(g, U + s * x, ATTIC, TOP - 1.4, -0.2);

  // le due volute: il fianco concavo e il ricciolo in basso
  for (const s of [-1, 1]) {
    const n = fine ? 7 : 3, curve = Array.from({ length: n + 1 }, (_, k) => { const t = k / n;
      return [U + (F - 0.6 - U) * (1 - Math.cos((1 - t) * Math.PI / 2) ** 0.6 * Math.sin((t) * Math.PI / 2) ** 0.35), ATTIC + 7.6 * t]; });
    for (let k = 0; k < n; k++) {
      const [[x0, y0], [x1, y1]] = [curve[k], curve[k + 1]], z = zf - 0.15;
      p.quad([s * U, y0, z], [s * x0, y0, z], [s * x1, y1, z], [s * U, y1, z], STONE);
      p.quad([s * x0, y0, z + 0.4], [s * (x0 + 0.7), y0 + 0.5, z + 0.4], [s * (x1 + 0.7), y1 + 0.5, z + 0.4], [s * x1, y1, z + 0.4], SCROLL);
      p.quad([s * x0, y0, z - 0.8], [s * x0, y0, z + 0.4], [s * x1, y1, z + 0.4], [s * x1, y1, z - 0.8], shade(SCROLL, 0.85));
    }
    const h = line([-F, zf], [F, zf]), u = mid + s * (F - 2.1);
    disc(p, h, u, ATTIC + 1.9, 2.1, SCROLL, 0.35, fine ? 14 : 6);
    disc(p, h, u, ATTIC + 1.9, 1.35, shade(STONE, 0.7), 0.42, fine ? 12 : 6);
    disc(p, h, u + s * 0.15, ATTIC + 1.9, 0.6, SCROLL, 0.5, fine ? 8 : 5);
    disc(p, h, mid + s * (U + 0.4), ATTIC + 7.6, 1, SCROLL, 0.3, fine ? 10 : 5);
  }
  // i tre portali, le nicchie, il finestrone e gli stemmi
  for (const k of [-1, 0, 1]) {
    const u = mid + k * 12.9, half = k ? 1.5 : 2.3, high = k ? 7 : 10;
    if (fine) p.quad(f(u - half - 0.6, 0.6, 0.1), f(u + half + 0.6, 0.6, 0.1), f(u + half + 0.6, high + 0.6, 0.1), f(u - half - 0.6, high + 0.6, 0.1), TRIM);
    p.quad(f(u - half, 0.6, 0.2), f(u + half, 0.6, 0.2), f(u + half, high, 0.2), f(u - half, high, 0.2), DOOR);
    if (fine && k) pediment(p, f, u - half - 0.9, u + half + 0.9, high + 0.9, 1.5, { color: TRIM, edge: 0.4, out: 0.5 });
  }
  pediment(p, f, mid - 7, mid + 7, LOW, 3.6, { color: TRIM, edge: 0.7, out: 0.7 });
  arched(p, g, U, 2.1, ATTIC + 1, ATTIC + 5.6, { color: GLASS, w: 0.1, seg: fine ? 6 : 2 });
  disc(p, f, mid, 13, 1.9, TRIM, 0.25, fine ? 14 : 6, 1.2);
  if (!fine) return;
  disc(p, f, mid, 13, 1.25, "#b9a67c", 0.34, 12, 1.2);
  for (const s of [-1, 1]) columns(p, f, { u0: mid + s * 3.7, n: 1, y0: 1.2, y1: LOW - 1.6, r: 0.75, w: 0.5, sides: 7, color: TRIM });
  pediment(p, f, mid - 4.4, mid + 4.4, 10.4, 1.7, { color: TRIM, edge: 0.45, out: 0.8 });
  pediment(p, g, U - 3.5, U + 3.5, ATTIC + 8, 1.6, { color: TRIM, edge: 0.45, out: 0.5 });
  for (const s of [-1, 1]) {
    for (const [h, u, y] of [[f, mid + s * 7, 9], [g, U + s * 7.6, ATTIC + 1.6]]) {
      p.quad(h(u - 1.5, y - 0.5, 0.06), h(u + 1.5, y - 0.5, 0.06), h(u + 1.5, y + 5.2, 0.06), h(u - 1.5, y + 5.2, 0.06), TRIM);
      arched(p, h, u, 1, y, y + 3.4, { color: NICHE, w: 0.12 });
      p.tri(h(u - 0.6, y + 0.2, 0.25), h(u + 0.6, y + 0.2, 0.25), h(u, y + 3, 0.25), STATUE);
      disc(p, h, u, y + 3, 0.4, STATUE, 0.3, 6);
    }
    columns(p, g, { u0: U + s * 2.9, n: 1, y0: ATTIC + 0.5, y1: ATTIC + 7.6, r: 0.4, w: 0.15, color: TRIM });
  }
  disc(p, f, mid, HF - 3.4, 1.2, shade(STONE, 0.75), 0.15, 10, 1.25);
  cross(p, [0, zf - 0.5], HF - 0.2, HF + 2.8, "#5d564c", 0.8, 0.15);
}, { turned: true });
