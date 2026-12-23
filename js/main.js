// Composizione della pagina: dati, scena, terreno, strato politico con le città che nascono, battaglie,
// meraviglie, interfaccia (tempo, ere, legenda, notizie), lenti, schede e ricerca (ask.js, pick.js),
// scorrere del tempo, tratti dei territori a richiesta, grafico delle potenze sopra la linea del tempo,
// campagne (campaign.js), pannello delle meraviglie (marvels.js), pannello dei personaggi (people.js), scheda del
// personaggio coi segni della sua vita sulla plancia (lifefx.js) e sulla linea del tempo, vista nell'indirizzo, resa automatica, suono della battaglia scelta, ciclo di
// disegno e window.app.
// Con ?capture il ciclo non parte e la pagina avanza solo con app.tick (prove senza scheda grafica).
import * as THREE from "three";
import { chunk, dataFolder, handSources, load, overlaps, prefetch as prefetchAround, shares as loadShares, url } from "./data.js";
import { makeGrid } from "./hexgrid.js";
import { createScene } from "./scene.js";
import { createTerrain, SEA_Y, SWATCHES, TILE_H } from "./terrain.js";
import { Timeline, shares } from "./territories.js";
import { createPolitics, LABEL_Y } from "./politics.js";
import { createHud, isPhone } from "./hud.js";
import { SPEEDS, advance, eraAt, yearLabel } from "./time.js";
import { BattleIndex, stage } from "./battles.js";
import { createBattleFx, NEUTRAL } from "./battlefx.js";
import { CLASSES, COVERS, createCards, placeLine, sideColors, sourceLink } from "./cards.js";
import { DEFAULT_LENS, lensName } from "./lenses.js";
import { createAsk } from "./ask.js";
import { createPick } from "./pick.js";
import { decode, encode } from "./urlstate.js";
import { createQuality } from "./quality.js";
import { createSound } from "./sound.js";
import { STORE_KEY as CHART_KEY, createChart, initialOpen } from "./chart.js";
import { createWonders, MEDIUM_KM } from "./wonders.js";
import { createMarvelPanel } from "./marvels.js";
import { createPeoplePanel, target } from "./people.js";
import { CATEGORY_EMBLEMS } from "./emblems.js";
import { HOLD_MS, createCampaignPanel, neighbor, reached, startTime, steps as campaignSteps, trail } from "./campaign.js";
import { createQuizPanel, freshRound, judge, linkTo, makeRng, makeRound } from "./quiz.js";
import { createLifeMarks } from "./lifefx.js";
import { atHome } from "./home.js";

const capture = new URLSearchParams(location.search).has("capture");
const LIT = 48;          // un pixel è acceso se un canale supera questo valore (lo sfondo arriva a 34)
const MAX_FRAME_MS = 100;
const BANNER_MS = 3000;   // il cartiglio della nuova era resta 3 secondi
const LEAD_S = 8;         // mentre il tempo scorre, si caricano i tratti che servono entro 8 secondi
const START_SPEED = 1;    // ×4: 2 anni al secondo
const MAX_SCENES = 3;     // scene complete in corso insieme, al massimo
const FLASH_FROM = 10;    // anni al secondo: da qui la scena si riduce a lampo e anello
const NEWS_MAX = 30;
const CAMPAIGN_KM = 220;  // la camera che segue una campagna si avvicina almeno a questa distanza
const WINDOW_PAD = 0.05;  // entrando, la linea del tempo mostra gli anni della campagna più il 5% per parte
const RETRY_MS = 3000;    // un tratto la cui richiesta è fallita si richiede con un salto solo dopo 3 secondi
const URL_MS = 300;       // l'indirizzo si aggiorna 300 ms dopo l'ultimo cambiamento della vista
const QUIZ_KM = 220;      // dopo una risposta la camera si avvicina al luogo almeno a questa distanza
// punti occupati dalle figure intorno al punto della battaglia, in pixel: con la scheda aperta devono restare scoperti
const FIGURES_PX = [[0, 0], [-76, 0], [76, 0], [0, -58], [0, 30]];
const PERSON_KM = 220;    // una battaglia scelta nella scheda di un personaggio avvicina la camera almeno a tanto
const SEEN_KEY = "italia-plancia.quiz-viste";   // sessionStorage: chiavi delle domande già poste nella visita
const NOTICE = "Una parte dei territori non si è caricata: per riprovare cambia la data o avvia il tempo";
const HALTED = "La plancia si è fermata per un errore: ricarica la pagina";

// Un tratto dei territori che non è arrivato (rete, risposta del server, JSON illeggibile) o che è
// arrivato ma non entra nella linea del tempo (non corrisponde all'indice): all'avvio non è un
// guasto, la plancia si apre con l'avviso. cause = l'errore originale.
class ChunkError extends Error {}

// Sul telefono la pagina ha la sua disposizione già mentre arrivano i dati.
document.documentElement.classList.toggle("phone", isPhone());

function hasWebgl2() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

