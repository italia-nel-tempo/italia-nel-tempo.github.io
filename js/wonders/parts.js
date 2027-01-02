// Pezzi con cui si costruiscono i modelli delle meraviglie (i file di opere/ e tipi/): muri ad arcate, colonnati, torri, cupole con
// costoloni, tetti, ponti, pareti di roccia. Un modello si disegna con una penna, nelle misure vere dell'opera, in
// metri: x verso est, y in alto, z verso sud (la camera della vista predefinita guarda da sud).
//   const p = pen(); box(p, …); arcade(p, …); return p.parts();
// Ogni pezzo aggiunge triangoli coi colori nei vertici. La scena non ha mappe d'ombra: il chiaroscuro sta nei colori
// (basi più scure, fondi d'arco bui, sottogronda in ombra). La camera non scende mai sotto l'orizzonte, quindi le
// facce rivolte in basso non si disegnano; il materiale è a due facce e la normale è quella del triangolo, quindi il
// verso dei vertici non conta. Solo i versanti (slope) hanno le normali dei vertici, che ne tolgono gli spigoli.
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
// Da 0 a 1 con partenza e arrivo dolci, fermo fuori da quell'intervallo.
export const smooth = t => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); };

// --- Colori -------------------------------------------------------------------------------------------------------
const known = new Map();
// Colore come terna lineare: da "#rrggbb" o da una terna già pronta.
export function rgb(color) {
  if (typeof color !== "string") return color;
  if (!known.has(color)) { const c = new THREE.Color(color); known.set(color, [c.r, c.g, c.b]); }
  return known.get(color);
}
// Lo stesso colore più scuro (k < 1) o più chiaro (k > 1).
export const shade = (color, k) => { const [r, g, b] = rgb(color); return [Math.min(1, r * k), Math.min(1, g * k), Math.min(1, b * k)]; };
// Via di mezzo fra due colori: t = 0 il primo, 1 il secondo.
export const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
// Numero tra 0 e 1, sempre lo stesso per k: irregolarità senza caso.
export const jitter = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// Acqua e prati come si vedono nei fiumi e nel suolo della plancia, sotto la luce dei modelli; coppi, finestre, tronchi e travi.
export const WATER = "#3d6787", GRASS = "#6e9048", TILE = "#a96c55", WINDOW = "#40342a", WOOD = "#6b4f35";
// Suolo della plancia nel punto (x, y, z), in metri, a macchie sfumate: prati della pianura; bosco e prato dei versanti.
export const meadow = (x, y, z) => mix("#64863f", "#86a356", 0.5 + 0.28 * Math.sin(x / 17 + z / 23 + 1) + 0.22 * Math.sin(z / 9 - x / 29));
export const woodland = (x, y, z) => mix("#5c7a4a", "#7a985a", 0.5 + 0.3 * Math.sin(x / 19 + z / 31 + 2) + 0.2 * Math.sin(z / 13 - x / 27 + y / 23));

// --- Penna --------------------------------------------------------------------------------------------------------
// Il colore di una faccia è uno solo o una lista con uno per vertice.
const perVertex = color => Array.isArray(color) && typeof color[0] !== "number";

export function pen() {
  const pos = [], col = [], sheets = [], lands = [];   // sheets = [primo vertice, normali] di ogni maglia senza spigoli
  let place = null;                          // trasformazione dei punti in corso
  const put = (point, color) => {
    const at = place ? place(point) : point;
    pos.push(at[0], at[1], at[2]);
    col.push(color[0], color[1], color[2]);
  };
  const p = {
    tri(a, b, c, color) {
      if (perVertex(color)) { put(a, rgb(color[0])); put(b, rgb(color[1])); put(c, rgb(color[2])); return; }
      const one = rgb(color);
      put(a, one); put(b, one); put(c, one);
    },
    // a, b, c, d in giro
    quad(a, b, c, d, color) {
      const each = perVertex(color), ka = rgb(each ? color[0] : color), kc = each ? rgb(color[2]) : ka;
      put(a, ka); put(b, each ? rgb(color[1]) : ka); put(c, kc);
      put(a, ka); put(c, kc); put(d, each ? rgb(color[3]) : ka);
    },
    // Maglia di punti grid[j][i], ombreggiata senza spigoli: ogni vertice ha la media delle normali delle facce che ci
    // arrivano, anche da un altro bordo della maglia che passa per lo stesso punto. Dove la superficie piega così stretta che la
    // media guarda dall'altra parte, la faccia tiene la sua.
    sheet(grid, color) {
      const at = [], paint = [], same = [], seen = new Map();   // i punti in fila, i loro colori e il numero del punto, uguale al millimetro
      for (const q of grid.flat()) {
        const spot = place ? place(q) : q, key = `${Math.round(spot[0] * 1000)},${Math.round(spot[1] * 1000)},${Math.round(spot[2] * 1000)}`;
        if (!seen.has(key)) seen.set(key, seen.size);
        at.push(spot); paint.push(rgb(color(...q))); same.push(seen.get(key));
      }
      const faces = [], sums = new Float64Array(3 * seen.size);   // faces = [a, b, c, normale]
      const face = (a, b, c) => {
        const [ax, ay, az] = at[a], ux = at[b][0] - ax, uy = at[b][1] - ay, uz = at[b][2] - az, vx = at[c][0] - ax, vy = at[c][1] - ay, vz = at[c][2] - az;
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, size = Math.sqrt(nx * nx + ny * ny + nz * nz);
        if (!size) return;                                     // la faccia è ridotta a un segmento
        const k = 1 / size, n = [nx * k, ny * k, nz * k];
        faces.push([a, b, c, n]);
        for (const q of [a, b, c]) for (let i = 0; i < 3; i++) sums[3 * same[q] + i] += n[i];
      };
      for (let j = 0, a = 0; j + 1 < grid.length; a += grid[j++].length) for (let i = 0; i + 1 < grid[j].length; i++) {
        const below = a + grid[j].length;
        face(a + i, a + i + 1, below + i + 1);
        face(a + i, below + i + 1, below + i);
      }
      const first = pos.length, normals = [];
      for (const [a, b, c, n] of faces) for (const q of [a, b, c]) {
        const [x, y, z] = sums.subarray(3 * same[q], 3 * same[q] + 3), k = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
        const mean = [x * k, y * k, z * k], [r, s, t] = mean[0] * n[0] + mean[1] * n[1] + mean[2] * n[2] > 0.05 ? mean : n;
        pos.push(at[q][0], at[q][1], at[q][2]); col.push(paint[q][0], paint[q][1], paint[q][2]); normals.push(r, s, t);
      }
      sheets.push([first, normals]);
    },
    // Ciò che draw disegna passa per f: [x, y, z] → [x, y, z]; si possono annidare.
    within(f, draw) {
      const before = place;
      place = before ? q => before(f(q)) : f;
      draw();
      place = before;
    },
    // Ciò che draw disegna è paesaggio (fiume, prati, rocce, alberi, case attorno), non opera: resta coi suoi colori anche negli
    // anni in cui l'opera non c'era. Non si annida.
    land(draw) {
      const first = pos.length / 3;
      draw();
      lands.push([first, pos.length / 3 - first]);
    },
    triangles: () => pos.length / 9,
    // Le parti del modello: geometrie senza indice con position, normal (della faccia, o quella di sheet) e color; userData.land =
    // [primo vertice, quanti] di ogni tratto di paesaggio.
    parts() {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      for (const [first, normals] of sheets) g.attributes.normal.array.set(normals, first);
      g.userData.land = lands;
      return [g];
    },
  };
  return p;
}
// Modello di ciò che draw(p, fine) disegna con la penna p: fine → [parti].
export const model = draw => fine => { const p = pen(); draw(p, fine); return p.parts(); };
// Opera col modello proprio, come la vuole WORKS (works.js): draw(p, fine, form) la disegna. foot(p) = il suo zoccolo, quando non
// basta un cilindro di pietra: in metri come il modello, ma alto 1 sotto la base, perché ogni opera lo allunga fino al suolo; quote
// sotto −1 finiscono nel terreno. soil = il colore che il cilindro prende scendendo, dove il suolo non è verde. giro = gradi in
// senso antiorario, visti dall'alto, di cui la plancia gira l'opera insieme a tutto il suo complesso, perché si vedano le fronti:
// il modello resta disegnato come nel mondo.
export function work(id, form, draw, { turned = false, foot = null, soil, giro = 0 } = {}) {
  return Object.assign(model((p, fine) => draw(p, fine, form)), { id, form, turned, foot: foot && model(foot), soil, giro });
}
// Trasformazioni per within: spostamento e giro attorno alla verticale (ry come in three.js); pendenza di deg gradi
// verso sud attorno alla linea est-ovest alla quota y.
export function moved(x, y, z, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry);
  return ([a, b, d]) => [a * c + d * s + x, b + y, -a * s + d * c + z];
}
export function leaning(deg, y = 0) {
  const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
  return ([a, b, d]) => [a, y + (b - y) * c - d * s, (b - y) * s + d * c];
}

