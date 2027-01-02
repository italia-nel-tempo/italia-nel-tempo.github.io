// viadotto-italia: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  WATER, along, beam, box, jitter, lerp, moved, oval, relief, shade, smooth, strut, tree, woodland, work,
} from "../parts.js";


// Viadotto Italia: la trave a cassone d'acciaio, più alta sulle due pile centrali, sopra la forra del Lao; le pile di cemento sono lame
// dritte che si assottigliano salendo.
export default work("viadotto-italia", {
  altezza_m: 260, luce_centrale_m: 175, luci_laterali_m: 125, altezza_pila_maggiore_m: 155.3, larghezza_m: 21.6, larghezza_cassone_m: 12, altezza_cassone_m: 8.5,
  pile_disegnate: 4,
}, (p, fine, m) => {
  const CONCRETE = "#d9d4c6", DIM = "#8f8a7c", STEEL = "#b5654c", H = m.altezza_m, A = m.luce_centrale_m / 2, B = A + m.luci_laterali_m, END = 278, OUT = 236;
  const ground = [[-END, 0], [-262, 70], [-244, 126], [-B, 154], [-150, 146], [-A, 136], [-58, 128], [-40, 118], [-27, 70], [-14, 12], [-8, 0], [10, 0],
    [17, 14], [30, 62], [46, 90], [A, H - m.altezza_cassone_m - m.altezza_pila_maggiore_m + 4],
    [140, 128], [B, 158], [240, 134], [262, 72], [END, 0]];
  const deep = oval(END, 150, 0.45), GREY = "#b3aa97", xs = ground.map(q => q[0]), many = xs.flatMap((x, k) => (k + 1 < xs.length && xs[k + 1] - x > 26 && fine ? [x, (x + xs[k + 1]) / 2] : [x]));
  const few = [-END, -250, -B, -A, -40, -14, -8, 10, 17, 46, A, B, 250, END];
  const swing = (x, v) => (Math.abs(x) < 47 ? 9 * Math.sin(v * 3.2) * (1 - Math.abs(x) / 47) : 0);             // la forra serpeggia
  p.within(moved(0, 0, 0, -0.16), () => {
    relief(p, { xs: fine ? many : few, nz: fine ? 22 : 10, deep, fall: 0.62,
      y: (x, v) => along(ground, x) * (1 + (Math.abs(x) > 50 && Math.abs(x) < 260 ? 0.05 * Math.sin(x / 17 + v * 5) * Math.abs(v) : 0)),
      color: (x, y, z) => {
        const steep = Math.abs(along(ground, x + 5) - along(ground, x - 5)) / 10;
        if (y < 1.5 && Math.abs(x) < 12) return WATER;
        return steep > 1.2 && Math.abs(x) < 50 ? shade(GREY, (0.6 + 0.42 * Math.min(1, y / 110)) * (0.82 + 0.3 * (0.5 + 0.5 * Math.sin(y / 5 + z / 19 + Math.sin(z / 9))))) : woodland(x, y, z);
      } });
    p.quad([-8, 1, deep(0)], [10, 1, deep(0)], [10, 1, -deep(0)], [-8, 1, -deep(0)], WATER);
    if (fine) for (let k = 0; k < 90; k++) {
      const x = (jitter(k * 3 + 1) - 0.5) * 2 * 238, v = (jitter(k * 7 + 2) - 0.5) * 1.5, z = v * deep(x), y = along(ground, x) * smooth((1 - Math.abs(v)) / 0.62);
      if (Math.abs(x) < 52 || Math.abs(z) < 24 || y < 12) continue;
      tree(p, [x, y - 3, z], 13 + 7 * jitter(k), 5.5, shade("#557347", 0.85 + jitter(k * 11) * 0.35));
    }
    // la trave: cassone alto 8,5 m sulle pile centrali, che cala verso le altre, e la soletta larga
    const box0 = x => { const u = Math.abs(x); return H - 1.2 - (u < A ? along([[0, 5], [A, m.altezza_cassone_m - 1.2]], u) : along([[A, m.altezza_cassone_m - 1.2], [B, 4], [OUT, 3]], u)); };
    const W = m.larghezza_m / 2, C = m.larghezza_cassone_m / 2;
    const cuts = [-OUT, -B, -A, 0, A, B, OUT];
    for (let k = 0; k + 1 < cuts.length; k++) beam(p,
      { from: cuts[k], to: cuts[k + 1], n: fine ? 3 : 1, z: [-C, C], y0: box0, y1: H - 1.2, color: STEEL, low: shade(STEEL, 0.7), top: null,
      ends: k === 0 || k === 5 });
    beam(p, { from: -OUT, to: OUT, z: [-W, W], y0: H - 1.4, y1: H, color: "#c98a70", top: "#74716c" });
    if (fine) for (let x = -OUT + 6; x < OUT; x += 12) for (const s of [-1, 1]) p.tri([x, H - 1.4, s * (W - 0.4)], [x, H - 1.4, s * C], [x, H - 5, s * C], shade(STEEL, 0.8));
    for (const s of [-1, 0, 1]) beam(p, { from: -OUT, to: OUT, z: [s * (W - 0.5) - 0.4, s * (W - 0.5) + 0.4], y0: H, y1: H + 1.4, color: "#dcd9d0", low: "#a9a69c" });
    // le pile
    for (const x of [-B, -A, A, B]) {
      const y0 = along(ground, x), y1 = box0(x) - 1.8, tall = y1 - y0, k = 1 + tall / 170;
      strut(p, [x, y0 - 4, 0, 3.1 * k, 7.5 * k], [x, y1, 0, 3.1, 7.5], CONCRETE, { low: DIM });
      box(p, [x - 3.6, x + 3.6], [y1, y1 + 1.8], [-8, 8], "#e6e2d6");
      if (fine) for (const s of [-1, 1]) for (const f of [0.25, 0.5, 0.75]) {
        const w = lerp(3.1 * k, 3.1, f), d = lerp(7.5 * k, 7.5, f) + 0.15;
        p.quad([x - w, lerp(y0, y1, f), s * d], [x + w, lerp(y0, y1, f), s * d], [x + w, lerp(y0, y1, f) + 1.2, s * d], [x - w, lerp(y0, y1, f) + 1.2, s * d], "#b5b0a2"); }
    }
  });
}, { turned: true });
