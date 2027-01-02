// Interfaccia sopra la plancia (solo DOM): anno ed era, cartiglio dell'era, comandi del tempo
// (anche da tastiera), invito a premere play, linea del tempo con la sua finestra, legenda delle
// quote dell'Italia di oggi, selettore della lente con la sua legenda, colonna delle notizie delle
// battaglie, delle meraviglie e delle città fondate, comandi «Qualità» e «Suono», avviso di un tratto che non è arrivato; tasto
// «Campagne» per il loro elenco; tasti «Meraviglie» e «Personaggi» per i loro elenchi; tasto «Quiz»; sul telefono
// legenda (con il selettore) e notizie dietro due tasti; fascia della vita del personaggio della scheda aperta sulla linea del tempo.
// Durante il quiz (setLocked) i comandi del tempo, la tastiera, la linea del tempo e i tasti «Campagne», «Meraviglie»,
// «Personaggi» e «Battaglie» e il collegamento «Come è fatto» non rispondono.
// Le scelte le fa chi riceve gli handlers: highlight(potenza), play(), cycleSpeed(),
// stepSpeed(±1), jump(±1), seek(t, fase) con fase "start" | "move" | "end" durante un
// trascinamento della linea e "set" per un salto da tastiera sulla linea, openBattle(q), openWonder(id) e
// openCity(nome) per il clic su una notizia, quality(scelta) con scelta "auto" | "0" | "1" | "2", sound() per il comando
// «Suono», panel(nome) quando si apre il pannello "legend" o "news" (sul telefono), "campaigns", "marvels" o "people",
// lens(nome) per la lente scelta nel selettore, window([t0, t1]) quando la finestra della linea cambia, quiz() per il tasto «Quiz».
import { formatDate, yearLabel } from "./time.js";
import { founding, foundingNews } from "./cards.js";
import { wonderYear } from "./marvels.js";
import { rampRows } from "./lenses.js";
import { LIFE_COLORS } from "./people.js";

const SMALL = 0.005;   // sotto lo 0,5% la potenza sta nella riga «altre N»
export const SPEED_LABELS = ["×1", "×4", "×20", "×120"];   // una per SPEEDS di time.js
const PAGE_YEARS = 10;  // PagSu e PagGiù sulla linea del tempo
const LIST_GAP = 20;    // px sul telefono: 12 fra la colonna e i comandi del tempo, 8 fra l'elenco e i tasti dei pannelli
// Pannelli di setPanel col loro tasto: legenda e notizie (tasti solo sul telefono), campagne, meraviglie e personaggi.
export const PANELS = { legend: "#legend-toggle", news: "#news-toggle", campaigns: "#campaigns-toggle",
  marvels: "#marvels-toggle", people: "#people-toggle" };
// Tasti spenti durante il quiz.
export const LOCKED = ["#play", "#prev-battle", "#next-battle", "#speed", "#campaigns-toggle", "#marvels-toggle",
  "#people-toggle", "#news-toggle"];
// Caselle dei comandi che i cartigli delle città non devono coprire (boxes); #panels a parte, perché la fila dei tasti
// esce dalla casella di anno ed era (#clock).
export const BOX_SELECTORS = ["#clock", "#panels", "#find", "#campaign-bar", "#campaigns", "#marvels", "#people", "#quiz",
  "#card", "#news", "#notice", "#invite", "#time"];
const PHONE_PX = 600;   // telefono: lato corto della finestra sotto questa misura
export const MIN_WINDOW = 50;   // anni: la finestra della linea del tempo non si stringe oltre
const ZOOM = 0.8;       // un passo della rotella stringe la finestra a 0,8 (o la allarga di 1/0,8)
const FOLLOW_AT = 0.1;  // mentre il tempo scorre, la finestra che lo insegue lo rimette al 10% da sinistra
// Titolo della legenda per lente.
export const LEGEND_TITLES = {
  potenze: "Quota dell'Italia di oggi",
  contese: "Battaglie entro 30 km, in tutta la storia",
  rilievo: "Rilievo e copertura del suolo",
};

