// Pezzi delle chiese: facciata, navata, abside, campanile, cupola su tamburo, chiostro, con le finestre e i muri sagomati
// che servono anche a parts-castelli.js e parts-antico.js. Ogni pezzo ha la base a quota 0, il centro in x = z = 0, il fronte
// verso +z e misure in metri: w larghezza (x), h altezza, d profondità (z). fine = false dà la forma semplice con lo stesso
// ingombro. Le facce verticali hanno i vertici in giro antiorario visti da fuori.
import * as THREE from "three";
import {
  TILE, WINDOW, arcade, band, bow, box, cross, disc, dome, drum, faces, ghiera, line, mix, plate, pointed, rose, shade, sides, wall,
} from "./parts.js";

export const STONE = "#e6d8bf", TRIM = "#f4ecdc", DOOR = "#4a3426";

// --- Finestre e muri sagomati ---------------------------------------------------------------------------------------
// Vano ad arco dipinto sul fronte f, largo 2 × half attorno a u, dalla soglia sill all'imposta spring più l'arco alto rise.
export function arched(p, f, u, half, sill, spring, { rise = half, seg = 4, keen = false, color = WINDOW, w = 0.08 } = {}) {
  const pts = [[u - half, sill], ...bow(u, half, spring, rise, seg, keen), [u + half, sill]]
    .filter((q, i, all) => !i || Math.abs(q[0] - all[i - 1][0]) + Math.abs(q[1] - all[i - 1][1]) > 1e-6);
  for (let i = 1; i + 1 < pts.length; i++) p.tri(f(...pts[0], w), f(...pts[i + 1], w), f(...pts[i], w), color);
}
// Finestra rettangolare con cornice, ombra dell'architrave sul vetro (l'incasso) e davanzale sporgente.
export function casement(p, f, u, half, y0, y1, { frame = TRIM, color = WINDOW, w = 0.08, edge = half * 0.3 } = {}) {
  const quad = (a, b, lo, hi, c, out) => p.quad(f(a, lo, out), f(b, lo, out), f(b, hi, out), f(a, hi, out), c);
  quad(u - half - edge, u + half + edge, y0 - edge, y1 + edge, frame, w);
  quad(u - half, u + half, y0, y1, color, w + 0.05);
  quad(u - half, u + half, y1 - (y1 - y0) * 0.18, y1, shade(color, 0.45), w + 0.08);
  p.quad(f(u - half - edge, y0 - edge, w + edge), f(u + half + edge, y0 - edge, w + edge), f(u + half + edge, y0, w + edge), f(u - half - edge, y0, w + edge), shade(frame, 0.85));
  p.quad(f(u - half - edge, y0, w + edge), f(u + half + edge, y0, w + edge), f(u + half + edge, y0, w), f(u - half - edge, y0, w), shade(frame, 1.08));
}
// Solido col profilo outline [[x, y], …] (giro antiorario visto da +z) fra z0 e z1, senza il fondo: fronte, retro e fianchi,
// più scuro alla base fino alla quota fade.
export function mass(p, outline, [z0, z1], color, { fade = Math.max(...outline.map(q => q[1])) * 0.35, low = shade(color, 0.76) } = {}) {
  const tone = y => mix(low, color, Math.min(1, y / fade));
  const flat = outline.map(q => new THREE.Vector2(...q));
  for (const t of THREE.ShapeUtils.triangulateShape(flat, [])) {
    const [a, b, c] = t.map(k => outline[k]);
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(turn) < 1e-6) continue;
    const ccw = turn > 0 ? [a, b, c] : [a, c, b];
    p.tri(...ccw.map(q => [...q, z1]), ccw.map(q => tone(q[1])));
    const back = [ccw[0], ccw[2], ccw[1]];
    p.tri(...back.map(q => [...q, z0]), back.map(q => tone(q[1])));
  }
  outline.forEach((a, k) => {
    const b = outline[(k + 1) % outline.length];
    if (a[1] === 0 && b[1] === 0) return;
    const side = shade(color, 0.9);
    p.quad([...a, z1], [...a, z0], [...b, z0], [...b, z1], [mix(low, side, Math.min(1, a[1] / fade)), mix(low, side, Math.min(1, a[1] / fade)),
      mix(low, side, Math.min(1, b[1] / fade)), mix(low, side, Math.min(1, b[1] / fade))]);
  });
}
// Cornice inclinata sotto lo spigolo a → b (a a sinistra), spessa t, dal filo z0 a quello sporgente z1: fronte, dorso e capi,
// con l'ombra sotto.
export function rake(p, a, b, t, [z0, z1], color, fine = true) {
  const at = ([x, y], z, dy = 0) => [x, y + dy, z];
  p.quad(at(a, z1, -t), at(b, z1, -t), at(b, z1), at(a, z1), color);
  p.quad(at(a, z1), at(b, z1), at(b, z0), at(a, z0), shade(color, 1.06));
  if (!fine) return;
  p.quad(at(a, z0 + 0.02, -t * 1.5), at(b, z0 + 0.02, -t * 1.5), at(b, z0 + 0.02, -t), at(a, z0 + 0.02, -t), shade(color, 0.55));
  p.quad(at(a, z0, -t), at(a, z1, -t), at(a, z1), at(a, z0), shade(color, 0.85));
  p.quad(at(b, z1, -t), at(b, z0, -t), at(b, z0), at(b, z1), shade(color, 0.85));
}

