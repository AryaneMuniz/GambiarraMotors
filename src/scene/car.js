// Carros Kenney (CC0) em toon, tingidos com a cor do job, com capô procedural e motor (dono: gráficos).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { toon, gradientMap } from './kit.js';

export const CAR_SCALE = 1.55;
const BASE = new URL('../../assets/models/carkit/', import.meta.url).href;
const loader = new GLTFLoader();
const cache = new Map();
export function loadModel(name) {
  if (!cache.has(name)) cache.set(name, loader.loadAsync(BASE + name + '.glb').then(g => g.scene));
  return cache.get(name);
}

const NO_TINT = new Set(['police', 'ambulance', 'firetruck']);
const tintCache = new Map();
const WHEEL_RE = /^wheel-(front|back)-(left|right)$/;

/** Acha a "célula" da paleta mais usada (com cor) pela carroceria: é a pintura. */
function paintCell(bodyGeo, img) {
  const uv = bodyGeo.attributes.uv, pos = bodyGeo.attributes.position, idx = bodyGeo.index;
  const area = new Map(); const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const n = idx ? idx.count : pos.count;
  for (let i = 0; i < n; i += 3) {
    const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
    const ar = b.sub(a).cross(c.sub(a)).length();
    const u = (uv.getX(i0) + uv.getX(i1) + uv.getX(i2)) / 3, v = (uv.getY(i0) + uv.getY(i1) + uv.getY(i2)) / 3;
    const k = (Math.floor(u * 16) & 15) + ',' + (Math.floor(v * 4) & 3);
    area.set(k, (area.get(k) || 0) + ar);
  }
  const g = img.getContext('2d');
  let best = null, bestA = 0;
  for (const [k, ar] of area) {
    const [cx, cy] = k.split(',').map(Number);
    const p = g.getImageData(cx * 32 + 4, cy * 128 + 20, 1, 1).data;
    const mx = Math.max(p[0], p[1], p[2]), mn = Math.min(p[0], p[1], p[2]);
    const sat = mx ? (mx - mn) / mx : 0;
    if ((sat > 0.25 || mx > 235) && mx > 60 && ar > bestA) { best = [cx, cy]; bestA = ar; }
  }
  return best;
}

function tintedMap(model, orig, bodyGeo, color) {
  const key = model + color;
  if (tintCache.has(key)) return tintCache.get(key);
  const img = orig.image, W = img.width, H = img.height;
  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H;
  const g = cvs.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const cell = paintCell(bodyGeo, cvs);
  let paint = new THREE.Color('#888');
  if (cell) {
    const sx = (cell[0] & ~1) * (W / 16), sy = cell[1] * (H / 4), sw = W / 8, sh = H / 4;
    const d = g.getImageData(sx, sy, sw, sh);
    const ref = d.data; const i0 = ((20 * sw) + 4) * 4;
    const refL = (ref[i0] * 0.3 + ref[i0 + 1] * 0.59 + ref[i0 + 2] * 0.11) || 1;
    const tc = new THREE.Color(color);
    paint = tc.clone();
    const tr = tc.r * 255, tg = tc.g * 255, tb = tc.b * 255;
    for (let i = 0; i < ref.length; i += 4) {
      const l = Math.min(1.25, (ref[i] * 0.3 + ref[i + 1] * 0.59 + ref[i + 2] * 0.11) / refL);
      ref[i] = Math.min(255, tr * l); ref[i + 1] = Math.min(255, tg * l); ref[i + 2] = Math.min(255, tb * l);
    }
    g.putImageData(d, sx, sy);
  }
  const t = new THREE.CanvasTexture(cvs);
  t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = orig.magFilter; t.minFilter = orig.minFilter;
  const out = { map: t, paint };
  tintCache.set(key, out);
  return out;
}

