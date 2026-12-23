// Terreno della plancia: tessere, elementi del terreno (alture, vette con neve, alberi,
// appezzamenti), fiumi, laghi, mare con i fondali. Tutto istanziato: poche chiamate di disegno.
import * as THREE from "three";
import { BG } from "./scene.js";

export const TILE_H = [1.1, 1.9, 2.7];   // altezza della tessera per classe: pianura, collina, montagna
const LAKE_H = 0.85;
export const SEA_Y = 0.72;
const SNOW_FROM_M = 2000, SNOW_FULL_M = 2900;   // tinta di neve sulla tessera
const SNOWY_PEAK_M = 1750;                      // vetta tutta innevata
const CONIFER_FROM_M = 1000;                    // la macchia d'alta quota è di conifere

// Copertura: 0 prato, 1 campi, 2 latifoglie, 3 conifere, 4 macchia, 5 roccia. SWATCHES: il colore di
// ogni copertura (il primo dei prati e dei campi) e del lago, per la legenda della lente «Rilievo».
export const SWATCHES = { cover: ["#86ab52", "#cdb95e", "#4c7d3b", "#3c6b45", "#96a257", "#978f81"], lake: "#3f9bc4" };
const C = h => new THREE.Color(h);
const GRASS = [C(SWATCHES.cover[0]), C("#93a257")];     // pianura, collina e montagna
const CROPS = [C(SWATCHES.cover[1]), C("#a6c05a"), C("#bd9a5c")];
const COVER = [null, null, ...SWATCHES.cover.slice(2).map(C)];
const ROCK = C(SWATCHES.cover[5]), SNOW = C("#f4f2ec"), LAKE = C(SWATCHES.lake);
const FIELD = [C("#dcc866"), C("#9fc257"), C("#b98f56"), C("#c7d36a")];
const LEAF = C("#4b8a36"), NEEDLE = C("#35683f");
const PEAK = { snow: C("#ffffff"), forest: C("#7f9a62"), bare: C("#b9aa8a") };

const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const clamp01 = v => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function shaded(geo, shade) {
  const pos = geo.attributes.position, c = new Float32Array(pos.count * 3);
  for (let v = 0; v < pos.count; v++) c.fill(shade(pos.getY(v)), v * 3, v * 3 + 3);
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return geo;
}

const material = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true, ...o });

