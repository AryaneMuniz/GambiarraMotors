// Fusível queimado (2D): abrir a caixa, achar o queimado no meio dos bons, puxar com a pinça,
// escolher um novo da MESMA amperagem (mais forte queima a fiação!), encaixar, testar a buzina e fechar a tampa.
import { text } from '../scene/oficina-pixel.js';
import { shade } from './paintkit.js';
import { W, H, TAU, hgrad, vgrad, ink, slab, backdrop, grime, warmLight, hose, label, eIn, eOut } from './paintkit.js';

const AMPS = [[10, '#c7453b'], [15, '#4f8fc6'], [20, '#f1c43c'], [25, '#e8e2d4'], [30, '#3f9b5a']];
const BOX = { x: 600, y: 380 };

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
function bg(S, color) { // capô aberto: carroceria, grade, motor à direita, fios, base da caixa de fusíveis
  return S.pixBg((P) => {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(['#8f6a55', '#a5806a', '#b8937a'], 0.4 + y / 300, x, y));
    P.poly([[30, 8], [290, 8], [302, 158], [18, 158]], (x) => (x < 30 ? shade(color, 0.1) : x > 290 ? shade(color, -0.2) : color));
    P.rect(30, 4, 290, 10, shade(color, -0.45)); for (let x = 50; x < 280; x += 40) P.rect(x, 6, x + 24, 8, shade(color, -0.3)); P.line(278, 10, 266, 22, '#c9cfd1');
    for (let y = 20; y < 145; y++) for (let x = 38; x < 283; x++) P.set(x, y, (x + y) % 4 ? '#2b211c' : '#33261f');
    P.box(18, 158, 302, 172, '#2b2826'); for (let x = 26; x < 296; x += 6) P.rect(x, 161, x + 2, 169, '#1d1714');
    P.box(225, 35, 280, 110, '#7d8285', { dark: 3 }); for (let y = 43; y < 108; y += 7) P.rect(229, y, 276, y, '#6a6f72');
    P.line(75, 140, 85, 115, '#1d1410', 5); P.line(85, 115, 97, 107, '#1d1410', 5); P.line(215, 140, 207, 117, '#1d1410', 4); P.line(207, 117, 200, 110, '#1d1410', 4); // chicotes
    P.box(85, 52, 215, 137, '#2b2422', { dark: 3 }); P.rect(86, 53, 214, 54, '#3d3533');                       // base da caixa de fusíveis
  });
}
function fuseSprite(S, col, amp, burnt) { // fusível em pixel: corpo colorido com janelinha, fiozinho (partido se queimado), pernas de metal, número
  return S.pixSprite(18, 28, (P) => {
    P.box(3, 2, 14, 17, col); P.rect(3, 2, 3, 17, shade(col, 0.3));
    P.rect(5, 4, 12, 10, burnt ? '#5a4a3a' : '#f4f0e8');
    if (burnt) { P.line(6, 8, 7, 6, '#2b1f1a'); P.line(10, 9, 11, 7, '#2b1f1a'); P.rect(7, 5, 10, 9, '#3a2a1e'); }
    else { P.line(6, 8, 7, 5, '#a9b0b2'); P.line(7, 5, 9, 9, '#a9b0b2'); P.line(9, 9, 11, 6, '#a9b0b2'); }
    P.rect(4, 18, 6, 26, '#c9cfd1'); P.rect(11, 18, 13, 26, '#c9cfd1');
    const t = String(amp); text(P, t, 9 - Math.floor((t.length * 4 - 1) / 2), 11, col === '#e8e2d4' || col === '#f1c43c' ? '#1d1410' : '#f4efe6');
  });
}