/** Cria uma instância de carro. opts.hood=false para carros de passagem (rua). */
export async function createCar(model, color, { hood = true } = {}) {
  let tpl;
  try { tpl = await loadModel(model); } catch { tpl = await loadModel('sedan'); model = 'sedan'; }
  const root = new THREE.Group(); root.name = 'carro';
  const tilt = new THREE.Group(); root.add(tilt);
  const m = tpl.clone(true); m.scale.setScalar(CAR_SCALE); tilt.add(m);
  m.updateMatrixWorld(true);
  let body = null; const wheels = [];
  m.traverse(o => { if (o.isMesh && o.name === 'body') body = o; if (!body && o.name === 'body' && o.children[0]?.isMesh) body = o; });
  if (!body) m.traverse(o => { if (!body && o.isMesh && !/wheel/.test(o.name)) body = o; });
  m.traverse(o => { if (WHEEL_RE.test(o.name)) { o.rotation.order = 'YXZ'; wheels.push({ node: o, front: o.name.includes('front'), left: o.name.includes('left') }); } });
  const bodyMesh = body.isMesh ? body : body.children.find(c => c.isMesh);
  const origMat = bodyMesh.material;
  const tint = NO_TINT.has(model) || !color ? { map: origMat.map, paint: new THREE.Color(color || '#ccc') } : tintedMap(model, origMat.map, bodyMesh.geometry, color);
  const paintMat = new THREE.MeshToonMaterial({ map: tint.map, gradientMap: gradientMap() });
  const plainMat = new THREE.MeshToonMaterial({ map: origMat.map, gradientMap: gradientMap() });
  m.traverse(o => { if (o.isMesh) { o.material = /wheel/.test(o.name) ? plainMat : paintMat; o.castShadow = true; o.receiveShadow = true; } });

  // dimensões em coordenadas do modelo (antes da escala)
  const bb = new THREE.Box3().setFromObject(bodyMesh); bb.applyMatrix4(new THREE.Matrix4().copy(m.matrixWorld).invert());
  const len = bb.max.z - bb.min.z, wid = bb.max.x - bb.min.x;
  const car = { model, root, tilt, mesh: m, wheels, paint: tint.paint, len: len * CAR_SCALE, width: wid * CAR_SCALE, height: bb.max.y * CAR_SCALE,
    frontZ: bb.max.z * CAR_SCALE, backZ: bb.min.z * CAR_SCALE, hood: null, hoodOpen: 0, hoodTarget: 0, exhaust: new THREE.Vector3(wid * 0.3, 0.25, bb.min.z - 0.02).multiplyScalar(CAR_SCALE) };

  if (hood) car.hood = buildHood(car, bodyMesh, bb, m);
  return car;
}

