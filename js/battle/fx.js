// Fumo, polvere, lampi, scintille, schegge, spruzzi: un solo insieme di quadrati rivolti alla camera, mossi nel disegno.
// Ogni granello nasce una volta e poi segue la sua legge: qui si scrive solo alla nascita. Emitter tiene i numeri, Fx li disegna.
import * as THREE from "three";
import { shared } from "./crowd.js";

const STRIDE = 20;
export const CAP = 1500;                                  // granelli al più: quando sono tutti presi, il nuovo prende il posto del più vecchio

function puffs() {                                       // trama 2 × 2: tre sbuffi e una goccia
  const S = 128, pixels = new Uint8ClampedArray(4 * S * S * 4);
  const h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const n = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
    return (h(i, j, s) * (1 - u) + h(i + 1, j, s) * u) * (1 - v) + (h(i, j + 1, s) * (1 - u) + h(i + 1, j + 1, s) * u) * v; };
  for (let k = 0; k < 4; k++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = (x + 0.5) / S * 2 - 1, v = (y + 0.5) / S * 2 - 1, r = Math.hypot(u, v);
    let a, l = 1;
    if (k < 3) {
      const f = n(u * 2.4 + 9, v * 2.4 + 9, k) * 0.5 + n(u * 5 + 9, v * 5 + 9, k + 5) * 0.3 + n(u * 11 + 20, v * 11 + 20, k + 9) * 0.2;
      a = Math.max(0, Math.min(1, (1.02 - r) * 1.7 + (f - 0.5) * 1.5)) * Math.max(0, 1 - r ** 4);
      l = 0.62 + 0.38 * Math.max(0, Math.min(1, 0.55 - v * 0.45 - u * 0.25 + (f - 0.5) * 1.3));
    } else a = Math.max(0, 1 - r) ** 1.5;
    const at = (((k >> 1) * S + y) * 2 * S + (k & 1) * S + x) * 4;
    pixels.set([l * 255, l * 255, l * 255, a * 255], at);
  }
  const t = new THREE.DataTexture(new Uint8Array(pixels.buffer), 2 * S, 2 * S);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// now = istante della scena, s: chi recita lo aggiorna a ogni passo, prima di far nascere granelli.
export class Emitter {
  constructor() { this.data = new Float32Array(CAP * STRIDE); this.clear(); }
  clear() { this.data.fill(0); this.next = 0; this.now = 0; this.born = CAP; }       // born = granelli da consegnare al disegno
  // Quanti granelli si vedono all'istante t
  alive(t = this.now) {
    let n = 0;
    for (let k = 0; k < CAP; k++) { const a = t - this.data[k * STRIDE + 3], life = this.data[k * STRIDE + 7]; if (life > 0 && a >= 0 && a <= life) n++; }
    return n;
  }
  // Un granello nel punto p con la velocità v: life = durata, s; s0, s1 = raggio all'inizio e alla fine, m; g = gravità; drag =
  // attrito; c, a = colore e opacità; type 0 fumo, 1 luce, 2 solido; spin = giro (0–1); wind = deriva, m/s; floor = quota sotto
  // cui non scende; delay = ritardo della nascita, s
  put(p, v, { life = 1, s0 = 0.2, s1 = 1, g = 0, drag = 1, c = [1, 1, 1], a = 1, type = 0, spin = 0, wind = 0, floor = -99, delay = 0 }) {
    const k = this.next; this.next = (k + 1) % CAP;
    this.data.set([p[0], p[1], p[2], this.now + delay, v[0], v[1], v[2], life, s0, s1, g, drag, c[0], c[1], c[2], a, type, spin, wind, floor], k * STRIDE);
    this.born = Math.min(CAP, this.born + 1);
  }

