// Garagem 3D da Gambiarra Motors (dono: gráficos). Contrato "cena 3D" de docs/ARCHITECTURE.md.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { buildWorld } from './world.js';
import { createCar, updateCar, loadModel } from './car.js';
import { createCustomer } from './customer.js';
import { soft } from './textures.js';
import { ease, clamp, noOutline } from './kit.js';

const EYE = 1.65;
const SUN_DIR = new THREE.Vector3(0.3, 0.32, 1).normalize(); // pôr do sol: baixo, entrando pela porta
const STATIONS = {
  porta: () => ({ pos: new THREE.Vector3(-0.6, EYE, -4.2), target: new THREE.Vector3(0.3, 1.5, 6) }),
  carro: () => ({ pos: new THREE.Vector3(3.0, EYE, 3.2), target: new THREE.Vector3(0, 0.8, -0.3) }),
  bancada: () => ({ pos: new THREE.Vector3(-4.6, EYE, -3.0), target: new THREE.Vector3(-7, 1.1, -3.1) }),
  balcao: () => ({ pos: new THREE.Vector3(4.4, EYE, 0.6), target: new THREE.Vector3(7, 1.15, 0.6) }),
  radio: () => ({ pos: new THREE.Vector3(5.4, 1.45, 0.15), target: new THREE.Vector3(6.5, 1.2, 0.15) }),
};
const PICK_TO_STATION = { porta: 'porta', carro: 'carro', capo: 'capo', roda: 'roda', bancada: 'bancada', balcao: 'balcao', radio: 'radio', cliente: 'carro' };
const ARRIVE_PTS = [[-26, 11.2], [-9, 11.2], [-2.6, 10.6], [-0.2, 7.6], [0, 3.5], [0, 0]];
const LEAVE_REV = [[0, 0], [0, 3.5], [0.1, 7.2], [1.5, 10.2], [4.5, 11.3]];
const LEAVE_FWD = [[4.5, 11.3], [0, 11.3], [-12, 11.3], [-30, 11.3]];
const curve = (pts) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');

