// castel-del-monte: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GRASS, TAU, WINDOW, arcade, at, band, box, drum, inside, jitter, line, mix, moved, pane, plate, profile, ring, roof,
  round, shade, sides, sweep, wall, work,
} from "../parts.js";


// Castel del Monte: ottagono con una torre ottagonale a ogni spigolo, il cortile ottagonale scoperto, le bifore e, a
// est, il portale di breccia corallina.
export default work("castel-del-monte", {
  lati: 8, torri: 8, lato_fra_le_torri_m: 10.3, diametro_torre_m: 7.9, lato_cortile_m: 7.36, altezza_muri_m: 22, altezza_torri_m: 23,
  diametro_m: 56,
}, (p, fine, m) => {
  const LIME = "#f2dca6", WARM = "#dcbf88", CORAL = "#c08a72", n = m.lati, half = Math.sin(Math.PI / n);
  const r = (m.lato_fra_le_torri_m + m.diametro_torre_m) / 2 / half, court = m.lato_cortile_m / 2 / half, t = m.diametro_torre_m / 2;
  const H = m.altezza_muri_m, T = m.altezza_torri_m, SILL = 12.4, TERRACE = H - 1.5;
  plate(p, round(m.diametro_m / 2 + 3.4, m.diametro_m / 2 + 3.4, 24), 0.2, GRASS);
  drum(p, { n: 24, r0: m.diametro_m / 2 + 1.5, y0: 0.2, y1: 0.7, color: "#cbb98f", top: "#d8c9a2" });
  const inner = sides(n, court), walk = sides(n, r - 1.5), edge = sides(n, court + 0.9), rows = fine ? 6 : 1, cols = fine ? 4 : 1;
  sides(n, r).forEach((f, k) => {
    // muro a corsi di conci dal colore appena diverso
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = j / rows, c = fine ? shade(mix(LIME, WARM, jitter(k * 41 + j * 7 + i)), 0.86 + a * 0.16) : LIME;
      sweep(p, f, { u0: f.span * i / cols, u1: f.span * (i + 1) / cols, profile: [[0, a * H], [0, (j + 1) / rows * H]], colors: [fine ? c : [shade(LIME, 0.78), LIME]] });
    }
    const g = inner[k], L = f.span, l = g.span, back = walk[k], rim = edge[k], B = back.span, e = rim.span;
    // parapetto, terrazza verso il cortile e parete del cortile, buia in basso
    p.quad(f(0, H), f(L, H), back(B, H), back(0, H), "#f3e6c4");
    p.quad(back(0, H), back(B, H), back(B, TERRACE), back(0, TERRACE), shade(WARM, 0.75));
    p.quad(back(0, TERRACE), back(B, TERRACE), rim(e, TERRACE), rim(0, TERRACE), ["#cdbb92", "#cdbb92", "#e3d3a9", "#e3d3a9"]);
    p.quad(rim(0, TERRACE), rim(e, TERRACE), rim(e, TERRACE + 0.9), rim(0, TERRACE + 0.9), WARM);
    p.quad(rim(0, TERRACE + 0.9), rim(e, TERRACE + 0.9), g(l, TERRACE + 0.9), g(0, TERRACE + 0.9), "#f3e6c4");
    p.quad(g(0, TERRACE + 0.9), g(l, TERRACE + 0.9), g(l, 0.4), g(0, 0.4), [WARM, WARM, "#6f5c42", "#6f5c42"]);
    const yard = inside(g, 0);
    if (fine) {
      const one = { u0: L / 2 - 6, u1: L / 2 + 6, n: 1, w: 0.05, dark: WINDOW };
      arcade(p, f, { ...one, y0: 13.2, y1: 19, open: 0.15, sill: 14, spring: 16, rise: 1.2, color: shade(LIME, 1.02), low: shade(LIME, 0.98) });
      arcade(p, f, { ...one, y0: 4, y1: 9.6, open: 0.07, sill: 5.6, spring: 7.6, rise: 0.5, color: shade(LIME, 0.94), low: shade(LIME, 0.9) });
      band(p, f, { y0: SILL, y1: SILL + 0.7, out: 0.6, color: "#f6ebcc" });
      band(p, f, { y0: 0.5, y1: 2.2, out: 0.8, color: WARM });
      arcade(p, yard, { n: 1, y0: 10, y1: 19.6, w: 0.05, open: 0.2, sill: 13.4, spring: 16.4, rise: 0.8, color: shade(WARM, 0.8), low: shade(WARM, 0.6), dark: "#3a2e22" });
    } else pane(p, f, L / 2, 1.2, 13.8, 17.4, WINDOW);
  });
  plate(p, inner.map(f => { const [x, , z] = f(0, 0); return [x, z]; }), 0.5, "#8d7a5a");
  for (let k = 0; k < m.torri; k++) {
    const a = (k - 0.5) * TAU / n, x = r * Math.sin(a), z = r * Math.cos(a), tone = fine ? shade(LIME, 0.94 + jitter(k * 9) * 0.1) : LIME;
    const at = ring(t), tower = { x, z, n: 8, turn: a };
    if (fine) {
      drum(p, { ...tower, r0: t + 0.75, r1: t + 0.1, y0: 0, y1: 2.4, color: WARM, top: null });
      for (let j = 0; j < 4; j++) {
        const [q, s] = [2.4 + (T - 2.4) * j / 4, 2.4 + (T - 2.4) * (j + 1) / 4], c = mix(tone, WARM, jitter(k * 17 + j) * 0.5);
        drum(p, { ...tower, r0: t, y0: q, y1: s, color: shade(c, 0.93 + j * 0.03), low: shade(c, 0.86 + j * 0.03), top: null });
      }
      p.within(moved(x, 0, z, a), () => {
        const about = { u0: 1 / 16, u1: 17 / 16, n: 8 };
        sweep(p, at, { ...about, profile: [[0, SILL - 0.1], [0.55, SILL], [0.55, SILL + 0.7], [0, SILL + 1.1]], colors: ["#d9c598", "#f6ebcc", "#f6ebcc"] });
        sweep(p, at, { ...about, profile: [[0, T], [-0.9, T], [-0.9, T - 0.8]], colors: ["#f8edd0", shade(WARM, 0.7)] });
        for (const y of [6, 16]) pane(p, at, 0, 0.012, y, y + 2.4, WINDOW, 0);
      });
      drum(p, { ...tower, r0: t - 0.85, y0: T - 0.9, y1: T - 0.8, color: "#bfae85", top: "#cbb98f" });
    } else drum(p, { ...tower, r0: t, y0: 0, y1: T, color: tone, low: shade(tone, 0.76), top: "#d8c79c" });
  }
  // portale verso est: stipiti e timpano di breccia corallina, porta buia, scala a due rampe
  p.within(moved(0, 0, 0, TAU / 4), () => {
    const z = r * Math.cos(Math.PI / n);
    if (!fine) { box(p, [-2.6, 2.6], [0, 11.5], [z - 0.5, z + 0.9], CORAL); return; }
    box(p, [-3, 3], [2.6, 10.4], [z - 0.5, z + 0.9], CORAL, { low: shade(CORAL, 0.85) });
    roof(p, [-3.5, 3.5], [z - 0.5, z + 1.3], [10.4, 12.8], { axis: "z", color: shade(CORAL, 1.1), wall: shade(CORAL, 1.15) });
    arcade(p, line([-3, z + 0.95], [3, z + 0.95]), { n: 1, y0: 2.6, y1: 9.6, open: 0.42, sill: 2.8, spring: 6.4, rise: 1.7, color: CORAL, dark: "#2c2018" });
    for (const s of [-1, 1]) {
      p.quad([s * 2.4, 2.6, z + 0.9], [s * 2.4, 2.6, z + 3], [s * 6, 0.7, z + 3], [s * 6, 0.7, z + 0.9], "#e2d3ab");
      p.tri([s * 2.4, 2.6, z + 3], [s * 6, 0.7, z + 3], [s * 2.4, 0.7, z + 3], "#bda981");
    }
    box(p, [-2.4, 2.4], [0.7, 2.6], [z + 0.9, z + 3], "#cbb88f", { top: "#e2d3ab" });
  });
});
