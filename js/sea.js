// Il mare: un piano alla quota zero, col colore dei fondali (più scuro dove è più
// profondo, con un'ombra lieve delle loro forme) e una riga chiara lungo la costa.
//
// Il piano passa anche sotto la terra: dove la costa è alta e la si guarda dal mare, tra la riva e
// il bordo del terreno si vede il piano, che lì è dipinto come la scarpata.
import * as THREE from "three";
import { GROUND_GLSL } from "./ground.js";
import { distanceTo } from "./distance.js";
import { sampler } from "./sampler.js";

const REACH = 3000;                 // km: mezzo lato del piano
const CELL = 100, WIDER = 1.6;      // km: lato delle celle del piano nel riquadro della plancia; fuori ognuna è tanto più larga della precedente
const DEEP_M = 4000;                // profondità che satura la trama dei fondali
const LAND_M = 5000;                // quota che la satura
const SHORE_KM = 40;                // distanza dalla costa che la satura
const RELIEF = 7;                   // esagerazione dei fondali nell'ombreggiatura

const VERTEX = /* glsl */`
  out vec2 vPos;
  void main() {
    vPos = position.xz;
    gl_Position = projectionMatrix * (modelViewMatrix * vec4(position, 1.));
  }`;

// Il colore dell'acqua al largo, senza la riga chiara della riva: lo usa anche il campo di battaglia (battle/field.js), che nel mare finisce.
// Va dopo GROUND_GLSL, con le uniformi di createSea().water.
export const SEA_GLSL = /* glsl */`
  uniform sampler2D tSeabed;        // profondità, ombra, distanza dalla costa, quota della terra (radici quadrate)
  uniform vec4 uBed;                // angoli della trama dei fondali, km
  vec2 bedUv(vec2 p) { return (p - uBed.xy) / (uBed.zw - uBed.xy); }
  float offshore(vec4 bed) { return bed.b * bed.b * ${SHORE_KM.toFixed(1)}; }        // km dalla terra asciutta
  // px = km per pixel della pagina
  vec3 seaAt(vec2 p, vec4 bed, float px) {
    float depth = bed.r * bed.r * ${DEEP_M.toFixed(1)};
    vec3 c = mix(vec3(.36, .64, .73), vec3(.23, .50, .65), smoothstep(0., 90., depth));
    c = mix(c, vec3(.15, .39, .56), smoothstep(80., 900., depth));
    c = mix(c, vec3(.10, .29, .45), smoothstep(700., 3400., depth));
    c *= 1. + (bed.g - .5) * .75;
    c *= 1. + .035 * (noise(p * vec2(.09, .16)) + noise(p * vec2(.31, .47)) - 1.);
    // da vicino, increspature leggere
    c *= 1. + .07 * (1. - smoothstep(.1, .3, px)) * (noise(p * vec2(.9, 2.6)) + noise(p * vec2(2.1, 5.3) + 7.) - 1.);
    return mix(c, vec3(.47, .74, .79), .55 * (1. - smoothstep(0., 7., offshore(bed))));      // acqua bassa a ridosso della riva
  }`;

const FRAGMENT = /* glsl */`
  ${GROUND_GLSL}
  ${SEA_GLSL}
  uniform float uExag;
  in vec2 vPos;
  out vec4 color;

  // Il punto della riva che copre alla vista questo punto del mare: risalendo lo sguardo verso la
  // camera, il primo tratto di terra più alto del raggio. Vero se c'è.
  bool behindShore(float land, float shore, vec2 dx, vec2 dy, out vec2 hit) {
    hit = vPos;
    if (land > .5) return true;
    if (shore > 9.) return false;
    vec3 ray = cameraPosition - vec3(vPos.x, 0., vPos.y);
    vec2 way = normalize(ray.xz);
    float rise = ray.y / max(length(ray.xz), 1e-3);
    float lod = log2(max(length(dx), length(dy)) / (uBed.z - uBed.x) * float(textureSize(tSeabed, 0).x));
    for (int q = 1; q <= 10; q++) {
      float d = .3 * float(q) + .07 * float(q * q);
      vec2 p = vPos + way * d;
      float h = textureLod(tSeabed, bedUv(p), lod).a;
      if (h * h * ${LAND_M.toFixed(1)} * uExag / 1000. > rise * d && maskAt(p, dx, dy).r > .5) { hit = p; return true; }
    }
    return false;
  }

  void main() {
    vec2 dx = dFdx(vPos), dy = dFdy(vPos);
    vec4 bed = texture(tSeabed, bedUv(vPos));
    vec3 mask = maskAt(vPos, dx, dy);
    if (onLake(mask, vPos) > 0.) discard;               // un lago a quota zero sta sullo stesso piano
    float shore = offshore(bed);
    float px = max(length(dx), 1e-4) * uRatio;           // km per pixel della pagina

    vec3 c = seaAt(vPos, bed, px);
    // Riga chiara: da lontano larga due pixel, da vicino sulla costa vera; da dentro la scena di una battaglia sarebbe una distesa
    // bianca, e non c'è
    float near = smoothstep(.04, .4, mask.r - mask.b) * (1. - smoothstep(1.5, 2.5, shore)) * smoothstep(.002, .006, px);      // non attorno agli scogli
    float far = 1. - smoothstep(.35 * px, 1.9 * px, shore);
    c = mix(c, vec3(.83, .93, .92), .75 * mix(near, far, smoothstep(.15, .45, px)));
    float away = distance(cameraPosition, vec3(vPos.x, 0., vPos.y));
    c = mix(haze(c, away), beyond(vPos), fade(vPos));

    // Sotto la terra: la scarpata
    vec2 hit;
    if (behindShore(mask.r, shore, dx, dy, hit)) c = mix(haze(groundAt(hit, dx, dy, vec4(0.), vec4(0.), 0.) * .62, away), beyond(hit), fade(hit));
    color = vec4(c, 1.);
  }`;

