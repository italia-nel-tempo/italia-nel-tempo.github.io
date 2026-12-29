// Le navi delle battaglie: trireme, quinquereme, dromone, galea, galeone, vascello, corazzata, incrociatore e cacciatorpediniere.
// Modelli originali del progetto, foggia generica dell'epoca: nessuna nave precisa, nessuno stemma, nessun nome. Le misure dello scafo
// sono quelle di HULL (script.js), in metri della scena: più corte del vero, perché gli uomini si vedano; dal 1914, senza uomini, sono
// in miniatura.
//
// Tinte (naval.js): MARK il colore della potenza, su bandiere, bande e scudi; COAT lo scafo di ferro, grigio o nero; TRIM un tono di MARK;
// LEGS quanto sono chiari legni, vele e cordame, che nelle navi con uomini a bordo coprono tutto ciò che non ha un'altra tinta (shipOf).
// Prua a +z, dritta a −x, quota zero al galleggiamento. Osso 0 lo scafo; vele, bandiere, remi, torri e lanciasiluri hanno ognuno il suo.
import { HULL, TYPES as T } from "./script.js";
import { COAT, LEGS, MARK, Model, OWN, TRIM, ball, bar, box, loft, rod, sheet } from "./shape.js";
import { TAU, angle, clamp, lerp, mat, mul, place, smooth } from "./util.js";

const W = "#ffffff", TAR = "#2b211b", DARK = "#1d1a18", OAK = "#7c5030", BROWN = "#5e3b24", TAN = "#8f5f39", PALE = "#c49a62", BLADE = "#e2c48e", GOLD = "#d2a144";
const LINEN = "#e9dfc6", LINEN2 = "#ddd1b4", ROPE = "#3d2e22", SPAR = "#7a5534", BRONZE = "#b98a45", IRON = "#5b6066", GLASS = "#9fc0cc", LEAD = "#3a4046";
const PLANKS = ["#a97b4b", "#98693d", "#a07245"];
const H = 0;                                               // l'osso dello scafo

// --- attrezzi
const flat = y => () => y;
// Aggiunge ciò che f disegna e la sua copia dall'altra parte dello scafo
function twice(m, f) {
  const from = m.p.length; f(); const to = m.p.length;
  for (let k = from; k < to; k += 9) for (const v of [k, k + 6, k + 3]) {
    m.p.push(-m.p[v], m.p[v + 1], m.p[v + 2]); m.n.push(-m.n[v], m.n[v + 1], m.n[v + 2]); m.c.push(m.c[v], m.c[v + 1], m.c[v + 2]);
    const i = v / 3 * 4; m.i.push(m.i[i], m.i[i + 1], m.i[i + 2], m.i[i + 3]);
  }
}
// Un legno curvo nel piano della chiglia: pts = [[y, z], …]; a = mezzo spessore di traverso, b = nel piano, da un capo all'altro
function rib(m, pts, a, b, color, o = {}, seg = 7, x = 0, bone = H) {
  const n = pts.length, at = k => pts[clamp(k, 0, n - 1)], end = (v, u) => (Array.isArray(v) ? lerp(v[0], v[1], u) : v);
  m.add(bone, sheet((u, v) => {
    const k = Math.round(v * (n - 1)), [y, z] = at(k), dy = at(k + 1)[0] - at(k - 1)[0], dz = at(k + 1)[1] - at(k - 1)[1], l = Math.hypot(dy, dz) || 1, q = u * Math.PI * 2, r = end(b, v) * Math.cos(q);
    return [x + end(a, v) * Math.sin(q), y - dz / l * r, z + dy / l * r];
  }, seg, n - 1), color, o);
}
const bend = (a, b, c, n = 7) => Array.from({ length: n }, (_, k) => { const t = k / (n - 1), u = 1 - t; return [0, 1].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i]); });

// La forma di uno scafo: X(y, z) = mezza larghezza alla quota y nel punto z; lean(y, z) = di quanto lì il fasciame pende verso prua.
// low = chiglia; belly = quota della massima larghezza; full = quanto è tondo sotto; tumble = quanto rientra sopra, per metro; bow e stern =
// quanto le linee restano larghe verso i capi; square = larghezza dello specchio di poppa; stem e counter = slancio di prua e di poppa
function shell(type, { low = -1, belly = 0.9, full = 0.6, tumble = 0, bow = 3, stern = 3, square = 0, stem = 0, counter = 0, inset = 0 }) {
  const [half, wide] = HULL[type];
  const X = (y, z) => {
    const t = clamp((y - low) / (belly - low)), body = Math.sin(t * Math.PI / 2) ** full - tumble * Math.max(0, y - belly), e = Math.min(1, Math.abs(z) / half);
    const fine = z > 0 ? 1 - e ** (bow * (0.5 + 0.5 * t)) : lerp(1 - e ** (stern * (0.5 + 0.5 * t)), 1 - (1 - square) * e ** 2.4, square ? smooth(-0.1, 1.1, y) : 0);
    return (wide - inset) * Math.max(0, body * fine) + 0.05;
  };
  return { half, wide, X, low, lean: (y, z) => (z > 0 ? stem * y * smooth(0.5 * half, half, z) : -counter * y * smooth(0.5 * half, half, -z)) };
}
// Mezza larghezza massima dello scafo in z, sopra il galleggiamento; out = m di ciò che sporge a mezza nave (cassa dei remi, posticcio)
const beamOf = (h, out = () => 0) => z => (Math.abs(z) > h.half ? 0 : Math.max(h.X(0.5, z), h.X(1.6, z), out(z)));
// Una fascia di fasciame sui due fianchi, da z0 a z1, fra le quote ya(z) e yb(z); out = quanto sporge
function strake(m, h, z0, z1, ya, yb, color, o = {}, out = 0, nu = 24, nv = 1) {
  twice(m, () => m.add(H, sheet((u, v) => { const z = lerp(z0, z1, u), y = lerp(ya(z), yb(z), v); return [h.X(y, z) + out, y, z + h.lean(y, z)]; }, nu, nv), color, o));
}
// Il bordo: una tavola orizzontale lunga i due fianchi
function cap(m, h, z0, z1, y, color, wide = 0.12, o = {}, nu = 24) {
  twice(m, () => { m.add(H, sheet((u, v) => { const z = lerp(z0, z1, u); return [Math.max(0, h.X(y(z), z) + wide * (0.6 - v)), y(z) + 0.02, z + h.lean(y(z), z)]; }, nu, 1), color, o); m.add(H, sheet((u, v) => { const z = lerp(z0, z1, u); return [h.X(y(z), z) + wide * 0.6, y(z) + 0.02 - v * 0.09, z + h.lean(y(z), z)]; }, nu, 1), color, o); });
}
function planks(m, h, z0, z1, y, { n = 10, colors = PLANKS, nu = 12, o = {} } = {}) {
  for (let k = 0; k < n; k++) m.add(H, sheet((u, v) => { const z = lerp(z0, z1, u), a = y(z); return [((k + 1 - v) / n - 0.5) * 2 * h.X(a, z) * 0.985, a, z + h.lean(a, z)]; }, nu, 1), colors[k % colors.length], o);
}
// Una parete di traverso, da un fianco all'altro
const wall = (m, h, z, y0, y1, color, o = {}, k = 1) => m.add(H, sheet((u, v) => { const y = lerp(y0, y1, v); return [(u - 0.5) * 2 * h.X(y, z) * k, y, z + h.lean(y, z)]; }, 4, 4), color, o);
// Una macchia ellittica sui due fianchi
const patch = (m, h, y, z, ry, rz, color, o = {}, out = 0.02, n = 12) => twice(m, () => m.add(H, sheet((u, v) => { const a = u * Math.PI * 2, b = y + Math.sin(a) * ry * v, c = z + Math.cos(a) * rz * v; return [h.X(b, c) + out, b, c + h.lean(b, c)]; }, n, 1), color, o));

// Bandiera: l'asta sta sullo scafo, il drappo sul suo osso e segue il vento. at = cima dell'asta
function flag(m, ship, at, w, h, foot = null, fine = true) {
  const bone = ship.next++;
  if (foot) { m.add(H, bar(foot, at, 0.04, 0.03, 5), SPAR); m.add(H, ball(0.07, 0.07, 0.07, 6, 4), GOLD, { at, gloss: 1 }); }
  m.add(bone, sheet((u, v) => [0.03 + u * w, -0.05 - v * h * (1 - 0.12 * u) - 0.12 * u * u * w * 0.5, 0.05 * Math.sin(u * 5)], fine ? 14 : 8, fine ? 6 : 3), W, { mat: MARK, flex: x => 0.13 * Math.min(1.4, Math.max(0, x)) });
  ship.flags.push({ bone, at });
}
const shroud = (m, z, y0, x, top, n = 3, gap = 0.75) => twice(m, () => { for (let k = 0; k < n; k++) m.add(H, bar([x, y0, z - 0.3 - k * gap], [0.1, top, z], 0.025, 0.018, 3), ROPE); });
// Griselle fra le sartie
const ratlines = (m, z, y0, x, top, n = 3, gap = 0.75, rows = 7) => twice(m, () => { for (let r = 1; r <= rows; r++) { const u = r / (rows + 1.5), px = lerp(x, 0.1, u), y = lerp(y0, top, u); m.add(H, bar([px, y, lerp(z - 0.3, z, u)], [px, y, lerp(z - 0.3 - (n - 1) * gap, z, u)], 0.012, 0.012, 3), ROPE); } });

