// Utilitários da cena (dono: gráficos): material toon, mesclagem de geometria estática, rng.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

let grad = null;
/** gradientMap de 3 tons (sombra / meio-tom / luz), filtro Nearest = cel-shading. */
export function gradientMap() {
  if (grad) return grad;
  const d = new Uint8Array([105, 105, 105, 255, 180, 180, 180, 255, 255, 255, 255, 255]);
  grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.generateMipmaps = false;
  grad.needsUpdate = true;
  return grad;
}

const matCache = new Map();
/** Material toon compartilhado por cor (cache). */
export function toon(color, opts) {
  if (!opts) {
    const k = String(color);
    if (!matCache.has(k)) matCache.set(k, new THREE.MeshToonMaterial({ color, gradientMap: gradientMap() }));
    return matCache.get(k);
  }
  return new THREE.MeshToonMaterial({ color, gradientMap: gradientMap(), ...opts });
}
export function toonMap(map, opts = {}) {
  return new THREE.MeshToonMaterial({ map, color: '#ffffff', gradientMap: gradientMap(), ...opts });
}
/** Exclui o material do contorno HQ (OutlineEffect). */
export function noOutline(mat) { mat.userData.outlineParameters = { visible: false }; return mat; }
export function outline(mat, thickness = 0.004, color = [0.12, 0.07, 0.05]) {
  mat.userData.outlineParameters = { thickness, color, alpha: 1, visible: true }; return mat;
}

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function mat4(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
}

/**
 * Mesclador de geometria estática: junta tudo por (grupo, material) num Mesh só.
 * b = batch.at('grupo'); b.box(mat, w,h,d, x,y,z, rx,ry,rz) ... ; batch.build() → { grupo: THREE.Group }
 */
export function createBatch() {
  const groups = new Map(); // name → Map(material → geoms[])
  const flags = new Map();
  function push(group, mat, geo, m) {
    if (!groups.has(group)) groups.set(group, new Map());
    const gm = groups.get(group);
    if (!gm.has(mat)) gm.set(mat, []);
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(m);
    gm.get(mat).push(g);
  }
  const geoCache = new Map();
  const cg = (k, f) => { if (!geoCache.has(k)) geoCache.set(k, f()); return geoCache.get(k); };
  function at(group) {
    const api = {
      geo(mat, geo, m) { push(group, mat, geo, m); return api; },
      box(mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { push(group, mat, cg('b', () => new THREE.BoxGeometry(1, 1, 1)), mat4(x, y, z, rx, ry, rz, w, h, d)); return api; },
      cyl(mat, rt, rb, h, x, y, z, rx = 0, ry = 0, rz = 0, seg = 10) { push(group, mat, cg(`c${rt},${rb},${seg}`, () => new THREE.CylinderGeometry(rt, rb, 1, seg)), mat4(x, y, z, rx, ry, rz, 1, h, 1)); return api; },
      sphere(mat, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 8) { push(group, mat, cg(`s${seg}`, () => new THREE.SphereGeometry(1, seg, Math.max(4, seg * 0.6 | 0))), mat4(x, y, z, 0, 0, 0, r * sx, r * sy, r * sz)); return api; },
      torus(mat, r, t, x, y, z, rx = 0, ry = 0, rz = 0, seg = 12) { push(group, mat, cg(`t${r},${t},${seg}`, () => new THREE.TorusGeometry(r, t, 6, seg)), mat4(x, y, z, rx, ry, rz)); return api; },
      cone(mat, r, h, x, y, z, rx = 0, ry = 0, rz = 0, seg = 8) { push(group, mat, cg(`k${seg}`, () => new THREE.ConeGeometry(1, 1, seg)), mat4(x, y, z, rx, ry, rz, r, h, r)); return api; },
      plane(mat, w, h, x, y, z, rx = 0, ry = 0, rz = 0) { push(group, mat, cg('p', () => new THREE.PlaneGeometry(1, 1)), mat4(x, y, z, rx, ry, rz, w, h, 1)); return api; },
    };
    return api;
  }
  function setFlags(group, f) { flags.set(group, f); }
  function build() {
    const out = {};
    for (const [name, gm] of groups) {
      const G = new THREE.Group(); G.name = name;
      const f = flags.get(name) || {};
      for (const [mat, geos] of gm) {
        const merged = mergeGeometries(geos, false);
        geos.forEach(g => g.dispose());
        const mesh = new THREE.Mesh(merged, mat);
        mesh.castShadow = f.cast !== false; mesh.receiveShadow = f.receive !== false;
        mesh.matrixAutoUpdate = false;
        G.add(mesh);
      }
      G.matrixAutoUpdate = false;
      out[name] = G;
    }
    return out;
  }
  return { at, build, setFlags };
}

export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
