// Il campo di battaglia: il terreno della plancia sotto la scena, infittito e portato sul piano su cui stanno le figure.
//
// Un disco di raggio JOIN metri attorno al centro della scena prende il posto di tessere, fondo e fiumi, che lì non si
// disegnano (uField, ground.js). Ogni vertice ha due quote, quella vera della plancia e quella della scena (site.ground):
// presence (0–1) passa dall'una all'altra, e insieme svaniscono tinta, bordi delle tessere e confini. All'orlo le due quote
// sono la stessa, e il disco si salda al terreno attorno. L'acqua che il copione aggiunge (site.pools), il fosso e la riva del mare sono dipinti.
import * as THREE from "three";
import { COAST_KM, GROUND_GLSL } from "../ground.js";
import { SEA_GLSL } from "../sea.js";
import { TILE_GLSL } from "../tiles.js";
import { TINT_GLSL } from "../tint.js";
import { shared } from "./crowd.js";
import { FIELD, FORMS } from "./script.js";
import { FLAT, JOIN } from "./site.js";

const RINGS = 60, AROUND = 96;
const HEM = 6;                                             // m: l'orlo scende tanto sotto il terreno, e chiude le fessure
const MOUTH = 14;                                          // m: un fiume che arriva al mare si perde in tanti metri d'acqua
const POOLS = 2;                                           // acque dipinte, al più
// Suolo da vicino per copertura (COVERS di cards.js): prato, campi, latifoglie, conifere, macchia, roccia
const SOIL = ["#7a9450", "#9f9a66", "#6f8a48", "#667f4c", "#8f9458", "#97907f"];

const VERTEX = /* glsl */`
  in vec3 aFlat;                    // il piano della scena: quota in metri, pendenza verso est e verso sud
  uniform vec4 uField;
  uniform float uScale;
  out vec2 vPos, vAt, vSlope;
  out float vFar;
  void main() {
    vAt = position.xz;
    vPos = uField.xy + position.xz * uScale;
    vSlope = aFlat.yz;
    vec4 eye = viewMatrix * vec4(vPos.x, mix(position.y, aFlat.x, uField.w) * uScale, vPos.y, 1.);
    vFar = length(eye.xyz);
    gl_Position = projectionMatrix * eye;
  }`;