// Vela quadra col suo pennone, sull'osso di un albero posto in z: gonfia verso +z; naval.js la bracca e la gonfia
function square(m, bone, yh, yf, wh, wf, belly, { strips = 7, rows = 5, stripe = null, yard = 0.09, color = [LINEN, LINEN2] } = {}) {
  m.add(bone, bar([-wh - 0.35, yh, 0.16], [0, yh, 0.16], yard * 0.6, yard, 6), SPAR); m.add(bone, bar([0, yh, 0.16], [wh + 0.35, yh, 0.16], yard, yard * 0.6, 6), SPAR);
  for (let k = 0; k < strips; k++) m.add(bone, sheet((u, v) => {
    const s = ((k + u) / strips - 0.5) * 2, w = lerp(wh, wf, v);
    return [s * w, lerp(yh - 0.04, yf + 0.35 * (1 - s * s) * (yh - yf) * 0.25, v), 0.22 + belly * (1 - 0.75 * s * s) * Math.sin(Math.min(1, v * 0.86 + 0.06) * Math.PI)];
  }, 2, rows), stripe?.(k) ? W : color[k % 2], { mat: stripe?.(k) ? MARK : 0, flex: 0.012 });
}
// Vela raccolta sotto il pennone, a festoni
function brailed(m, bone, yh, w, drop = 0.55, yard = 0.1) {
  m.add(bone, bar([-w - 0.35, yh, 0.18], [0, yh, 0.18], yard * 0.6, yard, 6), SPAR); m.add(bone, bar([0, yh, 0.18], [w + 0.35, yh, 0.18], yard, yard * 0.6, 6), SPAR);
  m.add(bone, sheet((u, v) => { const s = (u - 0.5) * 2, f = Math.abs(Math.sin(u * Math.PI * 5)); return [s * w, yh - 0.02 - v * drop * (0.45 + 0.55 * f), 0.24 + 0.3 * Math.sin(v * Math.PI) * (0.4 + 0.6 * f)]; }, 30, 4), LINEN);
}
// Vela serrata: un rotolo sul pennone
function furled(m, bone, yh, w, z = 0.16, r = 0.15) {
  m.add(bone, bar([-w - 0.4, yh, z], [w + 0.4, yh, z], 0.07, 0.07, 6), SPAR);
  m.add(bone, loft(Array.from({ length: 13 }, (_, k) => { const s = k / 6 - 1; return [s * w, r * (1 - 0.35 * s * s) * (k % 2 ? 1 : 0.78), r * (1 - 0.35 * s * s) * (k % 2 ? 1.1 : 0.8), 0, 0]; }), 7, "z"), LINEN, { ry: Math.PI / 2, at: [0, yh + 0.12, z] });
}
// Vela latina: l'antenna va da low = [y, z] (a prua, in basso) a high; foot = [y, z] della bugna. Gonfia dalla parte di s.
function lateen(m, bone, low, high, foot, belly, { strips = 9, rows = 8, mark = k => k % 3 === 1, colors = [W, LINEN], s = 1 } = {}) {
  const yard = u => [lerp(high[0], low[0], u) - 0.35 * Math.sin(u * Math.PI), lerp(high[1], low[1], u)];
  rib(m, Array.from({ length: 7 }, (_, k) => yard(k / 6)), [0.055, 0.08], [0.055, 0.08], SPAR, {}, 6, s * 0.2, bone);
  for (let k = 0; k < strips; k++) m.add(bone, sheet((u, v) => {
    const q = (k + u) / strips, [ty, tz] = yard(q), fy = lerp(foot[0], low[0] - 0.25, q ** 1.15), fz = lerp(foot[1], low[1], q);
    return [s * (0.22 + belly * Math.sin(v * Math.PI * 0.88 + 0.06) * Math.sin(Math.min(1, q * 0.92 + 0.12) * Math.PI) ** 0.8), lerp(ty - 0.04, fy, v), lerp(tz, fz, v)];
  }, 2, rows), mark(k) ? W : colors[k % colors.length], { mat: mark(k) ? MARK : 0, flex: 0.012 });
}
// Fiocco: triangolo fra lo strallo a → b e la bugna c, punti [y, z]
const jib = (m, bone, a, b, c, belly) => m.add(bone, sheet((u, v) => { const y = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u); return [0.06 + belly * Math.sin(v * Math.PI) * Math.sin(u * Math.PI), lerp(y, c[0], v), lerp(z, c[1], v)]; }, 7, 6), LINEN, { flex: 0.012 });

// Una vela di taglio (latina, randa, fiocco) nelle due versioni, gonfia verso +x e verso −x: si mostra solo quella sottovento.
// draw(bone, s) la disegna, con la pancia dalla parte di s; swing = quanto si apre sottovento, in radianti
function fore(ship, z, swing, draw) { for (const s of [1, -1]) { const bone = ship.next++; ship.sails.push({ bone, lee: s, swing, z }); draw(bone, s); } }

// Un ordine di remi sui due fianchi: scalmi a (x(z), y, z0 + k·step); long = m fuori dallo scalmo. s = +1 il lato a +x
function oarage(m, ship, { x, y, z0, step, n, long, bank = 0 }) {
  for (const s of [1, -1]) for (let k = 0; k < n; k++) {
    const bone = ship.next++, z = z0 + k * step;
    m.add(bone, bar([-s * 0.35, 0, 0], [s * (long - 1.1), 0, 0], 0.045, 0.036, 5), PALE); m.add(bone, loft([[long - 1.15, 0.03, 0.03], [long - 0.85, 0.02, 0.13], [long, 0.018, 0.15]], 6, "z"), BLADE, { ry: s * Math.PI / 2 });
    ship.oars.push({ bone, s, x: x(z), y, z, k, bank, long });
  }
}
// Scudi in fila sulla murata: alternati, colore pieno e colore scuro
function shields(m, h, zs, y, { round = false, size = 0.36, out = 0.12 } = {}) {
  zs.forEach((z, k) => twice(m, () => {
    const x = h.X(y(z), z) + out;
    if (round) m.add(H, loft([[0, size, size], [0.07, size * 0.72, size * 0.72], [0.12, size * 0.12, size * 0.12]], 12, "z"), W, { mat: k % 2 ? TRIM : MARK, gloss: 0.15, ry: Math.PI / 2, at: [x, y(z), z] });
    else m.add(H, sheet((u, v) => { const q = (u - 0.5) * 2, w = size * (v < 0.4 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - 0.4) / 0.6) ** 2))); return [x + 0.08 * (1 - q * q), y(z) + size * 1.35 * (0.5 - v) * 2, z - q * w]; }, 4, 6), W, { mat: k % 2 ? TRIM : MARK, gloss: 0.15 });
    m.add(H, ball(0.06, 0.06, 0.06, 6, 4), round ? BRONZE : GOLD, { at: [x + (round ? 0.12 : 0.1), y(z) + (round ? 0 : 0.1), z], gloss: 1 });
  }));
}
// Remi-timone ai due lati della poppa
const rudders = (m, x, y, z) => twice(m, () => { m.add(H, bar([x * 0.8, y + 1.1, z + 0.5], [x + 0.25, -0.35, z - 1], 0.06, 0.07), OAK); m.add(H, box(0.06, 1.35, 0.42), OAK, { at: [x + 0.25, -0.25, z - 0.95], rx: 0.62 }); });
const fresh = type => ({ type, half: HULL[type][0], wide: HULL[type][1], next: 1, oars: [], sails: [], flags: [], guns: [], turrets: [], tubes: null, funnels: [], blocks: [], rigging: [], tall: 0 });
// Il tratto di ponte [z, z] senza quelli presi dalle sartie: [[z, z], …]
const clear = (ship, from, to) => ship.rigging.reduce((free, [a, b]) => free.flatMap(([p, q]) => [[p, Math.min(q, a)], [Math.max(p, b), q]].filter(([u, v]) => v - u > 0.5)), [[from, to]]);
const many = (n, a, b) => Array.from({ length: n }, (_, k) => lerp(a, b, n > 1 ? k / (n - 1) : 0));

// --- a remi
// Trireme e quinquereme: scafo sottile col rostro di bronzo a tre lame, tre ordini di remi, poppa ricurva, occhi a prua. La trireme ha
// la vela quadra a mezza nave; la quinquereme è più alta e larga, coperta, con la murata chiusa e la piccola vela di prua.
function antique(type, fine) {
  const big = type === T.QUINQUEREME, ship = fresh(type), L = ship.half, k = big ? 1.16 : 1, h = shell(type, { low: -0.9, belly: 1.3 * k, full: 0.55, bow: 3, stern: 2.8, stem: 0.1, counter: 0.12, inset: 0.42 });
  const deckY = 1.72 * k, up = z => 0.55 * smooth(0.55, 1, z / L) + 0.8 * smooth(0.5, 1, -z / L), deck = z => deckY + up(z) * 0.55, rail = z => deckY + (big ? 0.5 : 0.12) + up(z);
  const lows = -7.6 * L / 11, n = big ? 10 : 11, step = 1.36 * L / 11, zs = many(n, lows, lows + (n - 1) * step), box0 = z => h.X(deckY - 0.25, z) + 0.42 * smooth(L, 0.72 * L, Math.abs(z));
  const mastBone = ship.next++;
  const m = new Model(200);
  // fasciame: pece in basso, minio, legno, fascia della potenza sulla cassa dei remi
  strake(m, h, -L, L, flat(-0.9), flat(0.42), TAR, {}, 0, 26, 3); strake(m, h, -L, L, flat(0.4), flat(0.52), "#8c3d2a", {}, 0.02); strake(m, h, -L, L, flat(0.52), z => deckY - 0.52 + up(z) * 0.6, OAK, {}, 0, 26, 2);
  strake(m, h, -L, L, z => deckY - 0.54 + up(z) * 0.6, rail, W, { mat: MARK }, 0.01); cap(m, h, -L, L, rail, GOLD, 0.1, { gloss: 0.4 });
  if (!big) strake(m, h, -L, L, z => 0.84 + up(z) * 0.4, z => 1.13 + up(z) * 0.5, W, { mat: MARK }, 0.012);
  // cassa dei remi: sporge dal fianco e porta l'ordine più alto
  const a = -0.78 * L, b = 0.78 * L, y0 = deckY - 0.5, y1 = deckY - 0.08;
  twice(m, () => {
    m.add(H, sheet((u, v) => { const z = lerp(a, b, u); return [box0(z), lerp(y0, y1, v), z]; }, 22, 1), W, { mat: MARK });
    for (const [y, c] of [[y0, GOLD], [y1, GOLD]]) m.add(H, sheet((u, v) => { const z = lerp(a, b, u), q = v * Math.PI * 2; return [box0(z) + 0.04 * Math.cos(q), y + 0.04 * Math.sin(q), z]; }, 22, 5), c, { gloss: 0.4 });
    m.add(H, sheet((u, v) => { const z = lerp(a, b, u); return [lerp(box0(z), h.X(deckY, z) - 0.05, v), y1, z]; }, 22, 1), PLANKS[1]); m.add(H, sheet((u, v) => { const z = lerp(a, b, u); return [lerp(h.X(y0 - 0.25, z), box0(z), v), lerp(y0 - 0.3, y0, v), z]; }, 22, 1), BROWN);
    for (const z of zs) m.add(H, box(0.05, 0.2, 0.3), DARK, { at: [box0(z) + 0.01, (y0 + y1) / 2, z] });
  });
  for (const [y, off] of [[0.68, 0.45], [0.98 * k, 0.9]]) for (const z of zs) patch(m, h, y, z + off - 0.45, 0.1, 0.13, DARK, {}, 0.015, 7);
  // coperta, e quella rialzata a poppa
  planks(m, h, -L + 0.6, L - 0.5, deck, { n: 8 }); m.add(H, box(0.5, 0.06, L * 1.25), "#8a5d36", { at: [0, deckY + 0.03, -0.4] });
  if (big) shields(m, h, many(10, -0.66 * L, 0.7 * L), z => rail(z) - 0.12, { round: true, out: 0.06, size: 0.34 });
  else { twice(m, () => { for (const z of many(9, -0.7 * L, 0.7 * L)) m.add(H, bar([h.X(deck(z), z) - 0.02, deck(z), z], [h.X(deck(z), z) - 0.02, deck(z) + 0.55, z], 0.03, 0.025, 5), OAK); }); strake(m, h, -0.7 * L, 0.7 * L, z => deck(z) + 0.52, z => deck(z) + 0.6, OAK, {}, -0.02); shields(m, h, many(7, -0.6 * L, 0.6 * L), z => deck(z) + 0.4, { round: true, out: 0.02, size: 0.32 }); }
  // rostro: tre lame di bronzo sulla linea d'acqua, col rostro minore sopra
  const tip = L + 1.55;
  m.add(H, loft([[L - 1.6, 0.3, 0.42, 0, 0.12], [L - 0.2, 0.2, 0.34, 0, 0.15], [L + 0.9, 0.12, 0.26, 0, 0.16], [tip, 0.09, 0.25, 0, 0.16]], 9, "z"), BRONZE, { gloss: 0.8 });
  for (const y of [-0.06, 0.16, 0.38]) m.add(H, loft([[L + 0.1, 0.05, 0.03, 0, y], [L + 0.9, 0.27, 0.035, 0, y], [tip + 0.08, 0.3, 0.02, 0, y]], 8, "z"), "#cf9f55", { gloss: 1 });
  m.add(H, loft([[L - 0.7, 0.16, 0.12, 0, 1.15], [L + 0.75, 0.05, 0.08, 0, 1.2]], 7, "z"), BRONZE, { gloss: 0.8 });
  rib(m, bend([0.1, L - 0.15], [1.6, L + 0.35], [deckY + 1.45, L + 0.1], 8), [0.12, 0.08], [0.2, 0.12], BROWN); rib(m, bend([deckY + 1.4, L + 0.1], [deckY + 2, L + 0.25], [deckY + 1.95, L - 0.55], 7), [0.08, 0.05], [0.12, 0.07], GOLD, { gloss: 0.4 });
  // occhio
  patch(m, h, 1.02, L - 1.75, 0.26, 0.46, "#f1ead8", {}, 0.03, 14); patch(m, h, 1.02, L - 1.68, 0.17, 0.17, "#8c3d2a", {}, 0.045, 10); patch(m, h, 1.02, L - 1.68, 0.09, 0.09, DARK, {}, 0.055, 8);
  // poppa: il ventaglio di assi ricurve
  rib(m, bend([0, -L + 0.2], [1.4, -L - 0.5], [deckY + 1.4, -L - 0.35], 8), [0.12, 0.09], [0.22, 0.14], BROWN);
  for (const [q, x] of [[0, 0], [0.32, -0.14], [0.32, 0.14], [0.6, 0]]) rib(m, bend([deckY + 1.3, -L - 0.35], [deckY + 3.1 - q, -L - 0.7 + q * 0.5], [deckY + 2.9 - q * 0.6, -L + 1.5 - q], fine ? 9 : 6), [0.06, 0.035], [0.1, 0.05], q ? "#a5713f" : GOLD, { gloss: q ? 0 : 0.4 }, 6, x);
  rudders(m, 1.25 * k, deckY, -L + 2);
  for (const s of [-1, 1]) m.add(H, bar([s * 0.55, deck(-L * 0.78), -L * 0.8], [s * 0.55, deck(-L * 0.78) + 0.75, -L * 0.84], 0.04), OAK); m.add(H, box(1.3, 0.08, 0.5), OAK, { at: [0, deck(-L * 0.78) + 0.42, -L * 0.8] });
  if (big) {
    // la piccola vela di prua, su un albero inclinato in avanti
    const z = L * 0.62, y = deck(z); m.add(H, bar([0, y - 0.3, z], [0, 7.6, z + 1.7], 0.13, 0.08, 7), SPAR); ship.sails.push({ bone: mastBone, z: z + 1.15 });
    square(m, mastBone, 6.5, 3.6, 2.5, 2.35, 0.75, { stripe: q => q % 2 === 1, rows: fine ? 6 : 4 });
    twice(m, () => m.add(H, bar([h.X(y, z - 1.5), y, z - 1.5], [0, 7.5, z + 1.65], 0.02, 0.016, 4), ROPE)); ship.blocks.push([0, z, 0.36], [0, z + 0.35, 0.36]); ship.tall = 7.6;
  } else {
    const z = 0.7; m.add(H, bar([0, deckY - 0.4, z], [0, 8.4, z], 0.15, 0.08, 8), SPAR); ship.sails.push({ bone: mastBone, z });
    square(m, mastBone, 7.4, 4.3, 3, 2.85, 0.8, { stripe: q => q % 2 === 1, rows: fine ? 6 : 4 });
    twice(m, () => { for (const dz of [-1.8, 1.8]) m.add(H, bar([h.X(deckY, z + dz) - 0.05, deckY, z + dz], [0, 8.1, z], 0.02, 0.016, 4), ROPE); }); ship.blocks.push([0, z, 0.36]); ship.tall = 8.4;
  }
  flag(m, ship, [0, deckY + 4.6, -L * 0.88], 2.4, 1.5, [0, deck(-L * 0.88), -L * 0.88], fine);
  oarage(m, ship, { x: z => box0(z) - 0.02, y: (y0 + y1) / 2, z0: zs[0], step, n, long: 4.1, bank: 0 });
  oarage(m, ship, { x: z => h.X(0.98 * k, z), y: 0.98 * k, z0: zs[0] + 0.45, step, n, long: 3.9, bank: 1 });
  oarage(m, ship, { x: z => h.X(0.68, z), y: 0.68, z0: zs[0], step, n, long: 3.5, bank: 2 });
  return Object.assign(ship, { model: m, beam: beamOf(h, z => (Math.abs(z) < b ? box0(z) : 0)), deck, edge: z => h.X(deck(z), z) - 0.02, walk: [-L * 0.74, L * 0.8], ram: tip, reach: 1.1 });
}

