// loggia-del-lionello: la loggia gotica veneziana a fasce bianche e rosa, il portico di archi acuti su colonne, la polifora col
// balconcino in mezzo, le scale sul fronte e sul fianco e il tetto basso a falde. Le regole di WORKS (works.js). Pezzi in parts.js.
import { band, bow, box, columns, disc, faces, light, moved, pane, plate, rail, shade, work } from "../parts.js";

export default work("loggia-del-lionello", {
  lunghezza_m: 35.5, larghezza_m: 18.5, altezza_m: 15.2, arcate_fronte: 10, ingombro_x_m: 39.5, ingombro_z_m: 23,
}, (p, fine, m) => p.within(moved(2, 0, -2), () => {
  const WHITE = "#e9e2d2", PINK = "#cf9f8b", STONE = "#f2ecdd", DARK = "#3f332b", INNER = "#6d5140", ROOF = "#9c7465";
  const X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, FLOOR = 2.2, SPRING = 5.4, TOP = 13.9, BAND = 0.46;
  const sides = faces([-X, X], [-Z, Z]);

  // il basamento, il pavimento del portico e il muro in ombra in fondo
  box(p, [-X - 0.2, X + 0.2], [0, FLOOR], [-Z - 0.2, Z + 0.2], "#d9d2c3", { low: "#aaa294", top: "#75594a" });
  box(p, [-X + 4, X - 4], [FLOOR, SPRING + 3], [-Z + 4, Z - 4], INNER, { top: null });
  plate(p, [[-X + 0.5, Z - 0.5], [X - 0.5, Z - 0.5], [X - 0.5, -Z + 0.5], [-X + 0.5, -Z + 0.5]], SPRING + 2.8, "#4a372b");

  sides.forEach((f, k) => {
    const n = k % 2 ? 5 : m.arcate_fronte, step = f.span / n, half = step / 2 - 0.12, seg = fine ? 8 : 2, rise = half * 1.2;
    // le fasce: strisce bianche e rosa alternate fra le due quote
    const stripes = (u0, u1, y0, y1, w) => {
      if (!fine) {
        p.quad(f(u0, y0, w), f(u1, y0, w), f(u1, y1, w), f(u0, y1, w), WHITE);
        for (const y of [y0 + 0.3, (y0 + y1) / 2, y1 - 1.1]) p.quad(f(u0, y, w + 0.04), f(u1, y, w + 0.04), f(u1, y + 0.7, w + 0.04), f(u0, y + 0.7, w + 0.04), PINK);
        return;
      }
      for (let y = y0, i = 0; y < y1 - 0.01; y += BAND, i++) {
        const top = Math.min(y1, y + BAND);
        p.quad(f(u0, y, w), f(u1, y, w), f(u1, top, w), f(u0, top, w), i % 2 ? PINK : WHITE);
      }
    };
    const CROWN = SPRING + rise;
    for (let a = 0; a < n; a++) {
      const uc = (a + 0.5) * step, pts = bow(uc, half, SPRING, rise, seg, true);
      // i pennacchi, a fasce, fino alla chiave dell'arco
      for (let i = 0; i < seg; i++) {
        const [q, t] = [pts[i], pts[i + 1]];
        if (!fine) { p.quad(f(q[0], q[1]), f(t[0], t[1]), f(t[0], CROWN), f(q[0], CROWN), WHITE); continue; }
        for (let y = SPRING, j = 0; y < CROWN - 0.01; y += BAND, j++) {
          const top = Math.min(CROWN, y + BAND);
          if (top <= Math.min(q[1], t[1])) continue;
          p.quad(f(q[0], Math.max(y, Math.min(q[1], top))), f(t[0], Math.max(y, Math.min(t[1], top))), f(t[0], top), f(q[0], top), j % 2 ? PINK : WHITE);
        }
        // la ghiera chiara dell'arco
        p.quad(f(q[0], q[1], 0.08), f(t[0], t[1], 0.08), f(t[0], t[1] + 0.4, 0.08), f(q[0], q[1] + 0.4, 0.08), i % 2 ? STONE : "#dcc3ae");
      }
      for (const u of [a * step, (a + 1) * step]) {
        const e = u < uc ? uc - half : uc + half;
        if (Math.abs(e - u) > 0.01) p.quad(f(u, SPRING), f(e, SPRING), f(e, CROWN), f(u, CROWN), WHITE);
      }
    }
    // le colonne col capitello
    for (let a = 0; a <= n; a++) {
      const u = Math.min(f.span - 0.3, Math.max(0.3, a * step));
      columns(p, f, { u0: u, n: 1, y0: FLOOR, y1: SPRING - 0.4, r: 0.27, w: -0.3, sides: fine ? 7 : 3, color: STONE });
      if (fine) pane(p, f, u, 0.42, SPRING - 0.45, SPRING, "#d8cfbb", 0.12);
    }
    // il parapetto di colonnine fra le colonne
    const gap = k === 0 ? [f.span / 2 - step, f.span / 2 + step] : k === 3 ? [f.span / 2 - step / 2, f.span / 2 + step / 2] : null;
    for (const [u0, u1] of gap ? [[0.3, gap[0]], [gap[1], f.span - 0.3]] : [[0.3, f.span - 0.3]]) {
      if (fine) rail(p, f, { u0, u1, y: FLOOR, h: 1.15, n: Math.round((u1 - u0) / 0.75), w: -0.3, color: STONE, dark: "#7a6a5a" });
      else pane(p, f, (u0 + u1) / 2, (u1 - u0) / 2, FLOOR, FLOOR + 1.1, "#c9c0ae", -0.3);
    }
    stripes(0, f.span, CROWN, TOP, 0);
    if (fine) band(p, f, { y0: CROWN + 0.25, y1: CROWN + 0.5, out: 0.2, color: STONE });
    band(p, f, { y0: TOP - 0.2, y1: TOP + 0.5, out: 0.55, color: STONE, top: "#cfc6b2" });

    // le finestre ad arco acuto: la polifora in mezzo e le trifore ai lati sui fronti, una trifora sui fianchi
    const group = (uc, count, w, sill, spring) => {
      const span = count * w + 0.4;
      pane(p, f, uc, span / 2, sill - 0.25, spring + 1.15, STONE, 0.1);
      if (fine) for (let i = 0; i < count; i++) light(p, f, uc - (count - 1) * w / 2 + i * w, w * 0.36, sill, spring, { rise: w * 0.75, keen: true, color: DARK, w: 0.18, seg: 4 });
      else pane(p, f, uc, span / 2 - (count > 1 ? 0.9 : 0.5), sill, spring + 0.6, DARK, 0.18);
    };
    if (k % 2 === 0) {
      group(f.span / 2, 5, 1.35, 9, 11.4);
      for (const s of [-1, 1]) group(f.span / 2 + s * 11.6, 3, 1.25, 9.4, 11.4);
      if (fine) for (const u of [-16, -7.2, -5.4, 5.4, 7.2, 16]) disc(p, f, f.span / 2 + u, 11, 0.45, "#a79c88", 0.15, 7, 1.25);
    } else {
      group(f.span / 2, 3, 1.35, 9.2, 11.4);
      for (const s of [-1, 1]) group(f.span / 2 + s * 5.8, 1, 1.35, 9.4, 11.3);
    }
  });

  // il balconcino sotto la polifora
  box(p, [-4, 4], [7.8, 8.25], [Z, Z + 1.1], STONE);
  if (fine) {
    rail(p, sides[0], { u0: X - 4, u1: X + 4, y: 8.25, h: 1.05, n: 12, w: 1.05, color: STONE, dark: "#5a4a3c" });
    for (const x of [-3.4, -1.15, 1.15, 3.4]) box(p, [x - 0.2, x + 0.2], [7.2, 7.8], [Z, Z + 0.8], "#d8cfbb");
  } else pane(p, sides[0], X, 4, 8.25, 9.2, "#cfc6b2", 1.05);

  // la scalinata sul fronte, davanti alle due arcate di mezzo, e la scala sul fianco sinistro
  const steps = fine ? 7 : 3;
  for (let i = 0; i < steps; i++) {
    const y = FLOOR * (i + 1) / steps, out = 4 * (1 - i / steps);
    box(p, [-4.2 - out * 0.25, 4.2 + out * 0.25], [FLOOR * i / steps, y], [Z, Z + 0.2 + out * 0.95], "#d5cdbd", { low: "#a9a193" });
    box(p, [-X - 0.2 - out * 0.95, -X], [FLOOR * i / steps, y], [-2.6 - out * 0.2, 2.6 + out * 0.2], "#d5cdbd", { low: "#a9a193" });
  }

  // il tetto a padiglione, basso, dentro il cornicione
  const base = TOP + 0.5, H = m.altezza_m, e = [[-X, base, Z], [X, base, Z], [X, base, -Z], [-X, base, -Z]], r = [[-X + 8, H, 0], [X - 8, H, 0]];
  p.quad(e[0], e[1], r[1], r[0], ROOF);
  p.quad(e[2], e[3], r[0], r[1], shade(ROOF, 1.08));
  p.tri(e[1], e[2], r[1], shade(ROOF, 0.9));
  p.tri(e[3], e[0], r[0], shade(ROOF, 0.9));
}), { turned: true });
