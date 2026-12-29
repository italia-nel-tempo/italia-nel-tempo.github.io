// Opere col modello proprio, raccolte dai file dei gruppi: WORKS[q](fine) → [parti], q = elemento di Wikidata dell'opera. Ogni
// modello si disegna nelle misure vere, in metri, coi pezzi di parts.js; wonderGeometry (wonders.js) lo porta alla grandezza della
// plancia. fine = false è la stessa sagoma con meno parti, per la camera lontana: stesso ingombro, stessa altezza.
// WORKS[q].form = le grandezze che danno la forma, con gli stessi nomi e valori di tables/forme.csv, dove ognuna ha la sua
// fonte; le quote e gli spessori scritti nel disegno sono proporzioni prese dalle fotografie. WORKS[q].id = l'opera in
// wonders.json. L'opera ha la forma di oggi, o quella di prima della perdita.
// WORKS[q].turned = vero se il modello è girato rispetto al nord vero, perché dalla vista predefinita se ne veda ciò che
// fa riconoscere l'opera; negli altri il sud del modello è il sud vero.
// WORKS[q].foot = null, o la funzione che dà lo zoccolo proprio dell'opera (work in parts.js).
import { ACQUE } from "./acque.js";
import { PONTI } from "./ponti.js";
import { TEMPLI } from "./templi.js";
import { TORRI } from "./torri.js";

export const WORKS = { ...TEMPLI, ...TORRI, ...PONTI, ...ACQUE };
