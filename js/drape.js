// Segni piatti stesi sul rilievo: ogni vertice prende la quota del suolo che ha sotto.
import * as THREE from "three";

// Anello piatto di raggi inner e outer in segments tratti. Con hex è il contorno di un esagono con le punte a nord e a sud
// (segments multiplo di 6), e i raggi sono quelli dei suoi vertici.
export function flatRing(inner, outer, segments, hex = false) {
  const g = new THREE.RingGeometry(inner, outer, segments, 1, Math.PI / 2).rotateX(-Math.PI / 2);
  if (!hex) return g;
  const pos = g.attributes.position;
  for (let v = 0; v < pos.count; v++) {
    const x = pos.getX(v), z = pos.getZ(v), turn = Math.atan2(x, -z) / (Math.PI / 3);      // giri di 60° da nord
    const k = Math.cos(Math.PI / 6) / Math.cos((turn - Math.floor(turn + 1e-6) - 0.5) * Math.PI / 3);
    pos.setXYZ(v, x * k, 0, z * k);
  }
  return g;
}

// Porta il materiale km chilometri più vicino alla camera solo per la prova di profondità: ciò che è steso sul suolo non
// affonda nelle sue pieghe, un monte che gli sta davanti lo copre.
export function nearer(material, km) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
      vec4 lifted = projectionMatrix * vec4(mvPosition.xyz * (1. - ${km.toFixed(3)} / length(mvPosition.xyz)), 1.);
      gl_Position.z = lifted.z / lifted.w * gl_Position.w;`);
  };
  material.customProgramCacheKey = () => `nearer ${km}`;
  return material;
}

// flat = geometria piatta attorno all'origine, nel piano y = 0; surface(x, z) = quota del suolo in km; lift = km sopra il suolo.
// lay(at, scale, ground) la stende attorno al punto at = {x, y, z}, ingrandita scale volte: mesh sta in un gruppo posato in at;
// ground cambia quando cambia il suolo che surface dà.
export function drape(flat, material, surface, lift) {
  const mesh = new THREE.Mesh(flat, material), pos = flat.attributes.position, unit = Float32Array.from(pos.array);
  mesh.frustumCulled = false;
  let laid = null;
  function lay({ x, y, z }, scale, ground = 0) {
    if (laid && laid.x === x && laid.y === y && laid.z === z && laid.scale === scale && laid.ground === ground) return;
    laid = { x, y, z, scale, ground };
    for (let v = 0; v < pos.count; v++) {
      const dx = unit[3 * v] * scale, dz = unit[3 * v + 2] * scale;
      pos.setXYZ(v, dx, surface(x + dx, z + dz) - y + lift, dz);
    }
    pos.needsUpdate = true;
  }
  return { mesh, lay };
}