// Telefono: puntatore grossolano e lato corto della finestra sotto PHONE_PX.
export function isPhone() {
  return matchMedia("(pointer: coarse)").matches && Math.min(innerWidth, innerHeight) < PHONE_PX;
}

const KEYS = { Space: "play", ArrowLeft: "prev", ArrowRight: "next", ArrowUp: "faster", ArrowDown: "slower" };

// Bersaglio che la barra spaziatrice attiva da sé: pulsanti, link, riassunti, role="button".
function pressable(target) {
  const tag = target?.tagName;
  return tag === "BUTTON" || tag === "SUMMARY" || (tag === "A" && !!target.hasAttribute?.("href"))
    || target?.getAttribute?.("role") === "button";
}

// Azione del tasto premuto, null se il tasto non è dei comandi del tempo, se si sta scrivendo
// o se è la barra spaziatrice su un elemento che la usa per attivarsi.
export function keyAction(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const tag = e.target?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return null;
  if (e.code === "Space" && pressable(e.target)) return null;
  return KEYS[e.code] ?? null;
}

// Data sotto il punto x di una linea larga width che parte da left; fuori dalla linea, l'estremo.
export function timeAt(x, left, width, range) {
  const f = Math.min(1, Math.max(0, (x - left) / width));
  return range[0] + f * (range[1] - range[0]);
}

// Passo delle etichette della linea: il più piccolo che ne dà al massimo 12.
function scaleStep(span) {
  for (const s of [10, 25, 50, 100, 250, 500]) if (span / s <= 12) return s;
  return 1000;
}

// Finestra [t0, t1] della linea del tempo dentro range, larga almeno MIN_WINDOW anni (o quanto
// l'arco, se è più corto): una finestra più stretta si allarga intorno al suo centro, una che
// esce dall'arco si sposta dentro.
export function fitWindow(a, b, range) {
  let t0 = Math.min(a, b), t1 = Math.max(a, b);
  const w = Math.min(range[1] - range[0], Math.max(MIN_WINDOW, t1 - t0));
  if (t1 - t0 !== w) {
    const mid = (t0 + t1) / 2;
    t0 = mid - w / 2;
    t1 = mid + w / 2;
  }
  if (t0 < range[0]) { t0 = range[0]; t1 = t0 + w; }
  if (t1 > range[1]) { t1 = range[1]; t0 = t1 - w; }
  return [t0, t1];
}

// Finestra stretta (factor < 1) o allargata (factor > 1) intorno alla data at, che resta nello
// stesso punto della linea.
export function zoomWindow(win, range, at, factor) {
  const w = win[1] - win[0], f = (at - win[0]) / w;
  const next = Math.min(range[1] - range[0], Math.max(MIN_WINDOW, w * factor));
  const t0 = at - f * next;
  return fitWindow(t0, t0 + next, range);
}

// La finestra che contiene t: la stessa se t ci sta; altrimenti della stessa ampiezza, con t al
// FOLLOW_AT da sinistra se il tempo scorre (flowing), al centro dopo un salto.
export function followWindow(win, range, t, flowing) {
  if (t >= win[0] && t <= win[1]) return win;
  const w = win[1] - win[0];
  const t0 = flowing ? t - FOLLOW_AT * w : t - w / 2;
  return fitWindow(t0, t0 + w, range);
}

// Etichette della scala nella finestra win: anni storici tondi (il 750 a.C. comincia a t = -749),
// senza l'anno zero, scritti con yearLabel. [{t, label}] in ordine.
export function scaleTicks(win) {
  const step = scaleStep(win[1] - win[0]);
  const historical = v => (v >= 1 ? v : v - 1);
  const out = [];
  for (let h = Math.ceil(historical(win[0]) / step) * step; h <= historical(win[1]); h += step) {
    if (h === 0) continue;
    const t = h > 0 ? h : h + 1;
    if (t >= win[0] && t <= win[1]) out.push({ t, label: yearLabel(t) });
  }
  return out;
}