// Dromone: due ordini di remi, due vele latine, sperone sopra il pelo dell'acqua, palco di prua con parapetto, scudi alla murata
function dromon(type, fine) {
  const ship = fresh(type), L = ship.half, h = shell(type, { low: -0.9, belly: 1.2, full: 0.55, bow: 3, stern: 3, stem: 0.12, counter: 0.16, inset: 0.15 }), m = new Model(200);
  const up = z => 0.6 * Math.max(0, z / L) ** 3 + 1.5 * Math.max(0, -z / L) ** 3, deck = z => 1.4 + up(z) * 0.4, rail = z => 1.95 + up(z), n = 10, zs = many(n, -7, 5.9), step = zs[1] - zs[0];
  strake(m, h, -L, L, flat(-0.9), flat(0.4), TAR, {}, 0, 26, 3); strake(m, h, -L, L, flat(0.38), z => 1.05 + up(z) * 0.5, BROWN, {}, 0, 26, 2); strake(m, h, -L, L, z => 1.03 + up(z) * 0.5, z => 1.18 + up(z) * 0.55, GOLD, { gloss: 0.3 }, 0.05);
  strake(m, h, -L, L, z => 1.18 + up(z) * 0.55, z => 1.62 + up(z) * 0.8, W, { mat: MARK }, 0.01); strake(m, h, -L, L, z => 1.6 + up(z) * 0.8, rail, OAK, {}, 0.03); cap(m, h, -L, L, rail, PALE, 0.14);
  planks(m, h, -L + 0.5, L - 0.5, deck, { n: 9 }); m.add(H, box(0.6, 0.08, 12), "#8a5d36", { at: [0, 1.45, -0.5] });
  for (const z of zs) patch(m, h, 0.72, z, 0.11, 0.14, DARK, {}, 0.015, 7);
  shields(m, h, many(11, -7.6, 6.6), z => rail(z) - 0.08, { round: true, size: 0.36, out: 0.08 });
  // sperone, dritto di prua e dritto di poppa ricurvi
  m.add(H, loft([[L - 1.4, 0.18, 0.22, 0, 0.75], [L + 0.8, 0.12, 0.14, 0, 0.85], [L + 1.9, 0.05, 0.06, 0, 0.95]], 8, "z"), OAK); m.add(H, loft([[L + 1.1, 0.13, 0.13, 0, 0.88], [L + 2.05, 0.02, 0.02, 0, 0.97]], 8, "z"), IRON, { gloss: 0.8 });
  rib(m, bend([0, L - 0.2], [1.8, L + 0.4], [3.5, L + 0.7], 7), [0.12, 0.08], [0.2, 0.1], BROWN);
  rib(m, bend([0, -L + 0.2], [2.6, -L - 0.7], [4.3, -L - 0.6], 8), [0.12, 0.08], [0.2, 0.12], BROWN); twice(m, () => rib(m, bend([3.3, -L + 0.1], [4.6, -L - 0.5], [4.9, -L + 0.9], 7), [0.06, 0.04], [0.09, 0.05], "#a5713f", {}, 6, 0.4));
  // palco di prua
  for (const [x, y, z, dx, dy, dz] of [[0, 2.35, 8.1, 1.9, 0.12, 2.3], [0, 2.75, 9.2, 1.9, 0.7, 0.08]]) m.add(H, box(dx, dy, dz), OAK, { at: [x, y, z] });
  twice(m, () => { m.add(H, box(0.08, 0.7, 2.3), TAN, { at: [0.95, 2.75, 8.1] }); for (const z of [7.05, 9.15]) m.add(H, bar([0.9, 1.4, z], [0.9, 3.15, z], 0.07), BROWN); for (const z of [7.3, 8.1, 8.9]) m.add(H, box(0.1, 0.24, 0.36), TAN, { at: [0.95, 3.2, z] }); });
  // riparo di poppa: archi e telo
  for (let k = 0; k < 6; k++) m.add(H, sheet((u, v) => { const q = ((k + u) / 6 - 0.5) * Math.PI; return [1.35 * Math.sin(q), deck(-8) + 1.35 + 0.95 * Math.cos(q), -7.1 - v * 2.7]; }, 2, 3), k % 2 ? W : LINEN, { mat: k % 2 ? MARK : 0, flex: 0.015 });
  twice(m, () => { for (const z of [-7.2, -9.7]) m.add(H, bar([1.35, deck(-8), z], [1.35, deck(-8) + 1.4, z], 0.05), OAK); }); rudders(m, 1.5, 1.7, -L + 1.9);
  for (const [z, top, low, high, foot] of [[3.4, 9, [2.9, 5.1], [9.6, -4.6], [2.95, -3.9]], [-3.9, 7.6, [2.7, 3.9], [7.9, -3.6], [2.9, -3.1]]]) {
    m.add(H, bar([0, 0.9, z], [0, top, z + 0.35], 0.16, 0.09, 8), SPAR); ship.blocks.push([0, z, 0.4]);
    fore(ship, z, 0.24, (bone, s) => lateen(m, bone, low, high, foot, 1, { mark: q => q === 3 || q === 4, colors: [LINEN, LINEN2], strips: fine ? 9 : 7, rows: fine ? 8 : 5, s })); shroud(m, z + 0.6, 1.9, h.X(1.6, z), top - 0.2, 3, 0.9);
  }
  flag(m, ship, [0, 6, -L + 0.2], 2.1, 1.3, [0, 2.6, -L + 0.2], fine);
  oarage(m, ship, { x: z => h.X(1.4, z) + 0.05, y: 1.36, z0: zs[0], step, n, long: 4.4, bank: 0 }); oarage(m, ship, { x: z => h.X(0.72, z), y: 0.72, z0: zs[0], step, n, long: 3.7, bank: 1 });
  ship.tall = 9.6;
  return Object.assign(ship, { model: m, beam: beamOf(h), deck, edge: z => h.X(deck(z), z) - 0.02, walk: [-L * 0.6, 6.7], ram: L + 2.05, reach: 0.9 });
}

