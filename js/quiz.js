// Quiz: punteggio, card finale, luogo da mostrare dopo una risposta e pannello nella colonna di destra (domanda, risposta
// con la fonte, card finale). Le domande le genera questions.js, per i link della 3.3 quiz-v3/questions.js; il turno in corso lo tiene main.js.
import { EMBLEMS } from "./emblems.js";
import { yearLabel } from "./time.js";

export const LEVEL_NAMES = ["facile", "medio", "difficile"];
// «dove»: la regione con la sua preposizione, per «Si combatté nel Lazio»; le chiavi sono i nomi delle regioni di
// places.json.
export const REGION_IN = {
  "Abruzzo": "in Abruzzo", "Basilicata": "in Basilicata", "Calabria": "in Calabria", "Campania": "in Campania",
  "Emilia-Romagna": "in Emilia-Romagna", "Friuli-Venezia Giulia": "in Friuli-Venezia Giulia", "Lazio": "nel Lazio",
  "Liguria": "in Liguria", "Lombardia": "in Lombardia", "Marche": "nelle Marche", "Molise": "nel Molise",
  "Piemonte": "nel Piemonte", "Puglia": "in Puglia", "Sardegna": "in Sardegna", "Sicilia": "in Sicilia",
  "Toscana": "in Toscana", "Trentino-Alto Adige/Südtirol": "nel Trentino-Alto Adige/Südtirol", "Umbria": "in Umbria",
  "Valle d'Aosta/Vallée d'Aoste": "in Valle d'Aosta/Vallée d'Aoste", "Veneto": "nel Veneto",
};

// Seme nuovo per un turno aperto dal pulsante: un intero da 1 a 2^31 − 1.
export const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);

// Turno del pulsante: il primo dei semi dati da nextSeed() (al massimo tries) il cui turno, make(seme), non ha domande in
// seen; se nessuno, quello che ne ripete meno (il primo, a parità). → {seed, round}
export function freshRound(make, seen, nextSeed = newSeed, tries = 40) {
  let best = null;
  for (let k = 0; k < tries; k++) {
    const seed = nextSeed(), round = make(seed), repeated = round.filter(q => seen.has(q.key)).length;
    if (!best || repeated < best.repeated) best = { seed, round, repeated };
    if (!repeated) break;
  }
  return { seed: best.seed, round: best.round };
}

// Card finale per fascia (band): titolo e messaggio, come nell'anteprima approvata.
export const RESULTS = [
  { title: "Trionfo!",
    msg: "Dodici su dodici: a Roma ti avrebbero dato la corona d\u2019alloro e un corteo fino al Campidoglio." },
  { title: "Quasi perfetto.",
    msg: "Hai perso un paio di scaramucce, ma la guerra l\u2019hai vinta tu: i cronisti parleranno di te." },
  { title: "Bella campagna.",
    msg: "Hai tenuto il campo più spesso di quanto l\u2019abbia ceduto: alla prossima ti prendi anche le province che mancano." },
  { title: "Sei a sei.",
    msg: "Una pace di compromesso, come tante nella storia d\u2019Italia. Rigioca e rompi la tregua." },
  { title: "Ritirata ordinata.",
    msg: "Più sconfitte che vittorie, ma l\u2019esercito è ancora in piedi: la rivincita è a un clic." },
  { title: "Qualche bandiera l\u2019hai piantata,",
    msg: "ma quasi tutta la mappa è ancora da conquistare. Fai un giro sulla plancia e torna all\u2019assalto." },
  { title: "Bandiera bianca, stavolta.",
    msg: "Capita anche ai grandi condottieri. Esplora la plancia e torna: la storia è piena di rivincite." },
];