// --- Facciata -------------------------------------------------------------------------------------------------------
// Facciata di chiesa: kind "capanna", "salienti", "ordini" (due ordini di lesene, volute e timpano) o "vento" (a coronamento
// piatto); doors = 1 o 3 portali; rose = rosone o finestrone.
export function facade(p, { kind = "capanna", w, h, d = 2, color = STONE, trim = TRIM, doors = 3, rose: eye = true, fine = true }) {
  const out = Math.min(0.6, d * 0.3), front = d / 2 - out, W = w / 2 - out, base = h * 0.035, t = Math.max(0.2, h * 0.025);
  const c = kind === "salienti" ? w * 0.24 : w * 0.3;
  const half = {
    capanna: { top: [[W, h * 0.72], [0, h]], posts: [[W, h * 0.72]] },
    salienti: { top: [[W, h * 0.44], [c, h * 0.57], [c, h * 0.8], [0, h]], posts: [[W, h * 0.44], [c, h * 0.8]] },
    ordini: { top: [[W, h * 0.5], [w * 0.4, h * 0.52], [c, h * 0.68], [c, h * 0.8], [0, h]], posts: [[W, h * 0.48], [c * 0.92, h * 0.8]] },
    vento: { top: [[W, h - t]], posts: [[W, h - t * 2]] },
  }[kind];
  const right = half.top, left = right.filter(q => q[0]).map(([x, y]) => [-x, y]).reverse();
  mass(p, [[-W, 0], [W, 0], ...right, ...left], [-d / 2, front], color);
  box(p, [-w / 2, w / 2], [0, base], [-d / 2, d / 2], shade(trim, 0.85), { top: trim });
  const crown = [...right, ...left].reverse();
  if (kind !== "vento") for (let k = 0; k + 1 < crown.length; k++) if (crown[k + 1][0] - crown[k][0] > 0.01) rake(p, crown[k], crown[k + 1], t, [front, d / 2], trim, fine);
  if (kind === "vento") box(p, [-w / 2, w / 2], [h - t * 2, h], [-d / 2, d / 2], trim, { low: shade(trim, 0.8) });
  if (kind === "ordini") {
    box(p, [-w / 2, w / 2], [h * 0.47, h * 0.47 + t * 1.4], [front - 0.1, d / 2], trim, { low: shade(trim, 0.75) });
    box(p, [-c - out, c + out], [h * 0.8 - t, h * 0.8], [front - 0.1, d / 2], trim, { low: shade(trim, 0.75) });
  }
  const f = line([-w / 2, front], [w / 2, front]), mid = w / 2;
  // lesene ai capi e ai salti di quota
  if (fine) for (const [x, top] of half.posts) for (const s of [-1, 1]) {
    const pw = Math.min(w * 0.028, 1.1), u = s * (x - pw);
    const lo = kind === "ordini" && x < W ? h * 0.47 : base;
    box(p, [u - pw, u + pw], [lo, top - t], [front - 0.05, front + out * 0.55], shade(trim, 0.96), { low: shade(trim, 0.72) });
    box(p, [u - pw * 1.3, u + pw * 1.3], [top - t * 1.8, top - t], [front - 0.05, front + out * 0.75], trim);
  }
  // portali strombati: cornice, fondo scuro, battenti e lunetta
  const sill = base, tall = h * (kind === "ordini" ? 0.2 : 0.19);
  for (const k of doors === 3 ? [-1, 0, 1] : [0]) {
    const u = mid + k * w * 0.29, r = k ? w * 0.052 : w * 0.085, spring = sill + tall * (k ? 0.78 : 1);
    if (!fine) { arched(p, f, u, r * 1.2, sill, spring, { seg: 2, color: DOOR }); continue; }
    ghiera(p, f, u, r, spring, { edge: r * 0.55, seg: 6, foot: sill, color: trim, w: 0.14 });
    ghiera(p, f, u, r * 0.75, spring, { edge: r * 0.25, seg: 6, foot: sill, color: shade(color, 0.62), w: 0.1 });
    arched(p, f, u, r * 0.75, sill, spring, { seg: 6, color: DOOR });
    arched(p, f, u, r * 0.66, spring, spring, { seg: 6, color: shade(trim, 0.8), w: 0.16 });
  }
  if (!eye) return;
  const y = h * (kind === "ordini" ? 0.65 : kind === "vento" ? 0.62 : 0.55), r = Math.min(w * 0.11, h * 0.11);
  if (kind === "ordini") {
    if (fine) {
      ghiera(p, f, mid, r * 0.6, y + r * 0.4, { edge: r * 0.25, foot: y - r, color: trim });
      arched(p, f, mid, r * 0.6, y - r, y + r * 0.4, { seg: 6 });
      for (const s of [-1, 1]) arched(p, f, mid + s * w * 0.2, r * 0.3, y - r * 0.6, y + r * 0.2, { color: shade(color, 0.6) });
    } else arched(p, f, mid, r * 0.7, y - r, y + r * 0.4, { seg: 2 });
  } else if (fine) {
    rose(p, f, mid, y, r, { stone: trim, seg: 14 });
    const [side, foot] = kind === "salienti" ? [w * 0.37, h * 0.29] : [w * 0.29, y - h * 0.09];
    for (const s of [-1, 1]) arched(p, f, mid + s * side, w * 0.022, foot, foot + h * 0.09, { keen: true, rise: w * 0.035 });
  } else disc(p, f, mid, y, r, shade(WINDOW, 1.3), 0.12, 6);
}

