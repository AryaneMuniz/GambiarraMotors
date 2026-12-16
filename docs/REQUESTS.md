- [som] Emitir `state:changed` uma vez no boot (depois de `createAudio`), para o som já pegar `settings` (music/volMusic/volSfx) e `upgrades.radio` do save. Sem isso, o som usa os padrões (música ligada, .7/.8, rádio de pilha) até a primeira mudança de estado.
# Pedidos para a integração

- [lógica] `canRepair` agora também devolve `missing:'part'|'tool'` (+ `parts:[ids]` ou `need:upgradeId`). Em `src/main.js`, quando `missing==='tool'`, abrir `ui.showShop('melhorias')` em vez de `'pecas'` (senão o jogador fica preso num job de bateria/cabeçote sem ferramenta).
- [lógica] `quote` também devolve `haggled:true` quando o cliente chorou desconto (o `price` já vem com desconto). Recusa marca `job.stage='done'` e `job.refused=true`.
- [lógica] `src/ui/portrait.js` (telas): os looks de clientes usam `hair` em `HAIR_IDS` e `hat` em `HAT_IDS` de `src/data/archetypes.js` (curto, careca, raspado, black, cacheado, liso, longo, coque, rabo, trancas, moicano, topete; bone, bone-aba-reta, chapeu-palha, lenco, bandana, tiara). Ids desconhecidos devem cair num padrão.
- [lógica] Extras em `game`: `clientsForToday()`, `stockLimit()`, `comfort()`, `priceFor(job,tier)`, `acceptChance(job,tier)`; `endDay()` também devolve `day, money, partsSpent, clients`. `finishJob` devolve também `quality` e `kind` ('otimo'|'ok'|'ruim').
- [telas] Integração: chamar `ui.showLoading(p)`/`ui.hideLoading()` no boot (no lugar do #boot) e `await ui.showSaving()` ao salvar.
- [telas] Som: a UI emite `bus 'music' {action:'volume', volume}` (slider) e `bus 'settings:changed' {settings}` (volSfx etc.); o áudio deveria ouvir os dois.
- [telas] Contrato: PlayerLook ganhou campo OPCIONAL `hatColor` (hex). Sem ele o chapéu usa cor padrão.
