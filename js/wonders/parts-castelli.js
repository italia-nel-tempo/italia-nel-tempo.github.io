// Pezzi di castelli, palazzi e città: merlatura, torre tonda, cortina, palazzo a corte, loggia, portico, gruppo di case, tetto
// di vetro. Ogni pezzo ha la base a quota 0, il centro in x = z = 0, il fronte verso +z e misure in metri: w larghezza (x),
// h altezza, d profondità (z). fine = false dà la forma semplice con lo stesso ingombro.
import { TILE, WINDOW, box, columns, disc, drum, faces, ghiera, jitter, line, mix, pane, plate, rail, shade, wall, bow } from "./parts.js";
import { DOOR, STONE, TRIM, arched } from "./parts-chiese.js";

const BRICK = "#c49a76", GLASS = "#8fb0bd", IRON = "#5d666b";

// --- Coronamenti ----------------------------------------------------------------------------------------------------
// Sporto su beccatelli lungo il fronte f: dal filo del muro alla quota y0 si allarga di out fino a y1, coi capi tagliati a
// quartabuono, poi una fascia diritta fino a y2; arches = archetti scuri.
function ledge(p, f, [y0, y1, y2], out, color, arches) {
  p.quad(f(0, y0), f(f.span, y0), f(f.span + out, y1, out), f(-out, y1, out), [shade(color, 0.7), shade(color, 0.7), color, color]);
  p.quad(f(-out, y1, out), f(f.span + out, y1, out), f(f.span + out, y2, out), f(-out, y2, out), shade(color, 1.06));
  p.quad(f(-out, y2, out), f(f.span + out, y2, out), f(f.span, y2), f(0, y2), shade(color, 0.9));
  const step = f.span / arches, at = (u, v) => f(u, y0 + (y1 - y0) * v, out * v + 0.05);
  for (let k = 0; k < arches; k++) {
    const m = (k + 0.5) * step, a = step * 0.3;
    p.quad(at(m - a, 0.1), at(m + a, 0.1), at(m + a, 0.72), at(m - a, 0.72), "#4a3b30");
    p.tri(at(m - a, 0.72), at(m + a, 0.72), at(m, 0.98), "#4a3b30");
  }
}
// n merli fra u0 e u1, alti h sopra la quota y, sul filo w: a testa piana o, con kind "ghibellini", a coda di rondine; plain =
// la sola faccia esterna.
export function crenels(kind, p, f, { u0 = 0, u1 = f.span, n, y, h, w = 0, color, plain = false, deep = 0.6 }) {
  const step = (u1 - u0) / n, side = shade(color, 0.78), swallow = kind === "ghibellini";
  for (let k = 0; k < n; k++) {
    const m = u0 + (k + 0.5) * step, a = m - step * 0.3, b = m + step * 0.3, notch = y + h * 0.62, top = y + h;
    const shape = swallow ? [[[a, y], [b, y], [m, notch]], [[b, y], [b, top], [m, notch]], [[a, y], [m, notch], [a, top]]]
      : [[[a, y], [b, y], [b, top]], [[a, y], [b, top], [a, top]]];
    for (const [out, turn] of plain ? [[w, false]] : [[w, false], [w - deep, true]]) for (const t of shape) {
      const [q, r, s] = turn ? [t[0], t[2], t[1]] : t;
      p.tri(f(...q, out), f(...r, out), f(...s, out), turn ? side : color);
    }
    if (plain) continue;
    p.quad(f(a, y, w - deep), f(a, y, w), f(a, top, w), f(a, top, w - deep), side);
    p.quad(f(b, y, w), f(b, y, w - deep), f(b, top, w - deep), f(b, top, w), side);
    if (!swallow) p.quad(f(a, top, w), f(b, top, w), f(b, top, w - deep), f(a, top, w - deep), shade(color, 1.1));
  }
}
// Coronamento merlato di un corpo rettangolare w × d: beccatelli, fascia, camminamento e merli fino a h; kind "guelfi" (a
// testa piana) o "ghibellini" (a coda di rondine).
export function battlements(p, { w, d, h, color = BRICK, kind = "guelfi", fine = true }) {
  const out = Math.min(h * 0.18, Math.min(w, d) * 0.05), X = w / 2 - out, Z = d / 2 - out, walk = h * 0.58;
  for (const f of faces([-X, X], [-Z, Z])) {
    const step = Math.max(h * 0.5, (f.span + 2 * out) / (fine ? 12 : 4));
    ledge(p, f, [0, h * 0.34, walk], out, color, fine ? Math.max(2, Math.min(16, Math.round(f.span / (h * 0.42)))) : 0);
    crenels(kind, p, f, { u0: -out, u1: f.span + out, n: Math.max(2, Math.round((f.span + 2 * out) / step)), y: walk, h: h - walk, w: out, deep: out * 1.4, color,
      plain: !fine });
  }
  plate(p, [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], walk - 0.05, shade(color, 0.82));
}

