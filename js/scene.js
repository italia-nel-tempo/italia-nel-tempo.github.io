// Motore grafico: renderer, luci, camera e suoi comandi, post-produzione, livelli di resa.
// Livelli: 2 ombre e post-produzione; 1 senza; 0 come 1 con rapporto di pixel 1 (gli elementi
// del terreno li toglie terrain.setDetail).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

export const BG = new THREE.Color("#071a22");
const SUN_DIR = new THREE.Vector3(-0.6, 0.62, -0.5).normalize();
const MIN_DIST = 30;          // km: più vicino si entra nelle vette
const MAX_POLAR = 1.25;       // rad dalla verticale: la camera resta sopra la plancia
export const FOV = 30;              // gradi: apertura verticale della camera
export const START_POLAR = 0.76;   // rad dalla verticale: inclinazione della vista predefinita
const FLY_MS = 1300;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Sfocatura ai margini alto e basso (effetto plastico) e vignetta.
const TILT = {
  uniforms: { tDiffuse: { value: null }, amount: { value: 1 }, res: { value: new THREE.Vector2(1, 1) } },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float amount; uniform vec2 res; varying vec2 vUv;
    void main() {
      float b = amount * smoothstep(.14, .5, abs(vUv.y - .5));
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      for (int i = 1; i <= 10; i++) {
        float a = float(i) * 2.399963, r = sqrt(float(i)) / 3.2;
        c += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * b / res).rgb;
      }
      c /= 11.;
      c *= 1. - .4 * smoothstep(.4, 1., length(vUv - .5) * 1.3);
      gl_FragColor = vec4(c, 1.);
    }`,
};

// bounds = [xmin, xmax, zmin, zmax] della plancia: la camera guarda sempre un punto al suo interno.
export function createScene(canvas, { capture = false, bounds }) {
  const [xmin, xmax, zmin, zmax] = bounds;
  const span = Math.max(xmax - xmin, zmax - zmin);
  const maxDist = 2 * span;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !capture, powerPreference: "high-performance" });
  renderer.info.autoReset = false;            // render() conta le chiamate di tutti i passaggi
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = BG;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 5, 9000);

  const controls = new OrbitControls(camera, canvas);
  controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.maxPolarAngle = MAX_POLAR;
  controls.minDistance = MIN_DIST;
  controls.maxDistance = maxDist;

  scene.add(new THREE.HemisphereLight("#dcecff", "#6b5a3a", 1.0));
  const sun = new THREE.DirectionalLight("#fff0cf", 2.6);
  const shadowSize = capture ? 2048 : 4096;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.5;
  scene.add(sun, sun.target);

  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: capture ? 2 : 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.35, 0.5, 1.5);
  composer.addPass(bloom);
  const tilt = new ShaderPass(TILT);
  composer.addPass(tilt);
  composer.addPass(new OutputPass());

  let post = true, shadows = true, calls = 0, fly = null;

  // Il punto guardato resta nel riquadro, sul piano della plancia; la distanza nei limiti.
  function clampView() {
    const t = controls.target;
    const dx = clamp(t.x, xmin, xmax) - t.x, dz = clamp(t.z, zmin, zmax) - t.z, dy = -t.y;
    if (dx || dy || dz) {
      t.x += dx; t.y += dy; t.z += dz;
      camera.position.x += dx; camera.position.y += dy; camera.position.z += dz;
    }
  }
  controls.addEventListener("change", clampView);
  controls.addEventListener("start", () => { fly = null; });

  function place(x, z, dist, dir) {
    controls.target.set(x, 0, z);
    camera.position.copy(controls.target).addScaledVector(dir, dist);
  }

  // Scarto dal punto guardato al punto alto y km che, con la camera a d km nel verso dir, si vede nel punto
  // at = {x, y} della finestra (frazioni da 0 a 1); nullo se lì si vede il cielo.
  const probe = new THREE.PerspectiveCamera(), ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function offsetAt(at, y, d, dir) {
    probe.copy(camera, false);
    probe.position.copy(dir).multiplyScalar(d);
    probe.lookAt(0, 0, 0);
    probe.updateMatrixWorld(true);
    ray.setFromCamera(new THREE.Vector2(at.x * 2 - 1, 1 - at.y * 2), probe);
    ground.constant = -y;
    return ray.ray.intersectPlane(ground, new THREE.Vector3());
  }

  // Vola sul punto (x, z), alto y km, a dist km. Con at il punto arriva lì nella finestra invece che al centro; se per
  // farlo la camera dovesse guardare fuori dal riquadro, si avvicina quanto basta.
  function flyTo(x, z, dist, { now = false, at = null, y = 0 } = {}) {
    let d = clamp(dist, MIN_DIST, maxDist);
    const dir = camera.position.clone().sub(controls.target).normalize();
    const to = new THREE.Vector3(x, 0, z);
    if (at) {
      for (;;) {
        const off = offsetAt(at, y, d, dir);
        to.set(x - (off?.x ?? 0), 0, z - (off?.z ?? 0));
        if (off && to.x >= xmin && to.x <= xmax && to.z >= zmin && to.z <= zmax || d <= MIN_DIST) break;
        d = Math.max(MIN_DIST, d * 0.85);
      }
    }
    to.set(clamp(to.x, xmin, xmax), 0, clamp(to.z, zmin, zmax));
    if (now) {
      fly = null;
      place(to.x, to.z, d, dir);
      controls.update();
      return;
    }
    fly = { from: controls.target.clone(), fromDist: camera.position.distanceTo(controls.target), to, d, dir, ms: 0 };
  }

  // Avanza di dtMs il volo della camera e lo smorzamento dei comandi, e segue la camera con
  // l'ombra e la sfocatura.
  function update(dtMs) {
    if (fly) {
      fly.ms += dtMs;
      const e = smooth(0, 1, fly.ms / FLY_MS);
      const p = fly.from.clone().lerp(fly.to, e);
      place(p.x, p.z, Math.exp(THREE.MathUtils.lerp(Math.log(fly.fromDist), Math.log(fly.d), e)), fly.dir);
      if (e >= 1) fly = null;
    }
    controls.update(dtMs / 1000);
    const dist = camera.position.distanceTo(controls.target);
    const ext = clamp(dist * 0.42, 40, 820), sc = sun.shadow.camera;
    sun.target.position.copy(controls.target);
    sun.position.copy(controls.target).addScaledVector(SUN_DIR, 1500);
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 200; sc.far = 3200;
    sc.updateProjectionMatrix();
    tilt.uniforms.amount.value = THREE.MathUtils.lerp(3.5, 1.2, smooth(200, 1500, dist)) * renderer.getPixelRatio();
  }

  function render() {
    renderer.info.reset();
    if (post) composer.render(); else renderer.render(scene, camera);
    calls = renderer.info.render.calls;
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    tilt.uniforms.res.value.set(w, h);
  }

  function setQuality(level) {
    post = shadows = level >= 2;
    renderer.shadowMap.enabled = shadows;
    sun.castShadow = shadows;
    scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
    renderer.setPixelRatio(level === 0 ? 1 : Math.min(devicePixelRatio, 2));
    resize();
  }

  // Vista come la scrive l'indirizzo: punto guardato, distanza, azimut e inclinazione.
  function view() {
    const t = controls.target;
    return { x: t.x, z: t.z, dist: camera.position.distanceTo(t), az: controls.getAzimuthalAngle(), pol: controls.getPolarAngle() };
  }

  // Porta la camera alla vista v = {x, z, dist, az, pol} (come view()), dentro i limiti.
  function setView(v) {
    fly = null;
    const pol = clamp(v.pol, 0, MAX_POLAR);
    const dir = new THREE.Vector3(Math.sin(pol) * Math.sin(v.az), Math.cos(pol), Math.sin(pol) * Math.cos(v.az));
    place(clamp(v.x, xmin, xmax), clamp(v.z, zmin, zmax), clamp(v.dist, MIN_DIST, maxDist), dir);
    controls.update();
  }

  const stats = () => ({ calls, post, shadows });

  place((xmin + xmax) / 2, (zmin + zmax) / 2, 1.3 * span,
    new THREE.Vector3(0, Math.cos(START_POLAR), Math.sin(START_POLAR)));
  controls.update();
  setQuality(2);

  return { renderer, scene, camera, controls, render, setQuality, resize, flyTo, update, view, setView, stats };
}
