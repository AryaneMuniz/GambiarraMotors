# Gambiarra Motors — arquitetura e contratos

Site estático (GitHub Pages), **sem build**. ES modules nativos. Three.js r160 via import map:

```html
<script type="importmap">{"imports":{
 "three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
 "three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>
```

Tudo em português do Brasil na tela. Código em inglês ou português, tanto faz, mas consistente
dentro do arquivo. Sem dependências além de Three.js. Precisa rodar no celular (toque) e em PC
sem placa de vídeo (modo leve: `settings.gfx === 'low'` → pixelRatio ≤ 1, sem sombras caras).

## Pastas e donos (cada agente só edita a própria pasta)
| pasta | dono | responsabilidade |
|---|---|---|
| `index.html`, `src/main.js`, `src/core/` | integração (Claude principal) | boot, loop, máquina de telas, bus |
| `src/scene/` | gráficos | garagem 3D, carros, câmera POV, luz, melhorias visuais, capô |
| `src/minigames/` | consertos | os 6 minigames em close 3D |
| `src/ui/` (+ `src/ui/ui.css`) | telas | HUD, diálogos, retratos, criador, lojas, menus, resumo do dia |
| `src/logic/`, `src/data/`, `tests/` | lógica | estado, economia, clientes, diálogos (texto), progressão, save, testes |
| `src/audio/` | som | samba procedural e efeitos |

Se precisar de algo de outra pasta, use o contrato abaixo. Se o contrato não bastar, anote em
`docs/REQUESTS.md` (pedido para a integração) em vez de editar a pasta alheia.

## Núcleo compartilhado (já existe)
`src/core/bus.js`: `bus.on(evt, fn) → off()`, `bus.emit(evt, data)`.
`src/core/rng.js`: `makeRng(seed) → () => number[0,1)`, `pick(rng, arr)`.

### Eventos do bus (nomes fixos)
| evento | quem emite | dados |
|---|---|---|
| `state:changed` | logic | `{ state }` (dinheiro, reputação etc. mudaram) |
| `job:new` | logic | `{ job }` |
| `job:done` | logic | `{ job, result }` |
| `day:start` / `day:end` | logic | `{ day, summary? }` |
| `upgrade:bought` | logic | `{ id, upgrades }` |
| `sfx` | qualquer um | `{ name }` (ver lista em `src/audio`) |
| `music` | ui | `{ action:'play'|'pause'|'next', volume? }` |

## Contrato: lógica (`src/logic/game.js`)
```js
export function createGame(saved?) → Game
// Game:
game.state            // objeto serializável (ver abaixo)
game.save()           // localStorage 'gambiarra-motors-v1'
game.startDay()       // emite day:start
game.nextJob() → Job | null   // null quando o dia acabou (emite job:new)
game.quote(job, tier:'barato'|'justo'|'caro') → { price, accepts:boolean, line:string }
game.diagnose(job, faultId) → { correct:boolean, line:string }
game.canRepair(job, faultId) → { ok:boolean, reason?:string }  // falta peça, ferramenta, elevador
game.completeRepair(job, faultId, quality /*0..1*/) → void
game.finishJob(job) → { paid, tip, repDelta, line:string }   // emite job:done
game.endDay() → { income, expenses:[{label,value}], net, rep }   // emite day:end
game.buyPart(partId, qty) → { ok, reason? }
game.buyUpgrade(upgradeId) → { ok, reason? }
game.setPlayer(playerLook)
```
State: `{ version:1, day, money, reputation /*0..5*/, player: PlayerLook, upgrades:{[id]:true},
inventory:{[partId]:qty}, jobsToday, stats:{...}, settings:{ music:true, volMusic:.7, volSfx:.8, gfx:'high'|'low' } }`

Job: `{ id, customer:{ name, archetype, look:PlayerLook }, car:{ model /*nome do .glb sem extensão*/,
color /*hex*/, plate, nickname }, complaint:string, faults:[faultId], difficulty /*1..5*/,
stage:'arrived'|'quoted'|'diagnosed'|'repairing'|'done',
greeting:string /*fala de chegada*/, carState:{ smoke:'white'|'black'|null, shaking:boolean } }`

`src/data/faults.js` exporta `FAULTS` (array, na ordem em que aparecem como escolha no diagnóstico):
`{ id, name /*curto, ex. 'Óleo velho'*/, symptoms, part, tool, needs /*upgrade exigido ou null*/, basePrice }`.

Dados (`src/data/`): `FAULTS` (id, nome, sintomas, peça, ferramenta exigida, minigame, preço base),
`PARTS`, `UPGRADES` (id, nome, preço, tipo 'func'|'decor', efeito, requisito), `CARS`, `ARCHETYPES`,
`DIALOGUES`. O texto dos diálogos é PT-BR coloquial, engraçado e respeitoso (sem preconceito).

## Contrato: retratos e criador (`src/ui/portrait.js`)
```js
// PlayerLook: { name, body:'cara'|'mina', skin:0..5, hair:id, hairColor:hex, outfit:hex, hat:id|null }
export function renderPortrait(look, { size=160, mood='neutro'|'feliz'|'bravo'|'pensando' }) → SVGElement
export function randomLook(rng) → PlayerLook
```