async function start(app) {
  const data = await load(dataFolder(location.search, location.href));
  const { board, index, meta, states, cities, eras } = data;
  const grid = makeGrid(board);
  const range = [index[0].from, index[index.length - 1].to];
  const canvas = document.getElementById("board");
  const view = createScene(canvas, { capture, bounds: board.bounds });
  const home = view.view();                            // vista d'apertura senza link: tutta la plancia
  const mare = await new THREE.TextureLoader().loadAsync(url("mare.png"));
  mare.flipY = false;
  mare.colorSpace = THREE.NoColorSpace;
  const terrain = createTerrain(view.scene, board, grid, mare);
  const politics = createPolitics(view, grid, board, states, cities, terrain, data.contested,
    () => [...hud.boxes(), fx.heldBox()].filter(Boolean));
  const battles = new BattleIndex(data.battles.filter(b => b.t >= range[0] && b.t <= range[1]));
  const all = new BattleIndex(data.battles);           // anche quelle fuori dall'arco, per clickBattle
  // Soldatini nei colori delle potenze dei due schieramenti, neutri dove la potenza manca.
  const teams = b => sideColors(b, states, NEUTRAL);
  const fx = createBattleFx(view.scene, grid, terrain.top, SEA_Y, teams);
  // Colori delle potenze per le prove, per identificativo; nella plancia di prova anche coi nomi
  // che meta.json dà alle potenze dei contendenti (A, B).
  const powerColors = Object.fromEntries(states.powers.map(p => [p.id, p.color.toLowerCase()]));
  for (const [key, id] of Object.entries(meta?.powerKeys ?? {})) powerColors[key] = powerColors[id];
  for (const b of battles.list) fx.addMarker(b);
  // Meraviglie dell'arco in ordine di anno: il modello sulla tessera e la notizia dal loro anno.
  const wonderList = data.wonders.filter(w => w.t >= range[0] && w.t <= range[1]).sort((a, b) => a.t - b.t);
  // Dall'anno della prima opera della tessera ogni meraviglia ha il suo posto: lì il terreno non ha alture, vette,
  // alberi né campi, e i cartigli che coprirebbero i modelli stanno sopra di loro (alzati da più tessere, sopra la più
  // alta); prima di quell'anno la tessera e i cartigli sono com'erano.
  const lifts = new Map(), raised = new Map();   // tessera -> [{k, y}]; città -> (tessera -> y)
  const wfx = createWonders(view.scene, grid, terrain.top, wonderList, cities, terrain.relief, (hex, on) => {
    terrain.setCleared(hex, on);
    for (const { k, y } of lifts.get(hex) ?? []) {
      if (!raised.has(k)) raised.set(k, new Map());
      if (on) raised.get(k).set(hex, y); else raised.get(k).delete(hex);
      politics.liftLabel(k, Math.max(LABEL_Y, ...raised.get(k).values()));
    }
  });
  const hexOf = new Map(wonderList.map(w => [w.id, w.hex]));
  for (const s of wfx.spots()) terrain.reserve(hexOf.get(s.id), s.x, s.z, s.r);
  for (const l of wfx.labelLifts()) lifts.set(l.hex, [...(lifts.get(l.hex) ?? []), l]);
  // Città fondate dentro l'arco, in ordine di fondazione: la notizia dal loro anno. Quelle fondate prima
  // dell'arco o senza anno nella voce ci sono dall'inizio, senza notizia.
  const foundedList = cities.filter(c => typeof c.t0 === "number" && c.t0 >= range[0] && c.t0 <= range[1])
    .sort((a, b) => a.t0 - b.t0);
  let card = null, urlTimer = 0;
  let autoCard = false;              // vero mentre il play che segue la campagna apre la scheda della battaglia
  const byQ = new Map(data.battles.map(b => [b.q, b]));
  // Personaggi: con la scheda di una persona aperta, i segni di nascita e morte sulla plancia e la fascia della vita
  // sulla linea del tempo; con un'altra scheda, o senza, spariscono. Il tempo che scorre non chiude la scheda.
  const personByQ = new Map(data.people.map(p => [p.q, p]));
  const lifeMarks = createLifeMarks(view.scene, grid, terrain.top);
  let life = null;                   // {from, to} della persona della scheda aperta, o null
  let storage = null;
  try { storage = localStorage; } catch { /* senza memoria le scelte valgono per questa visita */ }
  const sound = createSound({ storage });
  // Con la scheda di una battaglia aperta, il segno sta sul suo punto, qualunque sia la data
  // mostrata; altrimenti è spento. Una battaglia scelta dal visitatore ha anche il suo suono.
  const cards = createCards(document.getElementById("card"), {
    place: b => placeLine(b, data.places),
    colors: teams,
    battle: q => ask.openQ(q),
    wonder: id => ask.openW(id),
    goBattle: q => report(goBattle(q)),
    people: data.people,
    // comandante della scheda della battaglia fra i personaggi: la sua scheda, tempo e camera fermi; durante il quiz i
    // comandanti restano testo
    person: q => { if (!quiz) ask.openPerson(q); },
    locked: () => !!quiz,
    change: (c, byVisitor) => {
      card = c;
      if (c) setInvite(false);
      // la scheda aperta dal visitatore prende il posto dell'elenco delle campagne, delle meraviglie o dei personaggi;
      // quelle che apre da solo il play che segue la campagna lo lasciano aperto
      if (c && !autoCard) for (const k of ["campaigns", "marvels", "people"]) hud.closePanel(k);
      const b = c?.kind === "b" ? byQ.get(c.id) ?? null : null;
      fx.setCamera(view.camera, view.view().dist, innerHeight);
      fx.mark(b);
      hud.setBattle(!!b && !quiz);
      if (b && !quiz && !following() && !inSight(b)) lookAt(b, view.view().dist);
      if (b && byVisitor) sound.play(b.style);
      const person = c?.kind === "h" ? personByQ.get(c.id) ?? null : null;
      life = person && { from: person.born.t, to: person.died.t };
      hud.setLife(life);
      lifeMarks.setCamera(view.camera, innerHeight);
      lifeMarks.show(person);
      touchUrl();
    },
  });
  let dragResume = false;            // stato di play da riprendere alla fine di un trascinamento
  let chart = null;                  // grafico delle potenze: segue la finestra della linea del tempo
  const hud = createHud(document.getElementById("hud"), {
    highlight: power => setHighlight(highlight === power ? null : power),
    play: () => setPlaying(!playing),
    cycleSpeed: () => setSpeed((speed + 1) % SPEEDS.length),
    stepSpeed: d => setSpeed(speed + d),
    jump: dir => report(jumpBattle(dir)),
    openBattle: q => ask.goToQ(q),
    openWonder: id => ask.goToW(id),
    openCity: name => ask.goToCity(name),
    quality: choice => setQuality(choice),
    sound: () => setSound(!sound.on()),
    panel: name => {
      setInvite(false);
      if (name === "marvels") marvels.show(era?.name ?? null);
      if (name === "people") peoplePanel.show(era?.name ?? null);
    },
    quiz: () => (quiz ? exitQuiz() : report(startQuiz())),
    lens: name => setLens(name),
    window: win => chart?.setWindow(win),
    seek(value, phase) {
      if (phase === "start") { dragResume = playing; setPlaying(false); }
      setInvite(false);
      report(goTo(value));
      if (phase === "end" && dragResume) setPlaying(t < range[1]);
    },
  });
  hud.setTimeline(range, eras, battles.list.map(b => b.t));
  // Pannello «Meraviglie»: una voce scelta porta la plancia all'opera (chooseWonder); l'era evidenziata segue quella
  // della plancia (goTo).
  const wonderById = new Map(wonderList.map(w => [w.id, w]));
  const marvels = createMarvelPanel(document.getElementById("hud"), wonderList, eras, data.places, {
    choose: id => report(chooseWonder(id)),
  });
  // Pannello «Personaggi»: una voce scelta porta la plancia al personaggio (choosePerson); ere secondo la metà vita;
  // l'era evidenziata segue quella della plancia (goTo).
  const peoplePanel = createPeoplePanel(document.getElementById("hud"), data.people, eras, {
    choose: q => report(choosePerson(q)),
    emblem: k => CATEGORY_EMBLEMS[k],
  });
  // Grafico delle potenze: aperto o chiuso secondo la scelta ricordata; senza, chiuso dove il tocco è
  // l'input principale. shares.json arriva alla prima apertura; se non arriva il grafico resta chiuso e
  // l'errore va in console. Un clic porta a quell'anno come un clic sulla linea del tempo.
  chart = createChart(document.getElementById("chart"), null, states, {
    load: loadShares,
    failed: e => console.error(e),
    seek: value => { if (quiz) return; setInvite(false); report(goTo(value)); },
    toggle: on => { try { storage?.setItem(CHART_KEY, on ? "aperto" : "chiuso"); } catch { /* resta per questa visita */ } },
  });
  let storedChart = null;
  try { storedChart = storage?.getItem(CHART_KEY) ?? null; } catch { /* nessuna scelta ricordata */ }
  chart.setWindow(hud.window());
  chart.setOpen(initialOpen(storedChart, matchMedia("(pointer: coarse)").matches));
  // Legenda della lente «Rilievo»: le classi con l'altezza della tessera, le coperture e il lago coi
  // colori del terreno.
  hud.setRelief(CLASSES.map((name, k) => ({ name, h: TILE_H[k] })),
    [...COVERS.map((name, k) => ({ name, color: SWATCHES.cover[k] })), { name: "lago", color: SWATCHES.lake }]);
  const timeline = new Timeline(index, board.n);
  const italy = Uint8Array.from(board.com, c => (c >= 0 ? 1 : 0));   // tessere dell'Italia di oggi

  let quality = 2, clockMs = 0, t = range[0], highlight = null;
  let playing = false, speed = START_SPEED, era = null, banner = null, bannerUntil = 0;
  let lens = DEFAULT_LENS;           // lente della plancia (lenses.LENSES); resta mentre il tempo scorre
  let shownT = null;                 // data di cui la plancia mostra la tinta, null se senza tinta
  let shown = null;                  // stato per tessera dell'ultima tinta mostrata (per il lampeggio)
  let legend = { rows: [], nodata: 0 };
  // Campagna in corso: null, oppure {c, steps, next, following, hold}. next = indice del passo che il play
  // deve ancora raggiungere; hold = clockMs fino a cui il play resta sulla battaglia raggiunta; following: la
  // camera segue la campagna (si ferma quando il visitatore la muove, «Segui la campagna» la riprende).
  let campaign = null;
  let trailDrawn = 0;                // battaglie unite dalla linea della campagna sulla plancia
  let freeWindow = null;             // finestra della linea del tempo prima di entrare nella campagna
  let blank = null;                  // legenda senza righe: "loading" (tratto in arrivo), "missing" (non arrivato)
  let upTo = 0;                      // battaglie dell'arco con data ≤ t: segnalini e notizie mostrati
  let wondersUpTo = 0;               // meraviglie dell'arco con anno ≤ t: modelli e notizie mostrati
  let foundedUpTo = 0;               // città fondate nell'arco con t0 ≤ t: notizie mostrate
  const loading = new Map();         // file del tratto → richiesta in corso o conclusa
  const prefetched = new Set();      // tratti già chiesti in anticipo: un errore non si ripete a ogni passo
  const failed = new Set();          // tratti la cui ultima richiesta è fallita
  const failedAt = new Map();        // file → istante (performance.now) dell'ultima richiesta fallita
  const waiting = new Map();         // file → richiesta in volo con la tinta all'arrivo (una sola per file)
  const broken = new Set();          // tratti falliti e non ancora arrivati: finché ce n'è, l'avviso resta
  let halted = false;                // il ciclo di disegno si è fermato per un errore: l'avviso resta il suo
  const notice = text => { if (!halted) hud.setNotice(text); };
  let started = false;               // l'apertura è finita: da qui un salto chiede anche i tratti vicini
  let warmed = false;                // i vicini del tratto d'apertura sono già stati chiesti (primo passo)
  // Un tratto fallito riposa RETRY_MS: nel frattempo né i salti né i passi di un trascinamento né le
  // richieste in anticipo lo chiedono di nuovo.
  const resting = file => failedAt.has(file) && performance.now() - failedAt.get(file) < RETRY_MS;
  const have = file => loading.has(file) || resting(file);
  const missed = file => failedAt.set(file, performance.now());

  // Legenda senza righe: kind "loading" o "missing"; si ridisegna solo quando cambia.
  function setBlank(kind) {
    if (blank === kind) return;
    blank = kind;
    legend = { rows: [], nodata: 0 };
    hud.setLegend(null, 0, kind === "missing");
  }

  // Invito a premere play: c'è all'apertura da un indirizzo senza link (niente dopo «#»), se ne va
  // al primo gesto, compresa l'apertura di un pannello sul telefono.
  let invite = false;
  function setInvite(on) {
    if (invite === on) return;
    invite = on;
    hud.setInvite(on ? `Premi ▶ per far scorrere il tempo dal ${yearLabel(range[0])} a oggi` : null);
  }

  // Un errore di caricamento senza nessuno che aspetti la richiesta resta in console, una volta
  // sola anche quando più richieste condividono lo stesso tratto.
  const logged = new WeakSet();
  function log(e) {
    if (e !== null && typeof e === "object") {
      if (logged.has(e)) return;
      logged.add(e);
    }
    console.error(e);
  }
  const report = promise => promise?.catch(log);

  function step(dtMs) {
    clockMs += dtMs;
    if (!warmed) {
      warmed = true;
      prefetchAround(t, have, missed);
    }
    if (playing && following()) followStep(dtMs);
    else if (playing) {
      const next = advance(t, dtMs, speed, range);
      if (next.ended) setPlaying(false);
      report(goTo(next.t, true));
      if (playing) prefetchAhead();
    }
    if (banner !== null && clockMs >= bannerUntil) {
      banner = null;
      hud.setBanner(null);
    }
    view.update(dtMs);
    fx.setCamera(view.camera, view.camera.position.distanceTo(view.controls.target), innerHeight);
    fx.update(dtMs);
    lifeMarks.setCamera(view.camera, innerHeight);
    wfx.update(dtMs);
    terrain.update(clockMs / 1000);
    politics.setCameraDistance(view.camera.position.distanceTo(view.controls.target));
    politics.update(dtMs);
    ask.refresh();
  }

  // Tinta e legenda di t, il cui tratto è caricato. Lampeggiano le tessere che hanno cambiato
  // stato rispetto all'ultima tinta mostrata; se non ne è cambiata nessuna, tinta e legenda
  // restano quelle di prima (mentre il tempo scorre è il caso di quasi ogni fotogramma).
  function show() {
    const owners = timeline.ownersAt(t);
    const flash = [];
    if (shown) { for (let i = 0; i < board.n; i++) if (shown[i] !== owners.state[i]) flash.push(i); }
    else shown = new Int16Array(board.n);
    const same = shownT !== null && flash.length === 0;
    shownT = t;
    blank = null;
    if (same) return;
    shown.set(owners.state);
    politics.apply(owners, flash);
    const s = shares(owners.state, italy, states);
    legend = { rows: s.rows.map(r => ({ ...r, color: states.powers[r.power].color })), nodata: s.nodata };
    hud.setLegend(legend.rows, legend.nodata);
    // Una potenza evidenziata che non ha più quota non ha più la sua riga: l'evidenza si toglie.
    // Quelle dentro «altre N» restano raggiungibili e tengono l'evidenza.
    if (highlight !== null && !legend.rows.some(r => r.power === highlight)) setHighlight(null);
  }

  // Un tratto che non arriva o non entra nella linea del tempo si toglie da loading: la richiesta
  // successiva lo chiede di nuovo.
  function loadChunk(file) {
    if (!loading.has(file)) {
      failed.delete(file);
      loading.set(file, chunk(file).then(c => timeline.add(c)).then(() => {
        failedAt.delete(file);
        if (broken.delete(file) && !broken.size) notice(null);
      }, e => {
        loading.delete(file);
        failed.add(file);
        missed(file);
        broken.add(file);
        notice(NOTICE);
        if (!timeline.has(t) && timeline.fileFor(t) === file) setBlank("missing");
        throw new ChunkError(e?.message ?? String(e), { cause: e });
      }));
    }
    return loading.get(file);
  }

  // I tratti chiesti dalla scheda del luogo: se arriva quello della data mostrata, la plancia
  // ritrova la tinta.
  const loadForCard = file => loadChunk(file).then(() => { if (timeline.has(t) && shownT !== t) show(); });

  // Tratti che il tempo raggiunge entro LEAD_S secondi alla velocità corrente, chiesti una volta.
  function prefetchAhead() {
    const horizon = t + SPEEDS[speed] * LEAD_S;
    for (const e of index) {
      if (e.to <= t || e.from > horizon || loading.has(e.file) || prefetched.has(e.file)) continue;
      prefetched.add(e.file);
      report(loadChunk(e.file));
    }
  }

  // Porta la plancia alla data value. Se il tratto manca la plancia resta senza tinta finché non
  // arriva e la funzione restituisce la richiesta; all'arrivo si mostra la data corrente, che nel
  // frattempo può essere cambiata. flowing: il tempo sta scorrendo. Allora il cambio d'era ha il
  // cartiglio, e un tratto la cui richiesta è fallita non si richiede più finché il visitatore non
  // avvia il tempo; senza scorrimento (salti e passi di un trascinamento) non si richiede finché
  // riposa (RETRY_MS). Intanto la legenda e il riquadro dicono che i territori del periodo non sono
  // disponibili; nemmeno una richiesta già in volo si restituisce di nuovo a ogni passo. Un salto
  // dopo l'apertura chiede in anticipo anche i tratti vicini e toglie l'invito.
  // Un cambio d'era senza scorrimento toglie il cartiglio dell'era precedente.
  function goTo(value, flowing = false) {
    t = Math.min(range[1], Math.max(range[0], value));
    hud.setTime(t, flowing);
    chart.setTime(t);
    touchUrl();
    if (!flowing && started) {
      setInvite(false);
      prefetchAround(t, have, missed);
    }
    const e = eraAt(eras, t);
    if (e !== era) {
      era = e;
      marvels.setEra(e?.name ?? null);
      peoplePanel.setEra(e?.name ?? null);
      hud.setEra(e?.name ?? null);
      if (flowing && e) {
        banner = e.name;
        bannerUntil = clockMs + BANNER_MS;
        hud.setBanner(banner);
      } else if (banner !== null) {
        banner = null;
        hud.setBanner(null);
      }
    }
    showBattles(flowing);
    if (campaign) {
      if (!(flowing && campaign.following)) syncCampaign();
      showTrail();
    }
    if (timeline.has(t)) {
      if (shownT !== t) show();
      return null;
    }
    if (shownT !== null) {
      shownT = null;
      politics.apply(null);
    }
    const file = timeline.fileFor(t);
    if (waiting.has(file)) {
      setBlank("loading");
      return flowing ? null : waiting.get(file);
    }
    if (flowing ? failed.has(file) : resting(file)) {
      setBlank("missing");
      return null;
    }
    setBlank("loading");
    const request = loadChunk(file)
      .then(() => { if (timeline.has(t) && shownT !== t) show(); })
      .finally(() => waiting.delete(file));
    waiting.set(file, request);
    return request;
  }

  // Notizie: le ultime NEWS_MAX tra battaglie, meraviglie e fondazioni di città con data ≤ t, dalla più recente
  // (a pari data prima la battaglia, poi la meraviglia), come [{kind: "b" | "w" | "f", item}].
  function feed() {
    const lists = [["b", battles.list, upTo], ["w", wonderList, wondersUpTo], ["f", foundedList, foundedUpTo]]
      .map(([kind, list, k]) => ({ kind, list, at: k - 1, t: item => (kind === "f" ? item.t0 : item.t) }));
    const out = [];
    while (out.length < NEWS_MAX) {
      let best = null;
      for (const l of lists) {
        if (l.at >= 0 && (!best || l.t(l.list[l.at]) > best.t(best.list[best.at]))) best = l;
      }
      if (!best) break;
      out.push({ kind: best.kind, item: best.list[best.at--] });
    }
    return out;
  }

  // Città fondate nell'arco con t0 ≤ t.
  function foundedBy(value) {
    let k = 0;
    while (k < foundedList.length && foundedList[k].t0 <= value) k++;
    return k;
  }

  // Segnalini e notizie delle battaglie con data ≤ t, modelli e notizie delle meraviglie con anno ≤ t, abitati,
  // cartigli e notizie delle città fondate entro t. Mentre il tempo scorre, le battaglie appena superate hanno
  // la scena: complete quante ne decide stage, senza superare MAX_SCENES in corso; da FLASH_FROM anni al secondo
  // solo lampo e anello; le meraviglie e gli abitati delle città appena superate salgono dalla tessera. Un salto
  // non fa partire scene e toglie quelle in corso; meraviglie e città compaiono senza animazione e senza notizie
  // nuove.
  function showBattles(flowing) {
    const k = battles.first(t, true);
    if (!flowing) fx.clear();
    else if (k > upTo) {
      const fresh = battles.list.slice(upTo, k);
      const st = stage(fresh, speed, Math.max(0, MAX_SCENES - fx.active()));
      for (const b of st.scenes) fx.play(b);
      if (SPEEDS[speed] >= FLASH_FROM) for (const b of st.markersOnly) fx.flash(b);
    }
    const kw = wfx.show(t, flowing);
    if (kw < wondersUpTo) ask.dropUnbuilt();
    politics.showCities(t, flowing);
    const kf = foundedBy(t);
    if (k === upTo && kw === wondersUpTo && kf === foundedUpTo) return;
    const added = flowing ? Math.max(0, k - upTo) + Math.max(0, kw - wondersUpTo) + Math.max(0, kf - foundedUpTo) : 0;
    if (k !== upTo) fx.setMarkersUpTo(t);
    upTo = k;
    wondersUpTo = kw;
    foundedUpTo = kf;
    hud.setNews(feed(), added);
  }

  const pick = createPick({ view, canvas, grid, terrain, board });
  const ask = createAsk({
    data, wonders: wonderList, timeline, battles, all, cards, view, canvas, now: () => t, missing: () => blank === "missing", lens: () => lens,
    loadChunk: loadForCard, log,
    pick: { hex: pick.hexUnder, marker: (cx, cy) => fx.pickMarker(pick.rayAt(cx, cy)) },
    claim: quizClick,
    quiet: () => !!quiz && !quiz.done && !quiz.answered,
    choose: { wonder: id => report(chooseWonder(id)), person: q => report(choosePerson(q)) },
  });

  // Un tratto che non arriva non è un errore di setYear: resta in console, nell'avviso e nella legenda.
  async function setYear(value) {
    try {
      await goTo(value);
    } catch (e) {
      if (!(e instanceof ChunkError)) throw e;
      log(e);
    }
  }

  // Tutti i tratti dell'arco; all'arrivo la plancia mostra la tinta della data corrente.
  function loadAll() {
    return Promise.all(index.map(e => loadChunk(e.file))).then(() => {
      if (timeline.has(t) && shownT !== t) show();
    });
  }

  // Alla fine dell'arco, avviare riparte dall'inizio. Avviare è un gesto del visitatore: i tratti
  // falliti tornano a potersi chiedere, anche in anticipo.
  function setPlaying(on) {
    on = !!on;
    if (on) {
      for (const f of failed) prefetched.delete(f);
      failed.clear();
    }
    if (on && t >= range[1]) report(goTo(range[0]));
    else if (on && following() && campaign.next >= campaign.steps.length) report(goTo(startTime(campaign.steps, range)));
    if (campaign) campaign.hold = 0;
    if (on) setInvite(false);
    playing = on;
    hud.setPlaying(on);
    if (on) prefetchAhead();
  }

  function setSpeed(i) {
    speed = Math.min(SPEEDS.length - 1, Math.max(0, Math.trunc(i)));
    hud.setSpeed(speed);
  }

  // Battaglia successiva (+1) o precedente (-1) nell'arco: il tempo va alla sua data e la sua scheda
  // si apre, col suo suono (è una scelta del visitatore), senza togliere il fuoco al comando usato.
  // Senza battaglie in quella direzione non succede niente. Il tempo resta in play o in pausa com'era.
  // Dentro una campagna si passa per le sue battaglie, una alla volta anche quando sono dello stesso giorno, e
  // la camera che segue la campagna va sulla battaglia; col play, il tempo vi resta HOLD_MS come quando ci arriva.
  // Fuori dalle campagne la camera si muove solo se le figure non si vedono, come per ogni scheda di battaglia.
  function jumpBattle(dir) {
    const b = campaign
      ? byQ.get(neighbor(campaign.steps, t, dir, card?.kind === "b" ? card.id : null)?.q)
      : dir > 0 ? battles.next(t) : battles.prev(t);
    if (!b) return Promise.resolve();
    const going = setYear(b.t);
    ask.openBattle(b, false);
    sound.play(b.style);
    if (campaign) { syncCampaign(); campaign.hold = playing && campaign.following ? clockMs + HOLD_MS : 0; }
    if (following()) flyToBattle(b);
    return going;
  }

  // Vero se le figure della battaglia b stanno sullo schermo e nessun pannello le copre.
  const heightOf = b => (b.hex >= 0 ? terrain.top(b.hex) : SEA_Y);
  function inSight(b) {
    const { x, y } = pick.project(b.x, heightOf(b), b.z);
    return FIGURES_PX.every(([dx, dy]) => document.elementFromPoint(x + dx, y + dy) === canvas);
  }

  // La camera sulla battaglia b, a dist km: al centro della finestra, o nel punto più vicino al centro che i pannelli
  // lasciano libero (sul telefono, sopra la scheda).
  function lookAt(b, dist) {
    const at = hud.clearPoint(FIGURES_PX);
    view.flyTo(b.x, b.z, dist, at ? { at: { x: at.x / innerWidth, y: at.y / innerHeight }, y: heightOf(b) } : {});
  }

  const inArc = new Map(battles.list.map(b => [b.q, b]));
  const campaignsByQ = new Map(data.campaigns.map(c => [c.q, c]));
  const following = () => !!campaign?.following;
  const panel = createCampaignPanel(document.getElementById("hud"), data.campaigns, {
    choose: q => { hud.setPanel(null); enterCampaign(q); },
    follow: () => setFollowing(true),
    exit: () => exitCampaign(),
  });

  // Voce scelta nel pannello delle meraviglie: il tempo all'anno dell'opera, la camera sull'opera a MEDIUM_KM (o
  // più vicina, se lo è già), la sua scheda (con l'elenco delle opere se la tessera ne ha più d'una) e il pannello
  // chiuso; il tempo resta in play o in pausa com'era. Durante il quiz non fa niente.
  function chooseWonder(id) {
    const w = wonderById.get(id);
    if (!w || quiz) return Promise.resolve();
    hud.setPanel(null);
    const going = setYear(w.t);
    view.flyTo(w.x, w.z, Math.min(MEDIUM_KM, view.view().dist));
    ask.openW(w.id);
    return going;
  }

  // Voce scelta nel pannello dei personaggi, regola del clic (people.target): il tempo all'anno del bersaglio; la camera
  // sul suo punto a MEDIUM_KM (o più vicina, se lo è già) se il bersaglio ne ha uno, altrimenti resta dov'è; la scheda
  // del personaggio e il pannello chiuso; il tempo resta in play o in pausa com'era. Durante il quiz non fa niente.
  function choosePerson(q) {
    const p = personByQ.get(q);
    if (!p || quiz) return Promise.resolve();
    hud.setPanel(null);
    const to = target(p, byQ);
    const going = setYear(to.t);
    if (to.x != null && to.z != null) view.flyTo(to.x, to.z, Math.min(MEDIUM_KM, view.view().dist));
    ask.openPerson(q);
    return going;
  }

  // Battaglia comandata scelta nella scheda di un personaggio: il tempo alla sua data, la camera sul suo punto a
  // PERSON_KM (o più vicina, se lo è già), la sua scheda col suo suono; il tempo resta in play o in pausa com'era.
  function goBattle(q) {
    const b = byQ.get(q);
    if (!b || quiz) return Promise.resolve();
    const going = setYear(b.t);
    const dist = Math.min(PERSON_KM, view.view().dist);
    ask.openBattle(b);
    lookAt(b, dist);
    if (campaign) syncCampaign();
    return going;
  }

  // Indice del prossimo passo: dopo la battaglia aperta se è un passo della campagna alla data t,
  // altrimenti dopo l'ultimo passo con data ≤ t.
  function syncCampaign() {
    const k = card?.kind === "b" ? campaign.steps.findIndex(s => s.q === card.id && s.t === t) : -1;
    campaign.next = k >= 0 ? k + 1 : reached(campaign.steps, t);
  }

  // Linea sulla plancia: le battaglie già avvenute, in ordine; si ridisegna solo quando cambiano.
  function showTrail() {
    const list = campaign ? trail(campaign.steps, t) : [];
    if (list.length === trailDrawn) return;
    trailDrawn = list.length;
    fx.setTrail(list.map(s => byQ.get(s.q)));
  }

  // Play che segue la campagna: si ferma su ogni battaglia, porta la camera sul suo punto, apre la scheda
  // e aspetta HOLD_MS; dopo l'ultima il tempo si ferma.
  function followStep(dtMs) {
    if (clockMs < campaign.hold) return;
    const st = campaign.steps[campaign.next];
    if (!st) { setPlaying(false); return; }
    const next = advance(t, dtMs, speed, range);
    if (next.t < st.t) {
      if (next.ended) setPlaying(false);
      report(goTo(next.t, true));
      if (playing) prefetchAhead();
      return;
    }
    report(goTo(st.t, true));
    campaign.next++;
    campaign.hold = clockMs + HOLD_MS;
    const b = byQ.get(st.q);
    autoCard = true;
    try { ask.openBattle(b, false); } finally { autoCard = false; }
    flyToBattle(b);
    prefetchAhead();
  }

  const flyToBattle = b => lookAt(b, Math.min(CAMPAIGN_KM, view.view().dist));

  function setFollowing(on) {
    if (!campaign) return;
    campaign.following = on;
    campaign.hold = 0;
    panel.setFollowing(on);
    if (!on) return;
    syncCampaign();
    const last = campaign.steps[campaign.next - 1];
    if (last) flyToBattle(last);
  }
  // Il visitatore che muove la camera ferma l'inseguimento (i voli della pagina non sono suoi gesti).
  view.controls.addEventListener("start", () => { if (following()) setFollowing(false); });

  // Entra nella campagna q (un q che non c'è si ignora e restituisce false). Il tempo va poco prima della
  // prima battaglia, salvo keepTime (indirizzo con la data); la linea del tempo si stringe sugli anni della
  // campagna, con accesi solo i suoi segni; la camera va sulla prima battaglia, salvo con keepTime (la vista
  // è del link).
  function enterCampaign(q, { keepTime = false } = {}) {
    const c = campaignsByQ.get(q);
    if (!c) return false;
    const list = campaignSteps(c, inArc);
    if (!campaign) freeWindow = hud.window();
    const pad = Math.max(1, (c.to - c.from) * WINDOW_PAD);
    hud.setWindow(c.from - pad, c.to + pad);
    campaign = { c, steps: list, next: 0, following: true, hold: 0 };
    trailDrawn = -1;
    hud.setMarks(list.map(s => s.t));
    panel.setCurrent(c, sourceLink(c.url));
    panel.setFollowing(true);
    if (!keepTime) {
      cards.hide();
      if (list.length) flyToBattle(list[0]);
      report(goTo(startTime(list, range)));
    } else {
      syncCampaign();
      showTrail();
    }
    touchUrl();
    return true;
  }

  // Torna alla navigazione libera all'anno corrente, con la finestra della linea del tempo di prima (spostata
  // sulla data, se non la contiene).
  function exitCampaign() {
    if (!campaign) return;
    campaign = null;
    hud.setMarks(null);
    hud.setWindow(...freeWindow);
    hud.setTime(t);
    showTrail();
    panel.setCurrent(null);
    panel.setFollowing(true);
    touchUrl();
  }

  // Quiz: null, oppure {seed, round, index, right, answered, last, done}. Il turno si prepara quando tutti i tratti
  // e le fonti della tabella dell'autore sono arrivati (round vuoto fino ad allora). Durante il quiz il tempo è fermo,
  // la linea del tempo e i comandi del tempo non rispondono, la campagna è chiusa; un clic sulla plancia non apre
  // schede.
  let quiz = null, quizToken = 0, quizInputs = null;
  const quizPanel = createQuizPanel(document.getElementById("hud"), {
    answer: reply => answerQuiz(reply),
    next: () => nextQuiz(),
    exit: () => exitQuiz(),
    replay: () => report(startQuiz()),
    copy: () => copyQuizLink(),
  });
  let session = null;
  // Senza sessionStorage le domande poste si ricordano finché la pagina è aperta; una memoria illeggibile riparte vuota.
  try { session = sessionStorage; } catch { /* nessuna memoria della visita */ }
  const seen = new Set();
  try { for (const k of JSON.parse(session?.getItem(SEEN_KEY) ?? "[]")) seen.add(k); } catch { /* si riparte */ }
  function remember(key) {
    seen.add(key);
    try { session?.setItem(SEEN_KEY, JSON.stringify([...seen])); } catch { /* resta in memoria */ }
  }
  // Dati del quiz: le battaglie dell'arco, le città, i comuni, la linea del tempo con tutti i tratti, i vicini delle
  // tessere, le fonti della tabella dell'autore e i tratti senza «chi». Una richiesta fallita si riprova all'apertura
  // successiva.
  function inputsForQuiz() {
    quizInputs ??= Promise.all([loadAll(), handSources(), overlaps()]).then(([, hand, doubled]) => ({
      battles: battles.list, cities, places: data.places, board, states, range, hand, overlaps: doubled,
      owners: at => timeline.ownersAt(at), neighbors: i => grid.neighbors(i), toLonLat: (x, z) => grid.xzToLl(x, z),
    }), e => { quizInputs = null; throw e; });
    return quizInputs;
  }

  // Apre un turno: del seme dato (link q=) o, senza seme (pulsante «Quiz», «Rigioca»), di un seme nuovo il cui turno
  // non ripete domande già poste nella visita.
  async function startQuiz(seed = null) {
    const token = ++quizToken;
    exitCampaign();
    setPlaying(false);
    hud.setPanel(null);
    setInvite(false);
    cards.hide();
    hud.setLocked(true);
    quiz = { seed, round: [], index: 0, right: 0, answered: false, last: null, done: false };
    quizPanel.message("Preparo le domande…");
    let inputs;
    try {
      inputs = await inputsForQuiz();
    } catch (e) {
      if (token !== quizToken) return;
      log(e);
      quizPanel.message("Le domande non si sono potute preparare: esci e riprova.");
      return;
    }
    if (token !== quizToken) return;
    if (seed === null) ({ seed, round: quiz.round } = freshRound(inputs, seen));
    else quiz.round = makeRound(inputs, makeRng(seed));
    quiz.seed = seed;
    touchUrl();
    if (!quiz.round.length) return quizPanel.message("Con questi dati non ci sono domande da fare.");
    present();
  }

  function present() {
    const q = quiz.round[quiz.index];
    quiz.answered = false;
    quiz.last = null;
    cards.hide();
    remember(q.key);
    quizPanel.ask(q, quiz.index, quiz.round.length);
    ask.refresh();
  }

  // Risposta alla domanda in corso: esito, tempo e camera sul luogo e sull'anno, scheda con la sua fonte.
  function answerQuiz(reply) {
    if (!quiz?.round.length || quiz.done || quiz.answered) return;
    const q = quiz.round[quiz.index];
    const res = judge(q, reply);
    quiz.answered = true;
    quiz.last = res;
    if (res.right) quiz.right++;
    report(setYear(q.reveal.t));
    view.flyTo(q.reveal.x, q.reveal.z, Math.min(QUIZ_KM, view.view().dist));
    const c = q.reveal.card;
    if (c.kind === "b") ask.openBattle(byQ.get(c.id), false);
    else ask.openCard(c);
    quizPanel.reveal(q, reply, res);
  }

  function nextQuiz() {
    if (!quiz?.answered || quiz.done) return;
    if (quiz.index + 1 < quiz.round.length) {
      quiz.index++;
      present();
      return;
    }
    quiz.done = true;
    cards.hide();
    quizPanel.finish(quiz.right, quiz.round.length);
  }

  // Torna alla navigazione libera, con la data, la camera e la scheda dell'ultima risposta; la scheda di una battaglia
  // si ridisegna coi comandanti fra i personaggi di nuovo come tasti.
  function exitQuiz() {
    if (!quiz) return;
    quizToken++;
    quiz = null;
    hud.setLocked(false);
    quizPanel.hide();
    cards.refresh();
    touchUrl();
  }

  // Clic sulla plancia durante il quiz: mai una scheda.
  function quizClick() { return !!quiz; }

  async function copyQuizLink() {
    if (quiz?.seed == null) return;
    const link = linkTo(location.href, quiz.seed);
    try {
      await navigator.clipboard.writeText(link);
      quizPanel.copied(true);
    } catch {
      quizPanel.copied(false, link);
    }
  }

  // Lente della plancia: un nome non valido vale «Potenze».
  function setLens(name) {
    lens = lensName(name);
    politics.setLens(lens);
    hud.setLens(lens);
    ask.refresh();
    touchUrl();
  }

  function setHighlight(power) {
    highlight = power;
    politics.highlight(power);
    hud.setHighlight(power);
  }

  // Livello di resa: si cambia solo se è diverso (ogni cambio ricompila i materiali).
  function setLevel(level) {
    if (level === quality) return;
    quality = level;
    view.setQuality(level);
    terrain.setDetail(level);
  }
  // Comando «Qualità»: automatica (dal livello 2, 0 sul telefono) o un livello scelto a mano.
  const qualityCtl = createQuality({ storage, start: isPhone() ? 0 : 2, apply: setLevel });
  setLevel(qualityCtl.level());
  hud.setQuality(qualityCtl.choice());
  function setQuality(choice) {
    qualityCtl.choose(choice);
    hud.setQuality(qualityCtl.choice());
  }
  // Comando «Suono»: acceso o spento, ricordato come la qualità.
  hud.setSound(sound.on());
  function setSound(on) {
    sound.setOn(on);
    hud.setSound(sound.on());
  }

  // Un indirizzo con la data: una campagna vi si apre a quella data, non all'inizio della campagna.
  const dated = hash => /(^#|&)t=/.test(hash);

  // Indirizzo: data, camera e scheda si scrivono con replaceState URL_MS dopo l'ultimo cambiamento.
  // replaceState non genera hashchange: la pagina non insegue l'indirizzo che scrive lei.
  let written = location.hash;       // ultimo indirizzo scritto dalla pagina o da cui si è aperta
  function touchUrl() {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => {
      const hash = encode({
        t, cam: view.view(), card, lens, campaign: campaign?.c.q ?? null, quiz: quiz?.seed ?? null,
      });
      if (hash !== location.hash) history.replaceState(null, "", hash);
      written = location.hash;
    }, URL_MS);
  }
  view.controls.addEventListener("change", touchUrl);

  // Un indirizzo diverso incollato nella stessa scheda del browser: la vista diventa la sua, come
  // all'apertura. Una scheda assente o che non si apre chiude quella aperta.
  addEventListener("hashchange", () => {
    if (location.hash === written) return;
    written = location.hash;
    const v = decode(location.hash, range, { t, cam: view.view(), card: null });
    view.setView(v.cam);
    setLens(v.lens);
    report(setYear(v.t));
    if (!(v.card && ask.openCard(v.card))) cards.hide();
    if (v.campaign !== (campaign?.c.q ?? null)) {
      if (!(v.campaign && enterCampaign(v.campaign, { keepTime: dated(location.hash) }))) exitCampaign();
    }
    if (v.quiz !== (quiz?.seed ?? null)) {
      if (v.quiz) report(startQuiz(v.quiz));
      else exitQuiz();
    }
  });

  // Quota di pixel non scuri nell'immagine appena disegnata, letta su una copia rimpicciolita.
  function litFraction() {
    view.render();
    const w = 160, h = 90, c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(canvas, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data;
    let lit = 0;
    for (let k = 0; k < px.length; k += 4) if (Math.max(px[k], px[k + 1], px[k + 2]) > LIT) lit++;
    return lit / (w * h);
  }

  // Colore medio [r, g, b] dei 5 × 5 pixel attorno al punto (x, y) della finestra, nell'immagine
  // appena disegnata.
  function pixel(x, y) {
    view.render();
    const k = canvas.width / innerWidth, c = document.createElement("canvas");
    c.width = c.height = 5;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(canvas, Math.round(x * k) - 2, Math.round(y * k) - 2, 5, 5, 0, 0, 5, 5);
    const px = ctx.getImageData(0, 0, 5, 5).data, sum = [0, 0, 0];
    for (let j = 0; j < px.length; j += 4) for (let ch = 0; ch < 3; ch++) sum[ch] += px[j + ch];
    return sum.map(v => Math.round(v / 25));
  }

  Object.assign(app, {
    state: () => ({
      ...meta, t, range, playing, speed, era: era?.name ?? null, banner, quality, cam: view.view(),
      legend, legendFor: shownT, highlight, firstBattleT: battles.list[0]?.t ?? null, window: hud.window(), invite,
      card, life, news: feed().map(e => ({ kind: e.kind, id: e.kind === "b" ? e.item.q : e.kind === "w" ? e.item.id : e.item.name })),
      markers: fx.stats().markers, scenes: fx.active(), battlesUpToT: battles.first(t, true), mark: fx.marked(),
      sound: sound.state(), powerColors, lens, timelineMarks: hud.marks(),
      campaign: campaign && { q: campaign.c.q, name: campaign.c.name, following: campaign.following },
      quiz: quiz && {
        seed: quiz.seed, total: quiz.round.length, index: quiz.index, right: quiz.right, answered: quiz.answered,
        last: quiz.last, done: quiz.done, current: quiz.done ? null : quiz.round[quiz.index] ?? null,
      },
    }),
    enterCampaign: q => enterCampaign(q),
    exitCampaign,
    chooseWonder: id => chooseWonder(id),
    choosePerson: q => choosePerson(q),
    startQuiz: seed => startQuiz(seed ?? null),
    quiz: { answer: reply => answerQuiz(reply), next: () => nextQuiz() },
    exitQuiz,
    setLens,
    setQuality,
    setSound,
    setYear,
    loadAll,
    setWindow: (t0, t1) => hud.setWindow(t0, t1),
    setPlaying,
    setSpeed,
    jumpBattle,
    hover: i => ask.hover(i),
    click: i => ask.click(i),
    clickBattle: q => ask.openQ(q),
    openPerson: q => !quiz && ask.openPerson(q),   // durante il quiz non fa niente, come chooseWonder
    search: text => ask.search(text),
    tick(n = 1, stepMs = 16) {
      for (let k = 0; k < n; k++) step(stepMs);
      view.render();
    },
    flyTo: (x, z, dist, opts) => view.flyTo(x, z, dist, opts),
    setView: v => view.setView(v),
    hexAt: (x, z) => grid.hexAt(x, z),
    screenOf: i => pick.screenOf(i),
    debug: () => ({
      ...terrain.counts(), ...view.stats(), ...politics.stats(), litFraction, pixel, battles: fx.stats(), chart: chart.stats(),
      wonders: wfx.stats().visible, wonderRise: wfx.stats().rise,
      wonderPx: id => wfx.screenBox(id, view.camera, innerWidth, innerHeight),
      wonderPoints: id => wfx.screenPoints(id, view.camera, innerWidth, innerHeight),
      sites: terrain.sites(), floating: terrain.floating(), relief: (x, z) => terrain.relief(x, z),
      wonderLost: wfx.lost(), wonderLook: id => wfx.look(id), wonderHide: (id, hidden) => wfx.hide(id, hidden),
      wonderSpots: wfx.spots(),
      // quota visibile del modello; con {towns: false} senza le case delle città (conta solo il rilievo)
      wonderSeen: (id, { towns = true } = {}) =>
        wfx.seen(id, view.renderer, view.scene, view.camera, towns ? [] : [politics.houses]),
      sceneColors: q => (byQ.has(q) ? fx.colorsOf(byQ.get(q)) : null),
      chunks: index.filter((e, c) => timeline.chunks[c] !== null).map(e => e.file),
      feed: samples => qualityCtl.feed(samples),
      trail: fx.trail(),
      life: lifeMarks.stats(),
    }),
  });

  addEventListener("resize", () => {
    view.resize();
    if (capture) { view.render(); politics.update(0); }
  });

  // All'apertura la vista viene dall'indirizzo; la scheda vi si riapre senza prendere il fuoco. Si
  // chiede solo il tratto della data d'apertura: i vicini al primo passo, gli altri quando servono.
  // Un tratto che non arriva non è un guasto dell'avvio: la plancia si apre con l'avviso. Ogni
  // altro errore arriva alla pagina di guasto. Senza una data nell'indirizzo la pagina si apre
  // all'inizio dell'arco, in pausa, con l'invito a premere play.
  const linked = location.hash.length > 1;      // l'indirizzo porta una data, una vista o una scheda
  const opened = decode(location.hash, range, { t, cam: home, card: null });
  setSpeed(speed);
  setPlaying(false);
  view.setView(opened.cam);
  setLens(opened.lens);
  await setYear(opened.t);
  if (opened.card) ask.openCard(opened.card);
  if (opened.campaign) enterCampaign(opened.campaign, { keepTime: dated(location.hash) });
  if (opened.quiz) await startQuiz(opened.quiz);
  setInvite(!linked);
  started = true;
  politics.update(0);
  view.render();
  if (!capture) {
    // Al primo errore il ciclo si ferma: l'errore va in console e l'avviso lo dice.
    let last = performance.now();
    const loop = now => {
      try {
        qualityCtl.frame(now - last);
        step(Math.min(MAX_FRAME_MS, now - last));
        last = now;
        view.render();
      } catch (e) {
        console.error(e);
        hud.setNotice(HALTED);
        halted = true;
        return;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

// Al posto della plancia, il messaggio id: fuori dall'indirizzo ufficiale, senza WebGL 2 o dopo un guasto all'avvio.
function fallback(id) {
  document.getElementById("board").hidden = true;
  document.getElementById("hud").hidden = true;
  document.getElementById(id).hidden = false;
}

if (!atHome(location.hostname)) {
  fallback("elsewhere");
} else if (hasWebgl2()) {
  const app = {};
  app.ready = start(app);
  app.ready.catch(e => {
    console.error(e);
    fallback("start-error");
  });
  window.app = app;
} else {
  fallback("no-webgl");
}