// --- Navata ---------------------------------------------------------------------------------------------------------
// Corpo della chiesa lungo z, col tetto a due falde e il colmo a h: bays campate di finestre e lesene sui fianchi; aisles =
// navate laterali più basse ai lati di quella centrale.
export function nave(p, { w, d, h, color = STONE, trim = TRIM, tile = TILE, bays = 6, aisles = false, fine = true }) {
  const over = Math.min(0.6, w * 0.04), W = w / 2 - over, D = d / 2 - over, C = aisles ? w * 0.24 : W;
  const eave = h - Math.min(C * 0.55, h * 0.26), low = aisles ? h * 0.46 : eave, lean = aisles ? low + h * 0.12 : eave;
  const right = aisles ? [[W, low], [C, lean], [C, eave]] : [[W, eave]];
  const lift = Math.min(0.25, h * 0.012);
  mass(p, [[-W, 0], [W, 0], ...right.map(([x, y]) => [x, y - lift]), [0, h - lift], ...right.map(([x, y]) => [-x, y - lift]).reverse()], [-D, D], color);
  const drop = (h - eave) / C * over, dim = shade(tile, 0.8);
  for (const s of [-1, 1]) {
    p.quad([s * (C + over), eave - drop, -d / 2], [s * (C + over), eave - drop, d / 2], [0, h, d / 2], [0, h, -d / 2], [dim, dim, tile, tile]);
    if (aisles) p.quad([s * w / 2, low, -d / 2], [s * w / 2, low, d / 2], [s * C, lean + 0.05, d / 2], [s * C, lean + 0.05, -d / 2], [dim, dim, tile, tile]);
  }
  for (const [z, s] of [[d / 2, 1], [-d / 2, -1]]) {
    const at = x => [x, x ? eave - drop : h, z];
    for (const x of [-C - over, C + over]) {
      const [a, b] = x * s < 0 ? [at(x), at(0)] : [at(0), at(x)];
      p.quad([a[0], a[1] - 0.35, z], [b[0], b[1] - 0.35, z], b, a, trim);
    }
  }
  const flanks = [line([W, D], [W, -D]), line([-W, -D], [-W, D])], count = fine ? bays : Math.ceil(bays / 2), step = 2 * D / count;
  const tall = low * (aisles ? 0.7 : 0.66);
  flanks.forEach(f => {
    for (let k = 0; k < count; k++) {
      const u = (k + 0.5) * step, r = Math.min(step * 0.16, low * 0.1);
      if (fine) ghiera(p, f, u, r, tall, { edge: r * 0.35, seg: 4, foot: low * 0.3, color: trim, w: 0.06 });
      arched(p, f, u, r, low * 0.3, tall, { seg: fine ? 4 : 2 });
    }
    if (!fine) return;
    for (let k = 0; k <= count; k++) {
      const u = Math.max(0.4, Math.min(f.span - 0.4, k * step)), q = (v, out) => [f(u + v, 0, out)[0], f(u + v, 0, out)[2]];
      const [[x0, z0], [x1, z1]] = [q(-0.35, -0.05), q(0.35, over * 0.7)];
      box(p, [Math.min(x0, x1), Math.max(x0, x1)], [0, low - 0.6], [Math.min(z0, z1), Math.max(z0, z1)], shade(color, 0.96), { low: shade(color, 0.68) });
    }
    band(p, f, { y0: low - 0.6, y1: low - drop * (aisles ? 0 : 1) - 0.05, out: over * 0.8, color: trim });
  });
  if (aisles && fine) for (const [x, s] of [[C, 1], [-C, -1]]) {
    const f = line([x, s * D], [x, -s * D]);
    for (let k = 0; k < count; k++) arched(p, f, (k + 0.5) * step, Math.min(step * 0.12, h * 0.035), lean + (eave - lean) * 0.2, lean + (eave - lean) * 0.6, { seg: 3 });
  }
  const g = line([-W, D], [W, D]), r = C * 0.22;
  arched(p, g, W, r, 0, h * 0.2, { seg: fine ? 6 : 2, color: DOOR });
  disc(p, g, W, eave * 0.82, Math.min(r, h * 0.08), WINDOW, 0.1, fine ? 10 : 6);
}

