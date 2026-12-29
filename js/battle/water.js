// L'acqua attorno alla battaglia: onde vere (le stesse che muovono le navi), schiuma e scie. Al bordo si scioglie nell'acqua della plancia.
import * as THREE from "three";
import { GROUND_GLSL } from "../ground.js";
import { shared } from "./crowd.js";

const WAVES = [[0.2, 0.9, 0.34, 27], [-0.55, 0.7, 0.2, 15.5], [0.85, 0.45, 0.12, 8.7], [-0.2, -1, 0.06, 5.1]].map(([x, z, a, l]) => { const d = Math.hypot(x, z), k = 2 * Math.PI / l; return [x / d * k, z / d * k, a, Math.sqrt(9.8 * k) * 0.8]; });
const RADIUS = 95;
const smoothstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const calm = radius => [0.45 * radius, 0.9 * radius];      // le onde si spengono fra queste due distanze dal centro
// Quota dell'acqua nel punto (x, z), m, all'istante t: la stessa della maglia di createWater con quel raggio
export const waveAt = (x, z, t, radius = RADIUS) => (1 - smoothstep(...calm(radius), Math.hypot(x, z)))
  * WAVES.reduce((s, [kx, kz, a, w], q) => s + a * Math.sin(kx * x + kz * z - w * t + q * 1.7), 0);

