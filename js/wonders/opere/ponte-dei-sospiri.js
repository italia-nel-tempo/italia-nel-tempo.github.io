// ponte-dei-sospiri: il ponte coperto e chiuso di pietra bianca, alto sul rio su un arco ribassato, con le due finestrelle a
// traforo per lato e il coronamento curvo a volute; a est il tratto di muro bugnato delle Prigioni. Sta come nel mondo: corre da
// ovest (il Palazzo Ducale) a est, e le fronti guardano sud e nord. I pezzi comuni sono in parts.js.
import { WATER, arc, band, box, disc, faces, line, moved, pane, plate, shade, slab, work } from "../parts.js";

const STONE = "#eeeade", TRIM = "#faf7ee", SHADE = "#c9c3b4", PRISON = "#d3ccbc", DARK = "#2f2a26";

export default work("ponte-dei-sospiri", {
  luce_m: 9.5, larghezza_m: 4.2, lunghezza_m: 13, muro_m: 12, ponte_m: 14.8, altezza_m: 17, finestre: 2,
}, (p, fine, m) => p.within(moved(-1.69, 0, 0.44), () => p.within(moved(0, 0, 0, 0.253), () => {
  const h = m.luce_m / 2, Z = m.larghezza_m / 2, seg = fine ? 14 : 6, SPRING = 5, CROWN = 7.9, TOP = 12.4, thick = m.lunghezza_m - m.luce_m;
  // il corpo: l'arco sotto, il cornicione dritto e il coronamento curvo
  const under = arc(-h, h, SPRING, CROWN - SPRING, seg);
  slab(p, { outline: [...under, [h, TOP], [-h, TOP]], z: [-Z, Z], color: y => y < 8 ? SHADE : STONE, reveal: "#a39d90", cut: (a, b) => a[1] < TOP && Math.abs(a[0] - b[0]) > 1e-6 });
  const cap = arc(-h + 0.7, h - 0.7, TOP, m.ponte_m - TOP - 0.25, fine ? 12 : 4);
  slab(p, { outline: [[-h + 0.7, TOP], [h - 0.7, TOP], ...cap.slice(1, -1).reverse()], z: [-Z + 0.25, Z - 0.25], color: STONE, reveal: TRIM });
  for (const s of [1, -1]) {
    const f = s > 0 ? line([-h, Z], [h, Z]) : line([h, -Z], [-h, -Z]);
    // la ghiera dell'arco con le teste in chiave
    for (let i = 0; i < seg; i++) {
      const [a, b] = [under[i], under[i + 1]], up = ([x, y]) => [x * 0.99, y + 0.6];
      p.quad([a[0], a[1], s * (Z + 0.12)], [b[0], b[1], s * (Z + 0.12)], [...up(b), s * (Z + 0.12)], [...up(a), s * (Z + 0.12)], TRIM);
    }
    if (fine) for (let k = 1; k < 8; k++) {
      const [x, y] = under[Math.round(k * seg / 8)];
      disc(p, f, h + x, y + 0.35, k === 4 ? 0.36 : 0.26, SHADE, 0.24, 6);
    }
    band(p, f, { y0: 8.6, y1: 9, out: 0.3, color: TRIM });
    band(p, f, { y0: TOP - 0.5, y1: TOP, out: 0.4, color: TRIM });
    // le lesene e le due finestrelle a traforo, accentuate
    if (fine) for (const u of [0.35, 1.2, 3.65, h, 2 * h - 3.65, 2 * h - 1.2, 2 * h - 0.35]) if (u !== h) pane(p, f, u, 0.16, 9, TOP - 0.5, TRIM, 0.14);
    for (const u of [h - 2.35, h + 2.35].slice(0, m.finestre)) {
      pane(p, f, u, 1.05, 9.35, 11.45, TRIM, 0.16);
      pane(p, f, u, 0.82, 9.55, 11.25, DARK, 0.22);
      for (let k = 1; k < (fine ? 4 : 2); k++) {
        const t = k / (fine ? 4 : 2);
        pane(p, f, u - 0.82 + 1.64 * t, 0.065, 9.55, 11.25, TRIM, 0.28);
        pane(p, f, u, 0.82, 9.55 + 1.7 * t - 0.065, 9.55 + 1.7 * t + 0.065, TRIM, 0.28);
      }
    }
    // lo stemma, la figura sul coronamento e le volute
    disc(p, f, h, 10.5, 0.6, SHADE, 0.24, fine ? 8 : 5, 1.3);
    pane(p, f, h, 0.45, 12.6, 13.9, TRIM, -0.13);
    disc(p, f, h, 14.05, 0.32, SHADE, -0.1, 6);
    for (const [u, y, r] of [[0.55, TOP + 0.5, 0.6], [2 * h - 0.55, TOP + 0.5, 0.6], [h - 2.2, m.ponte_m - 0.65, 0.42], [h + 2.2, m.ponte_m - 0.65, 0.42], [h, m.ponte_m - 0.35, 0.35]]) {
      disc(p, f, u, y, r, TRIM, -0.1, fine ? 8 : 5);
      if (fine) disc(p, f, u, y, r * 0.4, SHADE, -0.06, 6);
    }
  }
  // il tratto delle Prigioni, col bugnato, le finestre a inferriata e il cornicione
  const x1 = h + thick - 0.4, D = m.muro_m / 2, H = m.altezza_m;
  box(p, [h, x1], [0, H - 0.6], [-D, D], PRISON, { low: shade(PRISON, 0.72) });
  box(p, [h - 0.3, x1 + 0.4], [H - 0.6, H], [-D, D], TRIM, { low: SHADE });
  const walls = faces([h, x1], [-D, D]);
  for (const g of [walls.w, walls.e]) {
    for (const u of [0.17, 0.83]) for (const y of [2.2, 6.4, 10.6]) {
      pane(p, g, u * g.span, 0.95, y - 0.3, y + 2.1, TRIM, 0.1);
      pane(p, g, u * g.span, 0.65, y, y + 1.8, DARK, 0.16);
    }
    if (fine) for (let y = 1.4; y < H - 1; y += 1.4) pane(p, g, g.span / 2, g.span / 2, y, y + 0.12, shade(PRISON, 0.82), 0.04);
  }
  // il rio di Palazzo sotto l'arco
  p.land(() => plate(p, [[-h, D], [h, D], [h, -D], [-h, -D]], 0.15, WATER));
})));
