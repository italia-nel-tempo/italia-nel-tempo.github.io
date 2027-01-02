// complesso-della-santissima-trinita: la chiesa vecchia col tetto e il campanile a vela e, in fila, l'Incompiuta senza
// tetto, coi muri, le absidi tonde e gli archi rimasti in piedi contro il cielo. Le regole di WORKS (works.js). Fronte verso
// +z (il fianco lungo). I pezzi comuni sono in parts.js.
import { box, drum, jitter, line, openwork, pane, plate, roof, shade, slab, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

// contorno dell'Incompiuta sulla mappa, raddrizzato: x lungo l'asse, dall'innesto sulla chiesa vecchia alle absidi
const NEW = [[0,-11.5],[28.7,-12],[28.7,-26.1],[41.7,-26.4],[41.6,-24.5],[45,-22.5],[45.5,-20.2],[44.7,-18],[41.3,-15.6],[41.8,-11.9],[58,-11.9],[61,-9.3],[61,-7],[65.3,-3],[66.3,-0.5],[65.3,2],[61.2,7.2],[61.5,9.3],[58.1,12.6],[53.5,12],[41.5,12.1],[40.8,17.5],[44.6,19.5],[42.3,23.7],[41.2,25.9],[29.7,26.1],[29.3,12.9],[-5.2,14]];

export default work("complesso-della-santissima-trinita", {
  larghezza_m: 132.6, profondita_m: 52.5, altezza_m: 20, absidi: 5,
}, (p, fine, m) => {
  const STONE = "#b7a482", LOW = "#968264", TOP = "#d0bf9a", PALE = "#d3c5a4", DARK = "#30271e", TILE = "#a26b4e", LAWN = "#6f8844", DOOR = "#a0622f";
  const X = m.larghezza_m / 2;

  // il prato dentro e attorno alle rovine
  p.land(() => {
    plate(p, [[-X, 26.25], [X, 26.25], [X, -26.25], [-X, -26.25]], 0, LAWN);
    for (let k = 0; k < (fine ? 26 : 22); k++) {
      const x = -30 + (k * 53 % 92) + jitter(k) * 3, z = k % 2 ? -22 - jitter(k * 3) * 2 : 22 + jitter(k * 5) * 2;
      if (x > 20 && x < 55) continue;
      tree(p, [x, 0, z], 4 + jitter(k * 7) * 3, 2, "#52672f", fine ? 6 : 3);
    }
  });

  // un muro spesso dal punto a al punto b, alto high, con la cima rotta
  const ruin = (a, b, high, seed, thick = 1.6) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = fine ? Math.max(1, Math.round(d / 4)) : 1, nx = -(b[1] - a[1]) / d * thick / 2, nz = (b[0] - a[0]) / d * thick / 2;
    for (let i = 0; i < n; i++) {
      const u = i / n, v = (i + 1) / n, q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], s = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];
      const h = high - (fine ? jitter(seed + i) * 1.8 : 0.9);
      for (const k of [1, -1]) p.quad([q[0] + nx * k, 0, q[1] + nz * k], [s[0] + nx * k, 0, s[1] + nz * k], [s[0] + nx * k, h, s[1] + nz * k], [q[0] + nx * k, h, q[1] + nz * k], [LOW, LOW, STONE, STONE]);
      p.quad([q[0] + nx, h, q[1] + nz], [s[0] + nx, h, s[1] + nz], [s[0] - nx, h, s[1] - nz], [q[0] - nx, h, q[1] - nz], TOP);
    }
  };
  // i muri dell'Incompiuta, tirati dentro di mezzo spessore; dove sono tondi, le absidi
  NEW.slice(0, -1).forEach((a, k) => {
    const b = NEW[k + 1], round = Math.hypot(b[0] - a[0], b[1] - a[1]) < 6;
    const inset = ([x, z]) => [Math.min(x, 66.3 - 0.8), Math.sign(z) * Math.min(Math.abs(z), 25.4)];
    ruin(inset(a), inset(b), round ? 9 : 10, k * 11);
    if (fine && !round && Math.hypot(b[0] - a[0], b[1] - a[1]) > 9) {
      const f = line(inset(b), inset(a));
      for (let u = 4; u < f.span - 2; u += 7) for (const w of [0.85, -0.85]) arched(p, f, u, 0.45, 3.6, 5.6, { color: DARK, w, seg: 3 });
    }
  });

  // le due file di archi rimasti in piedi lungo la navata e i grandi archi all'incrocio
  for (const z of [-5.4, 5.4]) {
    openwork(p, line([3, z + 0.7], [27, z + 0.7]), { n: 3, y0: 0, y1: 10.6, open: 0.76, spring: 6.4, rise: 3.2, seg: fine ? 8 : 3, thick: 1.4, color: STONE, top: TOP });
  }
  for (const x of [30, 41]) openwork(p, line([x, 7.5], [x, -7.5]), { n: 1, y0: 0, y1: 13.2, open: 0.74, spring: 7, rise: 5.4, seg: fine ? 10 : 3, thick: 1.5, color: PALE, top: TOP });
  for (const z of [-7.5, 7.5]) openwork(p, line([30, z], [41, z]), { n: 1, y0: 0, y1: 12.4, open: 0.72, spring: 7.4, rise: 4, seg: fine ? 8 : 3, thick: 1.3, color: PALE, top: TOP });
  if (fine) for (const [x, z] of [[12, 0], [50, -5], [48, 6], [22, 9]]) drum(p, { x, z, n: 8, r0: 0.8, y0: 0, y1: 2 + jitter(x) * 3.4, color: PALE });

  // la chiesa vecchia: la navata e la foresteria col tetto di coppi, le finestre ad arco e il portone
  box(p, [-57.4, 0.6], [0, 11], [-8.9, 15.6], STONE, { low: LOW, top: null });
  roof(p, [-57.4, 0.6], [-9.4, 16.1], [10.9, 14.2], { axis: "x", color: TILE, wall: STONE });
  box(p, [-X, -48], [0, 10], [0, 26.25], PALE, { low: LOW, top: null });
  roof(p, [-X, -48], [0, 26.25], [9.9, 13], { axis: "z", hip: 3, color: TILE, wall: PALE });
  const front = line([-48, 15.6], [0.6, 15.6]), guest = line([-X, 26.25], [-48, 26.25]);
  for (let k = 0; k < (fine ? 7 : 3); k++) arched(p, front, 5 + k * (fine ? 6.5 : 18), 0.7, 5.6, 7.6, { color: DARK, w: 0.1, seg: fine ? 4 : 2 });
  for (const [u, half, top] of [[3.4, 1.6, 3], [9, 2.4, 2.4], [15, 1.2, 3.4]]) arched(p, guest, u, half, 0, top, { color: DARK, w: 0.1, seg: fine ? 5 : 2 });
  if (fine) for (const u of [5, 7, 9, 14]) arched(p, guest, u, 0.6, 5.8, 7.6, { color: DARK, w: 0.1 });
  pane(p, front, 10, 1.6, 0, 4.2, DOOR, 0.15);

  // il campanile a vela sulla facciata: il muro alto col timpano e le due luci delle campane
  const hole = z => [[z - 1.3, 14.6], [z + 1.3, 14.6], [z + 1.3, 16.6], [z + 0.7, 17.4], [z, 17.7], [z - 0.7, 17.4], [z - 1.3, 16.6]];
  p.within(([x, y, z]) => [z, y, x], () => slab(p, {
    outline: [[-2.6, 10], [9.4, 10], [9.4, 18], [3.4, 20], [-2.6, 18]], holes: [hole(0.6), hole(6.2)], z: [-57.4, -55.9], color: PALE, reveal: shade(PALE, 0.7),
  }));
}, { turned: true });
