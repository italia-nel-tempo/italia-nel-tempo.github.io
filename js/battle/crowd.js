// Una folla: tante copie di un modello articolato in una sola chiamata di disegno (più una per le ombre).
// I numeri stanno nel Cast (rig.js); le matrici delle ossa passano al disegno in una trama, tre texel per osso.
import * as THREE from "three";
import { SUN_DIR } from "../scene.js";
import { Cast } from "./rig.js";

// Uniformi comuni a folle, effetti e acqua: uTime = istante della scena in secondi, uFade = quanto la scena si vede (0–1).
export const shared = { uTime: { value: 0 }, uSun: { value: SUN_DIR }, uFade: { value: 1 } };

const HEAD = /* glsl */`
  in vec3 aColor; in vec4 aInfo;
  in vec3 iA, iB, iC, iD; in vec4 iX;                   // tinte; svanire, scuro, seme, ombra
  uniform highp sampler2D tBones;
  uniform float uTime;
  vec3 r0n, r1n, r2n;
  vec3 skinned() {
    int o = int(aInfo.x + .5) * 3;
    vec4 a = texelFetch(tBones, ivec2(o, gl_InstanceID), 0), b = texelFetch(tBones, ivec2(o + 1, gl_InstanceID), 0),
      c = texelFetch(tBones, ivec2(o + 2, gl_InstanceID), 0);
    r0n = a.xyz; r1n = b.xyz; r2n = c.xyz;
    vec3 q = position;
    float f = aInfo.w;
    if (f > 0.) q += normal * f * (sin(uTime * 7. + iX.z * 9. - dot(position, vec3(1.7, 1.1, 2.6))) * .7 + sin(uTime * 11.3 + iX.z * 5. - dot(position, vec3(3.1, 2.3, 4.2))) * .3);
    vec4 p = vec4(q, 1.);
    return vec3(dot(a, p), dot(b, p), dot(c, p));
  }`;

const VERTEX = /* glsl */`
  ${HEAD}
  out vec3 vN, vP, vC; out vec4 vX; out float vGloss;
  void main() {
    vec3 p = skinned();
    vN = normalize(vec3(dot(r0n, normal), dot(r1n, normal), dot(r2n, normal)));
    int m = int(aInfo.y + .5);
    vC = m == 1 ? iA * aColor : m == 2 ? iB * aColor : m == 3 ? iC * aColor : m == 4 ? iD * aColor : aColor;
    vX = iX; vGloss = aInfo.z;
    vec4 w = modelMatrix * vec4(p, 1.);
    vP = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const FRAGMENT = /* glsl */`
  uniform vec3 uSun; uniform float uFade;
  in vec3 vN, vP, vC; in vec4 vX; in float vGloss;
  out vec4 color;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    if (hash(floor(gl_FragCoord.xy)) > vX.x * uFade) discard;      // svanisce a puntini, senza ordinare le figure
    vec3 N = normalize(vN), V = normalize(cameraPosition - vP);
    if (!gl_FrontFacing && vGloss >= 0.) N = -N;                   // lucido negativo: erba, sempre volta al cielo
    float cloth = step(vGloss, -1.5);                              // drappo: la luce lo attraversa, e le due facce hanno lo stesso colore
    if (cloth > 0. && dot(N, V) < 0.) N = -N;
    float d = dot(N, uSun), sun = mix(smoothstep(-.12, .85, d), .74 + .26 * abs(d), cloth);
    vec3 ambient = mix(vec3(.36, .33, .29), vec3(.56, .63, .73), mix(N.y * .5 + .5, .5, cloth));
    // riverbero sulle pareti volte a sud, il lato che si guarda: il sole della plancia viene da nord e le lascia in ombra
    float bounce = smoothstep(-.1, .9, dot(N, normalize(vec3(uSun.x * .45, 0., -uSun.z)))) * (1. - abs(N.y)) * (1. - cloth);
    vec3 c = vC * (ambient + vec3(.74, .65, .49) * min(1., sun + .66 * bounce));
    vec3 H = normalize(uSun + V);
    c += max(vGloss, 0.) * (vec3(1., .95, .82) * pow(max(dot(N, H), 0.), 38.) * 1.3 + vec3(.55, .66, .78) * pow(1. - max(dot(N, V), 0.), 3.) * .5);
    c += vC * vec3(.9, .85, .75) * pow(1. - max(dot(N, V), 0.), 4.) * .35 * smoothstep(-.3, .5, d) * (1. - cloth);
    c = c / (1. + .3 * c) * 1.2;                        // i bianchi al sole non si bruciano
    c *= 1. - vX.y;
    color = vec4(c, 1.);
  }`;

// Ombra: la figura schiacciata lungo la luce sul piano del suolo che ha sotto (y = g.x + g.y·x + g.z·z)
const SHADOW_VERTEX = /* glsl */`
  ${HEAD}
  in vec3 iG;
  uniform vec3 uSun;
  out float vA;
  void main() {
    vec3 p = skinned();
    float above = p.y - (iG.x + iG.y * p.x + iG.z * p.z);
    float k = above / (uSun.y - iG.y * uSun.x - iG.z * uSun.z);
    p -= uSun * max(k, 0.);
    p.y += .035;
    vA = iX.x * iX.w * (1. - smoothstep(3., 9., above));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`;
const SHADOW_FRAGMENT = /* glsl */`
  uniform float uFade;
  in float vA; out vec4 color;
  void main() { if (vA < .05) discard; color = vec4(.05, .07, .10, .42 * vA * uFade); }`;

// model = Model di shape.js; capacity = copie al più; uniforms = al posto di quelle comuni (shared). Le mesh da mettere in scena stanno in meshes.
export class Crowd extends Cast {
  constructor(model, capacity, { shadow = true, uniforms: own = shared } = {}) {
    super(model.bones, capacity);
    this.texture = new THREE.DataTexture(this.data, this.width, capacity, THREE.RGBAFormat, THREE.FloatType);
    const g = this.geometry = model.geometry();
    this.attributes = [["iA", this.tints[0], 3], ["iB", this.tints[1], 3], ["iC", this.tints[2], 3], ["iD", this.tints[3], 3], ["iX", this.state, 4], ["iG", this.ground, 3]].map(([name, array, size]) => {
      const a = new THREE.InstancedBufferAttribute(array, size).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(name, a);
      return a;
    });
    g.instanceCount = 0;
    const uniforms = { ...own, tBones: { value: this.texture } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, side: THREE.DoubleSide }));
    this.meshes = [this.mesh];
    this.mesh.renderOrder = 10;
    if (shadow) {
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SHADOW_VERTEX, fragmentShader: SHADOW_FRAGMENT, uniforms,
        transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -40,
        stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
      m.renderOrder = 8;
      this.meshes.push(m);
    }
    for (const m of this.meshes) m.frustumCulled = false;
  }
  // Consegna al disegno i numeri di adesso
  flush() {
    this.geometry.instanceCount = this.count;
    this.texture.needsUpdate = true;
    for (const a of this.attributes) a.needsUpdate = true;
  }
  dispose() { this.geometry.dispose(); this.texture.dispose(); for (const m of this.meshes) m.material.dispose(); }
}