// Galea: scafo sottile col lungo sperone, remi a coppie sul posticcio, una vela latina, tenda a poppa, scudi alla murata
function galley(type, fine) {
  const ship = fresh(type), L = ship.half, h = shell(type, { low: -0.9, belly: 1.15, full: 0.55, bow: 3.2, stern: 3.2, stem: 0.1, counter: 0.14 }), m = new Model(200);
  const up = z => 0.75 * Math.max(0, z / L) ** 3 + 1.5 * Math.max(0, -z / L) ** 3, deck = z => 1.2 + 0.4 * Math.max(0, z / L) ** 3 + 0.55 * Math.max(0, -z / L) ** 3, rail = z => 1.64 + up(z), pairs = 8, zs = many(pairs, -6.6, 5.2), step = zs[1] - zs[0];
  strake(m, h, -L, L, flat(-0.9), flat(0.34), TAR, {}, 0, 26, 3);
  for (const [a, b, color, o, out] of [[0.32, 0.56, BROWN, {}, 0.01], [0.55, 0.82, OAK, {}, 0.02], [0.81, 1.1, TAN, {}, 0.03], [1.08, 1.42, W, { mat: MARK }, 0.045]]) strake(m, h, -L, L, z => a + up(z) * a * 0.6, z => b + up(z) * b * 0.6, color, o, out);
  strake(m, h, -L, L, z => 1.4 + up(z) * 0.84, rail, OAK, {}, 0.05); cap(m, h, -L, L, rail, GOLD, 0.16, { gloss: 0.4 });
  planks(m, h, -L + 0.35, L - 0.35, deck, { n: 10, nu: 14 }); m.add(H, box(0.6, 0.12, 13), "#8a5d36", { at: [0, 1.24, -0.5] }); for (const z of [-5, -2.2, 4.2]) m.add(H, box(0.44, 0.05, 0.7), DARK, { at: [0, 1.31, z] });
  // sperone e palmetta di ferro
  m.add(H, loft([[L - 1.2, 0.17, 0.2, 0, 1.55], [L + 1.2, 0.1, 0.12, 0, 1.72], [L + 2.5, 0.05, 0.06, 0, 1.86]], 7, "z"), OAK); m.add(H, loft([[L + 2.1, 0.09, 0.1, 0, 1.83], [L + 2.8, 0.012, 0.012, 0, 1.92]], 7, "z"), "#8d949b", { gloss: 1 }); rib(m, bend([0, L - 0.15], [1.4, L + 0.25], [2.6, L + 0.15], 6), 0.1, [0.18, 0.1], BROWN);
  // posticcio: il telaio che porta gli scalmi
  twice(m, () => {
    m.add(H, bar([2.55, 1.3, zs[0] - 0.7], [2.55, 1.3, zs[pairs - 1] + 0.9], 0.08), PALE); for (const z of [zs[0] - 0.7, zs[pairs - 1] + 0.9]) m.add(H, bar([h.X(1.2, z) - 0.1, 1.25, z], [2.55, 1.3, z], 0.07), PALE);
    for (const z of zs) { m.add(H, bar([h.X(0.95, z) - 0.05, 0.92, z + 0.2], [2.55, 1.28, z + 0.2], 0.05, 0.05, 5), OAK); for (const d of [0, 0.4]) m.add(H, bar([2.55, 1.3, z + d + 0.1], [2.55, 1.52, z + d + 0.1], 0.025, 0.025, 4), OAK); }
  });
  shields(m, h, many(9, -6, 6.2), z => rail(z) - 0.05, { size: 0.34, out: 0.13 });
  // poppa: tenda a strisce, dritto ricurvo, timoni
  for (let k = 0; k < 8; k++) m.add(H, sheet((u, v) => { const a = ((k + u) / 8 - 0.5) * Math.PI; return [1.5 * Math.sin(a), 2.85 + 1.0 * Math.cos(a), -6.9 - v * 3.2]; }, 2, 4), W, { mat: k % 2 ? TRIM : MARK, flex: 0.02 });
  twice(m, () => { for (const z of [-7, -8.5, -10]) m.add(H, bar([1.46, 1.4, z], [1.46, 2.95, z], 0.045), GOLD, { gloss: 0.5 }); }); rudders(m, 1.45, 1.8, -L + 1.9);
  rib(m, bend([0, -L + 0.15], [2.4, -L - 0.75], [4.4, -L - 0.35], 8), [0.12, 0.06], [0.2, 0.1], OAK); m.add(H, ball(0.13, 0.17, 0.13, 7, 5), GOLD, { at: [0, 4.5, -L - 0.3], gloss: 1 });
  // albero e vela
  const z = 1.6; m.add(H, bar([0, 0.9, z], [0, 10.2, z + 0.3], 0.18, 0.09, 8), SPAR); m.add(H, loft([[9.2, 0.24, 0.24], [9.75, 0.34, 0.34]], 9), OAK, { at: [0, 0, z + 0.28] }); ship.blocks.push([0, z, 0.42]);
  fore(ship, z, 0.24, (bone, s) => lateen(m, bone, [3.4, 6], [11.6, -5.6], [3.3, -5.2], 1.15, { strips: fine ? 11 : 9, rows: fine ? 9 : 5, mark: q => q % 3 === 1, s })); shroud(m, z + 0.75, 1.6, h.X(1.5, z), 9.6, 4, 0.8);
  flag(m, ship, [0, 6.3, -L + 0.1], 2.4, 1.5, [0, 2.6, -L + 0.1], fine); flag(m, ship, [0, 11.4, z + 0.33], 2.2, 0.5, [0, 10.1, z + 0.3], fine);
  for (const d of [0, 0.4]) oarage(m, ship, { x: () => 2.55, y: 1.36, z0: zs[0] + d, step, n: pairs, long: 4.6 - d * 0.7, bank: 0 });
  ship.tall = 11.6;
  return Object.assign(ship, { model: m, beam: beamOf(h, z => (z > zs[0] - 0.8 && z < zs[pairs - 1] + 1 ? 2.6 : 0)), deck, edge: z => h.X(deck(z), z) - 0.02, walk: [-6.4, 8.8], ram: L + 2.8, reach: 1.9 });
}

// --- a vela
// Un portello coi due stipiti, lo sportello alzato e la bocca del pezzo; mette il pezzo fra quelli della nave
function port(m, h, ship, y, z, s = 0.23, lid = "#7c2f22", out = 0) {
  const x = h.X(y, z) + out;
  twice(m, () => { m.add(H, box(0.05, s * 2, s * 2.1), DARK, { at: [x + 0.015, y, z] }); m.add(H, box(0.34, 0.05, s * 2.1), lid, { at: [x + 0.17, y + s + 0.1, z], rz: 0.35 }); m.add(H, bar([x - 0.1, y - 0.03, z], [x + 0.52, y - 0.03, z], 0.1, 0.075, 7), "#2a2c2f", { gloss: 0.5 }); m.add(H, bar([x + 0.46, y - 0.03, z], [x + 0.56, y - 0.03, z], 0.098, 0.098, 7), "#2a2c2f", { gloss: 0.5 }); });
  ship.guns.push([x + 0.6, y, z]);
}
// Finestre di poppa: una fila sullo specchio, alla quota y
const lights = (m, h, y, n, tall = 0.42) => { const x = h.X(y, -h.half) * 0.8; for (const p of many(n, -x, x)) { const z = -h.half + h.lean(y, -h.half); m.add(H, box(x * 1.55 / n, tall, 0.06), GOLD, { at: [p, y, z - 0.01] }); m.add(H, box(x * 1.2 / n, tall * 0.74, 0.08), GLASS, { at: [p, y, z - 0.02], gloss: 1.2 }); } };
const lantern = (m, y, z) => { m.add(H, bar([0, y - 0.6, z + 0.25], [0, y, z], 0.03), GOLD); m.add(H, loft([[0, 0.09, 0.09], [0.1, 0.17, 0.17], [0.42, 0.2, 0.2], [0.55, 0.05, 0.05]], 8), GOLD, { at: [0, y, z], gloss: 0.8 }); };
const stairs = (m, x, y0, y1, z0, z1) => { for (let k = 0; k < 6; k++) m.add(H, box(0.7, 0.06, 0.24), PLANKS[2], { at: [x, lerp(y0, y1, (k + 0.6) / 6), lerp(z0, z1, k / 6)] }); };
// Un albero a vele quadre: tops = [[quota del pennone, piede della vela, mezza larghezza in alto, in basso, pancia]…]; course = quota e mezza larghezza del trevo raccolto
function tree(m, ship, h, { z, foot, top, r = 0.2, course, tops, crow, fine }) {
  const bone = ship.next++; ship.sails.push({ bone, z });
  m.add(H, bar([0, foot, z], [0, crow, z], r, r * 0.8, 9), SPAR); m.add(H, bar([0, crow - 0.4, z + 0.14], [0, top, z + 0.14], r * 0.62, r * 0.25, 7), SPAR); m.add(H, loft([[crow - 0.16, 0.34, 0.34], [crow, 0.62, 0.56], [crow + 0.05, 0.62, 0.56]], 10), OAK, { at: [0, 0, z] });
  if (course) brailed(m, bone, course[0], course[1], 0.62);
  for (const [yh, yf, wh, wf, belly] of tops) square(m, bone, yh, yf, wh, wf, belly, { strips: fine ? 7 : 5, rows: fine ? 6 : 4 });
  const y0 = foot + 0.75, x = h.X(y0, z - 0.8) + 0.12; shroud(m, z, y0, x, crow, 4, 0.5); if (fine) ratlines(m, z, y0, x, crow, 4, 0.5, 9); twice(m, () => { for (const dz of [-0.35, 0]) m.add(H, bar([0.55, crow, z + dz], [0.05, top - 1.4, z + 0.12], 0.014, 0.012, 3), ROPE); m.add(H, bar([h.X(y0, z - 2.6), y0, z - 2.6], [0.05, top - 0.9, z + 0.1], 0.014, 0.012, 3), ROPE); });
  ship.blocks.push([0, z, 0.45]); ship.rigging.push([z - 2.95, z - 2.25], [z - 2.2, z]); ship.tall = Math.max(ship.tall, top);
}
// Lo specchio e le gallerie di poppa: fasce, finestre, fregi
function sternwork(m, h, y0, y1, rows) {
  const z = -h.half; m.add(H, sheet((u, v) => { const y = lerp(-0.6, y1, v); return [(u - 0.5) * 2 * h.X(y, z), y, z + h.lean(y, z)]; }, 6, 10), (x, y) => (y < y0 ? TAR : BROWN));
  m.add(H, sheet((u, v) => { const y = lerp(rows[0][0] - 0.95, rows[0][0] - 0.46, v); return [(u - 0.5) * 2 * h.X(y, z), y, z + h.lean(y, z) - 0.02]; }, 6, 2), W, { mat: MARK });
  for (const [y, n] of rows) { lights(m, h, y, n); twice(m, () => { for (const d of [-0.42, 0.4]) m.add(H, sheet((u, v) => { const w = u * (h.X(y + d, z) + 0.05); return [w, y + d + (v - 0.5) * 0.12, z + h.lean(y + d, z) - 0.05]; }, 3, 1), GOLD, { gloss: 0.4 }); }); }
  m.add(H, sheet((u, v) => { const s = (u - 0.5) * 2, w = h.X(y1, z) + 0.05; return [s * w, y1 - 0.05 + v * (0.12 + 0.38 * Math.cos(s * Math.PI / 2)), z + h.lean(y1, z) - 0.02]; }, 12, 1), W, { mat: MARK });
  m.add(H, sheet((u, v) => { const s = (u - 0.5) * 2, w = h.X(y1, z) + 0.08; return [s * w, y1 + 0.05 + 0.38 * Math.cos(s * Math.PI / 2) + v * 0.1, z + h.lean(y1, z) - 0.05]; }, 12, 1), GOLD, { gloss: 0.5 });
  m.add(H, box(0.14, 2.4, 0.5), BROWN, { at: [0, 0.2, z - 0.25] });
}
// Tagliamare e bompresso
function beak(m, h, y, out, { sprit, thick = 0.1 }) {
  const L = h.half; rib(m, bend([-0.4, L - 0.5], [0.6, L + 0.5], [y + 0.15, L + out], 8), [0.13, 0.08], [0.45, 0.13], BROWN); twice(m, () => { for (const d of [0, 0.5]) m.add(H, bar([h.X(y + d, L - 1.6), y + d * 0.9, L - 1.4], [0.08, y + 0.15 + d * 0.25, L + out - 0.1], 0.06, 0.05, 5), d ? GOLD : TAN); });
  m.add(H, ball(0.14, 0.24, 0.2, 8, 6), GOLD, { at: [0, y + 0.28, L + out + 0.05], gloss: 0.8 }); m.add(H, bar([0, sprit[0][0], sprit[0][1]], [0, sprit[1][0], sprit[1][1]], thick * 1.6, thick * 0.8, 8), SPAR);
}