// --- Torre tonda ----------------------------------------------------------------------------------------------------
// Torre tonda larga w (compreso lo sporto) e alta h, con la scarpata se scarp; top = "merli", "cono" (tetto a cono) o "piatto".
export function roundTower(p, { w, h, color = "#cfb08c", trim = TRIM, top = "merli", tile = TILE, scarp = true, fine = true }) {
  const n = fine ? 12 : 8, R = w / 2, r = R * 0.84, turn = Math.PI / n;
  const tier = (r0, r1, y0, y1, c, cap = null) => drum(p, { n, turn, r0, r1, y0, y1, color: c, low: shade(c, 0.76), top: cap });
  const sides = (rr) => Array.from({ length: n }, (_, k) => {
    const at = j => [rr * Math.sin(j * 2 * turn), rr * Math.cos(j * 2 * turn)];
    return line(at(k), at(k + 1));
  });
  const neck = h * (top === "cono" ? 0.64 : 0.72), rim = neck + h * 0.09, lip = rim + h * 0.05;
  if (scarp) { tier(R * 0.98, r, 0, h * 0.2, shade(color, 0.93)); if (fine) tier(r * 1.04, r * 1.04, h * 0.2, h * 0.22, trim); }
  tier(r, r, scarp ? h * 0.2 : 0, neck, color);
  tier(r, R, neck, rim, shade(color, 0.92));
  tier(R, R, rim, lip, shade(color, 1.05), shade(color, 0.85));
  const flank = sides(r);
  flank.forEach((f, k) => {
    if (k % (fine ? 3 : 2)) return;
    arched(p, f, f.span / 2, f.span * 0.11, h * 0.34, h * 0.4, { seg: fine ? 3 : 2 });
    if (fine) arched(p, f, f.span / 2, f.span * 0.16, h * 0.54, h * 0.61, { seg: 4, color: "#382c22" });
  });
  if (fine) for (const f of flank) {
    const at = (u, v) => f(u, neck + (rim - neck) * v, (R - r) * Math.cos(turn) * v + 0.06);
    p.quad(at(f.span * 0.25, 0.15), at(f.span * 0.75, 0.15), at(f.span * 0.75, 0.8), at(f.span * 0.25, 0.8), "#4a3b30");
  }
  if (top === "cono") {
    tier(r, r, lip, lip + h * 0.04, color);
    tier(R, 0, lip + h * 0.03, h, tile);
  } else for (const f of sides(R)) {
    if (top === "merli") crenels("guelfi", p, f, { n: fine ? 2 : 1, y: lip, h: h - lip, deep: R * 0.1, color, plain: !fine });
    else { wall(p, f, { y0: lip, y1: h, color }); if (fine) p.quad(f(0, h), f(f.span, h), f(f.span, h, -R * 0.1), f(0, h, -R * 0.1), shade(color, 1.1)); }
  }
}

