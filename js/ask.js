// Interrogare la plancia: riquadro della tessera sotto il puntatore, clic sulla plancia (scheda
// della battaglia, della meraviglia o del luogo) e su un modello, scheda del personaggio, scheda del luogo con chi ha governato la tessera e le battaglie
// vicine, ricerca del comune, delle opere e delle persone. Tessera e segnalino sotto il puntatore li trovano le funzioni pick
// che arrivano da main (raggio della camera → suolo → tessera; raggio → segnalino; raggio → modello).
import { makeSearch } from "./search.js";
import { yearLabel } from "./time.js";
import { wonderYear } from "./marvels.js";
import { displayName, lifeSpan } from "./people.js";
import { ABROAD, NEAR_KM, comuneLine, createSearch, createTip, founding, periodRows, tileLines } from "./cards.js";

const CLICK_PX = 5;     // oltre, è un trascinamento e non un clic
const PIN_PX = { mouse: 3, touch: 10 };   // margine attorno a un segnalino sulle tessere di un'opera
const NEWS_KM = 220;    // un clic sulla notizia avvicina la camera a questa distanza (se è più lontana)
const SEARCH_KM = 160;  // la ricerca porta la camera sul comune, almeno a questa distanza

// Voce della ricerca per l'opera w di wonders.json: «<nome> · meraviglia, <anno>», con l'anno come l'etichetta della plancia.
export function wonderEntry(w) {
  return { kind: "w", id: w.id, name: w.name, label: `${w.name} · meraviglia, ${wonderYear(w)}` };
}

// Voce della ricerca per la persona p di people.json fra le persone di all: il nome cercato è displayName (gli omonimi con
// gli anni fra parentesi), l'etichetta «<nome con la prima lettera maiuscola> · <anni di vita>», senza ripetere gli anni.
export function personEntry(p, all) {
  return { kind: "h", id: p.q, name: displayName(p, all), label: `${displayName(p)} · ${lifeSpan(p)}` };
}

