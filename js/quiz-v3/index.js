// Dati del quiz congelato della 3.3: loadQuiz() li scarica dalla loro cartella, tutti insieme, alla prima apertura del
// quiz, e ne fa gli ingressi di makeRound e freshRound (questions.js).
import { makeGrid } from "./grid.js";
import { Timeline } from "./territories.js";

let loaded = null;     // la richiesta in corso o conclusa

// folder = cartella dei file, relativa alla pagina. Una richiesta fallita si riprova alla chiamata successiva.
export function loadQuiz(folder = "quiz-v3/") {
  loaded ??= fetchAll(folder).catch(e => { loaded = null; throw e; });
  return loaded;
}

async function fetchAll(folder) {
  const json = async file => {
    const res = await fetch(folder + file, { cache: "no-cache" });
    if (!res.ok) throw new Error(`${folder}${file}: risposta ${res.status}`);
    return res.json();
  };
  const [board, places, states, battles, cities, hand, overlaps, [index, chunks]] = await Promise.all([
    json("board.json"), json("places.json"), json("states.json"), json("battles.json"), json("cities.json"),
    json("hand-sources.json"), json("overlaps.json"),
    json("territories-index.json").then(async ix => [ix, await Promise.all(ix.map(e => json(e.file)))]),
  ]);
  const grid = makeGrid(board), timeline = new Timeline(index, chunks);
  return {
    battles, cities, places, board, states, hand, overlaps,
    range: [index[0].from, index[index.length - 1].to],
    owners: t => timeline.ownersAt(t), neighbors: i => grid.neighbors(i), toLonLat: (x, z) => grid.xzToLl(x, z),
  };
}