// --- Fronti: dove corre un muro -------------------------------------------------------------------------------------
// Un fronte è una funzione (u, y, w) → [x, y, z]: u lungo il muro da 0 a span, y la quota, w verso l'esterno.
// Dritto da a = [x, z] a b, con a a sinistra per chi lo guarda da fuori; u in metri.
export function line([x0, z0], [x1, z1]) {
  const span = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / span, uz = (z1 - z0) / span;
  return Object.assign((u, y, w = 0) => [x0 + ux * u - uz * w, y, z0 + uz * u + ux * w], { span });
}
// Anello ellittico di semiassi rx e rz: u in giri, 0 a sud, 0,25 a est, 0,5 a nord.
export function ring(rx, rz = rx) {
  return Object.assign((u, y, w = 0) => [(rx + w) * Math.sin(u * TAU), y, (rz + w) * Math.cos(u * TAU)], { span: 1 });
}
// La faccia interna di un muro del fronte f spesso d: lo stesso percorso, guardato da dentro.
export function inside(f, d) {
  return Object.assign((u, y, w = 0) => f(u, y, -d - w), { span: f.span });
}
// I quattro fronti di un rettangolo, guardati da fuori: [sud, est, nord, ovest], anche per nome (s, e, n, w).
export function faces([x0, x1], [z0, z1]) {
  const s = line([x0, z1], [x1, z1]), e = line([x1, z1], [x1, z0]), n = line([x1, z0], [x0, z0]), w = line([x0, z0], [x0, z1]);
  return Object.assign([s, e, n, w], { s, e, n, w });
}
// I lati di un poligono regolare di n lati col raggio r ai vertici, uno per fronte: il primo guarda a sud, poi verso est.
export function sides(n, r) {
  const at = k => { const a = (k - 0.5) * TAU / n; return [r * Math.sin(a), r * Math.cos(a)]; };
  return Array.from({ length: n }, (_, k) => line(at(k), at(k + 1)));
}

// --- Muri ---------------------------------------------------------------------------------------------------------
// Profilo [[w, y], …] portato lungo il fronte da u0 a u1 in n tratti; colors = un colore per tratto di profilo (o uno
// per tutti), ognuno unico o [quello del primo punto, quello del secondo].
export function sweep(p, f, { u0 = 0, u1 = f.span, n = 1, profile, colors }) {
  for (let j = 0; j + 1 < profile.length; j++) {
    const c = Array.isArray(colors) && typeof colors[0] !== "number" ? colors[j] : colors;
    const [ca, cb] = perVertex(c) ? c : [c, c], [[wa, ya], [wb, yb]] = [profile[j], profile[j + 1]];
    for (let k = 0; k < n; k++) {
      const a = lerp(u0, u1, k / n), b = lerp(u0, u1, (k + 1) / n);
      p.quad(f(a, ya, wa), f(b, ya, wa), f(b, yb, wb), f(a, yb, wb), [ca, ca, cb, cb]);
    }
  }
}
// Muro liscio dalla quota y0 alla y1, più scuro alla base.
export function wall(p, f, { y0, y1, w = 0, color, low = shade(color, 0.8), ...rest }) {
  sweep(p, f, { ...rest, profile: [[w, y0], [w, y1]], colors: [[low, color]] });
}
// Cornice sporgente out dal filo w: fronte e faccia superiore.
export function band(p, f, { y0, y1, out, w = 0, color, top = shade(color, 1.08), ...rest }) {
  sweep(p, f, { ...rest, profile: [[w + out, y0], [w + out, y1], [w, y1]], colors: [color, top] });
}
// Contorno di un vano: rettangolo largo quanto un'arcata fino a spring, poi un arco alto rise in seg tratti
// (rise = 0: vano rettangolare); punti [u, y] dalla base sinistra alla destra.
function opening(uc, half, sill, spring, rise, seg) {
  const arch = rise ? Array.from({ length: seg + 1 }, (_, i) => {
    const a = Math.PI * i / seg;
    return [uc - half * Math.cos(a), spring + rise * Math.sin(a)];
  }) : [[uc - half, spring], [uc + half, spring]];
  return [[uc - half, sill], ...arch, [uc + half, sill]];
}
// Muro con n arcate uguali fra u0 e u1, dalla quota y0 alla y1. open = larghezza del vano in frazioni dell'arcata;
// sill, spring e rise: quota della soglia, dell'imposta e altezza dell'arco sopra l'imposta. I vani sono veri, col fondo
// scuro a depth dietro il filo del muro, le spalle e la soglia in vista; con depth = 0 sono dipinti sul muro liscio.
// skip(k) vero = arcata k senza vano.
export function arcade(p, f, { u0 = 0, u1 = f.span, n, y0, y1, w = 0, open = 0.6, sill = y0, spring, rise = 0, seg = 4,
  depth = 0, color, low = shade(color, 0.85), dark = "#33271d", jamb = shade(color, 0.62), floor = shade(color, 0.7), skip = null }) {
  const step = (u1 - u0) / n, half = Math.abs(step) * open / 2, crown = spring + rise;
  const tone = y => mix(low, color, Math.min(1, (y - y0) / (y1 - y0) * 2));
  const at = (u, y, d = 0) => f(u, y, w + d);
  if (!depth) wall(p, f, { u0, u1, n, y0, y1, w, color, low });
  for (let k = 0; k < n; k++) {
    const a = u0 + k * step, b = a + step, uc = (a + b) / 2, empty = skip?.(k);
    if (empty) {
      if (depth) wall(p, f, { u0: a, u1: b, y0, y1, w, color, low });
      continue;
    }
    const s = Math.sign(step), edge = opening(uc, s * half, sill, spring, rise, seg);
    if (!depth) {
      const eps = 0.004 * (y1 - y0) + 0.05;
      for (let i = 1; i + 2 < edge.length; i++) {
        p.tri(at(...edge[0], eps), at(...edge[i], eps), at(...edge[i + 1], eps), dark);
      }
      p.tri(at(...edge[0], eps), at(...edge.at(-2), eps), at(...edge.at(-1), eps), dark);
      continue;
    }
    const [l, r] = [uc - s * half, uc + s * half];
    for (const [from, to] of [[a, l], [r, b]]) {
      p.quad(at(from, y0), at(to, y0), at(to, y1), at(from, y1), [tone(y0), tone(y0), tone(y1), tone(y1)]);
    }
    if (sill > y0) p.quad(at(l, y0), at(r, y0), at(r, sill), at(l, sill), [tone(y0), tone(y0), tone(sill), tone(sill)]);
    for (let i = 1; i + 2 < edge.length; i++) {
      const [q, t] = [edge[i], edge[i + 1]];
      p.quad(at(...q), at(...t), at(t[0], y1), at(q[0], y1), [tone(q[1]), tone(t[1]), tone(y1), tone(y1)]);
    }
    for (const u of [l, r]) p.quad(at(u, sill), at(u, spring), at(u, spring, -depth), at(u, sill, -depth), [jamb, jamb, dark, dark]);
    p.quad(at(l, sill), at(r, sill), at(r, sill, -depth), at(l, sill, -depth), [floor, floor, dark, dark]);
    p.quad(at(a, sill, -depth), at(b, sill, -depth), at(b, crown, -depth), at(a, crown, -depth), dark);
  }
}
// Rettangolo dipinto sul fronte, largo 2 × half attorno a u, dalla quota y0 alla y1, a distanza w dal filo: finestre,
// porte, persiane.
export function pane(p, f, u, half, y0, y1, color, w = 0.08) {
  p.quad(f(u - half, y0, w), f(u + half, y0, w), f(u + half, y1, w), f(u - half, y1, w), color);
}
// Contorno di un arco su un vano centrato in u, largo 2 × half: punti [u, y] da sinistra a destra, dall'imposta spring, alto
// rise; keen = a sesto acuto, altrimenti tondo.
export function bow(u, half, spring, rise, seg, keen = false) {
  return Array.from({ length: seg + 1 }, (_, i) => {
    const t = 2 * i / seg - 1;
    if (!keen) return [u - half * Math.cos(Math.PI * i / seg), spring + rise * Math.sin(Math.PI * i / seg)];
    const a = (1 - Math.abs(t)) * TAU / 6;               // due archi di cerchio, ognuno col centro all'imposta opposta
    return [u + Math.sign(t) * half * (2 * Math.cos(a) - 1), spring + rise * Math.sin(a) / Math.sin(TAU / 6)];
  });
}
// Finestra, porta o lunetta ad arco dipinta sul fronte f: dalla soglia sill all'imposta spring, più l'arco; frame = colore della
// cornice, larga edge ai lati e lift in cima (sui fronti in giri le due misure sono diverse), che parte dalla quota foot.
export function light(p, f, u, half, sill, spring, { rise = half, seg = 4, keen = false, color = WINDOW, w = 0.1, frame = null, edge = 0.35, lift = edge,
  foot = sill } = {}) {
  const fan = (h, lo, up, c, out) => {
    const pts = [[u - h, lo], ...bow(u, h, spring, up, seg, keen), [u + h, lo]];
    for (let i = 1; i + 1 < pts.length; i++) p.tri(f(...pts[0], out), f(...pts[i], out), f(...pts[i + 1], out), c);
  };
  if (frame) fan(half + edge, foot, rise + lift, frame, w);
  fan(half, sill, rise, color, w + (frame ? 0.1 : 0));
}
// Disco sul fronte f: occhio, tondo, quadrante, stemma (stretch = altezza rispetto alla larghezza).
export function disc(p, f, u, y, r, color, w = 0.12, n = 10, stretch = 1) {
  const at = j => f(u + r * Math.cos(j / n * TAU), y + r * stretch * Math.sin(j / n * TAU), w);
  for (let i = 1; i + 1 < n; i++) p.tri(at(0), at(i), at(i + 1), color);
}
// n colonne lungo il fronte, dalla quota y0 alla y1, a distanza w dal filo: una ogni (u1 − u0) / n, la prima a u0;
// r = raggio, sides = facce. last vero = anche quella a u1 (fronti dritti); half vero = addossate al muro (semicolonne,
// lesene): solo le facce che guardano fuori.
export function columns(p, f, { u0 = 0, u1 = f.span, n, last = false, y0, y1, r, w = 0, sides: m = 5, half = false, color, low = shade(color, 0.85) }) {
  for (let k = 0; k < n + (last ? 1 : 0); k++) {
    const u = lerp(u0, u1, k / n), [x, , z] = f(u, 0, w), [ox, , oz] = f(u, 0, w + 1), out = Math.atan2(ox - x, oz - z);
    const at = (j, y) => { const a = out + j * TAU / m; return [x + r * Math.sin(a), y, z + r * Math.cos(a)]; };
    for (let j = 0; j < m; j++) {
      if (half && Math.cos((j + 0.5) * TAU / m) < 0.01) continue;
      p.quad(at(j, y0), at(j + 1, y0), at(j + 1, y1), at(j, y1), [low, low, color, color]);
    }
  }
}

