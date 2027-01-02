// Registro dei modelli condivisi per tipo, per la preparazione e le prove in node: TIPI[tipo](fine) → [parti].
// La pagina non importa questo file: wonders.js carica il modello di un tipo a richiesta dal suo file in tipi/.
import strada from "./tipi/strada.js";
import autostrada from "./tipi/autostrada.js";
import galleria from "./tipi/galleria.js";
import canale from "./tipi/canale.js";
import ferrovia from "./tipi/ferrovia.js";

export const TIPI = {
  strada: strada,
  autostrada: autostrada,
  galleria: galleria,
  canale: canale,
  ferrovia: ferrovia,
};
