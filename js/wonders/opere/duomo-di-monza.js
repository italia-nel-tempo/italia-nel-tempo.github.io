// duomo-di-monza: la facciata a cuspidi digradanti tutta a fasce bianche e verdi, col grande rosone e le guglie, e accanto il
// campanile alto di mattoni a fasce. Fronte verso +z, il campanile a sinistra. Le regole di WORKS (works.js).
import { box, cross, disc, drum, faces, line, merlons, pane, roof, rose, shade, slab, wall, work } from "../parts.js";
import { arched, rake } from "../parts-chiese.js";

export default work("duomo-di-monza", {
  lunghezza_m: 76, larghezza_m: 43, altezza_m: 78, facciata_m: 34.8, altezza_facciata_m: 34, guglie: 6,
}, (p, fine, m) => {
  const WHITE = "#e9e4d8", GREEN = "#2f4448", BRICK = "#a86a50", ROOF = "#a9674e", DARK = "#2e2722", STONE = "#d9d2c2", LEAD = "#8f969a";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, X0 = X - m.facciata_m, AX = (X0 + X) / 2, W = m.facciata_m / 2, F = Z;
  const top = m.altezza_facciata_m;

  // la facciata: uno schermo a salienti, disegnato a fasce; i bordi dei cinque campi sono le lesene con le guglie
  const edges = [-W, -W * 0.68, -W * 0.34, W * 0.34, W * 0.68, W];
  // quota del coronamento a distanza u dall'asse: due rampe per campo, sempre più alte verso il centro
  const crown = u => {
    const a = Math.abs(u);
    if (a <= W * 0.34) return top - 6 * a / (W * 0.34);
    if (a <= W * 0.68) return top - 7 - 5 * (a - W * 0.34) / (W * 0.34);
    return top - 13 - 4 * (a - W * 0.68) / (W * 0.32);
  };
  const S = fine ? 1.7 : 3.4, f = line([AX - W, F], [AX + W, F]);
  const fields = [[-W, -W * 0.68], [-W * 0.68, -W * 0.34], [-W * 0.34, 0], [0, W * 0.34], [W * 0.34, W * 0.68], [W * 0.68, W]];
  for (const [a, b] of fields) {
    const ya = crown(a + 1e-3), yb = crown(b - 1e-3), low = Math.min(ya, yb);
    let k = 0;
    for (let y = 0; y < low - 0.01; y += S, k++) {
      const y1 = Math.min(low, y + S), c = k % 2 ? GREEN : WHITE;
      p.quad(f(a + W, y), f(b + W, y), f(b + W, y1), f(a + W, y1), c);
    }
    p.tri(f(a + W, low), f(b + W, low), f((ya > yb ? a : b) + W, Math.max(ya, yb)), WHITE);
    p.quad([AX + a, ya, F - 1.6], [AX + b, yb, F - 1.6], [AX + b, yb, F], [AX + a, ya, F], STONE);
    p.quad([AX + a, 0, F - 1.6], [AX + b, 0, F - 1.6], [AX + b, yb, F - 1.6], [AX + a, ya, F - 1.6], shade(BRICK, 0.85));
  }
  for (const s of [-1, 1]) p.quad([AX + s * W, 0, F - 1.6], [AX + s * W, 0, F], [AX + s * W, crown(W), F], [AX + s * W, crown(W), F - 1.6], STONE);
  // rosone, portale e finestre
  rose(p, f, W, 18.5, 4.6, { n: fine ? 12 : 4, stone: STONE, dark: DARK, w: 0.25, seg: fine ? 16 : 8 });
  pane(p, f, W, 5.6, 24.2, 27.2, STONE, 0.2);
  arched(p, f, W, 3.4, 0, 6.5, { keen: true, rise: 3, seg: fine ? 6 : 2, color: STONE, w: 0.2 });
  arched(p, f, W, 2.3, 0, 6, { keen: true, rise: 2.2, seg: fine ? 6 : 2, color: DARK, w: 0.35 });
  for (const s of [-1, 1]) {
    for (const [u, y] of [[0.51, 7], [0.84, 5]]) arched(p, f, W + s * u * W, 1.3, y, y + 3.5, { keen: true, rise: 1.6, seg: fine ? 4 : 2, color: DARK, w: 0.25 });
    if (!fine) continue;
    arched(p, f, W + s * 0.51 * W, 1.2, 15, 18.5, { keen: true, rise: 1.5, seg: 4, color: DARK, w: 0.25 });
    for (const [u, y] of [[0.51, 23], [0.83, 15]]) { disc(p, f, W + s * u * W, y, 1.7, STONE, 0.2, 10); disc(p, f, W + s * u * W, y, 0.9, DARK, 0.3, 8); }
  }
  if (fine) for (const [a, b] of [[-W, -W * 0.68], [-W * 0.68, -W * 0.34], [W * 0.34, W * 0.68], [W * 0.68, W]]) {
    for (let k = 0; k < 5; k++) { const u = a + (k + 0.5) * (b - a) / 5; disc(p, f, u + W, crown(u) - 0.8, 0.5, DARK, 0.15, 6); }
  }
  // le guglie: sei contrafforti con l'edicola e la cuspide bianca
  edges.slice(0, m.guglie).forEach((u, i) => {
    const h = Math.max(crown(u - 0.01), crown(u + 0.01)), x = AX + Math.max(-W + 0.8, Math.min(W - 0.8, u));
    box(p, [x - 0.8, x + 0.8], [0, h + 1], [F - 1.2, F + 0.4], WHITE, { low: STONE });
    if (fine) for (let y = S; y < h; y += 2 * S) pane(p, line([x - 0.8, F + 0.4], [x + 0.8, F + 0.4]), 0.8, 0.8, y, Math.min(h, y + S), GREEN, 0.05);
    drum(p, { x, z: F - 0.4, n: 4, r0: 1.25, y0: h + 1, y1: h + 3.4, color: STONE });
    drum(p, { x, z: F - 0.4, n: 4, r0: 1.05, r1: 0, y0: h + 3.4, y1: h + 7.2, color: WHITE });
  });

  // il corpo della chiesa, di mattoni, più basso della facciata, e l'abside
  const B = -Z + 7, x0 = AX - W + 1, x1 = AX + W - 1;
  box(p, [x0, x1], [0, 13], [B, F - 1.6], BRICK, { low: shade(BRICK, 0.74), top: ROOF });
  roof(p, [AX - 8, AX + 8], [B, F - 1.6], [19, 24], { axis: "z", color: ROOF, wall: BRICK });
  box(p, [AX - 8, AX + 8], [13, 19], [B, F - 1.6], BRICK, { top: null });
  for (const s of [-1, 1]) p.quad([AX + s * (W - 1), 13, B], [AX + s * (W - 1), 13, F - 1.6], [AX + s * 8, 17, F - 1.6], [AX + s * 8, 17, B], ROOF);
  const R = 8, n = fine ? 8 : 4;
  for (let k = 0; k < n; k++) {
    const at = j => { const a = -Math.PI / 2 + Math.PI * j / n; return [AX + R * Math.sin(a), B - (B + Z) * Math.cos(a)]; };
    const a = at(k), b = at(k + 1), g = line(b, a);
    wall(p, g, { y0: 0, y1: 17, color: BRICK });
    p.tri([a[0], 17, a[1]], [b[0], 17, b[1]], [AX, 22, B], [shade(ROOF, 0.82), shade(ROOF, 0.82), ROOF]);
    if (fine && k % 2) arched(p, g, g.span / 2, 0.8, 6, 12, { color: DARK });
  }
  if (fine) for (const g of [line([x0, B], [x0, F - 1.6]), line([x1, F - 1.6], [x1, B])]) {
    for (let k = 0; k < 7; k++) arched(p, g, (k + 0.5) * g.span / 7, 0.9, 5, 9, { seg: 3, color: DARK });
  }

  // il campanile, di mattoni con le fasce chiare, l'orologio, la cella e il cupolino
  const r = (m.larghezza_m - m.facciata_m) / 2 + 0.5, cx = -X + r, cz = F - 2 - r, H = m.altezza_m;
  const xs = [cx - r, cx + r], zs = [cz - r, cz + r];
  box(p, xs, [0, 60], zs, BRICK, { low: shade(BRICK, 0.72), top: null });
  for (const g of faces(xs, zs)) {
    for (const y of fine ? [15, 30, 45, 59] : [45, 59]) pane(p, g, r, r, y, y + 1.1, STONE, 0.15);
    pane(p, g, r, 2.7, 37, 43.5, STONE, 0.12);
    disc(p, g, r, 40.2, 2.2, DARK, 0.2, fine ? 10 : 6);
    arched(p, g, r, 1.7, 49, 54.5, { seg: fine ? 5 : 2, color: DARK, w: 0.15 });
  }
  box(p, [cx - r - 0.6, cx + r + 0.6], [60, 62], [cz - r - 0.6, cz + r + 0.6], STONE);
  drum(p, { x: cx, z: cz, n: 8, r0: r * 0.95, y0: 62, y1: 69, color: BRICK, top: STONE });
  if (fine) p.within(([a, b, c]) => [a + cx, b, c + cz], () => {
    for (let k = 0; k < 4; k++) arched(p, line(...[[[-1.4, 1], [1.4, 1]], [[1, 1.4], [1, -1.4]], [[1.4, -1], [-1.4, -1]], [[-1, -1.4], [-1, 1.4]]][k].map(([x, z]) => [Math.abs(x) === 1 ? x * r * 0.9 : x, Math.abs(z) === 1 ? z * r * 0.9 : z])), 1.4, 0.9, 63.5, 66.5, { seg: 3, color: DARK });
  });
  drum(p, { x: cx, z: cz, n: 8, r0: r * 0.85, r1: r * 0.45, y0: 69, y1: 72.5, color: LEAD });
  drum(p, { x: cx, z: cz, n: 8, r0: r * 0.3, y0: 72.5, y1: 74.5, color: STONE });
  drum(p, { x: cx, z: cz, n: 8, r0: r * 0.35, r1: 0, y0: 74.5, y1: 76, color: LEAD });
  cross(p, [cx, cz], 75.5, H, "#8a7a55", 0.9, 0.25);
}, { turned: true });
