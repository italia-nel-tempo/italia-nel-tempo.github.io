// Logica pura delle meraviglie, senza three.js: i periodi in cui un'opera non c'era, il posto dei modelli
// nella loro tessera (un'opera sola o più opere insieme), i tipi con le loro etichette, e il pannello «Meraviglie»
// (elenco per era, filtro per nome, tipi come interruttori).
import { normalize } from "./search.js";
import { eraAt, yearLabel } from "./time.js";

// I quindici tipi di pipeline/wonders.py, nello stesso ordine, e la loro etichetta plurale.
export const KINDS = ["tempio", "anfiteatro", "acquedotto", "basilica", "torre", "castello", "palazzo", "cupola",
  "ponte", "strada", "diga", "ferrovia", "porto", "galleria", "canale"];
export const KIND_LABELS = ["Templi", "Anfiteatri", "Acquedotti", "Basiliche", "Torri", "Castelli", "Palazzi", "Cupole",
  "Ponti", "Strade", "Dighe", "Ferrovie", "Porti", "Gallerie", "Canali"];

// Posti possibili, in km dal centro della tessera, in ordine di preferenza: nord-est, est, nord-ovest,
// ovest, nord. Mai davanti al centro (verso la camera), dove coprirebbe il segnalino delle battaglie.
export const SPOTS = [[0.9, -1.35], [1.6, -0.3], [-0.9, -1.35], [-1.6, -0.3], [0, -1.6]];
export const MIN_SHARED_SCALE = 0.6;   // più opere nella tessera: mai sotto il 60% della grandezza
export const CENTER_CLEAR = 0.2;       // km: l'impronta di un modello resta così lontana dal centro della tessera
const CLEAR = 2.5;                     // km: oltre questa distanza un ingombro non conta più
const HIDDEN_STEP = 0.05;              // quote di modello nascosto più vicine di così valgono uguali
const HIDDEN_OK = 0.25;                // più opere: quota nascosta dal rilievo che un'opera può avere senza cedere grandezza
const SCALE_STEP = 0.1;                // più opere: grandezze più vicine di così valgono uguali

// Vero se all'anno t l'opera w non c'era: from ≤ t < to per un periodo di w.lost (to null = per sempre).
export function lostAt(w, t) {
  return w.lost.some(p => p.from <= t && (p.to === null || t < p.to));
}

// Vero se l'opera oggi non esiste: l'ultimo periodo di perdita non ha fine.
export function lostToday(w) {
  return w.lost.length > 0 && w.lost[w.lost.length - 1].to === null;
}

// Distanza dagli ingombri del punto (x, z), con la distanza in z contata metà, perché vista da sud una cosa
// dietro l'altra si copre; al massimo CLEAR.
function clearance(x, z, obstacles) {
  let d = CLEAR;
  for (const o of obstacles) d = Math.min(d, Math.hypot(x - o.x, (z - o.z) / 2));
  return d;
}

// Quanto il rilievo e gli abitati coprono un modello: hidden(...) = {relief, towns}, quote del modello nascoste alla
// vista predefinita dal terreno e dalle case delle città (towns 0 se manca); senza hidden, niente.
const NONE = { relief: 0, towns: 0 };
const cover = h => ({ relief: h.relief, towns: h.towns ?? 0 });

// Il posto di un'opera sola nella tessera di centro (cx, cz): fra gli SPOTS, quello in cui il rilievo la copre
// meno (hidden(x, z) = {relief, towns}), poi quello in cui la coprono meno le case, poi quello più lontano dagli
// ingombri (abitati delle città e meraviglie già messe); a pari merito vince il primo di SPOTS.
export function spotOf(cx, cz, obstacles, hidden = null) {
  let best = null, bestKey = null;
  for (const [ox, oz] of SPOTS) {
    const x = cx + ox, z = cz + oz, h = hidden ? cover(hidden(x, z)) : NONE;
    const key = [-step(h.relief), -step(h.towns), clearance(x, z, obstacles)];
    if (!bestKey || better(key, bestKey)) { best = [x, z]; bestKey = key; }
  }
  return best;
}

const step = h => Math.round(h / HIDDEN_STEP);
// Chiavi confrontate in ordine: la prima che differisce (oltre un miliardesimo) decide.
function better(a, b) {
  for (let k = 0; k < a.length; k++) {
    if (a[k] > b[k] + 1e-9) return true;
    if (a[k] < b[k] - 1e-9) return false;
  }
  return false;
}

