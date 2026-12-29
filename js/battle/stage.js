// La regia di una battaglia animata: porta la camera sul campo, fa scorrere i dieci secondi, li ferma sull'esito, li fa
// rivedere e riporta la vista di prima della prima scena.
//
// view = la scena della pagina (scene.js). world = ciò che la regia chiede alla pagina:
//   scene            oggetto di three a cui aggiungere le figure
//   sites, field, ground   worldOf(…), il campo del terreno, le uniformi del terreno
//   colors(b)        tinte dei due schieramenti
//   level()          "alto" | "basso"
//   free()           riquadro della finestra che i comandi lasciano libero: {left, right, top, bottom} in pixel
//   sight(p | null)  del terreno si disegna solo ciò che sta attorno a p = {x, z}, o tutto
//   clear(area, k)   case e opere in area = {x, z, r} (km) svaniscono: k da 0 a 1
//   still            niente movimento
//   paused()         la pagina è nascosta o il disegno interrotto
// onState(stato, battaglia) riceve ogni cambio di stato.
//
// Stati: chiusa → volo → scontro → ferma → ritorno → chiusa. Chi interrompe non salta passi: da ogni stato si torna.
import * as THREE from "three";
import { shared } from "./crowd.js";
import { createFraming } from "./framing.js";
import { END, compose } from "./script.js";
import { createShow } from "./show.js";
import { JOIN, SCALE, siteOf } from "./site.js";
import { clamp, lerp, smooth } from "./util.js";

const FLY = 2.6, AGAIN = 1;                                // s: il volo dalla plancia, e quello che rimette in posa per rivedere
const OPENING = 0.86;                                      // frazione del volo da cui lo scontro comincia
const STEP = 1 / 60, LONGEST = 0.05;                       // s: passo della recita, e il più lungo per fotogramma: un telefono lento rallenta, non salta
const APPEAR = 0.62;                                       // s in cui il campo e le figure compaiono o svaniscono
const CLOSE = [38, 260], SHOWN = [120, 260];               // km: da vicino c'è il cielo; oltre, le figure non si vedono
const AWAY = 10;                                           // km dal centro della scena: oltre, chi trascina la visuale guarda altrove
const NEAREST = 3, CLEAR = 0.25;                           // km: limiti della camera durante la scena, alla scala piena
const STILL_AT = 5;                                        // s: l'istante che si vede con «riduci movimento»
const RAD = Math.PI / 180;

// Volta celeste: chiara con qualche nuvola da vicino, il colore di sfondo della plancia da lontano (near = 0)
function createSky(near, back) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.BackSide, depthTest: false, depthWrite: false,
    uniforms: { near, back },
    vertexShader: "out vec3 d; void main() { d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10., 1.); gl_Position = p.xyww; }",
    fragmentShader: /* glsl */`
      uniform float near; uniform vec3 back; in vec3 d; out vec4 color;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec3 v = normalize(d); float y = max(v.y, 0.);
        vec3 c = mix(vec3(.76, .82, .85), vec3(.33, .53, .74), pow(smoothstep(0., .75, y), .6));
        vec2 q = v.xz / (y + .16) * 1.5; float k = n(q) * .5 + n(q * 2.1 + 3.) * .3 + n(q * 4.7) * .2;
        c = mix(c, vec3(.97, .97, .95), smoothstep(.5, .78, k) * smoothstep(.02, .22, y) * .8);
        color = vec4(mix(back, c, near), 1.);
      }` }));
  sky.frustumCulled = false;
  const before = new THREE.Group();                        // three ordina prima per gruppo: questo sta prima del terreno
  before.renderOrder = -2;
  before.visible = false;
  before.add(sky);
  return before;
}

// Un tratto di volo fra le viste a e b, a u da 0 a 1. Il centro si sposta di pari passo con l'avvicinarsi; fra due luoghi
// lontani, visti da vicino, si sale a guardarli tutti e due.
export function between(a, b, u) {
  const e = u * u * u * (u * (u * 6 - 15) + 10), way = Math.hypot(a.x - b.x, a.z - b.z), top = Math.max(a.dist, b.dist), arc = way > 2 * top;
  const turn = Math.atan2(Math.sin(b.az - a.az), Math.cos(b.az - a.az));
  let dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), e));
  if (arc) dist *= (way / top) ** (4 * e * (1 - e));
  const go = arc || Math.abs(a.dist - b.dist) < 1e-6 ? e : clamp((a.dist - dist) / (a.dist - b.dist));
  return { x: lerp(a.x, b.x, go), z: lerp(a.z, b.z, go), dist, az: a.az + turn * e, pol: lerp(a.pol, b.pol, e) };
}

