// I laghi: un piano alla quota di ognuno, in una sola chiamata di disegno.
//
// Il piano è il poligono di board.json allargato di WIDER_KM tutt'attorno, perché arrivi sotto l'orlo del terreno; la
// riva è quella di terra.webp, la stessa a cui il terreno si ferma: dove terra.webp non ha acqua il lago non si disegna.
import * as THREE from "three";
import { GROUND_GLSL } from "./ground.js";

const WIDER_KM = 0.5;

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
  in vec2 vPos;
  in float vFar;
  out vec4 color;
  void main() {
    if (texture(tTerra, boxUv(vPos)).b < .1) discard;
    color = vec4(haze(water(vPos, dFdx(vPos), dFdy(vPos)), vFar), 1.);
  }`;

// lakes = board.lakes, [[nome, [x, z, …]], …], anelli chiusi; levels = quota di ognuno, m.
export function createLakes({ lakes, levels, exag, ground }) {
  const position = [], index = [];
  lakes.forEach(([, ring], l) => {
    const y = levels[l] / 1000 * exag, points = [];
    for (let q = 0; q < ring.length - 2; q += 2) points.push(new THREE.Vector2(ring[q], ring[q + 1]));
    const first = position.length / 3;
    for (const p of points) position.push(p.x, y, p.y);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(points, [])) index.push(first + a, first + b, first + c);
    // la fascia attorno: un rettangolo sopra ogni lato, più lungo di WIDER_KM ai due capi
    points.forEach((a, q) => {
      const b = points[(q + 1) % points.length], way = b.clone().sub(a);
      if (!way.length()) return;
      way.setLength(WIDER_KM);
      const at = position.length / 3;
      for (const [p, along, side] of [[a, -1, -1], [a, -1, 1], [b, 1, -1], [b, 1, 1]]) {
        position.push(p.x + along * way.x - side * way.y, y, p.y + along * way.y + side * way.x);
      }
      index.push(at, at + 1, at + 2, at + 2, at + 1, at + 3);
    });
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4,       // sotto la riva, che sta alla stessa quota
    uniforms: { ...ground },
  }));
  mesh.frustumCulled = false;
  return { mesh };
}