const FRAGMENT = /* glsl */`
  ${GROUND_GLSL}
  ${SEA_GLSL}
  ${TINT_GLSL}
  ${TILE_GLSL}
  uniform vec3 uSoil, uSun;
  uniform float uSnow, uTime, uCoverage, uScale;
  uniform vec4 uPoolAt[${POOLS}], uPool[${POOLS}];     // centro, seno e coseno dell'asse; mezza larghezza, mezza lunghezza, riva, 1 = acqua, −1 = fosso
  in vec2 vPos, vAt, vSlope;
  in float vFar;
  out vec4 color;

  // Rumore a freq cicli per metro, spento quando un ciclo scende sotto pochi pixel
  float grain(vec2 p, float freq, float px) { return (noise(p * freq) - .5) * (1. - smoothstep(.15, .5, px * freq)); }

  void main() {
    vec2 dx = dFdx(vPos), dy = dFdy(vPos), kj = cellAt(vPos);
    float px = max(length(dFdx(vAt)), length(dFdy(vAt)));
    vec3 mask = maskAt(vPos, dx, dy);
    float land = min(edge(mask.r), 1. - onLake(mask, vPos)), lake = wet(mask);
    float far = length(vAt), bare = uField.w * (1. - smoothstep(${(FLAT * 0.7).toFixed(1)}, ${(JOIN * 0.98).toFixed(1)}, far));

    vec3 c;
    if (cellOf(kj).a == TILE) c = tile(vPos, kj, dx, dy, .9, bare);
    else {
      vec4 tint, line;
      abroad(vPos, kj, dx, dy, tint, line);
      tint.a *= 1. - bare; line.a *= 1. - bare;
      c = groundAt(vPos, dx, dy, tint, line, 0.);
    }
    // da vicino: il colore del suolo, zolle, chiazze ed erba
    float patches = grain(vAt, .09, px) + .6 * grain(vAt + 31., .27, px), fine = grain(vAt, 1.3, px) + .8 * grain(vAt * vec2(1., 1.7), 4.1, px) + .5 * grain(vAt, 11., px);
    vec3 soil = mix(uSoil, uSoil * vec3(1.08, 1., .86), smoothstep(-.1, .5, patches));
    soil = mix(soil, vec3(.93, .95, .97), uSnow * smoothstep(-.55, .1, patches + fine * .4 + uSnow - .5));
    vec3 n = normalize(vec3(-vSlope.x, 1., -vSlope.y));
    soil *= (1. + .22 * patches + .2 * fine) * (.55 + .45 * dot(n, uSun) / uSun.y);
    c = mix(c, soil, .82 * bare);

    if (lake > 0.) c = mix(c, water(vPos, dx, dy), lake);

    // Le rive: il campo scende nel mare, o in un lago, con una spiaggia e il basso fondale, che all'orlo si perdono nell'acqua della plancia.
    // bank = metri dalla riva, positivi a terra; dove le maschere sono sature la riva è lontana, e non c'è niente da dipingere
    float inland = smoothstep(.02, .15, mask.b), beach = uField.w * (1. - smoothstep(${(JOIN * 0.7).toFixed(1)}, ${(JOIN * 0.96).toFixed(1)}, far)) * max(inland, 1. - smoothstep(.85, .98, mask.r));
    float bank = (mix(mask.r, 1. - mask.b, inland) - .5) * ${COAST_KM.toFixed(1)} / uScale + (noise(vAt * .16) - .5) * 4. + (noise(vAt * .7) - .5) * 1.2;       // WAVY in site.js
    // Al largo il campo prende il colore del mare della plancia, e l'orlo non si vede
    vec4 bed = texture(tSeabed, bedUv(vPos));
    float outside = offshore(bed) / uScale;                // m dalla terra asciutta
    c = mix(c, seaAt(vPos, bed, px * uScale * uRatio), (1. - land) * (1. - inland));
    vec3 sand = mix(vec3(.50, .45, .33), vec3(.72, .66, .49), smoothstep(.2, 1.8, bank)) * (1. + .2 * fine);
    float dip = 1. - smoothstep(-.15, .1, bank);
    c = mix(c, sand, beach * (1. - dip) * (1. - smoothstep(1.6, 4., bank + patches)));
    vec2 swell = vAt + vec2(0., uTime * .4);
    float ripple = grain(swell * vec2(.35, .9), 1., px) + .7 * grain(swell * vec2(1.1, 2.6) + uTime * .3, 1., px);
    vec3 shoal = mix(mix(vec3(.50, .72, .72), vec3(.41, .69, .76), smoothstep(0., -5., bank)), water(vPos, dx, dy), inland * smoothstep(0., -2.2, bank)) * (1. + .1 * ripple);
    shoal = mix(shoal, vec3(.86, .93, .92), .6 * (1. - smoothstep(0., .35, abs(bank + .3 + ripple * .4))));
    c = mix(c, shoal, beach * dip);

    for (int q = 0; q < ${POOLS}; q++) {
      vec4 at = uPoolAt[q], pool = uPool[q];
      if (pool.w == 0.) continue;
      vec2 d = vAt - at.xy, l = vec2(d.x * at.w - d.y * at.z, d.x * at.z + d.y * at.w);      // di traverso e lungo l'asse
      float ends = max(abs(l.y) - pool.y, 0.), wave = (noise(l * vec2(.3, .22) + float(q) * 9.) - .5) * 1.3 + (noise(l * 1.1) - .5) * .5;
      float out_ = abs(l.x) - pool.x - pool.z * .5 + wave * pool.z * .6 + ends * ends * .012;   // oltre l'acqua: il letto si stringe
      float there = uField.w * (1. - smoothstep(${(JOIN * 0.72).toFixed(1)}, ${(JOIN * 0.94).toFixed(1)}, far)) * (1. - beach * smoothstep(1., ${MOUTH.toFixed(1)}, outside));
      float salt = beach * smoothstep(0., ${(MOUTH * 0.7).toFixed(1)}, outside + (noise(l * .35) - .5) * 3.);      // oltre la foce l'acqua schiarisce e si allarga, senza più rive
      if (pool.w < 0.) {
        float deep = 1. - smoothstep(-pool.x * .75, .2, out_);
        c = mix(c, mix(vec3(.42, .36, .25), vec3(.17, .15, .11), deep) * (1. + .3 * fine), there * (1. - smoothstep(-.1, .7, out_)));
        continue;
      }
      vec3 shore = mix(vec3(.60, .54, .38), vec3(.36, .33, .22), 1. - smoothstep(-.1, .8, out_)) * (1. + .3 * fine);
      c = mix(c, shore, there * .85 * (1. - beach * smoothstep(0., 1.5, outside)) * (1. - smoothstep(.3, 1.9 + patches, out_)));
      vec2 flow = l * vec2(.9, .35) + vec2(0., uTime * .5);
      float ripple = grain(flow, 1., px) + .7 * grain(flow * 2.7 + uTime * .3, 1., px);
      // schiuma minuta, diversa da un luogo all'altro
      vec2 at_ = l * vec2(1., .4) + vec2(0., uTime * .3) + fract(uField.xy * .37) * 40.;
      float foam = grain(at_, 6.5, px) + .7 * grain(at_ + 17., 13., px);
      vec3 water_ = mix(vec3(.30, .44, .42), vec3(.12, .29, .36), smoothstep(0., -2.6, out_)) + ripple * .11 + vec3(.26) * smoothstep(.38, .6, foam) * (1. - salt);
      water_ += vec3(.16, .17, .15) * (1. - smoothstep(0., .22, abs(out_ + .12 + ripple * .2))) * (1. - salt);
      water_ = mix(water_, shoal, .6 * salt);
      c = mix(c, water_, there * (1. - smoothstep(-.12 - salt * pool.x * .6, .05, out_)));
    }
    float solid = max(land, step(.01, beach));       // finisce dove è già del colore del mare
    if (solid < (uCoverage > 0. ? .02 : .5)) discard;   // oltre, costa e riva vere
    color = vec4(haze(c, vFar), solid);
  }`;

