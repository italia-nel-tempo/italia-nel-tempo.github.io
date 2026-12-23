// Grafico delle potenze (shares.json): la quota dell'Italia di oggi di ogni potenza nel tempo, ad aree
// impilate coi colori delle potenze, nell'ordine in cui compaiono nella storia (la prima in basso), poi
// «altre» in grigio e «senza dato» vuoto in cima. Sta sopra la linea del tempo e ne usa la finestra.
// Si disegna su un canvas 2D solo quando cambiano la finestra o le misure; la riga dell'anno corrente
// è un elemento a parte che si sposta senza ridisegnare le aree. Il passaggio del puntatore mostra
// stato (o potenza), anno e quota; un clic porta a quell'anno (handlers.seek(t)); il tasto #chart-toggle lo
// richiude o lo riapre (handlers.toggle(aperto), per ricordare la scelta). I dati arrivano alla prima
// apertura con handlers.load() (una Promise di shares.json); se non arrivano il grafico resta chiuso con la
// riga .chart-missing, handlers.failed(errore) lo riferisce, e il tasto riprova.
import { yearLabel } from "./time.js";
import { percent } from "./hud.js";

export const OTHER = "other";       // area delle potenze che non arrivano mai all'1%
export const NODATA = "nodata";     // area delle tessere senza stato
export const OTHER_COLOR = "#8a877b";
export const STORE_KEY = "italia-plancia.grafico";   // "aperto" | "chiuso"
const NAMES = { [OTHER]: "altre potenze", [NODATA]: "senza dato nella fonte" };

// Data sotto il punto x di un grafico largo width che mostra la finestra win = [t0, t1].
export function xToT(x, width, win) {
  return win[0] + (x / width) * (win[1] - win[0]);
}

// Indici degli istanti da disegnare nella finestra: quelli dentro più uno per parte, se c'è.
function span(t, win) {
  let a = 0, b = t.length - 1;
  while (a < b && t[a + 1] <= win[0]) a++;
  while (b > a && t[b - 1] >= win[1]) b--;
  return [a, b];
}

// Le aree in ordine dal basso: [{power, points: [[x, y0, y1], …]}], una per potenza di shares.powers,
// poi OTHER e NODATA. y cresce verso il basso: y0 è la base dell'area, y1 la cima, e ogni area poggia
// sulla precedente (la prima su height, l'ultima arriva a 0).
export function layout(shares, width, height, win) {
  const [a, b] = span(shares.t, win);
  const rows = [...shares.share.map((row, j) => [shares.powers[j], row]), [OTHER, shares.other], [NODATA, shares.nodata]];
  const scale = width / (win[1] - win[0]);
  const out = rows.map(([power]) => ({ power, points: [] }));
  for (let k = a; k <= b; k++) {
    const x = (shares.t[k] - win[0]) * scale;
    let y = height;
    rows.forEach(([, row], j) => {
      const top = y - row[k] * height;
      out[j].points.push([x, y, top]);
      y = top;
    });
  }
  return out;
}

// Stato di ogni potenza a ogni istante, dalle corse [stato, quanti, …] di shares.state (0: nessuno stato
// o più d'uno); sciolto una volta per shares.
const unrolled = new WeakMap();
function statesOf(shares) {
  if (!unrolled.has(shares)) {
    unrolled.set(shares, (shares.state ?? []).map(flat => {
      const out = [];
      for (let k = 0; k < flat.length; k += 2) for (let n = 0; n < flat[k + 1]; n++) out.push(flat[k]);
      return out;
    }));
  }
  return unrolled.get(shares);
}

// Che cosa sta sotto il punto (x, y) del grafico: la data t sotto x (quella a cui porta il clic) e, all'istante
// campionato più vicino, l'area che contiene y. {power (identificativo, OTHER o NODATA), t, share, state (lo
// stato della potenza a quell'istante, 0 se nessuno o più d'uno)}; null fuori dalle aree.
export function hit(shares, width, height, win, x, y) {
  const at = xToT(Math.min(Math.max(x, 0), width), width, win), t = shares.t;
  let k = 0;
  for (let i = 1; i < t.length; i++) if (Math.abs(t[i] - at) < Math.abs(t[k] - at)) k = i;
  const f = (height - y) / height;
  let cum = 0;
  const named = statesOf(shares);
  const rows = [...shares.share.map((row, j) => [shares.powers[j], row, named[j]]), [OTHER, shares.other], [NODATA, shares.nodata]];
  for (const [power, row, st] of rows) {
    if (row[k] > 0 && f >= cum && f < cum + row[k]) return { power, t: at, share: row[k], state: st?.[k] ?? 0 };
    cum += row[k];
  }
  return null;
}

// Testo del riquadro: nome dello stato di quell'istante come in states.json (della potenza se non ne ha
// uno solo), anno sotto il puntatore, quota con un decimale.
export function tipText(h, states) {
  const state = h.state > 0 ? states.states.find(s => s.id === h.state)?.name : null;
  const name = NAMES[h.power] ?? state ?? states.powers.find(p => p.id === h.power)?.name ?? "";
  return `${name}\n${yearLabel(h.t)}\n${percent(h.share)}`;
}