// Trama dei fondali, 8 bit: R profondità, G ombra (0,5 in piano), B distanza dalla terra asciutta, A quota
// della terra. Nel riquadro ha i pixel di quote.png; attorno ne aggiunge fino all'orlo del margine.
// Restituisce la trama e gli angoli che copre, in km.
function seabed({ quote, terra, margine }, [x0, x1, z0, z1]) {
  const { width: iw, height: ih } = quote, kx = (x1 - x0) / iw, kz = (z1 - z0) / ih;
  const canvas = document.createElement("canvas");
  canvas.width = iw; canvas.height = ih;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(terra, 0, 0, iw, ih);
  const pixels = ctx.getImageData(0, 0, iw, ih).data;

  const [mx0, mx1, mz0, mz1] = margine.bounds, west = Math.ceil((x0 - mx0) / kx), north = Math.ceil((z0 - mz0) / kz);
  const w = iw + west + Math.ceil((mx1 - x1) / kx), h = ih + north + Math.ceil((mz1 - z1) / kz);
  const land = new Uint8Array(w * h), metres = new Float32Array(w * h), around = sampler(margine);
  for (let y = 0, i = 0; y < h; y++) {
    const by = y - north, inside = by >= 0 && by < ih, pz = z0 + (by + 0.5) * kz;
    if (inside) metres.set(quote.metres.subarray(by * iw, (by + 1) * iw), i + west);
    for (let x = 0; x < w; x++, i++) {
      const bx = x - west;
      if (inside && bx >= 0 && bx < iw) {
        const at = (by * iw + bx) * 4;
        land[i] = Math.max(0, pixels[at] - pixels[at + 2]);              // laghi e lagune non sono riva
      } else {
        const px = x0 + (bx + 0.5) * kx;
        land[i] = around(margine.land, px, pz);
        metres[i] = around(margine.metres, px, pz);
      }
    }
  }
  const km = kx, shore = distanceTo(land, w, h, SHORE_KM / kx);

  const bottom = new Float32Array(w * h), out = new Uint8Array(w * h * 4);
  for (let i = 0; i < bottom.length; i++) if (metres[i] < 0) bottom[i] = metres[i];
  const share = v => (v < 1 ? 255 * Math.sqrt(v) + 0.5 | 0 : 255);     // la radice dà più valori vicino allo zero
  for (let y = 0, i = 0; y < h; y++) {
    const up = y ? w : 0, down = y < h - 1 ? w : 0;
    for (let x = 0; x < w; x++, i++) {
      // luce da nord-ovest: chiaro dove il fondo sale verso sud-est
      const rise = bottom[x < w - 1 ? i + 1 : i] - bottom[x ? i - 1 : i] + bottom[i + down] - bottom[i - up];
      if (bottom[i]) out[i * 4] = share(-bottom[i] / DEEP_M);
      if (rise) {
        const slope = rise / (2 * km * 1000) * RELIEF * Math.SQRT1_2;
        out[i * 4 + 1] = 127.5 + 127.5 * slope / Math.sqrt(1 + slope * slope) + 0.5;      // Uint8Array tronca
      } else out[i * 4 + 1] = 128;
      if (shore[i]) out[i * 4 + 2] = share(shore[i] * km / SHORE_KM);
      if (metres[i] > 0) out[i * 4 + 3] = share(metres[i] / LAND_M);
    }
  }
  const t = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return { texture: t, corners: new THREE.Vector4(x0 - west * kx, z0 - north * kz, x0 + (w - west) * kx, z0 + (h - north) * kz) };
}

// Le linee del piano lungo un asse, da −REACH a REACH: fitte fra from e to, poi sempre più rade.
function lines(from, to) {
  const parts = Math.ceil((to - from) / CELL), out = Array.from({ length: parts + 1 }, (_, k) => from + (to - from) * k / parts);
  for (let step = CELL * WIDER; out.at(-1) < REACH; step *= WIDER) out.push(Math.min(REACH, out.at(-1) + step));
  for (let step = CELL * WIDER; out[0] > -REACH; step *= WIDER) out.unshift(Math.max(-REACH, out[0] - step));
  return out;
}

// Il piano, a celle: un triangolo lungo migliaia di km, che passa accanto alla camera e dietro di lei, avrebbe da vicino
// una profondità così imprecisa da coprire la terra.
function planeGeometry([x0, x1, z0, z1]) {
  const xs = lines(x0, x1), zs = lines(z0, z1), geometry = new THREE.PlaneGeometry(1, 1, xs.length - 1, zs.length - 1).rotateX(-Math.PI / 2);
  const at = geometry.attributes.position;
  for (let v = 0; v < at.count; v++) at.setXYZ(v, xs[v % xs.length], 0, zs[Math.floor(v / xs.length)]);
  return geometry;
}

// textures come da data.js; ground = uniformi condivise. water = le uniformi di SEA_GLSL.
export function createSea({ grid, textures, exag, ground }) {
  const bed = seabed(textures, grid.bounds);
  const water = { tSeabed: { value: bed.texture }, uBed: { value: bed.corners } };
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT,
    polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 40,      // sempre sotto la terra piatta
    uniforms: { ...ground, ...water, uExag: { value: exag } },
  });
  const mesh = new THREE.Mesh(planeGeometry(grid.bounds), material);
  mesh.frustumCulled = false;
  return { mesh, water };
}
