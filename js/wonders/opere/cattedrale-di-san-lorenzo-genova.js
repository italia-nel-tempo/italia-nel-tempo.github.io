// La facciata a fasce bianche e nere coi tre portali gotici e il rosone, un campanile alto a destra e la torre mozza con la loggia a sinistra.
import { band, box, drum, faces, line, pane, pointed, dome, prism, shade, sides, work, cross, rose } from "../parts.js";
import { arched } from "../parts-chiese.js";

const WHITE = "#dcd8cc", BLACK = "#4b4e52", GREY = "#85827a", PALE = "#e7e3d8", ROOF = "#968878", DOME = "#95675a", LEAD = "#7d848a", BRONZE = "#4f523c", VOID = "#27221e";

export default work("cattedrale-di-san-lorenzo-genova", {
  larghezza_m: 37.4, profondita_m: 77.5, altezza_m: 60, campanile_m: 60, portali: 3,
}, (p, fine, form) => {
  const X = form.larghezza_m / 2, Z = form.profondita_m / 2, H = form.altezza_m, front = Z - 0.5, mid = 3;
  const step = fine ? 0.75 : 4.4;
  // muro a fasce fra le quote y0 e y1 sul fronte f
  const stripes = (f, y0, y1, u0 = 0, u1 = f.span) => {
    for (let k = 0, y = y0; y < y1 - 0.01; k++, y += step) {
      const top = Math.min(y1, y + step), c = shade(k % 2 ? BLACK : WHITE, y < 3 ? 0.85 : 1);
      p.quad(f(u0, y), f(u1, y), f(u1, top), f(u0, top), c);
    }
  };
  const flank = { color: GREY, low: shade(GREY, 0.74) };

  // navata centrale e navate minori, di pietra grigia, coi tetti
  const nave = (a, b, z0, z1, eave, ridge) => {
    box(p, [a, b], [0, eave], [z0, z1], GREY, { low: flank.low, top: null });
    const m = (a + b) / 2;
    for (const [u, s] of [[a, -1], [b, 1]]) p.quad([u + s * 0.4, eave, z0], [u + s * 0.4, eave, z1], [m, ridge, z1], [m, ridge, z0], shade(ROOF, s > 0 ? 1 : 0.86));
    for (const z of [z0, z1]) p.tri([a, eave, z], [b, eave, z], [m, ridge, z], GREY);
  };
  nave(-2.6, 8.6, -17, front - 0.6, 28, 32.5);
  box(p, [-11, -2.6], [0, 19], [-17, front - 9], GREY, { ...flank, top: shade(ROOF, 0.9) });
  box(p, [8.6, X - 1.2], [0, 19], [-17, front - 10], GREY, { ...flank, top: shade(ROOF, 0.9) });
  // coro e abside tonda
  box(p, [-11.4, 17.6], [0, 21], [-29, -17], GREY, { ...flank, top: shade(ROOF, 0.85) });
  const n = fine ? 10 : 4, curve = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (i / n - 0.5); return [mid + 8 * Math.sin(a), -29 - (Z - 29) * Math.cos(a)]; });
  prism(p, curve, 0, 20, { ...flank, top: shade(ROOF, 0.95) });
  // cappella sporgente sul fianco di settentrione
  const chapel = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [-11 - (X - 11) * Math.sin(a), 3 - 5 * Math.cos(a)]; });
  prism(p, chapel, 0, 13, { ...flank, top: ROOF });

  // loggette cieche a colonnine bianche e portali sui due fianchi
  for (const [x, z0, z1, s] of [[X - 1.2, -17, front - 10, 1], [-11, -17, front - 9, -1]]) {
    const f = s > 0 ? line([x, z1], [x, z0]) : line([x, z0], [x, z1]), bays = fine ? 12 : 0;
    for (let k = 0; k < bays; k++) arched(p, f, (k + 0.5) * f.span / bays, f.span / bays * 0.3, 11, 15, { color: shade(GREY, 0.55), seg: fine ? 4 : 2, w: 0.06 });
    if (fine) for (let k = 0; k <= bays; k++) pane(p, f, Math.max(0.3, Math.min(f.span - 0.3, k * f.span / bays)), 0.22, 10.6, 16, PALE, 0.14);
    band(p, f, { y0: 10, y1: 10.6, out: 0.4, color: PALE });
    if (s > 0) {
      stripes(line([x + 0.15, 14], [x + 0.15, 6]), 0, 11);
      const g = line([x + 0.15, 14], [x + 0.15, 6]);
      arched(p, g, 4, 2.2, 0, 5.5, { keen: true, rise: 3, color: VOID, seg: fine ? 6 : 2, w: 0.08 });
    }
  }

  // cupola sulla crociera: tamburo bianco finestrato, calotta e lanterna
  p.within(([x, y, z]) => [x + mid, y, z - 9], () => {
    drum(p, { n: 8, r0: 8.2, y0: 24, y1: 36, color: PALE, low: shade(PALE, 0.7), top: null });
    drum(p, { n: 8, r0: 8.8, y0: 36, y1: 37, color: PALE, low: shade(PALE, 0.65) });
    for (const f of sides(8, 8.2)) {
      pane(p, f, f.span / 2, 1.1, 29, 34, LEAD);
      if (fine) for (const u of [0.7, f.span - 0.7]) pane(p, f, u, 0.35, 27.5, 36, WHITE, 0.14);
    }
    dome(p, { y: 37, n: 8, profile: pointed(8.2, 2.2, 7, 0.05, fine ? 6 : 2), panel: DOME, rib: fine ? LEAD : null, width: 0.55, out: 0.3, flat: true });
    drum(p, { n: fine ? 8 : 4, r0: 2.3, y0: 44, y1: 48.2, color: PALE, top: null });
    if (fine) for (const f of sides(8, 2.3)) arched(p, f, f.span / 2, 0.45, 45, 46.8, { color: VOID });
    drum(p, { n: fine ? 8 : 4, r0: 2.8, y0: 48.2, y1: 48.8, color: PALE });
    dome(p, { y: 48.8, n: fine ? 8 : 4, profile: pointed(2.3, 0.3, 2.6, 0, fine ? 4 : 2), panel: DOME });
    cross(p, [0, 0], 51.3, 53.6, "#4d4a42", fine ? 0.9 : 0, 0.25);
  });

  // torre di sinistra, mozza, con la loggia di cinque archi
  const left = [-11.3, -2.6], lz = [front - 9, front];
  for (const f of faces(left, lz)) stripes(f, 0, 30);
  box(p, [-11.5, -2.4], [30, 31], [lz[0] - 0.2, front + 0.2], PALE, { low: shade(PALE, 0.65) });
  box(p, left, [31, 36.4], lz, PALE, { top: shade(ROOF, 0.9) });
  for (const f of faces(left, lz)) for (let k = 0; k < (fine ? 5 : 2); k++) arched(p, f, (k + 0.5) * f.span / (fine ? 5 : 2), f.span / 5 * (fine ? 0.34 : 0.7), 31.5, 34.4, { color: VOID, seg: fine ? 4 : 2 });
  box(p, [-11.6, -2.3], [36.4, 37], [lz[0] - 0.3, front + 0.3], PALE, { low: shade(PALE, 0.65), top: shade(ROOF, 0.9) });

  // campanile a destra: canna a fasce, cella, cupolino fra quattro torrette
  const right = [8.6, X - 0.5], rz = [front - 10, front], rx = (right[0] + right[1]) / 2, zc = (rz[0] + rz[1]) / 2, hw = (right[1] - right[0]) / 2;
  for (const f of faces(right, rz)) {
    stripes(f, 0, 50);
    const m = f.span / 2;
    for (const s of [-1, 1]) for (const d of fine ? [-0.75, 0.75] : [0]) arched(p, f, m + s * 2.1 + d, fine ? 0.62 : 1.4, 43.4, 46.6, { color: VOID, seg: fine ? 4 : 2, w: 0.12 });
    for (const y of fine ? [21, 27.5, 37] : []) for (const s of fine ? [-1, 1] : [0]) arched(p, f, m + s * 0.75, fine ? 0.6 : 1.3, y, y + 2, { color: VOID, seg: fine ? 4 : 2, w: 0.12 });
  }
  for (const y of [32, 42, 50]) box(p, [right[0] - 0.4, X], [y, y + 0.7], [rz[0] - 0.4, front + 0.4], PALE, { low: shade(PALE, 0.6), top: PALE });
  p.within(([x, y, z]) => [x + rx, y, z + zc], () => {
    drum(p, { n: 8, r0: 3.7, y0: 50.7, y1: 53.6, color: WHITE, top: null });
    dome(p, { y: 53.6, n: 8, profile: pointed(3.6, 1.1, 2.4, 0, fine ? 4 : 1), panel: "#8fae9f" });
    drum(p, { n: fine ? 8 : 4, r0: 1.2, y0: 56, y1: 57.8, color: PALE, top: null });
    drum(p, { n: fine ? 8 : 4, r0: 1.5, r1: 0, y0: 57.8, y1: 59, color: LEAD });
    cross(p, [0, 0], 58.8, H, "#4d4a42", fine ? 0.6 : 0, 0.2);
  });
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const tx = rx + x * (hw - 0.9), tz = zc + z * (hw - 0.9);
    box(p, [tx - 0.85, tx + 0.85], [50.7, 55], [tz - 0.85, tz + 0.85], WHITE, { top: PALE });
    drum(p, { x: tx, z: tz, n: 4, r0: 1.45, r1: 0, y0: 55, y1: 57.4, color: shade(DOME, 0.9) });
  }

  // corpo centrale della facciata col timpano
  const a = -2.6, b = 8.6, f = line([a, front], [b, front]);
  stripes(f, 0, 30.5);
  for (let k = 0, y = 30.5; y < 35.5; k++, y += fine ? 0.75 : 2.5) {
    const top = Math.min(35.5, y + (fine ? 0.75 : 2.5)), w = v => (b - a) / 2 * (35.5 - v) / 5;
    p.quad([mid - w(y), y, front], [mid + w(y), y, front], [mid + w(top), top, front], [mid - w(top), top, front], k % 2 ? BLACK : WHITE);
  }
  for (const s of [-1, 1]) p.quad([mid + s * 5.6, 30.5, front + 0.15], [mid, 35.5, front + 0.15], [mid, 36.2, front + 0.15], [mid + s * 5.6, 31.2, front + 0.15], PALE);
  cross(p, [mid, front], 36, 39, PALE, fine ? 1 : 0, 0.25);
  // lesene fra i tre corpi
  for (const x of [-11.3, -2.6, 8.6, X - 0.5]) box(p, [x - 0.45, x + 0.45], [0, x > 10 || x < -10 ? 30 : 31], [front - 0.2, Z], PALE, { low: shade(GREY, 0.9) });
  // rosone
  if (fine) rose(p, f, mid - a, 24.5, 3.9, { stone: PALE, seg: 18 });
  else { pane(p, f, mid - a, 3.2, 21.5, 27.5, PALE, 0.15); pane(p, f, mid - a, 2, 22.7, 26.3, VOID, 0.2); }

  // tre portali gotici a ghiere alterne
  const all = line([-11.3, front], [X - 0.5, front]);
  for (const [x, half, spring] of [[-6.9, 3.5, 7.4], [mid, 5, 9.6], [13.4, 3.7, 7.4]].slice(0, form.portali)) {
    const u = x + 11.3, rise = half * 1.25;
    const rings = fine ? [1, 0.86, 0.72, 0.58] : [1];
    rings.forEach((k, i) => arched(p, all, u, half * k, 0, spring, { keen: true, rise: rise * k, color: i % 2 ? BLACK : PALE, seg: fine ? 8 : 2, w: 0.25 + i * 0.06 }));
    arched(p, all, u, half * 0.46, 0, spring, { keen: true, rise: rise * 0.46, color: "#b98c74", seg: fine ? 8 : 2, w: 0.55 });
    pane(p, all, u, half * 0.46, 0, spring * 0.92, BRONZE, 0.62);
  }
  // finestre a due luci sopra i portali
  for (const [x, ys] of !fine ? [[-6.9, [19]], [13.4, [19]]] : [[-6.9, [17, 22.4]], [13.4, [17, 22.4]], [mid - 3.9, [19]], [mid + 3.9, [19]]]) for (const y of ys) {
    const u = x + 11.3, n2 = fine ? (Math.abs(x - mid) < 5 ? [-0.5, 0.5] : [-2, -1, 0, 1, 2]) : [0];
    if (Math.abs(x - mid) > 5) pane(p, all, u, fine ? 3 : 2.5, y - 0.5, y - 0.1, PALE, 0.2);
    for (const d of n2) arched(p, all, u + d * 1.1, fine ? 0.42 : 1.4, y, y + 2.4, { color: VOID, seg: fine ? 4 : 2, w: 0.2 });
  }
}, { turned: true });
