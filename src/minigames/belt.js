// Correia dentada: soltar tensor, tirar a velha, alinhar marcas, passar a nova, tensionar.
export default {
  title: 'Troca de correia',
  par: 85,
  steps: () => ['Soltar tensor', 'Tirar a velha', 'Alinhar marcas', 'Passar a nova', 'Tensionar'],
  async play(S, { car }) {
    const { THREE } = S;
    const T = Math.PI * 2;
    S.mesh(new THREE.BoxGeometry(1.5, 1.7, 0.2), 0x6d6f73, { grime: 2.5, pos: [0, 0.02, -0.15] });
    for (const x of [-1.05, 1.05]) S.mesh(new THREE.BoxGeometry(0.25, 1.9, 0.6), car.color || '#2ec4d6', { pos: [x, 0, -0.1] });
    // ordem anti-horária em volta do casco
    const P = [
      { id: 'crank', name: 'virabrequim', x: 0, y: -0.5, r: 0.16, col: 0x8a8f94 },
      { id: 'tens', name: 'tensor', x: 0.38, y: -0.05, r: 0.08, col: 0xf4efe6 },
      { id: 'cam', name: 'comando', x: 0.05, y: 0.55, r: 0.2, col: 0x8a8f94 },
      { id: 'idler', name: 'polia lisa', x: -0.4, y: 0.3, r: 0.07, col: 0xf4efe6 },
      { id: 'pump', name: 'bomba d\'água', x: -0.35, y: -0.2, r: 0.11, col: 0x2ec4d6 },
    ];
    P.forEach((p) => {
      p.g = S.group(S.scene, [p.x, p.y, 0]);
      S.mesh(new THREE.CylinderGeometry(p.r, p.r, 0.07, 28), p.col, { grime: 1.5, parent: p.g, rot: [Math.PI / 2, 0, 0] });
      S.mesh(new THREE.CylinderGeometry(p.r * 0.35, p.r * 0.35, 0.08, 6), 0x3b3d40, { parent: p.g, rot: [Math.PI / 2, 0, 0] });
      S.hitbox(p.g, Math.max(0.09, p.r));
    });
    const by = Object.fromEntries(P.map((p) => [p.id, p]));
    for (const id of ['crank', 'cam']) {
      const p = by[id];
      S.mesh(new THREE.BoxGeometry(0.025, 0.06, 0.01), 0xffdf00, { parent: p.g, pos: [0, p.r * 0.78, 0.04] });
      S.mesh(new THREE.ConeGeometry(0.03, 0.06, 3), 0xffdf00, { pos: [p.x, p.y + p.r + 0.06, 0.02], rot: [0, 0, Math.PI] });
    }
    // laço da correia (tangentes externas + arcos)
    const loop = () => {
      const pts = [], n = P.length;
      const N = (A, B) => { const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, s = (A.r - B.r) / L, c = Math.sqrt(1 - s * s); return [s * ux + c * uy, s * uy - c * ux]; };
      for (let i = 0; i < n; i++) {
        const A = P[i], nin = N(P[(i - 1 + n) % n], A), nout = N(A, P[(i + 1) % n]);
        let a0 = Math.atan2(nin[1], nin[0]), a1 = Math.atan2(nout[1], nout[0]);
        while (a1 < a0) a1 += T;
        for (let k = 0; k <= 8; k++) { const a = a0 + (a1 - a0) * (k / 8); pts.push(new THREE.Vector3(A.g.position.x + Math.cos(a) * (A.r + 0.012), A.g.position.y + Math.sin(a) * (A.r + 0.012), 0.01)); }
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.014, 4, true);
    };
    const oldBelt = S.mesh(loop(), 0x2a2420, { grime: 3 });
    S.shadows();
    S.setCam([0.15, 0.1, 2.6], [0, 0.02, 0]);

    // 1. tensor
    S.step(0, 'Solta o parafuso do tensor (a polia branca da direita): pra ESQUERDA.');
    await S.pick([by.tens.g]);
    await S.turn({ obj: by.tens.g, dir: -1, turns: 1, onProgress: (f, d) => { by.tens.g.rotation.z += d * T; } });
    await S.tween(by.tens.g.position, { x: 0.46 }, 300);
    S.sfx('parafuso');
    // 2. velha
    S.step(1, 'Correia velha, toda rachada. Puxa ela fora.');
    await S.pick([oldBelt]);
    await S.tween(oldBelt.position, { z: 0.8, y: -1.4 }, 500, (k) => k * k);
    oldBelt.visible = false;
    // 3. marcas
    for (const id of ['crank', 'cam']) {
      const p = by[id];
      p.g.rotation.z = 1.4 + Math.random() * 3;
      S.step(2, `Gira a polia do ${p.name} até a marca amarela bater na setinha.`);
      for (;;) {
        await S.spinFree({ obj: p.g, onDelta: (d) => { p.g.rotation.z -= d; if (Math.random() < 0.15) S.sfx('clique'); } });
        let e = ((p.g.rotation.z % T) + T) % T; if (e > Math.PI) e = T - e;
        const deg = (e * 180) / Math.PI;
        if (deg > 20) { S.oops('Tá longe ainda, olha a setinha!', 0.02, 'Marca desalinhada'); continue; }
        S.penal(Math.min(0.1, deg * 0.006), deg > 6 ? 'Marca um pouco fora' : null);
        S.good(deg < 4 ? 'Na mosca!' : 'Quase em cima, serve.', 'clique');
        break;
      }
    }
    // 4. passar a nova
    by.tens.g.position.x = 0.38;
    const sticker = document.createElement('div'); sticker.className = 'gm-sticker';
    const sx = (x) => 45 + x * 60, sy = (y) => 50 - y * 60;
    sticker.innerHTML = `Adesivo do capô<br><svg width="90" height="100" viewBox="0 0 90 100"><path d="M${P.map((p) => sx(p.x) + ' ' + sy(p.y)).join('L')}Z" fill="none" stroke="#1d1410" stroke-width="3" stroke-dasharray="5 3"/>${P.map((p) => `<circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="${p.r * 50}" fill="${p.id === 'crank' ? '#ffdf00' : '#8fd3c1'}" stroke="#1d1410" stroke-width="2"/>`).join('')}</svg>`;
    S.root.append(sticker);
    S.step(3, 'Passa a correia nova: começa no virabrequim (embaixo) e vai polia por polia, por fora.');
    let k = 0, dir = 0;
    const rings = [];
    const glow = (p) => rings.push(S.mesh(new THREE.TorusGeometry(p.r + 0.015, 0.014, 4, 28), 0x1a1612, { parent: p.g, noShadow: true }));
    await S.pick([by.crank.g]); glow(by.crank); k = 1;
    while (k < P.length) {
      const g = await S.pick(P.map((p) => p.g), { hint: false });
      const i = P.findIndex((p) => p.g === g);
      const next = dir === 0 ? (i === 1 ? 1 : i === P.length - 1 ? -1 : 0) : dir;
      const want = ((dir || next) > 0) ? k : (P.length - k) % P.length;
      if (!next || i !== want) { S.oops('Por aí não! Olha o adesivo.', 0.05, 'Errou o caminho da correia'); continue; }
      dir = next; glow(P[i]); k++; S.sfx('clique');
    }
    rings.forEach((r) => { r.visible = false; });
    const newBelt = S.mesh(loop(), 0x1a1612, {});
    sticker.remove();
    S.good('Correia no lugar!');
    // 5. tensionar
    S.step(4, 'Tensiona: segura e solta na faixa VERDE.');
    by.tens.g.position.x = 0.46;
    await S.torque({ title: 'Tensão', green: [0.58, 0.76], label: 'Segura pra esticar', onValue: (v) => { by.tens.g.position.x = 0.46 - Math.min(1, v) * 0.08; } });
    S.say('Aperta o parafuso do tensor pra DIREITA.');
    await S.turn({ obj: by.tens.g, dir: 1, turns: 0.8, onProgress: (f, d) => { by.tens.g.rotation.z -= d * T; } });
    newBelt.visible = true;
    S.good('Motor sincronizado!', 'motor_bom');
    await S.wait(800);
  },
};
