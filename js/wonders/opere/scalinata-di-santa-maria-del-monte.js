// scalinata-di-santa-maria-del-monte: la lunga scala diritta con le alzate di maiolica colorata, stretta fra le case di pietra, e la chiesa in cima. La scala sale verso −z.
import { box, dome, jitter, line, pointed, roof, shade, work } from "../parts.js";
import { arched, casement } from "../parts-chiese.js";

const TREAD = "#6f6962", STONE = "#d6b983", LIGHT = "#e8d3a6", DARK = "#4a382a", ROOF = "#b26f50", LEAD = "#a9a59a";
const TILES = ["#2f6fb0", "#e7b52f", "#f0e8d2", "#3e8f5a", "#c4552f"];
const HOUSES = ["#cfae79", "#e0c79a", "#bd9a6c", "#d9b58a", "#c9a36f"];

export default work("scalinata-di-santa-maria-del-monte", { larghezza_m: 24, profondita_m: 100, altezza_m: 44, scala_larga_m: 10, scala_lunga_m: 80, dislivello_m: 22, gradini: 36, gradini_veri: 142 }, (p, fine, m) => {
  const Z = m.profondita_m / 2, W = m.larghezza_m / 2, half = m.scala_larga_m / 2, H = m.dislivello_m;
  const foot = Z - 3, head = foot - m.scala_lunga_m;
  // la piazzetta ai piedi e il ripiano in cima
  box(p, [-half, half], [0, 0.3], [foot, Z], "#a79d8c");
  // i gradini: pedata di pietra scura e alzata a piastrelle
  const n = fine ? m.gradini : 12, tread = m.scala_lunga_m / n, rise = H / n, tiles = fine ? 5 : 2;
  for (let k = 0; k < n; k++) {
    const z = foot - k * tread, y0 = k * rise, y1 = y0 + rise;
    for (let i = 0; i < tiles; i++) {
      const a = -half + i * m.scala_larga_m / tiles, b = a + m.scala_larga_m / tiles;
      const hue = TILES[(k + (fine ? i : i * 2)) % TILES.length];
      p.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], hue);
      // il colore rigira sull'orlo della pedata, per vederlo anche di sbieco
      p.quad([a, y1 + 0.02, z], [b, y1 + 0.02, z], [b, y1 + 0.02, z - tread * 0.4], [a, y1 + 0.02, z - tread * 0.4], hue);
    }
    p.quad([-half, y1, z], [half, y1, z], [half, y1, z - tread], [-half, y1, z - tread], TREAD);
  }
  box(p, [-W + 1, W - 1], [0, H], [head - 3, head], STONE, { low: shade(STONE, 0.7), top: "#9c9281" });
  // le case ai due lati, ognuna un poco più alta di quella sotto
  p.land(() => {
    const many = 5, long = m.scala_lunga_m / many;
    for (const s of [-1, 1]) for (let k = 0; k < many; k++) {
      const z1 = foot - k * long, z0 = z1 - long, xs = s < 0 ? [-W, -half] : [half, W], seed = k * 7 + s;
      const y = (k + 0.5) * long * H / m.scala_lunga_m, h = y + 4.8 + jitter(seed) * 2.2, hue = HOUSES[(k * 2 + (s + 1)) % HOUSES.length];
      box(p, xs, [0, h], [z0, z1], hue, { low: shade(hue, 0.66), top: ROOF });
      if (!fine) continue;
      // balconi sul fronte che guarda la scala e finestre sulla testata
      const x = s * half, f = s < 0 ? line([x, z1], [x, z0]) : line([x, z0], [x, z1]);
      for (const u of [long * 0.25, long * 0.72]) for (const dy of [0.8, 2.9]) {
        casement(p, f, u, 0.7, y + dy, y + dy + 1.4);
        box(p, s < 0 ? [x, x + 0.6] : [x - 0.6, x], [y + dy - 0.4, y + dy - 0.1], [z1 - u - 1.4, z1 - u + 1.4], DARK);
      }
      const end = line([xs[0], z1], [xs[1], z1]);
      for (const u of [1.8, 5.2]) casement(p, end, u, 0.6, h - 2.6, h - 1.2);
    }
  });
  // la chiesa in cima: facciata col frontone curvo, navata, campanile e cupoletta
  const z = head - 3, back = -Z;
  box(p, [-9, 9], [0, H + 13], [back, z], STONE, { low: shade(STONE, 0.75), top: null });
  roof(p, [-9, 9], [back, z - 0.6], [H + 13, H + 16], { axis: "z", color: ROOF, wall: STONE });
  box(p, [-9.6, 9.6], [H + 13, H + 14], [z - 0.8, z + 0.6], LIGHT);
  const crown = [[-6, 14], [-4.4, 16.4], [-2.2, 17.6], [0, 18], [2.2, 17.6], [4.4, 16.4], [6, 14]];
  for (let i = 0; i + 1 < crown.length; i++) p.quad([crown[i][0], H + 14, z], [crown[i + 1][0], H + 14, z], [crown[i + 1][0], H + crown[i + 1][1], z], [crown[i][0], H + crown[i][1], z], LIGHT);
  const front = line([-9, z], [9, z]);
  arched(p, front, 9, 1.5, H, H + 4.4, { rise: 0.1, seg: 1, color: DARK });
  for (const u of [3.6, 14.4]) arched(p, front, u, 1, H, H + 3, { rise: 0.1, seg: 1, color: DARK });
  arched(p, front, 9, 1.3, H + 8, H + 11, { color: "#556275" });
  if (fine) for (const u of [1, 6.4, 11.6, 17]) box(p, [-9 + u - 0.4, -9 + u + 0.4], [H, H + 13], [z, z + 0.5], LIGHT);
  const bx = 8, bz = back + 3.6;
  box(p, [bx - 2.6, bx + 2.6], [0, H + 19], [bz - 2.6, bz + 2.6], STONE, { top: LIGHT });
  arched(p, line([bx - 2.6, bz + 2.6], [bx + 2.6, bz + 2.6]), 2.6, 1.1, H + 14.4, H + 17, { color: DARK });
  dome(p, { x: bx, z: bz, y: H + 19, n: fine ? 8 : 4, profile: pointed(2.8, 0.2, m.altezza_m - H - 19, 0.1, fine ? 4 : 2), panel: LEAD });
  dome(p, { x: -1, z: back + 6, y: H + 14, n: fine ? 10 : 6, profile: pointed(4, 0.5, 6, 0.1, fine ? 4 : 2), panel: LEAD });
}, { turned: true });