// Grandezza comune più alta (al massimo 1) a cui le opere di raggio radii, messe negli SPOTS di indice
// spots, non si toccano fra loro e restano ad almeno CENTER_CLEAR dal centro della tessera.
function fitScale(radii, spots) {
  let s = 1;
  for (let i = 0; i < spots.length; i++) {
    const [xi, zi] = SPOTS[spots[i]];
    s = Math.min(s, (Math.hypot(xi, zi) - CENTER_CLEAR) / radii[i]);
    for (let j = i + 1; j < spots.length; j++) {
      const [xj, zj] = SPOTS[spots[j]];
      s = Math.min(s, Math.hypot(xi - xj, zi - zj) / (radii[i] + radii[j]));
    }
  }
  return s;
}

// Tutte le scelte ordinate di n indici diversi fra 0 e m − 1, nell'ordine delle preferenze.
function* arrangements(n, m, head = []) {
  if (head.length === n) { yield head; return; }
  for (let k = 0; k < m; k++) if (!head.includes(k)) yield* arrangements(n, m, [...head, k]);
}

// Posti nella tessera di centro (cx, cz) per le opere di raggio radii (in ordine di anno): [{x, z, scale}].
// Un'opera sola va dove la mette spotOf. Più opere hanno una grandezza comune fra MIN_SHARED_SCALE e 1, con le
// impronte radius · scale che non si toccano e restano ad almeno CENTER_CLEAR dal centro; fra le combinazioni di
// SPOTS vince, in quest'ordine (hidden(k, x, z, scale) = {relief, towns} dell'opera k): quella in cui il rilievo
// copre meno le opere oltre HIDDEN_OK; quella che le lascia più grandi (a passi di SCALE_STEP); quella in cui il
// rilievo le copre meno; quella in cui le coprono meno le case; quella più lontana dagli ingombri; quella con la
// grandezza più alta; la prima nell'ordine di SPOTS. Se le opere non ci stanno nemmeno a MIN_SHARED_SCALE, lancia
// un errore.
export function layoutTile(cx, cz, radii, obstacles, hidden = null) {
  if (radii.length === 1) {
    const [x, z] = spotOf(cx, cz, obstacles, hidden && ((x, z) => hidden(0, x, z, 1)));
    return [{ x, z, scale: 1 }];
  }
  const sum = list => list.reduce((a, b) => a + b, 0);
  let best = null, bestKey = null;
  for (const spots of arrangements(radii.length, SPOTS.length)) {
    const scale = fitScale(radii, spots);
    if (scale < MIN_SHARED_SCALE - 1e-9) continue;
    const at = spots.map(k => [cx + SPOTS[k][0], cz + SPOTS[k][1]]);
    const hs = at.map(([x, z], k) => (hidden ? cover(hidden(k, x, z, scale)) : NONE));
    const key = [-step(sum(hs.map(h => Math.max(0, h.relief - HIDDEN_OK)))), Math.round(scale / SCALE_STEP),
      -step(sum(hs.map(h => h.relief))), -step(sum(hs.map(h => h.towns))),
      Math.min(...at.map(([x, z]) => clearance(x, z, obstacles))), scale];
    if (!bestKey || better(key, bestKey)) { best = at.map(([x, z]) => ({ x, z, scale })); bestKey = key; }
  }
  if (!best) {
    throw new Error(`le ${radii.length} opere non stanno nella tessera di centro (${cx.toFixed(2)}, ${cz.toFixed(2)}) ` +
      `nemmeno al ${Math.round(MIN_SHARED_SCALE * 100)}% della grandezza`);
  }
  return best;
}

// Voci raggruppate per era: [{era, from, to, items}] solo per le ere con voci, nell'ordine delle ere; una voce sta
// nell'era con from ≤ t < to (l'ultima comprende il suo to), t = timeOf(voce); dentro l'era in ordine di tempo.
export function eraGroups(items, eras, timeOf) {
  const by = new Map();
  for (const it of items) {
    const e = eraAt(eras, timeOf(it));
    if (e) by.set(e, [...(by.get(e) ?? []), it]);
  }
  return eras.filter(e => by.has(e)).map(e => ({ era: e.name, from: e.from, to: e.to,
    items: by.get(e).sort((a, b) => timeOf(a) - timeOf(b)) }));
}

// Opere il cui nome contiene il testo (senza badare a maiuscole, accenti, apostrofi e spazi in più, come la
// ricerca) e il cui tipo è fra quelli accesi (kinds: Set).
export function filterWonders(list, text, kinds) {
  const key = normalize(text);
  return list.filter(w => kinds.has(w.kind) && (!key || normalize(w.name).includes(key)));
}

