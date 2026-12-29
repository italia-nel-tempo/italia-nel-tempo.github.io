// Di chi è ogni punto della plancia: il colore di chi governa e i confini, disegnati nel frammento.
//
// Due trame grandi quanto la tavola di righe e colonne della griglia: tTint col colore e il peso della tinta di ogni cella,
// tOwners col numero del suo stato, i lati che danno su un altro stato e il genere della cella. In Italia la tinta è della
// tessera e il confine corre lungo i suoi lati. Fuori ogni punto prende lo stato che pesa di più fra le sette celle attorno,
// con un peso che scende con la distanza, e il confine sta dove i due pesi maggiori si equivalgono: è una curva e gli
// esagoni non si vedono. Le tessere non contano per i punti fuori: così i due confini si toccano esattamente negli angoli.
// Una briciola di costa, terra in una cella di mare, prende lo stato dalle celle di terra attorno, tessere comprese.
import * as THREE from "three";

const RADIUS_KM = 2.5;              // il peso di una cella a r km è exp(-(r / RADIUS_KM)²), meno il suo valore dove finiscono le sette celle
const GLOW = [1, 0.95, 0.75], GLOW_WEIGHT = 0.6;        // schiarimento di una cella che lampeggia, e suo peso massimo
const SEA = 0, LAND = 1, TILE = 2;  // genere di una cella: mare, terra fuori dall'Italia, tessera
const LIT = 64;                     // accanto ai bit dei lati: la cella, o una che conta per i suoi punti, lampeggia

// Da usare dopo GROUND_GLSL.
export const TINT_GLSL = /* glsl */`
  uniform sampler2D tTint;          // colore (sRGB) e peso
  uniform sampler2D tLines;         // per ogni stato il colore del suo confine; opaco se si disegna
  uniform usampler2D tOwners;       // stato (due byte), lati di confine (bit 0–5, da nord-est in senso orario) e lampeggio (bit 6), genere
  uniform vec4 uCells;              // prima riga, prima colonna, righe, colonne
  uniform vec2 uHex;                // D, passo tra le righe

  const uint SEA = ${SEA}u, TILE = ${TILE}u;

  vec2 cellCenter(vec2 kj) { return vec2((kj.y + .5 * mod(kj.x, 2.)) * uHex.x, kj.x * uHex.y); }
  vec2 cellAt(vec2 p) {
    float k = floor(p.y / uHex.y);
    vec2 a = vec2(k, floor(p.x / uHex.x - .5 * mod(k, 2.) + .5));
    vec2 b = vec2(k + 1., floor(p.x / uHex.x - .5 * mod(k + 1., 2.) + .5));
    vec2 da = p - cellCenter(a), db = p - cellCenter(b);
    return dot(da, da) < dot(db, db) ? a : b;
  }
  ivec2 texelOf(vec2 kj) { return ivec2(kj.yx - uCells.yx + .5); }
  // La cella di riga e colonna kj, SEA fuori dalla tavola.
  uvec4 cellOf(vec2 kj) {
    vec2 at = kj - uCells.xy;
    if (at.x < -.5 || at.y < -.5 || at.x > uCells.z - .5 || at.y > uCells.w - .5) return uvec4(0);
    return texelFetch(tOwners, texelOf(kj), 0);
  }
  int stateOf(uvec4 cell) { return int(cell.r + cell.g * 256u); }
  // Versi dei sei lati di una cella, da nord-est in senso orario.
  const vec2 SIDES[6] = vec2[6](vec2(.5, -.8660254), vec2(1., 0.), vec2(.5, .8660254), vec2(-.5, .8660254), vec2(-1., 0.), vec2(-.5, -.8660254));

  // Metà dello spessore di un confine, in pixel della tela: più sottile da lontano.
  float lineWidth(float close, float far) { return mix(close, far, smoothstep(200., 900., uHaze)) * uRatio; }

  // Tinta e confine nel punto p fuori dalle tessere, nella cella kj; dx, dy: derivate di p.
  void abroad(vec2 p, vec2 kj, vec2 dx, vec2 dy, out vec4 tint, out vec4 line) {
    uvec4 own = cellOf(kj);
    tint = line = vec4(0.);
    if (own.b == 0u) {                                  // attorno niente terra, o un solo stato e nessuna cella che lampeggia
      if (own.a != SEA) tint = texelFetch(tTint, texelOf(kj), 0);
      return;
    }
    int states[7], found = 0;
    float weight[7];
    vec2 slope[7];                                      // quanto il peso cresce verso est e verso sud
    vec4 colors[7];
    const float K = ${(1 / RADIUS_KM ** 2).toFixed(4)};
    float cut = exp(-K * uHex.x * uHex.x * 4. / 3.);
    for (int q = 0; q < 7; q++) {
      vec2 center = cellCenter(kj);
      if (q > 0) center += SIDES[q - 1] * uHex.x;
      vec2 away = p - center;
      float fall = exp(-K * dot(away, away)), w = fall - cut;
      if (w <= 0.) continue;
      vec2 at = q > 0 ? cellAt(center) : kj;
      uvec4 cell = cellOf(at);
      if (cell.a == SEA || cell.a == TILE && own.a != SEA) continue;
      int s = stateOf(cell), k = 0;
      while (k < found && states[k] != s) k++;
      if (k == found) { states[k] = s; weight[k] = 0.; slope[k] = vec2(0.); colors[k] = vec4(0.); found++; }
      vec4 c = texelFetch(tTint, texelOf(at), 0);
      weight[k] += w;
      slope[k] -= 2. * K * fall * away;
      colors[k] += w * vec4(c.rgb * c.a, c.a);
    }
    if (found == 0) return;
    int first = 0, second = -1;
    for (int k = 1; k < found; k++) {
      if (weight[k] > weight[first]) { second = first; first = k; }
      else if (second < 0 || weight[k] > weight[second]) second = k;
    }
    tint = colors[first] / weight[first];
    if (second >= 0) {
      // pixel dal confine, e quanto questo punto è del primo dei due stati
      vec2 g = slope[first] - slope[second];
      float d = (weight[first] - weight[second]) / max(length(vec2(dot(g, dx), dot(g, dy))), 1e-6), mine = min(.5 + d, 1.);
      tint = mix(colors[second] / weight[second], tint, mine);
      vec4 a = texelFetch(tLines, ivec2(states[first], 0), 0), b = texelFetch(tLines, ivec2(states[second], 0), 0);
      line = mix(vec4(b.rgb * b.a, b.a), vec4(a.rgb * a.a, a.a), mine);
      line.rgb /= max(line.a, 1e-3);
      float wide = lineWidth(1.4, .8);
      line.a *= 1. - smoothstep(wide - .5, wide + .5, d);
    }
    tint.rgb /= max(tint.a, 1e-3);
  }
`;