// --- Abside ---------------------------------------------------------------------------------------------------------
// Abside a pianta di mezzo poligono, larga w e profonda d (verso +z), col tetto a mezzo cono che sale a h sul lato piatto.
export function apse(p, { w, h, d = w / 2, color = STONE, trim = TRIM, tile = TILE, fine = true }) {
  const over = Math.min(0.5, w * 0.04), n = fine ? 8 : 4, eave = h * 0.78, z = -d / 2;
  const curve = (rx, rz) => k => [rx * Math.sin((k / n - 0.5) * Math.PI), z + rz * Math.cos((k / n - 0.5) * Math.PI)];
  const inner = curve(w / 2 - over, d - over), outer = curve(w / 2, d), tip = [0, h, z];
  for (let k = 0; k < n; k++) {
    const f = line(inner(k), inner(k + 1)), [a, b] = [outer(k), outer(k + 1)];
    wall(p, f, { y0: 0, y1: eave, color });
    p.tri([a[0], eave, a[1]], [b[0], eave, b[1]], tip, [shade(tile, 0.8), shade(tile, 0.8), tile]);
    arched(p, f, f.span / 2, f.span * 0.13, eave * 0.3, eave * 0.64, { seg: fine ? 4 : 2 });
    if (!fine) continue;
    band(p, f, { y0: eave - h * 0.045, y1: eave - 0.02, out: over * 0.7, color: trim });
    band(p, f, { y0: 0, y1: h * 0.05, out: over * 0.5, color: shade(color, 0.85) });
    wall(p, f, { y0: eave - h * 0.09, y1: eave - h * 0.045, w: 0.05, color: shade(color, 0.6) });
  }
  const x = w / 2 - over, back = line([x, z], [-x, z]);
  wall(p, back, { y0: 0, y1: eave, color });
  p.tri(back(0, eave), back(back.span, eave), tip, color);
  if (!fine) return;
  for (const [y0, y1, lip] of [[eave - h * 0.045, eave - 0.02, over * 0.7], [0, h * 0.05, over * 0.5]]) {
    for (const [a, b] of [[-lip, 0], [back.span, back.span + lip]]) p.quad(back(a, y0), back(b, y0), back(b, y1), back(a, y1), shade(trim, 0.8));
  }
}

