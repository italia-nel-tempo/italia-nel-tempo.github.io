// palazzo-contarini-del-bovolo: la torre tonda della scala a chiocciola, con gli archi bianchi che salgono a spirale e il belvedere
// col tetto a cono, le logge a piani accanto e il palazzo dietro. Facciata a sud. I pezzi comuni sono in parts.js.
import { arcade, band, box, drum, faces, light, line, plate, ring, roof, shade, wall, work, TAU } from "../parts.js";

export default work("palazzo-contarini-del-bovolo", {
  larghezza_m: 20, profondita_m: 15, altezza_m: 26, diametro_torre_m: 7, giri: 5,
}, (p, fine, m) => {
  const BRICK = "#dcab86", WHITE = "#f6efe0", PLASTER = "#d9c3a0", OLD = "#a97c60", SHADOW = "#52392b", GLASS = "#3b302a", TILE = "#a9624a";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, r = m.diametro_torre_m / 2, cx = -1.5, cz = Z - r - 0.4;

  // --- il palazzo dietro: intonaco chiaro a destra, mattoni vecchi a sinistra ---
  const house = (x0, x1, z0, z1, h, color, side = 0) => {
    for (const f of faces([x0, x1], [z0, z1])) {
      wall(p, f, { y0: 0, y1: h, color, low: shade(color, 0.72) });
      const n = Math.max(1, Math.round(f.span / 3.6));
      if (fine) for (let i = 0; i < n; i++) for (let y = 2.5 + side; y < h - 3; y += 4.2) light(p, f, (i + 0.5) * f.span / n, 0.6, y, y + 1.9, { color: GLASS, frame: WHITE, edge: 0.18, seg: 2 });
    }
    roof(p, [x0, x1], [z0, z1], [h, h + 2.2], { axis: "x", hip: 2.5, color: TILE });
  };
  house(-X, -2.5, -Z, 0.5, 17.5, OLD, 0.6);
  house(-2.5, X, -Z, -1.2, 19, PLASTER);

  // --- le logge accanto alla torre: quattro piani di archi veri ---
  const front = line([cx + r - 0.6, cz - 0.4], [X, cz - 0.4]), floor = 4;
  for (let k = 0; k < 4; k++) {
    const y0 = 1 + k * floor;
    if (fine) arcade(p, front, { n: 4, y0, y1: y0 + floor, open: 0.74, sill: y0 + 0.9, spring: y0 + 2.4, rise: 0.95, seg: 4, depth: 1.6, color: BRICK, jamb: WHITE, dark: SHADOW });
    else { wall(p, front, { y0, y1: y0 + floor, color: BRICK }); for (let i = 0; i < 4; i++) light(p, front, (i + 0.5) * front.span / 4, front.span / 11, y0 + 0.9, y0 + 2.4, { rise: 0.95, color: SHADOW, seg: 2 }); }
    band(p, front, { y0: y0 - 0.15, y1: y0 + 0.2, out: 0.3, color: WHITE });
    band(p, front, { y0: y0 + 0.9, y1: y0 + 1.15, out: 0.15, color: WHITE });
  }
  wall(p, front, { y0: 0, y1: 1, color: shade(BRICK, 0.7) });
  wall(p, line([X, cz - 0.4], [X, -1.2]), { y0: 0, y1: 17, color: BRICK });
  roof(p, [cx + r - 0.6, X], [-1.2, cz - 0.1], [17, 18.6], { axis: "x", color: TILE, wall: BRICK });

  // --- la torre: dentro il fusto in ombra, fuori gli archi che salgono di un piano a ogni giro ---
  const n = fine ? 12 : 6, h = 3.3, base = 1.4, top = base + (m.giri + 1) * h + 0.3;
  drum(p, { x: cx, z: cz, n, r0: r - 1, y0: 0, y1: top, turn: Math.PI / n, color: SHADOW, low: SHADOW, top: null });
  const o = ring(r), at = (u, y, w = 0) => { const q = o(u, y, w); return [q[0] + cx, q[1], q[2] + cz]; };
  const quad = (u0, u1, a0, b0, a1, b1, color, w = 0) => p.quad(at(u0, a0, w), at(u1, b0, w), at(u1, b1, w), at(u0, a1, w), color);
  for (let i = 0; i < n; i++) {
    const u0 = i / n - 0.5 / n, u1 = u0 + 1 / n, lift0 = i / n * h, lift1 = (i + 1) / n * h;
    const s0 = base + lift0, s1 = base + lift1;
    quad(u0, u1, 0, 0, s0, s1, BRICK);
    for (let l = 0; l < m.giri; l++) {
      const y0 = s0 + l * h, y1 = s1 + l * h, du = (u1 - u0);
      quad(u0, u1, y0, y1, y0 + 0.25, y1 + 0.25, WHITE, 0.12);
      quad(u0, u1, y0 + 0.25, y1 + 0.25, y0 + 1.15, y1 + 1.15, shade(WHITE, 0.86));
      if (fine) quad(u0, u1, y0 + 1.15, y1 + 1.15, y0 + 1.35, y1 + 1.35, WHITE, 0.1);
      // l'arco: la fascia di mattoni sopra, forata a tutto sesto
      const yc = (y0 + y1) / 2 + 2.25, steps = fine ? 4 : 2, half = du * 0.4, mid = (u0 + u1) / 2;
      for (let k = 0; k < steps; k++) {
        const a = Math.PI * k / steps, b = Math.PI * (k + 1) / steps, ua = mid - half * Math.cos(a), ub = mid - half * Math.cos(b);
        const ya = yc + 0.7 * Math.sin(a), yb = yc + 0.7 * Math.sin(b), ta = y0 + h + (ua - u0) / du * (y1 - y0), tb = y0 + h + (ub - u0) / du * (y1 - y0);
        p.quad(at(ua, ya), at(ub, yb), at(ub, tb), at(ua, ta), BRICK);
        if (fine) p.quad(at(ua, ya, 0.08), at(ub, yb, 0.08), at(ub, yb + 0.22, 0.08), at(ua, ya + 0.22, 0.08), WHITE);
      }
      if (fine) for (const u of [u0, mid + half]) p.quad(at(u, y0 + h + (u - u0) / du * (y1 - y0)), at(u + du * 0.1, y0 + h + (u + du * 0.1 - u0) / du * (y1 - y0)), at(u + du * 0.1, yc), at(u, yc), BRICK);
      // la colonnina bianca
      quad(u0 - du * 0.08, u0 + du * 0.08, y0 + 1.35, y0 + 1.35, yc, yc, WHITE, 0.14);
    }
    quad(u0, u1, s0 + m.giri * h, s1 + m.giri * h, top, top, BRICK);
    // il belvedere: archetti sotto il tetto
    quad(u0, u1, top, top, top + 2.9, top + 2.9, shade(BRICK, 1.08));
    light(p, (u, y, w = 0) => at(u, y, w), (u0 + u1) / 2, 0.32 / n, top + 0.5, top + 1.7, { rise: 0.55, color: SHADOW, frame: WHITE, edge: 0.09 / n, lift: 0.25, w: 0.06, seg: fine ? 3 : 2 });
    quad(u0, u1, top + 2.9, top + 2.9, top + 3.3, top + 3.3, WHITE, 0.3);
    p.tri(at(u0, top + 3.3, 0.35), at(u1, top + 3.3, 0.35), [cx, m.altezza_m - 0.2, cz], i % 2 ? TILE : shade(TILE, 0.92));
  }
  drum(p, { x: cx, z: cz, n: 4, r0: 0.25, r1: 0, y0: m.altezza_m - 0.5, y1: m.altezza_m, color: WHITE });
  p.land(() => plate(p, [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], 0.1, "#bfb29e"));
}, { turned: true });