// Fondali da mare.png (chiaro = basso), onde lente, riva, griglia a esagoni appena visibile,
// bordi del riquadro che sfumano nel buio.
function seaMaterial(mare, bounds, d) {
  return new THREE.ShaderMaterial({
    uniforms: {
      depthTex: { value: mare }, time: { value: 0 }, bg: { value: BG }, D: { value: d },
      bounds: { value: new THREE.Vector4(...bounds) },
    },
    vertexShader: `varying vec3 wp;
      void main() { vec4 w = modelMatrix * vec4(position, 1.); wp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform sampler2D depthTex; uniform float time; uniform vec4 bounds; uniform vec3 bg; uniform float D; varying vec3 wp;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      // distanza dal centro della cella in una griglia a punta in su, centri a (j, k·√3/2) in unità di D
      float hexEdge(vec2 p) { vec2 s = vec2(1., 1.7320508);
        vec4 c = floor(vec4(p, p - vec2(.5, .8660254)) / s.xyxy) + .5;
        vec4 h = vec4(p - c.xy * s, p - (c.zw + .5) * s);
        vec2 q = abs(dot(h.xy, h.xy) < dot(h.zw, h.zw) ? h.xy : h.zw);
        return max(dot(q, s * .5), q.x); }
      void main() {
        vec2 uv = vec2((wp.x - bounds.x) / (bounds.y - bounds.x), (wp.z - bounds.z) / (bounds.w - bounds.z));
        float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
        float d = mix(1., 1. - texture2D(depthTex, clamp(uv, 0., 1.)).r, inside);
        vec3 col = mix(mix(vec3(.10, .50, .58), vec3(.035, .24, .42), smoothstep(.03, .42, d)), vec3(.012, .085, .20), smoothstep(.4, .9, d));
        float n = noise(wp.xz * .05 + vec2(time * .35, time * .22)) * .6 + noise(wp.xz * .14 - vec2(time * .5, 0.)) * .4;
        col *= .86 + .3 * n;
        float shore = smoothstep(.13, 0., d);
        col += vec3(.10, .16, .14) * shore * (.3 + .7 * smoothstep(.55, .9, sin(d * 90. - time * 1.6) * .5 + .5));
        col += vec3(.05, .09, .11) * smoothstep(.465, .5, hexEdge(wp.xz / D)) * (1. - .5 * smoothstep(0., .7, d));
        float e = smoothstep(.88, 1., max(abs(uv.x * 2. - 1.), abs(uv.y * 2. - 1.)));
        gl_FragColor = vec4(mix(col, bg, clamp(e * .95 + (1. - inside), 0., 1.)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

// mare = texture di mare.png (un canale, senza capovolgimento: la riga 0 è il nord del riquadro).
export function createTerrain(scene, board, grid, mare) {
  const { n, x, z, h, cls, cov, lake } = board;
  const S = board.s;
  const [xmin, xmax, zmin, zmax] = board.bounds;
  const cx = (xmin + xmax) / 2, cz = (zmin + zmax) / 2, hw = (xmax - xmin) / 2, hh = (zmax - zmin) / 2;

  // Verso i bordi del riquadro le tessere si abbassano e si scuriscono.
  const edge = new Float32Array(n), top = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    edge[i] = smooth(0.88, 1, Math.max(Math.abs(x[i] - cx) / hw, Math.abs(z[i] - cz) / hh));
    top[i] = (lake[i] ? LAKE_H : TILE_H[cls[i]]) * (1 - 0.6 * edge[i]);
  }

  // Fiumi: nastri azzurri appena sopra le tessere; si interrompono sui laghi e in mare.
  const riverHex = new Uint8Array(n);
  {
    const pos = [], idx = [], W = 0.34;
    for (const [, pts] of board.rivers) {
      let prev = -1;
      for (let p = 0; p < pts.length; p += 2) {
        const px = pts[p], pz = pts[p + 1], i = grid.hexAt(px, pz);
        if (i < 0 || lake[i]) { prev = -1; continue; }
        riverHex[i] = 1;
        const a = Math.max(p - 2, 0), b = Math.min(p + 2, pts.length - 2);
        let dx = pts[b] - pts[a], dz = pts[b + 1] - pts[a + 1];
        const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
        const y = top[i] + 0.07, v = pos.length / 3;
        pos.push(px - dz * W, y, pz + dx * W, px + dz * W, y, pz - dx * W);
        if (prev >= 0) idx.push(prev, prev + 1, v, prev + 1, v + 1, v);
        prev = v;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
      color: "#4fa6cf", roughness: 0.25, side: THREE.DoubleSide, emissive: "#1c5f86", emissiveIntensity: 0.35,
    }));
    m.receiveShadow = true;
    scene.add(m);
  }

  // Tessere: prismi esagonali con la punta a nord e a sud, fianchi più scuri del piano.
  // Il colore è quello del terreno, poi l'eventuale tinta politica (paint), poi la variazione
  // della tessera e la sfumatura verso il buio ai bordi del riquadro.
  const ground = (i, out) => {
    if (lake[i]) return out.copy(LAKE);
    const v = cov[i];
    if (v === 1) out.copy(CROPS[Math.floor(hash(i + 3) * 3)]);
    else if (v === 0) out.copy(GRASS[cls[i] ? 1 : 0]);
    else out.copy(COVER[v]);
    if (cls[i] === 2) out.lerp(ROCK, 0.45);
    return out.lerp(SNOW, smooth(SNOW_FROM_M, SNOW_FULL_M, h[i]));
  };
  const finish = (i, out) => out.multiplyScalar(0.94 + 0.12 * hash(i)).lerp(BG, 0.92 * edge[i]);
  const color = (i, out) => finish(i, ground(i, out));
  const hexGeo = shaded(new THREE.CylinderGeometry(S * 0.975, S * 0.975, 1, 6, 1).translate(0, 0.5, 0), y => (y > 0.5 ? 1 : 0.5));
  const tiles = new THREE.InstancedMesh(hexGeo, material({ vertexColors: true }), n);
  tiles.castShadow = tiles.receiveShadow = true;
  tiles.frustumCulled = false;
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    tiles.setMatrixAt(i, m4.makeScale(1, top[i], 1).setPosition(x[i], 0, z[i]));
    tiles.setColorAt(i, color(i, col));
  }
  scene.add(tiles);

  // Elementi del terreno, generati tessera per tessera con un caso ripetibile.
  const mounds = [], peaks = [], broad = [], pines = [], fields = [];
  const moundY = r => 0.62 * Math.max(0, 1 - (r / 2.1) ** 2);
  for (let i = 0; i < n; i++) {
    if (lake[i] || edge[i] > 0.85) continue;
    const px = x[i], pz = z[i], y = top[i], c = cls[i], v = cov[i], riv = riverHex[i];
    if (c === 1 && !riv) {
      mounds.push({ i, mound: true, x: px + (hash(i) - 0.5) * 0.8, y, z: pz + (hash(i + 9) - 0.5) * 0.8, sx: 2.1, sy: 0.62,
        c: color(i, new THREE.Color()).multiplyScalar(1.05) });
    }
    if (c === 2) {
      const tall = 1.7 + Math.min(4.2, h[i] / 1000 * 1.25), forest = v === 2 || v === 3;
      const pc = (h[i] > SNOWY_PEAK_M ? PEAK.snow : forest ? PEAK.forest : PEAK.bare).clone().multiplyScalar(0.9 + hash(i + 77) * 0.18);
      peaks.push({ i, x: px + hash(i) - 0.5, y, z: pz + hash(i + 5) - 0.5, sx: 2 + hash(i + 2) * 0.5, sy: tall, r: hash(i + 1) * 6, c: pc });
      const a = hash(i + 7) * 6.28;
      peaks.push({ i, x: px + Math.cos(a) * 1.5, y, z: pz + Math.sin(a) * 1.5, sx: 1.2, sy: tall * 0.55, r: hash(i + 4) * 6, c: pc });
    }
    const trees = (v === 2 || v === 3) ? (c === 2 || riv ? 3 : 6) : v === 4 ? 2 : 0;
    for (let k = 0; k < trees; k++) {
      const a = hash(i * 7 + k) * 6.283;
      const r = (c === 2 ? 1.5 : 0.25) + Math.sqrt(hash(i * 13 + k + 1)) * (c === 2 ? 0.8 : 2);
      const s = 0.8 + hash(i * 3 + k) * 0.55, conifer = v === 3 || (v === 4 && h[i] > CONIFER_FROM_M);
      const onMound = c === 1 && !riv;
      (conifer ? pines : broad).push({
        i, onMound, x: px + Math.cos(a) * r, y: y + (onMound ? moundY(r) : 0), z: pz + Math.sin(a) * r,
        sx: s, sy: s * (0.9 + hash(k + i) * 0.3), r: a,
        c: (conifer ? NEEDLE : LEAF).clone().multiplyScalar(0.85 + hash(i + k * 31) * 0.3),
      });
    }
    if (v === 1 && c === 0 && !riv) {
      const rot = hash(i + 21) * 3.14;
      for (let f = 0; f < 3; f++) {
        const a = rot + f * 2.094;
        fields.push({ i, x: px + Math.cos(a) * 1.25, y: y + 0.03, z: pz + Math.sin(a) * 1.25,
          sx: 1.5 + hash(i + f) * 0.5, sy: 1, sz: 0.9 + hash(i * 5 + f) * 0.5, r: rot + (f % 2) * 1.57,
          c: FIELD[Math.floor(hash(i * 11 + f) * 4)] });
      }
    }
  }

  // Ogni insieme mette in testa un elemento su tre, sparso su tutta la plancia: al livello 0
  // si disegnano solo quelli.
  const props = [];
  const dummy = new THREE.Object3D();
  // Matrice dell'elemento it nel suo InstancedMesh: alla sua quota y, oppure nulla se è tolto (off).
  function place(it) {
    if (it.off) it.mesh.setMatrixAt(it.slot, ZERO);
    else {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.r || 0, 0);
      dummy.scale.set(it.sx, it.sy, it.sz ?? it.sx);
      dummy.updateMatrix();
      it.mesh.setMatrixAt(it.slot, dummy.matrix);
    }
  }
  function instanced(geo, mat, items, castShadow = true) {
    const ordered = [...items.filter((_, k) => k % 3 === 0), ...items.filter((_, k) => k % 3 !== 0)];
    const m = new THREE.InstancedMesh(geo, mat, ordered.length);
    ordered.forEach((it, k) => {
      it.y0 = it.y;
      it.off = false;
      it.mesh = m;
      it.slot = k;
      place(it);
      m.setColorAt(k, it.c);
    });
    m.castShadow = castShadow;
    m.receiveShadow = true;
    m.frustumCulled = false;
    m.userData.all = ordered.length;
    m.userData.third = Math.ceil(ordered.length / 3);
    scene.add(m);
    props.push(m);
    return { mesh: m, ordered };
  }
  const moundSet = instanced(new THREE.SphereGeometry(1, 9, 3, 0, Math.PI * 2, 0, Math.PI / 2), material(), mounds);
  instanced(shaded(new THREE.ConeGeometry(1, 1, 6, 2).translate(0, 0.5, 0), y => (y > 0.9 ? 1 : y > 0.4 ? 0.72 : 0.58)),
    material({ vertexColors: true }), peaks);
  instanced(new THREE.IcosahedronGeometry(0.52, 0).translate(0, 0.45, 0), material(), broad);
  instanced(new THREE.ConeGeometry(0.42, 1.35, 6).translate(0, 0.68, 0), material(), pines);
  instanced(new THREE.BoxGeometry(1, 0.06, 1), material(), fields, false);

  const seaMat = seaMaterial(mare, board.bounds, board.d);
  const span = Math.max(xmax - xmin, zmax - zmin);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(8 * span, 8 * span).rotateX(-Math.PI / 2), seaMat);
  sea.position.set(cx, SEA_Y, cz);
  scene.add(sea);

  // Livello di resa: al livello 0 un elemento su tre.
  function setDetail(level) {
    for (const m of props) m.count = level === 0 ? m.userData.third : m.userData.all;
  }

  // Tinta politica. tint(i, c) mette in c il colore da mescolare al terreno e restituisce il peso
  // (0 = nessuna tinta); glow(i), se c'è, dà lo schiarimento del lampeggio tra 0 e 1. I laghi restano
  // acqua. Ridipinge le tessere di list (tutte se null) e le alture che ci stanno sopra.
  const moundOf = new Int32Array(n).fill(-1);
  moundSet.ordered.forEach((it, k) => { moundOf[it.i] = k; });
  const tc = new THREE.Color();
  function paint(tint, glow = null, list = null) {
    const each = i => {
      ground(i, col);
      if (!lake[i]) {
        const w = tint(i, tc);
        if (w > 0) col.lerp(tc, w);
        const s = glow ? glow(i) : 0;
        if (s > 0) { col.r += 0.45 * s; col.g += 0.38 * s; col.b += 0.22 * s; }
      }
      finish(i, col);
      tiles.setColorAt(i, col);
      if (moundOf[i] >= 0) moundSet.mesh.setColorAt(moundOf[i], col.multiplyScalar(1.05));
    };
    if (list) for (const i of list) each(i);
    else for (let i = 0; i < n; i++) each(i);
    tiles.instanceColor.needsUpdate = true;
    if (moundSet.mesh.instanceColor) moundSet.mesh.instanceColor.needsUpdate = true;
  }

  const counts = () => ({ tiles: tiles.count, props: props.reduce((a, m) => a + m.count, 0) });

  // Elementi del terreno di ogni tessera, con la loro impronta (raggio r, in km) e la quota della loro superficie
  // alla distanza d < r dal loro centro se la loro base è alla quota y, con la forma dei loro modelli a tutto dettaglio.
  const near = Array.from({ length: n }, () => []);
  const shapes = [
    [mounds, it => it.sx, (it, d, r, y) => y + it.sy * Math.sqrt(1 - (d / it.sx) ** 2)],
    [peaks, it => it.sx, (it, d, r, y) => y + it.sy * (1 - d / it.sx)],
    [broad, it => 0.52 * it.sx, (it, d, r, y) => y + 0.45 * it.sy + Math.sqrt(r * r - d * d)],
    [pines, it => 0.42 * it.sx, (it, d, r, y) => y + it.sy * (0.005 + 1.35 * (1 - d / r))],
    [fields, it => Math.hypot(it.sx, it.sz) / 2, (it, d, r, y) => y + 0.03],
  ];
  for (const [items, reach, height] of shapes) for (const it of items) near[it.i].push({ it, r: reach(it), height });
  const inside = (e, c) => Math.hypot(e.it.x - c.x, e.it.z - c.z) < e.r + c.r;

  // Quota della superficie nel punto (x, z), in km: il piano della tessera (0 in mare) o l'elemento del terreno più
  // alto che ci sta sopra (alture, vette, alberi), fra quelli accesi della tessera del punto e delle sei vicine. Serve
  // a vedere che cosa il rilievo copre. clearing = {i, x, z, r}: la tessera i come se il cerchio di centro (x, z) e
  // raggio r fosse sgombro (vedi setCleared): gli elementi che lo toccano non contano e, se fra loro c'è l'altura, gli
  // alberi della tessera stanno sul piano.
  function relief(px, pz, clearing = null) {
    const i = grid.hexAt(px, pz);
    if (i < 0) return 0;
    let y = top[i];
    for (const j of [i, ...grid.neighbors(i)]) {
      if (j < 0) continue;
      const sim = j === clearing?.i, flat = sim && near[j].some(e => e.it.mound && inside(e, clearing));
      for (const e of near[j]) {
        const it = e.it, d = Math.hypot(px - it.x, pz - it.z);
        if (d >= e.r || it.off || (sim && inside(e, clearing))) continue;
        y = Math.max(y, e.height(it, d, e.r, flat && it.onMound ? top[j] : it.y));
      }
    }
    return y;
  }

  // Posti delle meraviglie. reserve(i, x, z, r): gli elementi della tessera i che toccano il cerchio di centro (x, z) e
  // raggio r (l'impronta di un modello) lasciano il posto alla meraviglia quando la tessera è sgombra.
  // setCleared(i, on): sgombra la tessera i (on) o la rimette com'era; se fra gli elementi tolti c'è l'altura, gli
  // alberi rimasti scendono sul piano della tessera e tornano sull'altura quando la tessera torna com'era.
  const sites = new Map();   // tessera -> {held: elementi da togliere, flat: c'è l'altura fra loro, on: sgombra}
  function reserve(i, x, z, r) {
    const c = { x, z, r };
    if (!sites.has(i)) sites.set(i, { held: new Set(), flat: false, on: false });
    const site = sites.get(i);
    for (const e of near[i]) {
      if (!inside(e, c)) continue;
      site.held.add(e.it);
      if (e.it.mound) site.flat = true;
    }
  }
  function setCleared(i, on) {
    const site = sites.get(i);
    if (!site || site.on === on) return;
    site.on = on;
    for (const { it } of near[i]) {
      if (site.held.has(it)) it.off = on;
      else if (site.flat && it.onMound) it.y = on ? top[i] : it.y0;
      else continue;
      place(it);
      it.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  // Tessere riservate a una meraviglia: [{i, on, held}], held = elementi che toglie quando è sgombra.
  const siteList = () => [...sites].map(([i, s]) => ({ i, on: s.on, held: s.held.size }));
  // Elementi accesi che stanno sopra il piano della loro tessera (oltre lo spessore dei campi) dove l'altura è spenta:
  // [{i, y, top}]. Vuoto se ogni albero di un'altura tolta è sceso sul piano.
  function floating() {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (near[i].some(e => e.it.mound && !e.it.off)) continue;
      for (const { it } of near[i]) {
        if (!it.off && !it.mound && it.y > top[i] + 0.03 + 1e-9) out.push({ i, y: it.y, top: top[i] });
      }
    }
    return out;
  }

  // Altezza del piano della tessera i; quanto la tessera sfuma nel buio del bordo (0 dentro, 1 al bordo).
  const topOf = i => top[i];
  const fade = i => edge[i];

  // Movimento del mare, in secondi dall'avvio.
  function update(seconds) {
    seaMat.uniforms.time.value = seconds;
  }

  return { tiles, setDetail, counts, top: topOf, fade, update, paint, relief, reserve, setCleared, sites: siteList,
    floating };
}
