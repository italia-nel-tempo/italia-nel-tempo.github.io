// Personaggi (people.json): categorie, anni di vita, nome mostrato, filtro per nome e regola del clic (logica pura,
// senza DOM), e il pannello «Personaggi» (elenco per era, filtro per nome, categorie come interruttori).
import { normalize } from "./search.js";
import { yearLabel } from "./time.js";
import { eraGroups } from "./marvels.js";

// Le nove categorie della preparazione (pipeline/people.py), con le etichette e nello stesso ordine.
export const CATEGORIES = Object.freeze({
  condottieri: "Condottieri e militari",
  sovrani: "Sovrani, politici e magistrati",
  artisti: "Artisti e architetti",
  letterati: "Letterati e filosofi",
  scienziati: "Scienziati, ingegneri e inventori",
  musicisti: "Musicisti",
  spettacolo: "Cinema e spettacolo",
  sport: "Sport",
  papi: "Papi e santi",
});

const COARSE = new Set(["decade", "century"]);
const BC = " a.C.";

// Colori dei segni di nascita e di morte: sulla plancia (lifefx.js), sulla linea del tempo e nella scheda.
export const LIFE_COLORS = Object.freeze({ born: "#41d6a8", died: "#c58af5" });

// Anno di metà vita: media dei t di nascita e morte.
export const midLife = p => (p.born.t + p.died.t) / 2;

function roman(n) {
  const digits = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of digits) for (; n >= v; n -= v) out += s;
  return out;
}

// Etichetta di una data di nascita o di morte ({t, ymd?, prec?}) secondo la precisione. Giorno, mese, anno o
// precisione assente: l'anno («1265», «287 a.C.»). Decennio, ymd[0] = primo anno astronomico: «anni 1170»; prima di
// Cristo ymd[0] = −438 è 439–430 a.C., «anni 430 a.C.». Secolo, ymd[0] = primo anno: 1101 → «XII secolo»,
// −499 (500–401 a.C.) → «V secolo a.C.».
export function dateLabel(ev) {
  const y = ev.ymd ? ev.ymd[0] : Math.floor(ev.t);
  if (ev.prec === "decade") return y >= 0 ? `anni ${y}` : `anni ${1 - y - 9}${BC}`;
  if (ev.prec === "century") {
    return y >= 1 ? `${roman(Math.floor((y - 1) / 100) + 1)} secolo` : `${roman(Math.floor(-y / 100) + 1)} secolo${BC}`;
  }
  return yearLabel(y);
}

// Anni di vita: «1265–1321», «287–212 a.C.» (due anni a.C.: il suffisso una volta, alla fine), «70 a.C.–19»; con una
// data al decennio o al secolo ogni etichetta porta il suo suffisso («V secolo a.C.–260 a.C.»). Due etichette uguali
// (nato e morto nello stesso secolo, o nello stesso anno) si scrivono una volta sola.
export function lifeSpan(p) {
  const a = dateLabel(p.born);
  const b = dateLabel(p.died);
  if (a === b) return a;
  const plain = !COARSE.has(p.born.prec) && !COARSE.has(p.died.prec);
  if (plain && a.endsWith(BC) && b.endsWith(BC)) return `${a.slice(0, -BC.length)}–${b}`;
  return `${a}–${b}`;
}

const capital = s => s.charAt(0).toUpperCase() + s.slice(1);

// Conto dei nomi per elenco: nome mostrato → insieme delle q che lo portano. Si fa una volta per elenco e vale per
// tutte le voci di uno stesso giro sincrono (un pannello che scrive mille nomi lo conta una volta); al giro dopo si
// confronta l'elenco con la sua copia (stessi elementi, stesse q, stessi nomi) e, se è cambiato, si rifà.
const named = new WeakMap();   // elenco → {items, qs, names, byName, fresh}

function sameList(c, all) {
  if (c.items.length !== all.length) return false;
  for (let k = 0; k < all.length; k++) {
    const o = all[k];
    if (o !== c.items[k] || o.q !== c.qs[k] || o.name !== c.names[k]) return false;
  }
  return true;
}

function nameIndex(all) {
  let c = named.get(all);
  if (c?.fresh && c.items.length === all.length) return c.byName;
  if (!c || !sameList(c, all)) {
    const byName = new Map();
    for (const o of all) {
      const name = capital(o.name);
      if (!byName.has(name)) byName.set(name, new Set());
      byName.get(name).add(o.q);
    }
    c = { items: all.slice(), qs: all.map(o => o.q), names: all.map(o => o.name), byName, fresh: false };
    named.set(all, c);
  }
  if (!c.fresh) {
    c.fresh = true;
    queueMicrotask(() => { c.fresh = false; });
  }
  return c.byName;
}

