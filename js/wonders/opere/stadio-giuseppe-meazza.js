// stadio-giuseppe-meazza: le undici torri cilindriche a rampe elicoidali, le quattro d'angolo più alte, e le grandi travi rosse
// incrociate sopra il tetto, attorno al campo verde. Il lato con tre torri guarda +z. I pezzi comuni sono in parts.js.
import { TAU, box, drum, line, pane, plate, round, shade, wall, work } from "../parts.js";

export default work("stadio-giuseppe-meazza", {
  larghezza_m: 298, profondita_m: 206, altezza_m: 68, torri_basse_m: 30, diametro_torri_m: 20.6, torri: 11, travi_rosse: 4,
}, (p, fine, m) => {
  const CONCRETE = "#b9b5aa", TOWER = "#cbc7bb", DARK = "#55524c", RED = "#a5382a", ROOF = "#8f9fa6", STEEL = "#545b60",
    GRASS = "#4f8a38", SEATS = "#8a4a3e", SEATS2 = "#3f5f86";
  const H = m.altezza_m, R = m.diametro_torri_m / 2, X = m.larghezza_m / 2, Z = m.profondita_m / 2;
  const mid = -9, field = -17.5;                          // assi del giro esterno e del campo, in z

  // il giro esterno, per le torri d'angolo: da quella di fondo a sinistra, per il fronte, fino a quella di fondo a destra
  const front = [[-104, -93], [-116, -45], [-118, mid], [-116, 25], [-104, 57], [-55, 76], [0, 80], [55, 76], [104, 57], [116, 25],
    [118, mid], [116, -45], [104, -93]];
  const back = [[55, -97], [0, -98], [-55, -97]];
  const ring = fine ? [...front, ...back] : [...front.filter((q, k) => k % 2 === 0), ...back.filter((q, k) => k !== 1)];
  const third = fine ? front : front.filter((q, k) => k % 2 === 0);
  const toward = ([x, z], s, cz = mid) => [x * s, cz + (z - cz) * s];

  // corpo: muro fino al secondo anello, con le fessure scure e le mensole in cima
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length], f = line(a, b);
    wall(p, f, { y0: 0, y1: 30, color: CONCRETE, low: shade(CONCRETE, 0.66) });
    for (const y of fine ? [9, 18] : []) pane(p, f, f.span / 2, f.span / 2, y, y + 3, DARK, 0.1);
    pane(p, f, f.span / 2, f.span / 2, 30 - 5, 30 - 2, shade(CONCRETE, 1.12), 0.6);
    const n = fine ? Math.round(f.span / 7) : 0;
    for (let i = 0; i < n; i++) pane(p, f, (i + 0.5) * f.span / n, 0.8, 24, 31, shade(CONCRETE, 1.15), 1.1);
  });
  // terzo anello, su tre lati: sporge, con la fascia d'ombra sotto e le costole
  for (let k = 0; k + 1 < third.length; k++) {
    const [a, b] = [third[k], third[k + 1]], f = line(a, b);
    if (fine) p.quad(f(0, 30, -1), f(f.span, 30, -1), f(f.span, 37, -1), f(0, 37, -1), DARK);
    const [oa, ob] = [toward(a, 1.03), toward(b, 1.03)];
    p.quad(f(0, 34, -1), f(f.span, 34, -1), [ob[0], 43, ob[1]], [oa[0], 43, oa[1]], shade(CONCRETE, 0.78));
    p.quad([oa[0], 43, oa[1]], [ob[0], 43, ob[1]], [ob[0], 48, ob[1]], [oa[0], 48, oa[1]], TOWER);
    const n = fine ? Math.round(f.span / 8) : 0, g = line(oa, ob);
    for (let i = 0; i < n; i++) pane(p, g, (i + 0.5) * g.span / n, 0.6, 38, 47, shade(CONCRETE, 1.14), 0.4);
    // gradinata alta, verso il campo
    const [ia, ib] = [toward(a, 0.78), toward(b, 0.78)];
    p.quad([oa[0], 48, oa[1]], [ob[0], 48, ob[1]], [ib[0], 32, ib[1]], [ia[0], 32, ia[1]], SEATS2);
  }
  // gradinate basse, dal campo al muro, e il prato
  const pitch = ([x, z]) => {
    const s = Math.max(Math.abs(x) / 60, Math.abs(z - mid) / 42);
    return [x / s, field + (z - mid) / s];
  };
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length], [ia, ib] = [pitch(a), pitch(b)];
    p.quad([a[0], 29.6, a[1]], [b[0], 29.6, b[1]], [ib[0], 2, ib[1]], [ia[0], 2, ia[1]], k % 2 ? SEATS : shade(SEATS, 1.08));
  });
  plate(p, ring.map(pitch), 0.6, "#8d8a82");
  const [L, V] = [52.5, 34];
  p.quad([-L, 0.9, field + V], [L, 0.9, field + V], [L, 0.9, field - V], [-L, 0.9, field - V], GRASS);
  if (fine) {
    for (let k = 0; k < 5; k++) {
      const a = -L + (2 * k + 1) * L / 5.5;
      p.quad([a, 1, field + V], [a + L / 5.5, 1, field + V], [a + L / 5.5, 1, field - V], [a, 1, field - V], shade(GRASS, 1.18));
    }
    for (const [x, z, w, d] of [[0, 0, 0.6, V], [-L, 0, 0.6, V], [L, 0, 0.6, V], [0, V, L, 0.6], [0, -V, L, 0.6]]) {
      p.quad([x - w, 1.1, field + z + d], [x + w, 1.1, field + z + d], [x + w, 1.1, field + z - d], [x - w, 1.1, field + z - d], "#e9eee0");
    }
  }

  // il tetto: fascia di lastre sopra le gradinate, con le orditure di ferro
  const eave = ring.map(q => toward(q, 1.02)), lip = ring.map(q => toward(q, 0.66));
  eave.forEach((a, k) => {
    const j = (k + 1) % ring.length, b = eave[j], [c, d] = [lip[j], lip[k]];
    p.quad([a[0], 55, a[1]], [b[0], 55, b[1]], [c[0], 59, c[1]], [d[0], 59, d[1]], k % 2 ? ROOF : shade(ROOF, 1.1));
    p.quad([a[0], 52.5, a[1]], [b[0], 52.5, b[1]], [b[0], 55, b[1]], [a[0], 55, a[1]], STEEL);
    p.quad([d[0], 57, d[1]], [c[0], 57, c[1]], [c[0], 59, c[1]], [d[0], 59, d[1]], STEEL);
    if (!fine) return;
    for (let i = 0; i < 3; i++) {
      const t = i / 3, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], s = [d[0] + (c[0] - d[0]) * t, d[1] + (c[1] - d[1]) * t];
      const len = Math.hypot(s[0] - q[0], s[1] - q[1]) || 1, ox = -(s[1] - q[1]) / len, oz = (s[0] - q[0]) / len;
      p.quad([q[0] - ox, 55.3, q[1] - oz], [q[0] + ox, 55.3, q[1] + oz], [s[0] + ox, 59.3, s[1] + oz], [s[0] - ox, 59.3, s[1] - oz], STEEL);
    }
  });

  // le torri: fusto a fasce elicoidali; quelle d'angolo proseguono più strette fino in cima
  const tower = (x, z, top, ramp) => {
    const n = fine ? 14 : 5;
    drum(p, { x, z, n, r0: R, y0: 0, y1: ramp, color: TOWER, low: shade(TOWER, 0.72) });
    if (top > ramp) drum(p, { x, z, n, r0: R * 0.72, y0: ramp, y1: top, color: TOWER });
    const pitch = fine ? 6 : 15, turns = Math.floor((ramp - 5) / pitch), r = R * (fine ? 1.015 : 1.03);
    const at = (k, y) => [x + r * Math.sin((k - 0.5) / n * TAU), y, z + r * Math.cos((k - 0.5) / n * TAU)];
    for (let t = 0; t < turns; t++) for (let k = 0; k < n; k++) {
      const y = 2 + (t + k / n) * pitch, up = y + pitch / n;
      p.quad(at(k, y), at(k + 1, up), at(k + 1, up + pitch * (fine ? 0.38 : 0.28)), at(k, y + pitch * (fine ? 0.38 : 0.28)), DARK);
    }
  };
  for (const [x, z] of [[-104, 57], [104, 57], [-104, -93], [104, -93]]) tower(x, z, H, 50);
  for (const [x, z] of [[-54, 84], [2, 84], [58, 84], [-119, 13], [-119, -46], [119, 13], [119, -46]]) tower(x, z, m.torri_basse_m, m.torri_basse_m);

  // le quattro travi rosse: cassoni che si incrociano sopra le torri d'angolo, col traliccio scuro sotto
  for (const z of [57, -93]) box(p, [-X, X], [60, 66], [z - 3, z + 3], RED, { low: shade(RED, 0.72), top: shade(RED, 1.12) });
  for (const x of [-104, 104]) box(p, [x - 3, x + 3], [59.9, 65.9], [-Z, Z], RED, { low: shade(RED, 0.72), top: shade(RED, 1.12) });
}, { turned: true });