// --- Solidi -------------------------------------------------------------------------------------------------------
// Cerchio (o ellisse) di n punti [x, z], il primo a sud; con power < 1 si allarga verso il rettangolo.
export const round = (rx, rz, n, power = 1) => Array.from({ length: n }, (_, k) => {
  const a = k / n * TAU, swell = v => Math.sign(v) * Math.abs(v) ** power;
  return [rx * swell(Math.sin(a)), rz * swell(Math.cos(a))];
});
// Poligono orizzontale [[x, z], …] alla quota y, con un foro se c'è hole.
export function plate(p, pts, y, color, hole = []) {
  const flat = list => list.map(([x, z]) => new THREE.Vector2(x, z)), all = [...pts, ...hole];
  for (const t of THREE.ShapeUtils.triangulateShape(flat(pts), hole.length ? [flat(hole)] : [])) p.tri(...t.map(k => [all[k][0], y, all[k][1]]), color);
}
// Lastra verticale fra z0 e z1 con contorno e fori qualsiasi: outline e holes sono giri di punti [x, y]. Si vedono le due facce,
// col colore color(y), e lo spessore dei vani: i fori e i tratti del contorno per cui cut(a, b) è vero, di colore reveal.
export function slab(p, { outline, holes = [], z: [z0, z1], color, reveal = shade(color, 0.72), cut = () => true }) {
  const paint = typeof color === "function" ? color : () => color, all = [...outline, ...holes.flat()];
  const flat = list => list.map(q => new THREE.Vector2(...q));
  for (const t of THREE.ShapeUtils.triangulateShape(flat(outline), holes.map(flat))) {
    for (const z of [z0, z1]) p.tri(...t.map(k => [...all[k], z]), t.map(k => paint(all[k][1])));
  }
  const thick = (a, b) => p.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1], reveal);
  outline.forEach((a, k) => { const b = outline[(k + 1) % outline.length]; if (cut(a, b)) thick(a, b); });
  for (const h of holes) h.forEach((a, k) => thick(a, h[(k + 1) % h.length]));
}
// Prisma verticale sul poligono [[x, z], …], senza la base; top = null: aperto in cima.
export function prism(p, pts, y0, y1, { color, low = shade(color, 0.8), top = color }) {
  pts.forEach((a, k) => {
    const b = pts[(k + 1) % pts.length];
    p.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [low, low, color, color]);
  });
  if (top) plate(p, pts, y1, top);
}
// Scatola fra gli estremi [x0, x1], [y0, y1], [z0, z1], senza la base.
export function box(p, [x0, x1], [y0, y1], [z0, z1], color, { low, top } = {}) {
  prism(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], y0, y1, { color, ...(low && { low }), ...(top !== undefined && { top }) });
}
// Torre, tamburo o cono: n lati, raggi ai vertici r0 in basso e r1 in alto (0 = a punta), un lato verso sud girato di
// turn; top = colore della faccia superiore, null = aperta.
export function drum(p, { x = 0, z = 0, n = 8, r0, r1 = r0, y0, y1, turn = 0, color, low = shade(color, 0.82), top = color }) {
  const at = (k, r, y) => { const a = turn + (k - 0.5) * TAU / n; return [x + r * Math.sin(a), y, z + r * Math.cos(a)]; };
  for (let k = 0; k < n; k++) {
    if (r1) p.quad(at(k, r0, y0), at(k + 1, r0, y0), at(k + 1, r1, y1), at(k, r1, y1), [low, low, color, color]);
    else p.tri(at(k, r0, y0), at(k + 1, r0, y0), [x, y1, z], [low, low, color]);
    if (r1 && top && k > 1) p.tri(at(0, r1, y1), at(k - 1, r1, y1), at(k, r1, y1), top);
  }
}
// Sfera a pochi spicchi, senza il fondo.
export function ball(p, [x, y, z], r, color, n = 6) {
  const at = (k, t) => [x + r * Math.cos(t) * Math.sin(k / n * TAU), y + r * Math.sin(t), z + r * Math.cos(t) * Math.cos(k / n * TAU)];
  const rows = [-0.9, -0.1, 0.7, Math.PI / 2];
  for (let j = 0; j < 3; j++) for (let k = 0; k < n; k++) {
    const [a, b, c, d] = [at(k, rows[j]), at(k + 1, rows[j]), at(k + 1, rows[j + 1]), at(k, rows[j + 1])];
    if (j < 2) p.quad(a, b, c, d, color); else p.tri(a, b, c, color);
  }
}

// --- Tetti --------------------------------------------------------------------------------------------------------
// Tetto a due falde sul rettangolo, dalla gronda y0 al colmo y1, col colmo lungo axis ("x" o "z"); hip = metri di cui
// il colmo rientra dai due capi (tetto a padiglione, i capi sono falde); wall = colore dei timpani.
export function roof(p, [x0, x1], [z0, z1], [y0, y1], { axis = "x", hip = 0, color, low = shade(color, 0.8), wall: gable = color }) {
  const along = axis === "x", [a0, a1, b0, b1] = along ? [x0, x1, z0, z1] : [z0, z1, x0, x1], m = (b0 + b1) / 2;
  const at = (a, y, b) => (along ? [a, y, b] : [b, y, a]), top = [at(a0 + hip, y1, m), at(a1 - hip, y1, m)];
  for (const b of [b0, b1]) p.quad(at(a0, y0, b), at(a1, y0, b), top[1], top[0], [low, low, color, color]);
  const end = hip ? [low, low, color] : gable;
  p.tri(at(a0, y0, b0), at(a0, y0, b1), top[0], end);
  p.tri(at(a1, y0, b0), at(a1, y0, b1), top[1], end);
}

// --- Cupole -------------------------------------------------------------------------------------------------------
// Profilo di una cupola a sesto acuto: da raggio r alla base a raggio r1 in cima, alta h, con l'arco centrato a
// sharp × r oltre l'asse (0 = a tutto sesto); [[raggio, quota], …] in steps tratti.
export function pointed(r, r1, h, sharp, steps) {
  const c = sharp * r, R = r + c, end = Math.acos((r1 + c) / R), tall = R * Math.sin(end);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = end * i / steps;
    return [R * Math.cos(a) - c, R * Math.sin(a) / tall * h];
  });
}
// Cupola a n vele piane in orizzontale sul profilo [[raggio ai vertici, quota], …] posato alla quota y, coi costoloni
// agli spigoli (rib = null: senza): larghi width, sporgenti out, senza fianchi con flat. faces = quali vele (tutte se
// manca); eyes(i) = gli occhi scuri [[s, v, mezza larghezza], …] nel tratto i di ogni vela, s e v da 0 a 1 sul tratto.
// La vela 0 guarda a sud, poi verso est.
export function dome(p, { x = 0, z = 0, y = 0, n = 8, profile, panel, low = shade(panel, 0.78), rib = null, width = 1, out = 0.6, flat = false,
  faces = Array.from({ length: n }, (_, k) => k), eyes = null, dark = "#3a2a20" }) {
  const at = (k, [r, h], e = 0) => { const a = (k - 0.5) * TAU / n; return [x + (r + e) * Math.sin(a), y + h, z + (r + e) * Math.cos(a)]; };
  const top = profile.at(-1)[1], tone = h => mix(low, panel, Math.min(1, h / top * 1.5));
  for (const k of faces) for (let i = 0; i + 1 < profile.length; i++) {
    const [q, t] = [profile[i], profile[i + 1]], [c, d] = [tone(q[1]), tone(t[1])];
    const [a, b, e, g] = [at(k, q), at(k + 1, q), at(k + 1, t), at(k, t)];
    if (t[0] > 0) p.quad(a, b, e, g, [c, c, d, d]); else p.tri(a, b, e, [c, c, d]);
    for (const [s, v, size] of eyes?.(i) ?? []) {
      // occhio: rombo scuro nel punto (s, v) del tratto, da 0 a 1, appena sopra la vela
      const on = (ds, dv) => {
        const m = a.map((_, j) => lerp(lerp(a[j], b[j], s + ds), lerp(g[j], e[j], s + ds), v + dv));
        return [m[0] + (m[0] - x) * 0.004, m[1] + 0.12, m[2] + (m[2] - z) * 0.004];
      };
      const len = Math.hypot(b[0] - a[0], b[2] - a[2]), tall = Math.hypot(t[1] - q[1], t[0] - q[0]);
      p.quad(on(-size / len, 0), on(0, -size / tall), on(size / len, 0), on(0, size / tall), dark);
    }
  }
  if (!rib) return;
  const edges = faces.length === n ? faces : [...faces, faces.at(-1) + 1];
  for (const k of edges) for (let i = 0; i + 1 < profile.length; i++) {
    const a = (k - 0.5) * TAU / n, [tx, tz] = [Math.cos(a) * width / 2, -Math.sin(a) * width / 2];
    const at2 = (q, e, s) => { const [px, py, pz] = at(k, q, e); return [px + tx * s, py + (e > 0 ? out * 0.5 : 0), pz + tz * s]; };
    const [q, t] = [profile[i], profile[i + 1]], dim = shade(rib, 0.72);
    p.quad(at2(q, out, -1), at2(q, out, 1), at2(t, out, 1), at2(t, out, -1), rib);
    if (!flat) for (const s of [-1, 1]) p.quad(at2(q, -out, s), at2(q, out, s), at2(t, out, s), at2(t, -out, s), dim);
  }
}

