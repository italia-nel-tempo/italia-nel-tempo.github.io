// Ricerca tollerante del comune su places.json, delle opere e delle persone.

const MAX_RESULTS = 8;
// Ordine fra i tipi a parità di nome: comune, opera, persona.
const KIND_ORDER = { w: 1, h: 2 };

// Minuscole, senza accenti, apostrofi e trattini come spazi, spazi multipli ridotti.
export function normalize(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/['’‘`´\-‐‑‒–—]/g, " ").replace(/\s+/g, " ").trim();
}

// comuni = [[nome, codiceIstat, indiceProvincia, tessera]], province = [[sigla, nome, regione]],
// extras = [{kind, id, name, label}] (le opere: kind "w"; le persone: kind "h").
// La ricerca restituisce al più 8 risultati: {kind: "c", i, label} per un comune (i = indice del comune,
// label = "Nome (SIGLA)") e {kind, id, label} per un elemento di extras, cercato per nome.
// I gruppi, nell'ordine (rank): il nome uguale al testo; per le opere e le persone, il testo è in coda al nome come
// parola intera (il cognome: «leone», Sergio Leone); il nome inizia col testo; il testo è una o più parole intere del
// nome, altrove; il nome lo contiene.
// Dentro ogni gruppo in ordine alfabetico, a parità di nome prima il comune, poi l'opera, poi la persona. Nei comuni
// bilingui la barra separa i nomi alternativi (Bolzano/Bozen): il testo si confronta col nome intero e con ciascuna
// parte, e il comune sta nel gruppo migliore.
export function makeSearch(comuni, province, extras = []) {
  const items = comuni.map(([name, , prov], i) => {
    const key = normalize(name);
    const names = [...new Set([key, ...name.split("/").map(normalize).filter(Boolean)])];
    return { order: 0, n: i, key, names, result: { kind: "c", i, label: `${name} (${province[prov][0]})` } };
  });
  extras.forEach(({ kind, id, name, label }, n) => {
    const key = normalize(name);
    items.push({ order: KIND_ORDER[kind] ?? 1, n, key, names: [key], result: { kind, id, label } });
  });
  items.sort((a, b) => a.key.localeCompare(b.key, "it") || a.order - b.order || a.n - b.n);
  const rank = (name, q, order) => name === q ? 0 : order > 0 && name.endsWith(` ${q}`) ? 1 : name.startsWith(q) ? 2
    : ` ${name} `.includes(` ${q} `) ? 3 : name.includes(q) ? 4 : 5;
  return query => {
    const q = normalize(query);
    if (!q) return [];
    const groups = [[], [], [], [], [], []];
    for (const it of items) groups[Math.min(5, ...it.names.map(nm => rank(nm, q, it.order)))].push(it);
    groups.pop();   // nessuna corrispondenza
    return groups.flat().slice(0, MAX_RESULTS).map(it => ({ ...it.result }));
  };
}
