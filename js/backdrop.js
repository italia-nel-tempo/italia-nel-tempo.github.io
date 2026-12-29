// Il fondo: il rilievo dei paesi vicini e le briciole di costa senza tessera, da quote.png, e attorno al
// riquadro il margine, da contorno.png, dove il terreno svanisce. Fuori dall'Italia non c'è nessun esagono: tinta e confini
// (tint.js) sono curvi.
//
// Una griglia con una maglia ogni due pixel di quote.png (2,6 km), prolungata con maglie quasi uguali fino all'orlo del
// margine. Dove c'è una tessera il fondo non si disegna. Accanto al confine e ai laghi ogni maglia si divide in PARTS²
// parti, che arrivano alla quota delle tessere (seam.js) e della riva (shores.js). Lungo tutto l'orlo delle tessere una
// cucitura verticale chiude lo stacco che resta: poco al confine, di più dove una briciola di costa è più bassa.
import * as THREE from "three";
import { GROUND_GLSL } from "./ground.js";
import { sampler } from "./sampler.js";
import { SEAM_KM, createInland, createSeam } from "./seam.js";
import { REACH } from "./shores.js";
import { TINT_GLSL } from "./tint.js";

const PARTS = 6;                    // parti di ogni lato di maglia, e di cucitura, vicino al confine o a un lago
const COARSE = 3;                   // nel fondo alleggerito un riquadro prende il posto di tante parti, sui due lati…
const SQUARES = PARTS / COARSE;     // … e una maglia divisa ha tanti riquadri per lato
const HEM = 0.45;                   // km: la cucitura scende di tanto sotto la superficie più bassa
const SEABED = -60;                 // m: una maglia tutta più profonda di così è mare aperto

const VERTEX = /* glsl */`
  out vec2 vPos;
  out float vFar;
  void main() {
    vPos = position.xz;
    vec4 eye = modelViewMatrix * vec4(position, 1.);
    vFar = length(eye.xyz);
    gl_Position = projectionMatrix * eye;
  }`;

const FRAGMENT = /* glsl */`
  ${GROUND_GLSL}
  ${TINT_GLSL}
  uniform float uCoverage;
  const float EDGE_KM = 35.;
  in vec2 vPos;
  in float vFar;
  out vec4 color;

  // Dentro una tessera, a più di hem km da un lato che dà fuori.
  bool covered(vec2 p, vec2 cell, float hem) {
    if (cellOf(cell).a != TILE) return false;
    vec2 local = p - cellCenter(cell);
    for (int e = 0; e < 6; e++) {
      vec2 side = SIDES[e];
      if (uHex.x * .5 - dot(local, side) < hem && cellOf(cellAt(cellCenter(cell) + side * uHex.x)).a != TILE) return false;
    }
    return true;
  }

  void main() {
    vec2 dx = dFdx(vPos), dy = dFdy(vPos), cell = cellAt(vPos);
    vec3 mask = maskAt(vPos, dx, dy);
    float land = min(edge(mask.r), 1. - onLake(mask, vPos)), gone = fade(vPos);
    float lake = wet(mask);
    // sotto l'orlo delle tessere resta mezzo pixel, che chiude i fori tra le due superfici
    float hem = max(.02, .5 * max(length(dx), length(dy)));
    if (land < (uCoverage > 0. ? .02 : .5) || gone > .995 || covered(vPos, cell, hem) || inField(vPos)) discard;
    vec4 tint, line;
    abroad(vPos, cell, dx, dy, tint, line);
    // negli ultimi chilometri del riquadro, oltre il quale non ci sono dati, la tinta si spegne
    vec2 past = over(vPos);
    float known = 1. - smoothstep(-EDGE_KM, 0., max(past.x, past.y));
    tint.a *= known;
    line.a *= known;
    color = vec4(mix(haze(groundAt(vPos, dx, dy, tint, line, lake), vFar), beyond(vPos), gone), land);
  }`;

