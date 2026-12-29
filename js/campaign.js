// Campagne (campaigns.json): passi di una campagna, battaglia vicina dentro la campagna, battaglie già
// combattute (la linea sulla plancia), istante d'entrata, elenco filtrato per nome, anni della campagna.
// Funzioni pure: lo stato della campagna aperta lo tiene main.js.
import { SOURCES } from "./cards.js";
import { normalize } from "./search.js";
import { yearLabel } from "./time.js";

export const LEAD_YEARS = 0.1;   // entrando, il tempo va poco più di un mese prima della prima battaglia
export const HOLD_MS = 2000;     // con play, finita la scena di una battaglia la pagina resta 2 secondi sull'esito

// Passi della campagna: [{q, t, x, z}] nell'ordine di campaign.battles, solo per le battaglie che la
// pagina mostra (index: q → battaglia di battles.json dentro l'arco).
export function steps(campaign, index) {
  const out = [];
  for (const q of campaign.battles) {
    const b = index.get(q);
    if (b) out.push({ q, t: b.t, x: b.x, z: b.z });
  }
  return out;
}

// Passo successivo (dir +1) o precedente (−1) rispetto alla data t, null se non c'è. at = q della battaglia
// aperta: se è un passo della campagna con quella data, si parte da lì, così a pari data si passa per tutte;
// se è un'altra battaglia, i passi della data t non sono ancora stati visti: il primo passo da t in poi (o
// l'ultimo fino a t); senza battaglia aperta il primo passo dopo t (o l'ultimo prima di t).
export function neighbor(list, t, dir, at = null) {
  const k = at === null ? -1 : list.findIndex(s => s.q === at && s.t === t);
  if (k >= 0) return list[k + (dir > 0 ? 1 : -1)] ?? null;
  const same = at !== null;
  if (dir > 0) return list.find(s => s.t > t || (same && s.t === t)) ?? null;
  for (let j = list.length - 1; j >= 0; j--) if (list[j].t < t || (same && list[j].t === t)) return list[j];
  return null;
}

// Quanti passi hanno data ≤ t (i passi sono in ordine di data).
export function reached(list, t) {
  let k = 0;
  while (k < list.length && list[k].t <= t) k++;
  return k;
}

// Battaglie già combattute alla data t, in ordine: la linea sulla plancia le unisce.
export const trail = (list, t) => list.slice(0, reached(list, t));

// Data a cui si entra nella campagna: LEAD_YEARS prima della prima battaglia, non prima dell'inizio dell'arco.
export function startTime(list, range) {
  return list.length ? Math.max(range[0], list[0].t - LEAD_YEARS) : range[0];
}

// Campagne il cui nome contiene il testo, senza badare a maiuscole, accenti, apostrofi e spazi in più.
export function filterCampaigns(list, text) {
  const key = normalize(text);
  return key ? list.filter(c => normalize(c.name).includes(key)) : list;
}

// Anni della campagna: «1848–1866», «218–203 a.C.», «83 a.C.–311», un anno solo se è lo stesso.
export function spanLabel(c) {
  const a = yearLabel(c.from), b = yearLabel(c.to);
  if (a === b) return a;
  if (a.endsWith(" a.C.") && b.endsWith(" a.C.")) return `${a.slice(0, -5)}–${b}`;
  return `${a}–${b}`;
}

// Nome accessibile della voce della campagna c: «218–203 a.C., Seconda guerra punica, 3 battaglie».
export const campaignLabel = c => `${spanLabel(c)}, ${c.name}, ${battleCount(c.battles.length)}`;

// «1 battaglia», «3 battaglie».
export const battleCount = n => `${n} ${n === 1 ? "battaglia" : "battaglie"}`;

// Elenco delle campagne (#campaigns: casella #campaign-filter, lista #campaign-list) e barra della campagna in
// corso (#campaign-bar con #follow ed #exit-campaign), dentro root. handlers: choose(q) per la campagna scelta
// nell'elenco, follow() per «Segui la campagna», exit() per «Esci dalla campagna». Nomi e testi vengono da
// Wikidata e da Wikipedia: entrano solo come testo; il link solo verso la voce in italiano o l'elemento di Wikidata.
export function createCampaignPanel(root, campaigns, handlers) {
  const filter = root.querySelector("#campaign-filter");
  const list = root.querySelector("#campaign-list");
  const bar = root.querySelector("#campaign-bar");
  const followEl = root.querySelector("#follow");
  const el = (tag, className, text) => {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const count = c => battleCount(c.battles.length);

  function render() {
    const shown = filterCampaigns(campaigns, filter.value);
    if (!shown.length) return list.replaceChildren(el("li", "none", "Nessuna guerra con questo nome"));
    list.replaceChildren(...shown.map(c => {
      const b = el("button");
      b.type = "button";
      b.dataset.g = c.q;
      b.setAttribute("aria-label", campaignLabel(c));
      b.append(el("span", "years", spanLabel(c)), el("span", "title", c.name), el("span", "count", count(c)));
      const li = el("li");
      li.append(b);
      return li;
    }));
  }
  filter.addEventListener("input", render);
  list.addEventListener("click", e => {
    const b = e.target.closest("button[data-g]");
    if (b) handlers.choose(b.dataset.g);
  });
  followEl.addEventListener("click", () => handlers.follow());
  root.querySelector("#exit-campaign").addEventListener("click", () => handlers.exit());
  render();

  // Campagna in corso nella barra (null la nasconde): nome, anni, battaglie, e il testo della voce con il link.
  function setCurrent(c, link = null) {
    bar.hidden = !c;
    if (!c) return;
    bar.querySelector(".name").textContent = c.name;
    bar.querySelector(".span").textContent = `${spanLabel(c)} · ${count(c)}`;
    const about = bar.querySelector(".about");
    about.hidden = !c.text && !link;
    about.open = false;
    about.querySelector(".text").textContent = c.text;
    about.querySelector(".text").hidden = !c.text;
    const a = about.querySelector(".link a");
    a.parentElement.hidden = !link;
    if (link) { a.href = link.href; a.textContent = link.label; }
    about.querySelector(".sources").textContent = c.text ? SOURCES.withText : SOURCES.dataOnly;
  }

  // «Segui la campagna» compare quando l'inseguimento si è fermato.
  function setFollowing(on) {
    followEl.hidden = on;
  }

  return { setCurrent, setFollowing };
}