// Nome mostrato della persona p: il nome con la prima lettera maiuscola («papa Lino» → «Papa Lino»); se altre persone
// di all (riconosciute dalla q) hanno lo stesso nome, gli anni di vita fra parentesi:
// «Publio Cornelio Scipione (235–183 a.C.)».
export function displayName(p, all = []) {
  const name = capital(p.name);
  const qs = nameIndex(all).get(name);
  const others = qs ? qs.size - (qs.has(p.q) ? 1 : 0) : 0;
  return others > 0 ? `${name} (${lifeSpan(p)})` : name;
}

// Persone il cui nome contiene il testo, senza badare a maiuscole, accenti, apostrofi e spazi in più, come la
// ricerca; nell'ordine dell'elenco. Testo vuoto: tutte.
export function filterPeople(list, text) {
  const key = normalize(text);
  return key ? list.filter(p => normalize(p.name).includes(key)) : list;
}

const onBoard = ev => ev.x != null && ev.z != null;

// Regola del clic: luogo di nascita all'anno di metà vita; se la nascita è fuori dalla plancia, luogo di morte allo
// stesso anno; se anche la morte è fuori, luogo e anno della battaglia comandata più nota (langs, a pari notorietà la
// prima per data; battlesByQ: Map q → battaglia di battles.json, le battaglie che non vi stanno non contano);
// altrimenti solo l'anno di metà vita.
export function target(p, battlesByQ) {
  const t = midLife(p);
  for (const ev of [p.born, p.died]) if (onBoard(ev)) return { t, x: ev.x, z: ev.z };
  let best = null;
  for (const q of p.battles ?? []) {
    const b = battlesByQ.get(q);
    if (b && (!best || b.langs > best.langs || (b.langs === best.langs && b.t < best.t))) best = b;
  }
  return best ? { t: best.t, x: best.x, z: best.z } : { t };
}

const SVG_NS = "http://www.w3.org/2000/svg";
const SPRITE_ID = "people-emblem-";   // id dei simboli degli emblemi delle categorie dentro il pannello