// --- Cortina --------------------------------------------------------------------------------------------------------
// Tratto di mura dritto largo w, alto h e spesso d (sporto compreso), con scarpata, merli sul fronte ("guelfi", "ghibellini" o
// null: parapetto liscio) e, con gate, la porta ad arco al centro.
export function curtain(p, { w, h, d, color = BRICK, trim = TRIM, merli = "guelfi", scarp = true, gate = false, fine = true }) {
  const out = Math.min(d * 0.14, h * 0.06), X = w / 2, T = d / 2 - out, foot = h * 0.2, neck = h * 0.7, walk = h * 0.83;
  const fronts = [line([-X, T], [X, T]), line([X, -T], [-X, -T])], half = Math.min(w * 0.08, h * 0.22);
  fronts.forEach((f, side) => {
    wall(p, f, { y0: 0, y1: neck, color });
    const open = gate && !side ? [[0, X - half * 1.7], [X + half * 1.7, w]] : [[0, w]];
    if (scarp) for (const [a, b] of open) {
      p.quad(f(a, 0, out), f(b, 0, out), f(b, foot), f(a, foot), [shade(color, 0.7), shade(color, 0.7), shade(color, 0.93), shade(color, 0.93)]);
      for (const [u, s] of [[a, -1], [b, 1]]) if (u > 0 && u < w) p.tri(...(s > 0 ? [f(u, 0), f(u, 0, out), f(u, foot)] : [f(u, 0, out), f(u, 0), f(u, foot)]).reverse(), shade(color, 0.7));
    }
    const k = Math.max(2, Math.round(w / (h * 0.28)));
    p.quad(f(0, neck), f(w, neck), f(w, neck + h * 0.07, out), f(0, neck + h * 0.07, out), [shade(color, 0.7), shade(color, 0.7), color, color]);
    wall(p, f, { y0: neck + h * 0.07, y1: walk, w: out, color: shade(color, 1.05) });
    p.quad(f(0, walk, out), f(w, walk, out), f(w, walk), f(0, walk), shade(color, 0.9));
    if (fine) for (let i = 0; i < Math.min(k, 24); i++) {
      const u = (i + 0.5) * w / Math.min(k, 24), a = w / Math.min(k, 24) * 0.3, at = (q, v) => f(q, neck + h * 0.07 * v, out * v + 0.05);
      p.quad(at(u - a, 0.1), at(u + a, 0.1), at(u + a, 0.85), at(u - a, 0.85), "#4a3b30");
    }
    const n = Math.max(3, Math.min(fine ? 18 : 5, Math.round(w / (h * 0.3))));
    if (merli && !side) crenels(merli, p, f, { u0: 0, u1: w, n, y: walk, h: h - walk, w: out, deep: out * 1.6, color, plain: !fine });
    else {
      const top = merli ? walk + (h - walk) * 0.45 : h;
      wall(p, f, { y0: walk, y1: top, w: out, color });
      p.quad(f(0, top, out), f(w, top, out), f(w, top, out - d * 0.14), f(0, top, out - d * 0.14), shade(color, 1.1));
    }
    if (fine) for (let i = 1; i < 6; i++) if (!gate || i !== 3) arched(p, f, i * w / 6, h * 0.018, h * 0.42, h * 0.52, { seg: 2 });
  });
  // le testate: muro, scarpata e sporto, coi vertici in giro visti da fuori
  for (const x of [X, -X]) {
    const c = shade(color, 0.88), low = shade(c, 0.8);
    const face = (pts, paint) => {
      const at = pts.map(([z, y]) => [x, y, z]);
      for (let i = 1; i + 1 < at.length; i++) {
        const [a, b, d2] = [at[0], at[i], at[i + 1]], turn = (b[1] - a[1]) * (d2[2] - a[2]) - (b[2] - a[2]) * (d2[1] - a[1]);
        p.tri(...(turn * x > 0 ? [a, b, d2] : [a, d2, b]), paint);
      }
    };
    face([[T, 0], [-T, 0], [-T, walk], [T, walk]], c);
    for (const e of [1, -1]) {
      if (scarp) face([[e * T, 0], [e * d / 2, 0], [e * T, foot]], low);
      face([[e * T, neck], [e * d / 2, neck + h * 0.07], [e * d / 2, walk], [e * T, walk]], c);
    }
  }
  plate(p, [[-X, T], [X, T], [X, -T], [-X, -T]], walk - 0.05, shade(color, 0.8));
  if (!gate) return;
  const f = fronts[0], spring = h * 0.3;
  arched(p, f, X, half, 0, spring, { seg: fine ? 8 : 3, color: DOOR, w: 0.1 });
  if (fine) {
    ghiera(p, f, X, half, spring, { edge: half * 0.3, seg: 8, foot: 0, color: trim, w: 0.14 });
    disc(p, f, X, spring + half * 1.75, half * 0.3, trim, 0.14, 8);
    for (const x of [-0.45, 0, 0.45]) pane(p, f, X + x * half, half * 0.035, 0, spring + half * 0.7, "#2e211a", 0.16);
  }
}

