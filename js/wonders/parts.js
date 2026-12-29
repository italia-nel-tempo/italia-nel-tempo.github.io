// Pezzi con cui si costruiscono i modelli delle meraviglie (templi.js, torri.js e gli altri gruppi): muri ad arcate, colonnati, torri, cupole con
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
// sotto −1 finiscono nel terreno. soil = il colore che il cilindro prende scendendo, dove il suolo non è verde.
export function work(id, form, draw, { turned = false, foot = null, soil } = {}) {
  return Object.assign(model((p, fine) => draw(p, fine, form)), { id, form, turned, foot: foot && model(foot), soil });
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
// Poligono orizzontale [[x, z], …] alla quota y.
export function plate(p, pts, y, color) {
  const flat = pts.map(([x, z]) => new THREE.Vector2(x, z));
  for (const t of THREE.ShapeUtils.triangulateShape(flat, [])) p.tri(...t.map(k => [pts[k][0], y, pts[k][1]]), color);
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
