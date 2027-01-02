// duomo-di-modena: il romanico di marmo chiaro, con la galleria di triforette che gira tutto attorno, la facciata a salienti col
// rosone e le due torrette, le tre absidi. Le regole di WORKS (works.js). Sta com'è nel mondo (+x est, +z sud): si disegna con la
// facciata verso +z e si gira di 240 gradi. I pezzi comuni sono in parts.js.
import { band, box, drum, line, moved, pane, shade, sides, wall, work } from "../parts.js";
import { arched, mass } from "../parts-chiese.js";

export default work("duomo-di-modena", {
  lunghezza_m: 65.8, larghezza_m: 27.6, altezza_m: 28.4, navata_m: 22.4, absidi: 3, torrette: 4,
}, (p, fine, m) => {
  const STONE = "#e3d5c6", PINK = "#d9b9a8", LIGHT = "#f1e9dc", IN = "#93695a", TILE = "#a8684f", DARK = "#3d2c27";
  p.within(moved(0.1, 0, 1.64, 4 * Math.PI / 3), () => {
    const Z = m.lunghezza_m / 2, c = -1.1, front = 31, back = -14.9, apses = -27.9;

    // la galleria: per campata un arco cieco con dentro tre archetti scuri sulle colonnine
    const gallery = (f, n, y0, y1) => {
      const step = f.span / n, half = step * 0.44, spring = y1 - half;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) * step;
        if (!fine) { arched(p, f, u, half * 0.85, y0, y0 + 1.6, { seg: 2, color: IN, w: 0.07 }); continue; }
        arched(p, f, u, half, y0, spring, { seg: 5, color: LIGHT, w: 0.05 });
        arched(p, f, u, half - 0.22, y0, spring, { seg: 5, color: PINK, w: 0.09 });
        for (const j of [-1, 0, 1]) arched(p, f, u + j * half * 0.56, half * 0.22, y0, y0 + 1.5, { seg: 3, color: IN, w: 0.13 });
      }
      pane(p, f, f.span / 2, f.span / 2, y0 - 0.45, y0, LIGHT, 0.16);
    };
    // fianco da z0 a z1 alla x, guardato da fuori
    const flank = (x, z0, z1) => (x < c ? line([x, z0], [x, z1]) : line([x, z1], [x, z0]));

    // navata centrale alta, col tetto
    mass(p, [[c - 5, 0], [c + 5, 0], [c + 5, 19.2], [c, m.navata_m - 0.2], [c - 5, 19.2]], [back, front - 0.6], STONE);
    for (const s of [-1, 1]) p.quad([c + s * 5.4, 19, back], [c + s * 5.4, 19, front - 0.6], [c, m.navata_m, front - 0.6], [c, m.navata_m, back],
      [shade(TILE, 0.85), shade(TILE, 0.85), TILE, TILE]);
    // navate laterali e il loro fianco
    for (const s of [-1, 1]) {
      const x = c + s * 12.7, x5 = c + s * 5;
      wall(p, flank(x, back, front), { y0: 0, y1: 13.2, color: STONE });
      p.quad([x, 13.2, back], [x, 13.2, front - 0.6], [x5, 16.1, front - 0.6], [x5, 16.1, back], shade(TILE, 0.95));
      gallery(flank(x, back, front), fine ? 10 : 6, 7.4, 11.8);
    }

    // presbiterio più alto, coi due finti transetti a timpano
    mass(p, [[c - 5, 0], [c + 5, 0], [c + 5, 19.6], [c, m.navata_m], [c - 5, 19.6]], [apses, back], STONE);
    for (const s of [-1, 1]) p.quad([c + s * 5.4, 19.4, apses], [c + s * 5.4, 19.4, back], [c, m.navata_m + 0.2, back], [c, m.navata_m + 0.2, apses], TILE);
    for (const s of [-1, 1]) {
      const x = c + s * 12.7, x5 = c + s * 5, mid = (apses + back) / 2;
      const f = flank(x, apses, back);
      wall(p, f, { y0: 0, y1: 15, color: STONE });
      p.tri([x, 15, apses], [x, 15, back], [x, 18.3, mid], PINK);
      for (const z of [apses, back]) {
        p.quad([x, 0, z], [x5, 0, z], [x5, 15, z], [x, 15, z], STONE);
        p.quad([x, 15, z], [x5, 15, z], [x5, 18.3, mid], [x, 18.3, mid], TILE);
      }
      gallery(f, 3, 7.4, 11.8);
      pane(p, f, f.span / 2, 1.1, 13.2, 15.4, DARK, 0.12);
    }

    // le tre absidi, ognuna con la sua galleria
    const apse = (x, r, z0, h, deep) => {
      const n = fine ? 7 : 3, at = j => { const a = -Math.PI / 2 + j * Math.PI / n; return [x - r * Math.sin(a), z0 - deep * Math.cos(a)]; };
      for (let j = 0; j < n; j++) {
        const f = line(at(j), at(j + 1));
        wall(p, f, { y0: 0, y1: h, color: STONE });
        gallery(f, 1, h - 5.6, h - 1.4);
        const [x0, za] = at(j), [x1, zb] = at(j + 1);
        p.tri([x0, h, za], [x1, h, zb], [x, h + 1.6, z0], TILE);
        if (fine && j % 2) arched(p, f, f.span / 2, 0.35, 3.5, 6, { color: DARK });
      }
    };
    apse(c, 4.9, apses, 14.6, Z + apses);
    apse(c - 8.8, 3.9, apses, 10.8, 3.2);
    apse(c + 8.8, 3.9, apses, 10.8, 3.2);

    // facciata a salienti
    mass(p, [[c - 12.75, 0], [c + 12.75, 0], [c + 12.75, 13.4], [c + 5, 16.6], [c + 5, 19], [c, 23], [c - 5, 19], [c - 5, 16.6], [c - 12.75, 13.4]],
      [front - 0.8, front], STONE);
    const f = line([c - 12.75, front], [c + 12.75, front]), u = 12.75;
    // galleria della facciata e lesene che salgono fino agli spioventi
    gallery(line([c - 12.75, front], [c - 2.6, front]), fine ? 3 : 2, 7.4, 11.8);
    gallery(line([c + 2.6, front], [c + 12.75, front]), fine ? 3 : 2, 7.4, 11.8);
    for (const x of [-12.2, -5, 5, 12.2]) pane(p, f, u + x, 0.55, 0, Math.abs(x) > 6 ? 13.4 : 19, PINK, 0.24);
    // rosone
    const rose = (r, color, w, n) => {
      for (let k = 0; k < n; k++) {
        const a = k * 2 * Math.PI / n, b = (k + 1) * 2 * Math.PI / n;
        p.tri(f(u, 15.6, w), f(u + r * Math.cos(a), 15.6 + r * Math.sin(a), w), f(u + r * Math.cos(b), 15.6 + r * Math.sin(b), w), color);
      }
    };
    rose(3.1, LIGHT, 0.12, fine ? 16 : 8);
    rose(2.4, DARK, 0.18, fine ? 16 : 8);
    if (fine) {
      rose(0.6, LIGHT, 0.24, 8);
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 6, [x, y] = [Math.cos(a) * 2.4, Math.sin(a) * 2.4], [dx, dy] = [-Math.sin(a) * 0.1, Math.cos(a) * 0.1];
        p.quad(f(u - x - dx, 15.6 - y - dy, 0.22), f(u + x - dx, 15.6 + y - dy, 0.22), f(u + x + dx, 15.6 + y + dy, 0.22), f(u - x + dx, 15.6 - y + dy, 0.22), LIGHT);
      }
    }
    // portali laterali e protiro a due piani sui leoni
    for (const s of [-1, 1]) {
      arched(p, f, u + s * 8.6, 1.9, 0, 3.6, { seg: fine ? 5 : 2, color: LIGHT, w: 0.15 });
      arched(p, f, u + s * 8.6, 1.2, 0, 3.4, { seg: fine ? 5 : 2, color: DARK, w: 0.25 });
    }
    arched(p, f, u, 1.8, 0, 4.4, { seg: fine ? 6 : 2, color: DARK, w: 0.2 });
    for (const s of [-1, 1]) {
      box(p, [c + s * 2.2 - 0.3, c + s * 2.2 + 0.3], [0, 6.4], [Z - 0.7, Z - 0.1], LIGHT);
      box(p, [c + s * 2.2 - 0.25, c + s * 2.2 + 0.25], [7.2, 10.4], [Z - 0.7, Z - 0.2], LIGHT, { top: null });
    }
    for (const [y0, y1] of [[6.4, 7.2], [10.4, 11]]) box(p, [c - 2.7, c + 2.7], [y0, y1], [front, Z], STONE);
    const g = line([c - 2.7, Z], [c + 2.7, Z]);
    p.tri(g(0, 11, 0), g(5.4, 11, 0), g(2.7, 12.6, 0), PINK);
    for (const s of [-1, 1]) p.quad([c + s * 2.9, 11, front], [c + s * 2.9, 11, Z], [c, 12.7, Z], [c, 12.7, front], TILE);
    // porta Regia sul fianco verso la piazza (+x da davanti)
    box(p, [c + 12.7, c + 15], [0, 6.4], [9.9 - 19.5 + 16, 9.9 - 19.5 + 23], LIGHT, { top: null });
    p.quad([c + 12.7, 8, 6.4], [c + 12.7, 8, 13.4], [c + 15, 6.4, 13.4], [c + 15, 6.4, 6.4], TILE);

    // le quattro torrette con la loggetta e la cuspide
    const turret = (x, z, tip) => {
      const n = fine ? 8 : 4, y = tip - 5.4;
      drum(p, { x, z, n, r0: 1.25, y0: 12, y1: y, color: STONE, top: LIGHT });
      drum(p, { x, z, n, r0: 0.75, y0: y, y1: y + 1.9, color: IN, top: null });
      if (fine) for (let k = 0; k < 6; k++) drum(p, { x: x + 1.05 * Math.sin(k * Math.PI / 3), z: z + 1.05 * Math.cos(k * Math.PI / 3), n: 4, r0: 0.16, y0: y, y1: y + 1.9, color: LIGHT, top: null });
      drum(p, { x, z, n, r0: 1.4, y0: y + 1.9, y1: y + 2.4, color: LIGHT });
      drum(p, { x, z, n, r0: 1.35, r1: 0, y0: y + 2.4, y1: tip, color: PINK });
    };
    for (const s of [-1, 1]) {
      turret(c + s * 5, front - 0.9, m.altezza_m);
      turret(c + s * 5, apses + 0.6, 26.1);
    }
  });
}, { turned: false, giro: 120 });