// ground = uniformi del terreno (ground.js); center = punto della plancia [x, z] in cui sta l'origine della scena; unit = unità
// della plancia per metro; hulls = uno scafo per nave, almeno uno: {length, beam}, mezza lunghezza e mezza larghezza, m; radius = raggio, m.
// Restituisce la mesh e, per ogni nave, due vettori da aggiornare: ship = (x, z, seno e coseno della rotta), way = (velocità,
// quanto galleggia 0–1, gorgo 0–1, –).
export function createWater({ ground, center, unit, hulls, radius: R = RADIUS }) {
  const ships = hulls.length, still = calm(R).map(v => v.toFixed(2)).join(", ");
  const rings = 70, seg = 110, v = [0, 0, 0], idx = [];
  for (let r = 1; r <= rings; r++) for (let s = 0; s < seg; s++) { const d = R * (r / rings) ** 1.35, a = s / seg * Math.PI * 2; v.push(Math.cos(a) * d, 0, Math.sin(a) * d); }
  for (let s = 0; s < seg; s++) idx.push(0, 1 + (s + 1) % seg, 1 + s);
  for (let r = 1; r < rings; r++) for (let s = 0; s < seg; s++) { const a = 1 + (r - 1) * seg + s, b = 1 + (r - 1) * seg + (s + 1) % seg, c = a + seg, d = b + seg; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx);
  const w = WAVES.map(a => new THREE.Vector4(...a)), uShip = { value: Array.from({ length: ships }, () => new THREE.Vector4()) }, uWay = { value: Array.from({ length: ships }, () => new THREE.Vector4()) };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, transparent: true,
    uniforms: { ...ground, ...shared, uW: { value: w }, uShip, uWay, uHull: { value: hulls.map(h => new THREE.Vector2(h.length, h.beam)) }, uCenter: { value: new THREE.Vector2(...center) }, uUnit: { value: unit } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform vec4 uW[4];
      out vec3 vL, vP;
      void main() {
        vec3 p = position; float k = 1. - smoothstep(${still}, length(p.xz));
        for (int q = 0; q < 4; q++) p.y += k * uW[q].z * sin(dot(uW[q].xy, p.xz) - uW[q].w * uTime + float(q) * 1.7);
        vL = p; vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      ${GROUND_GLSL}
      uniform float uTime, uUnit, uFade; uniform vec4 uW[4], uShip[${ships}], uWay[${ships}]; uniform vec2 uHull[${ships}], uCenter; uniform vec3 uSun;
      in vec3 vL, vP; out vec4 color;
      vec2 ripple(vec2 p, float s) { float e = .12; return vec2(noise(p + vec2(e, 0.)) - noise(p - vec2(e, 0.)), noise(p + vec2(0., e)) - noise(p - vec2(0., e))) * s; }
      void main() {
        vec2 p = vL.xz; float far = length(p), k = 1. - smoothstep(${still}, far);
        vec2 s = vec2(0.);
        for (int q = 0; q < 4; q++) s += k * uW[q].xy * uW[q].z * cos(dot(uW[q].xy, p) - uW[q].w * uTime + float(q) * 1.7);
        s += ripple(p * .55 + vec2(uTime * .35, uTime * .2), .6) + ripple(p * 1.4 - vec2(uTime * .5, -uTime * .3), .42) + ripple(p * 3.3 + vec2(uTime * .7, uTime * .9), .22);
        vec3 N = normalize(vec3(-s.x, 1., -s.y)), V = normalize(cameraPosition - vP);
        float fres = .03 + .97 * pow(1. - max(dot(N, V), 0.), 5.);
        vec3 c = mix(vec3(.035, .20, .31), vec3(.07, .38, .45), clamp(.45 + vL.y * .9 + s.x * .35, 0., 1.));
        c += vec3(.03, .16, .15) * smoothstep(.15, .6, vL.y) * .6;
        c = mix(c, vec3(.66, .78, .86), clamp(fres, 0., .75));
        vec3 H = normalize(uSun + V);
        c += vec3(1., .93, .78) * pow(max(dot(N, H), 0.), 220.) * 1.1;
        // schiuma: creste, fianchi delle navi, scie
        float n = noise(p * 1.7 + vec2(uTime * .6, 0.)) * .6 + noise(p * 4.1 - vec2(0., uTime * .8)) * .4;
        float crest = noise(p * vec2(.9, 2.2) + vec2(uTime * .5, 0.)) * .5 + noise(p * vec2(3.3, 7.)) * .5;
        float foam = smoothstep(.36, .62, vL.y) * smoothstep(.56, .8, crest) * .5;
        for (int q = 0; q < ${ships}; q++) {
          vec2 d = p - uShip[q].xy, l = vec2(dot(d, vec2(uShip[q].w, -uShip[q].z)), dot(d, vec2(uShip[q].z, uShip[q].w)));   // (traverso, verso prua)
          float L = uHull[q].x, B = uHull[q].y, along = clamp(l.y / L, -1., 1.), half_ = B * (1. - pow(abs(along), 3.2)) + .05;
          float side = abs(l.x) - half_, end = max(abs(l.y) - L, 0.), e = length(vec2(max(side, 0.), end)), v = uWay[q].x, up = uWay[q].y;
          foam += up * (1. - smoothstep(0., .5 + v * .16, e + (n - .5) * .7)) * (.35 + .1 * v);
          float back = -l.y - L * .55;                    // dietro il centro della nave
          if (back > 0.) foam += up * smoothstep(0., L * .261, back) * exp(-back * .8625 / L) * smoothstep(B * .2222, 0., abs(abs(l.x) - B * .6667 - back * .13) - B * .1556) * smoothstep(.3, .75, n) * min(v * .3, 1.);
          foam += up * (1. - smoothstep(.0, B * .7556, abs(l.x) + max(l.y - L, 0.) * 2.2)) * smoothstep(L * .6522, L, l.y) * min(v * .22, 1.) * n;
          foam += uWay[q].z * (1. - smoothstep(L * .1739, L * .7826, length(l * vec2(1., .5)) + n * L * .3478)) * n;                              // gorgo di chi affonda
        }
        c = mix(c, vec3(.93, .97, .98), clamp(foam, 0., .92));
        vec2 world = uCenter + p * uUnit;
        float land = maskAt(world, dFdx(world), dFdy(world)).r;
        float a = (1. - smoothstep(${(R * 0.5).toFixed(1)}, ${(R * 0.97).toFixed(1)}, far)) * (1. - smoothstep(.2, .5, land)) * uFade;
        if (a < .01) discard;
        color = vec4(c, a);
      }`,
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 6;
  return { mesh, ship: uShip.value, way: uWay.value, dispose() { g.dispose(); mesh.material.dispose(); } };
}