// Aperto o chiuso all'avvio: la scelta ricordata ("aperto" | "chiuso") prevale; senza, chiuso quando il
// tocco è l'input principale (telefono), aperto altrimenti.
export function initialOpen(stored, touch) {
  if (stored === "aperto") return true;
  if (stored === "chiuso") return false;
  return !touch;
}

// root = #chart, con #chart-toggle, .chart-missing e .chart-plot (canvas, .chart-now, .chart-tip). shares
// può essere null: allora si chiede con handlers.load() alla prima apertura.
export function createChart(root, shares, states, handlers = {}) {
  const toggle = root.querySelector("#chart-toggle");
  const plot = root.querySelector(".chart-plot");
  const canvas = plot.querySelector("canvas");
  const now = plot.querySelector(".chart-now");
  const tip = plot.querySelector(".chart-tip");
  const missing = root.querySelector(".chart-missing");
  const ctx = canvas.getContext("2d");
  const colors = new Map(states.powers.map(p => [p.id, p.color]));
  let win = [0, 1], t = 0, open = false, size = [0, 0];
  let draws = 0;                     // aree disegnate, per le prove
  let loading = null;                // richiesta di shares.json in corso

  function draw() {
    const r = canvas.getBoundingClientRect();
    size = [r.width, r.height];
    if (!open || !shares || r.width <= 0 || r.height <= 0) return;
    const dpr = devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    draws++;
    for (const area of layout(shares, r.width, r.height, win)) {
      if (area.power === NODATA) continue;
      const pts = area.points;
      if (pts.every(p => p[1] - p[2] < 1e-6)) continue;
      ctx.beginPath();
      pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[2]) : ctx.moveTo(p[0], p[2])));
      for (let k = pts.length - 1; k >= 0; k--) ctx.lineTo(pts[k][0], pts[k][1]);
      ctx.closePath();
      ctx.fillStyle = area.power === OTHER ? OTHER_COLOR : colors.get(area.power);
      ctx.fill();
    }
    placeNow();
  }

  function placeNow() {
    const f = (t - win[0]) / (win[1] - win[0]);
    now.hidden = f < 0 || f > 1;
    now.style.left = `${(f * 100).toFixed(3)}%`;
  }

  new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect();
    if (r.width !== size[0] || r.height !== size[1]) draw();
  }).observe(canvas);

  const local = e => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r.width, r.height];
  };
  // Ultimo punto del puntatore (x locale, fino al decimo di pixel): il clic che segue, i cui numeri il
  // browser arrotonda al pixel, porta alla data di quel punto, la stessa del riquadro.
  let lastX = null;
  canvas.addEventListener("pointerdown", e => { lastX = local(e)[0]; });
  canvas.addEventListener("pointermove", e => {
    lastX = local(e)[0];
    if (!shares) return;
    const [x, y, w, h] = local(e);
    const found = hit(shares, w, h, win, x, y);
    tip.hidden = !found;
    if (!found) return;
    tip.textContent = tipText(found, states);
    tip.style.left = `${Math.min(Math.max(x, 0), w)}px`;
    tip.classList.toggle("flip", x > w / 2);
  });
  canvas.addEventListener("pointerleave", () => { tip.hidden = true; lastX = null; });
  // Il clic porta alla stessa data che il riquadro scrive.
  canvas.addEventListener("click", e => {
    let [x, , w] = local(e);
    if (lastX !== null && Math.abs(lastX - x) <= 1) x = lastX;
    handlers.seek?.(xToT(Math.min(Math.max(x, 0), w), w, win));
  });
  toggle.addEventListener("click", () => {
    setOpen(!open);
    handlers.toggle?.(open);
  });

  // Data corrente: sposta solo la riga.
  function setTime(value) {
    t = value;
    placeNow();
  }

  // Finestra della linea del tempo: le aree si ridisegnano.
  function setWindow(w) {
    if (w[0] === win[0] && w[1] === win[1]) return;
    win = [w[0], w[1]];
    draw();
  }

  function show(on) {
    open = on;
    root.classList.toggle("closed", !open);
    toggle.setAttribute("aria-expanded", String(open));
    plot.hidden = !open;
    if (!open) tip.hidden = true;
    draw();
  }

  // Aperto o chiuso. Alla prima apertura senza dati li chiede: se non arrivano resta chiuso con la riga
  // che lo dice.
  function setOpen(on) {
    show(!!on);
    if (!open || shares || loading) return;
    missing.hidden = true;
    loading = Promise.resolve().then(() => handlers.load()).then(data => {
      shares = data;
      draw();
    }, e => {
      missing.hidden = false;
      show(false);
      handlers.failed?.(e);
    }).finally(() => { loading = null; });
  }

  return { setTime, setWindow, setOpen,
    stats: () => ({ draws, window: win, open, loaded: !!shares, missing: !missing.hidden }) };
}
