// I fiumi: nastri sottili posati sulla superficie, larghi quanto basta a vedersi, in una sola
// chiamata di disegno. Quelli corti svaniscono da lontano. Si disegnano col terreno, prima dei modelli: un modello
// posato su un fiume lo copre.
import * as THREE from "three";
import { GROUND_GLSL } from "./ground.js";

const STEP_KM = 0.6;                // passo tra i punti posati sul terreno
const LONG_KM = [60, 260];          // da corto a lungo: decide larghezza e dissolvenza

const VERTEX = /* glsl */`
  in vec3 aAhead;                   // punto un poco più avanti lungo il fiume
  in float aSide, aRank;            // lato del nastro (−1 o 1), importanza (0–1)
  uniform vec2 uView;               // metà lati della tela, pixel
  uniform float uKmPx;              // chilometri per pixel alla distanza 1
  out vec2 vPos;
  out float vFar, vSide, vHalf, vRank;
  void main() {
    vPos = position.xz;
    vRank = aRank;
    vec4 eye = modelViewMatrix * vec4(position, 1.);
    vFar = length(eye.xyz);
    float km = uKmPx * -eye.z;                          // chilometri per pixel in questo punto
    vHalf = clamp(mix(.35, .85, aRank) / km, mix(.8, 1.3, aRank), 2.6) * .5;
    float wide = vHalf + 1.;                            // un pixel in più per sfumare il bordo
    vec4 here = projectionMatrix * eye, ahead = projectionMatrix * modelViewMatrix * vec4(aAhead, 1.);
    vec2 way = (ahead.xy / ahead.w - here.xy / here.w) * uView;
    way = length(way) > 1e-6 ? normalize(way) : vec2(1., 0.);
    vSide = aSide * wide;
    // la quota è quella di un punto un poco più vicino alla camera: il nastro resta sopra il terreno
    vec4 lifted = projectionMatrix * vec4(eye.xyz * (1. - (.35 + .002 * vFar) / vFar), 1.);
    gl_Position = vec4(here.xy / here.w * lifted.w, lifted.z, lifted.w);
    gl_Position.xy += vec2(-way.y, way.x) * vSide / uView * lifted.w;
  }`;

const FRAGMENT = /* glsl */`
  ${GROUND_GLSL}
  in vec2 vPos;
  in float vFar, vSide, vHalf, vRank;
  out vec4 color;
  void main() {
    vec3 mask = texture(tTerra, boxUv(vPos)).rgb;
    float a = clamp(vHalf + .5 - abs(vSide), 0., 1.) * edge(mask.r - mask.b);
    a *= mix(1. - smoothstep(700., 1900., uHaze), 1., smoothstep(0., .5, vRank));
    a *= mix(.6, .95, mask.g) * (1. - fade(vPos));
    vec2 past = over(vPos);
    a *= 1. - smoothstep(-14., -4., max(past.x, past.y));                   // oltre il riquadro i fiumi non ci sono
    a *= 1. - uField.w * (1. - smoothstep(.6, .95, distance(vPos, uField.xy) / max(uField.z, 1e-3)));     // il campo di battaglia ha le sue acque
    if (a < .01) discard;
    color = vec4(haze(vec3(.20, .43, .60), vFar), a);
  }`;

// Aggiunge a points parts + 1 punti (parts se first è falso, senza il primo) tra b e c, su una curva che passa per tutti i
// punti dati, a, b, c e d di seguito, senza spigoli. Le tangenti tengono conto della lunghezza dei tratti: un tratto corto
// accanto a uno lungo non fa occhielli.
function curve(points, [ax, az, bx, bz, cx, cz, dx, dz], parts, first) {
  const long = Math.hypot(cx - bx, cz - bz), before = Math.hypot(bx - ax, bz - az), after = Math.hypot(dx - cx, dz - cz);
  const lead = before ? Math.min(long, before) / (before + long) : 0, tail = after ? Math.min(long, after) / (long + after) : 0;
  const mx = before ? (cx - ax) * lead : cx - bx, mz = before ? (cz - az) * lead : cz - bz;
  const nx = after ? (dx - bx) * tail : cx - bx, nz = after ? (dz - bz) * tail : cz - bz;
  for (let s = first ? 0 : 1; s <= parts; s++) {
    const t = s / parts, t2 = t * t, t3 = t2 * t;
    const hb = 2 * t3 - 3 * t2 + 1, hm = t3 - 2 * t2 + t, hc = 3 * t2 - 2 * t3, hn = t3 - t2;
    points.push(hb * bx + hm * mx + hc * cx + hn * nx, hb * bz + hm * mz + hc * cz + hn * nz);
  }
}

// rivers come in board.json: [[nome, [x, z, …]], …]; heightAt: metri della superficie disegnata.
export function createRivers({ rivers, heightAt, exag, ground }) {
  const position = [], ahead = [], side = [], rank = [], index = [];
  const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (const [, line] of rivers) {
    const points = [], last = line.length - 2;           // x, z, x, z, …
    let km = 0;
    for (let q = 0; q < last; q += 2) {
      const a = Math.max(0, q - 2), d = Math.min(last, q + 4), long = Math.hypot(line[q + 2] - line[q], line[q + 3] - line[q + 1]);
      km += long;
      curve(points, [line[a], line[a + 1], line[q], line[q + 1], line[q + 2], line[q + 3], line[d], line[d + 1]],
        Math.ceil(long / STEP_KM), q === 0);
    }
    const importance = smooth(...LONG_KM, km), end = points.length - 2;
    for (let q = 0; q <= end; q += 2) {
      const x = points[q], z = points[q + 1], y = Math.max(0, heightAt(x, z)) / 1000 * exag;
      const back = Math.max(0, q - 2), on = Math.min(end, q + 2), ux = points[on] - points[back], uz = points[on + 1] - points[back + 1];
      const step = 0.1 / (Math.hypot(ux, uz) || 1), at = position.length / 3;
      position.push(x, y, z, x, y, z);
      ahead.push(x + ux * step, y, z + uz * step, x + ux * step, y, z + uz * step);
      side.push(-1, 1);
      rank.push(importance, importance);
      if (q) index.push(at - 2, at - 1, at, at, at - 1, at + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("aAhead", new THREE.Float32BufferAttribute(ahead, 3));
  geometry.setAttribute("aSide", new THREE.Float32BufferAttribute(side, 1));
  geometry.setAttribute("aRank", new THREE.Float32BufferAttribute(rank, 1));
  geometry.setIndex(index);
  const uniforms = { ...ground, uView: { value: new THREE.Vector2(1, 1) }, uKmPx: { value: 1 } };
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms,
    // sfumati, ma nell'elenco degli opachi (transparent spento): quello dei trasparenti viene dopo i modelli
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;

  // Misure della tela in pixel e apertura verticale della camera in radianti.
  function resize(width, height, fov) {
    uniforms.uView.value.set(width / 2, height / 2);
    uniforms.uKmPx.value = 2 * Math.tan(fov / 2) / height;
  }
  return { mesh, resize };
}