// Nome accessibile della voce dell'opera w col suo comune di oggi (place, vuoto se manca): «1534, Palazzo Te,
// Mantova (MN), palazzo», con «oggi non esiste più» dopo il nome per le opere scomparse.
export function entryLabel(w, place) {
  return [yearLabel(w.t), w.name, lostToday(w) ? "oggi non esiste più" : "", place, w.kind].filter(Boolean).join(", ");
}

// Pannello «Meraviglie» dentro root: casella #marvel-filter, interruttori dei tipi #marvel-kinds (una casella per
// tipo, tutte accese), elenco #marvel-list con un <details data-era> per era con opere. Ogni voce è un tasto
// button[data-w] con anno, nome, comune di oggi e tipo; le opere che oggi non esistono (lostToday) hanno un segno
// grigio. show(era) all'apertura: l'era della plancia evidenziata (classe current), aperta e in cima all'elenco
// scorrevole, le altre chiuse; con del testo nel filtro sono aperte tutte le ere con voci che corrispondono, e a
// filtro vuoto tornano quelle aperte dal visitatore; il testo del filtro che cambia riporta l'elenco in cima. setEra(era) sposta solo l'evidenza quando l'era della plancia
// cambia, senza aprire, chiudere o scorrere. I tipi spenti tolgono le loro opere dall'elenco, non dalla plancia.
// handlers.choose(id) per la voce scelta. Nomi e comuni entrano solo come testo.
export function createMarvelPanel(root, wonders, eras, places, handlers) {
  const filter = root.querySelector("#marvel-filter");
  const kindsEl = root.querySelector("#marvel-kinds");
  const list = root.querySelector("#marvel-list");
  const el = (tag, className, text) => {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const on = new Set(KINDS);
  let current = null, opened = new Set();

  KINDS.forEach((k, i) => {
    const box = el("input");
    box.type = "checkbox";
    box.value = k;
    box.checked = true;
    const label = el("label");
    label.append(box, el("span", null, KIND_LABELS[i]));
    kindsEl.append(label);
  });

  // Comune di oggi dell'opera: «Nome (SIGLA)», vuoto se manca.
  function where(w) {
    const c = places.comuni[w.comune];
    const p = c && places.province[c[2]];
    return c ? `${c[0]}${p ? ` (${p[0]})` : ""}` : "";
  }

  function entry(w) {
    const b = el("button");
    b.type = "button";
    b.dataset.w = w.id;
    b.setAttribute("aria-label", entryLabel(w, where(w)));
    const title = el("span", "title", w.name);
    if (lostToday(w)) {
      const mark = el("span", "lost");
      mark.title = "Oggi non esiste più";
      title.append(mark);
    }
    b.append(el("span", "years", yearLabel(w.t)), title, el("span", "where", where(w)), el("span", "kind", w.kind));
    const li = el("li");
    li.append(b);
    return li;
  }

  function render() {
    const searching = !!normalize(filter.value);
    const groups = eraGroups(filterWonders(wonders, filter.value, on), eras, w => w.t);
    if (!groups.length) return list.replaceChildren(el("p", "none", "Nessuna opera con questi criteri"));
    list.replaceChildren(...groups.map(g => {
      const d = el("details", g.era === current ? "current" : null);
      d.dataset.era = g.era;
      d.open = searching || opened.has(g.era);
      const head = el("summary");
      head.append(el("span", "era-name", g.era), el("span", "count", String(g.items.length)));
      const ol = el("ol", "list-entries");
      ol.append(...g.items.map(entry));
      d.append(head, ol);
      return d;
    }));
  }

  kindsEl.addEventListener("change", e => {
    const box = e.target;
    if (box.checked) on.add(box.value); else on.delete(box.value);
    render();
  });
  filter.addEventListener("input", () => {
    render();
    list.scrollTop = 0;
  });
  // Le ere aperte o chiuse dal visitatore valgono a filtro vuoto; toggle non sale, si ascolta in cattura.
  list.addEventListener("toggle", e => {
    const d = e.target;
    if (d.tagName !== "DETAILS" || normalize(filter.value)) return;
    if (d.open) opened.add(d.dataset.era); else opened.delete(d.dataset.era);
  }, true);
  list.addEventListener("click", e => {
    const b = e.target.closest("button[data-w]");
    if (b) handlers.choose(b.dataset.w);
  });

  function show(eraName) {
    current = eraName ?? null;
    opened = new Set(current ? [current] : []);
    render();
    const d = list.querySelector("details.current");
    list.scrollTop = d ? list.scrollTop + d.getBoundingClientRect().top - list.getBoundingClientRect().top : 0;
  }
  function setEra(eraName) {
    current = eraName ?? null;
    for (const d of list.querySelectorAll("details")) d.classList.toggle("current", d.dataset.era === current);
  }
  render();
  return { show, setEra };
}