  // --- effetti composti; r = sorgente di casi, p = punto, k = grandezza
  shot(r, p, d, k = 1) {                                 // colpo d'arma da fuoco: lampo, scintille, fumo lungo la direzione d
    this.put(p, [0, 0, 0], { life: 0.09, s0: 0.75 * k, s1: 0.3 * k, c: [1.6, 1.0, 0.45], type: 1 });
    this.put(p, [0, 0, 0], { life: 0.05, s0: 0.3 * k, s1: 0.2 * k, c: [2, 1.8, 1.2], type: 1 });
    for (let q = 0; q < 4 * k; q++) this.put(p, [d[0] * r.in(4, 11) + r.in(-1, 1), d[1] * 6 + r.in(-0.4, 1.2), d[2] * r.in(4, 11) + r.in(-1, 1)], { life: 0.25, s0: 0.05, s1: 0.02, g: 4, c: [1.6, 0.9, 0.3], type: 1, drag: 3 });
    const n = Math.round(4 * k);
    for (let q = 0; q < n; q++) { const u = r.in(1.2, 6) * k; this.put(p, [d[0] * u + r.in(-0.5, 0.5), d[1] * u + r.in(0, 0.5), d[2] * u + r.in(-0.5, 0.5)], { life: r.in(2.2, 4.8), s0: 0.13 * k, s1: r.in(0.7, 1.35) * k, g: -0.07, drag: 3.2, c: [0.93, 0.93, 0.92], a: 0.5, spin: r(), wind: 0.35 }); }
  }
  dust(r, p, k = 1, c = [0.68, 0.59, 0.43]) { this.put(p, [r.in(-0.5, 0.5), r.in(0.2, 0.8) * k, r.in(-0.5, 0.5)], { life: r.in(0.9, 2), s0: 0.14 * k, s1: 0.8 * k, drag: 1.4, c, a: 0.42, spin: r(), wind: 0.3 }); }
  sparks(r, p, n = 5) {
    this.put(p, [0, 0, 0], { life: 0.1, s0: 0.34, s1: 0.1, c: [1.2, 1.1, 0.8], type: 1 });
    for (let q = 0; q < n; q++) this.put(p, [r.in(-2.6, 2.6), r.in(0.4, 3.4), r.in(-2.6, 2.6)], { life: r.in(0.18, 0.4), s0: 0.045, s1: 0.015, g: 9, drag: 1, c: [1.8, 1.25, 0.5], type: 1 });
  }
  burst(r, p, floor, k = 1) {                            // granata che scoppia a terra
    this.put(p, [0, 0.5, 0], { life: 0.2, s0: 2.6 * k, s1: 1, c: [1.8, 1.05, 0.4], type: 1 });
    for (let q = 0; q < 26 * k; q++) { const a = r() * 6.28, u = r.in(1, 6); this.put(p, [Math.cos(a) * u, r.in(3, 10), Math.sin(a) * u], { life: r.in(0.7, 1.4), s0: r.in(0.05, 0.15), s1: 0.05, g: 13, drag: 0.4, c: [0.27, 0.2, 0.12], type: 2, spin: r(), floor }); }
    for (let q = 0; q < 12 * k; q++) { const a = r() * 6.28, u = r.in(0.5, 3); this.put(p, [Math.cos(a) * u, r.in(1, 5), Math.sin(a) * u], { life: r.in(1.4, 3), s0: 0.4, s1: r.in(1.2, 2.1), g: -0.1, drag: 2.4, c: q % 3 ? [0.55, 0.47, 0.36] : [0.33, 0.3, 0.28], a: 0.65, spin: r(), wind: 0.4 }); }
    for (let q = 0; q < 9 * k; q++) { const a = r() * 6.28; this.put(p, [Math.cos(a) * r.in(3, 9), r.in(2, 9), Math.sin(a) * r.in(3, 9)], { life: 0.5, s0: 0.1, s1: 0.03, g: 9, c: [1.8, 0.9, 0.3], type: 1 }); }
  }
  splash(r, p, k = 1, n = 10) {
    for (let q = 0; q < n; q++) { const a = r() * 6.28, u = r.in(0.3, 1.8) * k; this.put(p, [Math.cos(a) * u, r.in(1.4, 4.6) * k, Math.sin(a) * u], { life: r.in(0.5, 0.9), s0: 0.09 * k, s1: 0.2 * k, g: 8.5, drag: 0.4, c: [0.93, 0.98, 1], a: 0.85, type: 2, spin: r() }); }
    for (let q = 0; q < n / 3; q++) this.put(p, [r.in(-0.8, 0.8) * k, r.in(0.8, 2.4) * k, r.in(-0.8, 0.8) * k], { life: r.in(0.6, 1.1), s0: 0.25 * k, s1: 0.85 * k, g: 2, drag: 1.4, c: [0.9, 0.96, 1], a: 0.5, spin: r() });
  }
  splinters(r, p, k = 1, n = 22) {
    for (let q = 0; q < n; q++) this.put(p, [r.in(-4, 4) * k, r.in(1.5, 6.5) * k, r.in(-4, 4) * k], { life: r.in(0.6, 1.2), s0: r.in(0.06, 0.15), s1: 0.05, g: 10, drag: 0.3, c: q % 2 ? [0.55, 0.36, 0.2] : [0.36, 0.22, 0.12], type: 2, spin: r() });
  }
  fire(r, p, k = 1) {
    this.put(p, [r.in(-0.3, 0.3), r.in(1.2, 2.6), r.in(-0.3, 0.3)], { life: r.in(0.4, 0.8), s0: 0.62 * k, s1: 0.14, g: -1, drag: 0.6, c: [1.9, r.in(0.6, 1.0), 0.2], a: 0.9, type: 1, spin: r(), wind: 0.5 });
    if (r() < 0.2) this.put([p[0], p[1] + 2.4, p[2]], [r.in(-0.3, 0.3), r.in(1.4, 2.6), r.in(-0.3, 0.3)], { life: r.in(1.6, 2.8), s0: 0.35 * k, s1: 1.7 * k, g: -0.3, drag: 0.7, c: [0.17, 0.155, 0.15], a: 0.55, spin: r(), wind: 0.9 });
  }
}

