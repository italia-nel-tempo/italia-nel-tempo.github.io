// Le tessere d'Italia: tutte in una sola geometria, colorate nel frammento.
//
// Ogni tessera ha i suoi vertici, centro e angoli, e 6 triangoli; gli angoli in comune hanno la stessa quota, quindi la
// superficie è continua. Vicino a un lago ogni triangolo si divide in PARTS² parti, che scendono fino alla riva
// (shores.js). Tinta e confini vengono da tint.js: il confine corre dentro la tessera, lungo i lati che danno su un altro stato.
import * as THREE from "three";
import { GROUND_GLSL } from "./ground.js";
import { CORNERS } from "./hexgrid.js";
import { REACH } from "./shores.js";
import { TINT_GLSL } from "./tint.js";

const PARTS = 5;                    // parti di ogni lato di triangolo vicino a un lago

const VERTEX = /* glsl */`
  in vec2 aCell;                    // riga e colonna della tessera
  flat out vec2 vCell;
  out float vFar;
  out vec2 vPos;
  out vec3 vSpot;
  void main() {
    vCell = aCell;
    vPos = position.xz;
    vSpot = position;
    vec4 eye = modelViewMatrix * vec4(position, 1.);
    vFar = length(eye.xyz);
    gl_Position = projectionMatrix * eye;
  }`;

// Colore del punto p nella tessera kj; dx, dy: derivate di p. up = quanto il suolo è in piano (1) o in piedi (0); bare = quanto
// tinta, bordo, confine e ombre del rilievo lasciano il posto al suolo nudo, 0–1. Da usare dopo GROUND_GLSL e TINT_GLSL.
export const TILE_GLSL = /* glsl */`
  vec3 tile(vec2 p, vec2 kj, vec2 dx, vec2 dy, float up, float bare) {
    vec2 uv = boxUv(p), box = uBox.zw - uBox.xy;

    // Quanti pixel dal bordo dell'esagono e dal confine, e quanti ne occupa la tessera nel verso più stretto
    uvec4 own = texelFetch(tOwners, texelOf(kj), 0);
    vec2 local = p - cellCenter(kj);
    float border = 1e3, frontier = 1e3;
    for (int e = 0; e < 6; e++) {
      vec2 way = SIDES[e];
      float d = (.5 * uHex.x - dot(local, way)) / max(length(vec2(dot(dx, way), dot(dy, way))), 1e-6);
      border = min(border, d);
      if ((own.b >> e & 1u) == 1u) frontier = min(frontier, d);
    }
    float size = uHex.x / max(max(length(dx), length(dy)) * uRatio, 1e-4);
    float close = smoothstep(6., 16., size);

    // Colore naturale: una lieve varietà da tessera a tessera e una grana fine da vicino
    vec3 c = textureGrad(tSuolo, uv, dx / box, dy / box).rgb;
    c *= 1. + close * (1. - bare) * (.055 * (hash(kj) - .5) + .05 * (noise(p * 2.3) + noise(p * 5.1) - 1.));
    vec4 tint = texelFetch(tTint, texelOf(kj), 0);
    c = tinted(c, vec4(tint.rgb, tint.a * (1. - bare))) * mix(textureGrad(tRilievo, uv, dx / box, dy / box).r / FLAT, 1., bare);

    // Bordo della tessera: pieno in piano, leggero sui versanti ripidi
    c *= 1. - mix(.07, .26, smoothstep(.4, .9, up)) * close * (1. - bare) * (1. - smoothstep(.25, 1.25, border / uRatio));

    vec4 line = texelFetch(tLines, ivec2(stateOf(own), 0), 0);
    float wide = lineWidth(2.8, 1.2);
    return mix(c, line.rgb, line.a * (1. - bare) * (1. - smoothstep(wide - .5, wide + .5, frontier)));
  }
`;