// --- Campanile ------------------------------------------------------------------------------------------------------
// Campanile quadrato di lato w, a ripiani con le cornici e le bifore in cima; top = "cuspide", "piramide", "cupola" o "piatto";
// stages = ripiani.
export function belltower(p, { w, h, color = "#c9a983", trim = TRIM, tile = TILE, top = "cuspide", stages = 4, fine = true }) {
  const o = w * 0.07, S = w / 2 - o, shaft = h * { cuspide: 0.72, piramide: 0.86, cupola: 0.8, piatto: 0.95 }[top], step = shaft / stages;
  box(p, [-w / 2, w / 2], [0, h * 0.03], [-w / 2, w / 2], shade(color, 0.8));
  box(p, [-S, S], [0, shaft - h * 0.004], [-S, S], color, { low: shade(color, 0.7) });
  const ledge = (y, t) => box(p, [-w / 2, w / 2], [y - t, y], [-w / 2, w / 2], trim, { low: shade(trim, 0.7) });
  for (let k = fine ? 1 : stages; k <= stages; k++) ledge(k * step, h * 0.012);
  for (const f of faces([-S, S], [-S, S])) {
    for (let k = fine ? 0 : stages - 1; k < stages; k++) {
      const y = k * step, m = f.span / 2;
      if (k >= stages - 2) {
        if (!fine) { arched(p, f, m, S * 0.45, y + step * 0.2, y + step * 0.6, { seg: 2 }); continue; }
        arched(p, f, m, S * 0.62, y + step * 0.18, y + step * 0.55, { rise: S * 0.55, color: trim, w: 0.05 });
        for (const s of [-1, 1]) arched(p, f, m + s * S * 0.27, S * 0.21, y + step * 0.2, y + step * 0.56, { w: 0.12 });
      } else casement(p, f, m, S * 0.13, y + step * 0.35, y + step * 0.65);
      if (fine) for (const u of [f.span * 0.06, f.span * 0.94]) p.quad(f(u - S * 0.1, y, 0.07), f(u + S * 0.1, y, 0.07), f(u + S * 0.1, y + step, 0.07), f(u - S * 0.1, y + step, 0.07), shade(color, 1.1));
    }
  }
  const tip = h - Math.min(h * 0.05, w * 0.35);
  if (top === "cuspide" || top === "piramide") {
    drum(p, { n: 4, r0: (w / 2) * Math.SQRT2, r1: 0, y0: shaft, y1: tip, color: top === "cuspide" ? shade(tile, 0.95) : tile });
    if (fine && top === "cuspide") for (const x of [-1, 1]) for (const z of [-1, 1]) drum(p, { x: x * S * 0.85, z: z * S * 0.85, n: 4, r0: w * 0.08, r1: 0, y0: shaft, y1: shaft + h * 0.07, color: trim });
  } else if (top === "cupola") {
    drum(p, { n: 8, r0: S, y0: shaft, y1: shaft + h * 0.05, color: trim });
    dome(p, { y: shaft + h * 0.05, n: 8, profile: pointed(S * 0.95, 0, tip - shaft - h * 0.05, 0.1, fine ? 5 : 2), panel: tile });
  } else {
    ledge(h, h * 0.03);
    return;
  }
  cross(p, [0, 0], tip - h * 0.01, h, "#5d584f", fine ? w * 0.09 : 0, w * 0.02);
}

// --- Cupola su tamburo ----------------------------------------------------------------------------------------------
// Cupola a costoloni su tamburo di n lati (8 o 16), larga w, alta h con lanterna e croce; color = tamburo, panel = vele.
export function drumDome(p, { w, h, color = STONE, trim = TRIM, panel = "#a9b3b4", rib = TRIM, n = 8, lantern = true, fine = true }) {
  const m = fine ? n : 8, R = w / 2 / Math.cos(Math.PI / m), H = h * 0.34, top = h * (lantern ? 0.76 : 0.93), neck = R * (lantern ? 0.2 : 0.07);
  const ledge = (r, y0, y1, c = trim) => drum(p, { n: m, r0: r, y0, y1, color: c, low: shade(c, 0.72) });
  if (fine) ledge(R, 0, h * 0.035, shade(color, 0.85));
  drum(p, { n: m, r0: R * 0.91, y0: 0, y1: H, color, low: shade(color, 0.74), top: null });
  ledge(R, H - h * 0.035, H);
  for (const f of sides(m, R * 0.91)) {
    const mid = f.span / 2, r = Math.min(f.span * 0.2, H * 0.14);
    if (fine) arched(p, f, mid, r * 1.4, H * 0.24, H * 0.62, { rise: r * 1.4, color: trim, w: 0.05 });
    arched(p, f, mid, r, H * 0.27, H * 0.62, { seg: fine ? 4 : 2, w: 0.12 });
    if (fine) for (const u of [f.span * 0.05, f.span * 0.95]) p.quad(f(u - f.span * 0.05, 0, 0.1), f(u + f.span * 0.05, 0, 0.1), f(u + f.span * 0.05, H, 0.1), f(u - f.span * 0.05, H, 0.1), shade(trim, 0.92));
  }
  const profile = pointed(R * 0.89, neck, top - H, 0.22, fine ? 6 : 2);
  dome(p, { y: H, n: m, profile, panel, rib: fine ? rib : null, width: w * 0.022, out: w * 0.012, flat: true });
  const tip = h - (h - top) * 0.28;
  if (lantern) {
    if (fine) ledge(neck * 1.25, top - h * 0.006, top + h * 0.014);
    drum(p, { n: fine ? 8 : 4, r0: neck * 0.85, y0: top, y1: top + (tip - top) * 0.6, color: trim, top: null });
    if (fine) for (const f of sides(8, neck * 0.85)) arched(p, f, f.span / 2, f.span * 0.24, top + h * 0.025, top + (tip - top) * 0.42);
    drum(p, { n: fine ? 8 : 4, r0: neck, r1: 0, y0: top + (tip - top) * 0.6, y1: tip, color: panel });
  } else drum(p, { n: 6, r0: neck * 1.2, r1: 0, y0: top, y1: tip, color: trim });
  cross(p, [0, 0], tip - h * 0.012, h, "#8a7440", fine ? w * 0.025 : 0, w * 0.006);
}