// Galeone: castelli alti a prua e a poppa, fianchi che rientrano, sperone, tre alberi con la mezzana latina
function galleon(type, fine) {
  const ship = fresh(type), L = ship.half, h = shell(type, { low: -1, belly: 1.0, full: 0.5, tumble: 0.085, bow: 3.4, stern: 3, square: 0.66, stem: 0.16, counter: 0.17 }), m = new Model(200);
  const sheer = z => 0.5 * (z / L) ** 2 + 0.5 * smooth(0, L, -z), waist = z => 1.95 + sheer(z) * 0.5, gun = z => 2.65 + sheer(z), F0 = 5, Q0 = -2.4, P0 = -7;
  const fore = z => 3.25 + sheer(z) * 0.5, quarter = z => 3.35 + sheer(z) * 0.55, poop = z => 4.45 + sheer(z) * 0.6, deck = z => (z > F0 ? fore(z) : z > Q0 ? waist(z) : z > P0 ? quarter(z) : poop(z));
  strake(m, h, -L, L, flat(-1), flat(0.35), TAR, {}, 0, 28, 3); strake(m, h, -L, L, flat(0.33), z => 1.05 + sheer(z) * 0.5, BROWN, {}, 0, 28, 2); strake(m, h, -L, L, z => 1.02 + sheer(z) * 0.5, z => 1.2 + sheer(z) * 0.55, TAR, {}, 0.07);
  strake(m, h, -L, L, z => 1.2 + sheer(z) * 0.55, z => 2.05 + sheer(z) * 0.8, OAK, {}, 0.01, 28, 2); strake(m, h, -L, L, z => 1.98 + sheer(z) * 0.8, z => 2.1 + sheer(z) * 0.82, TAR, {}, 0.07); strake(m, h, -L, L, z => 2.1 + sheer(z) * 0.82, gun, W, { mat: MARK }, 0.02); cap(m, h, -L, L, gun, GOLD, 0.18, { gloss: 0.3 });
  // castelli
  const ftop = z => fore(z) + 0.75, qtop = z => quarter(z) + 0.8, ptop = z => poop(z) + 0.7;
  strake(m, h, F0, L - 1.3, gun, ftop, TAN, {}, 0, 8); cap(m, h, F0, L - 1.3, ftop, GOLD, 0.16, { gloss: 0.3 }, 8); strake(m, h, F0, L - 1.3, z => fore(z) - 0.04, z => fore(z) + 0.1, TAR, {}, 0.05, 8);
  strake(m, h, -L, Q0, gun, qtop, TAN, {}, 0, 12); cap(m, h, P0, Q0, qtop, GOLD, 0.16, { gloss: 0.3 }, 8); strake(m, h, -L, Q0, z => quarter(z) - 0.04, z => quarter(z) + 0.1, TAR, {}, 0.05, 12);
  strake(m, h, -L, P0, qtop, ptop, W, { mat: MARK }, 0, 7); cap(m, h, -L, P0, ptop, GOLD, 0.16, { gloss: 0.3 }, 7);
  planks(m, h, Q0, F0, waist, { nu: 8 }); planks(m, h, F0, L - 1.3, fore, { nu: 6 }); planks(m, h, P0, Q0, quarter, { nu: 6 }); planks(m, h, -L, P0, poop, { nu: 5 });
  wall(m, h, F0, 1.9, fore(F0) + 0.02, TAN); wall(m, h, L - 1.3, 2.4, ftop(L - 1.3), OAK); wall(m, h, Q0, 1.9, quarter(Q0) + 0.02, TAN); wall(m, h, P0, 3.4, poop(P0) + 0.02, TAN);
  for (const [y, z, d] of [[2.55, F0, -0.03], [2.6, Q0, 0.03], [4.25, P0, 0.03]]) for (const x of [-0.85, 0.85]) m.add(H, box(0.55, 0.95, 0.08), BROWN, { at: [x, y, z + d] });
  stairs(m, 1.6, 1.95, 3.35, Q0 + 1.4, Q0); stairs(m, -1.6, 1.95, 3.35, Q0 + 1.4, Q0); m.add(H, box(1.5, 0.12, 2), BROWN, { at: [0, 2.05, 1.9] });
  sternwork(m, h, 1, ptop(-L), [[3.2, 5], [4.35, 4]]); lantern(m, ptop(-L) + 0.75, -L - 1.05);
  for (const z of many(6, -8.3, 6.8)) port(m, h, ship, 1.62 + sheer(z) * 0.65, z); for (const z of [-9, -5.2]) port(m, h, ship, 3.05 + sheer(z) * 0.75, z, 0.18);
  beak(m, h, 2.35, 1.9, { sprit: [[3.2, L - 1.8], [5.4, L + 3.2]] });
  tree(m, ship, h, { z: 6.4, foot: 2.6, top: 11.6, crow: 7.6, course: [7, 2.9], tops: [[10.3, 7.55, 1.7, 2.6, 0.75]], fine });
  tree(m, ship, h, { z: 0.4, foot: 1.6, top: 13.4, r: 0.24, crow: 8.4, course: [7.7, 3.4], tops: [[11.9, 8.35, 1.9, 3.05, 0.9]], fine });
  const z = -5.6; m.add(H, bar([0, 3, z], [0, 10.4, z], 0.17, 0.07, 8), SPAR); ship.blocks.push([0, z, 0.42]); ship.rigging.push([z - 1.9, z]); fore(ship, z, 0.24, (bone, s) => lateen(m, bone, [5.4, 2.6], [10.6, -4], [5.6, -3.7], 0.7, { strips: 7, rows: 6, mark: () => false, colors: [LINEN, LINEN2], s })); shroud(m, z, 4.2, h.X(4.2, z), 9, 3, 0.6);
  flag(m, ship, [0, 8.9, -L - 0.9], 3.8, 2.4, [0, 5.2, -L - 0.4], fine); flag(m, ship, [0, 14.6, 0.54], 2.8, 1.5, [0, 13.3, 0.54], fine); flag(m, ship, [0, 12.7, 6.54], 2.4, 1.3, [0, 11.5, 6.54], fine);
  return Object.assign(ship, { model: m, beam: beamOf(h), deck, edge: q => h.X(deck(q) + 0.4, q) - 0.1, walk: [-L + 0.8, L - 2], posts: [clear(ship, P0 + 0.5, Q0 - 0.4), clear(ship, Q0 + 0.6, F0 - 0.5), clear(ship, F0 + 0.4, L - 2)].flat() });
}

// Vascello: due ponti di pezzi, fasce chiare e scure, tre alberi a vele quadre con randa e fiocchi; i trevi sono raccolti, come in battaglia
function liner(type, fine) {
  const ship = fresh(type), L = ship.half, h = shell(type, { low: -1.1, belly: 1.1, full: 0.42, tumble: 0.07, bow: 4, stern: 3, square: 0.7, stem: 0.1, counter: 0.12 }), m = new Model(200), OCHRE = "#c08d43", OCHRE2 = "#b5813a";
  const sheer = z => 0.32 * (z / L) ** 2 + 0.25 * smooth(0, L, -z), waist = z => 2.75 + sheer(z) * 0.6, gun = z => 3.5 + sheer(z), F0 = 5.4, Q0 = -3.2, high = z => 3.65 + sheer(z) * 0.6, deck = z => (z > F0 || z < Q0 ? high(z) : waist(z)), top = z => high(z) + 0.72, a = z => 0.98 + sheer(z) * 0.7, b = z => 2.2 + sheer(z) * 0.85;
  strake(m, h, -L, L, flat(-1.1), flat(0.2), "#7b4a35", {}, 0, 28, 3); strake(m, h, -L, L, flat(0.18), z => a(z) - 0.36, DARK, {}, 0.02); strake(m, h, -L, L, z => a(z) - 0.38, z => a(z) + 0.38, OCHRE, {}, 0.03); strake(m, h, -L, L, z => a(z) + 0.36, z => b(z) - 0.36, DARK, {}, 0.07); strake(m, h, -L, L, z => b(z) - 0.38, z => b(z) + 0.38, OCHRE2, {}, 0.02);
  strake(m, h, -L, L, z => b(z) + 0.36, z => b(z) + 0.62, DARK, {}, 0.06); strake(m, h, -L, L, z => b(z) + 0.6, gun, W, { mat: MARK }, 0.01); cap(m, h, -L, L, gun, DARK, 0.18);
  strake(m, h, F0, L - 0.6, gun, top, W, { mat: MARK }, 0, 8); strake(m, h, -L, Q0, gun, top, W, { mat: MARK }, 0, 10); cap(m, h, F0, L - 0.6, top, GOLD, 0.16, { gloss: 0.3 }, 8); cap(m, h, -L, Q0, top, GOLD, 0.16, { gloss: 0.3 }, 10);
  planks(m, h, Q0, F0, waist, { nu: 8, colors: ["#b48a5a", "#a77d4e", "#ad8353"] }); planks(m, h, F0, L - 0.6, high, { nu: 6, colors: ["#b48a5a", "#a77d4e", "#ad8353"] }); planks(m, h, -L, Q0, high, { nu: 8, colors: ["#b48a5a", "#a77d4e", "#ad8353"] });
  wall(m, h, F0, 2.7, high(F0) + 0.02, TAN); wall(m, h, Q0, 2.7, high(Q0) + 0.02, TAN); wall(m, h, L - 0.6, 2.8, top(L - 0.6), DARK); for (const s of [-1, 1]) stairs(m, s * 1.7, 2.75, 3.65, Q0 + 0.9, Q0);
  // lance a mezza nave, sui loro calastrelli
  for (const x of [-0.75, 0.75]) { m.add(H, loft([[-1.9, 0.12, 0.1, x, 3.45], [-1.5, 0.38, 0.26, x, 3.3], [0.9, 0.42, 0.28, x, 3.28], [1.9, 0.06, 0.1, x, 3.5]], 8, "z"), "#d8cba8", { at: [0, 0, 2.6] }); m.add(H, box(0.62, 0.03, 2.9), BROWN, { at: [x, 3.55, 2.4] }); }
  sternwork(m, h, 0.8, top(-L), [[2.55, 6], [3.6, 6]]); lantern(m, top(-L) + 0.7, -L - 0.85);
  // gallerie di poppa sui fianchi: due piani di finestre, il fondo rastremato, il cielo con la cornice
  twice(m, () => {
    const face = (y, z) => h.X(y, z) + 0.3 * Math.min(1, (z + L) / 0.4, (-L + 2.7 - z) / 0.5) * smooth(1.7, 2.3, y), a = -L + 0.05, b = -L + 2.65, lean = (y, z) => z + h.lean(y, z);
    m.add(H, sheet((u, v) => { const y = lerp(1.7, 4, v), z = lerp(a, b, u); return [face(y, z) + 0.05, y, lean(y, z)]; }, 12, 5), BROWN); m.add(H, sheet((u, v) => { const z = lerp(a, b, u); return [lerp(face(4, z) + 0.05, h.X(4, z) - 0.05, v), 4 + v * 0.16, lean(4, z)]; }, 12, 1), DARK);
    for (const y of [2.22, 3.08, 3.95]) m.add(H, sheet((u, v) => { const z = lerp(a, b, u); return [face(y, z) + 0.08, y + v * 0.09, lean(y, z)]; }, 12, 1), GOLD, { gloss: 0.4 });
    for (const y of [2.66, 3.52]) for (const z of [-L + 0.75, -L + 1.3, -L + 1.85]) m.add(H, sheet((u, v) => { const q = z + (u - 0.5) * 0.4, w = y + (v - 0.5) * 0.52; return [face(w, q) + 0.075, w, lean(w, q)]; }, 2, 1), GLASS, { gloss: 1.2 });
  });
  for (const z of many(9, -8.6, 8.4)) port(m, h, ship, a(z), z, 0.22, OCHRE); for (const z of many(8, -7.6, 7.4)) port(m, h, ship, b(z), z, 0.2, OCHRE2);
  beak(m, h, 2.5, 1.5, { sprit: [[3.6, L - 1.5], [5.8, L + 3.4]] });
  tree(m, ship, h, { z: 7, foot: 3, top: 13.6, crow: 7.9, course: [7.4, 3], tops: [[10.6, 7.9, 2, 2.85, 0.85], [12.9, 10.8, 1.2, 1.9, 0.5]], fine });
  tree(m, ship, h, { z: 0.3, foot: 2.4, top: 15, r: 0.25, crow: 8.6, course: [8, 3.5], tops: [[11.7, 8.6, 2.3, 3.3, 1], [14.2, 11.9, 1.4, 2.2, 0.6]], fine });
  tree(m, ship, h, { z: -6.6, foot: 3.4, top: 12.4, r: 0.17, crow: 7.9, tops: [[10.6, 7.95, 1.6, 2.4, 0.7]], fine });
  // randa e fiocchi
  fore(ship, -6.75, 0.4, (gaff, s) => {
    m.add(gaff, bar([0.05, 7.1, -0.1], [0.05, 8.3, -3.2], 0.08, 0.05), SPAR); m.add(gaff, bar([0.05, 4.95, -0.1], [0.05, 5.25, -4.1], 0.08, 0.05), SPAR);
    for (let k = 0; k < 4; k++) m.add(gaff, sheet((u, v) => { const q = (k + u) / 4; return [0.05 + s * 0.5 * Math.sin(q * Math.PI) * Math.sin(v * Math.PI), lerp(lerp(7.05, 8.25, q), lerp(5.05, 5.3, q), v), lerp(-0.1 - 3 * q, -0.1 - 3.9 * q, v)]; }, 2, 5), k % 2 ? LINEN : LINEN2, { flex: 0.012 });
  });
  fore(ship, 0, 0, (jibs, s) => { jib(m, jibs, [5.7, L + 3.2], [11.4, 7.6], [5.1, 9.4], s * 0.7); jib(m, jibs, [4.9, L + 1.5], [8.9, 7.7], [4.9, 8.6], s * 0.5); });
  for (const [p, q] of [[[5.7, L + 3.2], [13.1, 7.2]], [[4.9, L + 1.5], [9, 7.2]], [[3.9, 6.9], [11.2, 0.5]], [[3.4, 0.4], [9.8, -6.4]]]) m.add(H, bar([0, ...p], [0, ...q], 0.016, 0.016, 3), ROPE);
  flag(m, ship, [0, 8.4, -L - 0.85], 3.9, 2.5, [0, 5, -L - 0.45], fine); flag(m, ship, [0, 16.1, 0.44], 2.7, 1.4, [0, 14.9, 0.44], fine); flag(m, ship, [0, 14.6, 7.14], 2.3, 1.2, [0, 13.5, 7.14], fine);
  return Object.assign(ship, { model: m, beam: beamOf(h), deck, edge: q => h.X(deck(q) + 0.4, q) - 0.1, walk: [-L + 0.8, L - 1.6], posts: [clear(ship, -L + 1, Q0 - 0.4), clear(ship, Q0 + 0.6, F0 - 0.5), clear(ship, F0 + 0.4, L - 1.8)].flat() });
}

