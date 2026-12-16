// Bateria: medir no multímetro, soltar NEGATIVO primeiro, trocar, ligar POSITIVO primeiro.
export default {
  title: 'Troca de bateria',
  par: 60,
  steps: () => ['Medir', 'Soltar polos', 'Tirar a velha', 'Pôr a nova', 'Ligar polos'],
  async play(S, { car }) {
    const { THREE } = S;
    const T = Math.PI * 2;
    S.mesh(new THREE.BoxGeometry(2.6, 0.1, 1.8), 0x5a5048, { grime: 2, pos: [0, 0, 0] });
    S.mesh(new THREE.BoxGeometry(0.3, 0.5, 1.8), car.color || '#2ec4d6', { pos: [1.15, 0.2, 0] });
    S.mesh(new THREE.BoxGeometry(0.9, 0.35, 0.8), 0x6d6f73, { grime: 2, pos: [-0.75, 0.22, -0.2] });
    const label = (txt, col) => S.canvasTex(256, 128, (g, w, h) => {
      g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#ffdf00'; g.fillRect(0, h * 0.62, w, h * 0.16);
      g.fillStyle = '#f4efe6'; g.font = '900 44px system-ui'; g.textAlign = 'center'; g.fillText(txt, w / 2, 62);
    });
    const mkBatt = (col, txt) => {
      const b = S.group(S.scene);
      S.mesh(new THREE.BoxGeometry(0.62, 0.34, 0.36), 0x2a2a2a, { parent: b, pos: [0, 0.17, 0] });
      S.mesh(new THREE.PlaneGeometry(0.58, 0.29), S.mat(0xffffff, { map: label(txt, col) }), { parent: b, pos: [0, 0.17, 0.181] });
      S.mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.05, 12), 0xb8a070, { parent: b, pos: [0.2, 0.36, 0] });
      S.mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.05, 12), 0xb8a070, { parent: b, pos: [-0.2, 0.36, 0] });
      return b;
    };
    const old = mkBatt('#002776', 'PILHA FORTE');
    old.position.set(0.15, 0.05, 0);
    const posT = S.hitbox(old, 0.06, [-0.2, 0.37, 0]), negT = S.hitbox(old, 0.06, [0.2, 0.37, 0]);
    const mkClamp = (x, col) => {
      const c = S.group(S.scene, [0.15 + x, 0.43, 0]);
      S.mesh(new THREE.BoxGeometry(0.1, 0.05, 0.08), col, { parent: c });
      S.mesh(new THREE.BoxGeometry(0.05, 0.04, 0.45), col, { parent: c, pos: [0, 0, -0.26] });
      const nut = S.bolt({ r: 0.02, h: 0.02, color: 0xb8b8b0 }); nut.position.set(0, 0.025, 0.03); c.add(nut);
      S.hitbox(c, 0.08);
      c.userData.nut = nut; return c;
    };
    const cPos = mkClamp(-0.2, 0xd9262b), cNeg = mkClamp(0.2, 0x222222);
    // multímetro
    const mm = S.group(S.scene, [0.75, 0.08, 0.45]);
    S.mesh(new THREE.BoxGeometry(0.22, 0.05, 0.32), 0xffdf00, { parent: mm });
    const disp = S.canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#8fd3c1'; g.fillRect(0, 0, w, h); });
    const show = (t) => disp.userData.redraw((g, w, h) => { g.fillStyle = '#8fd3c1'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1410'; g.font = '900 64px monospace'; g.textAlign = 'center'; g.fillText(t, w / 2, 72); });
    show('-- V');
    S.mesh(new THREE.PlaneGeometry(0.17, 0.065), S.mat(0xffffff, { map: disp }), { parent: mm, pos: [0, 0.026, -0.07], rot: [-Math.PI / 2, 0, 0] });
    const probe = (col, x) => { const p = S.group(S.scene, [0.75 + x, 0.12, 0.7]); S.mesh(new THREE.CylinderGeometry(0.015, 0.008, 0.16, 8), col, { parent: p, rot: [Math.PI / 2.4, 0, 0] }); S.hitbox(p, 0.07); p.userData.home = p.position.clone(); return p; };
    const pR = probe(0xd9262b, -0.06), pB = probe(0x1d1410, 0.06);
    const nb = mkBatt('#009c3b', 'NOVA 60Ah');
    nb.position.set(-0.75, 0.4, 0.45); nb.scale.setScalar(0.8);
    S.shadows();
    S.setCam([0.25, 1.5, 1.45], [0.25, 0.25, 0.1]);

    // 1. medir
    S.step(0, 'Pega a ponta VERMELHA do multímetro.');
    await S.pick([pR]);
    S.say('Encosta no polo POSITIVO (+), o da esquerda.');
    let t1 = await S.pick([posT, negT]);
    await S.tween(pR.position, { x: t1 === posT ? -0.05 : 0.35, y: 0.5, z: 0.05 }, 300);
    S.say('Agora a ponta PRETA no outro polo.');
    await S.pick([pB]);
    await S.pick([t1 === posT ? negT : posT]);
    await S.tween(pB.position, { x: t1 === posT ? 0.35 : -0.05, y: 0.5, z: 0.05 }, 300);
    S.sfx('clique');
    if (t1 === posT) { show('11,2 V'); S.pop('11,2 V: tá arriada!', 'info', 1800); }
    else { show('-11,2 V'); S.oops('Pontas invertidas! Mas deu: 11,2 V, arriada.', 0.03, 'Inverteu as pontas do multímetro'); }
    await S.wait(1600);
    await Promise.all([S.tween(pR.position, { ...pR.userData.home }, 300), S.tween(pB.position, { ...pB.userData.home }, 300)]);
    show('-- V');
    // 2. soltar
    S.step(1, 'Solta os polos. Qual primeiro? Toca no cabo.');
    let c = await S.pick([cPos, cNeg], { hint: false });
    if (c === cPos) {
      S.spark(new THREE.Vector3(-0.05, 0.45, 0));
      S.oops('FAÍSCA! Sempre o NEGATIVO primeiro!', 0.2, 'Soltou o positivo antes do negativo');
      c = await S.pick([cNeg]);
    }
    const unscrew = async (cl) => {
      S.say('Gira a porca pra ESQUERDA.');
      await S.turn({ obj: cl, dir: -1, turns: 0.8, onProgress: (f, d) => { cl.userData.nut.rotation.y += d * T; } });
      await S.tween(cl.position, { y: 0.62, z: -0.2 }, 300); S.sfx('parafuso');
    };
    await unscrew(cNeg);
    S.say('Agora o positivo (vermelho).');
    await S.pick([cPos]);
    await unscrew(cPos);
    // 3. tirar
    S.step(2, 'Tira a bateria velha. Pesada! Segura pra levantar.');
    await S.hold({ duration: 1.3, label: 'Segura pra levantar', onProgress: (f) => { old.position.y = 0.05 + f * 0.3; } });
    await S.tween(old.position, { x: 1.6, y: 0.3 }, 500);
    old.visible = false;
    // 4. pôr
    S.step(3, 'Pega a bateria nova.');
    await S.pick([nb]);
    nb.scale.setScalar(1);
    await S.tween(nb.position, { x: 0.15, y: 0.05, z: 0 }, 600);
    S.sfx('clique');
    // 5. ligar
    S.step(4, 'Liga os polos. Qual vai primeiro?');
    cPos.position.x = 0.15 - 0.2; cNeg.position.x = 0.15 + 0.2;
    c = await S.pick([cPos, cNeg], { hint: false });
    if (c === cNeg) {
      S.spark(new THREE.Vector3(0.35, 0.45, 0));
      S.oops('FAÍSCA! Liga o POSITIVO (vermelho) primeiro!', 0.15, 'Ligou o negativo antes do positivo');
      c = await S.pick([cPos]);
    }
    const screw = async (cl) => {
      await S.tween(cl.position, { y: 0.43, z: 0 }, 300);
      S.say('Aperta a porca pra DIREITA.');
      await S.turn({ obj: cl, dir: 1, turns: 0.8, onProgress: (f, d) => { cl.userData.nut.rotation.y -= d * T; } });
      S.sfx('parafuso');
    };
    await screw(cPos);
    S.say('Agora o negativo (preto).');
    await S.pick([cNeg]);
    await screw(cNeg);
    show('12,6 V');
    S.good('12,6 V! Zerada!');
    await S.wait(900);
  },
};
