// Il terreno della plancia: le tessere d'Italia (tiles.js), il rilievo attorno (backdrop.js), i laghi (lakes.js), il mare
// (sea.js) e i fiumi (rivers.js), una chiamata di disegno per ognuno, e la quota della superficie in ogni punto.
// Scrive i suoi colori finali: la luce è quella di rilievo.webp, senza le luci e la resa dei toni dei modelli.
import * as THREE from "three";
import { createBackdrop } from "./backdrop.js";
import { createField } from "./battle/field.js";
import { createClip } from "./clip.js";
import { LAKE, SIGHT_KM, groundUniforms, setImages } from "./ground.js";
import { surface } from "./hexgrid.js";
import { createLakes } from "./lakes.js";
import { createRivers } from "./rivers.js";
import { sampler } from "./sampler.js";
import { createSea } from "./sea.js";
import { createShores, lakeLevels } from "./shores.js";
import { createTiles } from "./tiles.js";
import { createTint } from "./tint.js";

// Colori delle coperture dipinte in suolo.webp (0 prato, 1 campi, 2 latifoglie, 3 conifere, 4 macchia, 5 roccia), del lago
// e della neve, per la legenda della lente «Rilievo».
export const SWATCHES = { cover: ["#86ab52", "#cdb95e", "#4c7d3b", "#3c6b45", "#96a257", "#978f81"], lake: LAKE, snow: "#f4f2ec" };

// board aperta (data.expand); grid = makeGrid(board); textures come da data.js; coverage = la tela ha più campioni per
// pixel.
export function createTerrain({ board, grid, textures, coverage }) {
  const { exag, bounds: [x0, x1, z0, z1] } = board;
  const ground = groundUniforms(textures, board.bounds, board.lakes);
  const levels = lakeLevels(board.lakes, textures.quote), shores = createShores(board.lakes, levels);
  const plain = surface(board, grid), tint = createTint(grid, board);
  const tiles = createTiles({ board, grid, shores, ground, tint, coverage });
  const backdrop = createBackdrop({ board, grid, tiles: plain, shores, textures, ground, tint, coverage });
  // Metri della superficie disegnata in un punto: la tessera, poi il fondo; null oltre il margine.
  const metres = (x, z) => {
    const h = plain(x, z);
    return h === null ? backdrop.heightAt(x, z) : shores.meet(h, x, z);
  };
  const lakes = createLakes({ lakes: board.lakes, levels, exag, ground });
  const sea = createSea({ grid, textures, exag, ground });
  const rivers = createRivers({ rivers: board.rivers, heightAt: metres, exag, ground });

  const mesh = new THREE.Group();
  mesh.renderOrder = -1;            // prima di tutto ciò che ci sta sopra, trasparenze comprese
  [tiles, backdrop, lakes, sea, rivers].forEach((part, order) => {
    part.mesh.renderOrder = order;
    mesh.add(part.mesh);
  });

  // Durante la scena di una battaglia si disegna solo il terreno entro SIGHT_KM: oltre è tutto foschia (haze, ground.js).
  const clips = [tiles.mesh, backdrop.mesh].map(createClip);
  function sight(at) {
    for (const c of clips) if (at) c.near(at.x, at.z, SIGHT_KM); else c.whole();
  }

  const land = sampler(textures.margine);
  // Quota della plancia nel punto (x, z), km: 0 in mare e oltre il margine. Dove manca la cella decide la maschera della terra.
  function reliefAt(x, z) {
    if (x >= x0 && x <= x1 && z >= z0 && z <= z1 && grid.hexAt(x, z) < 0 && land(textures.margine.land, x, z) < 128) return 0;
    return Math.max(0, metres(x, z) ?? 0) / 1000 * exag;
  }
  const tops = Float32Array.from({ length: board.n }, (_, i) => reliefAt(board.x[i], board.z[i]));
  // … e quella del centro della cella i.
  const top = i => tops[i];
  // Il campo della battaglia in scena, e la quota di ciò che si vede, campo compreso.
  const field = createField({ ground, tint, water: sea.water, surface: reliefAt, coverage });
  field.mesh.renderOrder = 1;
  mesh.add(field.mesh);
  const surfaceAt = (x, z) => field.heightAt(x, z) ?? reliefAt(x, z);

  // Prima di ogni disegno: distanza della camera dal punto guardato (km), misure della tela in pixel, apertura verticale
  // della camera (radianti) e pixel della tela per pixel della pagina.
  function setView({ dist, width, height, fov, ratio }) {
    ground.uHaze.value = dist;
    ground.uRatio.value = ratio;
    rivers.resize(width, height, fov);
  }

  // Lato lungo delle immagini del riquadro che si stanno usando, in pixel.
  const imageSide = () => ground.tSuolo.value.image.height;

  return { mesh, top, surfaceAt, reliefAt, field, sight, ground, tint, setView, setImages: images => setImages(ground, images), setDetail: backdrop.setDetail, imageSide };
}
