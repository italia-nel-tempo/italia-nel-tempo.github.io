// palazzo-te: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GRASS, STONE, TAU, WINDOW, arcade, band, box, columns, faces, frame, inside, lightTorri, line, moved, pane, plate,
  prism, profile, roof, round, shade, sides, sweep, wall, windows, wing, work,
} from "../parts.js";


// Palazzo Te: la villa bassa, quasi quadrata, attorno al cortile, la loggia a tre arcate col timpano sul giardino, le peschiere col ponte e,
// in fondo al prato, l'esedra. Le altezze sono esagerate di TALL volte: l'edificio ha un piano solo e il giardino è lungo.
export default work("palazzo-te", {
  piani: 1, archi_della_loggia: 3, arcate_esedra: 15, fronte_palazzo_m: 70.5, profondita_palazzo_m: 65.5, altezza_timpano_m: 11.5, lunghezza_complesso_m: 200,
}, (p, fine, m) => {
  const CREAM = "#f1e4c8", STONE = "#fbf3e0", ROOF = "#a9684f", GRAVEL = "#d8ccb0", LAWN = GRASS, POND = "#6f9590", TALL = 1.6;
  const S = m.fronte_palazzo_m / 2, FAR = m.lunghezza_complesso_m / 2, z1 = FAR - 0.4, z0 = z1 - m.profondita_palazzo_m, EAVES = 8.5 * m.piani;
  // disegnato col giardino verso −z, poi girato com'è davvero: il giardino a est, 21 gradi verso sud
  p.within(([x, y, z]) => moved(0, 0, 0, -111.4 * TAU / 360)([x, y * TALL, z]), () => {
    const exedra = Object.assign((u, y, w = 0) => { const a = (u - 0.5) * Math.PI; return [(25.8 + w) * -Math.sin(a), y, -76 - (23.4 + w) * Math.cos(a)]; }, { span: 1 });
    const curve = (w, n = fine ? 15 : 7) => Array.from({ length: n + 1 }, (_, k) => { const [x, , z] = exedra(k / n, 0, w); return [x, z]; });
    const ground = [[-S - 2, z1], [S + 2, z1], [47, 35], [59.4, 15], [59.4, -76], [31.5, -78.6], ...curve(0), [-31.5, -78.6], [-57.4, -76.6], [-57.4, -60], [-46, -58], [-46, 35]];
    prism(p, ground, 0, 0.3, { color: GRAVEL, low: shade(GRAVEL, 0.8) });
    // prati fra i viali, peschiere e ponte
    for (const s of [-1, 1]) {
      for (const [a, b] of [[-73, -34], [-30, 9]]) plate(p, [[s * 2.6, a], [s * 42, a], [s * 42, b], [s * 2.6, b]], 0.4, LAWN);
      plate(p, [[s * 4, 14], [s * (S - 1.4), 14], [s * (S - 1.4), z0 - 1.6], [s * 4, z0 - 1.6]], 0.45, POND);
      if (fine) for (const [a, b, c, d] of [[4, 4.5, 13.6, z0], [S - 1.4, S - 1, 13.6, z0], [4, S - 1, 13.5, 14]]) box(p,
        [Math.min(s * a, s * b), Math.max(s * a, s * b)], [0.3, 1.2], [c, d], STONE);
    }
    // la villa: quattro ali attorno al cortile, lesene, nicchie e finestre, cornicione
    const half = 6.9, q = S - half, zq = [z0 + half, z1 - half];
    const ring4 = wing(p, [[-q, zq[1]], [q, zq[1]], [q, zq[0]], [-q, zq[0]]], half, { y0: 0.3, y1: EAVES, rise: 2.4, over: 0.8, closed: true, color: CREAM, tile: ROOF });
    const outer = ring4.left.concat(ring4.right).filter(f => f.span > 60), court = ring4.left.concat(ring4.right).filter(f => f.span < 60);
    for (const f of [...outer, ...court]) {
      const garden = Math.abs(f(0, 0)[2] - z0) < 0.1 && Math.abs(f(f.span, 0)[2] - z0) < 0.1, n = fine ? Math.round(f.span / 5.6) : Math.round(f.span / 13);
      if (fine) { pane(p, f, f.span / 2, f.span / 2, EAVES - 1.5, EAVES, STONE, 0.12); pane(p, f, f.span / 2, f.span / 2, 0.3, 1.2, shade(STONE, 0.86), 0.12); }
      if (garden) {
        // fronte sul giardino: arcate su colonne binate ai lati della loggia
        for (const s of [-1, 1]) for (let k = 0; k < (fine ? 4 : 2); k++) {
          const step = (S - 10) / (fine ? 4 : 2), u = S + s * (10 + (k + 0.5) * step);
          lightTorri(p, f, u, fine ? 1.4 : 2.2, 1.3, 4.4, { seg: fine ? 6 : 2, frame: fine ? STONE : null });
          if (fine) for (const e of [-2.2, 2.2]) columns(p, f, { u0: u + e, u1: u + e + 1, n: 1, y0: 1.2, y1: 4.6, r: 0.3, w: 0.2, sides: 4, half: true, color: STONE });
        }
        continue;
      }
      for (let k = 0; k < n; k++) {
        const u = f.span * (k + 0.5) / n, gate = k === (n - 1) / 2;
        if (gate) lightTorri(p, f, u, 1.5, 0.3, 3.6, { seg: fine ? 6 : 2, frame: fine ? STONE : null, edge: 0.7 });
        else pane(p, f, u, fine ? 0.75 : 1.4, 1.9, 4.6, WINDOW, 0.14);
        if (!fine) continue;
        if (!gate) { p.tri(f(u - 1.2, 4.8, 0.14), f(u + 1.2, 4.8, 0.14), f(u, 5.7, 0.14), STONE); pane(p, f, u, 0.6, 6, 6.7, WINDOW, 0.14); }
        columns(p, f, { u0: u + f.span / n / 2, u1: u + f.span / n, n: 1, y0: 0.3, y1: EAVES - 1.4, r: 0.42, sides: 4, half: true, color: STONE });
      }
    }
    plate(p, [[-q + half, zq[0] + half], [q - half, zq[0] + half], [q - half, zq[1] - half], [-q + half, zq[1] - half]], 0.4, LAWN);
    if (fine) for (const [a, b] of [[[-1.6, 1.6], [zq[0] + half, zq[1] - half]],
      [[-q + half, q - half], [(zq[0] + zq[1]) / 2 - 1.6, (zq[0] + zq[1]) / 2 + 1.6]]]) plate(p, [[a[0], b[0]], [a[1], b[0]], [a[1], b[1]], [a[0], b[1]]],
      0.5, GRAVEL);
    // loggia grande: tre arcate, le colonne in gruppi, il timpano
    const L = 9.3, front = line([L, z0 - 1.2], [-L, z0 - 1.2]);
    arcade(p, front, { u0: 0.6, u1: 2 * L - 0.6, n: m.archi_della_loggia, y0: 0.3, y1: EAVES, open: 0.66, spring: 4.4, rise: 1.95, seg: fine ? 10 : 4,
      depth: fine ? 1.1 : 0, color: STONE, low: shade(STONE, 0.94), dark: "#4a3a2c", jamb: "#dccdb0" });
    for (const x of [-L, L]) p.quad([x, 0.3, z0 - 1.2], [x, 0.3, z0], [x, EAVES, z0], [x, EAVES, z0 - 1.2], STONE);
    if (fine) for (let k = 0; k <= 3; k++) for (const e of k % 3 ? [-0.55, 0.55] : [k ? -0.5 : 0.5]) columns(p, front,
      { u0: 0.6 + k * (2 * L - 1.2) / 3 + e, u1: 99, n: 1, y0: 0.3, y1: 4.5, r: 0.36, w: 0.5, sides: 6, color: STONE });
    for (const e of [0, 2 * L - 0.6]) pane(p, front, e + 0.3, 0.3, 0.3, EAVES, STONE, 0.05);
    roof(p, [-L - 0.7, L + 0.7], [z0 - 2, z0 + half], [EAVES, m.altezza_timpano_m], { axis: "z", color: ROOF, wall: STONE });
    if (fine) p.tri([-L + 1.6, EAVES + 0.4, z0 - 2.1], [L - 1.6, EAVES + 0.4, z0 - 2.1], [0, m.altezza_timpano_m - 0.7, z0 - 2.1], shade(CREAM, 0.86));
    // il ponte fra le peschiere
    box(p, [-3.6, 3.6], [0.3, 1.3], [13, z0 - 1.2], STONE, { top: GRAVEL });
    if (fine) for (const s of [-3.6, 3.2]) box(p, [s, s + 0.4], [1.3, 2.3], [13, z0 - 1.2], STONE);
    // corpi bassi ai lati, muri del giardino, fruttiera e appartamento del giardino segreto
    const low = (xs, zs, y1, axis, gap = 7) => {
      box(p, xs, [0.3, y1], zs, CREAM, { top: null });
      roof(p, [xs[0] - 0.6, xs[1] + 0.6], [zs[0] - 0.6, zs[1] + 0.6], [y1, y1 + 2], { axis, hip: 3, color: ROOF });
      if (fine) for (const f of faces(xs, zs)) windows(p, f, { n: Math.max(1, Math.round(f.span / gap)), half: 0.7, rows: [[1.8, 3.9]] });
    };
    for (const s of [-1, 1]) {
      low(s > 0 ? [S - 0.6, 45] : [-45, -S + 0.6], [13, 33], 5.4, "z");
      if (s < 0) box(p, [-45, -44.4], [0.3, 3.6], [-62, 13], CREAM, { top: ROOF });
    }
    low([44.6, 58.4], [-75, 13], 7, "z", 9);
    low([-56.4, -45], [-75.6, -61.4], 5.4, "z"); low([-45, -28.6], [-75.6, -68], 5.4, "x");
    // esedra: muro ad arcate sulla curva, una più grande in testa ai due capi, cornice e coppi
    const T = 3.2, TOP = 9, inner = inside(exedra, T),
      arch = { n: m.arcate_esedra, y0: 0.3, y1: TOP - 1, open: 0.5, spring: 4.6, rise: 1.2, seg: fine ? 6 : 1, depth: fine ? 1.5 : 0, color: CREAM,
      dark: "#6a5744", jamb: "#cdb994" };
    for (const f of [exedra, inner]) {
      if (fine) arcade(p, f, arch); else arcade(p, f, { ...arch, n: 7, spring: 5.4, rise: 0 });
      if (fine) { columns(p, f, { n: m.arcate_esedra, last: true, y0: 0.3, y1: TOP - 1, r: 0.5, sides: 4, half: true, color: STONE });
        band(p, f, { n: 15, y0: TOP - 1, y1: TOP, out: 0.6, color: STONE }); }
    }
    sweep(p, exedra, { n: fine ? 15 : 7, profile: [[0.6, TOP], [-T / 2, TOP + 0.9], [-T - 0.6, TOP]], colors: [[shade(ROOF, 0.8), ROOF], [ROOF, shade(ROOF, 0.8)]] });
    for (const s of [-1, 1]) {
      const xs = s > 0 ? [22.6, 31] : [-31, -22.6];
      box(p, xs, [0.3, TOP + 0.2], [-78, -74.8], CREAM, { top: ROOF });
      for (const f of [line([xs[0], -74.8], [xs[1], -74.8]), line([xs[1], -78], [xs[0], -78])]) lightTorri(p, f, f.span / 2, 1.8, 0.3, 4.6,
        { seg: fine ? 6 : 2, color: "#6a5744", frame: fine ? STONE : null });
    }
  });
});
