// duomo-di-bolzano: il tetto altissimo a falde ripide di maioliche verdi a losanghe chiare, il campanile di arenaria con le due
// gallerie e la cuspide traforata, il coro poligonale coi contrafforti. Il fianco nord, quello della piazza, guarda +z: il coro è
// a sinistra, la facciata a destra. I pezzi comuni sono in parts.js.
import { band, box, cross, drum, faces, light, line, pane, plate, prism, roof, rose, shade, wall, work } from "../parts.js";

const STONE = "#a48a76", PALE = "#c0aa93", DARK = "#2e292c", GREEN = "#4a6656", CREAM = "#e4dcbc", OCHRE = "#c9a35a", TILE = "#8d5a45";

// Falda a losanghe dalla gronda a → b al colmo d → c: nu × nv campi, ognuno col rombo chiaro e il cuore ocra.
function diamonds(p, a, b, c, d, nu, nv, core) {
  const at = (s, t, e = 0) => a.map((v, i) => v + (b[i] - v) * s + (d[i] + (c[i] - d[i]) * s - v - (b[i] - v) * s) * t + (i === 1 ? e : 0));
  const dim = shade(GREEN, 0.82);
  for (let j = 0; j < nv; j++) p.quad(at(0, j / nv), at(1, j / nv), at(1, (j + 1) / nv), at(0, (j + 1) / nv), j ? GREEN : [dim, dim, GREEN, GREEN]);
  const rhomb = (s, t, ds, dt, color, e) => {
    const clip = (u, v) => at(Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v)), e);
    p.quad(clip(s - ds, t), clip(s, t - dt), clip(s + ds, t), clip(s, t + dt), color);
  };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const s = (i + 0.5) / nu, t = (j + 0.5) / nv;
    rhomb(s, t, 0.5 / nu, 0.5 / nv, CREAM, 0.12);
    rhomb(s, t, 0.33 / nu, 0.33 / nv, GREEN, 0.22);
    if (core) rhomb(s, t, 0.15 / nu, 0.15 / nv, OCHRE, 0.32);
  }
}

