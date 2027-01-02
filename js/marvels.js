// Logica pura delle meraviglie, senza three.js: i periodi in cui un'opera non c'era, i tipi con le loro
// etichette, e il pannello «Meraviglie» (elenco per era, filtro per nome, tipi come interruttori).
import { normalize } from "./search.js";
import { eraAt, yearLabel } from "./time.js";

// I trenta tipi di pipeline/wonders.py, nello stesso ordine, e la loro etichetta plurale. «chiesa» al posto di
// «basilica»; i sedici nuovi della versione 7 arrivano coi lotti.
export const KINDS = ["tempio", "anfiteatro", "acquedotto", "chiesa", "torre", "castello", "palazzo", "cupola",
  "ponte", "strada", "diga", "ferrovia", "porto", "galleria", "canale",
  "monastero", "teatro", "arco", "monumento", "area archeologica", "mausoleo", "stadio", "stazione", "fontana",
  "borgo", "villa", "nuraghe", "mura", "terme", "edificio"];
export const KIND_LABELS = ["Templi", "Anfiteatri", "Acquedotti", "Chiese", "Torri", "Castelli", "Palazzi", "Cupole",
  "Ponti", "Strade", "Dighe", "Ferrovie", "Porti", "Gallerie", "Canali",
  "Monasteri", "Teatri", "Archi", "Monumenti", "Aree archeologiche", "Mausolei", "Stadi", "Stazioni", "Fontane",
  "Borghi", "Ville", "Nuraghi", "Mura", "Terme", "Edifici"];

// Il gruppo delle opere nate prima dell'arco (old): si vedono dal primo istante, in cima all'elenco.
export const OLD_ERA = "Prima del 900 a.C.";

// L'anno dell'opera come lo scrive la pagina: «circa» davanti quando il dato dice che è approssimato (w.circa).
export const wonderYear = w => `${w.circa ? "circa " : ""}${yearLabel(w.t)}`;

// Vero se all'anno t l'opera w non c'era: from ≤ t < to per un periodo di w.lost (to null = per sempre).
export function lostAt(w, t) {
  return w.lost.some(p => p.from <= t && (p.to === null || t < p.to));
}

// Vero se l'opera oggi non esiste: l'ultimo periodo di perdita non ha fine.
export function lostToday(w) {
  return w.lost.length > 0 && w.lost[w.lost.length - 1].to === null;
}

// Voci raggruppate per era: [{era, from, to, items}] solo per le ere con voci, nell'ordine delle ere; una voce sta
// nell'era con from ≤ t < to (l'ultima comprende il suo to), t = timeOf(voce); dentro l'era in ordine di tempo.
export function eraGroups(items, eras, timeOf) {
  const by = new Map();
  const old = [];
  const start = eras.length ? eras[0].from : Infinity;
  for (const it of items) {
    const t = timeOf(it);
    if (t < start) { old.push(it); continue; }          // nate prima dell'arco: il gruppo «Prima del 900 a.C.»
    const e = eraAt(eras, t);
    if (e) by.set(e, [...(by.get(e) ?? []), it]);
  }
  const groups = eras.filter(e => by.has(e)).map(e => ({ era: e.name, from: e.from, to: e.to,
    items: by.get(e).sort((a, b) => timeOf(a) - timeOf(b)) }));
  if (old.length) groups.unshift({ era: OLD_ERA, from: -Infinity, to: start,
    items: old.sort((a, b) => timeOf(a) - timeOf(b)) });
  return groups;
}

const FEW = 60;      // con un tipo spento e al più tante opere rimaste, l'elenco si apre tutto

// Opere il cui nome contiene il testo (senza badare a maiuscole, accenti, apostrofi e spazi in più, come la
// ricerca) e il cui tipo è fra quelli accesi (kinds: Set).
export function filterWonders(list, text, kinds) {
  const key = normalize(text);
  return list.filter(w => kinds.has(w.kind) && (!key || normalize(w.name).includes(key)));
}

// Nome accessibile della voce dell'opera w col suo comune di oggi (place, vuoto se manca): «1534, Palazzo Te,
// Mantova (MN), palazzo», con «oggi non esiste più» dopo il nome per le opere scomparse.
export function entryLabel(w, place) {
  return [wonderYear(w), w.name, lostToday(w) ? "oggi non esiste più" : "", place, w.kind].filter(Boolean).join(", ");
}

// Pannello «Meraviglie» dentro root: casella #marvel-filter, interruttori dei tipi #marvel-kinds (un tasto per tutti e una casella per
// tipo, tutte accese), elenco #marvel-list con un <details data-era> per era con opere. Ogni voce è un tasto
// button[data-w] con anno, nome, comune di oggi e tipo; le opere che oggi non esistono (lostToday) hanno un segno
// grigio. show(era) all'apertura: l'era della plancia evidenziata (classe current), aperta e in cima all'elenco
// scorrevole, le altre chiuse; con del testo nel filtro, o coi tipi che lasciano al più FEW opere, sono aperte tutte le ere con
// voci che corrispondono, e a elenco intero tornano quelle aperte dal visitatore; il testo del filtro che cambia riporta l'elenco in cima. setEra(era) sposta solo l'evidenza quando l'era della plancia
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
  const on = new Set(KINDS), boxes = [];
  let current = null, opened = new Set(), searching = false;

  KINDS.forEach((k, i) => {
    const box = el("input");
    box.type = "checkbox";
    box.value = k;
    box.checked = true;
    boxes.push(box);
    const label = el("label");
    label.append(box, el("span", null, KIND_LABELS[i]));
    kindsEl.append(label);
  });
  // Un tasto davanti ai tipi li spegne tutti o, se ne manca uno, li riaccende tutti: per vederne uno solo bastano due tocchi.
  const all = el("button", "all");
  all.type = "button";
  boxes[0].closest("label").before(all);
  const nameAll = () => { all.textContent = on.size === KINDS.length ? "Nessun tipo" : "Tutti i tipi"; };
  all.addEventListener("click", () => {
    const light = on.size < KINDS.length;
    for (const box of boxes) { box.checked = light; if (light) on.add(box.value); else on.delete(box.value); }
    nameAll();
    render();
  });
  nameAll();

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
    b.append(el("span", "years", wonderYear(w)), title, el("span", "where", where(w)), el("span", "kind", w.kind));
    const li = el("li");
    li.append(b);
    return li;
  }

  function render() {
    const found = filterWonders(wonders, filter.value, on);
    searching = !!normalize(filter.value) || (on.size < KINDS.length && found.length <= FEW);
    const groups = eraGroups(found, eras, w => w.t);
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
    nameAll();
    render();
  });
  filter.addEventListener("input", () => {
    render();
    list.scrollTop = 0;
  });
  // Le ere aperte o chiuse dal visitatore valgono quando l'elenco non è ristretto; toggle non sale, si ascolta in cattura.
  list.addEventListener("toggle", e => {
    const d = e.target;
    if (d.tagName !== "DETAILS" || searching) return;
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
