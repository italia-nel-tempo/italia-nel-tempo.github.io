// pantheon: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  WINDOW, band, box, column, drum, faces, frame, ghiera, light, line, mix, moved, pane, pediment, plate, profile, ring,
  round, shade, steps, sweep, wall, work,
} from "../parts.js";


// Pantheon: rotonda di mattoni con tre cornici, calotta bassa a gradoni con l'occhio aperto, e davanti il pronao di otto
// colonne col frontone. Quello vero guarda a nord: il modello è girato verso la vista predefinita.
export default work("pantheon", {
  altezza_m: 45.6, diametro_m: 54.5, lunghezza_m: 84, altezza_rotonda_m: 30.12, anelli_della_cupola: 7, occhio_m: 9,
  colonne_fronte: 8, colonne: 16, altezza_ordine_m: 14.15, pronao_largo_m: 34.2, pronao_profondo_m: 15.62,
}, (p, fine, m) => {
  const BRICK = "#b98263", MARBLE = "#e6dbc4", GREY = "#b4b1aa", ROSE = "#c99c86", SHELL = "#bdb8ac", R = m.diametro_m / 2, D = m.altezza_rotonda_m, n = fine ? 40 : 14;
  const cz = R - m.lunghezza_m / 2, front = m.lunghezza_m / 2, back = front - m.pronao_profondo_m, half = m.pronao_largo_m / 2, FLOOR = 1.32;
  p.within(moved(0, 0, 0, 0.42), () => {
    p.within(moved(0, 0, cz), () => {
      const f = ring(R - 0.7), zones = [0, 12.9, 21.7, D];
      zones.slice(1).forEach((y1, k) => {
        const y0 = zones[k], c = shade(BRICK, 0.94 + k * 0.05);
        wall(p, f, { n, y0, y1: y1 - 0.9, color: c, low: shade(c, k ? 0.86 : 0.72) });
        band(p, f, { n, y0: y1 - 0.9, y1, out: fine ? 0.7 : 0.5, color: "#dccbb0" });
        if (fine && k) for (let i = 0; i < 16; i++) ghiera(p, f, (i + 0.5) / 16, 0.019, y1 - 5.6, { rise: 3.2, edge: 0.0045, lift: 0.8, seg: 6, color: shade(BRICK, 0.66),
          w: 0.2 });
        if (fine && k) for (let i = 0; i < 8; i++) pane(p, f, (i + 0.5) / 8 + 0.0625, 0.0035, y1 - 5.4, y1 - 3.4, WINDOW, 0.12);
      });
      // calotta: gli anelli a gradoni, poi la sfera liscia fino all'occhio
      const eye = m.occhio_m / 2, steps = fine ? m.anelli_della_cupola : 2, Y = 21.72, S = Math.hypot(eye, m.altezza_m - Y), r1 = 17.6, y1 = Y + Math.sqrt(S * S - r1 * r1);
      const prof = [[R - 0.7, D]], tones = [shade(SHELL, 0.82)];
      for (let k = 0; k < steps; k++) {
        const r = 25.3 - (25.3 - r1) * k / steps, y = D + (y1 - D) * k / steps, up = D + (y1 - D) * (k + 1) / steps;
        prof.push([r, y], [r, up]); tones.push([shade(SHELL, 0.62), shade(SHELL, 0.8)], shade(SHELL, 1.04));
      }
      const cap = fine ? 5 : 2;
      for (let k = 0; k <= cap; k++) { const r = r1 + (eye - r1) * k / cap; prof.push([r, Y + Math.sqrt(S * S - r * r)]); tones.push(mix(SHELL, "#d6d2c6", k / cap)); }
      prof.push([eye, m.altezza_m - 1.8]);
      sweep(p, ring(0), { n, profile: prof, colors: [...tones.slice(0, prof.length - 2), "#5a5248"] });
      plate(p, round(eye, eye, 12), m.altezza_m - 1.8, "#241c16");
    });
    // avancorpo di mattoni, alto quanto la rotonda, col frontone che ripete quello del pronao
    const bx = half - 0.6, bz = [cz + 17, back], TOP = D + 0.6;
    box(p, [-bx, bx], [0, TOP - 0.9], bz, BRICK, { low: shade(BRICK, 0.72), top: null });
    frame(p, [-bx - 0.7, bx + 0.7], [bz[0] - 0.7, bz[1] + 0.7], [TOP - 0.9, TOP], 1.4, "#dccbb0", { inner: null });
    plate(p, [[-bx, bz[1]], [bx, bz[1]], [bx, bz[0]], [-bx, bz[0]]], TOP - 0.1, "#c2b49c");
    const g = faces([-bx, bx], bz);
    if (fine) for (const f of [g.e, g.w]) for (const y of [12, 20.8]) band(p, f, { y0: y, y1: y + 0.9, out: 0.7, color: "#dccbb0" });
    if (fine) for (const f of [g.e, g.w]) wall(p, f, { u0: f === g.e ? 0 : f.span - 5, u1: f === g.e ? 5 : f.span, y0: 0, y1: 12, w: 0.12, color: MARBLE });
    // pronao: gradini, sedici colonne, trabeazione con l'iscrizione, frontone e tetto
    const steps = fine ? 5 : 1;
    for (let k = 0; k < steps; k++) box(p, [-half, half], [k * FLOOR / steps, (k + 1) * FLOOR / steps], [back, front - 0.35 * k], "#d8cdb8", { low: "#a89d88" });
    const cy = FLOOR + m.altezza_ordine_m, r = 0.743, x0 = half - 1.2, z0 = front - 2.6;
    const post = (i, row, color) => {
      const x = -x0 + 2 * x0 * i / (m.colonne_fronte - 1), z = z0 - row * 4.5;
      if (!fine) { column(p, x, z, { y0: FLOOR, y1: cy, r0: r * 1.1, n: 4, flute: 1, color }); return; }
      drum(p, { x, z, n: 8, r0: r * 1.4, r1: r * 1.2, y0: FLOOR, y1: FLOOR + 0.6, color: MARBLE });
      column(p, x, z, { y0: FLOOR + 0.6, y1: cy - 1.7, r0: r, r1: r * 0.87, n: 8, flute: 0.94, color });
      drum(p, { x, z, n: 8, r0: r * 0.87, r1: r * 1.5, y0: cy - 1.7, y1: cy, color: MARBLE, low: shade(MARBLE, 0.8), top: null });
    };
    for (let i = 0; i < m.colonne_fronte; i++) post(i, 0, GREY);
    const rest = (m.colonne - m.colonne_fronte) / 2;
    for (const row of [1, 2]) for (let i = 0; i < rest; i++) post([0, 2, 5, 7][i], row, ROSE);
    const ez = [back, z0 + 0.8], ex = x0 + 0.8, E = cy + 3.2;
    box(p, [-ex, ex], [cy, E - 0.8], ez, MARBLE, { low: shade(MARBLE, 0.92), top: null });
    box(p, [-ex - 0.9, ex + 0.9], [E - 0.8, E], [ez[0], ez[1] + 0.9], shade(MARBLE, 1.04), { low: shade(MARBLE, 0.75) });
    const f = line([-ex - 0.9, ez[1]], [ex + 0.9, ez[1]]), rise = 8.4;
    pediment(p, f, 0, f.span, E, rise, { color: MARBLE, edge: 1.1, out: 0.9, field: "#cfc4ae" });
    for (const s of [-1, 1]) p.quad([s * (ex + 0.9), E - 0.15, ez[0]], [s * (ex + 0.9), E - 0.15, ez[1]], [0, E + rise - 0.15, ez[1]], [0, E + rise - 0.15, ez[0]],
      [shade("#c0a88c", 0.82), shade("#c0a88c", 0.82), "#c0a88c", "#c0a88c"]);
    if (fine) {
      // iscrizione di Agrippa sul fregio: una tacca per lettera
      [..."M AGRIPPA L F COS TERTIVM FECIT"].forEach((c, k, all) => { if (c !== " ") pane(p, f, f.span / 2 + (k - all.length / 2 + 0.5) * 0.84, c === "I" ? 0.12 : 0.27,
        cy + 0.9, cy + 1.95, "#4a3d2e", 0.1); });
      const upper = line([-bx, back], [bx, back]);
      pediment(p, upper, 0.6, upper.span - 0.6, E + 1.2, 9.4, { color: "#d2bda0", edge: 0.7, out: 0.35, field: BRICK });
    }
    // fondo del pronao: la porta di bronzo fra i due nicchioni
    const h = line([-bx, back], [bx, back]);
    wall(p, h, { y0: FLOOR, y1: cy, w: 0.1, color: "#9c8a76", low: "#7a6a59" });
    pane(p, h, h.span / 2, 2.9, FLOOR, 11.6, MARBLE, 0.2); pane(p, h, h.span / 2, 2.225, FLOOR, FLOOR + 7.53, "#3c4a3e", 0.3);
    if (fine) for (const s of [-1, 1]) light(p, h, h.span / 2 + s * 10.4, 2.7, FLOOR, 9.4, { color: "#5c4c3e", w: 0.2 });
  });
}, { turned: true });