const FRAGMENT = /* glsl */`
  ${GROUND_GLSL}
  ${TINT_GLSL}
  ${TILE_GLSL}
  uniform float uCoverage;
  flat in vec2 vCell;
  in float vFar;
  in vec2 vPos;
  in vec3 vSpot;
  out vec4 color;

  void main() {
    vec2 dx = dFdx(vPos), dy = dFdy(vPos);
    vec3 mask = texture(tTerra, boxUv(vPos)).rgb;       // terra, Italia, laghi e lagune
    float land = min(edge(mask.r), 1. - onLake(mask, vPos)), lake = wet(mask);
    vec3 c = tile(vPos, vCell, dx, dy, abs(normalize(cross(dFdx(vSpot), dFdy(vSpot))).y), 0.);
    if (lake > 0.) c = mix(c, water(vPos, dx, dy), lake);

    if (land < (uCoverage > 0. ? .02 : .5) || inField(vPos)) discard;    // costa e riva vere
    color = vec4(haze(c, vFar), land);
  }`;

// Geometria di tutte le tessere: y = quota disegnata, km. Prima i 7 vertici di ogni tessera, poi quelli in più attorno ai laghi.
function build(board, grid, shores) {
  const { italy, corners: heights } = board, { row: ROW, d } = grid, near = [];
  for (let i = 0; i < italy; i++) if (shores.near(board.x[i], board.z[i], REACH + board.s)) near.push(i);
  const split = new Set(near), row = PARTS + 1, extra = 6 * row * (row + 1) / 2;            // vertici in più per tessera
  const count = italy * 7 + near.length * extra;
  const position = new Float32Array(count * 3), cell = new Int16Array(count * 2);
  const index = new Uint32Array(((italy - near.length) * 6 + near.length * 6 * PARTS ** 2) * 3);
  let next = italy * 7, put = 0;
  let k = 0, j = 0;                 // riga e colonna della tessera di cui si scrivono i vertici
  let lake = false;                 // e se sta accanto a un lago
  const across = CORNERS.map(c => c[0] * d / 2), down = CORNERS.map(c => c[1] * board.s / 2);     // dal centro agli angoli
  const vertex = (at, x, z, metres) => {
    position[at * 3] = x;
    position[at * 3 + 1] = (lake ? shores.meet(metres, x, z) : metres) / 1000 * board.exag;
    position[at * 3 + 2] = z;
    cell[at * 2] = k;
    cell[at * 2 + 1] = j;
  };
  const face = (a, b, c) => { index[put++] = a; index[put++] = b; index[put++] = c; };
  for (let i = 0; i < italy; i++) {
    const cx = board.x[i], cz = board.z[i], h = heights.subarray(i * 7, i * 7 + 7);
    k = Math.round(cz / ROW);
    j = Math.round(cx / d - (k & 1) / 2);
    lake = split.has(i);
    vertex(i * 7, cx, cz, h[0]);
    for (let q = 0; q < 6; q++) vertex(i * 7 + 1 + q, cx + across[q], cz + down[q], h[1 + q]);
    for (let q = 0; q < 6; q++) {
      const r = (q + 1) % 6;
      if (!lake) { face(i * 7, i * 7 + 1 + r, i * 7 + 1 + q); continue; }
      // il punto (a, b) sta ad a parti verso l'angolo q e b verso l'angolo r
      const first = next, at = (a, b) => first + a * row - a * (a - 1) / 2 + b;
      for (let a = 0; a <= PARTS; a++) {
        for (let b = 0; a + b <= PARTS; b++) {
          const s = a / PARTS, t = b / PARTS, metres = h[0] + s * (h[1 + q] - h[0]) + t * (h[1 + r] - h[0]);
          vertex(next++, cx + s * across[q] + t * across[r], cz + s * down[q] + t * down[r], metres);
          if (a + b < PARTS) face(at(a, b), at(a, b + 1), at(a + 1, b));
          if (a + b < PARTS - 1) face(at(a + 1, b), at(a, b + 1), at(a + 1, b + 1));
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("aCell", new THREE.BufferAttribute(cell, 2));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  return g;
}

// board aperta (data.expand); ground e tint.uniforms = uniformi condivise con gli altri elementi del terreno; coverage = la
// tela ha più campioni per pixel e sfuma la costa.
export function createTiles({ board, grid, shores, ground, tint, coverage }) {
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, alphaToCoverage: coverage,
    uniforms: { ...ground, ...tint.uniforms, uCoverage: { value: coverage ? 1 : 0 } },
  });
  const mesh = new THREE.Mesh(build(board, grid, shores), material);
  mesh.frustumCulled = false;
  return { mesh };
}
