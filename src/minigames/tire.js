// Pneu: (macaco), achar o furo com água e sabão, remendar ou trocar, porcas em ESTRELA.
export default {
  title: 'Pneu furado',
  par: 85,
  steps: ({ upgrades }) => [...(upgrades.elevador ? [] : ['Macaco']), 'Achar o furo', 'Decidir', 'Soltar porcas', 'Consertar', 'Apertar em estrela', ...(upgrades.elevador ? [] : ['Baixar'])],
  async play(S, { car, upgrades }) {
    const { THREE } = S;
    const T = Math.PI * 2;
    const lift = !!upgrades.elevador;
    let si = 0;
    S.mesh(new THREE.PlaneGeometry(8, 8), 0x8a8278, { grime: 2, rot: [-Math.PI / 2, 0, 0], pos: [0, lift ? -0.75 : -0.42, 0] });
    const carG = S.group(S.scene, [0, lift ? 0.12 : 0, 0]);
    S.mesh(new THREE.TorusGeometry(0.47, 0.07, 8, 24, Math.PI), car.color || '#2ec4d6', { parent: carG, pos: [0, 0, -0.08] });
    S.mesh(new THREE.BoxGeometry(2.2, 0.5, 0.1), car.color || '#2ec4d6', { parent: carG, pos: [0, 0.75, -0.12] });
    S.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), 0x3b3d40, { parent: carG, rot: [Math.PI / 2, 0, 0], pos: [0, 0, -0.2] });
    if (lift) S.mesh(new THREE.BoxGeometry(1.6, 0.08, 0.3), 0xffdf00, { pos: [0.3, -0.4, -0.35] });
    const wheel = S.group(carG);
    const tireM = S.mesh(new THREE.TorusGeometry(0.3, 0.11, 12, 36), 0x2b2b2b, { grime: 1, parent: wheel });
    const rim = S.mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 24), 0xb8b8b0, { grime: 1, parent: wheel, rot: [Math.PI / 2, 0, 0] });
    S.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 12), 0x6f6a64, { parent: wheel, rot: [Math.PI / 2, 0, 0] });
    const nuts = [];
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + (i * T) / 5;
      const n = S.group(wheel, [Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.065]);
      const b = S.bolt({ r: 0.022, h: 0.025, color: 0x9aa0a6, washer: false }); b.rotation.x = Math.PI / 2; n.add(b);
      S.hitbox(n, 0.05); n.userData.i = i; nuts.push(n);
    }
    // macaco jacaré
    const jack = S.group(S.scene, [0.65, -0.42, 0.1]);
    if (!lift) {
      S.mesh(new THREE.BoxGeometry(0.4, 0.05, 0.14), 0xd9622b, { parent: jack, pos: [0, 0.03, 0] });
      S.mesh(new THREE.BoxGeometry(0.06, 0.25, 0.08), 0xd9622b, { parent: jack, pos: [-0.12, 0.15, 0] });
      S.mesh(new THREE.BoxGeometry(0.5, 0.025, 0.025), 0x3b3d40, { parent: jack, pos: [0.4, 0.1, 0.05], rot: [0, 0, 0.3] });
    }
    S.shadows();
    S.setCam([0.55, 0.3, 1.45], [0, 0.02, 0]);

    if (!lift) {
      S.step(si++, 'Bombeia o macaco pra levantar o carro.');
      await S.hold({ duration: 1.8, label: 'Segura pra bombear', sfx: 'clique', onProgress: (f) => { carG.position.y = f * 0.12; } });
    }
    // achar o furo
    S.step(si++, 'Passa o dedo no pneu pra borrifar sabão. Arrasta fora do pneu pra girar a roda.');
    const side = Math.random() < 0.4;
    const pa = Math.random() * T;
    const hole = side ? new THREE.Vector3(Math.cos(pa) * 0.3, Math.sin(pa) * 0.3, 0.105) : new THREE.Vector3(Math.cos(pa) * 0.41, Math.sin(pa) * 0.41, 0.02);
    const bubbles = S.group(wheel); bubbles.position.copy(hole); bubbles.visible = false;
    for (let i = 0; i < 6; i++) S.mesh(new THREE.SphereGeometry(0.012 + Math.random() * 0.012, 8, 6), S.basic(0xf4efe6, { opacity: 0.85 }), { parent: bubbles, pos: [(Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.04, Math.random() * 0.02] });
    const foamMat = S.basic(0xe9f7f4, { opacity: 0.75 }), foamGeo = new THREE.SphereGeometry(0.018, 6, 4);
    const foam = [];
    const bubHit = S.hitbox(bubbles, 0.07);
    await S.task((done) => {
      let last = null, lastS = 0, found = false, t0 = S.time, hinted = false, off2 = null;
      const spray = (p) => {
        const h = S.hit([tireM], p);
        if (!h) return false;
        const lp = wheel.worldToLocal(h.point.clone());
        if (foam.length < 90) { const f = S.mesh(foamGeo, foamMat, { parent: wheel, noShadow: true }); f.position.copy(lp); foam.push(f); }
        if (S.time - lastS > 0.5) { lastS = S.time; S.sfx('agua'); }
        if (!found && lp.distanceTo(hole) < 0.075) { found = true; bubbles.visible = true; S.good('Borbulhou! Achou o furo!'); setTimeout(() => done(), 900); }
        return true;
      };
      const prev = S.input;
      S.input = {
        down(p) { last = p; if (!spray(p)) last = p; },
        move(p) { if (!spray(p) && last) wheel.rotation.z += (p.x - last.x) * 0.012; last = p; },
        up() { last = null; },
      };
      const off = S.tick(() => {
        bubbles.children.forEach((b, i) => b.scale.setScalar(0.8 + 0.3 * Math.sin(S.anim * 6 + i)));
        if (!hinted && S.time - t0 > 25) { hinted = true; S.say('Dica: escuta o chiado… tá ali!'); off2 = S.mark(bubbles, { cls: 'small' }); }
      });
      return () => { off(); off2 && off2(); S.input = prev; };
    });
    S.say('Toca nas bolhas pra marcar o furo.');
    await S.pick([bubHit]);
    // decidir
    S.step(si++);
    const ch = await S.choose(side ? 'O furo tá no FLANCO (lateral do pneu). E aí?' : 'É um preguinho na BANDA (onde roda no chão). E aí?', [
      { id: 'remendo', label: 'Remendar (furo pequeno)' }, { id: 'pneu', label: 'Trocar o pneu' }]);
    const right = side ? 'pneu' : 'remendo';
    if (ch !== right) S.oops(side ? 'Flanco não se remenda, é perigoso! Vai trocar.' : 'Dava pra remendar… gastou um pneu à toa.', 0.22, side ? 'Tentou remendar furo no flanco' : 'Trocou pneu que dava pra remendar');
    else S.good(side ? 'Isso! Flanco é troca.' : 'Isso! Remendo resolve.');
    const used = side ? 'pneu' : ch;
    S.extra.used = used;
    // soltar porcas
    S.step(si++, upgrades.compressor ? 'Solta as 5 porcas com a parafusadeira!' : 'Solta as 5 porcas pra ESQUERDA (qualquer ordem).');
    let left = [...nuts];
    while (left.length) {
      const n = await S.pick(left);
      left = left.filter((o) => o !== n);
      await S.turn({ obj: n, dir: -1, turns: 0.7, onProgress: (f, d) => { n.rotation.z += d * T; n.position.z = 0.065 + f * 0.03; } });
      S.sfx('parafuso'); n.visible = false;
    }
    // consertar
    S.step(si++);
    await S.tween(wheel.position, { x: 0.9, z: 0.3 }, 600);
    bubbles.visible = false; foam.forEach((f) => { f.visible = false; });
    if (used === 'remendo') {
      S.say('Enfia o reparo no furo: segura!');
      await S.hold({ duration: 1.5, label: 'Segura pra remendar', sfx: 'parafuso', sfxEvery: 0.5 });
    } else {
      await S.tween(wheel.position, { x: 2.2 }, 400);
      tireM.material.color.setHex(0x1a1a1a); tireM.material.map = null; tireM.material.needsUpdate = true;
      S.say('Pneu novo chegando!'); S.sfx('ar');
      await S.tween(wheel.position, { x: 0.9 }, 400);
    }
    await S.tween(wheel.position, { x: 0, z: 0 }, 600);
    nuts.forEach((n) => { n.visible = true; n.position.z = 0.095; });
    // estrela
    S.step(si++, 'Aperta em ESTRELA: uma porca, pula a do lado, a próxima… ★');
    const order = [];
    let dirStar = 0;
    left = [...nuts];
    while (left.length) {
      const n = await S.pick(left, { hint: false });
      const i = n.userData.i;
      if (order.length) {
        const prev = order[order.length - 1];
        const d = (i - prev + 5) % 5;
        const ok = (d === 2 || d === 3) && (!dirStar || d === dirStar);
        if (!ok) { S.oops('Em ESTRELA! Pula uma porca.', 0.06, 'Apertou fora da ordem em estrela'); continue; }
        dirStar = d;
      }
      order.push(i); left = left.filter((o) => o !== n);
      if (upgrades.compressor) S.sfx('ar');
      await S.tween(n.position, { z: 0.065 }, upgrades.compressor ? 150 : 350, undefined, () => { n.rotation.z -= 0.4; });
      S.sfx('catraca');
    }
    S.good('Estrelinha perfeita!', 'clique');
    if (!lift) {
      S.step(si++, 'Baixa o macaco.');
      await S.hold({ duration: 1, label: 'Segura pra baixar', onProgress: (f) => { carG.position.y = 0.12 * (1 - f); } });
    }
    S.good('Rodando liso!');
    await S.wait(700);
  },
};
