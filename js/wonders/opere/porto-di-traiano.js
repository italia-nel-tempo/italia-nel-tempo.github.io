// porto-di-traiano: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, TAU, WATER, WINDOW, along, arcade, ball, band, bow, box, broadleaf, coast, columns, drum, horreum, jitter,
  lerp, line, meadow, pane, pine, prism, ring, roof, sea, shade, ship, sides, wall, work,
} from "../parts.js";

// Gli edifici del Porto di Traiano, sul piano y: x lungo la banchina, z = 0 il fronte verso l'acqua, che guarda a z negative.
// Palazzo imperiale: tre piani di arcate attorno a un cortile.
function palace(p, [x0, x1], [z0, z1], y, fine) {
  const WALL = "#ecd2a4", W = 25, H = 48, ROOF = [y + H, y + H + 9], [a, b, c, d] = [x0 + W, x1 - W, z0 + W, z1 - W], front = line([x1, z0], [x0, z0]);
  if (fine) for (let j = 0; j < 3; j++) {
    const s = y + j * H / 3;
    arcade(p, front, { n: 9, y0: s, y1: s + H / 3, open: 0.56, sill: s + (j ? 2.5 : 0), spring: s + 8.6, rise: 3.6, seg: 3, depth: 3, color: WALL });
    if (j) band(p, front, { y0: s - 1, y1: s + 0.8, out: 1.4, color: "#f7e8c8" });
  } else arcade(p, front, { n: 3, y0: y, y1: y + H, open: 0.5, spring: y + H * 0.7, seg: 1, color: WALL });
  const wall = ([q, r], [t, v], k) => p.quad([q, y, r], [t, y, v], [t, y + H, v], [q, y + H, r], [shade(WALL, k * 0.75), shade(WALL, k * 0.75), shade(WALL, k), shade(WALL, k)]);
  wall([x0, z0], [x0, z1], 0.9); wall([x1, z0], [x1, z1], 0.9); wall([x0, z1], [x1, z1], 0.95);
  for (const [q, t] of [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]]) wall(q, t, 0.72);
  p.quad([a, y + 0.8, c], [b, y + 0.8, c], [b, y + 0.8, d], [a, y + 0.8, d], "#8f9d5e");
  // tetto a quattro falde fuori e quattro dentro, col colmo in mezzo alle ali
  const ring = k => [[lerp(x0, a, k), lerp(z0, c, k)], [lerp(x1, b, k), lerp(z0, c, k)], [lerp(x1, b, k), lerp(z1, d, k)], [lerp(x0, a, k), lerp(z1, d, k)]];
  const [out, top, court] = [ring(-0.06), ring(0.5), ring(1.04)];
  for (const [edge, tone] of [[out, "#c07a5e"], [court, "#a9674f"]]) edge.forEach((q, k) => {
    const n = (k + 1) % 4;
    p.quad([q[0], ROOF[0], q[1]], [edge[n][0], ROOF[0], edge[n][1]], [top[n][0], ROOF[1], top[n][1]], [top[k][0], ROOF[1], top[k][1]], [shade(tone, 0.8), shade(tone, 0.8), tone, tone]);
  });
}

// Navalia: una fila di campate a botte, aperte sull'acqua da un capo e chiuse dall'altro.
function navalia(p, [x0, x1], [z0, z1], y, fine) {
  const n = fine ? 7 : 4, WALL = "#dcb78a", bay = (x1 - x0) / n, half = bay * 0.36, spring = y + 24, top = y + 42, seg = fine ? 6 : 2;
  const front = line([x1, z0], [x0, z0]);
  arcade(p, front, { n, y0: y, y1: top, open: 0.72, spring, rise: half, seg, depth: fine ? 16 : 0, color: WALL, low: shade(WALL, 0.8) });
  for (const x of [x0, x1]) p.quad([x, y, z0], [x, y, z1], [x, top, z1], [x, top, z0], shade(WALL, 0.85));
  p.quad([x0, y, z1], [x1, y, z1], [x1, top, z1], [x0, top, z1], shade(WALL, 0.9));
  for (let k = 0; k < n; k++) {
    const curve = bow(x0 + (k + 0.5) * bay, bay / 2, top, 11.6, seg);
    for (let i = 0; i < seg; i++) {
      const [q, t] = [curve[i], curve[i + 1]], tone = shade("#d9c3a0", 0.78 + 0.26 * Math.sin(Math.PI * (i + 0.5) / seg));
      p.quad([...q, z0 - 1], [...t, z0 - 1], [...t, z1], [...q, z1], tone);
      for (const z of [z0 - 1, z1]) p.tri([...q, z], [...t, z], [x0 + (k + 0.5) * bay, top, z], shade(WALL, 1.04));
    }
  }
}

