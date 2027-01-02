// strada: il modello condiviso del tipo, le regole di TIPI (tipi.js). I pezzi comuni sono in parts.js.
import {
  STONE, almond, arches, box, brook, country, drum, jitter, model, pine, prism, ribbon, ring, shade, smooth, tree,
  winding,
} from "../parts.js";


// strada: un piano grigio e liscio fra due cordoli chiari, che attraversa la campagna e passa un ruscello su un ponte di
// pietra a tre arcate; pini a ombrello sul lato a monte, cippi delle miglia su quello a valle
export default model((p, fine) => {
  const RX = 76, ROAD = 8, TOP = 15, HALF = 24;                       // HALF = mezza luce del ponte
  const bend = x => Math.sign(x) * (Math.max(0, Math.abs(x) - HALF - 4) / (RX - HALF)) ** 2;
  const axis = x => -17 * bend(x), run = x => TOP * (1 - smooth((Math.abs(x) - 38) / 38));
  const ground = x => run(x) * smooth((Math.abs(x) - 7) / 19);
  p.land(() => p.within(winding(RX, 6), () => {
    country(p, { rx: RX, axis, level: ground, half: ROAD + 3, wide: almond(RX, 47, ROAD + 5), nx: fine ? 40 : 14, nz: fine ? 9 : 3 });
    brook(p, { half: 5, rz: 46, y: 0.7, n: fine ? 24 : 7 });
  }));
  arches(p, { from: -HALF - 4, to: HALF + 4, z: [-ROAD - 1.6, ROAD + 1.6], openings: [[-HALF + 1, -9.5], [-7, 7], [9.5, HALF - 1]], spring: 4, rise: [5.6, 7, 5.6],
    top: run(0), seg: fine ? 12 : 5, color: STONE, ring: fine ? "#efe0b8" : null, collar: 1.4 });
  if (fine) for (const s of [-1, 1]) for (const z of [-1, 1]) {
    prism(p, [[s * 7, z * (ROAD + 1.6)], [s * 8.25, z * (ROAD + 4.6)], [s * 9.5, z * (ROAD + 1.6)]], 0, 8, { color: STONE, top: "#e6d6ae" });
  }
  // il piano
  const n = fine ? 40 : 14, level = x => run(x);
  ribbon(p, { x0: -RX, x1: RX, n, axis, level, a: -ROAD, b: ROAD, up: 0.5, color: k => shade("#aca79e", fine ? 0.97 + jitter(k * 7) * 0.05 : 1) });
  for (const s of [-1, 1]) {
    ribbon(p, { x0: -RX, x1: RX, n, axis, level, a: s * ROAD, b: s * (ROAD + 1.4), up: 1.1, color: "#e8dcbd", side: fine ? 1.1 : 0 });
    box(p, [-HALF - 4, HALF + 4], [run(0), run(0) + 3.6], s > 0 ? [ROAD + 0.3, ROAD + 1.6] : [-ROAD - 1.6, -ROAD - 0.3], "#e2d2a8");
  }
  p.land(() => { for (const x of [-66, -54, -42, -31, 32, 43, 55, 67]) pine(p, [x, ground(x) * 0.9, axis(x) - ROAD - 6], 25 + jitter(x) * 5, 7.6, fine); });
  for (const x of [-46, 38]) {
    const z = axis(x) + ROAD + 4.5, y = Math.max(0, ground(x) - 0.6);
    box(p, [x - 2, x + 2], [y, y + 1.8], [z - 2, z + 2], "#cfc3a4");
    drum(p, { x, z, n: fine ? 10 : 5, r0: 1.5, r1: 1.35, y0: y + 1.8, y1: y + 10, color: "#f2ead4" });
  }
  if (fine) p.land(() => {
    for (let k = 0; k < 18; k++) {
      const s = k % 2 ? 1 : -1, x = s * (20 + jitter(k * 3) * 38), d = 20 + jitter(k * 5) * 11;
      tree(p, [x, Math.max(0, ground(x) * (1 - smooth((d - ROAD - 3) / 34)) - 0.5), axis(x) + d], 5 + jitter(k * 7) * 4, 2.6, shade("#5f8347", 0.85 + jitter(k * 11) * 0.3));
    }
  });
});
