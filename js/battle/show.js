// La recita di una battaglia: il copione (script.js) nel suo luogo (site.js), con le figure, gli effetti e l'acqua. A terra e negli
// assedi la fa land.js, per mare naval.js.
//
// look = {colors: tinte "#rrggbb" dei due schieramenti, ground: uniformi del terreno, level: "alto" | "basso"}. Restituisce
// {meshes, reset(), step(dt), draw(), now(), end, shots, stats(), dispose()}, in metri della scena: reset riporta all'istante
// zero, step fa passare dt secondi (a passi uguali la recita è sempre la stessa), draw consegna le pose al disegno.
import { createLand } from "./land.js";
import { createNaval } from "./naval.js";

export const createShow = (script, site, look) => (script.kind === "naval" ? createNaval : createLand)(script, site, look);