// --- Ponti --------------------------------------------------------------------------------------------------------
// Le due fronti di un ponte ad archi lungo x, fra z0 e z1, da x = from a x = to: openings = [[xa, xb], …] le luci, gli
// archi impostati a spring e alti rise (uno solo o uno per luce; metà della luce = tutto sesto, meno = ribassato), il
// piano a top(x). ring = colore della ghiera dell'arco, larga collar; sotto gli archi le pile hanno i fianchi in vista.
export function arches(p, { from, to, z: [z0, z1], base = 0, openings, spring, rise, top, seg = 10, color, low = shade(color, 0.7),
  ring: collarColor = null, collar = 1 }) {
  const deck = typeof top === "function" ? top : () => top, tone = y => mix(low, color, Math.min(1, (y - base) / (deck((from + to) / 2) - base) * 1.4));
  const piers = [from, ...openings.flat(), to];
  for (const [z, s] of [[z0, -1], [z1, 1]]) {
    for (let k = 0; k < piers.length; k += 2) {
      const [a, b] = [piers[k], piers[k + 1]];
      if (b > a) p.quad([a, base, z], [b, base, z], [b, deck(b), z], [a, deck(a), z], [low, low, color, color]);
    }
    openings.forEach(([a, b], k) => {
      const pts = arc(a, b, spring, Array.isArray(rise) ? rise[k] : rise, seg);
      for (let i = 0; i < seg; i++) {
        const [q, t] = [pts[i], pts[i + 1]];
        p.quad([...q, z], [...t, z], [t[0], deck(t[0]), z], [q[0], deck(q[0]), z], [tone(q[1]), tone(t[1]), color, color]);
        if (!collarColor) continue;
        const up = ([x, y]) => [x + (x - (a + b) / 2) * 0.03, y + collar, z + s * 0.15];
        p.quad([...q, z + s * 0.15], [...t, z + s * 0.15], up(t), up(q), collarColor);
      }
    });
  }
  for (const [a, b] of openings) for (const x of [a, b]) {
    p.quad([x, base, z0], [x, base, z1], [x, spring, z1], [x, spring, z0], shade(color, 0.5));
  }
}
// Punti [x, y] di un arco di cerchio fra a e b, impostato a spring e alto rise.
export function arc(a, b, spring, rise, seg) {
  const half = (b - a) / 2, R = (half * half + rise * rise) / (2 * rise), end = rise >= half ? Math.PI / 2 : Math.asin(half / R);
  return Array.from({ length: seg + 1 }, (_, i) => {
    const t = -end + 2 * end * i / seg;
    return [(a + b) / 2 + R * Math.sin(t), spring + rise - R + R * Math.cos(t)];
  });
}

// --- Terreno ------------------------------------------------------------------------------------------------------
// Parete di roccia: linee [{y, pts: [[x, z], …]}, …] dal basso all'alto, tutte con lo stesso numero di punti (y una quota o
// una per punto, y(k)), unite da facce spezzate. rough = scarto massimo dei vertici, in metri (nullo sulla prima linea);
// color(y, k) = colore della faccia alla quota y, k = seme della faccia. Restituisce i vertici, riga per riga.
export function crag(p, { rows, rough = 0, color, seed = 0 }) {
  const pt = rows.map(({ y: level, pts }, j) => pts.map(([x, z], k) => {
    const y = typeof level === "function" ? level(k) : level, s = seed + j * 57 + k * 13;
    return j ? [x + (jitter(s) - 0.5) * 2 * rough, y + (jitter(s + 1) - 0.5) * rough, z + (jitter(s + 2) - 0.5) * 2 * rough] : [x, y, z];
  }));
  const face = (a, b, c, k) => p.tri(a, b, c, color((a[1] + b[1] + c[1]) / 3, k));
  for (let j = 0; j + 1 < pt.length; j++) for (let k = 0; k + 1 < pt[j].length; k++) {
    const [a, b, c, d] = [pt[j][k], pt[j][k + 1], pt[j + 1][k + 1], pt[j + 1][k]], s = seed + j * 31 + k * 7;
    if (jitter(s) < 0.5) { face(a, b, c, s); face(a, c, d, s + 3); } else { face(a, b, d, s); face(b, c, d, s + 3); }
  }
  return pt;
}
// Versante: maglia di nx × nz riquadri coi vertici at(i, j) → [x, y, z], ombreggiata senza spigoli; color(x, y, z) = colore
// del vertice.
export function slope(p, { nx, nz, at, color }) {
  p.sheet(Array.from({ length: nz + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => at(i, j))), color);
}
// Conifera o cespuglio: un cono di n lati.
export function tree(p, [x, y, z], h, r, color, n = 5) {
  drum(p, { x, z, n, r0: r, r1: 0, y0: y, y1: y + h, color, low: shade(color, 0.6), turn: x + z });
}
// Pino a ombrello: fusto e chioma piatta; pioppo: fusto e chioma a fuso.
export function pine(p, [x, y, z], h, r, fine) {
  drum(p, { x, z, n: fine ? 5 : 3, r0: h * 0.05, r1: h * 0.03, y0: y, y1: y + h * 0.74, color: WOOD, top: null });
  const n = fine ? 8 : 5, green = shade("#4f7440", 0.9 + jitter(x * 3 + z) * 0.25);
  if (fine) drum(p, { x, z, n, r0: r * 0.4, r1: r, y0: y + h * 0.66, y1: y + h * 0.78, color: shade(green, 0.75), top: null });
  drum(p, { x, z, n, r0: r, r1: r * 0.55, y0: y + h * 0.78, y1: y + h * 0.95, color: green, low: shade(green, 0.85), top: null });
  drum(p, { x, z, n, r0: r * 0.55, r1: 0, y0: y + h * 0.95, y1: y + h, color: shade(green, 1.1), low: green });
}
export function poplar(p, [x, y, z], h, r, fine) {
  const n = fine ? 6 : 3, green = shade("#5c8444", 0.88 + jitter(x * 5 + z) * 0.28);
  drum(p, { x, z, n: 3, r0: r * 0.25, y0: y, y1: y + h * 0.2, color: WOOD, top: null });
  drum(p, { x, z, n, r0: r * 0.55, r1: r, y0: y + h * 0.12, y1: y + h * 0.42, color: green, low: shade(green, 0.65), top: null });
  drum(p, { x, z, n, r0: r, r1: 0, y0: y + h * 0.42, y1: y + h, color: shade(green, 1.12), low: green });
}

// --- Pezzi dei templi (templi) -------------------------------------------------
export const LEAD = "#a3aaad", GOLD = "#e0ad3c";

// --- Pezzi generali -------------------------------------------------------------------------------------------------
// Ghiera: striscia larga edge lungo l'arco impostato a spring; con foot scende diritta fino a quella quota.
export function ghiera(p, f, u, half, spring, { rise = half, seg = 6, keen = false, edge = 0.4, lift = edge, foot = null, color, w = 0.12 }) {
  const a = bow(u, half, spring, rise, seg, keen), b = bow(u, half + edge, spring, rise + lift, seg, keen);
  if (foot !== null) { a.unshift([u - half, foot]); a.push([u + half, foot]); b.unshift([u - half - edge, foot]); b.push([u + half + edge, foot]); }
  for (let i = 0; i + 1 < a.length; i++) p.quad(f(...a[i], w), f(...a[i + 1], w), f(...b[i + 1], w), f(...b[i], w), color);
}

// Rosone: ghiera di pietra, vetro scuro, n colonnine a raggi e la rotellina al centro.
export function rose(p, f, u, y, r, { n = 12, stone, dark = WINDOW, w = 0.12, seg = 16 }) {
  disc(p, f, u, y, r, stone, w, seg);
  disc(p, f, u, y, r * 0.8, dark, w + 0.08, seg);
  for (let k = 0; k < n; k++) {
    const a = k / n * TAU, [c, s] = [Math.cos(a), Math.sin(a)], e = r * 0.035, at = (q, d) => f(u + c * q - s * d, y + s * q + c * d, w + 0.16);
    p.quad(at(r * 0.2, -e), at(r * 0.82, -e * 1.6), at(r * 0.82, e * 1.6), at(r * 0.2, e), stone);
  }
  disc(p, f, u, y, r * 0.24, stone, w + 0.18, 8);
}

// Muro traforato: come arcade, ma i vani passano da parte a parte. thick = spessore; keen = archi acuti;
// back = quanto è scura la faccia interna.
export function openwork(p, f, { u0 = 0, u1 = f.span, n, y0, y1, w = 0, open = 0.6, sill = y0, spring, rise = 0, seg = 4, keen = false, thick, color, back = 0.85,
  low = shade(color, 0.85), jamb = shade(color, 0.6), top = shade(color, 1.05) }) {
  const step = (u1 - u0) / n, half = step * open / 2;
  for (let k = 0; k < n; k++) {
    const a = u0 + k * step, b = a + step, uc = (a + b) / 2, l = uc - half, r = uc + half;
    const edge = rise ? bow(uc, half, spring, rise, seg, keen) : [[l, spring], [r, spring]];
    for (const d of [0, -thick]) {
      const at = (u, y) => f(u, y, w + d), c = d ? shade(color, back) : color, q = d ? shade(low, back) : low;
      for (const [s, t] of [[a, l], [r, b]]) p.quad(at(s, y0), at(t, y0), at(t, y1), at(s, y1), [q, q, c, c]);
      if (sill > y0) p.quad(at(l, y0), at(r, y0), at(r, sill), at(l, sill), q);
      for (let i = 0; i + 1 < edge.length; i++) p.quad(at(...edge[i]), at(...edge[i + 1]), at(edge[i + 1][0], y1), at(edge[i][0], y1), c);
    }
    const rim = [[l, sill], ...edge, [r, sill]];
    for (let i = 0; i + 1 < rim.length; i++) p.quad(f(...rim[i], w), f(...rim[i + 1], w), f(...rim[i + 1], w - thick), f(...rim[i], w - thick), jamb);
    if (sill > y0) p.quad(f(l, sill, w), f(r, sill, w), f(r, sill, w - thick), f(l, sill, w - thick), shade(color, 0.8));
    if (top) p.quad(f(a, y1, w), f(b, y1, w), f(b, y1, w - thick), f(a, y1, w - thick), top);
  }
}

