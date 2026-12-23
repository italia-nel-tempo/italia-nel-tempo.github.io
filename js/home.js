// Indirizzo ufficiale della pagina. La plancia si apre solo lì, in locale (prove e copie con avvia.bat) e sulla
// rete privata dell'autore; altrove main.js mostra al suo posto il rimando all'originale (#elsewhere).
export const HOME = "https://italia-nel-tempo.github.io/";
const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);
const PRIVATE = ".ts.net";

export function atHome(hostname) {
  const h = String(hostname).toLowerCase();
  return h === new URL(HOME).hostname || LOCAL.has(h) || h.endsWith(PRIVATE);
}