export function createStage({ view, world, onState }) {
  const { field, ground } = world, holder = new THREE.Group();
  holder.visible = false;
  const night = ground.uBackground.value.clone(), day = new THREE.Color().setRGB(0.76, 0.82, 0.85, THREE.LinearSRGBColorSpace);
  const near = { value: 0 }, sky = createSky(near, ground.uBackground);
  world.scene.add(holder, sky);

  let state = "chiusa";
  let cur = null;                                          // in scena: {b, script, site, show, framing}
  let next = null;                                         // pronta, entra a metà del volo
  let home = null;                                         // la vista a cui tornare
  let from = null, fly = 1, long = FLY;                    // volo in corso: da dove, a che punto (0–1), quanto dura
  let clock = 0, presence = 0, free = false;
  let around = null;                                       // il luogo attorno a cui si disegna il terreno; null = tutta la plancia
  let frame = null;                                        // riquadro libero, che insegue quello dei comandi senza scatti

  function enter(value) {
    if (state === value) return;
    state = value;
    onState(state, (next ?? cur)?.b ?? null);
  }

  // Il terreno lontano si toglie solo quando la foschia lo chiude del tutto e si guarda la scena
  function sight() {
    const { x, z } = view.view(), site = ground.uMist.value === 1 && Math.hypot(x - cur.site.center[0], z - cur.site.center[1]) < AWAY ? cur.site : null;
    if (site === around) return;
    around = site;
    world.sight(site && { x: site.center[0], z: site.center[1] });
  }

  function prepare(b) {
    const site = siteOf(b, world.sites), level = world.level(), script = compose(b, site, { level }), show = createShow(script, site, { colors: world.colors(b), ground, level });
    return { b, script, site, show, framing: createFraming(show, site, script) };
  }
  // Il campo libero attorno al centro della scena: a terra quello del terreno rifatto, in mare quello delle navi
  const area = ({ site, script }) => ({ x: site.center[0], z: site.center[1], r: (script.kind === "naval" ? site.radius : JOIN) * site.scale });
  function unmount() {
    if (!cur) return;
    world.clear(area(cur), 0);
    field.clear();
    holder.clear();
    cur.show.dispose();
    cur = null;
    presence = 0;
  }
  function mount(one) {
    unmount();
    cur = one;
    const { site, script, show } = cur;
    holder.position.set(site.center[0], 0, site.center[1]);
    holder.scale.setScalar(site.scale);
    holder.add(...show.meshes);
    if (script.kind !== "naval" || site.pools.length) field.lay(site, script.units);
    show.reset();
    clock = 0;
    paint();
  }
  function paint() {
    cur.show.draw();
    shared.uTime.value = cur.show.now();
  }

  function look(dt) {
    const to = world.free(), k = frame ? 1 - Math.exp(-6 * dt) : 1;
    frame = Object.fromEntries(["left", "right", "top", "bottom"].map(side => [side, lerp(frame?.[side] ?? to[side], to[side], k)]));
  }
  // La ripresa all'istante t, come vista della plancia
  function shot({ framing, site }, t) {
    const v = framing(t, Math.max(1, frame.right - frame.left) / innerHeight, Math.max(1, frame.bottom - frame.top) / innerHeight, innerWidth / innerHeight);
    return { x: site.center[0] + v.x * site.scale, z: site.center[1] + v.z * site.scale, dist: v.dist * site.scale, az: v.azimuth * RAD, pol: v.polar * RAD };
  }
  // Limiti in proporzione alla scala della scena; la ripresa più vicina ci sta sempre.
  function limit(one) {
    const k = one.site.scale / SCALE;
    look(0);
    view.limits({ min: Math.min(NEAREST * k, ...Array.from({ length: END * 2 + 1 }, (_, k) => shot(one, k / 2).dist)), clear: CLEAR * k });
  }
  // Cielo, foschia, obiettivo e quanto la scena si vede, dalla distanza della camera
  function air() {
    const { dist } = view.view(), close = 1 - smooth(Math.log(CLOSE[0]), Math.log(CLOSE[1]), Math.log(dist)), k = close * presence;
    near.value = ground.uMist.value = k;
    sight();
    sky.visible = k > 0.01;
    ground.uBackground.value.lerpColors(night, day, k);
    shared.uFade.value = presence * (1 - smooth(...SHOWN, dist));
    holder.visible = shared.uFade.value > 0.02;
    field.lift(presence);
    view.lens(k, frame ? { x: (frame.left + frame.right) / 2 / innerWidth, y: (frame.top + frame.bottom) / 2 / innerHeight } : undefined);
    if (cur) world.clear(area(cur), presence);
  }

  // Fine del ritorno: la plancia com'era
  function close(to) {
    next?.show.dispose();
    next = null;
    unmount();
    free = false;
    frame = null;
    fly = 1;
    home = null;
    air();
    view.lens();
    view.limits();
    view.controls.enabled = true;
    view.setView(to);
    enter("chiusa");
  }
  function take(seconds) {
    from = view.view();
    fly = 0;
    long = seconds;
    free = false;
    view.controls.enabled = false;
  }
  function advance(seconds) {
    clock += seconds;
    while (clock >= STEP - 1e-9 && cur.show.now() < END) { cur.show.step(STEP); clock -= STEP; }
  }
  function halt() {
    clock = 0;
    view.controls.enabled = true;
    enter("ferma");
  }
  // La scena all'istante t, senza volo
  function pose(one, t, over = {}) {
    if (cur !== one) mount(one);
    if (cur.show.now() > t) cur.show.reset();
    while (cur.show.now() < t - 1e-6) cur.show.step(STEP);
    fly = 1;
    presence = 1;
    free = false;
    frame = null;
    limit(cur);
    paint();
    air();
    view.setView({ ...shot(cur, t), ...over });
    air();
  }

  // Fa partire la battaglia b. Se il suo luogo non si può preparare l'errore esce da qui, e niente è cambiato.
  function play(b) {
    const one = prepare(b);
    home ??= view.view();
    next?.show.dispose();
    next = null;
    if (world.still) {
      pose(one, STILL_AT);
      halt();
      return;
    }
    if (cur) next = one;
    else mount(one);
    take(FLY);
    limit(one);
    state = "chiusa";                                      // anche da volo a volo la pagina sa che la battaglia è un'altra
    enter("volo");
  }
  function replay() {
    if (!cur || state === "ritorno" || world.still) return;
    cur.show.reset();
    clock = 0;
    paint();
    take(AGAIN);
    enter("volo");
  }
  // Torna alla vista di prima, o a to; now = senza volo.
  function leave(to = null, now = false) {
    if (state === "chiusa") return;
    if (now || world.still) { close(to ?? home); return; }
    if (state === "ritorno" && !to) return;
    if (to) home = to;
    next?.show.dispose();
    next = null;
    take(FLY);
    enter("ritorno");
  }
  // Salta all'esito.
  function skip() {
    if (state !== "volo" && state !== "scontro") return;
    const one = next ?? cur;
    next = null;
    pose(one, END);
    halt();
  }
  // Il visitatore prende in mano la visuale: la recita va avanti, la camera resta sua.
  function touch() {
    if (state === "scontro" || state === "ferma") free = true;
  }

  function update(seconds) {
    if (state === "chiusa" || world.paused()) return;
    const dt = Math.min(seconds, LONGEST), before = cur;
    look(dt);
    if (fly < 1) fly = Math.min(1, fly + dt / long);
    if (next && (presence <= 0 || fly >= 0.5)) { const one = next; next = null; mount(one); }
    const wanted = next || (state === "ritorno" && fly > 0.3) ? 0 : 1;
    presence = cur !== before ? 0 : clamp(presence + Math.sign(wanted - presence) * Math.min(dt / APPEAR, Math.abs(wanted - presence)));
    if (state === "ritorno") {
      if (fly >= 1) { close(home); return; }
      view.setView(between(from, home, fly));
    } else {
      if (state === "volo" && fly >= OPENING) { view.controls.enabled = true; enter("scontro"); }
      if (state === "scontro") {
        advance(dt);
        paint();
      }
      const one = next ?? cur, to = shot(one, one.show.now());
      if (!free) view.setView(fly < 1 ? between(from, to, fly) : to);
      if (state === "scontro" && cur.show.now() >= END - 1e-6 && fly >= 1) halt();
    }
    air();
  }

  return {
    play, replay, leave, skip, touch, update,
    // Per le fotografie e le prove: la battaglia b all'istante t, senza volo; over = parti della vista da cambiare, e allora la visuale resta quella
    still(b, t, over) {
      home ??= view.view();
      const one = !next && cur?.b === b ? cur : prepare(b);
      next?.show.dispose();
      next = null;
      pose(one, t, over);
      free = Boolean(over);
      view.controls.enabled = true;
      enter(t >= END ? "ferma" : "scontro");
    },
    get state() { return state; },
    get home() { return home; },
    get presence() { return presence; },
    // Alla fine si torna alla vista v.
    goHome(v) {
      if (state === "chiusa") return;
      home = v;
      if (state === "ritorno") take(FLY);
    },
    // La scena com'è adesso: battaglia, istante, vista di ritorno, chi ha la camera, riquadro in cui sta la ripresa, luogo
    stats: () => ({ state, q: (next ?? cur)?.b.q ?? null, now: next ? 0 : cur?.show.now() ?? 0, home, free, frame, presence, site: (next ?? cur)?.site ?? null }),
  };
}
