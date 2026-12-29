// Ciò che terreno, fondo, laghi, mare e fiumi hanno in comune: le trame, il riquadro, il margine e i colori.
// I colori si calcolano nei valori delle immagini (sRGB) e si scrivono così come sono, senza la resa dei toni dei modelli.
import * as THREE from "three";

export const LAKE = "#54829b";      // l'acqua dei laghi: la stessa dipinta in contorno.webp (pipeline/margin.py)
export const BACKGROUND = "#10293c";
export const SIGHT_KM = 100;        // durante la scena di una battaglia la foschia chiude la vista prima di questa distanza
const NEAR_LAKE_KM = 0.8;           // fin qui dalla riva l'acqua di terra.webp è di un lago, oltre è di una laguna

export const COAST_KM = 0.8;        // quanto è larga la sfumatura della costa in terra.webp

// Colore "#rrggbb" coi valori sRGB così come sono, per gli shader di questi moduli.
const plain = hex => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
const corners = ([x0, x1, z0, z1]) => new THREE.Vector4(x0, z0, x1, z1);

// Immagine come trama: riga 0 a nord (v = 0), valori lasciati come sono nel file.
function picture(image, format) {
  const t = new THREE.Texture(image);
  t.format = format;
  t.flipY = false;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

// Maschere sui pixel del margine: R terra (255) o acqua (0), G dentro un lago della plancia o a NEAR_LAKE_KM dalla riva.
function shoreTexture({ width, height, land, bounds: [x0, x1, z0, z1] }, lakes) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true }), kx = width / (x1 - x0), kz = height / (z1 - z0);
  ctx.fillStyle = ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2 * NEAR_LAKE_KM * kx;
  ctx.lineJoin = "round";
  for (const [, ring] of lakes) {
    ctx.beginPath();
    for (let q = 0; q < ring.length; q += 2) ctx.lineTo((ring[q] - x0) * kx, (ring[q + 1] - z0) * kz);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  const near = ctx.getImageData(0, 0, width, height).data, out = new Uint8Array(width * height * 2);
  for (let i = 0; i < land.length; i++) { out[i * 2] = land[i]; out[i * 2 + 1] = near[i * 4 + 3]; }
  const t = new THREE.DataTexture(out, width, height, THREE.RGFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

// Uniformi condivise: lo stesso oggetto in tutti i materiali, si aggiornano una volta sola.
// textures come da data.js; bounds = riquadro della plancia; lakes = board.lakes.
export function groundUniforms({ suolo, rilievo, terra, margine }, bounds, lakes) {
  return {
    tSuolo: { value: picture(suolo, THREE.RGBAFormat) },
    tRilievo: { value: picture(rilievo, THREE.RedFormat) },
    tTerra: { value: picture(terra, THREE.RGBAFormat) },
    tContorno: { value: picture(margine.color, THREE.RGBAFormat) },
    tSponda: { value: shoreTexture(margine, lakes) },
    uBox: { value: corners(bounds) },                   // angoli nord-ovest e sud-est del riquadro, km…
    uRim: { value: corners(margine.bounds) },           // …e del margine
    uBackground: { value: plain(BACKGROUND) },
    uLake: { value: plain(LAKE) },
    uHaze: { value: 0 },                                // distanza della camera dal punto guardato, km (0 = niente foschia)
    uRatio: { value: 1 },                               // pixel della tela per pixel della pagina
    uField: { value: new THREE.Vector4(0, 0, 0, 0) },             // campo di battaglia in scena (battle/field.js): centro e raggio in km, 0 = nessuno; presenza 0–1
    uMist: { value: 0 },                                // foschia della scena, 0–1: chiude la vista a SIGHT_KM
  };
}

// Cambia le immagini del riquadro nelle uniformi `ground`, che i materiali condividono, e libera quelle che c'erano.
export function setImages(ground, { suolo, rilievo, terra }) {
  for (const [uniform, image] of [[ground.tSuolo, suolo], [ground.tRilievo, rilievo], [ground.tTerra, terra]]) {
    const old = uniform.value;
    uniform.value = picture(image, old.format);
    old.dispose();
    old.image.close();
  }
}

// La costa disegnata entro km dal punto (x, z): dà la funzione (x, z) → km dalla riva, positivi sulla terra, che oltre metà di COAST_KM
// non crescono. Legge dall'immagine caricata il solo quadrato che serve.
export function coastOf(ground, x, z, km) {
  const { image } = ground.tTerra.value, { x: x0, y: z0, z: x1, w: z1 } = ground.uBox.value, kx = image.width / (x1 - x0), kz = image.height / (z1 - z0);
  const left = Math.floor((x - km - x0) * kx) - 1, top = Math.floor((z - km - z0) * kz) - 1, width = Math.ceil(2 * km * kx) + 4, height = Math.ceil(2 * km * kz) + 4;
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, left, top, width, height, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height), red = (i, j) => data[(Math.min(Math.max(j, 0), height - 1) * width + Math.min(Math.max(i, 0), width - 1)) * 4] / 255;
  return (px, pz) => {
    const u = (px - x0) * kx - 0.5 - left, v = (pz - z0) * kz - 0.5 - top, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    return ((red(i, j) * (1 - a) + red(i + 1, j) * a) * (1 - b) + (red(i, j + 1) * (1 - a) + red(i + 1, j + 1) * a) * b - 0.5) * COAST_KM;
  };
}

// Le letture in un punto qualsiasi prendono le derivate della posizione, calcolate una volta fuori
// da rami e cicli: dentro, quelle implicite non sono definite.
export const GROUND_GLSL = /* glsl */`
  uniform sampler2D tSuolo, tRilievo, tTerra, tContorno, tSponda;
  uniform vec4 uBox, uRim;
  uniform vec3 uBackground, uLake;
  uniform float uHaze, uRatio;
  uniform vec4 uField;
  uniform float uMist;

  const float FLAT = 0.86;                              // la pianura in rilievo.webp

  vec2 boxUv(vec2 p) { return (p - uBox.xy) / (uBox.zw - uBox.xy); }
  vec2 rimUv(vec2 p) { return (p - uRim.xy) / (uRim.zw - uRim.xy); }
  // Quanto il punto sta oltre il riquadro nei due versi, km: negativo dentro.
  vec2 over(vec2 p) { return max(uBox.xy - p, p - uBox.zw); }
  // Dal riquadro (0) al margine (1): il passaggio sta negli ultimi chilometri dentro il bordo.
  float rim(vec2 p) { vec2 q = over(p); return smoothstep(-5., 0., max(q.x, q.y)); }

  // Il punto sta nel campo di battaglia, che ha il suo terreno.
  bool inField(vec2 p) { vec2 d = p - uField.xy; return dot(d, d) < uField.z * uField.z * .99; }

  // Opacità di un bordo che passa a metà di m, larga un pixel.
  float edge(float m) { return clamp((m - .5) / max(fwidth(m), 1e-4) + .5, 0., 1.); }
  // Opacità dell'acqua dipinta di laghi e lagune: arriva fino alla terra asciutta, e tra laguna e mare senza stacco.
  float wet(vec3 mask) { return min(1. - edge(mask.r - mask.b), clamp(mask.b * 20., 0., 1.)); }
  // Quanto il punto sta dentro un lago, dove il terreno non si disegna: l'acqua di terra.webp vicina a un poligono di lakes.
  float onLake(vec3 mask, vec2 p) { return edge(mask.b) * step(.5, texture(tSponda, rimUv(p)).g); }
  float relief(vec2 uv) { return texture(tRilievo, uv).r / FLAT; }
  // Terreno con sopra la tinta: colore e peso.
  vec3 tinted(vec3 soil, vec4 tint) { return mix(soil, tint.rgb, tint.a); }

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  // Acqua di laghi e lagune: increspature leggere, da vicino. dx, dy: derivate di p.
  vec3 water(vec2 p, vec2 dx, vec2 dy) {
    float px = max(length(dx), length(dy)) * uRatio;
    return uLake * (1. + .06 * (1. - smoothstep(.1, .3, px)) * (noise(p * vec2(1.3, 3.1)) + noise(p * vec2(2.9, 6.1)) - 1.));
  }

  // Maschere nel riquadro e nel margine: terra, Italia, laghi. dx, dy: derivate di p.
  vec3 maskAt(vec2 p, vec2 dx, vec2 dy) {
    vec2 box = uBox.zw - uBox.xy, wide = uRim.zw - uRim.xy;
    vec3 inside = textureGrad(tTerra, boxUv(p), dx / box, dy / box).rgb;
    float land = textureGrad(tSponda, rimUv(p), dx / wide, dy / wide).r, k = rim(p);
    return vec3(mix(inside.r, land, k), inside.g * (1. - k), k < 1. ? inside.b : 0.);
  }
  // Colore ombreggiato del terreno nel riquadro e nel margine, dove i laghi sono già dipinti. Nel riquadro tint è la tinta
  // (colore e peso), line il confine (colore e opacità), lake l'opacità dell'acqua dipinta.
  vec3 groundAt(vec2 p, vec2 dx, vec2 dy, vec4 tint, vec4 line, float lake) {
    vec2 box = uBox.zw - uBox.xy, wide = uRim.zw - uRim.xy, uv = boxUv(p), boxX = dx / box, boxY = dy / box;
    vec3 inside = tinted(textureGrad(tSuolo, uv, boxX, boxY).rgb, tint) * textureGrad(tRilievo, uv, boxX, boxY).r / FLAT;
    inside = mix(inside, line.rgb, line.a);
    if (lake > 0.) inside = mix(inside, water(p, dx, dy), lake);
    return mix(inside, textureGrad(tContorno, rimUv(p), dx / wide, dy / wide).rgb, rim(p));
  }

  // Quanto la plancia è già svanita nel largo: comincia poco dentro il riquadro e finisce, con un
  // bordo irregolare, prima dell'orlo del margine, che non è largo uguale sui quattro lati.
  float fade(vec2 p) {
    vec2 q = over(p), wide = mix(uBox.xy - uRim.xy, uRim.zw - uBox.zw, step((uBox.xy + uBox.zw) * .5, p));
    vec2 s = max(1. + mix(q / 60., q / wide, step(0., q)), 0.);
    return smoothstep(.8, 1.8, length(s) + .1 * (noise(p * .045) + noise(p * .013) - 1.));
  }
  // Il largo: acqua scura senza forme, che si spegne nel colore di sfondo.
  vec3 beyond(vec2 p) {
    return mix(vec3(.095, .25, .37), uBackground, smoothstep(0., 700., length(max(over(p), 0.))));
  }

  // Foschia: ciò che sta molto oltre il punto guardato va verso il colore di sfondo.
  vec3 haze(vec3 c, float far) {
    if (uHaze <= 0.) return c;
    c = mix(c, mix(uBackground, vec3(.62, .72, .78), .35), .55 * smoothstep(1.3, 4.5, far / uHaze));
    return mix(c, uBackground, uMist * smoothstep(${(SIGHT_KM * 0.2).toFixed(1)}, ${(SIGHT_KM * 0.9).toFixed(1)}, far));
  }
`;
