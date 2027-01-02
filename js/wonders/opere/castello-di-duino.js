// castello-di-duino: sulla rupe chiara a picco sul mare, l'alta torre quadrata merlata, la torre piccola, le mura di pietra col
// bastione tondo e il palazzo giallo coi tetti di coppi attorno al cortile. Il fianco sul mare, a ovest, guarda +z. Rupe, mare
// e alberi sono paesaggio. I pezzi comuni sono in parts.js.
import { WATER, band, box, crag, faces, flat, jitter, line, merlons, pane, plate, prism, roof, shade, tree, wall, windows, woodland, work } from "../parts.js";

const YELLOW = "#d9b260", STONE = "#c8c1b0", PALE = "#dbd5c5", TILE = "#a9644c", DARK = "#3b3129", ROCK = "#cbc5b6", PAVE = "#b0a48c";

export default work("castello-di-duino", {
  larghezza_m: 70, profondita_m: 48, altezza_m: 24, rupe_m: 20, torri: 2,
}, (p, fine, m) => {
  const Y = m.rupe_m, W = m.larghezza_m / 2, D = m.profondita_m / 2;
  // muri di pietra merlati sul rettangolo, dalla rupe fino a top (la cima dei merli)
  const keep = ([x0, x1], [z0, z1], top, color, n) => {
    box(p, [x0, x1], [Y, Y + top - 1.5], [z0, z1], color, { low: shade(color, 0.76), top: PAVE });
    for (const f of faces([x0, x1], [z0, z1])) merlons(p, f, { n: Math.max(2, Math.round(f.span / (fine ? n : n * 2))), y: Y + top - 1.5, h: 1.5, share: 0.6, deep: 1, color: PALE, plain: !fine });
  };
  const openings = (x, z, top) => {
    for (const f of faces(x, z)) windows(p, f, { n: fine ? Math.max(1, Math.round(f.span / 4.2)) : Math.max(1, Math.round(f.span / 11)), half: 0.6,
      rows: fine ? top : top.slice(-1), color: DARK });
  };
  // il palazzo giallo verso il mare, coi coppi
  const palace = (x, z, high, rise, axis) => {
    box(p, x, [Y, Y + high], z, YELLOW, { low: shade(YELLOW, 0.74), top: null });
    roof(p, [x[0] - 0.5, x[1] + 0.5], [z[0] - 0.5, z[1] + 0.5], [Y + high, Y + high + rise], { axis, hip: 3, color: TILE, wall: YELLOW });
    openings(x, z, [[Y + 2.5, Y + 4.5], [Y + 6.5, Y + 8.5], [Y + high - 2.6, Y + high - 1]]);
  };
  palace([-13, 23], [8, D - 1.2], 10.5, 3.5, "x");
  palace([-15, -4], [-14, 8], 9.5, 3, "z");
  // la loggia sul mare
  const sea = line([-13, D - 1.2], [23, D - 1.2]);
  band(p, sea, { y0: Y + 5.6, y1: Y + 6.1, out: 1.2, color: PALE });
  for (let k = 0; k < 6; k++) pane(p, sea, 16 + k * 2.4, 0.75, Y + 6.1, Y + 8.8, DARK, 0.25);
  // la torre alta e il mastio di pietra accanto, a nord
  keep([-27, -13], [-2, 14], 15.5, STONE, 3);
  openings([-27, -13], [-2, 14], [[Y + 7, Y + 8.8], [Y + 11, Y + 12.6]]);
  const tower = { x: [-22.5, -13.5], z: [-11, -2] };
  keep(tower.x, tower.z, m.altezza_m, shade(STONE, 1.05), 2.4);
  openings(tower.x, tower.z, [[Y + 19, Y + 20.6]]);
  // la torre piccola a sud
  keep([15, 22], [-3, 4], 18.5, STONE, 2.4);
  openings([15, 22], [-3, 4], [[Y + 13.5, Y + 15]]);
  // il bastione tondo a nord e il muro basso attorno alla terrazza di sud
  const drumPts = fine ? 10 : 6, bastion = Array.from({ length: drumPts }, (_, k) => {
    const a = k / drumPts * Math.PI * 2;
    return [-29 + 6 * Math.sin(a), -12 + 6 * Math.cos(a)];
  });
  prism(p, bastion, Y, Y + 13.5, { color: STONE, low: shade(STONE, 0.72), top: PAVE });
  bastion.forEach((a, k) => merlons(p, line(a, bastion[(k + 1) % drumPts]), { n: 1, y: Y + 13.5, h: 1.5, share: 0.6, deep: 1, color: PALE, plain: !fine }));
  keep([-W, -27], [-6, 8], 9, STONE, 3);
  keep([23, W], [-2, D - 4], 8, STONE, 3);
  // l'ala verso il paese e il cortile
  palace([-13, 15], [-D + 0.5, -14], 8.5, 3, "x");
  keep([15, 25], [-D + 3, -3], 9, STONE, 3);
  plate(p, [[-13, 8], [15, 8], [15, -14], [-13, -14]], Y + 0.15, PAVE);

  p.land(() => {
    // la rupe: pareti di roccia chiara a strati, la cima a prato, il mare ai piedi e gli alberi sui fianchi
    const n = fine ? 22 : 10, ringAt = (rx, rz) => Array.from({ length: n + 1 }, (_, k) => {
      const a = k / n * Math.PI * 2, swell = v => Math.sign(v) * Math.abs(v) ** 0.55;
      return [rx * swell(Math.sin(a)), rz * swell(Math.cos(a))];
    });
    const rows = [{ y: 0, pts: ringAt(44, 32) }, { y: Y * 0.35, pts: ringAt(41, 29) }, { y: Y * 0.72, pts: ringAt(39.5, 28) }, { y: Y, pts: ringAt(38, 27) }];
    crag(p, { rows: fine ? rows : [rows[0], rows[1], rows[3]], rough: fine ? 1.2 : 0, color: (y, k) => shade(ROCK, 0.8 + jitter(k) * 0.28) });
    plate(p, ringAt(38, 27).slice(0, n), Y, "#78935a");
    plate(p, ringAt(49, 38).slice(0, n), 0.15, WATER);
    for (let k = 0; k < (fine ? 70 : 10); k++) {
      // macchia di lecci: sui fianchi e dietro, la parete sul mare resta di roccia
      const a = jitter(k * 3 + 1) * Math.PI * 2, up = jitter(k * 5 + 2), r = 1 - up * 0.1;
      if (Math.cos(a) > 0.55 && up > 0.25) continue;
      const swell = v => Math.sign(v) * Math.abs(v) ** 0.55, x = 43 * r * swell(Math.sin(a)), z = 31 * r * swell(Math.cos(a));
      tree(p, [x, 0.3 + up * (Y - 3), z], 5.5, 3.2, woodland(x * 3, k, z), fine ? 5 : 3);
    }
  });
}, { turned: true });
