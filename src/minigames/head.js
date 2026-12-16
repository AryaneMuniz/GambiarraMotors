// Junta do cabeçote: parafusos na ORDEM, levantar, trocar junta, limpar, reapertar cruzado com torque.
export default {
  title: 'Junta do cabeçote',
  par: 120,
  steps: () => ['Soltar parafusos', 'Levantar', 'Junta velha', 'Limpar', 'Junta nova', 'Reapertar'],
  async play(S, { car }) {
    const { THREE } = S;
    const T = Math.PI * 2;
    S.mesh(new THREE.BoxGeometry(2.8, 0.1, 1.8), 0x5a5048, { grime: 2, pos: [0, -0.1, 0.1] });
    for (const x of [-1.25, 1.25]) S.mesh(new THREE.BoxGeometry(0.25, 0.6, 1.8), car.color || '#2ec4d6', { pos: [x, 0.15, 0.1] });
    S.mesh(new THREE.BoxGeometry(1.6, 0.35, 0.65), 0x5f6266, { grime: 2.5, pos: [0, 0.12, 0] });
    const gTex = (burnt) => S.canvasTex(256, 96, (g, w, h) => {
      g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { g.fillStyle = '#3b3d40'; g.beginPath(); g.arc(36 + i * 61, h / 2, 24, 0, T); g.fill(); g.strokeStyle = '#d9d4c8'; g.lineWidth = 4; g.stroke(); }
      if (burnt) { const gr = g.createRadialGradient(128, 48, 2, 128, 48, 30); gr.addColorStop(0, '#1d1410'); gr.addColorStop(1, 'rgba(90,50,20,0)'); g.fillStyle = gr; g.fillRect(90, 10, 76, 76); }
    });
    const gasket = S.mesh(new THREE.BoxGeometry(1.5, 0.012, 0.56), S.mat(0xffffff, { map: gTex(true) }), { pos: [0, 0.302, 0] });
    const head = S.group(S.scene, [0, 0.41, 0]);
    S.mesh(new THREE.BoxGeometry(1.55, 0.2, 0.58), 0xb8b8b0, { grime: 2, parent: head });
    const X = [-0.6, -0.3, 0, 0.3, 0.6];
    const bolts = [];
    for (const z of [-0.18, 0.18]) X.forEach((x) => {
      const b = S.group(S.scene, [x, 0.51, z]);
      const m = S.bolt({ r: 0.035, h: 0.03, color: 0x8a8f94, thread: 0.08 }); b.add(m);
      S.hitbox(b, 0.07, [0, 0.02, 0]); b.userData.home = b.position.clone(); bolts.push(b);
    });
    // índice = linha*5 + coluna. Soltar: de fora pra dentro cruzando. Apertar: o contrário.
    const loosen = [0, 9, 4, 5, 1, 8, 3, 6, 2, 7];
    const tighten = [...loosen].reverse();
    S.shadows();
    S.setCam([0, 2.1, 1.5], [0, 0.3, 0.1]);

    const orderRun = async (order, tight) => {
      const nums = order.map((bi, n) => S.mark(bolts[bi], { cls: 'num', text: String(n + 1), offset: [0.07, 0.05, 0.07] }));
      for (let n = 0; n < order.length; n++) {
        const want = bolts[order[n]];
        const cand = order.slice(n).map((i) => bolts[i]);
        let b = await S.pick(cand, { hint: false });
        while (b !== want) {
          S.oops(tight ? 'Fora da ordem! Do meio pra fora, cruzando.' : 'Fora da ordem! De fora pra dentro, cruzando.', 0.04, tight ? 'Reapertou fora da sequência' : 'Soltou fora da ordem');
          b = await S.pick(cand, { hint: false });
        }
        if (!tight) {
          await S.turn({ obj: b, dir: -1, turns: 0.6, onProgress: (f, d) => { b.rotation.y += d * T; b.position.y = 0.51 + f * 0.05; } });
          S.sfx('parafuso');
          S.tween(b.position, { x: -1.0 + n * 0.08 + 0.4, y: 0.06, z: 0.75 }, 350);
        } else {
          await S.tween(b.position, { ...b.userData.home }, 250);
          await S.torque({ green: [0.6, 0.78], speed: 0.85, onValue: (v) => { b.rotation.y = -v * 4; } });
        }
        nums[n]();
      }
    };
    // 1. soltar
    S.step(0, 'Solta os 10 parafusos na ORDEM certa: de fora pra dentro, cruzando. (os números ajudam)');
    await orderRun(loosen, false);
    S.good('Todos soltos!');
    // 2. levantar
    S.step(1, 'Levanta o cabeçote. Pesadão! Segura.');
    await S.hold({ duration: 1.8, label: 'Segura pra levantar', onProgress: (f) => { head.position.y = 0.41 + f * 0.35; } });
    await S.tween(head.position, { z: -0.9, y: 0.9 }, 600);
    // 3. junta velha
    S.step(2, 'Olha a junta: queimada entre os cilindros! Puxa ela fora.');
    await S.pick([gasket]);
    await S.tween(gasket.position, { x: 1.8, y: 0.5 }, 500);
    gasket.visible = false;
    // 4. limpar carvão
    S.step(3, 'Raspa a carbonização: passa o dedo nas manchas pretas.');
    const spots = [];
    for (let i = 0; i < 6; i++) spots.push(S.mesh(new THREE.CircleGeometry(0.04 + Math.random() * 0.03, 12), 0x1d1410, { rot: [-Math.PI / 2, 0, 0], pos: [-0.6 + Math.random() * 1.2, 0.3 + 0.003, -0.2 + Math.random() * 0.4], noShadow: true }));
    await S.task((done) => {
      let lastS = 0;
      const scrub = (p) => { const h = S.hit(spots.filter((s) => s.visible), p); if (h) { h.obj.visible = false; if (S.time - lastS > 0.2) { lastS = S.time; S.sfx('clique'); } if (!spots.some((s) => s.visible)) done(); } };
      const prev = S.input;
      S.input = { down: scrub, move: scrub };
      const un = S.hints(spots, 'small');
      return () => { S.input = prev; un(); };
    });
    S.good('Lisinho!', 'clique');
    // 5. junta nova
    S.step(4, 'Pega a junta nova.');
    gasket.material.map = gTex(false); gasket.material.needsUpdate = true;
    gasket.position.set(1.1, 0.05, 0.7); gasket.visible = true;
    await S.pick([gasket]);
    await S.tween(gasket.position, { x: 0, y: 0.302, z: 0 }, 600);
    S.say('Desce o cabeçote com cuidado.');
    await S.tween(head.position, { z: 0, y: 0.76 }, 500);
    await S.hold({ duration: 1.2, label: 'Segura pra descer', onProgress: (f) => { head.position.y = 0.76 - f * 0.35; } });
    // 6. reapertar
    S.step(5, 'Reaperta do MEIO pra FORA, cruzando, cada um no torque verde.');
    await orderRun(tighten, true);
    S.good('Cabeçote selado! Sem fumaça branca.', 'motor_bom');
    await S.wait(800);
  },
};