// Fumaiolo inclinato con la fascia della potenza e il cappello scuro. at = [y del piede, z]
function funnel(m, ship, y, z, a, b, tall, { rake = 0.16, color = W, o = { mat: COAT }, seg = 14 } = {}) {
  const ring = (u, k = 1) => [y + tall * u, a * k, b * k, 0, z - rake * tall * u];
  m.add(H, loft([ring(0, 1.08), ring(0.05), ring(1)], seg), color, o); m.add(H, loft([ring(0.24, 1.04), ring(0.84, 1.04)], seg), W, { mat: MARK }); m.add(H, loft([ring(0.88, 1.03), ring(1.01, 1.03)], seg), LEAD); m.add(H, loft([ring(1.0, 0.86), ring(1.015, 0.86)], seg), "#0f0f10");
  ship.funnels.push([0, y + tall, z - rake * tall]);
}
// Lancia appesa alle sue gru
const boat = (m, x, y, z, long = 1.3, color = "#d9d4c4", o = {}) => twice(m, () => {
  m.add(H, loft([[-long, 0.05, 0.08, 0, 0.06], [-long * 0.7, 0.24, 0.2], [long * 0.6, 0.25, 0.2], [long, 0.03, 0.08, 0, 0.1]], 8, "z"), color, { ...o, at: [x, y, z] });
  m.add(H, box(0.36, 0.02, long * 1.5), BROWN, { at: [x, y + 0.17, z] });
  for (const d of [-0.75, 0.75]) rib(m, bend([y - 0.75, z + d * long], [y + 0.8, z + d * long], [y + 0.75, z + d * long * 0.96], 5), 0.03, 0.03, LEAD, {}, 5, x - 0.32);
});

// Corazzata dell'Ottocento: scafo di ferro, grigio o nero, col rostro, batteria sui fianchi, fumaiolo, tre alberi con le vele serrate
function ironclad(type, fine) {
  const ship = fresh(type), L = ship.half, h = shell(type, { low: -1.2, belly: 0.9, full: 0.4, tumble: 0.03, bow: 3.4, stern: 3.2, stem: -0.42, counter: 0.1 }), m = new Model(200), PAINTED = { mat: COAT, gloss: 0.25 }, BLACK = "#ececec", PLATE = "#ffffff";
  const sheer = z => 0.3 * (z / L) ** 2, deck = z => 2.05 + sheer(z) * 0.7, gun = z => 2.75 + sheer(z), y = z => 1.42 + sheer(z) * 0.5;
  strake(m, h, -L, L, flat(-1.2), flat(0.22), "#6e3a2c", {}, 0, 28, 4); strake(m, h, -L, L, flat(0.2), flat(0.3), "#d9d4c6", {}, 0.02); strake(m, h, -L, L, flat(0.3), z => y(z) - 0.42, BLACK, PAINTED, 0.01); strake(m, h, -L * 0.72, L * 0.72, z => y(z) - 0.44, z => y(z) + 0.46, PLATE, PAINTED, 0.06, 20); strake(m, h, -L, L, z => y(z) - 0.44, z => y(z) + 0.46, BLACK, PAINTED, 0.01);
  strake(m, h, -L, L, z => y(z) + 0.46, z => y(z) + 0.54, "#d9d4c6", {}, 0.05); strake(m, h, -L, L, z => y(z) + 0.54, z => gun(z) - 0.12, W, { mat: MARK }, 0.03);
  strake(m, h, -L, L, z => gun(z) - 0.12, gun, BLACK, PAINTED, 0.035); cap(m, h, -L, L, gun, SPAR, 0.2);
  // giunti delle piastre
  if (fine) twice(m, () => { for (const z of many(13, -L * 0.7, L * 0.7)) m.add(H, sheet((u, v) => { const q = z + (u - 0.5) * 0.05, c = y(z) - 0.42 + v * 0.86; return [h.X(c, q) + 0.075, c, q]; }, 1, 2), "#17191b"); });
  // rostro
  m.add(H, loft([[L - 1.8, 0.4, 0.75, 0, -0.35], [L - 0.3, 0.24, 0.55, 0, -0.25], [L + 1.15, 0.07, 0.14, 0, -0.1]], 9, "z"), BLACK, PAINTED); rib(m, bend([gun(L) + 0.1, L - 1.25], [1.3, L - 0.55], [-0.1, L + 1.1], 9), [0.09, 0.12], [0.14, 0.2], BLACK, PAINTED);
  planks(m, h, -L + 0.4, L - 1.2, deck, { n: 11, colors: ["#b9925f", "#ad8654", "#b38c59"] });
  for (const z of many(7, -7.4, 7.2)) port(m, h, ship, y(z), z, 0.25, "#3b3f45", 0.07);
  funnel(m, ship, 2.05, 2.1, 0.62, 0.62, 4.6, { rake: 0.03, o: { mat: MARK }, seg: fine ? 16 : 10 });
  // plancia, ruota, boccaporti, trombe a vento
  m.add(H, box(4.6, 0.09, 0.95), OAK, { at: [0, 4.1, -1.4] }); twice(m, () => { m.add(H, bar([2.1, 2.1, -1.4], [2.1, 4.1, -1.4], 0.06), LEAD); for (const dz of [-0.45, 0.45]) { m.add(H, bar([0, 4.75, -1.4 + dz], [2.3, 4.75, -1.4 + dz], 0.025, 0.025, 4), GOLD); for (const x of [0.4, 1.3, 2.25]) m.add(H, bar([x, 4.1, -1.4 + dz], [x, 4.75, -1.4 + dz], 0.022, 0.022, 4), LEAD); } });
  for (const z of [4.9, -3.6, -8.9]) { m.add(H, box(1.3, 0.35, 1), OAK, { at: [0, deck(z) + 0.17, z] }); m.add(H, box(1, 0.05, 0.75), GLASS, { at: [0, deck(z) + 0.36, z], gloss: 1 }); }
  twice(m, () => { for (const z of [3.7, 0.4]) { m.add(H, rod(0.13, 0.13, 1.4, 8), W, { mat: TRIM, at: [1.1, 2.75, z] }); m.add(H, ball(0.24, 0.24, 0.2, 9, 6), W, { mat: TRIM, at: [1.1, 3.5, z + 0.08] }); m.add(H, rod(0.19, 0.19, 0.04, 9), DARK, { at: [1.1, 3.52, z + 0.27], rx: Math.PI / 2 }); } });
  boat(m, 3.15, 3.5, -4.6, 1.5); boat(m, 3.1, 3.5, 5, 1.3);
  // l'attrezzatura: vele serrate sui pennoni, ferme sullo scafo
  m.add(H, bar([0, 2.7, L - 2.6], [0, 4.6, L + 2.4], 0.16, 0.08, 8), SPAR);
  for (const [z, top, w] of [[6.6, 11.6, 3], [-0.4, 12.6, 3.2], [-7.2, 10.6, 2.4]]) {
    m.add(H, bar([0, 1.8, z], [0, top * 0.64, z], 0.2, 0.16, 8), SPAR); m.add(H, bar([0, top * 0.6, z + 0.12], [0, top, z + 0.12], 0.11, 0.05, 7), SPAR); m.add(H, loft([[top * 0.62, 0.3, 0.3], [top * 0.64, 0.55, 0.5]], 9), LEAD, { at: [0, 0, z] });
    for (const [u, k] of [[0.55, 1], [0.76, 0.75], [0.91, 0.5]]) furled(m, H, top * u, w * k, z + 0.16, 0.13 * (0.5 + k * 0.5)); shroud(m, z, 2.7, h.X(2.7, z) + 0.05, top * 0.62, 4, 0.5); if (fine) ratlines(m, z, 2.7, h.X(2.7, z) + 0.05, top * 0.62, 4, 0.5, 8); ship.blocks.push([0, z, 0.45]); ship.rigging.push([z - 2.2, z]);
  }
  m.add(H, sheet((u, v) => { const q = -L + 0.02; return [0, lerp(-1, gun(-L), v), q - 0.02 - u * 0.02]; }, 1, 1), BLACK, PAINTED); m.add(H, bar([0, gun(-L) - 1, -L + 0.1], [0, gun(-L) + 0.02, -L - 0.2], 0.12), BLACK, PAINTED);
  flag(m, ship, [0, 7, -L + 0.1], 3.8, 2.4, [0, 2.7, -L + 0.5], fine); flag(m, ship, [0, 13.8, -0.28], 3, 1.6, [0, 12.5, -0.28], fine); ship.blocks.push([0, 2.1, 0.95]); ship.tall = 12.6;
  return Object.assign(ship, { model: m, beam: beamOf(h), deck, edge: q => h.X(deck(q) + 0.4, q) - 0.12, walk: [-L + 1.6, L - 2.6], ram: L + 1.15, posts: [clear(ship, -L + 1.8, -7.8), clear(ship, -6.3, 5.6), clear(ship, 7.2, L - 2.8)].flat() });
}

