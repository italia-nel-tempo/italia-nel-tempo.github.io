// lazzaretto-di-ancona: la Mole Vanvitelliana, un grande pentagono di mattoni sull'acqua, col muro a scarpa, i tetti di
// coppi attorno al cortile e il tempietto di San Rocco al centro.
import { box, drum, line, pane, plate, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const WALL = "#cbb086", BASTION = "#ab9a80", TILE = "#b4774f", RED = "#a34a3c", DARK = "#4a3a2c", WHITE = "#e9e5da", WATER = "#3d6f86", COURT = "#bfae92";

export default work("lazzaretto-di-ancona", {
  larghezza_m: 139.8, profondita_m: 132.3, altezza_m: 20, lati: 5, tempietti: 1,
}, (p, fine, m) => {
  // [est, nord] dai contorni sulla mappa → modello: girato di 131° perché il fronte della porta guardi +z, e centrato
  const c = Math.cos(131.3 * Math.PI / 180), s = Math.sin(131.3 * Math.PI / 180);
  const P = ([e, n]) => [e * c + n * s - 0.9, e * s - n * c + 8.05];
  const outer = [[11.3, 67.7], [62, 10], [25, -63], [-50.5, -47.6], [-61.1, 33.7]].map(P);
  const court = [[5, 35], [32, 4], [12, -32], [-27, -24], [-32, 17]].map(P);
  const mid = q => [0, 1].map(i => q.reduce((d, v) => d + v[i], 0) / q.length), centre = mid(outer);
  const grow = (q, k, o = mid(q)) => q.map(v => v.map((w, i) => o[i] + (w - o[i]) * k));
  const skin = (q0, y0, q1, y1, color, low = color) => q0.forEach((a, k) => {
    const j = (k + 1) % 5;
    p.quad([a[0], y0, a[1]], [q0[j][0], y0, q0[j][1]], [q1[j][0], y1, q1[j][1]], [q1[k][0], y1, q1[k][1]], [low, low, color, color]);
  });

  // il canale attorno all'isola, quanto basta
  p.land(() => {
    // la scala 1,08 attorno al centro del rettangolo d'ingombro, che sta in x = z = 0
    const edge = outer.map(([x, z]) => [x * 1.08, z * 1.08]);
    plate(p, edge, 0, WATER);
    skin(edge, 0, grow(outer, 1.03), 0.2, WATER);
  });
  // il muro a scarpa col suo parapetto e il camminamento
  const top = grow(outer, 0.97), walk = grow(outer, 0.93);
  skin(outer, 0, top, 7, BASTION, shade(BASTION, 0.7));
  skin(top, 7, top, 8.4, shade(BASTION, 1.1));
  skin(top, 8.4, walk, 7.4, shade(BASTION, 1.15));

  // l'edificio ad anello: fuori due piani di finestre, il tetto a due falde, dentro le arcate sul cortile
  const house = grow(outer, 0.87), ridge = house.map((v, k) => v.map((w, i) => (w + court[k][i]) / 2));
  skin(house, 6, house, 15.5, WALL, shade(WALL, 0.75));
  skin(house, 15.5, ridge, m.altezza_m, TILE, shade(TILE, 0.84));
  skin(court, 15.5, ridge, m.altezza_m, shade(TILE, 0.92), shade(TILE, 0.76));
  skin(court, 3, court, 15.5, shade(WALL, 1.06), shade(WALL, 0.72));
  // la falda rossa del fronte
  {
    const up = y => v => [v[0], y + 0.06, v[1]];
    p.quad(up(15.5)(house[0]), up(15.5)(house[1]), up(m.altezza_m)(ridge[1]), up(m.altezza_m)(ridge[0]), RED);
  }
  // le falde viste dai lati: il contorno va in senso orario o antiorario, i fronti delle finestre guardano fuori
  const fronts = (q, outward) => {
    const turn = q.reduce((n, a, k) => n + a[0] * q[(k + 1) % 5][1] - q[(k + 1) % 5][0] * a[1], 0);
    return q.map((a, k) => ((turn < 0) === outward ? line(a, q[(k + 1) % 5]) : line(q[(k + 1) % 5], a)));
  };
  for (const f of fronts(house, true)) {
    const n = Math.round(f.span / (fine ? 5 : 20));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * f.span / n;
      if (!fine) { pane(p, f, u, 2.4, 11.5, 13.5, DARK, 0.1); continue; }
      pane(p, f, u, 0.75, 12.2, 14, DARK, 0.1);
      arched(p, f, u, 1, 8, 9.6, { seg: 3, color: DARK, w: 0.1 });
    }
  }
  plate(p, court, 3, COURT);
  if (fine) for (const f of fronts(court, false)) {
    const n = Math.round(f.span / 5);
    for (let i = 0; i < n; i++) {
      arched(p, f, (i + 0.5) * f.span / n, 1.6, 3, 7, { seg: 4, color: DARK, w: 0.12 });
      pane(p, f, (i + 0.5) * f.span / n, 0.8, 11, 13, DARK, 0.12);
    }
  }
  // la porta di pietra bianca sul fronte
  const gate = fronts(outer, true)[0], u = gate.span / 2, [gx, , gz] = gate(u, 0);
  box(p, [gx - 6, gx + 6], [0, 11.5], [gz - 3.2, gz + 1.2], WHITE, { low: shade(WHITE, 0.72) });
  const face = line([gx - 6, gz + 1.2], [gx + 6, gz + 1.2]);
  arched(p, face, 6, 2.4, 1, 6, { seg: fine ? 8 : 2, color: DARK, w: 0.1 });
  p.tri(face(3, 11.5), face(9, 11.5), face(6, 14), WHITE);

  // il tempietto di San Rocco, a cinque lati, al centro del cortile
  const [tx, tz] = P([0, 0]), n = fine ? 10 : 5;
  drum(p, { x: tx, z: tz, n: 5, r0: 5.4, y0: 3, y1: 4, color: shade(WHITE, 0.86), top: WHITE });
  drum(p, { x: tx, z: tz, n: 5, r0: 3.4, y0: 4, y1: 9, color: shade(WHITE, 0.74), top: null });
  if (fine) for (let k = 0; k < 10; k++) {
    const a = (k + 0.5) * Math.PI / 5;
    drum(p, { x: tx + 3.9 * Math.sin(a), z: tz + 3.9 * Math.cos(a), n: 6, r0: 0.4, y0: 4, y1: 9, color: WHITE, top: null });
  }
  drum(p, { x: tx, z: tz, n, r0: 4.6, y0: 9, y1: 10.2, color: WHITE, top: WHITE });
  drum(p, { x: tx, z: tz, n, r0: 3.4, r1: 2.6, y0: 10.2, y1: 11.8, color: WHITE, top: null });
  drum(p, { x: tx, z: tz, n, r0: 2.6, r1: 0.5, y0: 11.8, y1: 13, color: "#cfd0cc", top: "#cfd0cc" });
  drum(p, { x: tx, z: tz, n: 5, r0: 0.5, y0: 13, y1: 14, color: WHITE });
}, { turned: true });
