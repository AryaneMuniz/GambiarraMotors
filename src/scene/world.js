// O galpão da Gambiarra Motors + a rua lá fora (dono: gráficos).
// Interior: x ∈ [-7, 7], z ∈ [-8, 6] (porta de enrolar em z = 6, x ∈ [-3, 3]), pé-direito 5,6 m.
import * as THREE from 'three';
import { createBatch, toon, toonMap, noOutline, rng } from './kit.js';
import * as T from './textures.js';

export const UPGRADE_IDS = ['elevador', 'scanner', 'compressor', 'estoque', 'multimetro', 'torquimetro', 'luz', 'pintura', 'piso',
  'azulejo', 'placa', 'mural', 'bandeirinhas', 'plantas', 'geladeira', 'ventilador', 'sofa', 'radio'];

export const DOOR = { x0: -3, x1: 3, h: 4, z: 6 };
export const ROOF_Y = 5.6;
export const SKYLIGHTS = [-3, 0.5, 4]; // centros em z (1,4 m de largura, x ∈ [-5.5, 5.5])

function planeUV(w, h, su, sv) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return g;
}
const M4 = (x, y, z, ry = 0, rx = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z);

export function buildWorld({ gfx, sunDir }) {
  const low = gfx === 'low';
  const root = new THREE.Group(); root.name = 'world';
  const B = createBatch();
  const r = rng(99);
  const C = {
    steel: toon('#5f6b76'), steelDark: toon('#3a4047'), orange: toon('#d9622b'), wood: toon('#a8743f'), woodDark: toon('#77502e'),
    pallet: toon('#caa16b'), box: toon('#c8955a'), boxDark: toon('#a87a45'), tire: toon('#2a2a2c'), rim: toon('#a3aab2'),
    red: toon('#c8352b'), yellow: toon('#ffdf00'), green: toon('#009c3b'), blue: toon('#1d4fa3'), navy: toon('#002776'),
    piscina: toon('#2ec4d6'), white: toon('#f4efe6'), concrete: toon('#a09788'), black: toon('#232323'), pink: toon('#ff7aa8'),
    clay: toon('#b4532a'), leaf: toon('#2f9a3e'), leafDark: toon('#1f7a35'), trunk: toon('#8a6a44'), asphalt: toon('#55565c'),
    sidewalk: toon('#cdbfa6'), curb: toon('#e9e1cf'), agua: toon('#8fd3c1'), cream: toon('#efe0bf'), gray: toon('#8b8f94'),
    brown: toon('#5a3a22'), silver: toon('#c9cdd2'), banana: toon('#3aa64a'),
  };
  const glow = noOutline(new THREE.MeshBasicMaterial({ color: '#fff6d8' }));
  const bulbMat = noOutline(new THREE.MeshBasicMaterial({ color: '#ffe9a8' }));

  // ---------- estrutura: piso, paredes, teto ----------
  const floorTex = { cracked: T.floor(true), fresh: T.floor(false) };
  floorTex.cracked.repeat.set(1, 1); floorTex.fresh.repeat.set(1, 1);
  const floorMat = toonMap(floorTex.cracked);
  const floor = new THREE.Mesh(planeUV(14, 14, 2, 2), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -1); floor.receiveShadow = true; floor.name = 'piso';
  root.add(floor);

  const wallTex = { peeling: T.wall(true), fresh: T.wall(false) };
  const wallMat = toonMap(wallTex.peeling);
  const H = ROOF_Y, su = 1 / 5.2;
  const wallGeos = [];
  const addWall = (w, h, m, v0 = 0) => {
    const g = planeUV(w, h, w * su, h / H); // v vai de 0 a h/H
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) + v0);
    g.applyMatrix4(m); wallGeos.push(g);
  };
  addWall(14, H, M4(0, H / 2, -8, 0));                  // fundo
  addWall(14, H, M4(-7, H / 2, -1, Math.PI / 2));       // esquerda
  addWall(14, H, M4(7, H / 2, -1, -Math.PI / 2));       // direita
  addWall(4, H, M4(-5, H / 2, 6, Math.PI));             // frente, lados da porta
  addWall(4, H, M4(5, H / 2, 6, Math.PI));
  addWall(6, H - DOOR.h, M4(0, DOOR.h + (H - DOOR.h) / 2, 6, Math.PI), DOOR.h / H);
  const walls = new THREE.Mesh(mergeSimple(wallGeos), wallMat);
  walls.receiveShadow = true; walls.castShadow = true; walls.name = 'paredes';
  root.add(walls);

  // teto: lajes entre as claraboias
  const roofMat = toon('#6f6a63', { side: THREE.DoubleSide });
  const S = B.at('struct'); B.setFlags('struct', { cast: true, receive: true });
  const edges = [-8];
  for (const zc of SKYLIGHTS) edges.push(zc - 0.7, zc + 0.7);
  edges.push(6);
  for (let i = 0; i < edges.length; i += 2) {
    const z0 = edges[i], z1 = edges[i + 1];
    S.box(roofMat, 14, 0.12, z1 - z0, 0, ROOF_Y + 0.06, (z0 + z1) / 2);
  }
  // nas pontas das claraboias o teto continua (x fora de ±5.5)
  for (const zc of SKYLIGHTS) for (const sx of [-1, 1]) S.box(roofMat, 1.5, 0.12, 1.4, sx * 6.25, ROOF_Y + 0.06, zc);
  // vigas e treliça
  for (let z = -7; z <= 5; z += 2) S.box(C.steelDark, 14, 0.28, 0.14, 0, ROOF_Y - 0.2, z);
  for (const x of [-4, 0, 4]) S.box(C.steelDark, 0.14, 0.22, 14, x, ROOF_Y - 0.45, -1);
  for (const zc of SKYLIGHTS) for (let x = -5; x <= 5; x += 1.25) S.box(C.steelDark, 0.06, 0.06, 1.4, x, ROOF_Y + 0.02, zc); // caixilho
  // pilares
  for (const z of [-7.85, -3.5, 1, 5.85]) for (const x of [-6.85, 6.85]) S.box(C.steel, 0.25, H, 0.25, x, H / 2, z);
  // porta de enrolar: batentes, rolo e um pedaço da porta aparecendo
  for (const x of [DOOR.x0 - 0.08, DOOR.x1 + 0.08]) S.box(C.steel, 0.16, DOOR.h + 0.3, 0.3, x, (DOOR.h + 0.3) / 2, 5.9);
  S.cyl(C.steel, 0.38, 0.38, 6.5, 0, DOOR.h + 0.45, 5.7, 0, 0, Math.PI / 2, 14);
  for (let i = 0; i < 4; i++) S.box(i % 2 ? C.gray : C.steel, 6, 0.09, 0.05, 0, DOOR.h - 0.05 - i * 0.09, 5.92);
  S.box(C.yellow, 0.18, 0.04, 0.05, 0, DOOR.h - 0.38, 5.92);
  // soleira
  S.box(C.concrete, 6.2, 0.05, 0.4, 0, 0.02, 6.05);

  // quadrado do box pintado no chão (faixas verde/amarelo)
  const BOX = B.at('struct');
  const bw = 3.6, bl = 6.6, t = 0.14;
  const dash = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 0.5), dx = (x1 - x0) / n, dz = (z1 - z0) / n;
    for (let i = 0; i < n; i++) {
      const cx = x0 + dx * (i + 0.5), cz = z0 + dz * (i + 0.5);
      BOX.box(i % 2 ? C.yellow : C.green, Math.abs(dx) > 0 ? Math.abs(dx) : t, 0.012, Math.abs(dz) > 0 ? Math.abs(dz) : t, cx, 0.006, cz);
    }
  };
  dash(-bw / 2, -bl / 2, bw / 2, -bl / 2); dash(-bw / 2, bl / 2, bw / 2, bl / 2);
  dash(-bw / 2, -bl / 2, -bw / 2, bl / 2); dash(bw / 2, -bl / 2, bw / 2, bl / 2);
  // cantoneiras amarelas e seta indicando a entrada
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) BOX.box(C.yellow, 0.5, 0.014, 0.5, x * (bw / 2 - 0.25 + 0.07), 0.007, z * (bl / 2 - 0.25 + 0.07));
  for (let i = 0; i < 3; i++) BOX.box(C.yellow, 0.7 - i * 0.2, 0.012, 0.16, 0, 0.007, 4.2 - i * 0.18);

  // ---------- bancada (parede esquerda) ----------
  const P = B.at('props');
  const benchZ0 = -4.9, benchZ1 = -1.5, benchX = -6.6;
  P.box(C.wood, 0.85, 0.07, benchZ1 - benchZ0, benchX + 0.02, 0.95, (benchZ0 + benchZ1) / 2);
  P.box(C.steelDark, 0.75, 0.04, benchZ1 - benchZ0 - 0.1, benchX, 0.35, (benchZ0 + benchZ1) / 2);
  for (const z of [benchZ0 + 0.05, benchZ1 - 0.05]) for (const x of [benchX - 0.35, benchX + 0.35]) P.box(C.steelDark, 0.06, 0.92, 0.06, x, 0.46, z);
  // morsa
  P.box(C.blue, 0.22, 0.14, 0.3, benchX + 0.22, 1.06, -4.5).box(C.blue, 0.06, 0.12, 0.06, benchX + 0.38, 1.05, -4.5).cyl(C.silver, 0.015, 0.015, 0.3, benchX + 0.45, 1.06, -4.5, 0, 0, Math.PI / 2);
  // caixa de ferramenta + chaves espalhadas
  P.box(C.red, 0.32, 0.18, 0.55, benchX, 1.08, -2.0).box(C.black, 0.34, 0.03, 0.57, benchX, 1.18, -2.0).box(C.silver, 0.04, 0.04, 0.3, benchX, 1.21, -2.0);
  for (let i = 0; i < 5; i++) P.box(C.silver, 0.03, 0.012, 0.22, benchX + 0.1 + r() * 0.2, 0.99, -3.3 + i * 0.12, 0, r() * 0.6);
  P.cyl(C.yellow, 0.05, 0.05, 0.12, benchX + 0.15, 1.05, -2.7).cyl(C.white, 0.035, 0.035, 0.03, benchX + 0.15, 1.12, -2.7); // lata de graxa
  P.box(C.cream, 0.18, 0.01, 0.25, benchX + 0.2, 0.99, -3.9, 0, 0.3); // papel / nota
  // carrinho de ferramentas vermelho
  P.box(C.red, 0.55, 0.85, 0.8, -6.25, 0.5, -0.6);
  for (let i = 0; i < 4; i++) P.box(C.silver, 0.02, 0.02, 0.35, -5.96, 0.25 + i * 0.18, -0.6);
  P.box(C.black, 0.57, 0.03, 0.82, -6.25, 0.94, -0.6);
  for (const z of [-0.9, -0.3]) for (const x of [-6.45, -6.05]) P.cyl(C.black, 0.05, 0.05, 0.04, x, 0.05, z, 0, 0, Math.PI / 2);
  // painel perfurado
  const peg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.25), toonMap(T.pegboard()));
  peg.position.set(-6.97, 1.85, -3.2); peg.rotation.y = Math.PI / 2; root.add(peg);
  // calendário
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.75), toonMap(T.calendar()));
  cal.position.set(-6.97, 1.75, -0.9); cal.rotation.y = Math.PI / 2; cal.rotation.z = 0.03; root.add(cal);
  // tabela de preço
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), toonMap(T.priceBoard()));
  board.position.set(6.97, 2.3, -1.0); board.rotation.y = -Math.PI / 2; root.add(board);

  // ---------- balcão (parede direita) com garrafa térmica e filtro de barro ----------
  const balZ0 = -1.6, balZ1 = 2.6, balX = 6.55;
  P.box(C.green, 0.85, 1.0, balZ1 - balZ0, balX, 0.5, (balZ0 + balZ1) / 2);
  P.box(C.yellow, 0.02, 0.1, balZ1 - balZ0, balX - 0.43, 0.82, (balZ0 + balZ1) / 2);
  P.box(C.wood, 1.0, 0.06, balZ1 - balZ0 + 0.1, balX - 0.05, 1.03, (balZ0 + balZ1) / 2);
  // garrafa térmica + copinhos
  P.cyl(C.red, 0.075, 0.075, 0.32, balX - 0.1, 1.22, 1.1, 0, 0, 0, 12).cyl(C.white, 0.06, 0.075, 0.07, balX - 0.1, 1.42, 1.1, 0, 0, 0, 12).box(C.black, 0.03, 0.14, 0.03, balX - 0.18, 1.28, 1.1);
  for (let i = 0; i < 3; i++) P.cyl(C.white, 0.025, 0.02, 0.05, balX - 0.3, 1.085, 0.95 + i * 0.08);
  // filtro de barro
  P.cyl(C.clay, 0.15, 0.12, 0.3, balX, 1.21, 2.1, 0, 0, 0, 12).cyl(C.clay, 0.15, 0.15, 0.28, balX, 1.5, 2.1, 0, 0, 0, 12).sphere(C.clay, 0.15, balX, 1.64, 2.1, 1, 0.4, 1).cyl(C.silver, 0.012, 0.012, 0.08, balX - 0.16, 1.13, 2.1, 0, 0, Math.PI / 2);
  // caderno do fiado + caneta
  P.box(C.blue, 0.22, 0.02, 0.3, balX - 0.2, 1.07, -0.9, 0, 0.2).box(C.yellow, 0.01, 0.01, 0.14, balX - 0.18, 1.085, -0.85, 0, 0.8);
  // prateleira com produtos acima do balcão
  P.box(C.wood, 0.35, 0.04, 2.2, 6.82, 2.95, 1.0);
  for (let i = 0; i < 9; i++) P.box([C.red, C.yellow, C.blue, C.green][i % 4], 0.14, 0.24 + (i % 3) * 0.05, 0.12, 6.82, 3.1 + (i % 3) * 0.025, 0.1 + i * 0.22);

  // ---------- prateleira alta de pneus (fundo, direita) ----------
  const rackX0 = 1.6, rackX1 = 6.7, rz = -7.55;
  for (const x of [rackX0, (rackX0 + rackX1) / 2, rackX1]) for (const z of [rz - 0.35, rz + 0.35]) P.box(C.orange, 0.1, 4.2, 0.1, x, 2.1, z);
  for (const y of [1.2, 2.6, 4.0]) { P.box(C.blue, rackX1 - rackX0 + 0.1, 0.1, 0.1, (rackX0 + rackX1) / 2, y, rz - 0.35); P.box(C.blue, rackX1 - rackX0 + 0.1, 0.1, 0.1, (rackX0 + rackX1) / 2, y, rz + 0.35); P.box(C.woodDark, rackX1 - rackX0, 0.04, 0.7, (rackX0 + rackX1) / 2, y + 0.05, rz); }
  for (const y of [2.6, 4.0]) for (let x = rackX0 + 0.3; x < rackX1 - 0.15; x += 0.3) P.torus(C.tire, 0.25, 0.11, x, y + 0.43, rz, 0, Math.PI / 2, 0, low ? 10 : 14);
  // caixas no nível de baixo
  for (let i = 0; i < 7; i++) { const w = 0.45 + r() * 0.2; P.box(i % 2 ? C.box : C.boxDark, w, 0.35 + r() * 0.2, 0.55, rackX0 + 0.4 + i * 0.68, 1.45, rz); }
  // pallets e caixas no chão (fundo direito)
  for (let k = 0; k < 2; k++) {
    const px = 4.9 + k * 1.3, pz = -5.9;
    for (let s = 0; s < 3 - k; s++) {
      const py = s * 0.15;
      for (let i = 0; i < 5; i++) P.box(C.pallet, 0.12, 0.025, 1.2, px - 0.5 + i * 0.25, py + 0.135, pz);
      for (const dz of [-0.5, 0, 0.5]) P.box(C.woodDark, 1.1, 0.1, 0.1, px, py + 0.06, pz + dz);
    }
  }
  for (let i = 0; i < 6; i++) { const s = 0.35 + r() * 0.25; P.box(i % 2 ? C.box : C.boxDark, s, s, s, 4.7 + (i % 3) * 0.45, 0.47 + Math.floor(i / 3) * 0.45 + s / 2 - 0.2, -5.95 + (r() - 0.5) * 0.2, 0, r() * 0.4); }
  // tambor de óleo azul + galões vermelhos (frente esquerda)
  P.cyl(C.blue, 0.3, 0.3, 0.9, -6.3, 0.45, 4.6, 0, 0, 0, 14).torus(C.navy, 0.3, 0.02, -6.3, 0.3, 4.6, Math.PI / 2).torus(C.navy, 0.3, 0.02, -6.3, 0.62, 4.6, Math.PI / 2);
  P.cyl(C.blue, 0.3, 0.3, 0.9, -5.65, 0.45, 5.3, 0, 0, 0, 14);
  for (let i = 0; i < 3; i++) P.box(C.red, 0.18, 0.32, 0.3, -5.0 + i * 0.25, 0.16, 5.45, 0, 0.1 * i);
  // pallets encostados na frente esquerda
  for (let s = 0; s < 4; s++) { for (let i = 0; i < 5; i++) P.box(C.pallet, 0.12, 0.025, 1.2, -6.5 + i * 0.25, s * 0.15 + 0.135, 3.2); for (const dz of [-0.5, 0, 0.5]) P.box(C.woodDark, 1.1, 0.1, 0.1, -6.0, s * 0.15 + 0.06, 3.2 + dz); }
  // pneus velhos empilhados perto do box
  for (let i = 0; i < 4; i++) P.torus(C.tire, 0.28, 0.12, -3.6, 0.12 + i * 0.22, -5.6, Math.PI / 2, 0, 0, low ? 10 : 14);
  // mangueira de ar enrolada na parede
  P.torus(C.yellow, 0.25, 0.025, -6.95, 2.9, 1.8, 0, Math.PI / 2);
  // extintor
  P.cyl(C.red, 0.08, 0.08, 0.5, 6.85, 0.9, 4.6).box(C.black, 0.05, 0.08, 0.05, 6.85, 1.2, 4.6);
  // poste de luz / orelhão / meio-fio já fora

  // ---------- melhorias (cada uma vira um grupo que liga/desliga) ----------
  // elevador hidráulico (2 colunas)
  const E = B.at('elevador');
  for (const sx of [-1, 1]) {
    E.box(C.blue, 0.32, 3.9, 0.32, sx * 2.1, 1.95, 0).box(C.yellow, 0.6, 0.06, 0.6, sx * 2.1, 0.03, 0)
      .box(C.silver, 0.12, 0.2, 0.12, sx * 1.94, 1.0, 0)
      .box(C.steelDark, 1.1, 0.06, 0.14, sx * 1.45, 0.08, -0.9, 0, sx * 0.25).box(C.steelDark, 1.1, 0.06, 0.14, sx * 1.45, 0.08, 0.9, 0, -sx * 0.25)
      .box(C.yellow, 0.06, 0.3, 0.06, sx * 2.1, 3.0, 0.18);
  }
  E.box(C.blue, 4.5, 0.22, 0.25, 0, 3.95, 0).box(C.black, 0.18, 0.3, 0.12, 2.1, 1.4, 0.24);
  // scanner OBD (tablet com cabo na bancada)
  B.at('scanner').box(C.black, 0.26, 0.02, 0.36, benchX + 0.15, 0.99, -2.6, 0, 0, 0.12).box(C.piscina, 0.2, 0.01, 0.28, benchX + 0.15, 1.005, -2.6, 0, 0, 0.12)
    .box(C.yellow, 0.3, 0.12, 0.42, benchX + 0.15, 0.96, -2.6, 0, 0, 0.12).torus(C.black, 0.08, 0.008, benchX + 0.3, 0.985, -2.25, Math.PI / 2);
  // compressor + mangueira
  B.at('compressor').cyl(C.red, 0.3, 0.3, 1.1, -6.15, 0.42, 2.0, Math.PI / 2, 0, 0, 14).box(C.steelDark, 0.4, 0.3, 0.35, -6.15, 0.86, 1.8)
    .cyl(C.silver, 0.06, 0.06, 0.1, -6.15, 0.78, 2.35).torus(C.yellow, 0.22, 0.025, -5.7, 0.3, 2.6, Math.PI / 2)
    .torus(C.yellow, 0.18, 0.025, -5.7, 0.32, 2.6, Math.PI / 2).box(C.black, 0.12, 0.12, 0.12, -6.15, 0.08, 1.6).box(C.black, 0.12, 0.12, 0.12, -6.15, 0.08, 2.4)
    .box(C.steelDark, 0.12, 0.2, 0.08, -6.45, 1.15, 2.05).box(C.yellow, 0.06, 0.22, 0.06, -5.85, 0.6, 2.6, 0.4); // parafusadeira
  // estoque maior: estante de peças na parede direita (fundo)
  const ES = B.at('estoque');
  for (const z of [-7.2, -5.4]) for (const x of [6.35, 6.9]) ES.box(C.steel, 0.06, 2.6, 0.06, x, 1.3, z);
  for (let lv = 0; lv < 4; lv++) {
    ES.box(C.steelDark, 0.6, 0.04, 1.85, 6.62, 0.35 + lv * 0.68, -6.3);
    for (let i = 0; i < 5; i++) ES.box([C.blue, C.red, C.yellow, C.box, C.green][(i + lv) % 5], 0.42, 0.28, 0.3, 6.62, 0.52 + lv * 0.68, -7.0 + i * 0.36);
  }
  // sem estoque: caixote improvisado
  B.at('no-estoque').box(C.box, 0.5, 0.4, 0.5, 6.5, 0.2, -6.4, 0, 0.3).box(C.boxDark, 0.4, 0.3, 0.4, 6.4, 0.55, -6.4, 0, 0.1);
  // multímetro na bancada
  B.at('multimetro').box(C.yellow, 0.1, 0.04, 0.17, benchX + 0.22, 1.0, -3.6, 0, 0.3).box(C.black, 0.07, 0.01, 0.06, benchX + 0.22, 1.025, -3.63, 0, 0.3)
    .cyl(C.red, 0.006, 0.006, 0.3, benchX + 0.32, 0.99, -3.45, Math.PI / 2, 0.8).cyl(C.black, 0.006, 0.006, 0.3, benchX + 0.3, 0.99, -3.42, Math.PI / 2, 1.1);
  // torquímetro pendurado e na bancada
  B.at('torquimetro').cyl(C.silver, 0.018, 0.018, 0.6, benchX + 0.3, 0.995, -4.1, Math.PI / 2, 0.1).cyl(C.red, 0.025, 0.025, 0.14, benchX + 0.3, 0.995, -3.82, Math.PI / 2, 0.1)
    .sphere(C.steelDark, 0.03, benchX + 0.3, 0.995, -4.4);
  // lâmpadas novas
  const L = B.at('luz'); B.setFlags('luz', { cast: false });
  for (const x of [-3.5, 3.5]) for (const z of [-5, -1.2, 2.5]) { L.box(C.steelDark, 0.25, 0.05, 1.6, x, 4.6, z); L.box(glow, 0.12, 0.06, 1.5, x, 4.56, z); L.cyl(C.black, 0.005, 0.005, 0.95, x, 5.1, z); }
  // sem luz: uma lâmpada pendurada (a que pisca)
  const NL = B.at('no-luz'); B.setFlags('no-luz', { cast: false });
  NL.cyl(C.black, 0.006, 0.006, 1.3, 0.8, 4.95, -1.5).cyl(C.steelDark, 0.05, 0.03, 0.1, 0.8, 4.25, -1.5);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bulbMat); bulb.position.set(0.8, 4.15, -1.5);
  // azulejo
  const tileTex = T.azulejo();
  const tileMat = toonMap(tileTex);
  const tiles = new THREE.Group(); tiles.name = 'azulejo';
  const tile = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(planeUV(w, h, w / 0.3, h / 0.3), tileMat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; tiles.add(m); };
  tile(5.8, 1.45, -6.985, 0.725 + 0.0, -3.2, Math.PI / 2);
  tile(4.6, 1.6, 6.985, 0.8, 0.5, -Math.PI / 2);
  tile(2.4, 1.6, 6.985, 0.8, -4.5, -Math.PI / 2);
  tile(0.85, 1.0, balX - 0.43, 0.5, 0.5, -Math.PI / 2); // frente do balcão (só o meio)
  // mural
  const mural = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), toonMap(T.mural()));
  mural.position.set(-2.6, 2.15, -7.97); mural.receiveShadow = true; mural.name = 'mural';
  // placa pintada × papelão
  const placa = new THREE.Group(); placa.name = 'placa';
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), toonMap(T.sign(true))); pm.position.set(-2.6, 4.4, -7.94); placa.add(pm);
  const pf = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.3, 0.06), C.woodDark); pf.position.set(-2.6, 4.4, -7.98); placa.add(pf);
  const noPlaca = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), toonMap(T.sign(false)));
  noPlaca.position.set(-1.0, 4.1, -7.95); noPlaca.rotation.z = -0.05; noPlaca.name = 'no-placa';
  // bandeirinhas
  const BD = B.at('bandeirinhas'); B.setFlags('bandeirinhas', { cast: false });
  const flagCols = ['#ffdf00', '#009c3b', '#2ec4d6', '#ff7aa8', '#d9622b', '#f4efe6', '#1d4fa3'].map(c => toon(c, { side: THREE.DoubleSide }));
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.13, 0, 0, 0.13, 0, 0, 0, -0.26, 0], 3));
  tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2)); tri.computeVertexNormals();
  const strings = [[[-6.8, 4.7, -6], [6.8, 4.7, 4]], [[-6.8, 4.7, 4], [6.8, 4.7, -6]], [[-6.8, 4.5, -1], [6.8, 4.5, -1]], [[-6.8, 4.5, 5.2], [6.8, 4.5, 5.2]]];
  let fi = 0;
  for (const [a, b] of strings) {
    const n = 34, len = Math.hypot(b[0] - a[0], b[2] - a[2]), ang = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const tt = i / n, sag = Math.sin(tt * Math.PI) * 0.55;
      const p = new THREE.Vector3(a[0] + (b[0] - a[0]) * tt, a[1] + (b[1] - a[1]) * tt - sag, a[2] + (b[2] - a[2]) * tt);
      if (prev) { const mid = prev.clone().add(p).multiplyScalar(0.5); const d = p.clone().sub(prev); BD.cyl(C.black, 0.006, 0.006, d.length(), mid.x, mid.y, mid.z, 0, ang, Math.PI / 2 + Math.atan2(d.y, Math.hypot(d.x, d.z)) * -1); }
      if (i > 0 && i < n) BD.geo(flagCols[fi++ % flagCols.length], tri, M4(p.x, p.y, p.z, ang + (r() - 0.5) * 0.2));
      prev = p;
    }
    void len;
  }
  // plantas (latas de tinta + samambaia)
  const PL = B.at('plantas');
  const plant = (x, z, s = 1) => {
    PL.cyl(r() < 0.5 ? C.piscina : C.silver, 0.17 * s, 0.17 * s, 0.32 * s, x, 0.16 * s, z, 0, 0, 0, 10).torus(C.steelDark, 0.17 * s, 0.01, x, 0.32 * s, z, Math.PI / 2);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; PL.cone(i % 2 ? C.leaf : C.leafDark, 0.07 * s, 0.6 * s, x + Math.cos(a) * 0.08 * s, 0.55 * s, z + Math.sin(a) * 0.08 * s, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5 * -1, 5); }
  };
  plant(-6.4, 5.5); plant(6.3, 5.4, 1.2); plant(6.4, -2.2, 0.9); plant(-4.3, 5.6, 0.8);
  // samambaia pendurada na porta
  PL.cyl(C.black, 0.004, 0.004, 1.0, 3.6, 4.6, 5.6).cyl(C.clay, 0.18, 0.12, 0.2, 3.6, 4.0, 5.6, 0, 0, 0, 10);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; PL.cone(i % 2 ? C.leaf : C.leafDark, 0.05, 0.7, 3.6 + Math.cos(a) * 0.22, 3.75, 5.6 + Math.sin(a) * 0.22, Math.PI - Math.sin(a) * 0.9 * 0, 0, 0, 4).cone(C.leafDark, 0.05, 0.6, 3.6 + Math.cos(a) * 0.3, 3.85, 5.6 + Math.sin(a) * 0.3, Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9, 4); }
  // geladeira de bebida (vermelha com porta de vidro e adesivos)
  const GE = B.at('geladeira');
  GE.box(C.red, 0.75, 1.9, 0.75, 6.5, 0.95, 3.6).box(C.black, 0.02, 1.4, 0.6, 6.115, 1.05, 3.6).box(C.white, 0.02, 0.2, 0.6, 6.115, 1.82, 3.6);
  for (let lv = 0; lv < 4; lv++) for (let i = 0; i < 4; i++) GE.cyl([C.green, C.yellow, C.piscina, C.pink, C.orange][(i + lv) % 5], 0.035, 0.035, 0.22, 6.2, 0.55 + lv * 0.33, 3.38 + i * 0.15, 0, 0, 0, 6);
  for (let i = 0; i < 6; i++) GE.box([C.yellow, C.piscina, C.green, C.pink, C.white, C.blue][i], 0.01, 0.1 + r() * 0.08, 0.1 + r() * 0.08, 6.11, 0.25 + r() * 0.2, 3.35 + i * 0.09, r() * 0.5);
  const glassMat = noOutline(new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.25, depthWrite: false }));
  GE.box(glassMat, 0.01, 1.4, 0.6, 6.1, 1.05, 3.6);
  // ventilador de parede (o rotor é dinâmico)
  const VE = B.at('ventilador');
  VE.box(C.white, 0.12, 0.25, 0.2, 6.93, 3.2, 1.2).cyl(C.white, 0.04, 0.04, 0.3, 6.8, 3.1, 1.2, 0, 0, Math.PI / 2).sphere(C.white, 0.1, 6.65, 3.1, 1.2, 1.2, 1, 1);
  const fan = new THREE.Group(); fan.position.set(6.55, 3.1, 1.2); fan.rotation.y = -Math.PI / 2 - 0.4;
  const rotor = new THREE.Group(); fan.add(rotor);
  const bladeGeo = new THREE.BoxGeometry(0.11, 0.24, 0.01); bladeGeo.translate(0, 0.14, 0);
  const bladeMerged = []; for (let i = 0; i < 3; i++) { const g = bladeGeo.clone(); g.rotateZ((i / 3) * Math.PI * 2); bladeMerged.push(g); }
  rotor.add(new THREE.Mesh(mergeSimple(bladeMerged), C.piscina));
  const cage = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.008, 4, 20), C.silver); fan.add(cage);
  fan.name = 'ventilador';
  // sofá de espera + mesinha
  const SO = B.at('sofa'); const sofaC = toon('#e0782f');
  SO.box(sofaC, 0.85, 0.42, 2.0, 6.45, 0.25, -4.0).box(sofaC, 0.22, 0.55, 2.0, 6.85, 0.6, -4.0).box(sofaC, 0.85, 0.35, 0.2, 6.45, 0.55, -5.0).box(sofaC, 0.85, 0.35, 0.2, 6.45, 0.55, -3.0)
    .box(toon('#c55f1f'), 0.7, 0.08, 0.85, 6.4, 0.5, -4.47).box(toon('#c55f1f'), 0.7, 0.08, 0.85, 6.4, 0.5, -3.53)
    .box(C.wood, 0.5, 0.04, 0.8, 5.6, 0.42, -4.0).box(C.woodDark, 0.4, 0.4, 0.04, 5.6, 0.2, -4.0)
    .box(C.pink, 0.2, 0.01, 0.28, 5.6, 0.445, -4.2, 0, 0.3).box(C.piscina, 0.2, 0.01, 0.28, 5.62, 0.452, -3.9, 0, -0.2);
  // sem sofá: banquinho de plástico e caixote
  B.at('no-sofa').cyl(C.red, 0.18, 0.2, 0.45, 6.2, 0.225, -3.8, 0, 0, 0, 10).box(C.box, 0.5, 0.35, 0.4, 6.5, 0.175, -4.6);
  // rádio novo (aparelho de som + caixinhas) × rádio de pilha
  const RA = B.at('radio');
  RA.box(C.black, 0.3, 0.3, 0.62, balX - 0.05, 1.21, 0.15).cyl(C.steelDark, 0.09, 0.09, 0.02, balX - 0.21, 1.21, -0.03, 0, 0, Math.PI / 2, 14).cyl(C.steelDark, 0.09, 0.09, 0.02, balX - 0.21, 1.21, 0.33, 0, 0, Math.PI / 2, 14)
    .cyl(C.yellow, 0.035, 0.035, 0.025, balX - 0.215, 1.21, -0.03, 0, 0, Math.PI / 2).cyl(C.yellow, 0.035, 0.035, 0.025, balX - 0.215, 1.21, 0.33, 0, 0, Math.PI / 2)
    .box(C.piscina, 0.02, 0.06, 0.14, balX - 0.205, 1.31, 0.15).box(C.silver, 0.04, 0.04, 0.5, balX - 0.05, 1.4, 0.15)
    .box(C.black, 0.3, 0.45, 0.3, 6.8, 3.3, -0.3).box(C.black, 0.3, 0.45, 0.3, 6.8, 3.3, 2.4).cyl(C.steelDark, 0.1, 0.1, 0.02, 6.64, 3.25, -0.3, 0, 0, Math.PI / 2).cyl(C.steelDark, 0.1, 0.1, 0.02, 6.64, 3.25, 2.4, 0, 0, Math.PI / 2);
  B.at('no-radio').box(C.gray, 0.12, 0.15, 0.28, balX - 0.1, 1.135, 0.15).cyl(C.steelDark, 0.045, 0.045, 0.01, balX - 0.165, 1.13, 0.1, 0, 0, Math.PI / 2, 10)
    .cyl(C.silver, 0.004, 0.004, 0.45, balX - 0.1, 1.35, 0.24, 0.5, 0, 0).box(C.red, 0.01, 0.025, 0.05, balX - 0.165, 1.18, 0.22)
    .box(C.silver, 0.13, 0.02, 0.2, balX - 0.1, 1.07, 0.15);

  // ---------- rua lá fora ----------
  const O = B.at('outside'); B.setFlags('outside', { cast: false, receive: !low });
  O.box(C.sidewalk, 60, 0.06, 3.0, 0, 0.03, 7.5).box(C.curb, 60, 0.14, 0.25, 0, 0.07, 9.0);
  O.box(C.asphalt, 80, 0.02, 8.0, 0, 0.005, 13.0);
  for (let x = -38; x < 40; x += 3) O.box(C.yellow, 1.4, 0.01, 0.14, x, 0.02, 13.0);
  O.box(C.white, 80, 0.01, 0.1, 0, 0.02, 9.4).box(C.white, 80, 0.01, 0.1, 0, 0.02, 16.6);
  O.box(C.curb, 80, 0.14, 0.25, 0, 0.07, 17.0).box(C.sidewalk, 80, 0.06, 2.5, 0, 0.03, 18.3);
  // calçada em pedra portuguesa (ondas) — faixas pretas e brancas
  for (let x = -14; x < 14; x += 1.2) O.box(C.black, 0.5, 0.012, 0.12, x, 0.065, 7.9 + Math.sin(x) * 0.4, 0, 0.5 * Math.cos(x));
  // muro do vizinho dos dois lados da garagem
  O.box(C.piscina, 30, 4.2, 0.3, -22, 2.1, 6.2).box(C.pink, 30, 4.8, 0.3, 22, 2.4, 6.2);
  // fachadas do outro lado
  const facTex = T.facades();
  const fac = new THREE.Mesh(planeUV(80, 9, 1, 1), noOutline(new THREE.MeshBasicMaterial({ map: facTex, color: '#ffd2b4' })));
  fac.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2 === 0) a[i] = v * 2.2; });
  fac.position.set(0, 4.5, 19.6); fac.rotation.y = Math.PI; root.add(fac);
  // orelhão
  O.cyl(C.steelDark, 0.05, 0.05, 2.0, -2.5, 1.0, 18.0).sphere(C.orange, 0.55, -2.5, 2.3, 17.85, 1, 1.15, 0.8).box(C.gray, 0.22, 0.35, 0.12, -2.5, 1.7, 17.9);
  // poste
  O.cyl(C.gray, 0.11, 0.14, 7.5, 6, 3.75, 18.0).box(C.gray, 0.08, 0.08, 1.8, 6, 7.3, 17.2).box(C.white, 0.3, 0.1, 0.5, 6, 7.2, 16.4);
  // coqueiro (esquerda) e bananeira (direita, atrás da Kombi)
  const palm = (x, z, h) => {
    let px = x, pz = z;
    for (let i = 0; i < 8; i++) { const y = (i + 0.5) * h / 8; px = x + Math.sin(i * 0.25) * 0.25; O.cyl(i % 2 ? C.trunk : toon('#7a5c3a'), 0.13, 0.16, h / 8 + 0.02, px, y, pz, 0, 0, -0.06); }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; O.box(i % 2 ? C.leaf : C.leafDark, 0.5, 0.03, 2.4, px + Math.cos(a) * 1.0, h - 0.25, pz + Math.sin(a) * 1.0, 0.5, -a + Math.PI / 2, 0); }
    for (let i = 0; i < 4; i++) O.sphere(C.brown, 0.15, px + Math.cos(i * 1.6) * 0.18, h - 0.2, pz + Math.sin(i * 1.6) * 0.18);
  };
  palm(-4.0, 8.2, 6.5); palm(-12, 18.4, 7.5); palm(14, 18.4, 6.8);
  const banana = (x, z) => {
    O.cyl(C.banana, 0.14, 0.18, 1.8, x, 0.9, z);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; O.box(i % 2 ? C.banana : C.leafDark, 0.55, 0.03, 1.6, x + Math.cos(a) * 0.6, 2.0 + (i % 3) * 0.15, z + Math.sin(a) * 0.6, 0.7, -a + Math.PI / 2, 0); }
    O.cone(toon('#7a2a4a'), 0.12, 0.35, x + 0.3, 1.6, z, Math.PI, 0, 0, 6);
  };
  banana(7.2, 8.1); banana(-8.5, 8.3);

  // Kombi encostada (saia azul-piscina, teto branco, "V" na frente)
  const K = B.at('kombi'); B.setFlags('kombi', { cast: !low });
  const kx = 3.9, kz = 7.6;
  K.box(C.piscina, 4.2, 0.95, 1.75, kx, 0.85, kz).box(C.white, 4.2, 0.85, 1.75, kx, 1.75, kz).box(C.white, 4.0, 0.12, 1.6, kx, 2.22, kz)
    .box(C.black, 0.02, 0.5, 1.4, kx - 2.11, 1.8, kz).box(C.white, 0.02, 0.06, 1.5, kx - 2.115, 1.8, kz);
  for (let i = 0; i < 3; i++) K.box(C.black, 0.8, 0.5, 0.02, kx - 0.9 + i * 1.0, 1.8, kz - 0.885).box(C.black, 0.8, 0.5, 0.02, kx - 0.9 + i * 1.0, 1.8, kz + 0.885);
  K.box(C.piscina, 0.03, 0.55, 0.5, kx - 2.11, 1.2, kz, 0, 0, 0).box(C.silver, 0.12, 0.12, 1.85, kx - 2.12, 0.42, kz).box(C.silver, 0.12, 0.12, 1.85, kx + 2.12, 0.42, kz)
    .cyl(C.yellow, 0.1, 0.1, 0.04, kx - 2.12, 0.92, kz - 0.6, 0, 0, Math.PI / 2).cyl(C.yellow, 0.1, 0.1, 0.04, kx - 2.12, 0.92, kz + 0.6, 0, 0, Math.PI / 2);
  for (const dx of [-1.35, 1.35]) for (const dz of [-0.82, 0.82]) K.cyl(C.tire, 0.33, 0.33, 0.22, kx + dx, 0.36, kz + dz, Math.PI / 2, 0, 0, 12).cyl(C.white, 0.16, 0.16, 0.23, kx + dx, 0.36, kz + dz, Math.PI / 2, 0, 0, 10);
  K.box(C.wood, 1.6, 0.06, 1.2, kx + 0.4, 2.32, kz).box(C.blue, 0.7, 0.35, 0.9, kx + 0.5, 2.5, kz, 0, 0.15); // bagageiro com caixa

  // ---------- céu ----------
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 12), noOutline(new THREE.MeshBasicMaterial({ map: T.sky(), side: THREE.BackSide, fog: false, depthWrite: false })));
  sky.rotation.y = 0.6; sky.renderOrder = -1; root.add(sky);
  // sol grande e claro, baixo no horizonte, na direção da porta
  const sunDisk = new THREE.Group();
  const sunGlow = noOutline(new THREE.MeshBasicMaterial({ map: T.soft(), color: '#ffcf8a', transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  const glowM = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), sunGlow);
  const disk = new THREE.Mesh(new THREE.CircleGeometry(6.5, 32), noOutline(new THREE.MeshBasicMaterial({ color: '#fff3d0', fog: false })));
  disk.position.z = -0.1; sunDisk.add(glowM, disk);
  const sp = sunDir.clone().normalize().multiplyScalar(80); sp.y = Math.max(7, sp.y * 0.45);
  sunDisk.position.copy(sp); sunDisk.lookAt(0, 1.6, 0); root.add(sunDisk);
  // coqueiros em silhueta contra o céu
  const silh = noOutline(new THREE.MeshBasicMaterial({ color: '#6e3f5c', fog: false }));
  const SI = B.at('silhuetas'); B.setFlags('silhuetas', { cast: false, receive: false });
  for (const [x, z, h, lean] of [[-18, 34, 15, 0.12], [-9, 40, 18, -0.08], [12, 36, 16, 0.1], [22, 44, 19, -0.12], [3, 52, 14, 0.06]]) {
    SI.cyl(silh, 0.35, 0.5, h, x + lean * h / 2, h / 2, z, 0, 0, -lean);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; SI.box(silh, 1.1, 0.1, 6, x + lean * h + Math.cos(a) * 2.6, h - 0.8, z + Math.sin(a) * 2.6, 0.55, -a + Math.PI / 2, 0); }
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), noOutline(new THREE.MeshBasicMaterial({ color: '#d7c09a' })));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.03; root.add(ground);

  // vidro das claraboias
  const skyGlass = noOutline(new THREE.MeshBasicMaterial({ color: '#d9f3ff', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }));
  for (const zc of SKYLIGHTS) { const g = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.4), skyGlass); g.rotation.x = -Math.PI / 2; g.position.set(0, ROOF_Y + 0.02, zc); root.add(g); }

  // ---------- monta os grupos ----------
  const groups = B.build();
  for (const g of Object.values(groups)) root.add(g);
  groups.azulejo = tiles; root.add(tiles);
  groups.mural = mural; root.add(mural);
  groups.placa = placa; root.add(placa);
  groups['no-placa'] = noPlaca; root.add(noPlaca);
  groups['no-luz'].add(bulb);
  groups.ventilador.add(fan);

  // ---------- raios de sol (claraboias e porta) e poeira ----------
  const rayMat = noOutline(new THREE.MeshBasicMaterial({ map: T.rayTex(), transparent: true, opacity: low ? 0.22 : 0.3, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  const d = sunDir.clone().normalize(); // aponta para o sol
  const rayGeos = [];
  const shaft = (x, y, z, w, len) => {
    // quad vertical ao longo do raio, cruzado em 2 planos
    for (const rot of [0, Math.PI / 2]) {
      const g = new THREE.PlaneGeometry(w, len); g.translate(0, -len / 2, 0);
      // orienta o eixo -Y do quad ao longo de -d
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      const m = new THREE.Matrix4().makeRotationY(rot); g.applyMatrix4(m);
      g.applyQuaternion(q); g.translate(x, y, z); rayGeos.push(g);
    }
  };
  const nx = low ? 3 : 5;
  // sol baixo (pôr do sol): contraluz entrando pela porta em faixas longas
  void nx;
  for (let i = 0; i < (low ? 3 : 5); i++) shaft(-2.4 + i * (low ? 2.4 : 1.2), DOOR.h - 0.3 - (i % 2) * 0.6, DOOR.z + 0.4, 1.1 + (i % 2) * 0.5, Math.min(14, DOOR.h / d.y));
  const rays = new THREE.Mesh(mergeSimple(rayGeos), rayMat); rays.renderOrder = 5; rays.name = 'raios';
  root.add(rays);

  // ---------- pontos clicáveis ----------
  const hitMat = noOutline(new THREE.MeshBasicMaterial({ visible: false }));
  const pick = [];
  const hit = (name, w, h, d2, x, y, z, prio = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d2), hitMat); m.position.set(x, y, z); m.userData.pick = name; m.userData.prio = prio; root.add(m); pick.push(m); return m; };
  hit('porta', 6, 4, 0.3, 0, 2, 6.1, 0);
  hit('bancada', 0.9, 1.7, 3.5, benchX, 1.5, (benchZ0 + benchZ1) / 2);
  hit('balcao', 0.9, 1.2, balZ1 - balZ0, balX, 0.6, (balZ0 + balZ1) / 2);
  hit('radio', 0.4, 0.45, 0.7, balX - 0.05, 1.28, 0.15, 3);

  // ---------- liga/desliga melhorias ----------
  function setUpgrades(u = {}) {
    for (const id of UPGRADE_IDS) {
      const on = !!u[id];
      if (groups[id]) groups[id].visible = on;
      if (groups['no-' + id]) groups['no-' + id].visible = !on;
    }
    floorMat.map = u.piso ? floorTex.fresh : floorTex.cracked; floorMat.needsUpdate = true;
    wallMat.map = u.pintura ? wallTex.fresh : wallTex.peeling; wallMat.needsUpdate = true;
  }
  setUpgrades({});

  return {
    root, groups, pick, rotor, fan, bulb, bulbMat, floor, walls,
    setUpgrades,
    benchX, balX,
  };
}

/** Mescla geometrias simples (planos) mantendo position/normal/uv. */
function mergeSimple(geos) {
  let n = 0; const list = geos.map(g => (g.index ? g.toNonIndexed() : g)); list.forEach(g => (n += g.attributes.position.count));
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of list) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return out;
}
export { mergeSimple };
