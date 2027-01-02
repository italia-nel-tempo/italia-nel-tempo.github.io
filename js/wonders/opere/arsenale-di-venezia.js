// arsenale-di-venezia: le due torri di mattoni con merli e orologio ai lati del canale, la porta di pietra bianca coi leoni, il
// ponte di legno e, dietro, la darsena chiusa dai capannoni a timpano. Fronte a sud. I pezzi comuni sono in parts.js.
import { bow, box, columns, disc, drum, light, line, pane, plate, roof, shade, wall, WATER, work } from "../parts.js";

export default work("arsenale-di-venezia", {
  larghezza_m: 72, profondita_m: 78, altezza_m: 20, torri: 2, distanza_torri_m: 20, capannoni: 4,
}, (p, fine, m) => {
  const BRICK = "#bd7050", DEEP = "#9a5a42", WHITE = "#f1ece0", DARK = "#46362b", TILE = "#a9614a", WOOD = "#5a4130", PAVE = "#c4b8a4",
    STONE = "#ddd5c4", BRONZE = "#4f5a4c";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, zw = 10;   // zw = filo del muro con le torri

  // merli a coda tondeggiante lungo un fronte
  const merli = (f, y, h, step, color = BRICK) => {
    const n = Math.max(2, Math.round(f.span / step)), d = f.span / n;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * d;
      pane(p, f, u, d * 0.3, y, y + h, color, 0);
      if (fine) pane(p, f, u, d * 0.36, y + h * 0.75, y + h, shade(WHITE, 0.9), 0.06);
    }
  };

  // le due torri: fusto di mattoni coi cantoni bianchi, ballatoio merlato, cella forata e seconda merlatura
  for (const s of [-1, 1]) {
    const cx = s * m.distanza_torri_m / 2, cz = zw;
    const ring = (half, y0, y1, color, low) => box(p, [cx - half, cx + half], [y0, y1], [cz - half, cz + half], color, { low });
    const fronts = h => [line([cx - h, cz + h], [cx + h, cz + h]), line([cx + h, cz + h], [cx + h, cz - h]),
      line([cx + h, cz - h], [cx - h, cz - h]), line([cx - h, cz - h], [cx - h, cz + h])];
    ring(2.75, 0, 12, BRICK, DEEP);
    ring(3.05, 0, 1.6, WHITE, shade(WHITE, 0.7));
    ring(3.4, 11.6, 12.7, WHITE, shade(WHITE, 0.75));
    for (const f of fronts(3.4)) merli(f, 12.7, 1.5, 1.7);
    ring(2.1, 12.7, 17.6, BRICK, BRICK);
    ring(2.55, 17, 18.2, WHITE, shade(WHITE, 0.75));
    for (const f of fronts(2.55)) merli(f, 18.2, m.altezza_m - 18.2, 1.7);
    for (const [i, f] of fronts(2.75).entries()) {
      if (fine) for (let y = 1.8, k = 0; y < 11; y += 1.1, k++) for (const u of [0.45 + (k % 2) * 0.15, f.span - 0.45 - (k % 2) * 0.15]) pane(p, f, u, 0.35 + (k % 2) * 0.15, y, y + 0.8, WHITE, 0.07);
      if (i === 0) {
        disc(p, f, f.span / 2, 9.2, 1.6, WHITE, 0.12, fine ? 10 : 6);
        disc(p, f, f.span / 2, 9.2, 1.05, s < 0 ? "#33486b" : STONE, 0.2, fine ? 10 : 6);
        pane(p, f, f.span / 2, 1.2, 4.6, 6.8, WHITE, 0.1);
      }
    }
    for (const f of fronts(2.1)) light(p, f, f.span / 2, 1, 13.9, 15.6, { color: DARK, seg: fine ? 4 : 2 });
  }

  // il muro merlato ai lati delle torri
  for (const [a, b] of [[-X, -m.distanza_torri_m / 2 - 2.7], [m.distanza_torri_m / 2 + 2.7, X]]) {
    box(p, [a, b], [0, 7.4], [zw - 1, zw + 0.4], BRICK, { low: DEEP });
    merli(line([a, zw + 0.4], [b, zw + 0.4]), 7.4, 1.5, fine ? 2 : 7);
    const f = line([a, zw + 0.4], [b, zw + 0.4]);
    if (fine && a > 0) for (let u = 3; u < f.span - 1; u += 4.5) light(p, f, u, 0.6, 2.2, 4.2, { color: DARK, frame: STONE, edge: 0.3, seg: 3 });
  }

  // la Porta Magna: arco di pietra bianca fra colonne, attico, timpano e statua; davanti i due leoni
  const door = -23, dz = zw + 1.4, grow = ([x, y, z]) => [door + (x - door) * 1.2, y * 1.15, zw + (z - zw) * 1.2];
  p.within(grow, () => {
  box(p, [door - 5, door + 5], [0, 10.4], [zw - 0.5, dz], WHITE, { low: STONE });
  box(p, [door - 5.5, door + 5.5], [8.2, 9], [zw, dz + 0.4], WHITE, { low: STONE });
  box(p, [door - 3, door + 3], [10.4, 12.8], [zw - 0.2, dz - 0.4], WHITE, { low: STONE });
  const porch = line([door - 5, dz], [door + 5, dz]);
  light(p, porch, 5, 2.2, 0, 5, { color: BRONZE, frame: STONE, edge: 0.7, seg: fine ? 6 : 3 });
  for (const u of [0.8, 2, 8, 9.2]) columns(p, porch, { u0: u, u1: u + 1, n: 1, y0: 0.8, y1: 8.2, r: 0.42, w: 0.35, sides: fine ? 6 : 3, color: WHITE });
  p.tri([door - 3.4, 12.8, dz - 0.4], [door + 3.4, 12.8, dz - 0.4], [door, 15, dz - 0.4], WHITE);
  disc(p, line([door - 3, dz - 0.4], [door + 3, dz - 0.4]), 3, 11.5, 0.9, shade(STONE, 0.75), 0.1, 6, 0.8);
  drum(p, { x: door, z: dz - 0.8, n: 4, r0: 0.7, r1: 0.2, y0: 14.6, y1: 17, color: WHITE });
  for (const s of [-1, 1]) {
    const lx = door + s * 6.4, lz = zw + 3;
    box(p, [lx - 1, lx + 1], [0, 1.8], [lz - 1.2, lz + 1.2], WHITE, { low: STONE });
    box(p, [lx - 0.65, lx + 0.65], [1.8, 2.8], [lz - 1.2, lz + 0.6], STONE);
    box(p, [lx - 0.7, lx + 0.7], [2.8, 4.1], [lz - 0.1, lz + 1.1], STONE);
  }

  });

  // il ponte di legno sul canale
  const deck = x => 1 + 3.2 * (1 - (x / 9) ** 2), n = fine ? 10 : 4;
  for (let k = 0; k < n; k++) {
    const a = -9 + k * 18 / n, b = a + 18 / n, ya = deck(a), yb = deck(b), z0 = 17, z1 = 20.5;
    p.quad([a, ya, z0], [b, yb, z0], [b, yb, z1], [a, ya, z1], shade(WOOD, 1.25));
    for (const z of [z0, z1]) p.quad([a, ya - 0.6, z], [b, yb - 0.6, z], [b, yb, z], [a, ya, z], WOOD);
    p.quad([a, ya + 0.9, z1], [b, yb + 0.9, z1], [b, yb + 1.25, z1], [a, ya + 1.25, z1], WOOD);
    if (fine) for (const x of [a, a + 9 / n]) box(p, [x, x + 0.2], [deck(x), deck(x) + 1], [z1 - 0.15, z1], WOOD);
  }
  for (const x of [-4, 4]) box(p, [x - 0.3, x + 0.3], [0, deck(x) - 0.5], [18, 19.5], shade(WOOD, 0.8));

  // i capannoni di mattoni: timpani in fondo alla darsena e due tettoie lunghe sui lati
  const shedW = m.larghezza_m / m.capannoni, front = -21, eave = 8, ridge = 12.4;
  for (let k = 0; k < m.capannoni; k++) {
    const a = -X + k * shedW, b = a + shedW, c = (a + b) / 2, f = line([a, front], [b, front]);
    wall(p, f, { y0: 0, y1: eave, color: BRICK, low: DEEP });
    p.tri([a, eave, front], [b, eave, front], [c, ridge, front], BRICK);
    wall(p, line([b, -Z], [a, -Z]), { y0: 0, y1: eave, color: DEEP });
    p.tri([a, eave, -Z], [b, eave, -Z], [c, ridge, -Z], DEEP);
    if (k === 0) wall(p, line([a, -Z], [a, front]), { y0: 0, y1: eave, color: DEEP });
    if (k === m.capannoni - 1) wall(p, line([b, front], [b, -Z]), { y0: 0, y1: eave, color: DEEP });
    for (const x of [a, b]) p.quad([x, eave, -Z], [x, eave, front], [c, ridge, front], [c, ridge, -Z], x === a ? TILE : shade(TILE, 0.85));
    light(p, f, shedW / 2, 5, 0, 4.6, { rise: 3.6, color: DARK, frame: WHITE, edge: 0.7, seg: fine ? 6 : 3 });
    disc(p, f, shedW / 2, 10, 0.9, DARK, 0.15, fine ? 8 : 4);
    if (fine) for (const u of [1, shedW - 1]) pane(p, f, u, 0.45, 0, eave, STONE, 0.15);
  }
  for (const s of [-1, 1]) {
    const [x0, x1] = s < 0 ? [-X, -27] : [27, X];
    const inner = s < 0 ? line([x1, 6], [x1, front]) : line([x0, front], [x0, 6]);
    box(p, [x0, x1], [0, 5.6], [front, 6], BRICK, { low: DEEP, top: null });
    roof(p, [x0, x1], [front, 6], [5.6, 8.6], { axis: "z", color: TILE, wall: BRICK });
    for (let u = 3; u < inner.span; u += 5.4) light(p, inner, u, 1.9, 0, 2.8, { color: DARK, frame: fine ? STONE : null, edge: 0.4, seg: fine ? 4 : 2 });
  }

  // l'acqua del canale e della darsena, le banchine e il campo davanti alla porta
  p.land(() => {
    plate(p, [[-8, Z], [8, Z], [8, zw], [-8, zw]], 0.25, WATER);
    plate(p, [[-27, zw], [27, zw], [27, front], [-27, front]], 0.25, WATER);
    for (const [a, b] of [[-X, -8], [8, X]]) plate(p, [[a, Z], [b, Z], [b, zw], [a, zw]], 0.35, PAVE);
  });
}, { turned: true });