// Fascia della vita span = {from, to} nella finestra win: {center, width} in percentuale della finestra (la parte che
// vi cade), born e died veri se la nascita e la morte stanno nella finestra (lì la fascia ha il loro segno); null se la
// vita cade tutta fuori dalla finestra, o senza span.
export function lifeBand(span, win) {
  if (!span || span.to < win[0] || span.from > win[1]) return null;
  const w = win[1] - win[0];
  const a = Math.max(span.from, win[0]), b = Math.min(span.to, win[1]);
  return { center: ((a + b) / 2 - win[0]) / w * 100, width: (b - a) / w * 100,
    born: span.from >= win[0], died: span.to <= win[1] };
}

// Quota con un decimale e la virgola; una quota positiva che si arrotonda a zero è «<0,1%».
export function percent(share) {
  if (share > 0 && share < 0.0005) return "<0,1%";
  return (share * 100).toFixed(1).replace(".", ",") + "%";
}

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

// root contiene #year, #era, #era-banner, #notice, #invite, i pulsanti di #controls, #timeline, #quality,
// #sound, la legenda (#legend con il selettore #lens, #legend-title, .legend-rows, .legend-nodata,
// .legend-loading, .legend-missing, .ramp e .relief), la colonna #news e i tasti #legend-toggle,
// #news-toggle, #campaigns-toggle, #marvels-toggle, #people-toggle, #quiz-toggle e il collegamento #howto-link.
// Sul telefono <html> ha la classe phone.
export function createHud(root, handlers) {
  const yearEl = root.querySelector("#year");
  const eraEl = root.querySelector("#era");
  const bannerEl = root.querySelector("#era-banner");
  const playEl = root.querySelector("#play");
  const speedEl = root.querySelector("#speed");
  const line = root.querySelector("#timeline");
  const cursor = line.querySelector(".tl-cursor");
  const legend = root.querySelector("#legend");
  const list = legend.querySelector(".legend-rows");
  const nodataEl = legend.querySelector(".legend-nodata");
  const loadingEl = legend.querySelector(".legend-loading");
  const missingEl = legend.querySelector(".legend-missing");
  const inviteEl = root.querySelector("#invite");
  const newsEl = root.querySelector("#news");
  const noticeEl = root.querySelector("#notice");
  const qualityEl = root.querySelector("#quality");
  const soundEl = root.querySelector("#sound");
  const titleEl = legend.querySelector("#legend-title");
  const lensEl = legend.querySelector("#lens");
  let highlight = null, othersOpen = false;

  // Sul telefono l'avviso sta sopra anno ed era, che scendono della sua altezza (--notice-h).
  // La colonna delle schede finisce sopra i comandi del tempo: --time-h è lo spazio che occupano
  // dal fondo, misurato a ogni cambio di misura di #time.
  // Sul telefono gli elenchi delle campagne, delle meraviglie e dei personaggi stanno fra il fondo di anno, era e tasti
  // dei pannelli (#clock) e la colonna sopra i comandi del tempo: --list-h è lo spazio che resta.
  const timeEl = root.querySelector("#time");
  const clockEl = root.querySelector("#clock");
  const fitTime = () => {
    const top = timeEl.getBoundingClientRect().top;
    root.style.setProperty("--time-h", `${Math.ceil(root.getBoundingClientRect().bottom - top)}px`);
    root.style.setProperty("--list-h", `${Math.floor(top - LIST_GAP - clockEl.getBoundingClientRect().bottom)}px`);
  };
  const fit = () => {
    document.documentElement.classList.toggle("phone", isPhone());
    root.style.setProperty("--notice-h", `${noticeEl.hidden ? 0 : noticeEl.offsetHeight}px`);
    fitTime();
  };
  fit();
  addEventListener("resize", fit);
  const sizes = new ResizeObserver(fitTime);
  sizes.observe(timeEl);
  sizes.observe(clockEl);

  // Legenda e notizie sul telefono, gli elenchi delle campagne, delle meraviglie e dei personaggi: un tasto ciascuno,
  // uno solo aperto alla volta.
  const toggles = Object.fromEntries(Object.entries(PANELS).map(([k, sel]) => [k, root.querySelector(sel)]));
  let panel = null;
  function setPanel(name) {
    panel = name;
    for (const [k, b] of Object.entries(toggles)) {
      b.setAttribute("aria-expanded", String(k === panel));
      root.classList.toggle(`${k}-open`, k === panel);
    }
    fitTime();   // sul telefono con poca altezza un elenco aperto sposta i tasti e accorcia i comandi del tempo: subito
  }
  // Chiude il pannello name, se è quello aperto.
  function closePanel(name) {
    if (panel === name) setPanel(null);
  }
  for (const [k, b] of Object.entries(toggles)) b.addEventListener("click", () => {
    setPanel(panel === k ? null : k);
    if (panel) handlers.panel?.(panel);
  });
  const quizEl = root.querySelector("#quiz-toggle");
  const howtoEl = root.querySelector("#howto-link");
  quizEl.addEventListener("click", () => handlers.quiz?.());

  // Quiz in corso: il tempo è fermo e la linea del tempo bloccata.
  let locked = false;
  const lockable = LOCKED.map(s => root.querySelector(s));
  function setLocked(on) {
    locked = on;
    root.classList.toggle("quiz-on", on);
    for (const b of lockable) b.disabled = on;
    quizEl.setAttribute("aria-pressed", String(on));
    if (howtoEl) {
      if (on) { howtoEl.setAttribute("aria-disabled", "true"); howtoEl.tabIndex = -1; }
      else { howtoEl.removeAttribute("aria-disabled"); howtoEl.removeAttribute("tabindex"); }
    }
    line.setAttribute("aria-disabled", String(on));
    line.tabIndex = on ? -1 : 0;
  }

  qualityEl.addEventListener("change", () => handlers.quality(qualityEl.value));
  lensEl.addEventListener("change", e => handlers.lens(e.target.value));

  // Scala delle terre contese: un passo per riga, col suo intervallo.
  legend.querySelector(".ramp").replaceChildren(...rampRows().map(r => {
    const li = el("li");
    const chip = el("span", "chip");
    chip.style.setProperty("--c", r.color);
    li.append(chip, el("span", "label", r.label));
    return li;
  }));

  // Lente mostrata: selettore, titolo e parte della legenda.
  function setLens(name) {
    legend.dataset.lens = name;
    titleEl.textContent = LEGEND_TITLES[name];
    for (const input of lensEl.querySelectorAll("input")) input.checked = input.value === name;
  }

  // Legenda del rilievo: covers = [{name, color}] (coperture, lago e neve, coi colori del terreno).
  function setRelief(covers) {
    const ul = el("ul");
    ul.append(...covers.map(({ name, color }) => {
      const li = el("li"), chip = el("span", "chip");
      chip.style.setProperty("--c", color);
      li.append(chip, el("span", "label", name));
      return li;
    }));
    legend.querySelector(".relief").replaceChildren(el("h3", null, "Copertura del suolo"), ul);
  }
  soundEl.addEventListener("click", () => handlers.sound());

  function row(r, max) {
    const b = el("button", "legend-row");
    b.type = "button";
    b.dataset.power = r.power;
    b.setAttribute("aria-pressed", String(r.power === highlight));
    b.style.setProperty("--c", r.color);
    b.style.setProperty("--w", (r.share / max).toFixed(3));
    b.append(el("span", "chip"), el("span", "name", r.name), el("span", "share", percent(r.share)), el("span", "bar"));
    b.addEventListener("click", () => handlers.highlight(r.power));
    const li = el("li");
    li.append(b);
    return li;
  }

  // rows = [{power, name, share, color}] in ordine decrescente; nodata = quota senza stato.
  // rows null: il tratto dei territori non è ancora arrivato, oppure (missing) non è arrivato e la
  // sua ultima richiesta è fallita.
  function setLegend(rows, nodata = 0, missing = false) {
    loadingEl.hidden = rows !== null || missing;
    missingEl.hidden = rows !== null || !missing;
    list.replaceChildren();
    nodataEl.hidden = true;
    if (rows === null) return;
    const max = rows.length ? rows[0].share : 1;
    const big = rows.filter(r => r.share >= SMALL), small = rows.filter(r => r.share < SMALL);
    for (const r of big) list.append(row(r, max));
    if (small.length) {
      const more = el("button", "legend-more", `altre ${small.length}`);
      more.type = "button";
      more.setAttribute("aria-expanded", String(othersOpen));
      const others = el("ol", "legend-others");
      others.hidden = !othersOpen;
      for (const r of small) others.append(row(r, max));
      more.addEventListener("click", () => {
        othersOpen = !othersOpen;
        others.hidden = !othersOpen;
        more.setAttribute("aria-expanded", String(othersOpen));
      });
      const li = el("li");
      li.append(more, others);
      list.append(li);
    }
    if (nodata > 0) {
      nodataEl.replaceChildren(el("span", "chip"), el("span", "name", "senza dato nella fonte"), el("span", "share", percent(nodata)));
      nodataEl.hidden = false;
    }
  }

  // Segna la riga della potenza evidenziata (null per nessuna).
  function setHighlight(power) {
    highlight = power;
    for (const b of list.querySelectorAll(".legend-row")) {
      b.setAttribute("aria-pressed", String(Number(b.dataset.power) === power));
    }
  }

  // Comandi del tempo: pulsanti e tastiera.
  playEl.addEventListener("click", () => handlers.play());
  speedEl.addEventListener("click", () => handlers.cycleSpeed());
  root.querySelector("#prev-battle").addEventListener("click", () => handlers.jump(-1));
  root.querySelector("#next-battle").addEventListener("click", () => handlers.jump(+1));
  addEventListener("keydown", e => {
    const action = keyAction(e);
    if (!action || locked) return;
    e.preventDefault();   // niente scorrimento della pagina
    if (e.repeat && action === "play") return;   // la barra tenuta giù non fa avviare e fermare a raffica
    if (action === "play") handlers.play();
    else if (action === "prev" || action === "next") handlers.jump(action === "next" ? +1 : -1);
    else handlers.stepSpeed(action === "faster" ? +1 : -1);
  });

  // Linea del tempo: un trascinamento è start, move…, end; un clic è start e end. La linea mostra
  // la finestra win dell'arco range: la rotella la stringe o la allarga intorno al puntatore, il
  // doppio clic torna all'arco intero.
  let range = [0, 1], win = range, t = 0, dragging = null, lastLabel = null;
  let eraList = [], battleTimes = [], litTimes = null, life = null;
  // Fascia della vita: sopra la riga della linea, coi segni di nascita e morte (colori di LIFE_COLORS); larga almeno
  // qualche pixel anche per una vita di un istante.
  const lifeEl = el("div", "tl-life");
  lifeEl.hidden = true;
  lifeEl.setAttribute("aria-hidden", "true");
  const lifeMarks = { born: el("span", "born"), died: el("span", "died") };
  for (const [k, m] of Object.entries(lifeMarks)) { m.style.setProperty("--c", LIFE_COLORS[k]); lifeEl.append(m); }
  line.insertBefore(lifeEl, cursor);
  const at = e => {
    const r = line.getBoundingClientRect();
    return timeAt(e.clientX, r.left, r.width, win);
  };
  line.addEventListener("pointerdown", e => {
    if (e.button !== 0 || dragging !== null || locked) return;
    dragging = e.pointerId;
    line.setPointerCapture(e.pointerId);
    handlers.seek(at(e), "start");
  });
  line.addEventListener("pointermove", e => {
    if (e.pointerId === dragging) handlers.seek(at(e), "move");
  });
  const release = (e, keep) => {
    if (e.pointerId !== dragging) return;
    dragging = null;
    handlers.seek(keep ? t : at(e), "end");
  };
  line.addEventListener("pointerup", e => release(e, false));
  line.addEventListener("pointercancel", e => release(e, true));   // la data resta l'ultima raggiunta
  line.addEventListener("wheel", e => {
    if (!e.deltaY || locked) return;
    e.preventDefault();   // la rotella sulla linea non fa scorrere la pagina
    setWindow(...zoomWindow(win, range, at(e), e.deltaY < 0 ? ZOOM : 1 / ZOOM));
  }, { passive: false });
  line.addEventListener("dblclick", () => { if (!locked) setWindow(range[0], range[1]); });
  line.addEventListener("keydown", e => {
    if (locked) return;
    const to = { Home: range[0], End: range[1], PageUp: t + PAGE_YEARS, PageDown: t - PAGE_YEARS }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    handlers.seek(Math.min(range[1], Math.max(range[0], to)), "set");
  });

  const pct = v => `${((v - win[0]) / (win[1] - win[0]) * 100).toFixed(3)}%`;
  function mark(className, v, title) {
    const m = el("span", className);
    m.style.left = pct(v);
    if (title) m.title = title;
    return m;
  }

  // Scala, confini delle ere, segni delle battaglie e cursore della finestra mostrata.
  function draw() {
    line.querySelector(".tl-scale").replaceChildren(...scaleTicks(win).map(k => {
      const m = mark("tl-tick", k.t);
      m.append(el("span", null, k.label));
      return m;
    }));
    line.querySelector(".tl-eras").replaceChildren(
      ...eraList.filter(e => e.from > win[0] && e.from < win[1]).map(e => mark("tl-era", e.from, e.name)));
    line.querySelector(".tl-battles").replaceChildren(
      ...(litTimes ?? battleTimes).filter(v => v >= win[0] && v <= win[1])
        .map(v => mark(litTimes ? "tl-battle lit" : "tl-battle", v)));
    placeLife();
    placeCursor();
    handlers.window?.(win);
  }

  function placeLife() {
    const band = lifeBand(life, win);
    lifeEl.hidden = !band;
    if (!band) return;
    lifeEl.style.left = `${band.center.toFixed(3)}%`;
    lifeEl.style.width = `max(var(--life-min), ${band.width.toFixed(3)}%)`;
    lifeMarks.born.hidden = !band.born;
    lifeMarks.died.hidden = !band.died;
  }

  // Fascia della vita del personaggio della scheda aperta, span = {from, to}; null la toglie.
  function setLife(span) {
    life = span ? { from: span.from, to: span.to } : null;
    placeLife();
  }

  function placeCursor() {
    cursor.hidden = t < win[0] || t > win[1];
    cursor.style.left = pct(t);
  }

  // Arco r, ere e date delle battaglie (in anni decimali); la finestra torna all'arco intero.
  function setTimeline(r, eras, times) {
    range = win = r;
    eraList = eras;
    battleTimes = times;
    line.setAttribute("aria-valuemin", String(Math.floor(r[0])));
    line.setAttribute("aria-valuemax", String(Math.floor(r[1])));
    draw();
  }

  // Segni accesi sulla linea: solo le date times (le battaglie di una campagna), oppure, con null, tutte le
  // battaglie dell'arco.
  function setMarks(times) {
    litTimes = times;
    draw();
  }

  // Finestra della linea: [t0, t1] portata dentro l'arco e ad almeno MIN_WINDOW anni.
  function setWindow(t0, t1) {
    win = fitWindow(t0, t1, range);
    draw();
    return win;
  }

  // Data corrente: anno a grandi cifre, posizione sulla linea; se la data esce dalla finestra, la
  // finestra la segue (flowing: il tempo sta scorrendo).
  function setTime(value, flowing = false) {
    t = value;
    const next = followWindow(win, range, t, flowing);
    if (next !== win) {
      win = next;
      draw();
    } else {
      placeCursor();
    }
    const label = yearLabel(t);
    if (label === lastLabel) return;
    lastLabel = label;
    yearEl.textContent = label;
    line.setAttribute("aria-valuenow", String(Math.floor(t)));
    line.setAttribute("aria-valuetext", label);
  }

  function setEra(name) {
    eraEl.textContent = name ?? "";
  }

  // Cartiglio col nome della nuova era; null lo toglie. Quanto resta lo decide chi chiama.
  function setBanner(name) {
    bannerEl.hidden = !name;
    if (!name) return;
    bannerEl.textContent = name;
    bannerEl.classList.remove("show");
    void bannerEl.offsetWidth;   // fa ripartire la comparsa anche se il cartiglio era già visibile
    bannerEl.classList.add("show");
  }

  // Notizie dalla più recente: [{kind, item}] con kind "b" per una battaglia (item di battles.json),
  // "w" per una meraviglia (item di wonders.json) e "f" per la fondazione di una città (item di cities.json);
  // le prime fresh sono appena arrivate e compaiono animate. Nome e data entrano come testo.
  function setNews(list, fresh = 0) {
    newsEl.replaceChildren(...list.map(({ kind, item }, k) => {
      const li = el("li", k < fresh ? "fresh" : null);
      const button = el("button", kind === "w" ? "wonder" : kind === "f" ? "founding" : null);
      button.type = "button";
      let name = item.name;
      if (kind === "w") {
        button.dataset.w = item.id;
        button.append(el("span", "kind", "Meraviglia"), el("time", null, wonderYear(item)));
      } else if (kind === "f") {
        const f = founding(item);
        button.dataset.f = item.name;
        button.append(el("span", "kind", "Città"), el("time", null, f.when));
        name = foundingNews(item.name, f);
      } else {
        button.dataset.q = item.q;
        button.append(el("time", null, formatDate(item.ymd, item.prec)));
      }
      button.append(el("span", "name", name));
      li.append(button);
      return li;
    }));
  }
  newsEl.addEventListener("click", e => {
    const b = e.target.closest("button[data-q]");
    if (b) return handlers.openBattle(b.dataset.q);
    const w = e.target.closest("button[data-w]");
    if (w) return handlers.openWonder(w.dataset.w);
    const f = e.target.closest("button[data-f]");
    if (f) handlers.openCity(f.dataset.f);
  });

  function setPlaying(on) {
    playEl.classList.toggle("playing", on);
    playEl.setAttribute("aria-label", on ? "Ferma il tempo" : "Avvia il tempo");
  }

  function setSpeed(i) {
    speedEl.textContent = SPEED_LABELS[i];
    speedEl.setAttribute("aria-label", `Velocità ${SPEED_LABELS[i]}`);
  }

  // Scelta mostrata dal comando «Qualità»: "auto" oppure 0, 1, 2.
  function setQuality(choice) {
    qualityEl.value = String(choice);
  }

  // Comando «Suono»: acceso o spento.
  function setSound(on) {
    soundEl.setAttribute("aria-pressed", String(on));
    soundEl.querySelector(".state").textContent = on ? "acceso" : "spento";
  }

  // Invito sopra i comandi del tempo (a premere play); null lo toglie.
  function setInvite(text) {
    inviteEl.textContent = text ?? "";
    inviteEl.hidden = !text;
  }

  // Avviso breve sopra la plancia; null lo toglie.
  function setNotice(text) {
    noticeEl.textContent = text ?? "";
    noticeEl.hidden = !text;
    root.classList.toggle("notice-on", !!text);
    fit();
  }

  // Riga della fluidità delle scene (?misura).
  function addFluidity() {
    const p = document.createElement("p");
    p.id = "fluidity";
    p.textContent = "Fluidità: si misura durante lo scontro";
    root.append(p);
    return p;
  }

  // Scena di una battaglia (battle/stage.js), nello stato state: i cartigli delle città si fanno da parte; sul telefono la
  // scheda di una scena che comincia è una striscia, che un tocco apre e resta aperta; alla fine si apre da sola.
  function setScene(state) {
    root.ownerDocument.documentElement.classList.toggle("on-stage", state !== "chiusa" && state !== "ritorno");
    if (state !== "scontro") root.classList.toggle("scene-strip", state === "volo");
    root.classList.toggle("scene-end", state === "ferma");
  }
  root.querySelector("#card").addEventListener("click", e => {
    if (!e.target.closest(".close")) root.classList.remove("scene-strip");
  });

  // Riquadro della finestra che scheda e comandi lasciano a una scena, {left, right, top, bottom} in pixel: sul telefono dritto sopra la
  // scheda, altrimenti accanto.
  function clearArea() {
    const rects = sels => sels.map(s => root.querySelector(s).getBoundingClientRect()).filter(r => r.width && r.height);
    const column = rects(["#card", "#campaign-bar"]), foot = Math.min(innerHeight, ...rects(["#time"]).map(r => r.top));
    if (!isPhone() || innerWidth > innerHeight) return { left: 0, right: Math.min(innerWidth, ...column.map(r => r.left)), top: 0, bottom: foot };
    return { left: 0, right: innerWidth, top: Math.max(0, ...rects(["#clock"]).map(r => r.bottom)), bottom: Math.min(foot, ...column.map(r => r.top)) };
  }

  // Scheda di una battaglia aperta: sul telefono si accorcia e lascia spazio alle figure (style.css).
  function setBattle(on) {
    root.classList.toggle("battle-open", on);
  }

  // Punto {x, y} della finestra, in pixel, dove mettere un oggetto che occupa i punti points ([[dx, dy], …] intorno a
  // sé) perché scheda, anno, tasti e comandi del tempo non lo coprano: il più vicino al centro. null se il centro va
  // bene, o se non c'è posto.
  function clearPoint(points) {
    const rects = sels => sels.map(s => root.querySelector(s).getBoundingClientRect()).filter(r => r.width && r.height);
    const column = rects(["#card", "#campaign-bar"]), head = rects(["#clock", "#panels"]), time = rects(["#time"]);
    if (!column.length) return null;
    const top = Math.min(...column.map(r => r.top)), left = Math.min(...column.map(r => r.left));
    const under = Math.max(0, ...head.map(r => r.bottom)), beside = Math.max(0, ...head.map(r => r.right));
    const foot = Math.min(innerHeight, ...time.map(r => r.top));
    const dx = points.map(p => p[0]), dy = points.map(p => p[1]), cx = innerWidth / 2, cy = innerHeight / 2;
    // spazi liberi [sinistra, destra, alto, basso]: sopra la colonna della scheda, fra i comandi e la colonna, sotto l'anno
    const spots = [[0, innerWidth, under, top], [beside, left, 0, foot], [0, left, under, foot]]
      .map(([l, r, t, b]) => [l - Math.min(...dx), r - Math.max(...dx), t - Math.min(...dy), b - Math.max(...dy)])
      .filter(([l, r, t, b]) => l <= r && t <= b)
      .map(([l, r, t, b]) => ({ x: Math.min(r, Math.max(l, cx)), y: Math.min(b, Math.max(t, cy)) }));
    const far = p => Math.hypot(p.x - cx, p.y - cy);
    const best = spots.sort((p, q) => far(p) - far(q))[0];
    return best && far(best) > 0 ? best : null;
  }

  // Caselle dei comandi in pixel della finestra, [sinistra, destra, alto, basso]: anno, era e legenda, tasti dei pannelli,
  // ricerca, campagna in corso ed elenco delle campagne, elenchi delle meraviglie e dei personaggi, quiz, scheda, notizie,
  // avviso, invito e comandi del tempo (BOX_SELECTORS). Quelle nascoste non contano.
  const boxEls = BOX_SELECTORS.map(s => root.querySelector(s));
  function boxes() {
    const out = [];
    for (const el of boxEls) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) out.push([r.left, r.right, r.top, r.bottom]);
    }
    return out;
  }

  return { setLegend, setHighlight, setLens, setRelief, setTimeline, setMarks, marks: () => line.querySelectorAll(".tl-battle.lit").length,
    setWindow, window: () => win, setTime, setLife, setEra, setBanner, setPlaying, setSpeed,
    setNews, setQuality, setSound, setInvite, setNotice, setPanel, closePanel, setLocked, addFluidity, setScene, clearArea, setBattle, clearPoint, boxes };
}