// --- Palazzo a corte ------------------------------------------------------------------------------------------------
// Palazzo w × d attorno a un cortile, alto h: floors piani di finestre con bays assi sul fronte, portone, fasce, cornicione;
// wing = profondità delle ali; roof "tetto" (due falde sulle ali) o "terrazza" (attico e terrazza).
export function courtyardBlock(p, { w, d, h, wing = Math.min(w, d) * 0.24, color = "#e0c49a", trim = TRIM, tile = TILE, floors = 3, bays = 9,
  roof = "tetto", portal = true, fine = true }) {
  const over = Math.min(0.9, w * 0.015), X = w / 2 - over, Z = d / 2 - over, x = X - wing, z = Z - wing;
  const eave = roof === "tetto" ? h - Math.min(wing * 0.2, h * 0.14) : h * 0.95, floor = eave / (floors + 0.25);
  const fronts = faces([-X, X], [-Z, Z]);
  fronts.forEach((f, side) => {
    const n = side % 2 ? Math.max(2, Math.round(bays * d / w)) : bays, step = f.span / n;
    wall(p, f, { y0: 0, y1: floor, color: shade(color, 0.86), low: shade(color, 0.66) });
    wall(p, f, { y0: floor, y1: eave, color, low: shade(color, 0.93) });
    if (!fine) {
      for (let k = 1; k < floors; k++) pane(p, f, f.span / 2, f.span / 2 - step * 0.3, floor * (k + 0.32), floor * (k + 0.72), shade(WINDOW, 1.5));
    } else {
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) * step, half = Math.min(step * 0.2, floor * 0.22);
        if (portal && !side && i === Math.floor(n / 2)) continue;
        pane(p, f, u, half, floor * 0.3, floor * 0.68, "#57473a");
        for (let k = 1; k < floors; k++) {
          const lo = floor * (k + 0.26), hi = floor * (k + (k === 1 ? 0.8 : 0.72));
          pane(p, f, u, half * 1.3, lo - half * 0.3, hi + half * 0.3, trim);
          pane(p, f, u, half, lo, hi, WINDOW, 0.14);
          pane(p, f, u, half, hi - (hi - lo) * 0.18, hi, shade(WINDOW, 0.45), 0.17);
          if (k === 1) p.tri(f(u - half * 1.6, hi + half * 0.55, 0.2), f(u + half * 1.6, hi + half * 0.55, 0.2), f(u, hi + half * 1.35, 0.2), shade(trim, 0.95));
        }
      }
      for (const y of [floor, floor * 2]) if (y < eave - floor / 2) {
        p.quad(f(-0.2, y - 0.15, over * 0.4), f(f.span + 0.2, y - 0.15, over * 0.4), f(f.span + 0.2, y + 0.15, over * 0.4), f(-0.2, y + 0.15, over * 0.4), trim);
        p.quad(f(-0.2, y + 0.15, over * 0.4), f(f.span + 0.2, y + 0.15, over * 0.4), f(f.span, y + 0.15), f(0, y + 0.15), shade(trim, 1.08));
      }
      wall(p, f, { y0: eave - floor * 0.22, y1: eave - floor * 0.08, w: 0.06, color: shade(color, 0.7), low: shade(color, 0.7) });
    }
    const y = eave - floor * 0.08;
    p.quad(f(-over, y, over), f(f.span + over, y, over), f(f.span + over, eave, over), f(-over, eave, over), trim);
    p.quad(f(-over, eave, over), f(f.span + over, eave, over), f(f.span, eave), f(0, eave), shade(trim, 1.05));
  });
  if (portal) {
    const f = fronts[0], u = f.span / 2, half = Math.min(f.span / bays * 0.34, floor * 0.34), spring = floor * 0.62;
    if (fine) ghiera(p, f, u, half, spring, { edge: half * 0.4, seg: 6, foot: 0, color: trim, w: 0.14 });
    arched(p, f, u, half, 0, spring, { seg: fine ? 6 : 2, color: DOOR, w: 0.1 });
  }
  // cortile: i quattro muri interni
  for (const [a, b] of [[[x, z], [-x, z]], [[x, -z], [x, z]], [[-x, -z], [x, -z]], [[-x, z], [-x, -z]]]) {
    const f = line(a, b), n = fine ? Math.max(2, Math.round(f.span / (w / bays))) : 0;
    wall(p, f, { y0: 0, y1: eave, color: shade(color, 0.9), low: shade(color, 0.6) });
    for (let i = 0; i < n; i++) for (let k = 0; k < floors; k++) pane(p, f, (i + 0.5) * f.span / n, f.span / n * 0.18, floor * (k + 0.28), floor * (k + 0.72), WINDOW);
  }
  plate(p, [[-x, z], [x, z], [x, -z], [-x, -z]], 0.05, "#b9a88c");
  const ringOf = (a, b, y) => [[-a, y, b], [a, y, b], [a, y, -b], [-a, y, -b]];
  const band = (outer, inner, c) => { for (let k = 0; k < 4; k++) p.quad(outer[k], outer[(k + 1) % 4], inner[(k + 1) % 4], inner[k], c); };
  if (roof === "tetto") {
    const ridge = ringOf((X + x) / 2, (Z + z) / 2, h), dim = shade(tile, 0.8);
    band(ringOf(w / 2, d / 2, eave), ridge, [dim, dim, tile, tile]);
    band(ringOf(x, z, eave), ridge, [dim, dim, tile, tile]);
  } else {
    for (const f of fronts) {
      wall(p, f, { y0: eave, y1: h, w: -over, color, u0: over, u1: f.span - over });
      if (fine) for (let i = 0; i < 6; i++) pane(p, f, (i + 0.5) * f.span / 6, f.span * 0.05, eave + (h - eave) * 0.25, eave + (h - eave) * 0.75, shade(color, 0.6), -over + 0.05);
    }
    band(ringOf(X - over, Z - over, h), ringOf(X - over * 2.5, Z - over * 2.5, h), shade(trim, 1.02));
    band(ringOf(X - over, Z - over, eave + 0.05), ringOf(x, z, eave + 0.05), "#b59a82");
  }
}