// Tempio in fondo a una piazza porticata, con la statua di Traiano davanti, in riva all'acqua: x = 0 è l'asse, z = 0 il ciglio.
function shrine(p, y, fine) {
  const STONE = "#f3ead6", [X, Z0, Z1] = [32, 44, 132], DEEP = 9;
  p.quad([-X, y + 1, Z0 - 10], [X, y + 1, Z0 - 10], [X, y + 1, Z1], [-X, y + 1, Z1], "#efe3c6");
  // il portico: muro di fondo e tetto sui due fianchi e in testa, colonne verso la piazza
  for (const s of [-1, 1]) {
    p.quad([s * X, y, Z0], [s * X, y, Z1], [s * X, y + 17, Z1], [s * X, y + 17, Z0], shade("#d9b48c", 0.9));
    p.quad([s * (X + 1), y + 21, Z0], [s * (X + 1), y + 21, Z1], [s * (X - DEEP), y + 16, Z1], [s * (X - DEEP), y + 16, Z0], ["#c07a5e", "#c07a5e", "#a9674f", "#a9674f"]);
    if (fine) p.quad([s * X, y, Z0], [s * (X - DEEP), y, Z0], [s * (X - DEEP), y + 16, Z0], [s * X, y + 21, Z0], shade("#d9b48c", 1.05));
    if (fine) columns(p, line([s * (X - DEEP + 1), Z0 + 2], [s * (X - DEEP + 1), Z1 - 4]), { n: 9, last: true, y0: y, y1: y + 16, r: 1.3, sides: 4, color: STONE });
  }
  p.quad([-X, y, Z1], [X, y, Z1], [X, y + 21, Z1], [-X, y + 21, Z1], shade("#d9b48c", 0.8));
  // il tempio rettangolare sul podio, con le colonne e il timpano verso l'acqua
  const [w, z0, z1] = [13, 88, 120], base = y + 9, eave = y + 34;
  box(p, [-w - 1.5, w + 1.5], [y, base], [z0 - 1.5, z1 + 1.5], STONE, { low: "#b9ad95" });
  if (fine) for (let k = 0; k < 4; k++) box(p, [-8, 8], [y, base * (1 - k / 4) + y * k / 4], [z0 - 4 - k * 2.4, z0 - 1.5 - k * 2.4], shade(STONE, 0.97));
  box(p, [-w + 1, w - 1], [base, eave - 3], [z0 + 9, z1 - 1], "#e4d3b0", { low: "#a8977a" });
  if (fine) columns(p, line([w - 1.6, z0 + 1.6], [1.6 - w, z0 + 1.6]), { n: 3, last: true, y0: base, y1: eave - 3, r: 1.6, sides: 6, color: "#fbf4e4", low: "#d3c6ac" });
  if (fine) pane(p, line([w, z0 + 9], [-w, z0 + 9]), w, 3.4, base, base + 15, WINDOW, 0.2);
  box(p, [-w, w], [eave - 3, eave], [z0, z1], STONE);
  roof(p, [-w - 1, w + 1], [z0 - 1, z1 + 1], [eave, eave + 8], { axis: "z", color: "#c07a5e", wall: STONE });
  // la statua colossale sul piedistallo
  if (!fine) return;
  box(p, [-4.5, 4.5], [y, y + 8], [15.5, 24.5], STONE, { low: "#b9ad95" });
  drum(p, { x: 0, z: 20, n: 6, r0: 3.4, r1: 2.6, y0: y + 8, y1: y + 21, color: "#fffaf0", low: "#cfc3aa" });
  ball(p, [0, y + 23, 20], 2.3, "#fffaf0", 5);
}


