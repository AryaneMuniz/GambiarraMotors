// Troca de óleo: bacia, bujão, drenar, filtro, óleo novo até a marca da vareta.
export default {
  title: 'Troca de óleo',
  par: 80,
  steps: () => ['Bacia', 'Bujão', 'Drenar', 'Filtro velho', 'Filtro novo', 'Óleo novo'],
  async play(S, { car }) {
    const { THREE } = S;
    const T = Math.PI * 2;
    // cenário
    S.mesh(new THREE.PlaneGeometry(8, 8), 0x8a8278, { grime: 2, rot: [-Math.PI / 2, 0, 0] });
    for (const x of [-0.85, 0.85]) S.mesh(new THREE.BoxGeometry(0.12, 0.9, 1.2), car.color || '#2ec4d6', { pos: [x, 1.05, -0.1] });
    S.mesh(new THREE.BoxGeometry(0.95, 0.6, 0.7), 0x6d6f73, { grime: 2, pos: [0, 0.95, 0] });
    S.mesh(new THREE.BoxGeometry(0.75, 0.12, 0.42), 0xd9622b, { grime: 1, pos: [0, 1.31, 0] });
    S.mesh(new THREE.BoxGeometry(0.8, 0.22, 0.6), 0x3b3d40, { grime: 2.5, pos: [0, 0.55, 0] });
    const cap = S.mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), 0xffdf00, { pos: [0.2, 1.39, 0.05] });
    S.mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 14), 0xffdf00, { pos: [-0.25, 1.42, 0.14] });
    // bujão (eixo virado pra câmera)
    const plug = S.group(S.scene, [0.15, 0.5, 0.3]);
    const pb = S.bolt({ r: 0.04, h: 0.03, color: 0x8a8f94, thread: 0.04 }); pb.rotation.x = Math.PI / 2; plug.add(pb);
    S.hitbox(plug, 0.09);
    // filtro
    const filt = S.group(S.scene, [-0.28, 0.85, 0.35]);
    const fm = S.mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 20), 0x002776, { grime: 1.5, parent: filt, rot: [Math.PI / 2, 0, 0], pos: [0, 0, 0.1] });
    S.mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.05, 20), 0xf4efe6, { parent: filt, rot: [Math.PI / 2, 0, 0], pos: [0, 0, 0.1] });
    // bacia
    const basin = S.group(S.scene, [1.0, 0, 0.25]);
    S.mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.14, 20, 1, true), 0xd9622b, { parent: basin, pos: [0, 0.07, 0], side: THREE.DoubleSide });
    S.mesh(new THREE.CircleGeometry(0.22, 20), 0x1d1410, { parent: basin, rot: [-Math.PI / 2, 0, 0], pos: [0, 0.01, 0] });
    const pool = S.mesh(new THREE.CircleGeometry(0.24, 20), 0x2a1806, { parent: basin, rot: [-Math.PI / 2, 0, 0], pos: [0, 0.02, 0], scale: 0.01 });
    const stream = S.mesh(new THREE.CylinderGeometry(0.014, 0.02, 1, 8), 0x24160a, { pos: [0.15, 0.27, 0.36], noShadow: true });
    stream.visible = false; stream.scale.y = 0.46;
    // filtro novo na bandeja
    const nf = S.group(S.scene, [0.7, 0.12, 0.6]);
    S.mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 20), 0x009c3b, { parent: nf, pos: [0, 0, 0] });
    S.shadows();
    S.setCam([0.25, 0.75, 2.3], [0.05, 0.55, 0]);

    // 1. bacia
    S.step(0, 'Encosta a bacia embaixo do bujão (toca nela).');
    await S.pick([basin]);
    await S.tween(basin.position, { x: 0.15 }, 600);
    // 2. bujão
    S.step(1, 'Gira o bujão pra ESQUERDA, devagar! (roda o dedo em volta ou segura)');
    await S.turn({ obj: plug, dir: -1, turns: 2, onProgress: (f, d) => { pb.rotation.y += d * T; plug.position.z = 0.3 + f * 0.04; } });
    S.sfx('parafuso');
    stream.visible = true;
    S.tween(plug.position, { y: 0.06, z: 0.5 }, 500, (k) => k * k);
    // 3. drenar
    S.step(2, 'Óleo preto saindo… espera escorrer tudo.'); S.sfx('agua');
    await S.tween(pool.scale, { x: 1, y: 1, z: 1 }, 3200, (k) => k);
    stream.visible = false;
    S.good('Drenou!', 'clique');
    plug.position.set(0.15, 0.5, 0.34);
    S.say('Recoloca o bujão: gira pra DIREITA.');
    await S.turn({ obj: plug, dir: 1, turns: 1.2, onProgress: (f, d) => { pb.rotation.y -= d * T; plug.position.z = 0.34 - f * 0.04; } });
    S.good('Bujão no lugar!');
    // 4. filtro velho
    S.step(3, 'Desrosqueia o filtro velho: pra ESQUERDA.');
    await S.turn({ obj: filt, dir: -1, turns: 1.5, onProgress: (f, d) => { filt.rotation.z += d * T; filt.position.z = 0.35 + f * 0.06; } });
    await S.tween(filt.position, { y: 0.12, z: 0.3, x: 0.1 }, 500, (k) => k * k);
    S.sfx('parafuso');
    // 5. filtro novo
    S.step(4, 'Pega o filtro novo (o verde).');
    await S.pick([nf]);
    nf.rotation.x = Math.PI / 2;
    await S.tween(nf.position, { x: -0.28, y: 0.85, z: 0.51 }, 600);
    S.say('Rosqueia o filtro novo pra DIREITA, na mão.');
    await S.turn({ obj: nf, dir: 1, turns: 1.5, onProgress: (f, d) => { nf.rotation.y -= d * T; nf.position.z = 0.51 - f * 0.06; } });
    S.good('Filtro novo!');
    fm.visible = false;
    // 6. óleo novo
    S.step(5, 'Sobe lá pro motor. Abre a tampa do óleo (amarela).');
    await S.camTo([0, 2.4, 1.35], [0, 1.25, 0], 900);
    await S.pick([cap]);
    await S.tween(cap.position, { x: 0.45, y: 1.36 }, 350);
    const jug = S.group(S.scene, [0.32, 1.62, 0.05]);
    S.mesh(new THREE.BoxGeometry(0.22, 0.3, 0.12), 0xffdf00, { parent: jug });
    S.mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 8), 0x1d1410, { parent: jug, pos: [-0.1, 0.17, 0], rot: [0, 0, 0.6] });
    S.shadows();
    const pourStream = S.mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.16, 6), 0xc9921e, { pos: [0.2, 1.48, 0.05], noShadow: true });
    pourStream.visible = false;

    const MIN = 0.55, MAX = 0.75;
    const stick = document.createElement('div');
    stick.style.cssText = 'position:absolute;left:18px;top:50%;transform:translateY(-50%);width:56px;text-align:center;font:900 12px system-ui;color:#f4efe6;text-shadow:1px 1px 0 #1d1410;pointer-events:none';
    stick.innerHTML = `Vareta<div style="position:relative;height:min(300px,44vh);margin:6px auto 0;width:22px;background:#d8d0c2;border:3px solid #1d1410;border-radius:6px;overflow:hidden">
<div class="lv" style="position:absolute;left:0;right:0;bottom:0;background:#c9921e"></div>
<div style="position:absolute;left:0;right:0;bottom:${MIN * 100}%;height:${(MAX - MIN) * 100}%;border-top:3px solid #009c3b;border-bottom:3px solid #d9622b;background:rgba(0,156,59,.18)"></div></div>
<div style="font-size:10px;margin-top:2px">MÁX verde · MÍN laranja</div>`;
    S.layer.append(stick);
    const lv = stick.querySelector('.lv');
    let level = 0.06, transit = 0;
    S.say('Segura pra despejar e solta perto da marca MÁX. O óleo demora pra descer!');
    await S.task((done) => {
      S.showHold('Segura pra despejar');
      const side = document.createElement('div'); side.className = 'gm-side';
      side.innerHTML = '<button class="gm-btn go" type="button">Fechar a tampa</button>';
      S.root.append(side);
      let wantDone = false, lastS = 0;
      side.firstChild.onclick = () => { S.sfx('clique'); wantDone = true; };
      const prevInput = S.input; S.input = {};
      const off = S.tick((dt) => {
        const h = S.btnPressed || S.pressed;
        pourStream.visible = h; jug.rotation.z = h ? 0.9 : 0.3;
        if (h) { transit += 0.13 * dt; if (S.time - lastS > 0.6) { lastS = S.time; S.sfx('agua'); } }
        const flow = Math.min(transit, transit * 1.4 * dt + 0.0001);
        transit -= flow; level += flow;
        lv.style.height = Math.min(100, level * 100) + '%';
        if (wantDone && !h && transit < 0.005) done();
      });
      return () => { off(); side.remove(); S.hideHold(); S.input = prevInput; pourStream.visible = false; };
    });
    level += transit;
    if (level > MAX) S.oops('Passou do máximo! Vai sair fumaça…', Math.min(0.35, 0.1 + (level - MAX) * 1.2), 'Óleo acima do MÁX');
    else if (level < MIN) S.oops('Ficou abaixo do mínimo!', Math.min(0.35, 0.1 + (MIN - level) * 1.2), 'Óleo abaixo do MÍN');
    else { S.penal(0.05 * Math.abs(level - 0.7) / 0.15); S.good('Nível certinho!'); }
    await S.tween(cap.position, { x: 0.2, y: 1.39 }, 300);
    S.sfx('parafuso');
    stick.remove();
    await S.wait(700);
  },
};