// --- Chiostro -------------------------------------------------------------------------------------------------------
// Chiostro w × d: quattro gallerie con bays arcate sul cortile, tetti a una falda alti h sul muro esterno, prato e pozzo.
export function cloister(p, { w, d, h, color = "#dcc9a6", trim = TRIM, tile = TILE, bays = 6, fine = true }) {
  const W = w / 2, D = d / 2, g = Math.min(w, d) * 0.17, x = W - g, z = D - g, eave = h * 0.68, dim = shade(tile, 0.8);
  for (const f of faces([-W, W], [-D, D])) {
    wall(p, f, { y0: 0, y1: h, color });
    if (!fine) continue;
    for (let k = 0; k < bays; k++) casement(p, f, (k + 0.5) * f.span / bays, f.span / bays * 0.13, h * 0.42, h * 0.66);
    band(p, f, { u0: 0.3, u1: f.span - 0.3, y0: h - h * 0.07, y1: h - 0.02, w: -0.3, out: 0.3, color: trim });
  }
  const out = [[-W, D], [W, D], [W, -D], [-W, -D]], inn = [[-x, z], [x, z], [x, -z], [-x, -z]];
  for (let k = 0; k < 4; k++) {
    const [a, b, c, e] = [out[k], out[(k + 1) % 4], inn[(k + 1) % 4], inn[k]];
    p.quad([a[0], h, a[1]], [b[0], h, b[1]], [c[0], eave, c[1]], [e[0], eave, e[1]], [tile, tile, dim, dim]);
  }
  for (const [a, b] of [[[x, z], [-x, z]], [[x, -z], [x, z]], [[-x, -z], [x, -z]], [[-x, z], [-x, -z]]]) {
    const f = line(a, b);
    if (fine) {
      arcade(p, f, { n: bays, y0: 0, y1: eave, open: 0.7, sill: h * 0.13, spring: h * 0.4, rise: h * 0.17, seg: 3, depth: g * 0.6, color: trim, jamb: shade(color, 0.75) });
      band(p, f, { y0: eave - h * 0.06, y1: eave, out: 0.2, color: shade(trim, 0.95) });
    } else {
      wall(p, f, { y0: 0, y1: eave, color: trim });
      for (let k = 0; k < bays / 2; k++) arched(p, f, (k + 0.5) * f.span / Math.ceil(bays / 2), f.span / bays * 0.6, h * 0.13, h * 0.4, { rise: h * 0.17, seg: 2 });
    }
  }
  plate(p, inn, h * 0.02, "#78934f");
  if (!fine) return;
  for (const [a, b] of [[x, g * 0.18], [g * 0.18, z]]) plate(p, [[-a, b], [a, b], [a, -b], [-a, -b]], h * 0.03, "#d5c7aa");
  drum(p, { n: 8, r0: g * 0.35, y0: 0, y1: h * 0.14, color: trim, top: null });
  disc(p, (u, y, r) => [u, h * 0.12 + r, y], 0, 0, g * 0.3, "#3d5260", 0, 8);
}