// Pannello «Personaggi» dentro root: casella #people-filter, interruttori delle categorie #people-categories (uno per
// categoria di CATEGORIES, tutti accesi; a schermo il solo emblema, l'etichetta nel title e nel nome della casella), elenco #people-list con un
// <details data-era> per era con persone, secondo l'anno di metà vita (eraGroups); dentro l'era in ordine di metà
// vita e poi come in people.json. Ogni voce è un tasto button[data-h] con gli anni di vita (lifeSpan), il nome con la
// prima lettera maiuscola (gli anni distinguono già gli omonimi: niente parentesi) e il piccolo emblema della
// categoria (role="img", aria-label = etichetta della categoria). show(era) all'apertura: l'era della plancia
// evidenziata (classe current), aperta e in cima all'elenco scorrevole, le altre chiuse; con del testo nel filtro
// sono aperte tutte le ere con voci che corrispondono, e a filtro vuoto tornano quelle aperte dal visitatore.
// Il testo del filtro che cambia riporta l'elenco in cima. setEra(era) sposta solo l'evidenza. Le categorie spente tolgono le loro persone dall'elenco. Le voci di un'era si
// costruiscono una volta sola, la prima volta che l'era si apre; il filtro e le categorie le tolgono e le rimettono
// senza rifarle. handlers.choose(q) per la voce scelta; handlers.emblem(categoria) dà il disegno SVG della categoria
// (CATEGORY_EMBLEMS di emblems.js, che importa questo modulo e non può essere importato qui). Nomi entrano solo come
// testo.
export function createPeoplePanel(root, people, eras, handlers) {
  const filter = root.querySelector("#people-filter");
  const catsEl = root.querySelector("#people-categories");
  const list = root.querySelector("#people-list");
  const el = (tag, className, text) => {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const keys = Object.keys(CATEGORIES);
  const on = new Set(keys);
  let current = null, opened = new Set();

  // Un simbolo per emblema, disegnato una volta; voci e interruttori lo richiamano con <use>.
  const sprite = document.createElementNS(SVG_NS, "svg");
  sprite.setAttribute("aria-hidden", "true");
  sprite.setAttribute("class", "emblem-sprite");
  for (const k of keys) {
    const holder = el("div");
    holder.innerHTML = handlers.emblem?.(k) ?? "";   // disegni della pagina, nessun testo delle fonti
    const src = holder.querySelector("svg");
    const sym = document.createElementNS(SVG_NS, "symbol");
    sym.id = SPRITE_ID + k;
    sym.setAttribute("viewBox", src?.getAttribute("viewBox") ?? "0 0 120 120");
    if (src) sym.append(...src.childNodes);
    sprite.append(sym);
  }
  root.querySelector("#people").append(sprite);
  function emblem(k, label) {
    const s = document.createElementNS(SVG_NS, "svg");
    s.setAttribute("class", "emblem");
    if (label) {
      s.setAttribute("role", "img");
      s.setAttribute("aria-label", label);
    } else s.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", `#${SPRITE_ID}${k}`);
    s.append(use);
    return s;
  }

  keys.forEach(k => {
    const box = el("input");
    box.type = "checkbox";
    box.value = k;
    box.checked = true;
    const label = el("label");
    label.title = CATEGORIES[k];
    label.append(box, emblem(k, null), el("span", "name", CATEGORIES[k]));
    catsEl.append(label);
  });

  // Gruppi per era, fatti una volta; per ognuno il <details>, la lista e le voci, costruite alla prima apertura.
  const groups = eraGroups(people, eras, midLife).map(g => {
    const d = el("details");
    d.dataset.era = g.era;
    const count = el("span", "count");
    const head = el("summary");
    head.append(el("span", "era-name", g.era), count);
    const ol = el("ol", "list-entries");
    d.append(head, ol);
    return { ...g, d, count, ol, entries: null, shown: [] };
  });
  const byEl = new Map(groups.map(g => [g.d, g]));

  function entry(p) {
    const b = el("button");
    b.type = "button";
    b.dataset.h = p.q;
    b.append(el("span", "years", lifeSpan(p)), el("span", "title", capital(p.name)),
      emblem(p.category, CATEGORIES[p.category]));
    const li = el("li");
    li.append(b);
    return li;
  }
  // Voci dell'era g che corrispondono, messe nella sua lista se sono cambiate; le voci si fanno la prima volta.
  function fill(g) {
    if (!g.entries) g.entries = new Map(g.items.map(p => [p, entry(p)]));
    if (g.hits.length === g.shown.length && g.hits.every((p, k) => p === g.shown[k])) return;
    g.ol.replaceChildren(...g.hits.map(p => g.entries.get(p)));
    g.shown = g.hits;
  }

  function render() {
    const searching = !!normalize(filter.value);
    const hit = new Set(filterPeople(people, filter.value));
    const visible = [];
    for (const g of groups) {
      g.hits = g.items.filter(p => on.has(p.category) && hit.has(p));
      if (!g.hits.length) continue;
      g.count.textContent = String(g.hits.length);
      g.d.classList.toggle("current", g.era === current);
      g.d.open = searching || opened.has(g.era);
      if (g.d.open) fill(g);
      visible.push(g.d);
    }
    if (!visible.length) return list.replaceChildren(el("p", "none", "Nessun personaggio con questi criteri"));
    const same = visible.length === list.children.length && visible.every((d, k) => list.children[k] === d);
    if (!same) list.replaceChildren(...visible);
  }

  catsEl.addEventListener("change", e => {
    const box = e.target;
    if (box.checked) on.add(box.value); else on.delete(box.value);
    render();
  });
  filter.addEventListener("input", () => {
    render();
    list.scrollTop = 0;
  });
  // Un'era chiusa che il visitatore apre: le sue voci prima che si apra (il clic sul titolo, anche da tastiera), o
  // subito dopo; le ere aperte o chiuse dal visitatore valgono a filtro vuoto. toggle non sale: si ascolta in cattura.
  list.addEventListener("click", e => {
    const head = e.target.closest("summary");
    const g = head && byEl.get(head.parentElement);
    if (g) fill(g);
    const b = e.target.closest("button[data-h]");
    if (b) handlers.choose(b.dataset.h);
  });
  list.addEventListener("toggle", e => {
    const g = byEl.get(e.target);
    if (!g) return;
    if (g.d.open) fill(g);
    if (normalize(filter.value)) return;
    if (g.d.open) opened.add(g.era); else opened.delete(g.era);
  }, true);

  function show(eraName) {
    current = eraName ?? null;
    opened = new Set(current ? [current] : []);
    render();
    const d = list.querySelector("details.current");
    list.scrollTop = d ? list.scrollTop + d.getBoundingClientRect().top - list.getBoundingClientRect().top : 0;
  }
  function setEra(eraName) {
    current = eraName ?? null;
    for (const g of groups) g.d.classList.toggle("current", g.era === current);
  }
  render();
  return { show, setEra };
}