// --- dal 1914: grigie, senza uomini in vista
const GREY = { mat: COAT, gloss: 0.12 };
const part = (m, color, geo, at, o = {}) => m.add(H, geo, color, { ...GREY, ...o, at });
// Una torre: osso della torre e osso dei pezzi. rest = da che parte guarda a riposo (0 prua, π poppa)
function turret(m, ship, { y, z, r, tall, barrels, long, rest = 0, shield = false }) {
  const base = ship.next++, guns = ship.next++, cal = Math.min(0.075, r * 0.1);
  m.add(H, rod(r * 0.82, r * 0.86, 0.6, 16), "#c9c9c9", { ...GREY, at: [0, y - 0.28, z] });
  // la casamatta: pianta smussata, pareti appena inclinate, tetto del colore della potenza
  const plan = [[-0.95, 0.62], [-0.75, 0.86], [0.1, 0.92], [0.78, 0.6]], pts = [...plan.map(([f, w]) => [w * r, f * r]), ...plan.map(([f, w]) => [-w * r, f * r]).reverse()], n = pts.length;
  m.add(base, sheet((u, v) => { const p = pts[Math.round(u * n) % n], c = lerp(1, 0.9, v); return [p[0] * c, tall * v, p[1] * c]; }, n, 1), W, GREY);
  m.add(base, sheet((u, v) => { const p = pts[Math.round(u * n) % n]; return [p[0] * 0.9 * v, tall + 0.03 * (1 - v), p[1] * 0.9 * v]; }, n, 1), W, { ...GREY, mat: MARK });
  if (!shield) { m.add(base, box(r * 1.9, tall * 0.24, r * 0.2), "#b8b8b8", { ...GREY, at: [0, tall * 0.72, -r * 0.55] }); for (const s of [-1, 1]) m.add(base, ball(r * 0.13, r * 0.1, r * 0.13, 7, 4), "#c9c9c9", { ...GREY, at: [s * r * 0.45, tall + 0.02, -r * 0.2] }); }
  for (const x of barrels) { m.add(guns, loft([[-0.1, cal * 1.7, cal * 1.7, x], [long * 0.35, cal * 1.35, cal * 1.35, x], [long * 0.37, cal, cal, x], [long, cal * 0.78, cal * 0.78, x]], 8, "z"), "#b4b4b4", { ...GREY, gloss: 0.3 }); m.add(guns, loft([[long, cal * 0.5, cal * 0.5, x], [long + 0.005, cal * 0.5, cal * 0.5, x]], 6, "z"), DARK); }
  ship.turrets.push({ base, guns, at: [0, y, z], pivot: [0, tall * 0.52, r * 0.6], rest, long, barrels });
}
const portholes = (m, h, zs, y) => { for (const z of zs) patch(m, h, y(z), z, 0.045, 0.045, "#20262b", {}, 0.012, 6); };
// Albero a traliccio o a tripode con le sue antenne
function pole(m, y, z, top, { yards = [], legs = 0 } = {}) {
  m.add(H, bar([0, y, z], [0, top, z - 0.12], 0.06, 0.025, 6), LEAD); if (legs) twice(m, () => m.add(H, bar([0.42, y, z - legs], [0.02, lerp(y, top, 0.62), z - 0.07], 0.045, 0.03, 5), LEAD));
  for (const [u, w] of yards) m.add(H, bar([-w, lerp(y, top, u), z - 0.06], [w, lerp(y, top, u), z - 0.06], 0.02, 0.02, 4), LEAD);
}
// Una sovrastruttura a pianta smussata
const house = (m, y0, y1, z, wide, long, { color = W, taper = 0.97, seg = 12, o = {} } = {}) => m.add(H, sheet((u, v) => {
  const a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = v <= 0.5 ? lerp(1, taper, v * 2) : taper * (2 - 2 * v), p = q => Math.sign(q) * Math.abs(q) ** 0.45;
  return [p(s) * wide * k, lerp(y0, y1, Math.min(1, v * 2)), z + p(c) * long * k];
}, seg * 2, 4), color, { ...GREY, ...o });
// Le finestre della plancia: una fascia di vetro attorno al davanti
const glazing = (m, y, z, wide, long, tall = 0.13) => m.add(H, sheet((u, v) => { const a = (u - 0.5) * Math.PI * 1.15, p = q => Math.sign(q) * Math.abs(q) ** 0.45; return [p(Math.sin(a)) * (wide + 0.012), y + v * tall, z + p(Math.cos(a)) * (long + 0.012)]; }, 14, 1), "#1c2b33", { gloss: 1.2 });
const hullOf = (m, h, L, top, fine) => {
  strake(m, h, -L, L, flat(-0.8), flat(0.1), "#7a3a2e", {}, 0, 30, 2); strake(m, h, -L, L, flat(0.08), flat(0.3), "#22262a", {}, 0.012); strake(m, h, -L, L, flat(0.29), z => top(z) - 0.12, W, GREY, 0, fine ? 34 : 22, 2); strake(m, h, -L, L, z => top(z) - 0.13, top, "#cfcfcf", GREY, 0.012, fine ? 34 : 22);
};
const rails = (m, h, z0, z1, y, n) => { twice(m, () => { for (const z of many(n, z0, z1)) m.add(H, bar([h.X(y(z), z) - 0.04, y(z), z + h.lean(y(z), z)], [h.X(y(z), z) - 0.04, y(z) + 0.26, z + h.lean(y(z), z)], 0.012, 0.012, 3), LEAD); }); for (const d of [0.14, 0.25]) strake(m, h, z0, z1, z => y(z) + d, z => y(z) + d + 0.018, LEAD, {}, -0.04, 14); };
// Mitragliera contraerea nella sua piazzola
const flak = (m, x, y, z) => twice(m, () => { m.add(H, rod(0.2, 0.2, 0.14, 10), "#d2d2d2", { ...GREY, at: [x, y + 0.07, z] }); for (const d of [-0.04, 0.04]) m.add(H, bar([x + d, y + 0.2, z], [x + d + 0.2, y + 0.42, z + 0.05], 0.014, 0.011, 4), LEAD); });

function cruiser(type, fine) {
  const ship = fresh(type), L = ship.half, h = shell(type, { low: -0.8, belly: 0.8, full: 0.35, bow: 2.3, stern: 2.6, square: 0.35, stem: 0.42, counter: 0.12 }), m = new Model(200);
  const top = z => 1.35 + 0.62 * Math.max(0, z / L) ** 2 + 0.1 * Math.max(0, -z / L) ** 2; hullOf(m, h, L, top, fine);
  m.add(H, sheet((u, v) => { const y = lerp(-0.5, top(-L), v); return [(u - 0.5) * 2 * h.X(y, -L), y, -L + h.lean(y, -L)]; }, 5, 4), W, GREY); planks(m, h, -L, L - 0.05, z => top(z) - 0.02, { n: 9, nu: fine ? 18 : 12, colors: ["#a89a80", "#9e9076", "#a3957b"] });
  portholes(m, h, many(fine ? 22 : 12, -9.5, 9.6), z => top(z) - 0.42); patch(m, h, 1.35, 10.6, 0.16, 0.12, "#2a2d30", {}, 0.03, 8); rails(m, h, -11.8, -8.4, top, 7); rails(m, h, 8.6, 12, top, 7);
  // torri: due a prua e due a poppa, le interne sopra le altre
  const A = 0.94; turret(m, ship, { y: top(8.1) + 0.32, z: 8.1, r: A, tall: 0.5, barrels: [-0.24, 0.24], long: 1.95 }); turret(m, ship, { y: 2.42, z: 5.75, r: A, tall: 0.5, barrels: [-0.24, 0.24], long: 1.95 });
  turret(m, ship, { y: 2.32, z: -6.2, r: A, tall: 0.5, barrels: [-0.24, 0.24], long: 1.95, rest: Math.PI }); turret(m, ship, { y: top(-8.5) + 0.32, z: -8.5, r: A, tall: 0.5, barrels: [-0.24, 0.24], long: 1.95, rest: Math.PI });
  // tuga, plancia a gradoni, torrione
  house(m, 1.3, 2.14, 5.1, 1.35, 1.75); house(m, 1.3, 2.05, -0.8, 1.75, 4.8); house(m, 1.3, 2.05, -5.9, 1.25, 1.5);
  house(m, 2.05, 2.95, 3.35, 1.25, 1.15); house(m, 2.95, 3.55, 3.2, 1.05, 0.9); glazing(m, 3.2, 3.2, 1.05, 0.9, 0.2); part(m, "#dadada", box(3.1, 0.07, 0.75), [0, 3.0, 3.55]); house(m, 3.55, 4.75, 2.95, 0.6, 0.55); glazing(m, 4.35, 2.95, 0.6, 0.55, 0.18); house(m, 4.75, 4.95, 2.95, 0.72, 0.62);
  // telemetro sul torrione
  part(m, "#d0d0d0", rod(0.34, 0.36, 0.3, 12), [0, 5.1, 2.95]); part(m, "#c2c2c2", bar([-0.85, 0, 0], [0.85, 0, 0], 0.075, 0.075, 7), [0, 5.12, 3.05]);
  funnel(m, ship, 2.05, 0.95, 0.62, 0.86, 2.75, { seg: fine ? 18 : 12 }); funnel(m, ship, 2.05, -2.55, 0.58, 0.8, 2.5, { seg: fine ? 18 : 12 });
  pole(m, 4.95, 2.6, 8.4, { yards: [[0.45, 0.9], [0.7, 0.6]], legs: 0.7 }); house(m, 2.05, 2.9, -4.2, 0.72, 0.6); part(m, "#d0d0d0", rod(0.3, 0.32, 0.26, 12), [0, 3.02, -4.2]); part(m, "#c2c2c2", bar([-0.6, 0, 0], [0.6, 0, 0], 0.06, 0.06, 6), [0, 3.05, -4.12]); pole(m, 2.05, -3.75, 6.9, { yards: [[0.6, 0.7]], legs: 0.5 });
  // pezzi minori, mitragliere, lance, gru, tromba a vento
  twice(m, () => {
    for (const z of [-0.7, -1.9, 0.5]) {
      m.add(H, rod(0.3, 0.32, 0.12, 10), "#cfcfcf", { ...GREY, at: [1.5, 2.1, z] }); m.add(H, box(0.34, 0.34, 0.4), W, { ...GREY, at: [1.52, 2.32, z] });
      for (const d of [-0.07, 0.07]) m.add(H, bar([1.65, 2.36, z + d], [2.35, 2.55, z + d], 0.032, 0.025, 6), "#b4b4b4", { ...GREY });
    }
    for (const [x, z] of [[1.1, 1.6], [0.95, -3.4]]) m.add(H, loft([[0, 0.1, 0.1], [0.35, 0.09, 0.09], [0.5, 0.15, 0.13, 0, 0.05]], 8), W, { ...GREY, at: [x, 2.05, z] });
  });
  flak(m, 1.0, 2.98, 2.55); flak(m, 0.95, 2.05, -5.1); boat(m, 1.95, 2.55, 2, 0.75, "#cfcfcf", GREY); for (const [y0, z0, y1, z1] of [[8.2, 2.5, 6.8, -3.8], [8.2, 2.5, top(12), 12], [6.8, -3.8, top(-12), -12]]) m.add(H, bar([0, y0, z0], [0, y1, z1], 0.01, 0.01, 3), LEAD);
  twice(m, () => m.add(H, bar([0.18, top(9.4), 9.6], [0.32, top(11) + 0.02, 11.2], 0.04, 0.04, 4), LEAD)); part(m, "#8e8e8e", box(0.5, 0.16, 0.4), [0, top(9.9) + 0.06, 9.9]);
  // paramine e grana di prua, battelli e verricelli bastano: niente numeri né insegne
  flag(m, ship, [0, 4.1, -L + 0.2], 2.7, 1.7, [0, top(-L), -L + 0.4], fine); flag(m, ship, [0, 6.95, -3.86], 2.2, 1.3, null, fine);
  ship.tall = 8.4;
  return Object.assign(ship, { model: m, beam: beamOf(h), deck: top, edge: z => h.X(top(z), z) });
}

