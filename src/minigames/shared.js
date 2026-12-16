// Base comum dos minigames de conserto (dono: consertos).
// createStage() monta canvas + renderer Three.js + HUD em HTML dentro do container,
// e oferece "primitivas" de interação que devolvem Promise (pick, turn, torque, hold, choose...).
// Desistir cancela tudo: as Promises pendentes rejeitam com Cancelled.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
export { THREE };

export const PAL = {
  verde: '#009c3b', amarelo: '#ffdf00', azul: '#002776', piscina: '#2ec4d6', tijolo: '#d9622b',
  rosa: '#ff7aa8', cal: '#f4efe6', agua: '#8fd3c1', tinta: '#1d1410',
};

export class Cancelled extends Error { constructor() { super('cancelado'); this.name = 'Cancelled'; } }

export const ease = {
  inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  out: (k) => 1 - Math.pow(1 - k, 3),
  in: (k) => k * k * k,
  lin: (k) => k,
  back: (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// azulejo português (azul e branco) bem apagado no fundo
const AZULEJO = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#f4efe6"/><rect x="1" y="1" width="62" height="62" fill="none" stroke="#002776" stroke-width="2"/><path d="M32 6 C40 20 44 24 58 32 C44 40 40 44 32 58 C24 44 20 40 6 32 C20 24 24 20 32 6Z" fill="#2e5aa8"/><circle cx="32" cy="32" r="7" fill="#f4efe6"/><circle cx="32" cy="32" r="3" fill="#002776"/><path d="M0 0h10L0 10ZM64 0h-10L64 10ZM0 64h10L0 54ZM64 64h-10L64 54Z" fill="#2e5aa8"/></svg>`);

const CSS = `
.gm-mg{position:absolute;inset:0;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;
 font-family:'Trebuchet MS','Segoe UI',system-ui,sans-serif;color:#1d1410;
 background:radial-gradient(ellipse at 50% 35%,rgba(120,72,40,.55),rgba(29,20,16,.96) 75%),url("data:image/svg+xml,${AZULEJO}") 0 0/64px 64px,#1d1410}
.gm-mg *{box-sizing:border-box}
.gm-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.gm-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.gm-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:flex-start;gap:10px;padding:10px 12px;pointer-events:none;flex-wrap:wrap}
.gm-title{pointer-events:none;background:#009c3b;color:#ffdf00;border:3px solid #1d1410;border-radius:10px;padding:6px 14px 7px;
 font:900 clamp(17px,2.6vw,25px)/1.05 'Arial Black','Segoe UI Black',Impact,system-ui;letter-spacing:.5px;transform:rotate(-1.2deg);
 box-shadow:3px 4px 0 #1d1410;text-shadow:2px 2px 0 #1d1410}
.gm-steps{flex:1;min-width:200px;display:flex;gap:4px;margin-top:4px}
.gm-steps i{flex:1;font:700 11px/1.1 system-ui;font-style:normal;color:#f4efe6;background:rgba(244,239,230,.16);border:2px solid rgba(29,20,16,.8);
 border-radius:6px;padding:5px 4px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gm-steps i.done{background:#009c3b;color:#fff}
.gm-steps i.cur{background:#ffdf00;color:#1d1410;transform:translateY(-1px);box-shadow:0 3px 0 #1d1410}
.gm-quit{pointer-events:auto;min-height:48px;min-width:104px;font:800 17px system-ui;color:#fff;background:#d9622b;border:3px solid #1d1410;border-radius:12px;
 box-shadow:2px 3px 0 #1d1410;cursor:pointer;padding:6px 14px}
.gm-quit.sure{background:#b3261e}
.gm-capr{position:absolute;left:14px;top:64px;display:flex;align-items:center;gap:6px;font:800 12px system-ui;color:#f4efe6;text-shadow:1px 1px 0 #1d1410;pointer-events:none}
.gm-capr i{display:block;width:110px;height:12px;border:2px solid #1d1410;border-radius:6px;background:#f4efe6;overflow:hidden}
.gm-capr b{display:block;height:100%;width:100%;background:#009c3b;transition:width .3s,background .3s}
.gm-instr{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(680px,calc(100vw - 150px));
 background:#f4efe6;border:4px solid #002776;border-radius:14px;padding:10px 16px;font:800 clamp(16px,2.3vw,21px)/1.25 'Trebuchet MS',system-ui;
 box-shadow:4px 5px 0 #1d1410;pointer-events:none;text-align:center}
.gm-instr.flash{animation:gmflash .45s}
@keyframes gmflash{0%{transform:translateX(-50%) scale(1.06);background:#ffdf00}100%{transform:translateX(-50%) scale(1)}}
.gm-pop{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%) scale(.6);opacity:0;pointer-events:none;
 font:900 clamp(20px,3.4vw,32px)/1.1 'Arial Black',system-ui;padding:10px 18px;border:4px solid #1d1410;border-radius:14px;box-shadow:4px 5px 0 #1d1410;
 text-align:center;max-width:86vw;transition:opacity .18s,transform .18s}
.gm-pop.on{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-1.5deg)}
.gm-pop.ok{background:#009c3b;color:#ffdf00}.gm-pop.bad{background:#d9622b;color:#fff}.gm-pop.info{background:#2ec4d6;color:#1d1410}
.gm-hold{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:118px;height:118px;border-radius:50%;
 border:4px solid #1d1410;box-shadow:3px 4px 0 #1d1410;cursor:pointer;pointer-events:auto;touch-action:none;
 background:conic-gradient(#009c3b calc(var(--p,0)*1turn),#ffdf00 0);display:none;align-items:center;justify-content:center;text-align:center;
 font:900 14px/1.1 system-ui;color:#1d1410;padding:12px}
.gm-hold span{background:#ffdf00;border-radius:50%;width:86px;height:86px;display:flex;align-items:center;justify-content:center;border:2px solid #1d1410}
.gm-hold.on{display:flex}.gm-hold.press{transform:scale(.94)}
.gm-mark{position:absolute;left:0;top:0;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;border:4px solid #ffdf00;
 box-shadow:0 0 0 3px rgba(29,20,16,.7);animation:gmpulse 1.1s infinite;pointer-events:none}
.gm-mark.small{width:40px;height:40px;margin:-20px 0 0 -20px;border-width:3px}
.gm-mark.num{border:0;box-shadow:none;animation:none;width:26px;height:26px;margin:-13px 0 0 -13px;font:900 16px/26px system-ui;text-align:center;color:#ffdf00;opacity:.3;text-shadow:1px 1px 0 #000}
.gm-mark.tag{border:0;box-shadow:3px 3px 0 #1d1410;animation:none;width:auto;height:auto;margin:0;border-radius:8px;background:#f4efe6;border:3px solid #1d1410;
 padding:3px 8px;font:900 15px system-ui;white-space:nowrap;transform-origin:0 0}
@keyframes gmpulse{0%,100%{scale:1;opacity:1}50%{scale:1.25;opacity:.55}}
.gm-ring{position:absolute;width:150px;height:150px;margin:-75px 0 0 -75px;left:0;top:0;pointer-events:none;opacity:.92}
.gm-ring svg{width:100%;height:100%;animation:gmspin 2.4s linear infinite}
.gm-ring.ccw svg{animation-direction:reverse}
@keyframes gmspin{to{transform:rotate(360deg)}}
.gm-gauge{position:absolute;right:max(150px,16%);top:50%;transform:translateY(-50%);width:62px;pointer-events:none;text-align:center;
 font:900 13px system-ui;color:#f4efe6;text-shadow:1px 1px 0 #1d1410}
.gm-gauge .bar{position:relative;height:min(300px,46vh);margin-top:6px;border:4px solid #1d1410;border-radius:12px;overflow:hidden;background:#f4efe6;box-shadow:3px 4px 0 #1d1410}
.gm-gauge .z{position:absolute;left:0;right:0}
.gm-gauge .needle{position:absolute;left:-6px;right:-6px;height:6px;margin-top:-3px;background:#1d1410;border-radius:3px}
.gm-gauge .needle:after{content:'';position:absolute;right:-2px;top:-5px;border:8px solid transparent;border-right-color:#1d1410}
.gm-choices{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(29,20,16,.45);pointer-events:auto}
.gm-choices p{margin:0 12px 6px;background:#f4efe6;border:4px solid #002776;border-radius:14px;padding:10px 16px;font:800 20px 'Trebuchet MS',system-ui;max-width:600px;text-align:center;box-shadow:4px 5px 0 #1d1410}
.gm-btn{min-height:56px;min-width:min(420px,86vw);font:900 19px system-ui;padding:10px 18px;border:4px solid #1d1410;border-radius:14px;cursor:pointer;
 background:#ffdf00;color:#1d1410;box-shadow:3px 4px 0 #1d1410}
.gm-btn.alt{background:#2ec4d6}.gm-btn.go{background:#009c3b;color:#fff}
.gm-btn:active{transform:translateY(2px);box-shadow:1px 2px 0 #1d1410}
.gm-side{position:absolute;left:14px;bottom:max(90px,14vh);display:flex;flex-direction:column;gap:8px;pointer-events:auto}
.gm-side .gm-btn{min-width:0;min-height:52px;font-size:16px}
.gm-sum{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(29,20,16,.6);pointer-events:auto}
.gm-card{width:min(460px,92vw);background:#f4efe6;border:5px solid #1d1410;border-radius:18px;box-shadow:6px 7px 0 #1d1410;padding:18px;text-align:center;
 animation:gmin .35s cubic-bezier(.2,1.4,.5,1)}
@keyframes gmin{from{transform:scale(.7) rotate(-3deg);opacity:0}}
.gm-card h2{margin:0 0 6px;font:900 24px 'Arial Black',system-ui;color:#002776}
.gm-stars{font-size:44px;letter-spacing:4px;color:#ffdf00;-webkit-text-stroke:2px #1d1410;margin:4px 0}
.gm-stars .off{color:#d8d0c2}
.gm-card ul{text-align:left;margin:8px 0 14px;padding-left:20px;font:600 15px/1.35 system-ui}
.gm-card .meta{font:800 15px system-ui;color:#5a4636}
.gm-sticker{position:absolute;right:14px;top:96px;background:#f4efe6;border:3px solid #1d1410;border-radius:10px;padding:6px;box-shadow:3px 3px 0 #1d1410;
 transform:rotate(2deg);pointer-events:none;font:800 11px system-ui;text-align:center}
.gm-flash{position:absolute;inset:0;background:#fff7c2;opacity:0;pointer-events:none;transition:opacity .4s}
@media (max-width:640px){.gm-steps i{font-size:0;padding:4px 2px;height:12px}.gm-instr{width:calc(100vw - 24px);bottom:142px}.gm-hold{width:100px;height:100px}.gm-hold span{width:72px;height:72px;font-size:12px}.gm-gauge{right:auto;left:14px}}
`;

function ringSVG() {
  return `<svg viewBox="-50 -50 100 100"><path d="M0 -38A38 38 0 1 1 -33 -19" fill="none" stroke="#1d1410" stroke-width="13" stroke-linecap="round"/>
<path d="M0 -38A38 38 0 1 1 -33 -19" fill="none" stroke="#ffdf00" stroke-width="7" stroke-linecap="round"/>
<polygon points="-25,-32 -44,-25 -23,-12" fill="#ffdf00" stroke="#1d1410" stroke-width="3" stroke-linejoin="round"/></svg>`;
}

export function createStage(opts) {
  const { container, gfx = 'high', title = 'Conserto', steps = [], emitSfx = () => {}, upgrades = {}, par = 60 } = opts;
  const low = gfx === 'low';
  const S = { THREE, PAL, low, upgrades: upgrades || {}, q: 1, remarks: [], cancelled: false, time: 0, w: 1, h: 1, extra: {} };
  S.sfx = (n) => { try { emitSfx(n); } catch (e) { /* som é opcional */ } };

  if (container && getComputedStyle(container).position === 'static') container.style.position = 'relative';
  const root = document.createElement('div');
  root.className = 'gm-mg';
  root.innerHTML = `<style>${CSS}</style><canvas class="gm-cv"></canvas><div class="gm-layer"></div><div class="gm-flash"></div>
<div class="gm-top"><div class="gm-title"></div><div class="gm-steps"></div><button class="gm-quit" type="button">Desistir</button></div>
<div class="gm-capr"><span>Capricho</span><i><b></b></i></div>
<div class="gm-instr"><span></span></div><div class="gm-pop"></div>
<button class="gm-hold" type="button"><span></span></button>`;
  (container || document.body).append(root);
  const $ = (s) => root.querySelector(s);
  const canvas = $('.gm-cv'), layer = $('.gm-layer'), instr = $('.gm-instr'), pop = $('.gm-pop'), holdBtn = $('.gm-hold');
  S.root = root; S.layer = layer;
  $('.gm-title').textContent = title;
  const stepsEl = $('.gm-steps');
  stepsEl.innerHTML = steps.map((s) => `<i title="${s}">${s}</i>`).join('');

  // ---------- renderer ----------
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, alpha: true, powerPreference: 'low-power' });
  } catch (e) { root.remove(); throw e; }
  renderer.setPixelRatio(low ? Math.min(window.devicePixelRatio || 1, 0.85) : Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  if (!low) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; }
  const effect = low ? null : new OutlineEffect(renderer, { defaultThickness: 0.0042, defaultColor: [0.09, 0.06, 0.04], defaultAlpha: 1 });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 60);
  camera.position.set(0, 1, 3);
  S.scene = scene; S.camera = camera; S.renderer = renderer;
  S.look = new THREE.Vector3(0, 0, 0);
  S.baseFov = 38;

  // luz de fim de tarde: ambiente quente + sol baixo entrando pela porta
  const amb = new THREE.HemisphereLight(0xfff1dc, 0x6a4a36, 1.25);
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.3);
  sun.position.set(-2.5, 4, 3);
  const rim = new THREE.DirectionalLight(0x8fd3c1, 0.6);
  rim.position.set(3, 1.5, -2);
  scene.add(amb, sun, sun.target, rim);
  S.sun = sun;
  if (!low) {
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.002;
    const c = sun.shadow.camera; c.left = -2.2; c.right = 2.2; c.top = 2.2; c.bottom = -2.2; c.near = 0.5; c.far = 14;
  }
  S.shadows = () => {
    if (low) return;
    scene.traverse((o) => { if (o.isMesh && !o.userData.noShadow && o.material && o.material.visible !== false && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  };

  // ---------- materiais e texturas ----------
  const ownTex = [];
  const grad = new THREE.DataTexture(new Uint8Array([95, 175, 255]), 3, 1, THREE.RedFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true; ownTex.push(grad);
  const grimeCache = {};
  S.canvasTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; ownTex.push(t);
    t.userData.redraw = (fn) => { fn(g, w, h); t.needsUpdate = true; };
    return t;
  };
  S.grime = (level = 1) => {
    const key = Math.round(level * 2) / 2;
    if (grimeCache[key]) return grimeCache[key];
    let seed = 7 + key * 13;
    const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const t = S.canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#ece8e1'; g.fillRect(0, 0, w, h);
      const n = Math.floor(18 * key);
      for (let i = 0; i < n; i++) {
        const x = r() * w, y = r() * h, rad = 8 + r() * 34 * key;
        const gr = g.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, `rgba(48,32,20,${0.2 + 0.25 * r()})`); gr.addColorStop(1, 'rgba(48,32,20,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = 'rgba(40,28,18,.18)';
      for (let i = 0; i < 10 * key; i++) { g.lineWidth = 1 + r() * 3; const x = r() * w; g.beginPath(); g.moveTo(x, r() * h * 0.5); g.lineTo(x + (r() - 0.5) * 8, h * (0.5 + r() * 0.5)); g.stroke(); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    grimeCache[key] = t; return t;
  };
  S.mat = (color, o = {}) => {
    const m = new THREE.MeshToonMaterial({
      color, gradientMap: grad, map: o.map || (o.grime ? S.grime(o.grime) : null),
      transparent: o.opacity !== undefined && o.opacity < 1, opacity: o.opacity ?? 1,
      side: o.side ?? THREE.FrontSide, emissive: o.emissive ?? 0x000000,
    });
    if (o.noOutline || m.transparent) m.userData.outlineParameters = { visible: false };
    else if (o.outline) m.userData.outlineParameters = { thickness: o.outline };
    return m;
  };
  S.basic = (color, o = {}) => {
    const m = new THREE.MeshBasicMaterial({ color, transparent: o.opacity !== undefined && o.opacity < 1, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, depthWrite: o.depthWrite ?? true, map: o.map || null });
    m.userData.outlineParameters = { visible: false };
    return m;
  };
  S.mesh = (geo, mat, o = {}) => {
    const m = new THREE.Mesh(geo, mat && mat.isMaterial ? mat : S.mat(mat, o));
    if (o.pos) m.position.set(...o.pos);
    if (o.rot) m.rotation.set(...o.rot);
    if (o.scale) typeof o.scale === 'number' ? m.scale.setScalar(o.scale) : m.scale.set(...o.scale);
    if (o.noShadow) m.userData.noShadow = true;
    (o.parent || scene).add(m);
    return m;
  };
  S.group = (parent = scene, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); parent.add(g); return g; };
  // esfera invisível maior para facilitar o toque em peças pequenas
  S.hitbox = (parent, r = 0.08, pos = [0, 0, 0]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    m.material.userData.outlineParameters = { visible: false };
    m.userData.noShadow = true; m.position.set(...pos); parent.add(m); return m;
  };
  // parafuso/porca sextavada: cabeça + arruela (+ rosca opcional) — eixo +Y
  S.bolt = (o = {}) => {
    const { r = 0.05, h = 0.035, color = 0x9aa0a6, thread = 0, grime = 1.5, washer = true } = o;
    const g = new THREE.Group();
    S.mesh(new THREE.CylinderGeometry(r, r, h, 6), color, { grime, parent: g, pos: [0, h / 2, 0] });
    S.mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.004, 12), 0x6f6a64, { parent: g, pos: [0, h + 0.002, 0] });
    if (washer) S.mesh(new THREE.CylinderGeometry(r * 1.3, r * 1.3, 0.008, 16), 0xb8b8b0, { grime, parent: g, pos: [0, 0.004, 0] });
    if (thread) S.mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, thread, 10), 0xa3a39c, { grime, parent: g, pos: [0, -thread / 2, 0] });
    return g;
  };

  // ---------- tamanho ----------
  function resize() {
    const w = root.clientWidth || window.innerWidth, h = root.clientHeight || window.innerHeight;
    S.w = w; S.h = h;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const k = aspect < 1.35 ? 1.35 / aspect : 1;
    camera.fov = Math.min(80, (2 * Math.atan(Math.tan((S.baseFov * Math.PI) / 360) * k) * 180) / Math.PI);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(root);
  resize();

  // ---------- loop ----------
  const tickers = new Set();
  S.tick = (fn) => { tickers.add(fn); return () => tickers.delete(fn); };
  const markers = new Set();
  const v3 = new THREE.Vector3();
  S.screenPos = (objOrVec, off) => {
    if (objOrVec.isVector3) v3.copy(objOrVec); else { objOrVec.updateWorldMatrix(true, false); objOrVec.getWorldPosition(v3); }
    if (off) v3.add(off);
    v3.project(camera);
    return { x: (v3.x + 1) / 2 * S.w, y: (1 - v3.y) / 2 * S.h, behind: v3.z > 1 };
  };
  let raf = 0, last = performance.now();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!S.finished) S.time += dt;
    S.anim = (S.anim || 0) + dt;
    for (const t of [...tickers]) t(dt);
    camera.lookAt(S.look);
    for (const m of markers) {
      const p = S.screenPos(m.obj, m.offset);
      m.el.style.display = p.behind || !visibleChain(m.obj) ? 'none' : '';
      m.el.style.left = p.x + 'px'; m.el.style.top = p.y + 'px';
    }
    if (effect) effect.render(scene, camera); else renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  // ---------- tarefas canceláveis ----------
  const pending = new Set();
  let cancelReject;
  S.cancelP = new Promise((_, rej) => { cancelReject = rej; });
  S.cancelP.catch(() => {});
  S.task = (fn) => new Promise((resolve, reject) => {
    if (S.cancelled) { reject(new Cancelled()); return; }
    const e = { reject, cleanup: null };
    let finished = false;
    pending.add(e);
    const done = (v) => {
      if (finished) return; finished = true; pending.delete(e);
      try { e.cleanup && e.cleanup(); } catch (err) { console.warn(err); }
      resolve(v);
    };
    const c = fn(done);
    if (finished) { try { c && c(); } catch (err) { console.warn(err); } } else e.cleanup = c || null;
  });
  S.cancel = () => {
    if (S.cancelled || S.finished) return;
    S.cancelled = true;
    for (const e of [...pending]) { pending.delete(e); try { e.cleanup && e.cleanup(); } catch (err) { /* */ } e.reject(new Cancelled()); }
    cancelReject(new Cancelled());
  };
  S.check = () => { if (S.cancelled) throw new Cancelled(); };
  S.wait = (ms) => S.task((done) => { let t = 0; return S.tick((dt) => { t += dt * 1000; if (t >= ms) done(); }); });
  S.tween = (target, to, ms = 400, ez = ease.inOut, onUpdate) => S.task((done) => {
    const from = {}; for (const k in to) from[k] = target[k];
    let t = 0;
    return S.tick((dt) => {
      t += dt * 1000; const k = Math.min(1, t / ms), e = ez(k);
      for (const p in to) target[p] = from[p] + (to[p] - from[p]) * e;
      onUpdate && onUpdate(k);
      if (k >= 1) done();
    });
  });
  S.camTo = (pos, look, ms = 900) => Promise.all([
    S.tween(camera.position, { x: pos[0], y: pos[1], z: pos[2] }, ms),
    S.tween(S.look, { x: look[0], y: look[1], z: look[2] }, ms),
  ]);
  S.setCam = (pos, look) => { camera.position.set(...pos); S.look.set(...look); };

  // ---------- ponteiro ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function visibleChain(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  S.hit = (objs, p) => {
    if (!objs || !objs.length || !p) return null;
    ndc.set((p.x / S.w) * 2 - 1, -(p.y / S.h) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(objs, true);
    for (const h of hits) {
      if (!visibleChain(h.object)) continue;
      let o = h.object; while (o && !objs.includes(o)) o = o.parent;
      if (o) return { obj: o, point: h.point, hit: h };
    }
    return null;
  };
  S.rayAt = (p) => { ndc.set((p.x / S.w) * 2 - 1, -(p.y / S.h) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray; };
  S.input = null; S.pressed = false; S.btnPressed = false; S.hoverables = [];
  let activeId = null, hovered = null;
  const pt = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function setEm(obj, on) {
    obj.traverse((o) => {
      if (!o.isMesh || !o.material || !o.material.emissive) return;
      if (on) { if (o.userData._em === undefined) o.userData._em = o.material.emissive.getHex(); o.material.emissive.setHex(0x4a3400); }
      else if (o.userData._em !== undefined) { o.material.emissive.setHex(o.userData._em); delete o.userData._em; }
    });
  }
  S.clearHover = () => { if (hovered) setEm(hovered, false); hovered = null; canvas.style.cursor = ''; };
  function hover(p) {
    const h = S.hit(S.hoverables, p);
    const o = h ? h.obj : null;
    if (o === hovered) return;
    S.clearHover();
    if (o) { hovered = o; setEm(o, true); canvas.style.cursor = 'pointer'; }
  }
  const onDown = (e) => {
    if (activeId !== null && activeId !== e.pointerId) return;
    e.preventDefault(); activeId = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* */ }
    const p = pt(e); S.pointer = p; S.pressed = true; S.lastMove = S.time; S.downAt = p;
    if (e.pointerType !== 'mouse') hover(p);
    S.input && S.input.down && S.input.down(p, e);
  };
  const onMove = (e) => {
    if (activeId !== null && activeId !== e.pointerId) return;
    const p = pt(e);
    if (S.pressed && S.pointer && Math.hypot(p.x - S.pointer.x, p.y - S.pointer.y) > 2.5) S.lastMove = S.time;
    S.pointer = p;
    if (S.pressed) S.input && S.input.move && S.input.move(p, e);
    else if (e.pointerType === 'mouse') hover(p);
  };
  const onUp = (e) => {
    if (activeId !== e.pointerId) return;
    activeId = null;
    if (!S.pressed) return;
    S.pressed = false;
    S.input && S.input.up && S.input.up(pt(e), e);
    if (e.pointerType !== 'mouse') S.clearHover();
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  const hb = (v) => (e) => { e.preventDefault(); S.btnPressed = v; holdBtn.classList.toggle('press', v); if (v) { try { holdBtn.setPointerCapture(e.pointerId); } catch (err) { /* */ } } };
  holdBtn.addEventListener('pointerdown', hb(true));
  holdBtn.addEventListener('pointerup', hb(false));
  holdBtn.addEventListener('pointercancel', hb(false));
  holdBtn.addEventListener('lostpointercapture', () => { S.btnPressed = false; holdBtn.classList.remove('press'); });
  holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  S.showHold = (label, p = 0) => { holdBtn.querySelector('span').textContent = label; holdBtn.style.setProperty('--p', p); holdBtn.classList.add('on'); };
  S.holdProgress = (p) => holdBtn.style.setProperty('--p', p);
  S.hideHold = () => { holdBtn.classList.remove('on', 'press'); S.btnPressed = false; };
  const setInput = (inp) => { S.input = inp; return () => { if (S.input === inp) S.input = null; }; };

  // ---------- HUD ----------
  const quit = $('.gm-quit');
  let sureT = 0;
  quit.addEventListener('click', () => {
    if (!quit.classList.contains('sure')) {
      quit.classList.add('sure'); quit.textContent = 'Certeza?';
      clearTimeout(sureT); sureT = setTimeout(() => { quit.classList.remove('sure'); quit.textContent = 'Desistir'; }, 2600);
      return;
    }
    S.sfx('clique'); S.cancel();
  });
  S.say = (text) => {
    instr.firstChild.textContent = text;
    instr.classList.remove('flash'); void instr.offsetWidth; instr.classList.add('flash');
  };
  S.step = (i, text) => {
    [...stepsEl.children].forEach((el, j) => { el.className = j < i ? 'done' : j === i ? 'cur' : ''; });
    if (text) S.say(text);
  };
  let popT = 0;
  S.pop = (text, kind = 'ok', ms = 1300) => {
    pop.textContent = text; pop.className = 'gm-pop on ' + kind;
    clearTimeout(popT); popT = setTimeout(() => { pop.className = 'gm-pop ' + kind; }, ms);
  };
  const caprBar = $('.gm-capr b');
  const updCapr = () => { const q = clamp(S.q, 0, 1); caprBar.style.width = q * 100 + '%'; caprBar.style.background = q > 0.75 ? '#009c3b' : q > 0.5 ? '#ffdf00' : '#d9622b'; };
  S.penal = (pen, remark) => { S.q = Math.max(0, S.q - pen); if (remark) S.remarks.push(remark); updCapr(); };
  S.good = (text, sfx = 'sucesso') => { S.pop(text, 'ok'); if (sfx) S.sfx(sfx); };
  S.oops = (text, pen = 0.05, remark) => { S.penal(pen, remark || text); S.pop(text, 'bad', 1800); S.sfx('erro'); };
  S.flash = (color = '#fff7c2') => { const f = $('.gm-flash'); f.style.background = color; f.style.transition = 'none'; f.style.opacity = '0.85'; void f.offsetWidth; f.style.transition = 'opacity .5s'; f.style.opacity = '0'; };

  // marcadores HTML presos em objetos 3D
  S.mark = (obj, o = {}) => {
    const el = document.createElement('div');
    el.className = 'gm-mark ' + (o.cls || '');
    if (o.text !== undefined) el.textContent = o.text;
    if (o.html) el.innerHTML = o.html;
    layer.append(el);
    const m = { el, obj, offset: o.offset ? new THREE.Vector3(...o.offset) : null };
    markers.add(m);
    return () => { markers.delete(m); el.remove(); };
  };
  S.hints = (objs, cls) => { const offs = objs.map((o) => S.mark(o, { cls, offset: o.userData.hintOffset })); return () => offs.forEach((f) => f()); };

  // ---------- primitivas de interação ----------
  // clicar/tocar numa das peças candidatas
  S.pick = (cands, o = {}) => S.task((done) => {
    const un = o.hint === false ? null : S.hints(cands, o.hintCls);
    S.hoverables = cands;
    const off = setInput({
      down(p) {
        const h = S.hit(cands, p);
        if (h) { S.sfx('clique'); done(h.obj); return; }
        if (o.onWrong) { const w = S.hit(o.wrong || [], p); if (w) o.onWrong(w.obj, p); }
      },
    });
    return () => { un && un(); off(); S.hoverables = []; S.clearHover(); };
  });

  // girar (desrosquear/rosquear): gesto circular em volta da peça OU segurar (botão ou dedo parado)
  // dir: -1 = anti-horário (soltar), +1 = horário (apertar). onProgress(frac, dTurns)
  S.turn = (o) => S.task((done) => {
    const { obj, dir = -1, turns = 1, onProgress } = o;
    const comp = !!S.upgrades.compressor;
    const mult = comp ? 1.8 : 1;
    const rate = (o.rate || 0.75) * (comp ? 2.6 : 1);
    let prog = 0, wrong = 0, warned = false, prevA = null, lastClick = 0, air = false;
    const ring = document.createElement('div');
    ring.className = 'gm-ring' + (dir < 0 ? ' ccw' : '');
    ring.innerHTML = ringSVG();
    if (dir < 0) ring.firstChild.style.transform = 'scaleX(-1)';
    if (dir < 0) { ring.innerHTML = `<div style="width:100%;height:100%;transform:scaleX(-1)">${ringSVG()}</div>`; }
    layer.append(ring);
    S.showHold(o.label || (comp ? 'Segura (parafusadeira)' : dir < 0 ? 'Segura pra soltar' : 'Segura pra apertar'));
    const add = (x) => {
      if (prog >= turns) return;
      prog += x;
      onProgress && onProgress(Math.min(1, prog / turns), x);
      if (prog - lastClick > 0.22) { lastClick = prog; if (!comp) S.sfx('catraca'); }
      if (prog >= turns) done(true);
    };
    const off = setInput({
      down(p) { const c = S.screenPos(obj); prevA = Math.atan2(p.y - c.y, p.x - c.x); },
      move(p) {
        const c = S.screenPos(obj);
        const dx = p.x - c.x, dy = p.y - c.y;
        if (Math.hypot(dx, dy) < 12) { prevA = null; return; }
        const a = Math.atan2(dy, dx);
        if (prevA !== null) {
          let d = a - prevA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
          const t = d / (2 * Math.PI); // tela com y pra baixo: positivo = horário
          if (t * dir > 0) { add(Math.abs(t) * mult); wrong = Math.max(0, wrong - Math.abs(t) * 0.5); }
          else {
            wrong += Math.abs(t);
            if (wrong > 0.35 && !warned) { warned = true; S.oops(dir < 0 ? 'Pro outro lado! Solta pra ESQUERDA' : 'Pro outro lado! Aperta pra DIREITA', 0.02, 'Girou pro lado errado'); }
          }
        }
        prevA = a;
      },
      up() { prevA = null; },
    });
    const offT = S.tick((dt) => {
      const c = S.screenPos(obj); ring.style.left = c.x + 'px'; ring.style.top = c.y + 'px';
      const holding = S.btnPressed || (S.pressed && S.time - S.lastMove > 0.28);
      if (holding) { if (comp && !air) { air = true; S.sfx('ar'); } add(rate * dt); }
      S.holdProgress(Math.min(1, prog / turns));
    });
    return () => { ring.remove(); S.hideHold(); off(); offT(); };
  });

  // torque/tensão: segura pra subir o ponteiro e solta na faixa verde
  S.torque = (o = {}) => S.task((done) => {
    let [g0, g1] = o.green || [0.62, 0.8];
    if (S.upgrades.torquimetro) { g0 -= 0.035; g1 += 0.035; }
    const speed = o.speed || 0.5;
    let v = o.start || 0, was = false, lastC = v;
    const el = document.createElement('div'); el.className = 'gm-gauge';
    el.innerHTML = `${o.title || 'Torque'}<div class="bar"><div class="z" style="top:0;height:${(1 - g1) * 100}%;background:#d9622b"></div>
<div class="z" style="top:${(1 - g1) * 100}%;height:${(g1 - g0) * 100}%;background:#009c3b"></div>
<div class="z" style="top:${(1 - g0) * 100}%;bottom:0;background:#e9e0cf"></div><div class="needle"></div></div>`;
    layer.append(el);
    const needle = el.querySelector('.needle');
    S.showHold(o.label || 'Segura pra apertar');
    const off = setInput({});
    const offT = S.tick((dt) => {
      const h = S.btnPressed || S.pressed;
      if (h) {
        v = Math.min(1.06, v + dt * speed * (0.45 + v));
        if (v - lastC > 0.08) { lastC = v; S.sfx('catraca'); }
        o.onValue && o.onValue(v);
      } else if (was) {
        if (v < g0) S.pop('Ainda frouxo… mais um pouco', 'info');
        else if (v <= g1) {
          const err = Math.abs(v - (g0 + g1) / 2) / ((g1 - g0) / 2);
          S.penal(0.03 * err);
          S.pop(err < 0.4 ? 'Torque no capricho!' : 'No verde!', 'ok', 900); S.sfx('clique');
          done({ v, err });
        } else {
          S.oops('Passou do torque! Afrouxa e vai de novo', 0.07, 'Passou do torque');
          v = g0 * 0.45; lastC = v; o.onValue && o.onValue(v);
        }
      }
      was = h;
      needle.style.top = (1 - Math.min(1, v)) * 100 + '%';
      S.holdProgress(Math.min(1, v));
    });
    return () => { el.remove(); S.hideHold(); off(); offT(); };
  });

  // segurar até completar (bombear macaco, levantar peça pesada...)
  S.hold = (o = {}) => S.task((done) => {
    const { duration = 1.2, onProgress } = o;
    let t = 0, lastS = 0;
    S.showHold(o.label || 'Segura!');
    const off = setInput({});
    const offT = S.tick((dt) => {
      if (S.btnPressed || S.pressed) {
        t += dt; onProgress && onProgress(Math.min(1, t / duration));
        if (o.sfx && t - lastS > (o.sfxEvery || 0.35)) { lastS = t; S.sfx(o.sfx); }
        if (t >= duration) done(true);
      }
      S.holdProgress(Math.min(1, t / duration));
    });
    return () => { S.hideHold(); off(); offT(); };
  });

  // escolha com botões grandes
  S.choose = (prompt, options) => S.task((done) => {
    const wrap = document.createElement('div'); wrap.className = 'gm-choices';
    if (prompt) { const p = document.createElement('p'); p.textContent = prompt; wrap.append(p); }
    options.forEach((op, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gm-btn' + (i % 2 ? ' alt' : '');
      b.textContent = op.label; b.onclick = () => { S.sfx('clique'); done(op.id); }; wrap.append(b);
    });
    root.append(wrap);
    return () => wrap.remove();
  });
  // botões laterais (não bloqueiam a cena) — devolve o id clicado
  S.sideButtons = (options) => S.task((done) => {
    const wrap = document.createElement('div'); wrap.className = 'gm-side';
    options.forEach((op) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gm-btn ' + (op.cls || '');
      b.textContent = op.label; b.onclick = () => { S.sfx('clique'); done(op.id); }; wrap.append(b);
    });
    root.append(wrap);
    return () => wrap.remove();
  });

  // girar livre (alinhar marcas): gesto circular nos 2 sentidos, devolve quando confirmar
  S.spinFree = (o) => S.task((done) => {
    const { obj, onDelta } = o;
    let prevA = null;
    const off = setInput({
      down(p) { const c = S.screenPos(obj); prevA = Math.atan2(p.y - c.y, p.x - c.x); },
      move(p) {
        const c = S.screenPos(obj); const dx = p.x - c.x, dy = p.y - c.y;
        if (Math.hypot(dx, dy) < 12) { prevA = null; return; }
        const a = Math.atan2(dy, dx);
        if (prevA !== null) { let d = a - prevA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; onDelta(d); }
        prevA = a;
      },
      up() { prevA = null; },
    });
    const wrap = document.createElement('div'); wrap.className = 'gm-side';
    const mk = (label, fn, cls = '') => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gm-btn ' + cls; b.textContent = label;
      let held = false;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); held = true; try { b.setPointerCapture(e.pointerId); } catch (err) { /* */ } });
      b.addEventListener('pointerup', () => { held = false; }); b.addEventListener('lostpointercapture', () => { held = false; });
      if (fn === 'ok') b.onclick = () => { S.sfx('clique'); done(true); };
      wrap.append(b); return () => held;
    };
    const l = mk('↺ Gira', null, 'alt'), r = mk('Gira ↻', null, 'alt');
    mk(o.okLabel || 'Tá alinhado!', 'ok', 'go');
    root.append(wrap);
    const offT = S.tick((dt) => { if (l()) onDelta(-dt * 1.4); if (r()) onDelta(dt * 1.4); });
    return () => { off(); offT(); wrap.remove(); };
  });

  // faísca (polo errado na bateria etc.)
  S.spark = (pos) => {
    S.flash(); S.sfx('erro');
    const parts = [];
    for (let i = 0; i < 10; i++) {
      const m = S.mesh(new THREE.BoxGeometry(0.012, 0.012, 0.05), S.basic(i % 2 ? 0xffdf00 : 0xffffff), { noShadow: true });
      m.position.copy(pos);
      const d = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8 + 0.2, Math.random() - 0.5).normalize();
      m.lookAt(pos.clone().add(d)); parts.push({ m, d });
    }
    const light = new THREE.PointLight(0xffe08a, 3, 1.2); light.position.copy(pos); scene.add(light);
    let t = 0;
    const off = S.tick((dt) => {
      t += dt;
      for (const p of parts) { p.m.position.addScaledVector(p.d, dt * 1.3); p.d.y -= dt * 2; p.m.scale.setScalar(Math.max(0.01, 1 - t * 2.2)); }
      light.intensity = Math.max(0, 3 - t * 9);
      if (t > 0.5) { off(); for (const p of parts) { scene.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); } scene.remove(light); }
    });
  };

  // ---------- fim ----------
  S.finish = () => new Promise((res) => {
    S.finished = true;
    S.hideHold(); S.input = null; quit.style.display = 'none';
    const over = Math.max(0, S.time - par);
    const tp = Math.min(0.12, (over / 60) * 0.08);
    if (over > 8) S.remarks.push(`Demorou uns ${Math.round(over)} s a mais que o normal`);
    const q = clamp(S.q - tp, 0.05, 1);
    const stars = clamp(Math.round(q * 5), 1, 5);
    const mm = Math.floor(S.time / 60), ss = Math.round(S.time % 60);
    const uniq = [...new Set(S.remarks)].slice(0, 5);
    const verdict = stars >= 5 ? 'Serviço de primeira!' : stars >= 4 ? 'Ficou bom, hein!' : stars >= 3 ? 'Deu pro gasto.' : stars >= 2 ? 'Meio na gambiarra…' : 'Vixe, ficou feio.';
    const w = document.createElement('div'); w.className = 'gm-sum';
    w.innerHTML = `<div class="gm-card"><h2></h2><div class="gm-stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(5 - stars)}</span></div>
<div class="meta">${verdict} · Capricho ${Math.round(q * 100)}% · ${mm ? mm + 'min ' : ''}${ss}s</div>
<ul></ul><button class="gm-btn go" type="button">Pronto</button></div>`;
    w.querySelector('h2').textContent = title + ' — feito!';
    const ul = w.querySelector('ul');
    (uniq.length ? uniq : ['Serviço limpo, sem vacilo!']).forEach((t) => { const li = document.createElement('li'); li.textContent = t; ul.append(li); });
    root.append(w);
    S.sfx(q >= 0.6 ? 'motor_bom' : 'motor_ruim');
    setTimeout(() => S.sfx('sucesso'), 350);
    const b = w.querySelector('button');
    b.onclick = () => { S.sfx('clique'); res(q); };
    setTimeout(() => { try { b.focus(); } catch (e) { /* */ } }, 50);
  });

  S.dispose = () => {
    cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(popT); clearTimeout(sureT);
    tickers.clear(); markers.clear();
    canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp);
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of ms) m.dispose();
    });
    for (const t of ownTex) t.dispose();
    renderer.dispose();
    try { renderer.forceContextLoss(); } catch (e) { /* */ }
    root.remove();
  };
  return S;
}

// fallback se não houver WebGL: botão simples, qualidade média
export function fallbackMinigame(container, title) {
  return new Promise((res) => {
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:#1d1410;color:#f4efe6;font:800 20px system-ui;text-align:center;padding:20px';
    d.innerHTML = '<p></p><button type="button" style="font:900 20px system-ui;padding:14px 22px;border:4px solid #1d1410;border-radius:14px;background:#ffdf00">Fazer na raça</button>';
    d.querySelector('p').textContent = `${title}: o 3D não abriu neste aparelho.`;
    d.querySelector('button').onclick = () => { d.remove(); res({ quality: 0.7, cancelled: false }); };
    container.append(d);
  });
}
