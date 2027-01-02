// basilica-palladiana: due ordini di logge bianche a serliane, il grande tetto di rame verde a carena di nave e, accanto,
// la torre Bissara sottile di mattoni. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { band, box, columns, disc, drum, faces, jitter, moved, pane, plate, rail, shade, work } from "../parts.js";

export default work("basilica-palladiana", {
  lunghezza_m: 77.6, larghezza_m: 37.6, ingombro_x_m: 79.8, ingombro_z_m: 44.3, altezza_m: 82, altezza_logge_m: 23, altezza_tetto_m: 34, campate_fronte: 9,
}, (p, fine, m) => p.within(moved(1.4, 0, -3), () => {
  const STONE = "#ece8dd", SHADE = "#cfc9bb", DARK = "#4d443a", COPPER = "#86b8a6", BRICK = "#b0664a", GREEN = "#6fa792", WHITE = "#f4f1e8";
  const X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, TOP = m.altezza_logge_m;
  const floors = [[0, 10.2, 11.4], [11.4, 20.2, 21.6]];   // base, sommità del muro, sommità della trabeazione
  const sides = faces([0.8 - X, X - 0.8], [0.8 - Z, Z - 0.8]);

  // una campata: due pilastri con la semicolonna, l'arco al centro e ai lati i due vani architravati col tondo sopra
  const bay = (f, a, b, y0, y1) => {
    const c = (a + b) / 2, w = b - a, pier = w * 0.085, R = w * 0.27, col = w * 0.035, spring = y0 + (y1 - y0) * 0.6;
    const quad = (u0, u1, v0, v1, color, d = 0) => p.quad(f(u0, v0, d), f(u1, v0, d), f(u1, v1, d), f(u0, v1, d), color);
    for (const [s, t] of [[a, a + pier], [b - pier, b]]) quad(s, t, y0, y1, [shade(STONE, 0.86), shade(STONE, 0.86), STONE, STONE]);
    const seg = 6, pts = Array.from({ length: seg + 1 }, (_, i) => [c - R * Math.cos(Math.PI * i / seg), spring + R * Math.sin(Math.PI * i / seg)]);
    for (let i = 0; i < seg; i++) {
      const [q, t] = [pts[i], pts[i + 1]];
      p.quad(f(q[0], q[1]), f(t[0], t[1]), f(t[0], y1), f(q[0], y1), STONE);
      p.quad(f(q[0], q[1]), f(t[0], t[1]), f(t[0], t[1], -1.2), f(q[0], q[1], -1.2), SHADE);
    }
    for (const s of [-1, 1]) {
      const [u0, u1] = s < 0 ? [a + pier, c - R] : [c + R, b - pier];
      quad(u0, u1, spring, y1, STONE);
      quad(u0, u1, spring - 0.45, spring + 0.1, WHITE, 0.15);
      disc(p, f, (u0 + u1) / 2, spring + (y1 - spring) * 0.52, (u1 - u0) * 0.3, DARK, 0.18, 6);
      columns(p, f, { u0: c + s * (R + col), n: 1, y0, y1: spring, r: 0.3, w: -0.1, sides: 5, half: true, color: WHITE });
    }
    columns(p, f, { u0: a, n: 1, y0, y1: y1 + 0.1, r: 0.6, w: 0.15, sides: 6, half: true, color: WHITE });
  };

  sides.forEach((f, k) => {
    const n = k % 2 ? 5 : m.campate_fronte;
    floors.forEach(([y0, y1, y2], level) => {
      // il fondo in ombra della loggia
      p.quad(f(0, y0, -2.6), f(f.span, y0, -2.6), f(f.span, y1, -2.6), f(0, y1, -2.6), level ? "#6e6253" : "#5d5246");
      for (let i = 0; i < n; i++) {
        const a = i * f.span / n, b = (i + 1) * f.span / n;
        if (fine) { bay(f, a, b, y0, y1); continue; }
        // forma semplice: pilastri e timpani pieni, il vano in ombra
        const c = (a + b) / 2, w = b - a;
        p.quad(f(a, y0), f(b, y0), f(b, y1), f(a, y1), STONE);
        pane(p, f, c, w * 0.27, y0, y0 + (y1 - y0) * 0.8, DARK, 0.1);
      }
      if (fine) {
        columns(p, f, { u0: f.span, n: 1, y0, y1, r: 0.6, w: 0.15, sides: 6, half: true, color: WHITE });
        band(p, f, { y0: y1, y1: y2, out: 0.8, color: WHITE });
      } else p.quad(f(0, y1, 0.4), f(f.span, y1, 0.4), f(f.span, y2, 0.4), f(0, y2, 0.4), WHITE);
      if (level && fine) rail(p, f, { u0: 0.6, u1: f.span - 0.6, y: y0, h: 1.2, n: n * 5, w: -0.5, color: STONE });
    });
    if (fine) rail(p, f, { y: 21.6, h: TOP - 21.6, n: n * 7, w: -0.1, color: STONE });
    else p.quad(f(0, 21.6), f(f.span, 21.6), f(f.span, TOP), f(0, TOP), SHADE);
    if (fine) for (let i = 0; i < n; i++) {
      const [x, , z] = f(i * f.span / n, 0, -0.3);
      drum(p, { x, z, n: 4, r0: 0.5, r1: 0.22, y0: TOP, y1: TOP + 2.2, color: "#ddd8ca", top: null });
      drum(p, { x, z, n: 4, r0: 0.34, r1: 0, y0: TOP + 2.2, y1: TOP + 2.8, color: "#ddd8ca" });
    }
  });
  plate(p, [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], 21.7, "#b9b3a6");

  // --- il tetto: la carena di rame coi capi tondi e i costoloni delle lastre
  const RX = X - 5, RZ = Z - 4.5, y0 = 21.7, H = m.altezza_tetto_m - y0, end = 12;
  const nu = fine ? 44 : 12, nv = fine ? 14 : 5;
  const us = Array.from({ length: nu + 1 }, (_, i) => {
    const t = i / nu * 2 - 1;
    return Math.sign(t) * RX * Math.sin(Math.abs(t) ** 0.8 * Math.PI / 2);
  });
  const roof = Array.from({ length: nv + 1 }, (_, j) => {
    const a = Math.PI * j / nv;
    return us.map(x => {
      const over = Math.max(0, Math.abs(x) - (RX - end)) / end, s = Math.sqrt(Math.max(0, 1 - over * over));
      return [x, y0 + H * s ** 0.8 * Math.sin(a) ** 0.85, RZ * (0.55 + 0.45 * s) * Math.cos(a)];
    });
  });
  p.sheet(roof, (x, y) => shade(COPPER, 0.86 + 0.14 * (y - y0) / H + (jitter(Math.round(x * 2)) - 0.5) * 0.12));

  // --- la torre Bissara
  const tx = -37.3, tz = 21.2, hw = 3.7, hd = 4.2;
  box(p, [tx - hw, tx + hw], [0, 55], [tz - hd, tz + hd], BRICK, { low: shade(BRICK, 0.74), top: null });
  const shaft = faces([tx - hw, tx + hw], [tz - hd, tz + hd]);
  for (const f of shaft) {
    disc(p, f, f.span / 2, 44, 2.6, WHITE, 0.15, fine ? 14 : 6);
    if (!fine) continue;
    disc(p, f, f.span / 2, 44, 0.5, DARK, 0.25, 6);
    for (const y of [12, 22, 32]) pane(p, f, f.span / 2, 0.45, y, y + 2, DARK, 0.1);
  }
  box(p, [tx - hw - 0.5, tx + hw + 0.5], [54.6, 56], [tz - hd - 0.5, tz + hd + 0.5], STONE);
  box(p, [tx - hw + 0.4, tx + hw - 0.4], [56, 63], [tz - hd + 0.4, tz + hd - 0.4], BRICK, { top: null });
  for (const f of faces([tx - hw + 0.4, tx + hw - 0.4], [tz - hd + 0.4, tz + hd - 0.4])) {
    for (const d of fine ? [-1.7, 0, 1.7] : [0]) {
      pane(p, f, f.span / 2 + d, fine ? 0.65 : 2.2, 57, 61.4, DARK, 0.1);
      if (fine) disc(p, f, f.span / 2 + d, 61.4, 0.65, DARK, 0.11, 8);
    }
  }
  box(p, [tx - hw - 0.2, tx + hw + 0.2], [63, 64.4], [tz - hd - 0.2, tz + hd + 0.2], STONE);
  drum(p, { x: tx, z: tz, n: 8, r0: 2.9, y0: 64.4, y1: 70.5, color: BRICK, top: null });
  if (fine) for (let k = 0; k < 8; k += 2) {
    const a = k * Math.PI / 4, [s, c] = [Math.sin(a), Math.cos(a)];
    p.within(moved(tx + 2.75 * s, 0, tz + 2.75 * c, a), () => pane(p, (u, y, w = 0) => [u, y, w], 0, 0.55, 65.5, 69, DARK, 0.02));
  }
  drum(p, { x: tx, z: tz, n: 8, r0: 3.2, y0: 70.5, y1: 71.4, color: STONE });
  drum(p, { x: tx, z: tz, n: 8, r0: 2.9, r1: 2.4, y0: 71.4, y1: 74.5, color: GREEN, top: null });
  drum(p, { x: tx, z: tz, n: 8, r0: 2.4, r1: 0.7, y0: 74.5, y1: 77, color: GREEN });
  drum(p, { x: tx, z: tz, n: 6, r0: 0.9, r1: 0.5, y0: 77, y1: 79, color: STONE, top: null });
  drum(p, { x: tx, z: tz, n: 4, r0: 0.5, r1: 0.25, y0: 79, y1: m.altezza_m, color: "#8a7a4c" });
}), { turned: true });