export default work("duomo-di-bolzano", {
  lunghezza_m: 82.8, larghezza_m: 35, altezza_m: 65, tetto_m: 39, campanile_lato_m: 7, gallerie: 2,
}, (p, fine, m) => {
  // le quote lette sul contorno: u verso est lungo l'asse, v verso nord; nel modello x = cu − u, z = v − cv
  const cu = 6.4, cv = 0.5, X = u => cu - u, Z = v => v - cv;
  const span = (u0, u1) => [X(u1), X(u0)], deep = (v0, v1) => [Z(v0), Z(v1)];
  const EAVE = 17, RIDGE = m.tetto_m - 2, HIGH = 23, MID = -2.5;

  // la navata: muri di arenaria e il tetto a due falde ripide fino alla facciata
  box(p, span(-33.6, 22), [0, EAVE], deep(-16, 11), STONE, { low: shade(STONE, 0.7), top: null });
  for (const v of [-16.8, 11.8]) {
    diamonds(p, [X(-33.6), EAVE - 0.5, Z(v)], [X(22), EAVE - 0.5, Z(v)], [X(22), RIDGE, Z(MID)], [X(-33.6), RIDGE, Z(MID)],
      fine ? 11 : 4, fine ? 5 : 2, fine);
  }
  // il timpano della facciata, di pietra
  p.tri([X(-34), EAVE, Z(-16.4)], [X(-34), EAVE, Z(11.4)], [X(-34), RIDGE + 0.6, Z(MID)], STONE);
  box(p, [X(-33.6), X(-34)], [0, EAVE], deep(-16.4, 11.4), STONE, { top: null });
  p.tri([X(22), HIGH - 1, Z(-16)], [X(22), HIGH - 1, Z(11)], [X(22), RIDGE, Z(MID)], STONE);

  // il coro poligonale, più alto, col suo tetto a losanghe
  const apse = [[22, -15], [36, -12.5], [45.2, -8], [47, -2], [44.4, 2], [38, 5], [33, 8.5], [22, 8.5]];
  prism(p, apse.map(([u, v]) => [X(u), Z(v)]), 0, HIGH, { color: STONE, low: shade(STONE, 0.7), top: null });
  const A = [X(22), m.tetto_m, Z(MID)], B = [X(37), m.tetto_m, Z(MID)];
  const eave = apse.map(([u, v]) => [X(u), HIGH, Z(v)]);
  diamonds(p, eave[0], eave[1], B, A, fine ? 3 : 2, fine ? 5 : 2, fine);
  for (let k = 1; k < 6; k++) diamonds(p, eave[k], eave[k + 1], B, B, fine ? 2 : 1, fine ? 4 : 2, false);
  diamonds(p, eave[6], eave[7], A, B, fine ? 2 : 1, fine ? 5 : 2, fine);
  cross(p, [B[0], B[2]], m.tetto_m - 0.2, m.tetto_m + 2.4, OCHRE, 0, 0.2);

  // balaustra, contrafforti e finestroni del coro
  for (let k = 0; k < 7; k++) {
    const a = apse[k], b = apse[k + 1], f = line([X(a[0]), Z(a[1])], [X(b[0]), Z(b[1])]);
    band(p, f, { y0: HIGH - 0.4, y1: HIGH + 1.4, out: 0.6, color: PALE });
    if (f.span > 4) {
      const n = Math.max(1, Math.round(f.span / 8));
      for (let i = 0; i < n; i++) light(p, f, f.span * (i + 0.5) / n, 1.15, 5, 17, { color: DARK, keen: true, rise: 2.6, seg: fine ? 4 : 2, frame: fine ? PALE : null });
    }
    if (fine && k) box(p, [X(a[0]) - 0.8, X(a[0]) + 0.8], [0, HIGH + 2.6], [Z(a[1]) - 0.8, Z(a[1]) + 0.8], shade(STONE, 1.06));
  }
  // i fianchi della navata: finestre alte e contrafforti
  const north = line([X(-3), Z(11)], [X(-33.6), Z(11)]), south = line([X(-33.6), Z(-16)], [X(22), Z(-16)]);
  for (const [f, n] of [[north, 4], [south, 7]]) {
    for (let i = 0; i < n; i++) {
      light(p, f, f.span * (i + 0.5) / n, 0.9, 4, 12.5, { color: DARK, keen: true, rise: 2, seg: fine ? 4 : 2 });
      if (fine) pane(p, f, f.span * i / n + 0.35, 0.35, 0, EAVE - 2, PALE, 0.35);
    }
    band(p, f, { y0: EAVE - 1, y1: EAVE - 0.3, out: 0.4, color: PALE });
  }
  // la cappella e la sagrestia a nord, coi tetti di coppi
  for (const [u0, u1, v0, v1, h] of [[-3, 7, 11, 17.7, 11], [7, 15.5, 11, 17.7, 13]]) {
    box(p, span(u0, u1), [0, h], deep(v0, v1), STONE, { low: shade(STONE, 0.75), top: null });
    roof(p, span(u0 - 0.2, u1 + 0.2), deep(v0, v1), [h, h + 5], { color: TILE, wall: STONE, hip: 3 });
  }
  // la facciata a ovest: rosone, portico a capanna e due monofore
  const front = line([X(-34), Z(11.4)], [X(-34), Z(-16.4)]);
  if (fine) rose(p, front, front.span / 2, 13, 3.2, { n: 12, stone: PALE, dark: DARK });
  else pane(p, front, front.span / 2, 2.6, 10.4, 15.6, DARK, 0.15);
  for (const s of [-1, 1]) light(p, front, front.span / 2 + s * 8.5, 0.8, 8, 15, { color: DARK, keen: true, rise: 1.6, seg: 2 });
  const porch = [X(-35), X(-34)];
  box(p, porch, [0, 5.4], deep(-5.6, 0.6), PALE, { top: null });
  roof(p, porch, deep(-6, 1), [5.4, 8.4], { color: TILE, wall: PALE });
  pane(p, line([X(-35), Z(0.6)], [X(-35), Z(-5.6)]), 3.1, 1.7, 0, 4.2, DARK, 0.1);

  // il campanile: fusto quadrato, prima galleria, ottagono, seconda galleria, cuspide traforata
  const [tx, tz] = [X(18.6), Z(9)], h = m.campanile_lato_m / 2, TOP = m.altezza_m;
  const sq = [tx - h, tx + h], sz = [tz - h, tz + h];
  box(p, sq, [0, 43], sz, STONE, { low: shade(STONE, 0.65) });
  for (const y of [22, 33]) box(p, [sq[0] - 0.25, sq[1] + 0.25], [y, y + 0.5], [sz[0] - 0.25, sz[1] + 0.25], PALE);
  for (const f of faces(sq, sz)) {
    light(p, f, f.span / 2, 1.2, 35, 39.5, { color: DARK, keen: true, rise: 2.2, seg: fine ? 4 : 2, frame: PALE, edge: 0.3 });
    pane(p, f, f.span / 2, 1.3, 27.5, 30.5, fine ? DARK : PALE, 0.14);
    if (fine) { pane(p, f, f.span / 2, 0.8, 28.2, 29.8, OCHRE, 0.2); light(p, f, f.span / 2, 0.5, 14, 18, { color: DARK, keen: true, rise: 1, seg: 2 }); }
  }
  const gallery = (y, half) => {
    box(p, [tx - half, tx + half], [y, y + 1.4], [tz - half, tz + half], PALE, { low: shade(PALE, 0.75) });
    for (const sx of [-1, 1]) for (const s of [-1, 1]) drum(p, { x: tx + sx * (half - 0.3), z: tz + s * (half - 0.3), n: 4, r0: 0.55, r1: 0, y0: y + 1.4, y1: y + 5, color: PALE });
  };
  gallery(43, h + 1);
  drum(p, { x: tx, z: tz, n: 8, r0: 2.9, r1: 2.7, y0: 44.4, y1: 52, color: shade(STONE, 1.08), turn: Math.PI / 8 });
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, r = 2.62, c = [tx + r * Math.sin(a), tz + r * Math.cos(a)], t = [Math.cos(a), -Math.sin(a)];
    light(p, line([c[0] - t[0], c[1] - t[1]], [c[0] + t[0], c[1] + t[1]]), 1, 0.65, 45.5, 49.5, { color: DARK, keen: true, rise: 1.4, seg: 2 });
  }
  gallery(52, 3);
  // la cuspide traforata: otto costole che salgono alla punta, con gli anelli; fra l'una e l'altra passa il cielo
  const BASE = 53.4, PEAK = TOP - 2.4, R = 2.6, rib = (k, y, e) => {
    const a = (k + 0.5) * Math.PI / 4 + e, r = R * (PEAK - y) / (PEAK - BASE) + 0.25;
    return [tx + r * Math.sin(a), y, tz + r * Math.cos(a)];
  };
  for (let k = 0; k < 8; k++) {
    p.quad(rib(k, BASE, -0.17), rib(k, BASE, 0.17), rib(k, PEAK, 0.17), rib(k, PEAK, -0.17), PALE);
    for (const y of fine ? [56, 58.5] : [57]) p.quad(rib(k, y, 0), rib(k + 1, y, 0), rib(k + 1, y + 0.55, 0), rib(k, y + 0.55, 0), STONE);
  }
  drum(p, { x: tx, z: tz, n: 4, r0: 0.5, r1: 0.2, y0: PEAK, y1: TOP - 1.4, color: PALE });
  drum(p, { x: tx, z: tz, n: 5, r0: 0.6, r1: 0.6, y0: TOP - 1.8, y1: TOP - 1, color: OCHRE });
  cross(p, [tx, tz], TOP - 1, TOP, OCHRE, 0, 0.15);
}, { turned: true });