function buildHood(car, bodyMesh, bb, m) {
  // mede a altura do capô com raycast de cima para baixo no corpo
  const ray = new THREE.Raycaster(); const down = new THREE.Vector3(0, -1, 0);
  const inv = new THREE.Matrix4().copy(m.matrixWorld);
  const h = (x, z) => {
    const o = new THREE.Vector3(x, bb.max.y + 1, z).applyMatrix4(inv);
    ray.set(o, down); const hit = ray.intersectObject(bodyMesh, false)[0];
    if (!hit) return null;
    return hit.point.clone().applyMatrix4(new THREE.Matrix4().copy(m.matrixWorld).invert()).y;
  };
  const zf = bb.max.z - 0.1; const h0 = h(0, zf) ?? bb.max.y * 0.5;
  let zb = zf;
  const len = bb.max.z - bb.min.z;
  for (let z = zf; z > bb.max.z - len * 0.42; z -= 0.02) { const y = h(0, z); if (y == null || y > h0 + 0.14) break; zb = z; }
  if (zf - zb < 0.28) zb = zf - 0.28;
  const hb = h(0, zb + 0.02) ?? h0;
  const hl = zf - zb, hw = (bb.max.x - bb.min.x) * 0.72, bay = 0.1, th = 0.03;
  const paint = toon(car.paint.getStyle());
  const grp = new THREE.Group(); grp.name = 'capo'; m.add(grp);
  const slope = Math.atan2(h0 - hb, hl);
  const base = new THREE.Group(); base.position.set(0, hb, zb); base.rotation.x = -slope; grp.add(base); // eixo z ao longo do capô
  // cofre: fundo escuro + paredes na cor do carro
  const dark = toon('#2b2a2c');
  const add = (geo, mat, x, y, z, p = base) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  add(new THREE.BoxGeometry(hw, 0.01, hl), dark, 0, 0.006, hl / 2);
  add(new THREE.BoxGeometry(0.02, bay, hl), paint, -hw / 2, bay / 2, hl / 2); add(new THREE.BoxGeometry(0.02, bay, hl), paint, hw / 2, bay / 2, hl / 2);
  add(new THREE.BoxGeometry(hw, bay, 0.02), paint, 0, bay / 2, hl); add(new THREE.BoxGeometry(hw, bay, 0.02), paint, 0, bay / 2, 0);
  // motor
  const eng = new THREE.Group(); eng.name = 'motor'; base.add(eng);
  const cz = hl * 0.5;
  add(new THREE.BoxGeometry(hw * 0.45, 0.07, hl * 0.5), toon('#55595f'), 0, 0.04, cz, eng);
  add(new THREE.BoxGeometry(hw * 0.38, 0.03, hl * 0.4), toon('#c8352b'), 0, 0.09, cz, eng); // tampa de válvulas
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.025, 10), toon('#ffdf00'), hw * 0.1, 0.115, cz + hl * 0.1, eng); // tampa do óleo
  for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 6), toon('#1d4fa3'), -hw * 0.12 + i * hw * 0.08, 0.12, cz - hl * 0.12, eng); // cabos de vela
  const af = add(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 14), toon('#232323'), -hw * 0.33, 0.06, cz - hl * 0.1, eng); void af;
  add(new THREE.BoxGeometry(0.12, 0.07, 0.09), toon('#1e1e1e'), hw * 0.33, 0.04, cz + hl * 0.2, eng); // bateria
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8), toon('#c8352b'), hw * 0.3, 0.085, cz + hl * 0.2 + 0.025, eng);
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8), toon('#111111'), hw * 0.36, 0.085, cz + hl * 0.2 + 0.025, eng);
  add(new THREE.BoxGeometry(hw * 0.85, 0.06, 0.02), toon('#3a4047'), 0, 0.04, hl - 0.04, eng); // radiador
  add(new THREE.BoxGeometry(0.06, 0.05, 0.06), toon('#e9f2f2'), hw * 0.33, 0.04, cz - hl * 0.25, eng); // reservatório
  const pul = add(new THREE.CylinderGeometry(0.035, 0.035, 0.015, 12), toon('#8b8f94'), -hw * 0.2, 0.05, hl * 0.85, eng); pul.rotation.z = Math.PI / 2;
  // tampa (dobradiça perto do para-brisa)
  const hinge = new THREE.Group(); hinge.position.set(0, bay, 0); base.add(hinge);
  const lid = add(new THREE.BoxGeometry(hw + 0.04, th, hl + 0.02), paint, 0, th / 2, hl / 2 + 0.005, hinge);
  lid.name = 'tampa';
  // ponto do capô para câmera/pick (coordenadas do modelo)
  const center = new THREE.Vector3(0, hb + bay, zb + hl / 2);
  return { hinge, base, hl, hw, center };
}

/** Anima rodas, capô; chamado a cada quadro. */
export function updateCar(car, dt, { dist = 0, steer = 0 } = {}) {
  const spin = dist / 0.3; // raio da roda no modelo (0,3) — dist em metros / escala
  for (const w of car.wheels) { w.node.rotation.x += spin / CAR_SCALE; if (w.front) w.node.rotation.y = steer; }
  if (car.hood) {
    const k = 1 - Math.exp(-dt * 5);
    car.hoodOpen += (car.hoodTarget - car.hoodOpen) * k;
    car.hood.hinge.rotation.x = -car.hoodOpen * 1.15;
  }
}