// Manda alla scheda grafica solo i tratti di riga toccati da touch(posto) dopo l'ultima volta; tutta la trama la prima volta,
// dopo renew() e quando il cambio è di oltre metà delle celle.
function sender(texture) {
  const { width, height } = texture.image, from = new Int32Array(height).fill(width), to = new Int32Array(height).fill(-1);
  let whole = true;
  texture.onUpdate = () => { whole = false; from.fill(width); to.fill(-1); };
  function send() {
    texture.clearUpdateRanges();
    let sum = 0;
    for (let r = 0; r < height; r++) sum += Math.max(0, to[r] - from[r] + 1);
    if (!whole && sum <= width * height / 2) {
      for (let r = 0; r < height; r++) if (to[r] >= 0) texture.addUpdateRange((r * width + from[r]) * 4, (to[r] - from[r] + 1) * 4);
    }
    texture.needsUpdate = true;
  }
  return {
    touch(at) {
      const r = Math.floor(at / width), c = at - r * width;
      if (c < from[r]) from[r] = c;
      if (c > to[r]) to[r] = c;
    },
    touchAll() { from.fill(0); to.fill(width - 1); },
    send,
    renew() { whole = true; send(); },
  };
}

// grid = makeGrid(board). texture e owners sono tTint e tOwners; uniforms, le uniformi di TINT_GLSL.
export function createTint(grid, board) {
  const { n, italy, d, row, table: { k0, j0, rows, cols, index } } = grid;
  const picture = (format, width, height) => new THREE.DataTexture(new Uint8Array(width * height * 4), width, height, format);
  const texture = picture(THREE.RGBAFormat, cols, rows), owners = picture(THREE.RGBAIntegerFormat, cols, rows);
  const colors = texture.image.data, cells = owners.image.data, tintSender = sender(texture), ownerSender = sender(owners);

  const place = new Int32Array(n), near = new Int32Array(n * 6);        // posto di ogni cella nelle trame; vicini nell'ordine dei lati
  index.forEach((i, at) => { if (i >= 0) place[i] = at; });
  // Per una cella fuori dall'Italia le tessere non contano: tra i suoi vicini non ci sono (-1).
  for (let i = 0, q = 0; i < n; i++) for (let e = 0; e < 6; e++, q++) near[q] = i < italy || grid.across[q] >= italy ? grid.across[q] : -1;

  // I centri delle sei celle attorno a quella di centro (x, z), nell'ordine dei lati.
  const around = (x, z) => [[d / 2, -row], [d, 0], [d / 2, row], [-d / 2, row], [-d, 0], [-d / 2, -row]].map(([a, b]) => [x + a, z + b]);

  const now = new Int16Array(n);    // stato di ogni cella, 0 = nessuno
  for (let i = 0; i < n; i++) {
    cells[place[i] * 4 + 3] = i < italy ? TILE : LAND;
    // nelle celle di mare i lati dicono dove c'è terra
    for (let e = 0; e < 6; e++) {
      if (grid.across[i * 6 + e] >= 0) continue;
      const [x, z] = around(...grid.center(i))[e], k = Math.round(z / row), c = Math.round(x / d - (k & 1) / 2) - j0;
      if (k >= k0 && k < k0 + rows && c >= 0 && c < cols) cells[((k - k0) * cols + c) * 4 + 2] |= 1 << (e + 3) % 6;
    }
  }

  function markSides(i) {
    const own = now[i], at = place[i];
    let bits = cells[at * 4 + 2] & LIT;
    for (let e = 0, q = i * 6; e < 6; e++, q++) if (near[q] >= 0 && now[near[q]] !== own) bits |= 1 << e;
    if (cells[at * 4 + 2] === bits) return;
    cells[at * 4 + 2] = bits;
    ownerSender.touch(at);
  }

  // state = lo stato di ogni cella (si copia). Restituisce le celle che hanno cambiato stato.
  function setOwners(state) {
    const changed = [];
    for (let i = 0; i < n; i++) {
      if (now[i] === state[i]) continue;
      now[i] = state[i];
      changed.push(i);
      const at = place[i];
      cells[at * 4] = state[i] & 255;
      cells[at * 4 + 1] = state[i] >> 8;
      ownerSender.touch(at);
    }
    if (!changed.length) return changed;
    if (changed.length * 7 > n) for (let i = 0; i < n; i++) markSides(i);
    else {
      for (const i of changed) {
        markSides(i);
        for (const j of grid.neighbors(i)) if (j >= 0) markSides(j);
      }
    }
    ownerSender.send();
    return changed;
  }

  // Le celle che lampeggiano, al posto di quelle di prima. Il segno serve solo fuori dall'Italia, dove la tinta di una cella
  // entra anche nelle vicine.
  let glowing = [];
  function setGlow(list) {
    if (!glowing.length && !list.length) return;
    for (const [some, bit] of [[glowing, 0], [list, LIT]]) {
      for (const i of some) {
        if (i < italy) continue;
        light(i, bit);
        for (let q = i * 6; q < i * 6 + 6; q++) if (near[q] >= 0) light(near[q], bit);
      }
    }
    glowing = list;
    ownerSender.send();
  }
  function light(i, bit) {
    const at = place[i], bits = cells[at * 4 + 2];
    if ((bits & LIT) === bit) return;
    cells[at * 4 + 2] = bits ^ LIT;
    ownerSender.touch(at);
  }

  // tint(i, c) mette in c il colore da mescolare al terreno nella cella i e restituisce il peso (0 = nessuna tinta);
  // glow(i), se c'è, dà lo schiarimento del lampeggio tra 0 e 1. Ridipinge le celle di list, tutte se null.
  const c = new THREE.Color(), rgb = { r: 0, g: 0, b: 0 }, texels = new Uint32Array(colors.buffer);
  function paint(tint, glow = null, list = null) {
    let r = NaN, g = NaN, b = NaN, weight = NaN, shine = 0, texel = 0;  // l'ultima tinta scritta: celle di seguito hanno spesso la stessa
    const each = i => {
      const w = tint(i, c), light = glow ? GLOW_WEIGHT * glow(i) : 0, at = place[i];
      if (w === 0 && light === 0) { texels[at] = 0; return; }
      if (w === weight && light === shine && c.r === r && c.g === g && c.b === b) { texels[at] = texel; return; }
      const all = w + light - w * light, own = w * (1 - light);
      c.getRGB(rgb, THREE.SRGBColorSpace);
      colors[at * 4] = Math.round(255 * (rgb.r * own + GLOW[0] * light) / all);
      colors[at * 4 + 1] = Math.round(255 * (rgb.g * own + GLOW[1] * light) / all);
      colors[at * 4 + 2] = Math.round(255 * (rgb.b * own + GLOW[2] * light) / all);
      colors[at * 4 + 3] = Math.round(255 * all);
      r = c.r; g = c.g; b = c.b; weight = w; shine = light; texel = texels[at];
    };
    if (list) for (const i of list) { each(i); tintSender.touch(place[i]); }
    else {
      for (let i = 0; i < n; i++) each(i);
      tintSender.touchAll();
    }
    if (!list || list.length) tintSender.send();
  }

  // Confini: line(s, c) mette in c il colore di quello dello stato s (1…count) e dice se si disegna. Lo stato 0 non ne ha.
  function setLines(count, line) {
    const lines = picture(THREE.RGBAFormat, count + 1, 1), { data } = lines.image;
    for (let s = 1; s <= count; s++) {
      if (!line(s, c)) continue;
      c.getRGB(rgb, THREE.SRGBColorSpace);
      data.set([rgb.r, rgb.g, rgb.b, 1].map(v => Math.round(255 * Math.min(1, v))), s * 4);
    }
    lines.needsUpdate = true;
    uniforms.tLines.value.dispose();
    uniforms.tLines.value = lines;
  }

  const uniforms = {
    tTint: { value: texture }, tOwners: { value: owners }, tLines: { value: picture(THREE.RGBAFormat, 1, 1) },
    uCells: { value: new THREE.Vector4(k0, j0, rows, cols) }, uHex: { value: new THREE.Vector2(d, row) },
  };

  // Lo stato del punto (x, z), con la stessa regola del disegno: 0 dove non c'è o non è noto.
  const cut = Math.exp(-(d * d * 4 / 3) / RADIUS_KM ** 2);
  function ownerAt(x, z) {
    const own = grid.hexAt(x, z);
    if (grid.isTile(own)) return now[own];
    const center = grid.cellCenter(x, z), weight = new Map();
    for (const [cx, cz] of [[center.x, center.z], ...around(center.x, center.z)]) {
      const w = Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / RADIUS_KM ** 2) - cut, j = grid.hexAt(cx, cz);
      if (w > 0 && j >= 0 && (own < 0 || !grid.isTile(j))) weight.set(now[j], (weight.get(now[j]) ?? 0) + w);
    }
    return [...weight].reduce((best, one) => (one[1] > best[1] ? one : best), [0, 0])[0];
  }

  // Tessere d'Italia con una tinta e loro lati col confine disegnato, per le prove.
  function stats() {
    const drawn = uniforms.tLines.value.image.data;
    let tinted = 0, borders = 0;
    for (let i = 0; i < italy; i++) {
      const at = place[i] * 4;
      if (colors[at + 3]) tinted++;
      if (drawn[now[i] * 4 + 3]) for (let e = 0; e < 6; e++) borders += cells[at + 2] >> e & 1;
    }
    return { tinted, borders };
  }

  // Dopo la perdita del contesto WebGL: la scheda grafica riprende da capo tutte e due le trame.
  function renew() {
    tintSender.renew();
    ownerSender.renew();
  }

  renew();
  return { paint, setOwners, setGlow, setLines, ownerAt, renew, stats, texture, owners, uniforms };
}