// Trave ad anello su un rettangolo: fronte esterno, faccia superiore e fronte interno, spessa t.
export function frame(p, [x0, x1], [z0, z1], [y0, y1], t, color, { top = shade(color, 1.08), low = shade(color, 0.9), inner = shade(color, 0.75) } = {}) {
  const out = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], inn = [[x0 + t, z1 - t], [x1 - t, z1 - t], [x1 - t, z0 + t], [x0 + t, z0 + t]];
  for (let k = 0; k < 4; k++) {
    const [a, b, c, d] = [out[k], out[(k + 1) % 4], inn[(k + 1) % 4], inn[k]], at = ([x, z], y) => [x, y, z];
    p.quad(at(a, y0), at(b, y0), at(b, y1), at(a, y1), [low, low, color, color]);
    p.quad(at(a, y1), at(b, y1), at(c, y1), at(d, y1), top);
    if (inner) p.quad(at(d, y0), at(c, y0), at(c, y1), at(d, y1), inner);
  }
}

// Colonna rastremata nel punto (x, z), con le scanalature date da facce alterne chiare e scure e il capitello: cap =
// [raggio, altezza dell'echino, altezza dell'abaco], null = senza.
export function column(p, x, z, { y0, y1, r0, r1 = r0, n = 6, flute = 0.8, cap = null, color }) {
  const top = y1 - (cap ? cap[1] + cap[2] : 0), at = (k, r, y) => [x + r * Math.sin((k + 0.5) / n * TAU), y, z + r * Math.cos((k + 0.5) / n * TAU)];
  for (let k = 0; k < n; k++) {
    const c = k % 2 ? shade(color, flute) : color, low = shade(c, 0.85);
    p.quad(at(k, r0, y0), at(k + 1, r0, y0), at(k + 1, r1, top), at(k, r1, top), [low, low, c, c]);
  }
  if (!cap) return;
  const m = Math.max(4, n >> 1), ab = y1 - cap[2];
  if (cap[1]) drum(p, { x, z, n: m, r0: r1, r1: cap[0], y0: top, y1: ab, color, low: shade(color, 0.7), top: null });
  box(p, [x - cap[0], x + cap[0]], [ab, y1], [z - cap[0], z + cap[0]], shade(color, 1.04), { low: shade(color, 0.95) });
}

// Falda di tegole: dalla gronda a → b al colmo d → c, in n strisce di tinta appena diversa.
export function tiled(p, a, b, c, d, n, color) {
  const at = (q, w, t) => q.map((v, i) => v + (w[i] - v) * t);
  for (let k = 0; k < n; k++) {
    const [s, t] = [k / n, (k + 1) / n], tone = shade(color, n > 1 ? 0.95 + jitter(k * 3 + n) * 0.1 : 1), low = shade(tone, 0.82);
    p.quad(at(a, b, s), at(a, b, t), at(d, c, t), at(d, c, s), [low, low, tone, tone]);
  }
}

// Corpo di fabbrica col tetto a due falde: muri dalla base y0 alla gronda y1, colmo a y2 lungo axis, sporto over; strips =
// strisce di tegole per falda, eave = altezza della fascia d'ombra sotto la gronda.
export function hall(p, [x0, x1], [z0, z1], [y0, y1, y2], { axis = "x", over = 0.6, color, low = shade(color, 0.72), tile = "#b07a5e", hip = 0, strips = 0, eave = 0 }) {
  box(p, [x0, x1], [y0, y1], [z0, z1], color, { low, top: null });
  const drop = (y2 - y1) * over / ((axis === "x" ? z1 - z0 : x1 - x0) / 2), f = faces([x0, x1], [z0, z1]);
  if (eave) for (const g of axis === "x" ? [f.s, f.n] : [f.e, f.w]) wall(p, g, { y0: y1 - drop - eave, y1: y1 - drop, w: 0.06, color: shade(color, 0.6),
    low: shade(color, 0.8) });
  if (strips) {
    const [e, t] = [y1 - drop, axis === "x" ? (z0 + z1) / 2 : (x0 + x1) / 2], at = (a, y, b) => (axis === "x" ? [a, y, b] : [b, y, a]);
    const [a0, a1, b0, b1] = axis === "x" ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
    for (const b of [b0 - over, b1 + over]) tiled(p, at(a0 - over, e, b), at(a1 + over, e, b), at(a1 + over, y2, t), at(a0 - over, y2, t), strips, tile);
    for (const a of [a0 - over, a1 + over]) p.tri(at(a, e, b0 - over), at(a, e, b1 + over), at(a, y2, t), color);
  } else roof(p, [x0 - over, x1 + over], [z0 - over, z1 + over], [y1 - drop, y2], { axis, hip, color: tile, wall: color });
}

// Timpano sul fronte f fra u0 e u1, dalla quota y alto h: fondo rientrato e le due cornici inclinate, spesse edge, sporgenti out;
// back = profondità della falda dietro (0 = nessuna).
export function pediment(p, f, u0, u1, y, h, { color, edge = 0.6, out = 0.5, back = 0, field = shade(color, 0.86), top = shade(color, 1.06) }) {
  const m = (u0 + u1) / 2, slope = h / (m - u0), run = edge / slope;
  p.tri(f(u0, y, 0), f(u1, y, 0), f(m, y + h - edge * 0.5, 0), field);
  for (const [a, s] of [[u0, 1], [u1, -1]]) {
    p.quad(f(a, y, out), f(a + s * run, y, out), f(m, y + h - edge, out), f(m, y + h, out), color);
    p.quad(f(a + s * run, y, out), f(m, y + h - edge, out), f(m, y + h - edge, 0), f(a + s * run, y, 0), shade(color, 0.6));
    p.quad(f(a, y, out), f(m, y + h, out), f(m, y + h, -back), f(a, y, -back), top);
  }
  if (back) p.tri(f(u0, y, -back), f(u1, y, -back), f(m, y + h, -back), shade(color, 0.72));
}

// Tetto a mezzo cono sopra un fronte curvo di raggio r: dalla gronda, sporgente out alla quota y, alla punta sull'asse, alta tip.
export function hood(p, f, { u0, u1, n, r, out, y, tip, color, low = shade(color, 0.85) }) {
  for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map(v => u0 + (u1 - u0) * v / n);
    p.tri(f(a, y, out), f(b, y, out), f(a, tip, -r), [low, low, color]);
  }
}

// Balaustrata sul fronte f: n vani dipinti fra lo zoccolo e il corrimano.
export function rail(p, f, { u0 = 0, u1 = f.span, y, h = 1.3, n, w = 0, color, dark = "#8f8778" }) {
  wall(p, f, { u0, u1, y0: y, y1: y + h, w, color, low: color });
  p.quad(f(u0, y + h, w), f(u1, y + h, w), f(u1, y + h, w - 0.5), f(u0, y + h, w - 0.5), shade(color, 1.05));
  for (let k = 0; k < n; k++) { const u = u0 + (k + 0.5) * (u1 - u0) / n; pane(p, f, u, (u1 - u0) / n * 0.3, y + h * 0.25, y + h * 0.8, dark, w + 0.07); }
}

// Croce o punta: asta sottile da y0 a y1, con la traversa se arm > 0.
export function cross(p, [x, z], y0, y1, color, arm = 0, e = 0.14) {
  box(p, [x - e, x + e], [y0, y1], [z - e, z + e], color);
  if (arm) { const y = y1 - (y1 - y0) * 0.35; box(p, [x - arm, x + arm], [y, y + 2 * e], [z - e, z + e], color); }
}

// --- Tempio dorico ----------------------------------------------------------------------------------------------------
// Peristasi di nx × nz colonne sullo stilobate L × W, coi gradini, la trabeazione [architrave, fregio, cornice] e i due
// frontoni, senza tetto. torn = sui fianchi fregio e cornice restano solo vicino ai capi. Restituisce la quota dello stilobate.
export function doric(p, fine, { L, W, nx, nz, steps, step, tread, h, r0, r1, beam: [a, b, c], gable, stone, flutes, torn = false }) {
  for (let k = 0; k < steps; k++) {
    const e = (steps - 1 - k) * tread, tone = shade(stone, 0.84 + 0.04 * k);
    box(p, [-L / 2 - e, L / 2 + e], [k * step, (k + 1) * step], [-W / 2 - e, W / 2 + e], tone, { low: shade(tone, 0.72), top: k + 1 < steps ? shade(tone,
      1.1) : shade(stone, 0.78) });
  }
  const S = steps * step, X = L / 2 - r0 - 0.1, Z = W / 2 - r0 - 0.1, T = S + h, t = r1 * 2;
  const post = (x, z, k) => column(p, x, z, { y0: S, y1: T, r0, r1, n: fine ? flutes : 4, flute: fine ? 0.76 : 1, cap: fine ? [r0 * 1.2, h * 0.055, h * 0.045] : null,
    color: shade(stone, 0.95 + jitter(k * 7 + nx) * 0.13) });
  for (let i = 0; i < nx; i++) for (const s of [-1, 1]) post(-X + 2 * X * i / (nx - 1), s * Z, i + 40 * s);
  for (let i = 1; i + 1 < nz; i++) for (const s of [-1, 1]) post(s * X, -Z + 2 * Z * i / (nz - 1), i + 90 * s);
  const [ox, oz] = [X + r1, Z + r1], out = r1 * 0.75;
  frame(p, [-ox, ox], [-oz, oz], [T, T + a], t, shade(stone, 1.02));
  // fregio coi triglifi, due per intercolumnio, e cornice sporgente
  const y1 = T + a, y2 = y1 + b, y3 = y2 + c, bay = 2 * X / (nx - 1), keep = bay * 1.15;
  const frieze = (x0, x1, color) => {
    frame(p, [x0, x1], [-oz, oz], [y1, y2], t, color);
    frame(p, [x0 - out, x1 + out], [-oz - out, oz + out], [y2, y3], t + out, shade(color, 1.05), { low: shade(color, 0.7) });
  };
  if (!torn) frieze(-ox, ox, shade(stone, 0.97));
  else for (const s of [-1, 1]) {
    const [i0, i1] = s < 0 ? [-ox, -ox + keep] : [ox - keep, ox];
    box(p, [i0, i1], [y1, y2], [oz - t, oz], shade(stone, 0.97)); box(p, [i0, i1], [y1, y2], [-oz, -oz + t], shade(stone, 0.97));
    box(p, [s * ox - (s > 0 ? t : 0), s * ox + (s > 0 ? 0 : t)], [y1, y2], [-oz, oz], shade(stone, 0.97));
    for (const q of [-1, 1]) box(p, [i0 - (s < 0 ? out : 0), i1 + (s > 0 ? out : 0)], [y2, y3], q > 0 ? [oz - t, oz + out] : [-oz - out, -oz + t], shade(stone, 1.02), {
      low: shade(stone, 0.7) });
    box(p, s > 0 ? [ox - t, ox + out] : [-ox - out, -ox + t], [y2, y3], [-oz - out, oz + out], shade(stone, 1.02), { low: shade(stone, 0.7) });
  }
  if (fine) {
    const f = faces([-ox, ox], [-oz, oz]), mark = shade(stone, 0.55);
    for (const [g, n] of [[f.s, nx], [f.n, nx], [f.e, nz], [f.w, nz]]) for (let k = 0; k <= 2 * (n - 1); k++) {
      const u = 0.55 + (g.span - 1.1) * k / (2 * (n - 1)), along = g === f.s || g === f.n;
      if (torn && along && u > keep && u < g.span - keep) continue;
      for (const e of [-0.24, 0.24]) pane(p, g, u + e, 0.13, y1 + 0.1, y2 - 0.1, mark, 0.06);
      pane(p, g, u, 0.5, y1 - 0.2, y1, shade(stone, 1.12), 0.08);
    }
  }
  for (const f of [line([ox, oz + out], [ox, -oz - out]), line([-ox, -oz - out], [-ox, oz + out])]) pediment(p, f, 0, f.span, y3, gable, { color: shade(stone, 1.03),
    edge: 0.75, out, back: t });
  return S;
}

