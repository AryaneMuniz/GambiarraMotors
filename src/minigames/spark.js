// Velas: tirar cabos, desrosquear, achar a carbonizada, apertar a nova no torque.
export default {
  title: 'Troca de vela',
  par: 75,
  steps: () => ['Cabos', 'Desrosquear', 'Achar a ruim', 'Vela nova', 'Torque', 'Cabos de volta'],
  async play(S, { car }) {
    const { THREE } = S;
    const T = Math.PI * 2;
    const bad = Math.floor(Math.random() * 4);
    S.mesh(new THREE.BoxGeometry(2.6, 0.1, 1.8), 0x5a5048, { grime: 2, pos: [0, 0.1, 0.1] });
    for (const x of [-1.15, 1.15]) S.mesh(new THREE.BoxGeometry(0.3, 0.5, 1.8), car.color || '#2ec4d6', { pos: [x, 0.3, 0.1] });
    S.mesh(new THREE.BoxGeometry(1.4, 0.3, 0.6), 0x6d6f73, { grime: 2, pos: [0, 0.3, 0] });
    S.mesh(new THREE.BoxGeometry(1.3, 0.1, 0.5), 0xd9622b, { grime: 1, pos: [0, 0.5, 0] });
    S.mesh(new THREE.BoxGeometry(0.2, 0.14, 0.3), 0x1d1410, { pos: [-0.85, 0.6, -0.15] });
    const rag = S.mesh(new THREE.BoxGeometry(0.9, 0.02, 0.3), 0xf4efe6, { grime: 1, pos: [0, 0.56, 0.72] });
    const X = [-0.45, -0.15, 0.15, 0.45];
    const boots = [], plugs = [], wells = [];
    X.forEach((x, i) => {
      const w = S.group(S.scene, [x, 0.55, 0]); wells.push(w);
      S.mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 14), 0x1d1410, { parent: w });
      const p = S.group(w, [0, -0.06, 0]); plugs.push(p);
      S.mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.1, 10), 0xf4efe6, { parent: p, pos: [0, 0.1, 0] });
      S.mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.035, 6), 0xb8b8b0, { grime: 1, parent: p, pos: [0, 0.035, 0] });
      S.mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.05, 8), i === bad ? 0x151210 : 0xc9a66b, { parent: p, pos: [0, -0.01, 0] });
      if (i === bad) S.mesh(new THREE.SphereGeometry(0.022, 8, 6), 0x0d0b0a, { parent: p, pos: [0, -0.03, 0], scale: [1, 0.6, 1] });
      S.hitbox(p, 0.07, [0, 0.06, 0]);
      const b = S.group(S.scene, [x, 0.6, 0]); boots.push(b);
      S.mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.14, 12), 0x222222, { parent: b, pos: [0, 0.05, 0] });
      S.mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.03, 12), 0xd9622b, { parent: b, pos: [0, 0.1, 0] });
      S.mesh(new THREE.BoxGeometry(0.025, 0.025, 0.34), 0x1d1410, { parent: b, pos: [0, 0.1, -0.18] });
      b.userData.home = b.position.clone();
    });
    S.shadows();
    S.setCam([0, 1.9, 1.55], [0, 0.45, 0.15]);

    // 1. cabos
    S.step(0, 'Puxa os 4 cabos das velas (toca em cada um).');
    let left = [...boots];
    while (left.length) {
      const b = await S.pick(left);
      left = left.filter((o) => o !== b);
      await S.tween(b.position, { y: 0.82, z: -0.12 }, 280);
    }
    // 2. desrosquear
    S.step(1, 'Escolhe uma vela e gira pra ESQUERDA até sair.');
    let todo = [...plugs];
    while (todo.length) {
      const p = await S.pick(todo);
      todo = todo.filter((o) => o !== p);
      S.say('Pra ESQUERDA… roda o dedo em volta ou segura.');
      await S.turn({ obj: p, dir: -1, turns: 1.2, onProgress: (f, d) => { p.rotation.y += d * T; p.position.y = -0.06 + f * 0.08; } });
      S.sfx('parafuso');
      const k = plugs.indexOf(p);
      S.scene.attach(p);
      p.rotation.set(0, 0, Math.PI / 2);
      await S.tween(p.position, { x: -0.33 + k * 0.22, y: 0.6, z: 0.72 }, 400);
      S.say(todo.length ? 'Boa! Próxima vela.' : 'Todas fora!');
    }
    // 3. achar a ruim
    S.step(2, 'Olha as pontas: qual vela tá carbonizada (preta)?');
    await S.camTo([0, 1.05, 1.45], [0, 0.55, 0.72], 800);
    let picked = await S.pick(plugs, { hint: false });
    while (plugs.indexOf(picked) !== bad) {
      S.oops('Essa tá boa! Procura a ponta preta.', 0.12, 'Apontou a vela errada');
      picked = await S.pick(plugs, { hint: false });
    }
    S.good('Achou a culpada!');
    await S.tween(picked.position, { y: 0.4, z: 1.2 }, 400);
    picked.visible = false;
    // boas voltam pro lugar
    await S.camTo([0, 1.9, 1.55], [0, 0.45, 0.15], 700);
    for (const [i, p] of plugs.entries()) {
      if (i === bad) continue;
      wells[i].attach(p); p.rotation.set(0, 0, 0);
      await S.tween(p.position, { x: 0, y: -0.06, z: 0 }, 180);
      S.sfx('parafuso');
    }
    // 4. vela nova
    S.step(3, 'Pega a vela nova na caixinha.');
    const box = S.group(S.scene, [0.75, 0.62, 0.62]);
    S.mesh(new THREE.BoxGeometry(0.16, 0.1, 0.1), 0xffdf00, { parent: box });
    S.shadows();
    await S.pick([box]);
    box.visible = false;
    const np = plugs[bad];
    np.traverse((o) => { if (o.isMesh && o.material.color && o.material.color.getHex() === 0x151210) o.material.color.setHex(0xd0c8b8); });
    np.children.filter((o) => o.isMesh && o.geometry.type === 'SphereGeometry' && o.material.visible !== false).forEach((o) => { o.visible = false; });
    np.visible = true; wells[bad].attach(np); np.rotation.set(0, 0, 0); np.position.set(0, 0.06, 0);
    S.say('Rosqueia na mão, pra DIREITA.');
    await S.turn({ obj: np, dir: 1, turns: 1, onProgress: (f, d) => { np.rotation.y -= d * T; np.position.y = 0.06 - f * 0.1; } });
    // 5. torque
    S.step(4, 'Agora no torquímetro: segura e solta na faixa VERDE.');
    await S.torque({ green: [0.6, 0.76], onValue: (v) => { np.rotation.y = -v * 3; } });
    // 6. cabos
    S.step(5, 'Coloca os cabos de volta.');
    left = [...boots];
    while (left.length) {
      const b = await S.pick(left);
      left = left.filter((o) => o !== b);
      await S.tween(b.position, { y: b.userData.home.y, z: b.userData.home.z }, 250);
      S.sfx('clique');
    }
    S.good('Motor redondinho!', 'motor_bom');
    await S.wait(700);
  },
};
