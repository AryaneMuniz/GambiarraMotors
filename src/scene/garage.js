// STUB (dono: gráficos) — substituir pela garagem 3D completa.
import * as THREE from 'three';
export async function createGarage(canvas, { gfx }) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: gfx !== 'low' });
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9a15a');
  const cam = new THREE.PerspectiveCamera(65, 1, .1, 200); cam.position.set(0, 1.7, 6);
  scene.add(new THREE.HemisphereLight('#fff3d6', '#5a3a28', 1.2));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: '#9a9087' })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  return {
    update() {}, render() { r.render(scene, cam); },
    resize(w, h) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
    setUpgrades() {}, async carArrive() { await wait(300); }, async carLeave() { await wait(300); }, async goTo() {},
    async openHood() {}, async closeHood() {}, setCustomer() {}, onPick() {}, setCarState() {},
  };
}