// --- Pezzi dei torri (torri) -------------------------------------------------
// --- Pezzi generali -------------------------------------------------------------------------------------------------
// Fronte tondo di raggio r attorno al punto (x, z): u in giri, 0 a sud, 0,25 a est.
export function ringAt(x, z, r) {
  const f = ring(r);
  return Object.assign((u, y, w = 0) => { const [a, b, c] = f(u, y, w); return [a + x, b, c + z]; }, { span: 1 });
}

// n file per rows.length ordini di finestre rettangolari fra u0 e u1, larghe 2 × half; rows = [[y0, y1], …]; frame = colore della
// cornice, larga edge.
export function windows(p, f, { u0 = 0, u1 = f.span, n, half, rows, color = WINDOW, w = 0.1, frame = null, edge = 0.35 }) {
  for (let k = 0; k < n; k++) for (const [a, b] of rows) {
    const u = u0 + (u1 - u0) * (k + 0.5) / n;
    if (frame) pane(p, f, u, half + edge, a - edge, b + edge, frame, w);
    pane(p, f, u, half, a, b, color, w + (frame ? 0.1 : 0));
  }
}

// Finestra o porta ad arco come lightTorri di parts.js, con la cornice che scende anche sotto la soglia.
export const lightTorri = (p, f, u, half, sill, spring, o = {}) => light(p, f, u, half, sill, spring, { foot: Math.max(0, sill - (o.edge ?? 0.35) * 0.5), ...o });

// n merli fra u0 e u1, alti h sopra la quota y, larghi share del passo e spessi deep verso l'interno; plain = la sola faccia esterna.
export function merlons(p, f, { u0 = 0, u1 = f.span, n, y, h, share = 0.56, deep = 0.8, w = 0, color, plain = false }) {
  const step = (u1 - u0) / n, low = shade(color, 0.92), side = shade(color, 0.78);
  for (let k = 0; k < n; k++) {
    const m = u0 + (k + 0.5) * step, [a, b] = [m - step * share / 2, m + step * share / 2];
    p.quad(f(a, y, w), f(b, y, w), f(b, y + h, w), f(a, y + h, w), [low, low, color, color]);
    if (plain) continue;
    p.quad(f(a, y + h, w), f(b, y + h, w), f(b, y + h, w - deep), f(a, y + h, w - deep), shade(color, 1.1));
    p.quad(f(a, y, w - deep), f(b, y, w - deep), f(b, y + h, w - deep), f(a, y + h, w - deep), side);
    for (const u of [a, b]) p.quad(f(u, y, w), f(u, y, w - deep), f(u, y + h, w - deep), f(u, y + h, w), side);
  }
}

// Sporto su mensole: dal filo del muro a y0 si allarga di out fino a y1, con n archetti scuri fra le mensole; poi una fascia
// diritta alta lip.
export function corbels(p, f, { u0 = 0, u1 = f.span, n, y0, y1, out, lip = 0, w = 0, color, dark = "#3a3029", cut = 1, seg = 1 }) {
  sweep(p, f, { u0, u1, n: cut, profile: [[w, y0], [w + out, y1], ...(lip ? [[w + out, y1 + lip]] : [])], colors: [[shade(color, 0.8), color], color].slice(0, lip ? 2 : 1) });
  const step = (u1 - u0) / n, at = (u, v) => f(u, y0 + (y1 - y0) * v, w + out * v + 0.08);
  for (let k = 0; k < n; k++) {
    const m = u0 + (k + 0.5) * step, h = step * 0.3;
    if (seg > 1) p.tri(at(m - h, 0.7), at(m + h, 0.7), at(m, 0.97), dark);
    p.quad(at(m - h, 0.12), at(m + h, 0.12), at(m + h, seg > 1 ? 0.7 : 0.9), at(m - h, seg > 1 ? 0.7 : 0.9), dark);
  }
}

// Tetto di un corpo rettangolare chiuso da un parapetto o da merli: piano di tegole alla quota y, dentro il filo di t metri.
export const flat = (p, [x0, x1], [z0, z1], y, color, t = 0.8) => plate(p, [[x0 + t, z1 - t], [x1 - t, z1 - t], [x1 - t, z0 + t], [x0 + t, z0 + t]], y, color);

// Ala a pianta spezzata: muri dalla quota y0 alla y1 a half metri dalla linea path = [[x, z], …], coi cantoni ad angolo vivo, e tetto a
// due falde alto rise che sporge di over; hip = metri di cui il colmo rientra dai due capi; closed = anello. Restituisce i fronti:
// quelli a destra di chi percorre la linea, quelli a sinistra e i due capi.
export function wing(p, path, half, { y0, y1, rise, hip = 0, over = 0.6, color, low = shade(color, 0.8), tile, closed = false }) {
  const n = path.length, legs = closed ? n : n - 1, at = k => path[(k + n) % n];
  const out = k => { const [a, b] = [at(k), at(k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
  const corner = path.map((_, k) => {
    const [a, b] = [out(closed || k ? k - 1 : 0), out(closed || k < n - 1 ? k : n - 2)], c = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / c, (a[1] + b[1]) / c];
  });
  const side = (k, d) => { const i = (k + n) % n; return [path[i][0] + corner[i][0] * d, path[i][1] + corner[i][1] * d]; };
  const ridge = path.map(([x, z], k) => {
    if (closed || (k && k < n - 1)) return [x, y1 + rise, z];
    const [a, b] = out(k ? n - 2 : 0), s = k ? -1 : 1;             // lungo la linea, verso l'interno
    return [x + b * hip * s, y1 + rise, z - a * hip * s];
  });
  const right = [], left = [], dim = shade(tile, 0.8), up = ([x, z]) => [x, y1, z];
  for (let k = 0; k < legs; k++) {
    right.push(line(side(k, half), side(k + 1, half)));
    left.push(line(side(k + 1, -half), side(k, -half)));
    for (const d of [half + over, -half - over]) p.quad(up(side(k, d)), up(side(k + 1, d)), ridge[(k + 1) % n], ridge[k], [dim, dim, tile, tile]);
  }
  const ends = closed ? [] : [line(side(0, -half), side(0, half)), line(side(n - 1, half), side(n - 1, -half))];
  if (!closed && rise) for (const k of [0, n - 1]) p.tri(up(side(k, half + over)), up(side(k, -half - over)), ridge[k], hip ? [dim, dim, tile] : color);
  for (const f of [...right, ...left, ...ends]) wall(p, f, { y0, y1, color, low });
  return { right, left, ends };
}

// --- Pezzi dei ponti (ponti) -------------------------------------------------
export const NEAR = "#335873", DARK = "#20333f";

// --- Pezzi generali -------------------------------------------------------------------------------------------------
export const at = (v, x) => (typeof v === "function" ? v(x) : v);

export const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, k) => lerp(a, b, k / n));

// Valore in x della linea spezzata che passa per i punti [[x, valore], …], costante oltre i due capi.
export function along(points, x) {
  if (x <= points[0][0]) return points[0][1];
  const k = points.findIndex(q => q[0] >= x);
  if (k < 0) return points.at(-1)[1];
  const [[a, u], [b, v]] = [points[k - 1], points[k]];
  return lerp(u, v, (x - a) / (b - a));
}

// Vano ad arco fra le ascisse a e b: punti [x, y] dal piede sinistro (quota base) al destro, imposte a spring, arco alto rise in
// seg tratti; pointed = a sesto acuto, due archi di cerchio che si incontrano in chiave.
export function archway(a, b, { base, spring, rise, seg = 10, pointed = false }) {
  const feet = c => [[a, base], ...(spring > base + 0.01 ? c : c.slice(1, -1)), [b, base]];
  if (!pointed) return feet(arc(a, b, spring, rise, seg));
  const half = (b - a) / 2, R = (half * half + rise * rise) / (2 * half), end = Math.asin(Math.min(1, rise / R)), n = Math.ceil(seg / 2);
  const left = Array.from({ length: n + 1 }, (_, i) => { const t = end * i / n; return [a + R - R * Math.cos(t), spring + R * Math.sin(t)]; });
  return feet([...left, ...left.slice(0, -1).reverse().map(([x, y]) => [a + b - x, y])]);
}