function destroyer(type, fine) {
  const ship = fresh(type), L = ship.half, h = shell(type, { low: -0.6, belly: 0.7, full: 0.35, bow: 2.2, stern: 2.6, square: 0.5, stem: 0.36, counter: 0.08 }), m = new Model(200), F = 2.6;
  const low = z => 1.02 + 0.06 * Math.abs(z / L), fore = z => 1.5 + 0.4 * Math.max(0, z / L) ** 2, top = z => lerp(low(z), fore(z), smooth(F - 0.12, F + 0.12, z)); hullOf(m, h, L, top, fine);
  m.add(H, sheet((u, v) => { const y = lerp(-0.4, low(-L), v); return [(u - 0.5) * 2 * h.X(y, -L), y, -L + h.lean(y, -L)]; }, 4, 3), W, GREY); planks(m, h, -L, F, z => low(z) - 0.02, { n: 3, nu: 8, colors: ["#8d8f8d"] }); planks(m, h, F, L - 0.05, z => fore(z) - 0.02, { n: 3, nu: 8, colors: ["#8d8f8d"] }); wall(m, h, F, 0.95, fore(F), W, GREY);
  portholes(m, h, many(fine ? 10 : 5, 2.9, 6.8), z => fore(z) - 0.4); rails(m, h, -8.2, -5.8, low, 5); rails(m, h, 5.6, 7.8, fore, 5);
  turret(m, ship, { y: fore(4.7) + 0.2, z: 4.7, r: 0.6, tall: 0.42, barrels: [-0.13, 0.13], long: 1.15, shield: true }); turret(m, ship, { y: 1.72, z: -4.1, r: 0.58, tall: 0.42, barrels: [-0.13, 0.13], long: 1.15, rest: Math.PI, shield: true }); turret(m, ship, { y: low(-6) + 0.18, z: -5.9, r: 0.58, tall: 0.42, barrels: [-0.13, 0.13], long: 1.15, rest: Math.PI, shield: true });
  house(m, 1.45, 2.35, 3, 0.78, 0.85); house(m, 2.35, 2.8, 2.95, 0.66, 0.62); glazing(m, 2.5, 2.95, 0.66, 0.62, 0.16); part(m, "#dadada", box(1.8, 0.05, 0.5), [0, 2.38, 3.3]); part(m, "#d0d0d0", rod(0.2, 0.22, 0.24, 10), [0, 2.95, 2.9]); part(m, "#c2c2c2", bar([-0.42, 0, 0], [0.42, 0, 0], 0.045, 0.045, 6), [0, 2.98, 2.96]);
  house(m, 1, 1.5, 0.2, 0.6, 2.0); house(m, 1, 1.55, -4.1, 0.55, 0.8);
  funnel(m, ship, 1.45, 1.25, 0.34, 0.5, 1.75, { seg: fine ? 14 : 10 }); funnel(m, ship, 1.45, -0.75, 0.32, 0.46, 1.6, { seg: fine ? 14 : 10 }); pole(m, 2.35, 2.3, 5.2, { yards: [[0.55, 0.55]], legs: 0.4 }); pole(m, 1.5, -3.4, 3.9);
  // lanciasiluri a tre tubi, su un perno
  const tubes = ship.next++, y = low(-2.3); m.add(tubes, rod(0.32, 0.34, 0.16, 12), "#c4c4c4", { ...GREY, at: [0, 0.08, 0] }); for (const x of [-0.17, 0, 0.17]) { m.add(tubes, bar([x, 0.26, -0.85], [x, 0.26, 0.85], 0.08, 0.08, 8), W, GREY); m.add(tubes, bar([x, 0.26, 0.85], [x, 0.26, 0.87], 0.06, 0.06, 7), DARK); } ship.tubes = { bone: tubes, at: [0, y, -2.35], long: 0.95 };
  flak(m, 0.55, 1.52, -0.3); boat(m, 1.02, 1.62, 0.9, 0.55, "#cfcfcf", GREY); twice(m, () => { for (const z of [-7.2, -7.6]) m.add(H, rod(0.09, 0.09, 0.2, 7), "#a8a8a8", { ...GREY, at: [0.35, low(-7) + 0.1, z] }); });
  flag(m, ship, [0, 3, -L + 0.2], 1.9, 1.2, [0, low(-L), -L + 0.35], fine); flag(m, ship, [0, 3.95, -3.5], 1.5, 0.9, null, fine); ship.tall = 5.2;
  return Object.assign(ship, { model: m, beam: beamOf(h), deck: top, edge: z => h.X(top(z), z) });
}

const BUILD = { [T.TRIREME]: antique, [T.QUINQUEREME]: antique, [T.DROMONE]: dromon, [T.GALEA]: galley, [T.GALEONE]: galleon, [T.VASCELLO]: liner, [T.CORAZZATA]: ironclad, [T.INCROCIATORE]: cruiser, [T.CACCIATORPEDINIERE]: destroyer };

// La nave di un tipo. fine = tutte le manovre e le suddivisioni; altrimenti la stessa sagoma con meno triangoli. Restituisce:
// model; half, wide, tall = mezza lunghezza, mezza larghezza e altezza; beam(z) = mezza larghezza dello scafo in z; deck(z) = quota del ponte,
// edge(z) = mezza larghezza calpestabile, walk = [z, z] fin dove si combatte, blocks = [[x, z, raggio]] ciò che ingombra il ponte,
// rigging = [[z, z], …] i tratti presi dalle sartie, posts = [[z, z], …] quelli liberi, da poppa a prua, dove sta l'equipaggio;
// ram = punta dello sperone o del rostro (z), reach = m del rostro che entrano nel fianco o ne passano il bordo;
// oars = [{bone, s, x, y, z, k, bank, long}]; sails = [{bone, z, lee, swing}] (lee e swing solo per quelle di taglio: da che lato è gonfia e quanto si apre); flags = [{bone, at}];
// guns = [[x, y, z]] le bocche del fianco a +x; turrets = [{base, guns, at, pivot, rest, long, barrels}]; tubes = {bone, at, long}; funnels = [[x, y, z]]
export function shipOf(type, fine = true) {
  const ship = BUILD[type](type, fine);
  const { model } = ship;
  model.bones = ship.next;
  if (!ship.turrets.length) for (let k = 1; k < model.i.length; k += 4) if (model.i[k] === OWN) model.i[k] = LEGS;
  return ship;
}

export const FOLD = 1.36;                                  // rad: quanto i remi ripiegano verso poppa, lungo il fianco, dalla parte di chi si accosta
// Angolo della vogata: in acqua quando il coseno è positivo; i banchi vanno insieme, con un filo di ritardo verso poppa
export const strokeOf = (o, phase) => phase * TAU + o.k * 0.05 + o.bank * 0.22;
// Quanto il remo è girato verso poppa: per la vogata, o ripiegato lungo il fianco
export const sweepOf = (o, { phase, row, tuck }) => lerp(Math.sin(strokeOf(o, phase)) * 0.5 * Math.min(1, row * 1.6) * (1 - tuck[o.s]), FOLD, tuck[o.s]);

const tmp = mat(), piv = mat();
// Mette le ossa della copia n di crowd, la nave ship (shipOf) nella posa m, com'è all'istante now col vento verso wind, rad:
// phase e row = vogata e sua forza, tuck = {1, [-1]} quanto i remi di ogni fianco sono ripiegati, torn = Map dei remi spezzati,
// struck = s da quando ammaina, 0 se non lo fa; turrets = [{yaw, up, back}]; lay = brandeggio dei lanciasiluri.
export function poseShip(ship, crowd, n, m, { yaw, wind, now, seed, phase, row, tuck, torn, struck, turrets, lay }) {
  const rel = angle(wind - yaw), lee = Math.sin(rel) >= 0 ? 1 : -1, gust = 0.04 * Math.sin(now * 2.3 + seed * 9);
  const bone = (k, ...at) => crowd.setBone(n, k, mul(tmp, m, place(tmp, ...at)));
  crowd.setBone(n, 0, m);
  for (const f of ship.flags) { const down = struck ? smooth(0, 1.2, struck) : 0; bone(f.bone, f.at[0], f.at[1] - down * 1.6, f.at[2], 0, wind - Math.PI / 2 - yaw + 0.12 * Math.sin(now * 1.7 + seed * 5), 0, 1 - down); }
  for (const w of ship.sails) {
    if (w.lee) { place(tmp, 0, 0, w.z, 0, -w.lee * w.swing, 0, w.lee === lee ? 1 : 0); for (const k of [0, 4, 8]) tmp[k] *= 1 + gust; }
    else { const brace = clamp(rel * 0.55, -0.85, 0.85), swell = clamp(Math.cos(rel - brace), 0.35, 1) + gust; place(tmp, 0, 0, w.z, 0, brace); for (const k of [2, 6, 10]) tmp[k] *= swell; }
    crowd.setBone(n, w.bone, mul(tmp, m, tmp));
  }
  for (const o of ship.oars) {
    if (torn.has(o)) { bone(o.bone, o.s * o.x, o.y, o.z, 0, o.s * 0.3 * Math.sin(o.k * 2.7), -o.s * 1.25, torn.get(o)); continue; }
    const deep = Math.asin(clamp((o.y + 0.32) / o.long)), go = Math.min(1, row * 1.6) * (1 - tuck[o.s]);
    const dip = lerp(lerp(deep - 0.14, lerp(deep - 0.32, deep, smooth(-0.3, 0.4, Math.cos(strokeOf(o, phase)))), go), 0.03, smooth(0, 0.4, tuck[o.s]));
    bone(o.bone, o.s * o.x, o.y, o.z, 0, o.s * sweepOf(o, { phase, row, tuck }), -o.s * dip);
  }
  ship.turrets.forEach((t, k) => {
    const { yaw: a, up, back } = turrets[k];
    bone(t.base, ...t.at, 0, t.rest + a); place(tmp, ...t.at, 0, t.rest + a); mul(tmp, tmp, place(piv, t.pivot[0], t.pivot[1], t.pivot[2] - back, -up)); crowd.setBone(n, t.guns, mul(tmp, m, tmp));
  });
  if (ship.tubes) bone(ship.tubes.bone, ...ship.tubes.at, 0, lay);
}
