// Cliente low-poly estilizado com idle (respira, gesticula, olha pra câmera). Dono: gráficos.
import * as THREE from 'three';
import { toon } from './kit.js';

const SKINS = ['#f7d5b5', '#e9b48c', '#cf9065', '#a96a40', '#7b4a2b', '#4d2d1b'];
const LONG = new Set(['longo', 'cacheado', 'black', 'trancas', 'dread', 'rabo']);

export function createCustomer(look = {}) {
  const mina = look.body === 'mina';
  const skin = toon(SKINS[Math.max(0, Math.min(5, look.skin | 0))]);
  const outfit = toon(look.outfit || '#009c3b');
  const hairC = toon(look.hairColor || '#2a1810');
  const pants = toon(mina ? '#3a4a7a' : '#4a4038'), shoe = toon('#f4efe6');
  const root = new THREE.Group(); root.name = 'cliente';
  const M = (g, m, x, y, z, p = root) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const hipW = mina ? 0.17 : 0.19;
  for (const s of [-1, 1]) { M(new THREE.CylinderGeometry(0.075, 0.065, 0.82, 7), pants, s * hipW / 2, 0.43, 0); M(new THREE.BoxGeometry(0.12, 0.07, 0.24), shoe, s * hipW / 2, 0.035, 0.04); }
  const torso = new THREE.Group(); torso.position.y = 0.86; root.add(torso);
  M(new THREE.CylinderGeometry(mina ? 0.17 : 0.2, mina ? 0.15 : 0.18, 0.56, 8), outfit, 0, 0.28, 0, torso);
  M(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 6), skin, 0, 0.6, 0, torso);
  const head = new THREE.Group(); head.position.y = 0.76; torso.add(head);
  M(new THREE.IcosahedronGeometry(0.13, 1), skin, 0, 0, 0, head).scale.set(1, 1.12, 1);
  for (const s of [-1, 1]) M(new THREE.SphereGeometry(0.018, 5, 4), toon('#1a1210'), s * 0.045, 0.02, 0.118, head);
  M(new THREE.BoxGeometry(0.05, 0.012, 0.01), toon('#8a3b2e'), 0, -0.05, 0.122, head);
  if (look.hair !== 'careca') {
    const cap = M(new THREE.SphereGeometry(0.14, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), hairC, 0, 0.02, -0.01, head);
    if (look.hair === 'black' || look.hair === 'cacheado') cap.scale.setScalar(1.35);
    if (look.hair === 'topete') M(new THREE.BoxGeometry(0.12, 0.08, 0.1), hairC, 0, 0.14, 0.06, head);
    if (look.hair === 'coque') M(new THREE.SphereGeometry(0.07, 7, 5), hairC, 0, 0.17, -0.06, head);
    if (LONG.has(look.hair) && look.hair !== 'black' && look.hair !== 'cacheado') M(new THREE.BoxGeometry(0.26, 0.32, 0.08), hairC, 0, -0.12, -0.09, head);
    if (look.hair === 'chanel') M(new THREE.BoxGeometry(0.3, 0.14, 0.24), hairC, 0, -0.04, -0.03, head);
  }
  if (look.hat) {
    const hatC = toon(look.hatColor || '#d9622b');
    if (look.hat === 'chapeu_palha') { M(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 12), toon('#e6c46a'), 0, 0.1, 0, head); M(new THREE.CylinderGeometry(0.12, 0.14, 0.12, 10), toon('#e6c46a'), 0, 0.16, 0, head); }
    else if (look.hat === 'bone' || look.hat === 'bone_aba_reta') { M(new THREE.SphereGeometry(0.145, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), hatC, 0, 0.05, 0, head); M(new THREE.BoxGeometry(0.2, 0.015, 0.14), hatC, 0, 0.05, 0.16, head).rotation.x = look.hat === 'bone' ? 0.2 : 0; }
    else M(new THREE.CylinderGeometry(0.145, 0.14, 0.07, 10), hatC, 0, 0.07, 0, head);
  }
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * (mina ? 0.2 : 0.24), 0.52, 0); torso.add(sh);
    M(new THREE.CylinderGeometry(0.055, 0.05, 0.3, 6), outfit, 0, -0.14, 0, sh);
    const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
    M(new THREE.CylinderGeometry(0.045, 0.04, 0.28, 6), skin, 0, -0.14, 0, el);
    M(new THREE.SphereGeometry(0.05, 6, 4), skin, 0, -0.3, 0, el);
    sh.rotation.z = s * 0.12; arms.push({ sh, el, s });
  }
  let t = Math.random() * 10;
  function update(dt, camPos) {
    t += dt;
    torso.scale.y = 1 + Math.sin(t * 2.2) * 0.015;
    torso.rotation.z = Math.sin(t * 0.7) * 0.03;
    // gesticula de vez em quando (braço direito)
    const g = Math.max(0, Math.sin(t * 0.9)) ** 2;
    arms[1].sh.rotation.x = -g * 1.1 + Math.sin(t * 6) * 0.15 * g; arms[1].el.rotation.x = -g * 0.9;
    arms[0].sh.rotation.x = Math.sin(t * 1.3) * 0.08; arms[0].el.rotation.x = -0.15;
    if (camPos) {
      const want = Math.atan2(camPos.x - root.position.x, camPos.z - root.position.z);
      let d = want - root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      root.rotation.y += d * Math.min(1, dt * 1.5);
      head.rotation.y = Math.sin(t * 0.5) * 0.25;
    }
  }
  return { root, update };
}