// Fascia del messaggio finale: 0 tutte giuste, 1 al massimo due sbagliate, 2 più della metà giuste, 3 metà,
// 4 almeno un terzo, 5 almeno una, 6 nessuna (su 12: 12; 10–11; 7–9; 6; 4–5; 1–3; 0).
export function band(right, total) {
  if (right >= total) return 0;
  if (right <= 0) return 6;
  if (total - right <= 2) return 1;
  if (2 * right > total) return 2;
  if (2 * right === total) return 3;
  if (3 * right >= total) return 4;
  return 5;
}

// Giudizio della risposta: la scelta giusta.
export const judge = (question, reply) => ({ right: reply === question.answer });

// Un testo chiuso da un punto, se non finisce già con un segno che chiude («Umberto D.», «Quo vadis?»).
const closed = text => (/[.!?…][»”"]?$/.test(text) ? text : `${text}.`);

// La riga che si legge dopo la risposta: dice sempre qual era quella giusta, perché sul telefono le scelte spariscono.
export function answerLine({ kind, answer, after }) {
  if (kind === "fatto") return after ? `${closed(answer)} ${after}` : closed(answer);
  if (kind === "chi") return `Lo stato era: ${closed(answer)}`;
  if (kind === "quando") return closed(`Si combatté nel ${yearLabel(answer)}`);
  if (kind === "dove") return `Si combatté ${REGION_IN[answer]}.`;
  if (kind === "opera") return `È ${/^«.*»$/.test(answer) ? answer : `«${answer}»`}.`;
  if (kind === "comandante") return `Comandava ${closed(answer)}`;
  if (kind === "comune") return `Si trova nel comune di ${closed(answer)}`;
  return closed(`Era il ${yearLabel(answer)}`);                 // premio ed evento
}

// Un punto preso sulla plancia a 5 km della 3.3 (link a un luogo, luogo di una domanda) cerca la sua tessera nella plancia
// della pagina entro questa distanza.
export const PLACE_KM = 5;

// Luogo {x, z} da mostrare dopo una domanda «chi». Le domande nascono sulla plancia a 5 km della 3.3, e vicino a un
// confine la tessera della pagina sotto il punto può avere un altro stato: allora vale il centro della più vicina entro
// PLACE_KM che ha quello della risposta e, se non c'è, il punto stesso. reveal = {x, z, …} della domanda; owners(i) = nome
// dello stato della tessera i alla data della domanda, o null; answer = nome dello stato giusto.
const ROUNDING = 0.01;                       // i centri delle tessere e i punti delle domande hanno due decimali
export function placeOf({ x, z }, grid, owners, answer) {
  const under = grid.hexAt(x, z);
  if (under >= 0 && owners(under) === answer) return { x, z };
  const from = under >= 0 ? under : grid.nearest(x, z, PLACE_KM);
  if (from < 0) return { x, z };
  const reach = PLACE_KM + ROUNDING, [fx, fz] = grid.center(from);
  let best = { x, z }, bestD = Infinity;
  for (const i of grid.within(from, reach + Math.hypot(fx - x, fz - z))) {
    const [cx, cz] = grid.center(i), d = Math.hypot(cx - x, cz - z);
    if (d <= reach && d < bestD && owners(i) === answer) { best = { x: cx, z: cz }; bestD = d; }
  }
  return best;
}

// Pannello del quiz (#quiz in root): testa con l'avanzamento ed «Esci», domanda con le scelte, esito con la risposta
// giusta e la fonte (delle scelte restano la giusta e quella data), card finale com'è nell'anteprima approvata, con la
// × per uscire al posto della testa. handlers = {answer(reply), next(), exit(), replay(), copy()}.
export function createQuizPanel(root, handlers) {
  const el = root.querySelector("#quiz");
  const $ = sel => el.querySelector(sel);
  const kicker = $(".kicker"), status = $(".status"), ask = $(".ask"), prompt = $(".prompt"), choices = $(".choices");
  const feedback = $(".feedback"), outcome = $(".outcome"), answerEl = $(".answer");
  const source = $(".source a"), nextEl = $(".next"), result = $(".result");
  const copyEl = $(".copy"), manual = $(".manual"), manualInput = $(".manual input");
  let current = null, copyTimer = 0;
  const choiceLabel = (q, c) => (typeof c === "number" ? yearLabel(c) : c);

  $(".exit").addEventListener("click", () => handlers.exit());
  $(".result .close").addEventListener("click", () => handlers.exit());
  nextEl.addEventListener("click", () => handlers.next());
  $(".replay").addEventListener("click", () => handlers.replay());
  copyEl.addEventListener("click", () => handlers.copy());
  choices.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b && current && !b.disabled) handlers.answer(current.choices[Number(b.dataset.k)]);
  });

  function mode(name) {
    el.dataset.mode = name;
    if (name !== "ask") el.classList.remove("answered");
    status.hidden = name !== "status";
    ask.hidden = name !== "ask";
    result.hidden = name !== "result";
  }

  function show() { el.hidden = false; }
  function hide() { el.hidden = true; current = null; }

  // Messaggio al posto della domanda: le domande in preparazione o un errore.
  function message(text) {
    show();
    kicker.textContent = "Quiz";
    status.textContent = text;
    mode("status");
  }

  function askQuestion(q, index, total) {
    show();
    current = q;
    kicker.textContent = `Quiz · domanda ${index + 1} di ${total} · ${LEVEL_NAMES[q.level]}`;
    prompt.textContent = q.prompt;
    choices.replaceChildren(...q.choices.map((c, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.k = k;
      b.textContent = choiceLabel(q, c);
      return b;
    }));
    choices.classList.toggle("years", typeof q.answer === "number");
    feedback.hidden = true;
    el.classList.remove("answered");
    nextEl.textContent = index + 1 < total ? "Domanda successiva" : "Vedi il risultato";
    mode("ask");
    el.scrollTop = 0;
  }

  // Esito della risposta reply alla domanda in corso, con il giudizio res = {right}.
  function reveal(q, reply, res) {
    el.classList.add("answered");
    for (const b of choices.children) {
      const c = q.choices[Number(b.dataset.k)];
      b.disabled = true;
      b.classList.toggle("right", c === q.answer);
      b.classList.toggle("wrong", c === reply && c !== q.answer);
      b.hidden = c !== q.answer && c !== reply;      // restano la risposta giusta e quella data
    }
    outcome.textContent = res.right ? "Giusto." : "Sbagliato.";
    outcome.className = `outcome ${res.right ? "right" : "wrong"}`;
    answerEl.textContent = answerLine(q);
    source.textContent = q.source.label;
    source.href = q.source.url;
    feedback.hidden = false;
    nextEl.focus({ preventScroll: true });
  }

  // Card finale: emblema, punteggio, titolo e messaggio della fascia, «Rigioca» e «Copia il link di questo quiz».
  function finish(right, total) {
    show();
    current = null;
    const k = band(right, total);
    kicker.textContent = "Quiz";
    $(".emblem").innerHTML = EMBLEMS[k];
    $(".score .got").textContent = right;
    $(".score .total").textContent = total;
    $(".verdict h2").textContent = RESULTS[k].title;
    $(".verdict .msg").textContent = RESULTS[k].msg;
    clearTimeout(copyTimer);
    copyEl.textContent = "Copia il link di questo quiz";
    manual.hidden = true;
    mode("result");
    el.scrollTop = 0;
  }

  // Esito della copia del link: «Link copiato» per un momento, oppure il link da copiare a mano.
  function copied(ok, link) {
    clearTimeout(copyTimer);
    if (ok) {
      copyEl.textContent = "Link copiato";
      copyTimer = setTimeout(() => { copyEl.textContent = "Copia il link di questo quiz"; }, 2500);
      return;
    }
    manual.hidden = false;
    manualInput.value = link;
    manualInput.focus();
    manualInput.select();
  }

  return { show, hide, message, ask: askQuestion, reveal, finish, copied };
}