// Contorno di un ponte da from a to: sopra la linea top(x) in n tratti, sotto i vani openings (archway) fra le pile a quota base.
export function profile({ from, to, base = 0, top, openings, n = 8 }) {
  return [[from, base], ...openings.flat(), [to, base], ...steps(to, from, n).map(x => [x, at(top, x)])];
}

// Ghiera di un arco: conci larghi wide attorno ai punti pts dell'arco, a quota z, alternando i colori di colors.
export function voussoirs(p, pts, z, wide, colors) {
  const out = pts.map((q, k) => {
    const [a, b] = [pts[Math.max(0, k - 1)], pts[Math.min(pts.length - 1, k + 1)]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [q[0] - (b[1] - a[1]) / d * wide, q[1] + (b[0] - a[0]) / d * wide];
  });
  for (let k = 0; k + 1 < pts.length; k++) p.quad([...pts[k], z], [...pts[k + 1], z], [...out[k + 1], z], [...out[k], z], colors[k % colors.length]);
}

// Trave lungo x da from a to in n tratti, fra z0 e z1 e fra le quote y0(x) e y1(x) (numeri o funzioni): fianchi, faccia di sopra e
// testate. z può essere anche una funzione di x.
export function beam(p, { from, to, n = 1, z, y0, y1, color, low = shade(color, 0.82), top = shade(color, 1.08), ends = true }) {
  const xs = steps(from, to, n), cut = xs.map(x => { const [a, b] = at(z, x); return [[x, at(y0, x), a], [x, at(y1, x), a], [x, at(y1, x), b], [x, at(y0, x), b]]; });
  for (let k = 0; k < n; k++) {
    const [a, b] = [cut[k], cut[k + 1]];
    p.quad(a[0], b[0], b[1], a[1], [low, low, color, color]);
    p.quad(a[3], b[3], b[2], a[2], [low, low, color, color]);
    if (top) p.quad(a[1], b[1], b[2], a[2], top);
  }
  if (ends) for (const c of [cut[0], cut[n]]) p.quad(...c, [low, color, color, low]);
}

// Pilastro o gamba fra i rettangoli orizzontali a (in basso) e b (in alto), [x, y, z, mezza larghezza lungo x, mezza lungo z]: dritto,
// inclinato o rastremato. Quattro facce, chiuso in cima.
export function strut(p, a, b, color, { low = shade(color, 0.75), top = color } = {}) {
  const ringOf = ([x, y, z, w, d]) => [[x - w, y, z + d], [x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d]], [q, t] = [ringOf(a), ringOf(b)];
  for (let k = 0; k < 4; k++) p.quad(q[k], q[(k + 1) % 4], t[(k + 1) % 4], t[k], [low, low, color, color]);
  if (top) p.quad(...t, top);
}

// Mezza profondità alla coordinata x di uno zoccolo ovale lungo da −end a end e profondo 2 × deep: i capi sono larghi blunt volte il
// centro.
export const oval = (end, deep, blunt = 0.5) => x => deep * (blunt + (1 - blunt) * Math.sqrt(Math.max(0, 1 - (x / end) ** 2)));

// Fiume fra due rive: acqua fra le ascisse water, in ombra sotto il ponte largo 2 × shadow; di qua e di là i terrapieni fino a ±end,
// alti high (uno o due valori), col muro a filo dell'acqua. deep(x) = mezza profondità dello zoccolo.
export function river(p, { water: [x0, x1], end, deep, shadow, high, n = 8, level = 0.3, quay, quayLow = shade(quay, 0.7), ground }) {
  const rows = x => { const d = deep(x), s = Math.min(shadow + 3, d * 0.9); return [[-d, WATER], [-s, NEAR], [0, DARK], [s, NEAR], [d, WATER]]; };
  const xs = steps(x0, x1, n);
  for (let k = 0; k < n; k++) {
    const [a, b] = [xs[k], xs[k + 1]], [ra, rb] = [rows(a), rows(b)];
    for (let j = 0; j < 4; j++) p.quad([a, level, ra[j][0]], [b, level, rb[j][0]], [b, level, rb[j + 1][0]], [a, level, ra[j + 1][0]], [ra[j][1], ra[j][1], ra[j + 1][1], ra[j + 1][1]]);
  }
  [[x0, -end], [x1, end]].forEach(([x, e], k) => {
    const edge = steps(x, e, Math.max(2, Math.round(n / 2)));
    prism(p, [...edge.map(v => [v, deep(v)]), ...edge.reverse().map(v => [v, -deep(v)])], 0, Array.isArray(high) ? high[k] : high, { color: quay, low: quayLow, top: ground });
  });
}

// Rilievo sotto un ponte: superficie sulle ascisse xs e su nz file da −deep(x) a deep(x), alta y(x, v) con v da −1 a 1 lungo z; al bordo
// scende a zero con una falda larga fall (frazione di v). color(x, y, z) = colore del vertice.
export function relief(p, { xs, nz, deep, y, fall = 0.4, color }) {
  const down = v => Math.min(1, Math.max(0, (1 - Math.abs(v)) / fall));
  slope(p, { nx: xs.length - 1, nz, at: (i, j) => { const x = xs[i], v = -1 + 2 * j / nz; return [x, y(x, v) * smooth(down(v)), v * deep(x)]; }, color });
}

// --- Pezzi dei acque (acque) -------------------------------------------------
// Alzata di un arco a tutto sesto di mezza luce half, un millimetro in più perché l'arrotondamento non lo renda ribassato.
export const semicircle = half => half + 0.001;

// Punto (u, v) di una maglia grid[j][i], fra i vertici: u e v da 0 a 1.
export function onGrid(grid, u, v) {
  const a = u * (grid[0].length - 1), b = v * (grid.length - 1), i = Math.min(grid[0].length - 2, Math.floor(a)), j = Math.min(grid.length - 2, Math.floor(b));
  return [0, 1, 2].map(k => lerp(lerp(grid[j][i][k], grid[j][i + 1][k], a - i), lerp(grid[j + 1][i][k], grid[j + 1][i + 1][k], a - i), b - j));
}

// Monti attorno a una valle che si apre a sud: line = [[x, y], …] è il profilo del versante, dal fondo della valle (quota 0) fuori
// fino al bordo (quota 0), uguale nei due lati; l'impronta è l'ellisse di semiassi line.at(-1)[0] e rz, con la bocca larga ± wide.
// La valle comincia a z = z0. lake = { y, rim, rows, shore }: dietro z0 il versante gira attorno a un lago alla quota y; rim = indice del punto
// della linea che fa da sponda, shore(t) = [x, z] della sponda, t da 0 (est) a 1 (ovest). Senza lake la valle è aperta anche a nord.
// Le quote calano fino a zero nell'ultimo tratto (da open a 1) verso la bocca. Restituisce le maglie disegnate: [est, ovest] senza
// lago, [tutto] col lago.
export function hills(p, { line: profile, rz, wide, z0 = 0, n, open = 0.4, lake = null, rough = 0, swell = 0.06, color }) {
  const RX = profile.at(-1)[0], x0 = profile[0][0], end = Math.asin(wide / RX), start = Math.acos(z0 / rz);
  const share = profile.map(([x]) => (x - x0) / (RX - x0));
  // sezione della valle: v da 0 (z0) a 1 (la bocca), s = lato, way = 1 verso sud, −1 verso nord
  const section = (v, s, way = 1) => {
    const a = lerp(start, end, v), edge = [RX * Math.sin(a), rz * Math.cos(a)], foot = [lerp(x0, wide, v ** 4), lerp(z0, rz * Math.cos(end), v)];
    const k = 1 - smooth((v - open) / (1 - open));
    return profile.map(([, y], j) => {
      const off = rough * jitter(j * 7 + v * 91 + s * 3 + way) * Math.min(1, v * 8) * k * (j && j < profile.length - 1 ? 1 : 0);
      return [s * (lerp(foot[0], edge[0], share[j]) + off), y * k, way * lerp(foot[1], edge[1], share[j])];
    });
  };
  const steps = Array.from({ length: n + 1 }, (_, k) => k / n), inward = [...steps].reverse(), grids = [];
  const draw = sections => { const grid = profile.map((_, j) => sections.map(q => q[j])); p.sheet(grid, color); grids.push(grid); };
  if (!lake) for (const s of [1, -1]) draw([...inward.map(v => section(v, s, -1)), ...steps.slice(1).map(v => section(v, s))]);
  else draw([...inward.map(v => section(v, 1)), ...Array.from({ length: lake.rows - 1 }, (_, k) => {
    const t = (k + 1) / lake.rows, a = start + (TAU - 2 * start) * t, shore = lake.shore(t), edge = [RX * Math.sin(a), rz * Math.cos(a)];
    return profile.map(([, y], j) => {
      const u = j <= lake.rim ? 0 : (share[j] - share[lake.rim]) / (1 - share[lake.rim]);
      return [lerp(shore[0], edge[0], u), j <= lake.rim ? lake.y - 1.5 : y * (1 + (j < profile.length - 1 ? swell * Math.sin(t * 19 + j) : 0)), lerp(shore[1], edge[1], u)];
    });
  }), ...steps.map(v => section(v, -1))]);
  return grids;
}

// Nave oneraria romana lunga L, con la vela quadra: posizione, giro attorno alla verticale; high = quante volte è più alta del vero.
export function ship(p, [x, y, z], L, ry, fine, high = 1) {
  p.within(moved(x, y, z, ry), () => {
    const W = L * 0.15, H = L * 0.13 * high, mast = L * 0.62 * high, hull = "#7d5537";
    const deck = [[-L / 2, 0], [-L * 0.34, W], [L * 0.24, W], [L / 2, 0], [L * 0.24, -W], [-L * 0.34, -W]];
    const keel = deck.map(([a, b]) => [a * 0.8, b * 0.55]), lift = k => (k === 0 ? H * 1.7 : k === 3 ? H * 1.35 : H);
    deck.forEach((a, k) => {
      const b = deck[(k + 1) % 6], [c, d] = [keel[k], keel[(k + 1) % 6]], q = (k + 1) % 6;
      p.quad([c[0], 0, c[1]], [d[0], 0, d[1]], [b[0], lift(q), b[1]], [a[0], lift(k), a[1]], [shade(hull, 0.6), shade(hull, 0.6), hull, hull]);
    });
    plate(p, deck.map(([a, b]) => [a * 0.96, b * 0.92]), H * 0.8, "#c79f6b");
    if (fine) box(p, [-L * 0.36, -L * 0.2], [H * 0.8, H * 1.7], [-W * 0.6, W * 0.6], "#b98a56", { top: TILE });
    if (fine) box(p, [-L * 0.012, L * 0.012], [H * 0.8, mast], [-L * 0.012, L * 0.012], "#5b4330");
    const belly = L * 0.1, s = L * 0.24, rows = [[H * 1.8, 0], [(H * 1.8 + mast) / 2, belly], [mast, 0]];
    for (const [k, [a, b]] of [[rows[0], rows[1]], [rows[1], rows[2]]].entries()) p.quad([a[1], a[0], -s], [a[1], a[0], s], [b[1], b[0], s], [b[1], b[0], -s], k ? "#f3ead2" : "#e2d3ae");
  });
}

// Fascia di costa lungo l'ellisse rx × rz, dall'angolo a0 ad a1 (0 a sud, poi verso est): dal bordo, a quota zero, sale in dentro fino a y
// sulla stessa ellisse ridotta di k; restituisce il contorno interno.
export function coast(p, { rx, rz, k, a0, a1, n, y, color }) {
  const at = (i, q) => { const a = lerp(a0, a1, i / n); return [rx * q * Math.sin(a), rz * q * Math.cos(a)]; };
  slope(p, { nx: n, nz: 2, color, at: (i, j) => { const [x, z] = at(i, [1, (1 + k) / 2, k][j]); return [x, [0, y * 0.8, y][j], z]; } });
  return Array.from({ length: n + 1 }, (_, i) => at(i, k));
}

// Mare piatto alla quota y sull'ellisse rx × rz.
export function sea(p, rx, rz, y, fine) {
  coast(p, { rx, rz, k: 0.985, a0: 0, a1: TAU, n: fine ? 48 : 14, y, color: () => WATER });
  plate(p, round(rx * 0.985, rz * 0.985, fine ? 48 : 14), y, WATER);
}

// Magazzino romano lungo il fronte f da u0 a u1, profondo deep e alto tall in gronda: arcate verso la banchina, tetto a due falde
// affiancate.
export function horreum(p, f, { u0, u1, w = 0, deep, tall, y, n, fine }) {
  const WALL = "#d9b48c", at = (u, h, d) => f(u, h, w - d), roofs = 2;
  if (fine) arcade(p, f, { u0, u1, n, y0: y, y1: y + tall, w, open: 0.56, spring: y + tall * 0.42, rise: tall * 0.2, seg: 3, depth: deep * 0.12, color: WALL, low: shade(WALL, 0.82) });
  else arcade(p, f, { u0, u1, n: 2, y0: y, y1: y + tall, w, open: 0.6, spring: y + tall * 0.6, seg: 1, color: WALL, low: shade(WALL, 0.82) });
  for (const [a, b] of [[[u1, 0], [u1, deep]], [[u1, deep], [u0, deep]], [[u0, deep], [u0, 0]]]) p.quad(at(a[0], y, a[1]), at(b[0], y, b[1]),
    at(b[0], y + tall, b[1]), at(a[0], y + tall, a[1]), [shade(WALL, 0.65), shade(WALL, 0.65), shade(WALL, 0.9), shade(WALL, 0.9)]);
  for (let k = 0; k < roofs; k++) {
    const [a, b] = [k, k + 1].map(v => deep * v / roofs), m = (a + b) / 2, up = y + tall * 1.42, low = shade(TILE, 0.82);
    p.quad(at(u0, y + tall, a), at(u1, y + tall, a), at(u1, up, m), at(u0, up, m), [low, low, "#c07a5e", "#c07a5e"]);
    p.quad(at(u0, y + tall, b), at(u1, y + tall, b), at(u1, up, m), at(u0, up, m), [low, low, "#b06f55", "#b06f55"]);
    for (const u of [u0, u1]) p.tri(at(u, y + tall, a), at(u, y + tall, b), at(u, up, m), shade(WALL, 0.92));
  }
  if (fine) band(p, f, { u0, u1, y0: y + tall * 0.72, y1: y + tall * 0.79, w, out: deep * 0.03, color: "#efdcb4" });
}

// Alberi sparsi sulla maglia grid: count punti con v fra v0 e v1 dove ok(x, y, z) è vero; draw(punto, k) li disegna.
export function scatter(grid, { count, v: [v0, v1], u: [u0, u1] = [0, 1], seed = 0, ok = () => true }, draw) {
  for (let k = 0; k < count; k++) {
    const q = onGrid(grid, lerp(u0, u1, jitter(k * 3 + seed)), lerp(v0, v1, jitter(k * 5 + seed + 1)));
    if (ok(...q)) draw(q, k);
  }
}

export const PINE = "#50734a", LEAF = "#6c9148";

export const conifer = (p, [x, y, z], h, k) => tree(p, [x, y - h * 0.08, z], h, h * 0.27, shade(PINE, 0.82 + jitter(k * 11) * 0.4));

export function broadleaf(p, [x, y, z], r, k) { ball(p, [x, y + r * 0.7, z], r, shade(LEAF, 0.78 + jitter(k * 13) * 0.4), 5); }

// Prato quasi piano: una lastra alta y sull'ellisse rx × rz, col bordo che scende a zero.
export function lawn(p, rx, rz, y, fine, color = meadow) {
  const n = fine ? 48 : 18, edge = round(rx, rz, n, 0.8);
  slope(p, { nx: n, nz: 3, color, at: (i, j) => {
    const [x, z] = edge[i % n], k = [1, 0.93, 0.5, 0][j];
    return [x * k, j ? y : 0, z * k];
  } });
}

// --- Pezzi dei tipi (tipi) -------------------------------------------------
export const STONE = "#d9c69c";

// --- Pezzi ----------------------------------------------------------------------------------------------------------
// Striscia di campagna che segue un asse z = axis(x) da −rx a rx: piana a quota level(x) entro half dall'asse, poi scende
// dolce fino a 0 sul bordo, che dista wide(x) dall'asse. nx = tratti lungo l'asse, nz = tratti di ogni scarpata.
export function country(p, { rx, axis, level, half, wide, nx, nz, color = meadow }) {
  const off = [...Array.from({ length: nz }, (_, j) => -1 + j / nz), -0, 0, ...Array.from({ length: nz }, (_, j) => (j + 1) / nz)];
  slope(p, { nx, nz: off.length - 1, color, at: (i, j) => {
    const x = -rx + 2 * rx * i / nx, t = Math.abs(off[j]), s = j <= nz ? -1 : 1;
    return [x, level(x) * (1 - smooth(t)), axis(x) + s * (half + (wide(x) - half) * t)];
  } });
}

// Ruscello lungo z fra −rz e rz alla quota y, che serpeggia fuori dal passaggio dell'opera: winding sposta allo stesso modo la valle.
export const winding = (rx, sway) => ([x, y, z]) => [x + sway * Math.sin(z / 9) * smooth((Math.abs(z) - 13) / 14) * smooth((rx - Math.abs(x)) / 45), y, z];

export function brook(p, { half, rz, y, n }) {
  for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map(i => -rz + 2 * rz * i / n);
    p.quad([-half, y, a], [half, y, a], [half, y, b], [-half, y, b], WATER);
  }
}