const plain = hex => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);

// ground e tint.uniforms = uniformi condivise del terreno, water = quelle del mare (sea.js); surface(x, z) = quota disegnata della plancia, km; coverage come in
// tiles.js. mesh si vede solo con una scena posata (lay), da lift(0) = la plancia com'è a lift(1) = il piano della scena.
export function createField({ ground, tint, water, surface, coverage }) {
  const count = 1 + (RINGS + 1) * AROUND, position = new Float32Array(count * 3), flat = new Float32Array(count * 3), index = [];
  const at = (r, s) => 1 + r * AROUND + s % AROUND;
  for (let r = 0; r <= RINGS; r++) for (let s = 0; s < AROUND; s++) {
    const d = JOIN * Math.min(1, (r + 1) / RINGS), a = s / AROUND * 2 * Math.PI, v = at(r, s) * 3;
    position[v] = Math.cos(a) * d; position[v + 2] = Math.sin(a) * d;
    if (r) index.push(at(r - 1, s), at(r - 1, s + 1), at(r, s + 1), at(r - 1, s), at(r, s + 1), at(r, s));
    else index.push(0, at(0, s + 1), at(0, s));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("aFlat", new THREE.BufferAttribute(flat, 3));
  g.setIndex(index);
  const own = { uScale: { value: 1 }, uSoil: { value: new THREE.Color() }, uSnow: { value: 0 }, uSun: shared.uSun, uTime: shared.uTime, uCoverage: { value: coverage ? 1 : 0 },
    uPoolAt: { value: Array.from({ length: POOLS }, () => new THREE.Vector4()) }, uPool: { value: Array.from({ length: POOLS }, () => new THREE.Vector4()) } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide,
    alphaToCoverage: coverage, uniforms: { ...ground, ...tint.uniforms, ...water, ...own } }));
  mesh.frustumCulled = false;
  mesh.visible = false;
  const where = ground.uField.value;
  let site = null;

  function lay(next, units) {
    site = next;
    const { center: [cx, cz], scale, pools } = site;
    for (let v = 0; v < count; v++) {
      const x = position[v * 3], z = position[v * 3 + 2], [a, gx, gz] = site.ground(x, z), hem = v >= at(RINGS, 0) ? HEM : 0;
      position[v * 3 + 1] = surface(cx + x * scale, cz + z * scale) / scale - hem;
      flat[v * 3] = Math.max(0, a + gx * x + gz * z) - hem;      // mai sotto il piano del mare, che lo coprirebbe
      flat[v * 3 + 1] = gx;
      flat[v * 3 + 2] = gz;
    }
    g.attributes.position.needsUpdate = g.attributes.aFlat.needsUpdate = true;
    const ditch = units.filter(u => u.form === FORMS.FOSSO).map(u => ({ x: u.x, z: u.z, yaw: u.yaw + Math.PI / 2, half: FIELD.gap, long: FLAT * 0.8, bank: 0, dry: true }));
    [...pools, ...ditch, ...Array(POOLS)].slice(0, POOLS).forEach((p, q) => {
      own.uPoolAt.value[q].set(p?.x ?? 0, p?.z ?? 0, Math.sin(p?.yaw ?? 0), Math.cos(p?.yaw ?? 0));
      own.uPool.value[q].set(p?.half ?? 0, p?.long ?? 0, p?.bank ?? 0, p ? (p.dry ? -1 : 1) : 0);
    });
    own.uScale.value = scale;
    own.uSoil.value.copy(plain(SOIL[Math.max(0, site.cover)]));
    own.uSnow.value = site.snow;
    where.set(cx, cz, JOIN * scale, 0);
    mesh.visible = true;
  }
  function lift(presence) { where.w = presence; }
  function clear() { site = null; mesh.visible = false; where.set(0, 0, 0, 0); }

  // Quota del campo nel punto (x, z), km; null fuori
  function heightAt(x, z) {
    if (!site) return null;
    const mx = (x - where.x) / site.scale, mz = (z - where.y) / site.scale;
    if (Math.hypot(mx, mz) >= JOIN) return null;
    const [a, gx, gz] = site.ground(mx, mz), real = surface(x, z);
    return real + ((a + gx * mx + gz * mz) * site.scale - real) * where.w;
  }
  return { mesh, lay, lift, clear, heightAt };
}