// Le linee della griglia in un verso: count maglie uguali tra b0 e b1, poi fino a m0 e a m1. find(v): posto
// di v tra le linee, con la parte decimale.
function axis(m0, b0, b1, m1, count) {
  const step = (b1 - b0) / count, before = Math.round((b0 - m0) / step), after = Math.round((m1 - b1) / step);
  const low = (b0 - m0) / before, high = (m1 - b1) / after, n = before + count + after + 1;
  const at = Array.from({ length: n }, (_, q) => (q < before ? m0 + q * low : q <= before + count ? b0 + (q - before) * step
    : b1 + (q - before - count) * high));
  const find = v => (v < b0 ? (v - m0) / low : v <= b1 ? before + (v - b0) / step : before + count + (v - b1) / high);
  return { at, n, step, before, find };
}

// La tabella typed seguita dai numeri di list.
function joined(typed, list) {
  const out = new typed.constructor(typed.length + list.length);
  out.set(typed);
  out.set(list, typed.length);
  return out;
}

// tiles(x, z): quota in metri della superficie delle tessere, null fuori (hexgrid.surface).
export function createBackdrop({ board, grid, tiles, shores, textures, ground, tint, coverage }) {
  const { width, height, metres } = textures.quote, { margine } = textures, { exag } = board, around = sampler(margine);
  const COLS = width / 2, ROWS = height / 2;           // maglie sul riquadro
  const [x0, x1, z0, z1] = grid.bounds, [mx0, mx1, mz0, mz1] = margine.bounds;
  const X = axis(mx0, x0, x1, mx1, COLS), Z = axis(mz0, z0, z1, mz1, ROWS), nx = X.n, nz = Z.n;
  const inland = createInland(grid);

  // Quota di ogni nodo della griglia: nel riquadro la superficie della tessera se c'è, altrimenti la
  // media dei pixel di quote.png attorno al nodo; fuori, il margine.
  const node = new Float32Array(nx * nz), above = new Float32Array(nx * nz);     // above = mai sotto lo zero
  for (let r = 0, at = 0; r < nz; r++) {
    const row = r - Z.before, z = Z.at[r];
    const ya = Math.max(0, 2 * row - 1) * width, yb = Math.min(height - 1, 2 * row) * width;
    for (let c = 0; c < nx; c++, at++) {
      const col = c - X.before, x = X.at[c];
      if (row < 0 || col < 0 || row > ROWS || col > COLS) node[at] = around(margine.metres, x, z);
      else {
        const xa = Math.max(0, 2 * col - 1), xb = Math.min(width - 1, 2 * col);
        node[at] = tiles(x, z) ?? (metres[ya + xa] + metres[ya + xb] + metres[yb + xa] + metres[yb + xb]) / 4;
      }
      if (node[at] > 0) above[at] = node[at];
    }
  }

  const seam = createSeam(grid, board.corners, (x, z) => read(x, z, above));
  // Il fondo si divide in parti piccole se un punto a meno di km chilometri da (x, z) sente il confine o un lago.
  const fine = (x, z, km) => seam.near(x, z, SEAM_KM + km) || shores.near(x, z, REACH + km);

  // Maglie intere e maglie divise, dal loro primo nodo.
  const whole = [], split = [];
  for (let r = 0; r < nz - 1; r++) {
    for (let c = 0; c < nx - 1; c++) {
      const at = r * nx + c, x = X.at[c], z = Z.at[r], kx = X.at[c + 1] - x, kz = Z.at[r + 1] - z;
      if (node[at] < SEABED && node[at + 1] < SEABED && node[at + nx] < SEABED && node[at + nx + 1] < SEABED) continue;   // mare aperto
      if (inland(x, z, X.step, Z.step)) continue;                               // tutta sotto le tessere
      (fine(x + kx / 2, z + kz / 2, Math.sqrt(kx * kx + kz * kz) / 2) ? split : whole).push(at);
    }
  }
  const row = PARTS + 1, size = nx * nz + split.length * row * row;
  const position = new Float32Array(size * 3), index = new Uint32Array((whole.length + split.length * PARTS * PARTS) * 6);
  let next = 0, put = 0;
  const vertex = (x, z) => {
    position[next++] = x;
    position[next++] = drawn(x, z) / 1000 * exag;
    position[next++] = z;
  };
  // Due triangoli tra i vertici at e at + 1 e quelli sotto, width posti più avanti.
  const face = (at, width) => {
    index[put++] = at; index[put++] = at + width; index[put++] = at + 1;
    index[put++] = at + 1; index[put++] = at + width; index[put++] = at + width + 1;
  };
  // Le maglie intere non sentono né il confine né i laghi: i loro nodi stanno alla quota di fuori.
  for (let r = 0; r < nz; r++) {
    for (let c = 0; c < nx; c++) {
      position[next++] = X.at[c];
      position[next++] = above[r * nx + c] / 1000 * exag;
      position[next++] = Z.at[r];
    }
  }
  for (const at of whole) face(at, nx);
  for (const at of split) {
    const c = at % nx, r = (at - c) / nx, x = X.at[c], z = Z.at[r], kx = X.at[c + 1] - x, kz = Z.at[r + 1] - z, first = next / 3;
    for (let b = 0; b <= PARTS; b++) for (let a = 0; a <= PARTS; a++) vertex(x + a / PARTS * kx, z + b / PARTS * kz);
    for (let b = 0; b < PARTS; b++) for (let a = 0; a < PARTS; a++) face(first + b * row + a, row);
  }

  // Cucitura: su ogni lato di tessera che dà fuori, un nastro tra la quota della tessera e quella del
  // fondo. Si spezza dove il lato attraversa le linee e le diagonali della griglia: lì il fondo piega.
  const heights = board.corners, strip = [], stripIndex = [];
  for (const i of grid.rim) {
    const corners = grid.corners(i);
    grid.sides(i).forEach((b, e) => {
      if (grid.isTile(b)) return;
      const next = (e + 1) % 6, [px, pz] = corners[e], [qx, qz] = corners[next];
      const hp = heights[i * 7 + 1 + e], hq = heights[i * 7 + 1 + next];
      const cuts = [0, 1], u0 = X.find(px), v0 = Z.find(pz), u1 = X.find(qx), v1 = Z.find(qz);
      for (const [from, to] of [[u0, u1], [v0, v1], [u0 + v0, u1 + v1]]) {
        for (let q = Math.ceil(Math.min(from, to)); q <= Math.max(from, to); q++) if (from !== to) cuts.push((q - from) / (to - from));
      }
      if (fine((px + qx) / 2, (pz + qz) / 2, board.s / 2)) for (let q = 1; q < PARTS; q++) cuts.push(q / PARTS);
      cuts.sort((s, t) => s - t).forEach((t, s) => {
        const x = px + (qx - px) * t, z = pz + (qz - pz) * t, tile = shores.meet(hp + (hq - hp) * t, x, z) / 1000 * exag;
        const back = drawn(x, z) / 1000 * exag, at = size + strip.length / 3;
        strip.push(x, Math.max(tile, back), z, x, Math.min(tile, back) - HEM, z);
        if (s) stripIndex.push(at - 2, at - 1, at, at, at - 1, at + 1);
      });
    });
  }

  const geometry = new THREE.BufferGeometry(), full = new THREE.BufferAttribute(joined(index, stripIndex), 1);
  geometry.setAttribute("position", new THREE.BufferAttribute(joined(position, strip), 3));
  geometry.setIndex(full);
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT,
    side: THREE.DoubleSide, alphaToCoverage: coverage, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    uniforms: { ...ground, ...tint.uniforms, uCoverage: { value: coverage ? 1 : 0 } },
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;

  // Il fondo alleggerito: gli stessi vertici, ma ogni maglia divisa è fatta di SQUARES² riquadri di due triangoli. Restano
  // fitti, con tutte le loro parti, i riquadri attraversati dalla cucitura, che ne segue la quota, e quelli accanto ai laghi, dove
  // la riva segue i vertici più fitti.
  function lighter() {
    const wide = nx * SQUARES, tight = new Uint8Array(wide * nz * SQUARES);
    for (const at of split) {
      const c = at % nx, r = (at - c) / nx;
      if (!shores.near((X.at[c] + X.at[c + 1]) / 2, (Z.at[r] + Z.at[r + 1]) / 2, REACH + X.step)) continue;
      for (let b = 0; b < SQUARES; b++) tight.fill(1, (r * SQUARES + b) * wide + c * SQUARES, (r * SQUARES + b) * wide + (c + 1) * SQUARES);
    }
    for (let q = 0; q < stripIndex.length; q += 6) {                   // ogni tratto della cucitura: i due capi e il mezzo
      const a = (stripIndex[q] - size) * 3, b = (stripIndex[q + 2] - size) * 3;
      for (const t of [0, 0.5, 1]) {
        const u = X.find(strip[a] + t * (strip[b] - strip[a])), v = Z.find(strip[a + 2] + t * (strip[b + 2] - strip[a + 2]));
        tight[Math.floor(v * SQUARES) * wide + Math.floor(u * SQUARES)] = 1;
      }
    }
    const faces = [];
    split.forEach((at, k) => {
      const c = at % nx, r = (at - c) / nx, first = nx * nz + k * row * row;
      for (let b = 0; b < SQUARES; b++) {
        for (let a = 0; a < SQUARES; a++) {
          const p = first + b * COARSE * row + a * COARSE, q = p + COARSE, s = p + COARSE * row, t = s + COARSE;
          const here = (r * SQUARES + b) * wide + c * SQUARES + a;
          if (tight[here]) {
            for (let n = 0; n < COARSE * COARSE; n++) {
              const v = p + Math.floor(n / COARSE) * row + n % COARSE;
              faces.push(v, v + row, v + 1, v + 1, v + row, v + row + 1);
            }
            continue;
          }
          // i lati del riquadro, in giro da p; accanto a un riquadro fitto passano per tutti i suoi vertici
          const sides = [[p, row, tight[here - 1]], [s, 1, tight[here + wide]], [t, -row, tight[here + 1]], [q, -1, tight[here - wide]]];
          if (!sides.some(([, , dense]) => dense)) { faces.push(p, s, q, q, s, t); continue; }
          const ring = sides.flatMap(([v, step, dense]) => (dense ? Array.from({ length: COARSE }, (_, n) => v + n * step) : [v]));
          ring.forEach((v, n) => faces.push(p + row + 1, v, ring[(n + 1) % ring.length]));     // a ventaglio da un vertice interno
        }
      }
    });
    return new THREE.BufferAttribute(joined(joined(index.subarray(0, whole.length * 6), faces), stripIndex), 1);
  }
  let light = null;                 // si calcola la prima volta che serve
  // Tutte le parti delle maglie divise (on) o il fondo alleggerito.
  function setDetail(on) {
    geometry.setIndex(on ? full : light ??= lighter());
  }

  // Legge la griglia nel punto (x, z), dentro il margine, coi valori values dei nodi: due triangoli piani per maglia.
  function read(x, z, values) {
    const u = X.find(x), v = Z.find(z), c = Math.min(nx - 2, Math.floor(u)), r = Math.min(nz - 2, Math.floor(v));
    const a = u - c, b = v - r, at = r * nx + c;
    const p = values[at], q = values[at + 1], s = values[at + nx], t = values[at + nx + 1];
    return a + b <= 1 ? p + a * (q - p) + b * (s - p) : t + (1 - a) * (s - t) + (1 - b) * (q - t);
  }
  // Quota in metri del fondo disegnato, mai sotto lo zero.
  function drawn(x, z) {
    return shores.meet(seam.join(x, z), x, z);
  }

  // Quota in metri nel punto (x, z): la superficie disegnata sulla terra, il fondale in mare; null oltre il margine.
  function heightAt(x, z) {
    if (x < mx0 || x > mx1 || z < mz0 || z > mz1) return null;
    return drawn(x, z) || read(x, z, node);
  }

  return { mesh, heightAt, setDetail };
}