// --- Loggia e portico -----------------------------------------------------------------------------------------------
// Muro ad archi sul fronte f, dall'imposta spring alla quota top: n archi di mezza larghezza half, col sottarco profondo thick.
function archWall(p, f, { n, spring, rise, top, half, keen = false, seg = 6, thick, color }) {
  const step = f.span / n;
  for (let k = 0; k < n; k++) {
    const a = k * step, uc = a + step / 2, edge = bow(uc, half, spring, rise, seg, keen);
    const quad = (u0, y0, u1, y1) => p.quad(f(u0, y0), f(u1, y1), f(u1, top), f(u0, top), color);
    quad(a, spring, uc - half, spring);
    quad(uc + half, spring, a + step, spring);
    for (let i = 0; i + 1 < edge.length; i++) {
      quad(...edge[i], ...edge[i + 1]);
      if (thick) p.quad(f(...edge[i], -thick), f(...edge[i + 1], -thick), f(...edge[i + 1]), f(...edge[i]), shade(color, 0.6));
    }
  }
}
// Fondo, fianchi, pavimento e cornice comuni a loggia e portico; restituisce il fronte delle arcate.
function gallery(p, { w, h, d, color, trim, base, cap }) {
  const out = Math.min(0.3, d * 0.08), X = w / 2, Z = d / 2;
  box(p, [-X, X], [0, base], [-Z, Z], shade(trim, 0.86), { top: shade(trim, 0.95) });
  box(p, [-X, X], [h - cap, h], [-Z, Z], trim, { low: shade(trim, 0.7) });
  box(p, [-X + out, X - out], [base, h - cap], [-Z + out, -Z + d * 0.2], shade(color, 0.62), { low: shade(color, 0.45), top: null });
  const pw = Math.min(w * 0.015, d * 0.2);
  for (const [a, b] of [[-X, -X + pw], [X - pw, X]]) box(p, [a, b], [base, h - cap], [-Z, Z - out], color, { top: null });
  return line([-X + pw, Z - out], [X - pw, Z - out]);
}
// Loggia w × h × d: colonnine con n = bays archi sul fronte, parapetto e fondo in ombra; kind "tonda" o "gotica" (archi acuti e
// tondi traforati fra un arco e l'altro).
export function loggia(p, { w, h, d, bays = 8, color = STONE, trim = TRIM, kind = "tonda", fine = true }) {
  const base = h * 0.06, cap = h * 0.1, f = gallery(p, { w, h, d, color, trim, base, cap }), step = f.span / bays, gothic = kind === "gotica";
  const half = step * 0.39, top = h - cap, spring = h * (gothic ? 0.44 : 0.54), rise = Math.min(half * (gothic ? 1.25 : 1), top - spring - h * 0.08);
  if (!fine) {
    wall(p, f, { y0: base, y1: top, color });
    for (let k = 0; k < bays; k++) arched(p, f, (k + 0.5) * step, half, base + h * 0.1, spring, { rise, seg: 2, keen: gothic, color: "#5b4a3b" });
    return;
  }
  archWall(p, f, { n: bays, spring, rise, top, half, keen: gothic, seg: bays > 14 ? 4 : 6, thick: d * 0.08, color });
  const r = step * 0.085;
  columns(p, f, { n: bays, last: true, y0: base, y1: spring - h * 0.035, r, w: -r, sides: 5, color: trim });
  for (let k = 0; k <= bays; k++) {
    const u = k * step, q = (a, y) => f(Math.max(0, Math.min(f.span, u + a)), y, 0.06), e = r * 1.7;
    p.quad(q(-e, spring - h * 0.035), q(e, spring - h * 0.035), q(e, spring + 0.02), q(-e, spring + 0.02), shade(trim, 0.92));
    if (gothic && k && k < bays && bays <= 20) { disc(p, f, u, top - h * 0.16, step * 0.2, trim, 0.08, 8); disc(p, f, u, top - h * 0.16, step * 0.12, "#4b3b30", 0.12, 4); }
  }
  rail(p, f, { y: base, h: h * 0.14, n: bays, w: -r * 0.2, color: trim });
}
// Portico w × h × d a piano terra con bays campate: arch "tondo" (pilastri e archi), "acuto" (colonne grosse e archi a sesto
// acuto) o "trabeato" (colonne e architrave).
export function portico(p, { w, h, d, bays = 6, color = STONE, trim = TRIM, arch = "tondo", fine = true }) {
  const base = h * 0.04, cap = h * 0.11, f = gallery(p, { w, h, d, color, trim, base, cap }), step = f.span / bays, top = h - cap;
  const keen = arch === "acuto", flat = arch === "trabeato", r = Math.min(step * (flat ? 0.09 : 0.11), d * 0.18);
  const half = step * 0.5 - r * 1.1, spring = h * (flat ? 0.89 : keen ? 0.4 : 0.52), rise = Math.min(half * (keen ? 1 : 0.95), top - spring - h * 0.07);
  if (!fine) {
    wall(p, f, { y0: base, y1: top, color });
    for (let k = 0; k < bays; k++) arched(p, f, (k + 0.5) * step, half, base, flat ? top - h * 0.04 : spring, { rise: flat ? 0.01 : rise, seg: 2, keen, color: "#6b5846" });
    return;
  }
  if (!flat) archWall(p, f, { n: bays, spring, rise, top, half, keen, seg: bays > 12 ? 4 : 6, thick: d * 0.1, color });
  else wall(p, f, { y0: top - h * 0.04, y1: top, color });
  const under = flat ? top - h * 0.04 : spring, high = under - h * 0.04;
  if (arch === "tondo") for (let k = 0; k <= bays; k++) {
    const x = -f.span / 2 + k * step, a = Math.max(-f.span / 2, x - r * 1.1), b = Math.min(f.span / 2, x + r * 1.1), z = d / 2 - Math.min(0.3, d * 0.08);
    box(p, [a, b], [base, under], [z - r * 2, z - 0.02], color, { top: null });
    p.quad([a, high, z + 0.05], [b, high, z + 0.05], [b, under, z + 0.05], [a, under, z + 0.05], trim);
  } else {
    columns(p, f, { n: bays, last: true, y0: base, y1: high, r, w: -r, sides: flat ? 7 : 8, color: trim });
    for (let k = 0; k <= bays; k++) {
      const [x, , z] = f(k * step, 0, -r), e = r * (keen ? 1.45 : 1.3);
      box(p, [Math.max(-w / 2, x - e), Math.min(w / 2, x + e)], [high, under], [z - e, Math.min(d / 2, z + e)], shade(trim, 0.95), { low: shade(trim, 0.75) });
    }
  }
  wall(p, f, { y0: top - h * 0.025, y1: top, w: 0.08, color: trim });
}