// Contorno a mandorla per wide: larga rz al centro, end alle estremità.
export const almond = (rx, rz, end) => x => end + (rz - end) * Math.sqrt(Math.max(0, 1 - (x / rx) ** 4));

// Nastro lungo l'asse da x0 a x1, fra le distanze a e b, alla quota level(x) + up; con side scende di tanto ai due bordi.
export function ribbon(p, { x0, x1, n, axis, level, a, b, up, color, side = 0 }) {
  for (let k = 0; k < n; k++) {
    const [u, v] = [k, k + 1].map(i => x0 + (x1 - x0) * i / n), at = (x, d, y = up) => [x, level(x) + y, axis(x) + d];
    p.quad(at(u, a), at(v, a), at(v, b), at(u, b), typeof color === "function" ? color(k) : color);
    if (side) for (const d of [a, b]) p.quad(at(u, d, up - side), at(v, d, up - side), at(v, d), at(u, d), shade(typeof color === "function" ? color(k) : color, 0.7));
  }
}

// Casa di campagna col tetto a due falde: centro, larghezza, profondità, gronda.
export function house(p, [x, y, z], w, d, h, color, fine) {
  box(p, [x - w / 2, x + w / 2], [y, y + h], [z - d / 2, z + d / 2], color, { top: null });
  roof(p, [x - w / 2 - 0.8, x + w / 2 + 0.8], [z - d / 2 - 0.8, z + d / 2 + 0.8], [y + h - 0.3, y + h + d * 0.36], { color: TILE, wall: shade(color, 0.95) });
  if (!fine) return;
  const f = line([x - w / 2, z + d / 2], [x + w / 2, z + d / 2]);
  for (const [u, half, y0, y1] of [[0.5, 0.09, 0, 0.5], [0.2, 0.07, 0.35, 0.65], [0.8, 0.07, 0.35, 0.65]]) {
    p.quad(...[[-1, y0], [1, y0], [1, y1], [-1, y1]].map(([s, v]) => f((u + s * half) * w, y + v * h, 0.1)), WINDOW);
  }
}
