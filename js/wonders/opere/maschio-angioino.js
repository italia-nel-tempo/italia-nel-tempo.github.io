// maschio-angioino: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  WINDOW, arcade, ball, band, bow, box, columns, corbels, disc, drum, faces, flat, frame, jitter, lightTorri, line,
  merlons, mix, moved, pane, plate, prism, profile, ringAt, roof, round, shade, sides, sweep, wall, windows, work,
} from "../parts.js";


// Maschio Angioino: cinque torri tonde coi beccatelli e i merli sopra il basamento a scarpa, quattro di piperno scuro e una di tufo;
// fra le due torri d'ingresso l'arco di trionfo di marmo. La fronte verso terra, vera a ponente, qui guarda a sud.
export default work("maschio-angioino", {
  torri: 5, torri_verso_terra: 3, torri_di_piperno: 4, altezza_arco_m: 35, archi_sovrapposti: 2, diametro_torri_m: 18.4, distanza_torri_di_facciata_m: 54.2,
  sala_dei_baroni_larga_m: 26, sala_dei_baroni_lunga_m: 28,
}, (p, fine, m) => {
  // il diametro è alla corona, che sporge di OUT dal fusto
  const PIPERNO = "#857a6e", TUFF = "#d9bd88", MARBLE = "#f6f1e6", ROOF = "#a96c55", base = 9, OUT = 0.95, r = m.diametro_torri_m / 2 - OUT;
  const left = -31.6, TOWERS = [[left, 42.7, 43], [left + 30.2, 42.7, 43], [left + m.distanza_torri_di_facciata_m, 42.7, 43], [-40, -48.7, 47], [46.1, -24.6, 41]];
  p.within(moved(-3, 0, 3, 0.1), () => {
    // basamento a scarpa coi bastioni tondi sotto le torri, il camminamento coi merli bassi
    const terrace = [[-43, 47], [31, 50], [54, -16], [44, -58], [26, -68], [-44, -60]], foot = terrace.map(([x, z]) => [x * 1.05, z * 1.05]);
    terrace.forEach((a, k) => {
      const b = terrace[(k + 1) % 6], [c, d] = [foot[k], foot[(k + 1) % 6]], f = line(a, b);
      p.quad([c[0], 0, c[1]], [d[0], 0, d[1]], [b[0], base, b[1]], [a[0], base, a[1]], [shade(PIPERNO, 0.8), shade(PIPERNO, 0.8), shade(PIPERNO, 1.05), shade(PIPERNO, 1.05)]);
      if (fine) merlons(p, f, { n: Math.round(f.span / 5), y: base, h: 1.5, share: 0.7, color: "#a3988a", plain: true });
    });
    plate(p, terrace, base, "#c0b193");
    TOWERS.forEach(([x, z, top], k) => {
      const tuff = k >= m.torri_di_piperno, color = tuff ? TUFF : PIPERNO, n = fine ? 16 : 7, f = ringAt(x, z, r);
      drum(p, { x, z, n, r0: r + 8.2, r1: r + 3.2, y0: 0, y1: base + 0.15, color: tuff ? "#a89a80" : PIPERNO, low: shade(PIPERNO, 0.72), top: fine ? "#b5a88f" : null });
      const rows = fine ? 5 : 1, neck = top - 6;
      for (let j = 0; j < rows; j++) {
        const [a, b] = [j, j + 1].map(v => base + (neck - base) * v / rows), c = shade(color, 0.93 + jitter(k * 9 + j) * 0.13);
        sweep(p, f, { n, profile: [[0, a], [0, b]], colors: [fine ? [shade(c, 0.95), c] : [shade(color, 0.8), color]] });
      }
      corbels(p, f, { n: fine ? 24 : 0, cut: n, y0: neck, y1: neck + 3.6, out: OUT, lip: 2.4, color: shade(color, 1.06), dark: tuff ? "#7b6748" : "#3f3831" });
      merlons(p, f, { n: fine ? 18 : 7, y: top, h: 2, w: OUT, deep: 1.1, color: shade(color, 1.06), plain: !fine });
      plate(p, Array.from({ length: n }, (_, i) => { const [a, , b] = f(i / n, 0, OUT); return [a, b]; }), top - 0.6, "#b8ab91");
      if (fine) for (const [a, ys] of [[0.04, [14, 21, 28]], [0.12, [18, 27]], [-0.13, [16, 25]]]) for (const y of ys) {
        pane(p, f, a, 0.021, y - 0.3, y + 2.5, "#cfc4ae", 0.06); pane(p, f, a, 0.013, y, y + 2.1, WINDOW, 0.16);
      }
    });
    // cortine: le ali attorno al cortile, la sala dei Baroni con la volta ottagona, la cappella col tetto
    const block = (xs, zs, y1, color, { merlon = true, top = "#c9b993", n = 0, rows = [] } = {}) => {
      box(p, xs, [base, y1], zs, color, { top: null });
      flat(p, xs, zs, y1 - (merlon ? 0.8 : 0), top, 0);
      faces(xs, zs).forEach(f => {
        if (merlon) merlons(p, f, { n: Math.max(2, Math.round(f.span / (fine ? 3 : 30))), y: y1, h: 1.7, color, plain: true });
        if (fine && n) windows(p, f, { n: Math.max(1, Math.round(f.span / n)), half: 0.8, rows, frame: "#efe4c8" });
      });
    };
    const sala = [-31.3, -31.3 + m.sala_dei_baroni_lunga_m + 3], deep = [-26 - m.sala_dei_baroni_larga_m - 3, -26], slant = -0.311;
    block([-38, -20], [-27, 40], 30, TUFF, { n: 9, rows: [[20, 23]] });
    block([-30, 28], [26, 43.8], 30, TUFF, { n: 9, rows: [[20, 23]] });
    p.within(moved(0, 0, 0, slant), () => block([21.5, 41], [-28, 24], 28, TUFF, { n: 9, rows: [[13, 16], [20, 23]], top: ROOF }));      // l'ala obliqua a destra
    block(sala, deep, 43, TUFF, { n: 9, rows: [[17, 21], [30, 33.6]] });
    block([13.5, 38], [-50, -22], 33, mix(TUFF, PIPERNO, 0.25), { n: 7, rows: [[14, 17], [22, 25]] });
    block([0, 13.5], [-60, -24], 39, TUFF, { merlon: false });
    roof(p, [-0.2, 14.1], [-60.6, -23.4], [39, 43.4], { axis: "z", color: ROOF, wall: TUFF });
    roof(p, [14.9, 36.6], [-48.6, -23.4], [32.4, 36], { axis: "z", hip: 10, color: ROOF });
    drum(p, { x: (sala[0] + sala[1]) / 2, z: (deep[0] + deep[1]) / 2, n: 8, r0: 14, r1: 6, y0: 42.4, y1: 46.4, color: "#ddd5c4", low: "#b8ae9b", top: null });
    drum(p, { x: (sala[0] + sala[1]) / 2, z: (deep[0] + deep[1]) / 2, n: 8, r0: 6, r1: 0, y0: 46.4, y1: 48, color: "#e8e1d2" });
    plate(p, [[-20, 26], [14.5, 26], [29.5, -22], [-20, -27]], base + 0.3, "#d6c9ab");
    if (fine) {
      // il cortile: il portico a levante, lo scalone che sale alla sala dei Baroni, la vera del pozzo
      for (const f of [line([-20, 26], [-20, -26]), line([29.2, -21], [14.5, 25.6])]) for (let k = 0; k < 7; k++) lightTorri(p, f, f.span * (k + 0.5) / 7, 2.4,
        base + 0.4, base + 4, { rise: 2, color: "#7a654a", w: 0.15 });
      for (let k = 0; k < 9; k++) box(p, [-19.6 + k * 1.6, -18 + k * 1.6], [base, base + 9 - k], [-26, -22.4], "#b8a88b", { top: "#ddd0b4" });
      drum(p, { x: 2, z: 4, n: 8, r0: 1.8, y0: base, y1: base + 1.6, color: "#b8a88b", top: "#4b4138" });
    }
    // la cappella sul cortile: portale e rosone
    const nave = line([0, -23.95], [13.5, -23.95]);
    disc(p, nave, 6.75, 29, 2.4, MARBLE, 0.1, fine ? 12 : 6); disc(p, nave, 6.75, 29, 1.7, WINDOW, 0.2, fine ? 12 : 6);
    if (fine) lightTorri(p, nave, 6.75, 1.5, base, 14.4, { frame: MARBLE, edge: 0.8 });
    // cortina fra le torri di sinistra: gli archetti sotto i merli
    if (fine) corbels(p, line([-23.4, 43.8], [-9.6, 43.8]), { n: 9, y0: 25.6, y1: 28.2, out: 0.9, lip: 1.9, color: TUFF, dark: "#8a7450", seg: 2 });
    // arco di trionfo di Alfonso: due archi sovrapposti, attico con le nicchie, timpano curvo e la statua
    const [x0, x1] = [5.6, 15.5], z = 47, f = line([x0, z], [x1, z]), L = f.span, mid = L / 2, up = v => base + v, top = up(m.altezza_arco_m);
    const arch = (y0, y1, spring, half, open) => arcade(p, f,
      { n: 1, y0, y1, open, sill: y0, spring, rise: half, seg: fine ? 10 : 4, depth: fine ? 3 : 0, color: MARBLE, low: shade(MARBLE, 0.92),
      dark: "#3f362d", jamb: "#c9bfab" });
    const TIERS = [[up(0), up(10), up(5.4), 2.5, 0.49], [up(17), up(23.4), up(19.6), 2.7, 0.53]];
    for (const [y0, y1, spring, half, open] of TIERS.slice(0, m.archi_sovrapposti)) {
      arch(y0, y1, spring, half, open);
      columns(p, f, { u0: 0.7, u1: L - 0.7, n: 1, last: true, y0, y1, r: 0.55, w: 0.5, sides: fine ? 6 : 3, color: "#fffaf0" });
      if (fine) columns(p, f, { u0: 2, u1: L - 2, n: 1, last: true, y0, y1, r: 0.5, w: 0.4, sides: 6, color: "#fffaf0" });
    }
    const cornice = (y0, y1, out) => { band(p, f, { y0, y1, out, color: MARBLE }); };
    wall(p, f, { y0: up(10), y1: up(17), color: MARBLE, low: MARBLE });
    if (fine) {
      // il fregio del trionfo: figure in rilievo fra due cornici
      pane(p, f, mid, mid - 0.6, up(12), up(16), "#cdc3af", 0.15);
      for (let k = 0; k < 13; k++) { const u = 1.2 + k * (L - 2.4) / 12, h = 2.4 + jitter(k * 3) * 1; pane(p, f, u, 0.24, up(12.1), up(12.1 + h), "#fffaf0", 0.32); }
    }
    cornice(up(10), up(11.4), 1.1); cornice(up(16.2), up(17.2), 1.3); cornice(up(23.4), up(24.6), 1.2);
    wall(p, f, { y0: up(24.6), y1: up(28.6), color: MARBLE, low: shade(MARBLE, 0.94) });
    for (let k = 0; k < 4; k++) lightTorri(p, f, L * (k + 0.5) / 4, 0.7, up(25), up(26.8), { color: "#8f8473", seg: fine ? 4 : 2 });
    cornice(up(28.4), up(29.2), 0.9);
    const bow = fine ? 10 : 3, curve = k => [mid - mid * Math.cos(Math.PI * k / bow), up(29.2) + 3 * Math.sin(Math.PI * k / bow)];
    for (let k = 0; k < bow; k++) {
      const [a, b] = [curve(k), curve(k + 1)];
      p.tri(f(mid, up(29.2)), f(...a), f(...b), MARBLE);
      p.quad(f(...a, 0.4), f(...b, 0.4), f(...b, -2), f(...a, -2), "#fffaf0");
    }
    const core = fine ? 3.1 : 0.02;
    if (fine) for (const x of [x0, x1]) p.quad([x, base, z], [x, base, z - core], [x, up(29), z - core], [x, up(29), z], shade(MARBLE, 0.8));
    prism(p, [[x0, z - core], [x1, z - core], [x1, z - 7], [x0, z - 7]], base, up(29), { color: "#d8cdb8", top: "#e3dac7" });
    drum(p, { x: (x0 + x1) / 2, z: z - 0.8, n: 5, r0: 0.75, r1: 0.35, y0: up(32), y1: fine ? top - 0.5 : top, color: "#fffaf0" });
    if (fine) ball(p, [(x0 + x1) / 2, top - 0.35, z - 0.8], 0.35, "#fffaf0", 4);
    // il ponte d'ingresso sul fossato
    box(p, [8, 13.1], [0, base + 0.4], [z + 0.6, 61], "#a3988a", { top: "#cdbfa2" });
  });
}, { turned: true });