// --- Case -----------------------------------------------------------------------------------------------------------
// Tetto a due falde sul rettangolo, col colmo lungo x (lengthwise) o lungo z, coi timpani del colore del muro.
function gables(p, [x0, x1], [z0, z1], [y0, y1], lengthwise, tile, stone) {
  const dim = shade(tile, 0.78), c = [dim, dim, tile, tile];
  if (lengthwise) {
    const m = (z0 + z1) / 2;
    p.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, m], [x0, y1, m], c);
    p.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, m], [x1, y1, m], c);
    p.tri([x1, y0, z1], [x1, y0, z0], [x1, y1, m], stone);
    p.tri([x0, y0, z0], [x0, y0, z1], [x0, y1, m], stone);
  } else {
    const m = (x0 + x1) / 2;
    p.quad([x1, y0, z1], [x1, y0, z0], [m, y1, z0], [m, y1, z1], c);
    p.quad([x0, y0, z0], [x0, y0, z1], [m, y1, z1], [m, y1, z0], c);
    p.tri([x0, y0, z1], [x1, y0, z1], [m, y1, z1], stone);
    p.tri([x1, y0, z0], [x0, y0, z0], [m, y1, z0], stone);
  }
}
// Gruppo di n case nel rettangolo w × d, coi colmi fino a h; seed cambia la disposizione, colors gli intonaci.
export function houses(p, { w, d, h, n = 12, seed = 1, colors = ["#e3c9a0", "#d6a883", "#ead9bd", "#c9b08e", "#dcb98f"], tile = TILE, fine = true }) {
  const many = fine ? n : Math.min(n, 6), cols = Math.max(1, Math.min(many, Math.round(Math.sqrt(many * w / d)))), rows = Math.ceil(many / cols);
  const cw = w / cols, cd = d / rows, gap = Math.min(cw, cd) * 0.05;
  const tall = Math.floor(jitter(seed + 0.5) * many);
  for (let k = 0; k < many; k++) {
    const i = k % cols, j = Math.floor(k / cols), v = s => jitter(seed * 31 + k * 7 + s);
    const x0 = -w / 2 + i * cw + (i ? gap * (1 + v(1)) : 0), x1 = -w / 2 + (i + 1) * cw - (i < cols - 1 ? gap * (1 + v(2)) : 0);
    const z0 = -d / 2 + j * cd + (j ? gap * (1 + v(3)) : 0), z1 = -d / 2 + (j + 1) * cd - (j < rows - 1 ? gap * (1 + v(4)) : 0);
    const top = k === tall ? h : h * (0.6 + 0.3 * v(5)), lengthwise = v(6) < 0.6, eave = top - Math.min(h * 0.2, (lengthwise ? z1 - z0 : x1 - x0) * 0.22);
    const color = colors[Math.floor(v(7) * colors.length)], roof = shade(tile, 0.88 + v(8) * 0.24), e = Math.min(0.4, gap);
    const walls = faces([x0 + e, x1 - e], [z0 + e, z1 - e]);
    for (const f of walls) wall(p, f, { y0: 0, y1: eave, color, low: shade(color, 0.68) });
    gables(p, [x0, x1], [z0, z1], [eave, top], lengthwise, roof, color);
    if (!fine) continue;
    walls.forEach((f, side) => {
      const count = side ? 1 : 2, half = Math.min(f.span * 0.08, eave * 0.09);
      for (let q = 0; q < count; q++) pane(p, f, (q + 0.5) * f.span / count, half, eave * 0.56, eave * 0.8, WINDOW);
      if (!side) pane(p, f, f.span / 2, half * 1.1, 0, eave * 0.34, DOOR);
    });
  }
}