export default {
  title: 'Fusível queimado',
  par: 40,
  steps: () => ['Abrir a caixa', 'Achar o queimado', 'Puxar', 'Escolher o novo', 'Testar', 'Fechar a caixa'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const N = 10, bad = Math.floor(Math.random() * N);
    const fuses = [];
    for (let i = 0; i < N; i++) {
      const [amp, col] = AMPS[(i * 3 + 1) % AMPS.length];
      const x = BOX.x - 200 + (i % 5) * 100, y = BOX.y - 70 + Math.floor(i / 5) * 140;
      fuses.push(S.add({ x, y, z: 3, hw: 28, hh: 50, amp, col, img: fuseSprite(S, col, amp, i === bad) }));
    }
    const lid = S.add({ x: BOX.x, y: BOX.y, z: 5, hw: 260, hh: 170, img: S.pixSprite(135, 90, (P) => { // tampa da caixa de fusíveis
      P.box(3, 3, 131, 86, '#3a3533', { dark: 3, bottom: 2 }); P.rect(4, 4, 130, 5, '#55504e');
      text(P, 'FUSIVEIS', 67 - 15, 36, '#f4efe6'); text(P, 'ABRE AQUI', 67 - 17, 50, '#f1c43c');
        }) });
    // 1
    S.step(0, 'Abre a tampa da caixa de fusíveis.');
    await S.pick([lid], { hintAfter: 2 });
    await S.tween(lid, { x: 170, y: 625, sx: 0.3, sy: 0.3, rot: -0.2 }, 500, eOut); // tampa fica num cantinho livre (esquerda), sem nada por cima
    // 2
    S.step(1, 'Qual tá queimado? Olha o fiozinho de dentro.');
    for (;;) {
      const f = await S.pick(fuses, { hint: false });
      if (f === fuses[bad]) { S.good(`Achou! Esse de ${f.amp}A tá queimado.`); break; }
      S.oops('Esse tá bom, o fiozinho tá inteiro.', 0.05, 'Mexeu num fusível bom', f);
    }
    // 3
    S.step(2, 'Puxa com a pinça. Segura!');
    const b = fuses[bad];
    await S.hold({ at: b, duration: 0.9, label: 'Segura pra puxar', onProgress: (f) => { b.y = BOX.y - 70 + Math.floor(bad / 5) * 140 - f * 50; } });
    await S.tween(b, { x: 1450, y: 120, rot: 1 }, 400, eIn); b.visible = false;
    // 4
    S.step(3, `Pega um novo na cartela: o queimado era de ${b.amp}A.`);
    // sem cartão: cartela com 3 fusíveis novos (mais fraco, igual e mais forte, embaralhados); pega o da MESMA amperagem
    const ai = AMPS.findIndex((a) => a[0] === b.amp), opts = [AMPS[ai - 1], AMPS[ai], AMPS[ai + 1]].filter(Boolean).sort(() => Math.random() - 0.5);
    const card = S.add({ x: 1110, y: 615, z: 5, img: S.pixSprite(70, 34, (P) => { P.box(2, 2, 67, 31, '#f4efe6', { dark: 2, bottom: 2 }); text(P, 'CARTELA', 21, 27, '#8a8070'); }) });
    const spares = opts.map(([amp, col], k) => S.add({ x: 1030 + k * 80, y: 600, z: 6, hw: 30, hh: 50, amp, img: fuseSprite(S, col, amp, false) }));
    let neu, wrongs = 0;
    for (;;) {
      const f = await S.pick(spares, { hint: false });
      if (f.amp === b.amp) { neu = f; S.good('Isso, mesma amperagem!'); break; }
      if (f.amp > b.amp) S.oops('Mais forte não protege nada: a fiação que queima! Tem que ser igual.', wrongs ? 0.05 : 0.2, 'Fusível com amperagem maior', f);
      else S.oops('Mais fraco vai queimar de novo rapidinho. Tem que ser igual.', wrongs ? 0.05 : 0.1, 'Fusível com amperagem menor', f);
      wrongs++;
    }
    for (const f of spares) if (f !== neu) f.visible = false; card.visible = false;
    await S.tween(neu, { x: BOX.x - 200 + (bad % 5) * 100, y: BOX.y - 70 + Math.floor(bad / 5) * 140 }, 500, eOut);
    S.sfx('clique'); S.squash(neu);
    // 5
    S.step(4, 'Testa a buzina.');
    const volante = S.add({ x: 1100, y: 590, z: 7, hr: 70, img: S.pixSprite(34, 34, (P) => { // volante com o miolo da buzina
      for (let y = 0; y < 34; y++) for (let x = 0; x < 34; x++) { const d = Math.hypot(x + 0.5 - 17, y + 0.5 - 17); if (d <= 16 && d >= 12) P.set(x, y, d >= 15 || d < 12.8 ? '#1d1410' : '#3a3a40'); }
      P.rect(3, 16, 31, 18, '#2b2b30'); P.rect(16, 18, 18, 31, '#2b2b30'); P.ellipse(17, 17, 7, 7, '#1d1410'); P.ellipse(17, 17, 5.5, 5.5, '#3a3a40'); P.ellipse(17, 17, 3.5, 3.5, '#f1c43c'); P.set(16, 16, '#fff0a0'); }) });
    S.say('Aperta o miolo do volante pra buzinar.');
    await S.pick([volante], { hint: 'now', slip: false }); S.squash(volante);
    S.sfx('buzina'); S.boom('BÍÍÍ-BÍÍÍ!', 640, 150, { size: 46, color: '#f1c43c', life: 1.2 }); S.shake(0.2);
    S.good('Buzina de volta!');
    await S.wait(700);
    volante.visible = false;
    // 6 fechar: tampa de volta no lugar (pedido da Ary)
    S.step(5, 'Agora fecha a caixa: coloca a tampa de volta.');
    await S.pick([lid], { hintAfter: 2 });
    lid.z = 9; // fechada, a tampa fica por cima de tudo (inclusive do fusível novo)
    await S.tween(lid, { x: BOX.x, y: BOX.y, sx: 1, sy: 1, rot: 0 }, 450, eOut);
    S.sfx('clique'); S.squash(lid); S.good('Caixa fechada!');
    await S.wait(700);
  },
};