// Porto di Traiano: il bacino a esagono regolare chiuso fra le banchine e i magazzini, aperto da un canale verso il porto di Claudio; a
// sud la Fossa Traiana. Le altezze sono circa tre volte il vero rispetto alla pianta.
export default work("porto-di-traiano", {
  lati: 6, lato_m: 357.77, diametro_m: 715.54, palazzi: 1, templi: 1,
}, (p, fine, m) => {
  const C = m.lato_m, SEA = 3, QUAY = 12, RX = 516, RZ = 492, PALE = "#e6d8b4", apothem = C * Math.sqrt(3) / 2;
  const corner = a => [C * Math.sin(a * TAU / 360), C * Math.cos(a * TAU / 360)], WEST = corner(270), SOUTH = corner(330);
  const along = t => [lerp(WEST[0], SOUTH[0], t), lerp(WEST[1], SOUTH[1], t)], [A, B] = [along(0.07), along(0.45)], rad = v => v * TAU / 360;
  sea(p, RX * 0.985, RZ * 0.985, SEA, fine);
  const outer = coast(p, { rx: RX, rz: RZ, k: 0.94, a0: rad(-62), a1: rad(280), n: fine ? 48 : 15, y: QUAY, color: (x, y, z) => meadow(x / 5, y, z / 5) });
  prism(p, [B, ...[330, 30, 90, 150, 210, 270].map(corner), A, ...[...outer].reverse()], 0, QUAY, { color: "#d9c79d", low: "#8f8062", top: "#a9b070" });
  // la banchina lastricata e gli edifici: due magazzini per lato; a nord-est il recinto del tempio in mezzo, a nord-ovest il palazzo e i navalia
  for (let k = 0; k < 5; k++) {
    const f = line(corner(k * 60 + 30), corner(k * 60 - 30)), off = 58;                 // da est a ovest, guardato dall'acqua
    p.quad(f(0, QUAY + 0.6, 0), f(C, QUAY + 0.6, 0), f(C + off, QUAY + 0.6, -off * 1.732), f(-off, QUAY + 0.6, -off * 1.732), PALE);
    const gap = k === 2 ? 38 : 9;
    if (k < 4) for (const [u0, u1] of [[8, C / 2 - gap], [C / 2 + gap, C - 8]]) horreum(p, f, { u0, u1, w: -34, deep: 54, tall: 27, y: QUAY, n: k === 2 ? 7 : 9, fine });
    // assi del lato: x lungo la banchina, z dall'acqua verso terra
    if (k === 2) p.within(([x, y, z]) => f(C / 2 + x, y, -z), () => shrine(p, QUAY, fine));
    if (k === 4) p.within(([x, y, z]) => f(x, y, -34 - z), () => { palace(p, [8, 138], [0, 92], QUAY, fine); navalia(p, [152, C - 8], [0, 62], QUAY, fine); });
    if (fine) for (let j = 0; j < 12; j++) { const [x, , z] = f(C * (j + 0.5) / 12, 0, -5); drum(p, { x, z, n: 5, r0: 2.6, r1: 2, y0: QUAY, y1: QUAY + 7, color: "#f3e6c4" }); }
  }
  // il quinto lato, oltre il canale
  const g = line(SOUTH, B);
  p.quad(g(0, QUAY + 0.6, 0), g(g.span, QUAY + 0.6, 0), g(g.span, QUAY + 0.6, -84), g(0, QUAY + 0.6, -84), PALE);
  horreum(p, g, { u0: 10, u1: g.span - 14, w: -34, deep: 44, tall: 27, y: QUAY, n: 8, fine });
  // la Fossa Traiana
  const n = fine ? 22 : 6, bed = x => 440 - (x / 90) ** 2 * 1.6;
  for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map(v => lerp(-262, 262, v / n)), strip = (d0, d1, y, c) => p.quad([a, y, bed(a) + d0], [b, y, bed(b) + d0], [b, y, bed(b) + d1], [a, y, bed(a) + d1], c);
    strip(-20, 16, QUAY + 0.4, PALE); strip(-14, 11, QUAY + 0.8, WATER);
  }
  for (const [x, z, a, L] of fine ? [[40, 60, 0.5, 84], [-120, -60, 2.5, 78], [130, -130, -0.3, 70], [-30, -205, 0.1, 72], [200, 90, 1.1, 66],
    [-70, 215, 3.0, 70], [-385, 120, 2.65, 74], [95, 262, 0, 56], [-150, 120, 0.9, 62], [255, -60, 1.5, 58]]
    : [[40, 60, 0.5, 84], [-120, -60, 2.5, 78], [130, -130, -0.3, 70], [-385, 120, 2.65, 74]]) ship(p, [x, SEA, z], L, a, fine, 1.15);
  for (let j = 0; j < (fine ? 90 : 0); j++) {
    const a = rad(lerp(-50, 268, jitter(j * 3 + 7))), r = 0.93 - jitter(j * 5 + 7) * 0.05, [x, z] = [RX * r * Math.sin(a), RZ * r * Math.cos(a)];
    if (z > 385 && Math.abs(x) < 290 || Math.max(...[0, 60, 120, 180, 240, 300].map(d => x * Math.sin(rad(d)) + z * Math.cos(rad(d)))) < apothem + 98 || Math.abs(x + z) < 62 && x > 0) continue;
    if (j % 3) broadleaf(p, [x, QUAY - 1, z], 8 + jitter(j) * 4, j); else pine(p, [x, QUAY, z], 34 + jitter(j) * 8, 14, true);
  }
});