// --- Tetto di vetro -------------------------------------------------------------------------------------------------
// Copertura di vetro e ferro lunga w, larga d e alta h: kind "volta" (a botte) o "falde" (a capanna); ribs = centine.
export function glassRoof(p, { w, d, h, color = IRON, glass = GLASS, kind = "volta", ribs = 10, fine = true }) {
  const X = w / 2, D = d / 2, n = fine ? 10 : 4;
  const profile = kind === "falde" ? [[D, 0], [D, h * 0.28], [0, h], [-D, h * 0.28], [-D, 0]]
    : Array.from({ length: n + 1 }, (_, i) => [D * Math.cos(Math.PI * i / n), h * Math.sin(Math.PI * i / n)]);
  const inner = profile.map(([z, y]) => [z * 0.985, y * 0.975]);
  const parts = fine ? ribs : 1;
  for (let i = 0; i + 1 < inner.length; i++) {
    const [za, ya] = inner[i], [zb, yb] = inner[i + 1];
    for (let k = 0; k < parts; k++) {
      const a = -X + w * k / parts, b = -X + w * (k + 1) / parts, c = mix(glass, "#dbe8ea", (ya + yb) / h * 0.3 + (k % 2) * 0.08);
      p.quad([a, ya, za], [b, ya, za], [b, yb, zb], [a, yb, zb], c);
    }
  }
  const rib = Math.min(w * 0.012, h * 0.08), count = fine ? ribs + 1 : 2;
  for (let k = 0; k < count; k++) {
    const a = -X + (w - rib) * k / (count - 1);
    for (let i = 0; i + 1 < profile.length; i++) {
      const [za, ya] = profile[i], [zb, yb] = profile[i + 1];
      p.quad([a, ya, za], [a + rib, ya, za], [a + rib, yb, zb], [a, yb, zb], color);
    }
  }
  if (fine) for (const i of kind === "falde" ? [1, 2, 3] : [2, 5, 8]) {
    const [z, y] = profile[i], e = rib / 2, [za, zb] = z ? [z + e * Math.sign(z), z] : [e, -e];
    p.quad([-X, y, za], [X, y, za], [X, y, zb], [-X, y, zb], shade(color, 1.15));
  }
  for (const [x, s] of [[X, 1], [-X, -1]]) {
    for (let i = 0; i + 1 < inner.length; i++) {
      const a = [x, inner[i][1], inner[i][0]], b = [x, inner[i + 1][1], inner[i + 1][0]];
      p.tri([x, 0, 0], ...(s > 0 ? [b, a] : [a, b]), shade(glass, 0.8));
    }
    if (fine) for (const i of [1, 2, 3].map(k => Math.round(k * (profile.length - 1) / 4))) {
      const [z, y] = inner[i], q = [[x + s * 0.05, 0, rib / 3], [x + s * 0.05, 0, -rib / 3], [x + s * 0.05, y, z - rib / 3], [x + s * 0.05, y, z + rib / 3]];
      p.quad(...(s > 0 ? q : q.reverse()), color);
    }
  }
}