## Contrato: cena 3D (`src/scene/garage.js`)
```js
export async function createGarage(canvas, { gfx }) → Garage
garage.update(dt)                         // chamado todo quadro pelo main
garage.render()
garage.resize(w, h)
garage.setUpgrades(upgrades)              // mostra/esconde/troca itens visuais
await garage.carArrive({ model, color })  // carro entra pela porta e para no box
await garage.carLeave()
await garage.goTo(station)                // 'porta'|'carro'|'capo'|'roda'|'bancada'|'balcao'|'radio' (câmera POV anda)
await garage.openHood(); await garage.closeHood()
garage.setCustomer(look|null)             // pessoa low-poly em pé perto do carro (opcional)
garage.onPick(cb)                         // cb({ name:'capo'|'roda'|'radio'|'balcao'|'porta'|... })
garage.setCarState({ smoke:'white'|'black'|null, shaking:boolean })
```
A câmera é primeira pessoa: segura o mouse/dedo e arrasta para olhar em volta um pouco;
clicar num objeto destacado leva até ele.

## Contrato: minigames (`src/minigames/index.js`)
```js
export async function runMinigame(faultId, { container, car:{model,color}, upgrades, gfx, emitSfx })
  → { quality /*0..1*/, cancelled:boolean }
```
Cada minigame cria seu próprio canvas/renderer Three.js dentro de `container` (overlay em tela
cheia), mostra instrução curta em PT-BR, funciona com mouse e toque, e limpa tudo ao terminar.
Upgrades que importam: `compressor` (mais rápido), `elevador` (pneu sem macaco).

## Contrato: telas (`src/ui/`)
```js
export function createUI(root /*div#ui*/, { game, bus }) → UI
ui.showMainMenu() → Promise<'novo'|'continuar'|'config'>
ui.showCreator(look?) → Promise<PlayerLook>
ui.setGame(game)            // trocou de jogo (novo jogo)
ui.showDialogue({ speaker:'player'|'customer', look, name, text, choices?:[{id,label}], mood? }) → Promise<choiceId|null>
// sem choices: mostra o texto e espera clique/Enter (resolve null)
ui.showHUD(state) / ui.hideHUD()
ui.toast(text, kind?)
ui.showShop(kind:'pecas'|'melhorias') → Promise<void>
ui.showDaySummary(summary) → Promise<void>
ui.showSettings() → Promise<void>
ui.showJobPanel(job) / ui.hideJobPanel()   // cartão com cliente, carro, reclamação e etapas
```

## Contrato: som (`src/audio/audio.js`)
```js
export function createAudio(bus) → Audio   // escuta 'sfx' e 'music' no bus
audio.unlock()                // chamar no primeiro clique (política de autoplay)
audio.music.play(trackIndex?) / pause() / next() / setVolume(v)
audio.sfx(name)               // 'catraca','ar','porta','motor_bom','motor_ruim','caixa','clique','erro','sucesso','parafuso','agua'
audio.tracks → [{ name }]
```

## Como testar localmente
`node tools/serve.mjs 5200` (servidor estático simples) e abrir `http://127.0.0.1:5200/`.
Cada agente pode criar uma página de teste própria na sua pasta (ex.: `src/scene/dev.html`)
para testar isolado.

## Ids fixos de melhorias (UPGRADES) — usar exatamente estes
Funcionais: `elevador`, `scanner`, `compressor`, `estoque`, `multimetro`, `torquimetro`.
Decoração: `luz` (lâmpadas novas; sem ela uma lâmpada pisca), `pintura`, `piso` (sem ele o piso é rachado),
`azulejo`, `placa` (placa pintada à mão; sem ela uma placa de papelão), `mural` (grafite brasileiro),
`bandeirinhas`, `plantas`, `geladeira`, `ventilador`, `sofa`, `radio` (sem ele: rádio de pilha chiando).

## Formato dos catálogos (`src/data/`)
```js
// src/data/parts.js
export const PARTS = [{ id, name, price, desc }]        // ids: oleo, filtro, vela, bateria, remendo, pneu, correia, junta
// src/data/upgrades.js
export const UPGRADES = [{ id, name, price, type:'func'|'decor', desc,
  stats:{ rapidez?:0..5, conforto?:0..5, reputacao?:0..5 },   // barras tipo menu de oficina
  requires?: upgradeId }]
```

## Direção de arte (todas as partes visuais)
Ilustrado / cel-shaded: cores chapadas com sombra em 2–3 tons, contorno escuro estilo HQ, + paleta Brazil core
do DESIGN. Referências da Ary em `docs/refs/` (abrir as imagens): ref1 = galpão com claraboia, elevadores, pneus no alto,
pallets, bancada, mural, quadrado pintado no chão sob o carro em serviço; ref2 = turma estilo anime, céu azul;
ref3 = menu de oficina com categorias à esquerda e barras de atributos. Só inspiração: nenhum logo/nome desses jogos.