export async function createGarage(canvas, { gfx = 'high' } = {}) {
  const low = gfx === 'low';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: low ? 'low-power' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 0.85 : 1.5));
  renderer.shadowMap.enabled = !low;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const effect = low ? null : new OutlineEffect(renderer, { defaultThickness: 0.0035, defaultColor: [0.16, 0.08, 0.07], defaultAlpha: 1 });

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f4a98a');
  const cam = new THREE.PerspectiveCamera(62, 1, 0.05, 220);

  // luz: céu quente + sol baixo dourado (a única luz com sombra) + "lâmpada" (ambiente que pisca)
  const hemi = new THREE.HemisphereLight('#ffd9c4', '#7a5040', low ? 1.9 : 1.6);
  const amb = new THREE.AmbientLight('#ffe4c0', 0.4);
  const sun = new THREE.DirectionalLight('#ffb46e', low ? 1.4 : 3.2);
  sun.position.copy(SUN_DIR).multiplyScalar(40); sun.target.position.set(0, 0, -1);
  if (!low) {
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    const s = sun.shadow.camera; s.left = -14; s.right = 14; s.top = 12; s.bottom = -12; s.near = 5; s.far = 90;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  }
  scene.add(hemi, amb, sun, sun.target);

  const world = buildWorld({ gfx, sunDir: SUN_DIR });
  scene.add(world.root);
  world.root.updateMatrixWorld(true);

  // ---------- partículas (poeira no raio de sol + fumaça) num único Points ----------
  const N = low ? 70 : 200;
  const pPos = new Float32Array(N * 3), pCol = new Float32Array(N * 4), pSize = new Float32Array(N);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('col', new THREE.BufferAttribute(pCol, 4)); pGeo.setAttribute('size', new THREE.BufferAttribute(pSize, 1));
  const pMat = noOutline(new THREE.ShaderMaterial({
    uniforms: { map: { value: soft() }, scale: { value: 400 } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec4 col; attribute float size; uniform float scale; varying vec4 vC; void main(){ vC=col; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*scale/max(0.1,-mv.z); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec4 vC; void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vC.rgb, vC.a*t.a); if(gl_FragColor.a<0.01) discard; }',
  }));
  const points = new THREE.Points(pGeo, pMat); points.frustumCulled = false; points.renderOrder = 6; scene.add(points);
  const nDust = low ? 30 : 80;
  const parts = [];
  for (let i = 0; i < N; i++) parts.push({ dust: i < nDust, life: 0, max: 1, v: new THREE.Vector3(), p: new THREE.Vector3(), c: 1, s0: 0.1, s1: 0.5, a: 0.6 });
  const resetDust = (q) => { q.p.set(-2.8 + Math.random() * 5.6, 0.3 + Math.random() * 3.4, -4 + Math.random() * 9.5); q.v.set((Math.random() - 0.5) * 0.06, (Math.random() - 0.3) * 0.05, (Math.random() - 0.5) * 0.06); q.life = Math.random() * 8; q.max = 8 + Math.random() * 6; };
  parts.forEach(q => q.dust && resetDust(q));
  let smokeCursor = nDust;
  function emitSmoke(pos, black, up = 0.6) {
    const q = parts[smokeCursor]; smokeCursor = smokeCursor + 1 >= N ? nDust : smokeCursor + 1;
    q.p.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.25, 0, (Math.random() - 0.5) * 0.25));
    q.v.set((Math.random() - 0.5) * 0.25, up + Math.random() * 0.35, (Math.random() - 0.5) * 0.25 + 0.1);
    q.life = 0; q.max = 1.8 + Math.random() * 1.4; q.c = black ? 0.16 : 0.93; q.s0 = 0.12; q.s1 = black ? 0.9 : 1.1; q.a = black ? 0.75 : 0.6;
  }
  function updateParts(dt) {
    for (let i = 0; i < N; i++) {
      const q = parts[i]; q.life += dt;
      if (q.dust) {
        if (q.life > q.max) resetDust(q);
        q.p.addScaledVector(q.v, dt);
        const f = Math.sin((q.life / q.max) * Math.PI);
        pPos.set([q.p.x, q.p.y, q.p.z], i * 3); pCol.set([1, 0.88, 0.66, 0.55 * f], i * 4); pSize[i] = 0.035;
      } else if (q.life < q.max) {
        const k = q.life / q.max;
        q.v.y *= 1 - dt * 0.3; q.p.addScaledVector(q.v, dt);
        pPos.set([q.p.x, q.p.y, q.p.z], i * 3); pCol.set([q.c, q.c * 0.97, q.c * 0.95, q.a * (1 - k) * Math.min(1, k * 6)], i * 4); pSize[i] = q.s0 + (q.s1 - q.s0) * k;
      } else { pCol[i * 4 + 3] = 0; pSize[i] = 0; }
    }
    pGeo.attributes.position.needsUpdate = pGeo.attributes.col.needsUpdate = pGeo.attributes.size.needsUpdate = true;
  }

  // ---------- pássaro lá fora ----------
  const birdMat = noOutline(new THREE.MeshBasicMaterial({ color: '#4a2a3a', side: THREE.DoubleSide }));
  const bird = new THREE.Group(); const wingG = new THREE.PlaneGeometry(0.7, 0.25); wingG.translate(0.35, 0, 0);
  const wl = new THREE.Mesh(wingG, birdMat), wr = new THREE.Mesh(wingG, birdMat); wr.rotation.y = Math.PI; bird.add(wl, wr);
  bird.rotation.x = -Math.PI / 2; bird.visible = false; scene.add(bird);
  let birdT = 3, birdDir = 1;

  // ---------- trânsito na rua ----------
  let traffic = null, trafficT = 6;
  const TRAFFIC_MODELS = ['sedan', 'taxi', 'hatchback-sports', 'suv', 'van', 'truck', 'delivery'];
  const TRAFFIC_COLORS = ['#ff7aa8', '#2ec4d6', '#ffdf00', '#d9622b', '#8fd3c1', '#f4efe6', '#009c3b'];
  async function spawnTraffic() {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const c = await createCar(TRAFFIC_MODELS[(Math.random() * TRAFFIC_MODELS.length) | 0], TRAFFIC_COLORS[(Math.random() * TRAFFIC_COLORS.length) | 0], { hood: false });
    c.root.position.set(-48 * dir, 0, dir > 0 ? 11.2 : 14.8); c.root.rotation.y = dir * Math.PI / 2;
    c.root.traverse(o => { o.castShadow = false; });
    scene.add(c.root); traffic = { car: c, dir, v: 8 + Math.random() * 4 };
  }

  // ---------- carro do serviço ----------
  let car = null, anim = null, bounce = 0, carState = { smoke: null, shaking: false }, smokeAcc = 0;
  const carHits = [];
  function attachCarHits(c) {
    carHits.length = 0;
    const hm = noOutline(new THREE.MeshBasicMaterial({ visible: false }));
    const body = new THREE.Mesh(new THREE.BoxGeometry(c.width, c.height, c.len), hm); body.position.set(0, c.height / 2, (c.frontZ + c.backZ) / 2);
    body.userData = { pick: 'carro', prio: 1 }; c.root.add(body); carHits.push(body);
    if (c.hood) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(c.hood.hw * 1.1, 0.35, c.hood.hl * 1.1), hm); h.position.copy(c.hood.center);
      h.userData = { pick: 'capo', prio: 3 }; c.mesh.add(h); carHits.push(h);
    }
    const w = c.wheels.find(q => q.front && q.left) || c.wheels[0];
    if (w) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.75), hm); r.position.copy(w.node.position); r.position.x += 0.12 * Math.sign(w.node.position.x || 1); r.userData = { pick: 'roda', prio: 3 }; c.mesh.add(r); carHits.push(r); }
  }
  function driveAlong(c, crv, dur, reverse) {
    return new Promise(res => { anim = { c, crv, dur, t: 0, reverse, res, last: crv.getPointAt(0).clone(), yaw: c.root.rotation.y }; });
  }

  // ---------- cliente ----------
  let customer = null;
  const custHit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.8, 0.6), noOutline(new THREE.MeshBasicMaterial({ visible: false })));
  custHit.position.y = 0.9; custHit.userData = { pick: 'cliente', prio: 2 };

  // ---------- câmera POV ----------
  const camState = { pos: new THREE.Vector3(), target: new THREE.Vector3(), yaw: 0, pitch: 0, offYaw: 0, offPitch: 0 };
  let station = 'porta', move = null;
  function stationPose(name) {
    if (name === 'capo') {
      if (car?.hood) { car.root.updateMatrixWorld(true); const hc = car.mesh.localToWorld(car.hood.center.clone()); const front = car.root.localToWorld(new THREE.Vector3(0, 0, car.frontZ)); const dir = front.clone().sub(car.root.position).setY(0).normalize(); return { pos: front.clone().addScaledVector(dir, 1.05).setY(hc.y + 1.05), target: hc }; }
      return { pos: new THREE.Vector3(0, 1.8, -3.7), target: new THREE.Vector3(0, 0.8, -1.8) };
    }
    if (name === 'roda') {
      const w = car && (car.wheels.find(q => q.front && q.left) || car.wheels[0]);
      if (w) { const wp = w.node.getWorldPosition(new THREE.Vector3()); const sg = Math.sign(wp.x) || -1; return { pos: new THREE.Vector3(wp.x + sg * 1.4, 1.15, wp.z - 0.6), target: wp.add(new THREE.Vector3(0, 0.05, 0)) }; }
      return { pos: new THREE.Vector3(-2.6, 1.15, -1.6), target: new THREE.Vector3(-1, 0.45, -1.1) };
    }
    return (STATIONS[name] || STATIONS.porta)();
  }
  { const p = stationPose('porta'); camState.pos.copy(p.pos); camState.target.copy(p.target); }
  function applyCam(t) {
    const d = camState.target.clone().sub(camState.pos);
    const yaw0 = Math.atan2(d.x, d.z), pitch0 = Math.asin(clamp(d.y / d.length(), -1, 1));
    const yaw = yaw0 + camState.offYaw, pitch = clamp(pitch0 + camState.offPitch, -1.2, 1.2);
    cam.position.copy(camState.pos);
    if (move) cam.position.y += Math.sin(t * 9) * 0.02 * Math.sin(Math.PI * move.k);
    cam.lookAt(cam.position.x + Math.sin(yaw) * Math.cos(pitch), cam.position.y + Math.sin(pitch), cam.position.z + Math.cos(yaw) * Math.cos(pitch));
  }

  // ---------- entrada (arrastar para olhar, clicar para escolher) ----------
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  const pickCbs = [];
  let hover = null, drag = null;
  const hl = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), noOutline(new THREE.LineBasicMaterial({ color: '#ffdf00', transparent: true, depthTest: false })));
  hl.renderOrder = 10; hl.visible = false; scene.add(hl);
  const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function pickAt(cx, cy) {
    const rc = canvas.getBoundingClientRect();
    ndc.set(((cx - rc.left) / rc.width) * 2 - 1, -((cy - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const list = [...world.pick, ...carHits, ...(customer ? [custHit] : [])];
    const hits = ray.intersectObjects(list, false).filter(h => visibleChain(h.object.parent) && h.distance < 14);
    hits.sort((a, b) => (b.object.userData.prio - a.object.userData.prio) || (a.distance - b.distance));
    return hits[0]?.object || null;
  }
  const box3 = new THREE.Box3();
  function setHover(o) {
    hover = o; hl.visible = !!o; canvas.style.cursor = o ? 'pointer' : (drag ? 'grabbing' : 'grab');
    if (o) { box3.setFromObject(o); box3.getCenter(hl.position); box3.getSize(hl.scale); hl.scale.multiplyScalar(1.03); }
  }
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }; try { canvas.setPointerCapture(e.pointerId); } catch {} });
  canvas.addEventListener('pointermove', (e) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      camState.offYaw = clamp(camState.offYaw - dx * 0.005, -1.1, 1.1); camState.offPitch = clamp(camState.offPitch - dy * 0.004, -0.6, 0.6);
    } else if (e.pointerType === 'mouse') setHover(pickAt(e.clientX, e.clientY));
  });
  const end = (e) => {
    if (!drag) return;
    const click = drag.moved < 8; drag = null;
    if (click) {
      const o = pickAt(e.clientX, e.clientY);
      if (o) {
        const name = o.userData.pick;
        if (!move && PICK_TO_STATION[name] && PICK_TO_STATION[name] !== station) api.goTo(PICK_TO_STATION[name]);
        pickCbs.forEach(cb => cb({ name }));
      }
    }
    canvas.style.cursor = hover ? 'pointer' : 'grab';
  };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', () => { drag = null; });

  // ---------- melhorias ----------
  let ups = {};

  let time = 0;
  const api = {
    renderer, scene, camera: cam,
    update(dt) {
      time += dt;
      // câmera
      if (move) {
        move.t += dt; move.k = Math.min(1, move.t / move.dur); const e = ease(move.k);
        camState.pos.lerpVectors(move.p0, move.p1, e); camState.target.lerpVectors(move.t0, move.t1, e);
        camState.offYaw *= 1 - Math.min(1, dt * 4); camState.offPitch *= 1 - Math.min(1, dt * 4);
        if (move.k >= 1) { const r = move.res; move = null; r(); }
      } else if (!drag) { camState.offYaw *= 1 - Math.min(1, dt * 0.25); camState.offPitch *= 1 - Math.min(1, dt * 0.25); }
      applyCam(time);
      // carro andando
      if (anim) {
        anim.t += dt; const k = Math.min(1, anim.t / anim.dur);
        const u = anim.reverse ? ease(k) : 1 - Math.pow(1 - k, 2.2);
        const p = anim.crv.getPointAt(u), tg = anim.crv.getTangentAt(u);
        const dist = p.distanceTo(anim.last) * (anim.reverse ? -1 : 1); anim.last.copy(p);
        const yaw = anim.reverse ? Math.atan2(-tg.x, -tg.z) : Math.atan2(tg.x, tg.z);
        let dy = yaw - anim.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); anim.yaw = yaw;
        anim.c.root.position.copy(p); anim.c.root.rotation.y = yaw;
        updateCar(anim.c, dt, { dist, steer: clamp(dy / Math.max(1e-3, Math.abs(dist)) * 1.6, -0.5, 0.5) * (anim.reverse ? -1 : 1) });
        anim.c.tilt.rotation.x = -clamp(dist / Math.max(dt, 1e-3) * 0.004, -0.03, 0.03);
        if (k >= 1) { const r = anim.res; anim = null; bounce = 1; r(); }
      } else if (car) updateCar(car, dt);
      if (car && !anim) {
        bounce = Math.max(0, bounce - dt * 0.8);
        car.tilt.rotation.x = Math.sin(time * 11) * 0.035 * bounce * bounce;
        if (carState.shaking) { car.tilt.position.y = Math.abs(Math.sin(time * 47)) * 0.012; car.tilt.rotation.z = Math.sin(time * 31) * 0.008; }
        else { car.tilt.position.y = 0; car.tilt.rotation.z = 0; }
      }
      // fumaça
      if (car && carState.smoke) {
        smokeAcc += dt * (low ? 10 : 26);
        while (smokeAcc >= 1) {
          smokeAcc -= 1;
          const black = carState.smoke === 'black';
          const fromHood = !black && car.hood && Math.random() < 0.55;
          const p = fromHood ? car.mesh.localToWorld(car.hood.center.clone()).add(new THREE.Vector3(0, 0.08, 0)) : car.root.localToWorld(car.exhaust.clone());
          emitSmoke(p, black, fromHood ? 0.7 : 0.35);
        }
      }
      updateParts(dt);
      // cliente
      if (customer) customer.update(dt, cam.position);
      // ventilador, lâmpada piscando
      if (ups.ventilador) { world.rotor.rotation.z += dt * 22; world.fan.rotation.y = -Math.PI / 2 + Math.sin(time * 0.6) * 0.5; }
      if (!ups.luz) {
        const f = (Math.sin(time * 37) > 0.93 || Math.sin(time * 2.3 + Math.sin(time * 13)) > 0.97) ? 0.05 : 1;
        amb.intensity = 0.15 + 0.3 * f; world.bulbMat.color.setScalar(f > 0.5 ? 1 : 0.35);
      } else amb.intensity = 0.75;
      // pássaro
      birdT -= dt;
      if (birdT <= 0 && !bird.visible) { bird.visible = true; birdDir = Math.random() < 0.5 ? 1 : -1; bird.position.set(-60 * birdDir, 10 + Math.random() * 5, 30 + Math.random() * 15); bird.rotation.z = birdDir > 0 ? 0 : Math.PI; }
      if (bird.visible) {
        bird.position.x += birdDir * dt * 9; bird.position.y += Math.sin(time * 1.5) * dt * 0.5;
        const fl = Math.sin(time * 14) * 0.7; wl.rotation.x = fl; wr.rotation.x = fl;
        if (Math.abs(bird.position.x) > 62) { bird.visible = false; birdT = 10 + Math.random() * 14; }
      }
      // trânsito
      if (traffic) {
        traffic.car.root.position.x += traffic.dir * traffic.v * dt; updateCar(traffic.car, dt, { dist: traffic.v * dt });
        if (Math.abs(traffic.car.root.position.x) > 50) { scene.remove(traffic.car.root); traffic = null; trafficT = 7 + Math.random() * 12; }
      } else if ((trafficT -= dt) <= 0 && !anim) { trafficT = 999; spawnTraffic().catch(() => { trafficT = 20; }); }
      if (hl.visible) hl.material.opacity = 0.55 + Math.sin(time * 6) * 0.35;
    },
    render() { if (effect) effect.render(scene, cam); else renderer.render(scene, cam); },
    resize(w, h) {
      renderer.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.fov = cam.aspect < 1 ? 78 : 62; cam.updateProjectionMatrix();
      pMat.uniforms.scale.value = (h * renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
    },
    setUpgrades(u) { ups = { ...(u || {}) }; world.setUpgrades(ups); },
    async carArrive({ model = 'sedan', color = '#d9622b' } = {}) {
      if (car) { scene.remove(car.root); car = null; carHits.length = 0; }
      if (traffic) { scene.remove(traffic.car.root); traffic = null; trafficT = 12; }
      const c = await createCar(model, color);
      car = c; attachCarHits(c); scene.add(c.root);
      const crv = curve(ARRIVE_PTS);
      c.root.position.copy(crv.getPointAt(0)); c.root.rotation.y = Math.PI / 2;
      await driveAlong(c, crv, low ? 5 : 5.5, false);
    },
    async carLeave() {
      if (!car) return;
      const c = car;
      if (c.hood && c.hoodTarget > 0) { c.hoodTarget = 0; await wait(700); }
      carState = { smoke: null, shaking: false };
      await driveAlong(c, curve(LEAVE_REV), 3.6, true);
      await driveAlong(c, curve(LEAVE_FWD), 3.2, false);
      scene.remove(c.root); if (car === c) { car = null; carHits.length = 0; }
    },
    goTo(name) {
      if (!PICK_TO_STATION[name] && !STATIONS[name]) name = 'porta';
      station = name;
      const p = stationPose(name);
      const dist = camState.pos.distanceTo(p.pos);
      if (move) { const r = move.res; move = null; r(); }
      return new Promise(res => { move = { p0: camState.pos.clone(), p1: p.pos, t0: camState.target.clone(), t1: p.target, t: 0, k: 0, dur: clamp(0.5 + dist * 0.22, 0.6, 1.8), res }; });
    },
    async openHood() { if (car?.hood) { car.hoodTarget = 1; await wait(900); } },
    async closeHood() { if (car?.hood) { car.hoodTarget = 0; await wait(800); } },
    setCustomer(look) {
      if (customer) { scene.remove(customer.root); customer = null; }
      if (!look) return;
      customer = createCustomer(look);
      customer.root.position.set(4.1, 0, 0.9); customer.root.rotation.y = -0.45;
      customer.root.add(custHit); scene.add(customer.root);
    },
    onPick(cb) { pickCbs.push(cb); return () => { const i = pickCbs.indexOf(cb); if (i >= 0) pickCbs.splice(i, 1); }; },
    setCarState(s) { carState = { smoke: s?.smoke || null, shaking: !!s?.shaking }; },
    get station() { return station; },
  };
  api.setUpgrades({});
  // pré-carrega os modelos mais comuns em segundo plano
  ['sedan', 'hatchback-sports', 'taxi', 'suv'].forEach(m => loadModel(m).catch(() => {}));
  return api;
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