// deps = {data, wonders, spots, wonderTiles, timeline, battles, all, cards, view, canvas, tileAt, pick: {hex(x, y), marker(x, y, px)},
// now, missing, lens, loadChunk, log, choose: {wonder(id), person(q)}}: wonders = le meraviglie dell'arco in ordine di anno, lo
// stesso elenco del pannello «Meraviglie»; spots = Map dall'id di un'opera al posto del suo modello (wonders.spots); wonderTiles =
// Map dall'id di un'opera all'insieme delle sue tessere; pick.hex = tessera sotto un punto della finestra; pick.marker = battaglia
// del segnalino vicino a quel punto o, con px, toccato entro px pixel; battles = indice delle battaglie dell'arco, all = di tutte;
// tileAt(x, z) = tessera di un punto della plancia, −1 se non c'è; cards = createCards; now() = data mostrata;
// missing() = il tratto della data mostrata non è arrivato perché la sua richiesta è fallita; lens() = lente mostrata (con «contese» il riquadro dice anche
// le battaglie entro il raggio di contested.json); loadChunk(file) = richiesta del tratto, che lo
// aggiunge a timeline; log(errore) = scrive l'errore in console; claim() = vero se il clic sulla plancia lo prende
// qualcun altro (il quiz), che allora non apre schede; quiet() = vero mentre il riquadro
// non si deve mostrare (una domanda del quiz in attesa di risposta); choose.wonder(id) = scelta di un'opera
// nella ricerca (porta la plancia al suo luogo e al suo anno); choose.person(q) = scelta di una persona nella ricerca
// (regola del clic del pannello «Personaggi»).
// Una meraviglia conta su tutte le sue tessere (quella del punto, quella dove poggia il modello, quelle col centro sotto la sua
// impronta) dall'anno di costruzione (data mostrata ≥ t della meraviglia), anche
// negli anni in cui non c'era più: prima la tessera si comporta come le altre.
// Le schede aperte da un gesto del visitatore prendono il fuoco; quella dell'indirizzo no.
// La scheda del luogo di una città (la sua tessera, o la tessera del comune che ha il suo nome, dove porta la
// ricerca) apre con la sua fondazione, se la voce ne dà l'anno.
// La ricerca trova i comuni, le opere dell'arco e le persone di people.json: un comune apre la scheda del luogo, un'opera
// chiama choose.wonder, una persona choose.person.
export function createAsk({ data, wonders, spots, wonderTiles, timeline, battles, all, cards, view, canvas, tileAt, pick, now, missing, lens, loadChunk, log,
  claim = () => false, quiet = () => false, choose }) {
  const { board, places, states, index, contested } = data;
  const byQ = new Map(data.battles.map(b => [b.q, b]));
  const wonderById = new Map(wonders.map(w => [w.id, w]));
  const personByQ = new Map(data.people.map(p => [p.q, p]));
  // Opere per tessera, in ordine di anno: ogni opera risponde da tutte le sue tessere (wonderTiles).
  const wondersByHex = new Map();
  for (const w of wonders) for (const i of wonderTiles.get(w.id)) wondersByHex.set(i, [...(wondersByHex.get(i) ?? []), w]);
  // Le opere della tessera i già costruite alla data mostrata (anche quelle perdute a quella data), in ordine di anno.
  const wondersAt = i => (wondersByHex.get(i) ?? []).filter(w => w.t <= now());
  // La meraviglia id già costruita alla data mostrata, altrimenti null.
  const builtWonder = id => { const w = wonderById.get(id); return w && w.t <= now() ? w : null; };
  // Città per tessera: quella della città e quella del comune col suo nome (la prima città vince).
  const cityByName = new Map(data.cities.map(c => [c.name, c]));
  const cityByHex = new Map();
  for (const c of data.cities) if (!cityByHex.has(c.hex)) cityByHex.set(c.hex, c);
  for (const c of places.comuni) {
    const city = cityByName.get(c[0]);
    if (city && c[3] >= 0 && !cityByHex.has(c[3])) cityByHex.set(c[3], city);
  }
  const tip = createTip(document.getElementById("tip"));
  const query = makeSearch(places.comuni, places.province,
    [...wonders.map(wonderEntry), ...data.people.map(p => personEntry(p, data.people))]);
  const search = createSearch(document.getElementById("find"), {
    query, choose: r => (r.kind === "w" ? choose.wonder(r.id) : r.kind === "h" ? choose.person(r.id) : openComune(r.i)),
  });
  const valid = i => Number.isInteger(i) && i >= 0 && i < board.n;

  // Stato e origine della tessera i alla data mostrata, null se il tratto non è ancora arrivato.
  function owner(i) {
    const t = now();
    if (!timeline.has(t)) return null;
    const o = timeline.ownersAt(t);
    return { state: o.state[i], origin: o.origin[i] };
  }

  function lines(i) {
    if (!valid(i)) return [];
    return tileLines(i, { board, places, states, t: now(), owner: owner(i), missing: missing(),
                          battles: battles.atHex(i).length, wonders: wondersAt(i),
                          contested: lens() === "contese" && i < board.italy ? { km: contested.radius, n: contested.count[i] } : null });
  }

  // Scheda della battaglia b, con le altre della stessa tessera da scorrere (una navale sta da sola)
  // e le meraviglie della tessera.
  function openBattle(b, focus = true) {
    if (!b) return cards.hide();
    const ix = battles.atHex(b.hex).includes(b) ? battles : all;
    const list = b.hex >= 0 ? ix.atHex(b.hex) : [b];
    cards.showBattle(list, list.indexOf(b), focus, b.hex >= 0 ? wondersAt(b.hex) : []);
  }

  // Riga del luogo di oggi della meraviglia w (il suo comune), null se il comune manca.
  function wonderPlace(w) {
    const c = places.comuni[w.comune];
    const p = c && places.province[c[2]];
    return c ? `Oggi nel comune di ${c[0]}${p ? ` (${p[0]})` : ""}` : null;
  }

  // Scheda della meraviglia w, già costruita: le opere del suo gruppo (spots) già costruite alla data mostrata, aperta su w.
  function openWonder(w, focus = true) {
    if (!w) return cards.hide();
    const { group } = spots.get(w.id), list = wonders.filter(o => spots.get(o.id).group === group && o.t <= now());
    cards.showWonders(list.map(o => ({ w: o, place: wonderPlace(o) })), list.indexOf(w), focus);
  }

  // Clic su una notizia della meraviglia: la camera va sul suo modello e si apre la scheda.
  function goToWonder(w) {
    if (!w) return;
    view.flyTo(spots.get(w.id).x, spots.get(w.id).z, Math.min(NEWS_KM, view.view().dist));
    openWonder(w);
  }

  // Clic sulla notizia della fondazione: la camera va sulla città e si apre la scheda del luogo della sua tessera.
  function goToCity(c) {
    if (!c || !valid(c.hex)) return;
    view.flyTo(c.x, c.z, Math.min(NEWS_KM, view.view().dist));
    openTile(c.hex);
  }

  // Clic su una notizia: la camera va sulla battaglia e si apre la scheda.
  function goToBattle(b) {
    if (!b) return;
    openBattle(b);
  }

  // Clic su una tessera: se ha battaglie, la scheda di quella con la data più vicina a t (con le
  // altre da scorrere e, in fondo, le meraviglie); altrimenti la scheda della prima meraviglia in
  // ordine di anno, se ce ne sono, o quella del luogo.
  function click(i) {
    if (!valid(i)) return cards.hide();
    const list = battles.atHex(i);
    const wonders = wondersAt(i);
    if (!list.length) return wonders.length ? openWonder(wonders[0]) : openTile(i);
    const t = now();
    let at = 0;
    list.forEach((b, k) => { if (Math.abs(b.t - t) < Math.abs(list[at].t - t)) at = k; });
    cards.showBattle(list, at, true, wonders);
  }

  // Scheda del luogo al centro della tessera i.
  const openTile = i => openPlace("t", [board.x[i], board.z[i]]);

  // Tessera del luogo: del punto id = [x, z] (kind "t") o del comune id (kind "c").
  const placeTile = (kind, id) => (kind === "c" ? places.comuni[id]?.[3] : tileAt(...id));

  // Scheda del luogo, kind e id come in placeTile. La storia copre tutto l'arco: se manca un tratto la scheda scrive «carico la storia…», chiede i
  // tratti mancanti e si completa all'arrivo, se nel frattempo è ancora aperta.
  let opening = 0;
  function openPlace(kind, id, focus = true) {
    const i = placeTile(kind, id);
    if (!valid(i)) return cards.hide();
    const x = board.x[i], z = board.z[i];
    const head = comuneLine(kind === "c" ? id : board.com[i], places) ?? ABROAD;
    const nearby = battles.near(x, z, NEAR_KM).sort((a, b) => a.t - b.t);
    const model = { kind, id, x, z, head, nearby, history: null, error: false, founded: founding(cityByHex.get(i)) };
    const ready = timeline.historyOf(i);
    if (ready) return cards.showPlace({ ...model, history: periodRows(ready, states) }, focus);
    cards.showPlace(model, focus);
    const token = ++opening;
    const still = () => {
      const c = cards.current();
      return token === opening && c !== null && c.kind === kind && c.id === id;
    };
    Promise.all(index.map(e => loadChunk(e.file))).then(() => {
      if (still()) cards.showPlace({ ...model, history: periodRows(timeline.historyOf(i), states) }, false);
    }, e => {
      log(e);
      if (still()) cards.showPlace({ ...model, error: true }, false);
    });
  }

  // Scheda del personaggio q di people.json, con le sue battaglie comandate che stanno in battles.json, in ordine di
  // data; tempo e camera restano dove sono. Vero se si è aperta; una q che non è fra le persone non apre nulla.
  function openPerson(q, focus = true) {
    const p = personByQ.get(q);
    if (!p) return false;
    cards.showPerson(p, p.battles.map(b => byQ.get(b)).filter(Boolean), focus);
    return true;
  }

  // Scheda dell'indirizzo ({kind, id} di urlstate): h personaggio q, b battaglia q, w meraviglia, t punto, c comune di
  // places.json. Vero se si è aperta; una scheda che punta a qualcosa che non c'è si ignora, come la
  // scheda di una meraviglia prima del suo anno.
  function openCard(c) {
    if (c?.kind === "h") return openPerson(c.id, false);
    if (c?.kind === "w") {
      const w = builtWonder(c.id);
      if (w) openWonder(w, false);
      return !!w;
    }
    if (c?.kind === "b") {
      const b = byQ.get(c.id);
      if (b) openBattle(b, false);
      return !!b;
    }
    if (!c || !valid(placeTile(c.kind, c.id))) return false;
    openPlace(c.kind, c.id, false);
    return true;
  }

  // Comune scelto nella ricerca: la camera va sulla sua tessera e si apre la sua scheda.
  function openComune(c) {
    const i = places.comuni[c]?.[3];
    if (!valid(i)) return;
    view.flyTo(board.x[i], board.z[i], Math.min(SEARCH_KM, view.view().dist), { now: true });
    openPlace("c", c);
  }

  // Riquadro: tessera sotto il mouse, fermo o in movimento senza tasti premuti; nessuno sul mare,
  // durante un trascinamento o al tocco. Mentre il mouse è fermo si rifà quando cambia l'anno
  // mostrato, arriva il tratto o cambia la lente, non a ogni passo del tempo.
  let hovered = -1, at = null, shownFor = null;
  const tipKey = () => {
    const t = now();
    return `${hovered}|${yearLabel(t)}|${timeline.has(t)}|${missing()}|${lens()}`;
  };
  function showTip() {
    if (hovered < 0 || !at) return tip.hide();
    shownFor = tipKey();
    tip.show(lines(hovered), at[0], at[1], board.com[hovered] >= 0);
  }
  function refresh() {
    if (quiet()) return leave();
    if (hovered >= 0 && tipKey() !== shownFor) showTip();
  }
  function leave() {
    hovered = -1;
    at = null;
    tip.hide();
  }

  let pressed = null;
  canvas.addEventListener("pointerdown", e => {
    if (e.button === 0) pressed = { x: e.clientX, y: e.clientY, touch: e.pointerType === "touch" };
    leave();
  });
  canvas.addEventListener("pointercancel", () => { pressed = null; });
  // La scheda si apre al clic, non al rilascio: col tocco il browser manda il clic dopo il rilascio
  // all'elemento che in quel momento sta sotto il dito, e una scheda aperta al rilascio lo
  // riceverebbe (per esempio una battaglia della scheda del luogo, aperta senza volerlo).
  canvas.addEventListener("click", e => {
    if (e.button !== 0 || !pressed) return;
    const moved = Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y), { touch } = pressed;
    pressed = null;
    if (moved > CLICK_PX || claim()) return;
    // Un segnalino sotto il puntatore apre la sua battaglia; su una tessera con più battaglie,
    // come il clic sulla tessera, quella con la data più vicina a t. Sulla tessera di un'opera il segnalino va toccato
    // (con PIN_PX pixel di margine), altrove basta passargli vicino.
    const i = pick.hex(e.clientX, e.clientY);
    const q = pick.marker(e.clientX, e.clientY, wondersAt(i).length ? PIN_PX[touch ? "touch" : "mouse"] : null);
    if (q) {
      const b = byQ.get(q);
      return b.hex >= 0 ? click(b.hex) : openBattle(b);
    }
    if (i >= 0) click(i);
  });
  canvas.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || e.buttons || quiet()) return leave();
    at = [e.clientX, e.clientY];
    hovered = pick.hex(e.clientX, e.clientY);
    showTip();
  });
  canvas.addEventListener("pointerleave", leave);

  // Il tempo è tornato prima dell'anno di una meraviglia: sparisce dalla scheda aperta (dall'elenco della scheda della
  // meraviglia, che si chiude se mostrava lei, o da «Qui sorge anche» della scheda della battaglia).
  function dropUnbuilt() {
    cards.dropWonder(w => w.t <= now());
  }

  return {
    hover: i => lines(i).join("\n"),
    click,
    openBattle,
    openCard,
    openPerson,
    openQ: q => openBattle(byQ.get(q)),
    goToQ: q => goToBattle(byQ.get(q)),
    // «Qui sorge anche» e le notizie: una meraviglia non ancora costruita alla data mostrata non si
    // apre e la scheda aperta resta com'è.
    openW: id => { const w = builtWonder(id); if (w) openWonder(w); },
    goToW: id => goToWonder(builtWonder(id)),
    goToCity: name => goToCity(cityByName.get(name)),
    dropUnbuilt,
    search: text => Promise.resolve(search.type(text)),
    refresh,
  };
}