// unit = unità della plancia per metro della scena, come la scala del gruppo che contiene la mesh; wind = [x, z], da che parte
// portano le derive dei granelli
export class Fx extends Emitter {
  constructor({ unit = 1, wind = [1, 0.35] } = {}) {
    super();
    const g = this.geometry = new THREE.InstancedBufferGeometry(), buf = this.buffer = new THREE.InstancedInterleavedBuffer(this.data, STRIDE).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    ["aP", "aV", "aS", "aC", "aK"].forEach((n, k) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, 4, k * 4)));
    g.instanceCount = CAP;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, transparent: true, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { ...shared, tPuff: { value: puffs() }, uUnit: { value: unit }, uWind: { value: new THREE.Vector2(...wind) } },
      vertexShader: /* glsl */`
        in vec4 aP, aV, aS, aC, aK;                     // luogo e nascita; velocità e durata; misure, gravità, attrito; colore; tipo, giro, vento, suolo
        uniform float uTime, uUnit; uniform vec2 uWind;
        out vec2 vUv, vAt; out vec4 vC; out float vAdd;
        void main() {
          float a = uTime - aP.w, k = a / max(aV.w, 1e-3);
          if (aV.w <= 0. || a < 0. || k > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
          float d = max(aS.w, 1e-3), e = (1. - exp(-d * a)) / d;
          vec3 p = aP.xyz + aV.xyz * e + vec3(aK.z * uWind.x * a, -.5 * aS.z * a * a, aK.z * uWind.y * a);
          p.y = max(p.y, aK.w);
          float s = mix(aS.x, aS.y, aS.y > aS.x ? 1. - (1. - k) * (1. - k) : k);
          float turn = aK.y * 6.283 + (aK.x < .5 ? a * (aK.y - .5) * .9 : a * 9. * (aK.y - .5));
          vec2 q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy;
          vec4 eye = modelViewMatrix * vec4(p, 1.);
          eye.xy += q * s * uUnit;
          eye.z += s * uUnit * .4;                      // un poco verso la camera: non si taglia netto sul terreno
          gl_Position = projectionMatrix * eye;
          float cell = aK.x > .5 ? 3. : floor(fract(aK.y * 7.3) * 3.);
          vUv = position.xy * .5 + .5; vAt = vec2(mod(cell, 2.), floor(cell / 2.)) * .5;
          float in0 = aK.x < .5 ? smoothstep(0., .1, k) : 1.;
          vC = vec4(aC.rgb, aC.a * in0 * (aK.x > 1.5 ? 1. - k * k * k : (1. - k) * (1. - k * .4)));
          vAdd = aK.x > .5 && aK.x < 1.5 ? 1. : 0.;
        }`,
      fragmentShader: /* glsl */`
        uniform sampler2D tPuff; uniform float uFade;
        in vec2 vUv, vAt; in vec4 vC; in float vAdd; out vec4 color;
        void main() {
          vec4 t = texture(tPuff, vAt + clamp(vUv, .01, .99) * .5);
          float a = t.a * vC.a * uFade;
          color = vec4(vC.rgb * t.rgb * a, a * (1. - vAdd));
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 20;
    this.meshes = [this.mesh];
  }
  // Consegna al disegno i granelli nati dall'ultima volta
  flush() {
    if (!this.born) return;
    const from = this.next - this.born;
    if (this.born === CAP) this.buffer.addUpdateRange(0, CAP * STRIDE);
    else {
      this.buffer.addUpdateRange(Math.max(from, 0) * STRIDE, (this.next - Math.max(from, 0)) * STRIDE);
      if (from < 0) this.buffer.addUpdateRange((from + CAP) * STRIDE, -from * STRIDE);
    }
    this.buffer.needsUpdate = true;
    this.born = 0;
  }
  dispose() { this.geometry.dispose(); this.mesh.material.uniforms.tPuff.value.dispose(); this.mesh.material.dispose(); }
}
