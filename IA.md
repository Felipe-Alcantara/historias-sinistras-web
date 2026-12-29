# 🤖 IA.md — Contexto operacional do projeto

> Memória técnica de **Histórias Sinistras — web**. Ponto único de recuperação de contexto para
> qualquer modelo ou pessoa que retome o projeto.
>
> **Regra de preservação histórica**: não apague nem reescreva registros antigos. Quando uma
> decisão mudar, acrescente uma entrada datada explicando o que mudou, por que e como foi
> validado.

---

## 📊 ESTADO ATUAL (RESUMO VIVO)

<!-- Exceção à regra append-only: esta seção é reescrita a cada mudança de estado. -->

Última atualização: [2026-12-29]

- Fase: jogo publicado e jogável; baralho de 500 cartas revisado carta a carta (179 corrigidas
  em 27/09/2026) e, desde 02/10/2026, com procedência em todas as cartas nenhuma declarada em domínio público
  e Casos reais conferidos contra fonte (detalhes em `AUDITORIA.md`).
- Em andamento: nada neste repositório. As pendências vivem como tarefas próprias: partida
  presencial e validação em aparelho físico. As charadas de lógica de Da internet foram trocadas em
  28/12/2026 (18 cartas) e já estão no site publicado. Falta publicar, com `npm run deploy`, o recado de
  aviso de conteúdo descartado (29/12/2026).
- Gate: GitHub Actions roda lint, testes, build, `ruff` e auditoria a cada push e PR para a `main`
  (`.github/workflows/qualidade.yml`). O deploy é manual.
- Próximo passo sugerido: jogar uma partida presencial com a versão publicada e anotar ritmo,
  dificuldade e cartas que travaram.
- Risco aberto: referência preenchida não é checagem factual nem prova de texto inédito — as 300
  cartas de Cômicas, Pesadas e Creepypasta foram escritas por IA. Em 28/12/2026 as fontes citadas
  foram conferidas na web e 61 cartas `ia` tiveram busca individual; as outras 281 só passaram por
  leitura e comparação com listas públicas de enigmas.

---

## 🎯 OBJETIVO DO PROJETO

[2026-08-10] Recriar em web o formato de cardgame investigativo em que um mestre conhece a
solução de um caso e os demais jogadores a reconstroem fazendo apenas perguntas fechadas.

O problema real que motivou o projeto: o baralho físico é finito e, depois de um tempo, as
histórias começam a se repetir. A resposta é um baralho grande, ampliável por IA e por
importação de pacotes.

Público: uso doméstico, jogado com amigos. Prioridade: simplicidade e custo zero de operação
acima de escalabilidade.

---

## 🏁 METAS & MILESTONES

- [2026-08-10] ✅ Alinhamento por questionário com o dono do projeto (24 decisões registradas).
- [2026-08-10] ✅ Esqueleto: Vite + React + TypeScript + Tailwind + ESLint + Vitest.
- [2026-08-10] ✅ Domínio puro: tipos, validação, sorteio sem reposição, máquina de rodada.
- [2026-08-10] ✅ Persistência defensiva com testes da regra crítica.
- [2026-08-10] ✅ Interface mobile-first com carta de dois lados.
- [2026-08-10] ✅ Biblioteca com criação, edição e import/export.
- [2026-08-10] ✅ `start_app.py` com menu interativo.
- [2026-08-10] ✅ Gerador de histórias offline por IA.
- [2026-08-10] ✅ Baralho completo: **500 histórias, 100 por coleção**, escritas em lotes e
  integradas pelo `scripts/mesclar_lote.py`. Para crescer daqui em diante: `start_app.py` →
  Ferramentas → Gerar histórias com IA, ou escrever um lote em JSON e usar Mesclar lote.
- [2026-08-10] ✅ Publicado no GitHub Pages: https://felipe-alcantara.github.io/historias-sinistras-web/
  (branch `gh-pages`, gerada por `npm run deploy`; verificado respondendo 200).

---

## 🛠️ STACK & DEPENDÊNCIAS

[2026-08-10] Front-end: React 19 + TypeScript 5.9 + Vite 8 + Tailwind CSS 4.
[2026-08-10] UI: `framer-motion` 13 (animação) e `lucide-react` (ícones). Nenhuma biblioteca de
componentes — os primitivos são próprios, em `src/componentes/ui/`.
[2026-08-10] Qualidade: ESLint 10 (flat config) + Vitest 4 + jsdom + Testing Library.
[2026-08-10] Deploy: `gh-pages`, com `base: './'` no Vite para funcionar em qualquer subcaminho.
[2026-08-10] Scripts: Python 3.10+, com `questionary` + `rich` no menu e `anthropic` (opcional)
no gerador.
[2026-08-10] Sem backend, sem banco de dados, sem autenticação. Nada disso está previsto.

**TypeScript preso em 5.9**: o `typescript-eslint` 8.66 declara peer `>=4.8.4 <6.1.0`. Com
TypeScript 7, o `npm install` falha com `ERESOLVE`. Revisitar quando o `typescript-eslint`
publicar suporte.

---

## 📐 DECISÕES DE ARQUITETURA

[2026-08-10] **Três camadas, com dependência em sentido único**: `dominio/` (regra pura) ←
`armazenamento/` (localStorage) ← `ganchos/` ← `telas/` e `componentes/`. Nada em `dominio/`
importa React ou toca em `window`. Motivo: a regra do jogo fica testável sem navegador e a
interface pode ser trocada sem risco.

[2026-08-10] **App 100% estático, sem servidor.** Histórias em JSON versionado no repositório +
`localStorage`. Consequência aceita: nada sincroniza entre aparelhos e limpar o navegador apaga
o progresso — por isso export/import é tratado como funcionalidade de primeira classe, não como
extra.

[2026-08-10] **Geração por IA é offline.** O script roda na máquina de quem desenvolve, grava no
JSON e o resultado é commitado. O app publicado nunca chama API. Motivo: custo zero em runtime,
nenhuma chave exposta no build, e o conteúdo passa por revisão humana antes de existir no jogo.

[2026-08-10] **Validação na fronteira, nunca no meio.** `validarHistoria`/`validarLote` recebem
`unknown` e devolvem `Resultado`, sem lançar exceção. O baralho embutido passa pela mesma
validação dos pacotes importados, porque também é escrito por gente e por script. Campo
obrigatório ausente reprova a carta; campo opcional inválido vira padrão seguro — descartar 200
cartas por causa de uma etiqueta errada seria pior que corrigir.

[2026-08-10] **Uma coleção por arquivo JSON, uma história por linha.** A coleção é atribuída em
`baralhoBase.ts` a partir do arquivo de origem, não do campo no JSON: assim é impossível um lote
inteiro ficar com a etiqueta errada por esquecimento. Uma linha por objeto mantém o diff do git
legível quando o gerador acrescenta um lote.

[2026-08-10] **Rodada como reducer puro** (`reduzirRodada`), com o estado da rodada vivendo só em
memória. Rodada não é persistida de propósito: se o navegador fechar no meio, começar outra é
mais barato que carregar estado parcial inconsistente.

---

## 🎨 DECISÕES DE DESIGN & CONVENÇÕES

[2026-08-10] **Código, comentários e nomes em português.** Segue a convenção do ecossistema do
autor. Identificadores sem acento; texto de interface e conteúdo com acentuação correta.

[2026-08-10] **Comentário explica o porquê, não o quê.** Onde há comentário, ele registra a
razão de a solução ser aquela — especialmente nas escolhas defensivas da persistência.

[2026-08-10] **Cor com função semântica**: âmbar (`brasa`) é o que todos podem ver; vermelho
(`sangue`) é o segredo do mestre. A regra vale em toda a interface — se algo está em vermelho, é
spoiler. Base quase preta e fria, tipografia Space Grotesk.

[2026-08-10] **Mobile-first sem PWA.** O aparelho circula na mão durante a partida, então os
alvos de toque são grandes, os painéis sobem de baixo e há respiro para a barra de gestos
(`area-segura`). Funcionamento offline instalável ficou fora do escopo desta etapa.

[2026-08-10] **Quatro respostas em vez de três.** O formato original usa sim/não/irrelevante.
"Quase lá" é uma extensão pedida pelo dono do projeto, para encurtar partidas em que o grupo
está no caminho certo mas travado.

[2026-08-10] Commits em Conventional Commits, direto no `main`, com documentação atualizada no
mesmo passo.

---

## 🧪 TESTES IMPORTANTES

A regra crítica escolhida pelo dono do projeto é **não perder dados salvos**. Como o aparelho é
a única cópia das histórias escritas, os testes cobrem as formas reais de perda silenciosa.

[2026-08-10] ✅ `persistencia` — round-trip de estado sem alterar as histórias da pessoa.
[2026-08-10] ✅ `persistencia` — JSON corrompido é preservado na chave de resgate, não descartado.
[2026-08-10] ✅ `persistencia` — leitura parcial preserva o estado anterior antes de sobrescrever.
[2026-08-10] ✅ `persistencia` — navegador que bloqueia o armazenamento não derruba o app.
[2026-08-10] ✅ `persistencia` — cota cheia devolve erro visível em vez de fingir que salvou.
[2026-08-10] ✅ `portabilidade` — importar soma ao existente e nunca substitui.
[2026-08-10] ✅ `portabilidade` — lista solta de histórias (saída do gerador) é aceita.
[2026-08-10] ✅ `portabilidade` — cartas incompletas são relatadas sem derrubar as boas.
[2026-08-10] ✅ `baralho` — sorteio não repete enquanto houver carta inédita.
[2026-08-10] ✅ `baralho` — ciclo reinicia sinalizado e não emenda a mesma carta duas vezes.
[2026-08-10] ✅ `partida` — resolução exige todos os fatos-chave; revelação força o verso.
[2026-08-10] ✅ `baralhoBase` — nenhuma carta descartada, sem id repetido, sem solução vazada na
frente, mínimo de três fatos-chave por carta.

[2026-08-10] ✅ `App` (fumaça) — o app monta, sorteia, mostra a frente da carta, exige
confirmação antes do verso, conta perguntas e abre a biblioteca com o baralho inteiro.

Total em 2026-08-10: **44 testes, todos passando**. Lint limpo, build de produção em ~1s.

---

## 🐛 BUGS & FIXES RELEVANTES

[2026-08-10] BUG: a contagem de histórias descartadas num lote exagerava o número.
CAUSA: `validarLote` empilhava uma entrada por *erro*, e uma carta sem situação e sem solução
gerava dois erros — a mensagem dizia "2 histórias" para uma carta só.
FIX: os erros de cada carta passaram a ser unidos numa única mensagem, então o tamanho da lista
responde "quantas histórias se perderam". Detectado por teste antes de qualquer uso real.

[2026-08-10] BUG: `npm install` falhava com `ENOSPC` ao criar o projeto no disco E:.
CAUSA: o disco estava com 0 GB livres.
FIX: projeto criado em `C:\Projects\historias-sinistras-web`, ao lado do projeto de referência.

[2026-08-10] BUG: `eslint` reprovava `useRef(...).current` lido durante a renderização em
`useEstadoSalvo`.
CAUSA: a regra `react-hooks/refs` proíbe acessar refs em render.
FIX: trocado por `useState` com inicializador preguiçoso, que garante execução única sem violar
a regra.

[2026-08-10] BUG: o teste do baralho reprovava uma carta legítima cuja revelação tem uma frase só.
CAUSA: o limite mínimo do verso (20 caracteres) confundia concisão com esboço vazio.
FIX: limite do verso reduzido para 12 e a carta em questão ganhou a explicação completa.

---

## 🔗 INTEGRAÇÕES & SERVIÇOS EXTERNOS

[2026-08-10] **API da Anthropic** — usada apenas por `scripts/gerar_historias.py`, na máquina de
quem desenvolve. Chave em `ANTHROPIC_API_KEY` no `.env` (ignorado pelo git). Modelo configurável
em `MODELO_GERACAO`. O aplicativo publicado não tem nenhuma integração externa.

[2026-08-10] **GitHub Pages** — no ar em
https://felipe-alcantara.github.io/historias-sinistras-web/. O deploy é feito por
`npm run deploy` (`gh-pages -d dist`), que publica a pasta `dist/` na branch `gh-pages`. Como o
Vite usa `base: './'`, o mesmo build funciona em subcaminho, em domínio próprio ou aberto
localmente, sem reconfiguração.

[2026-08-10] **Google Fonts** — a família Space Grotesk é carregada por `<link>` no `index.html`.
É a única requisição externa do site.

---

[2026-08-10] CONTEXTO: o `localStorage` do ambiente de teste (Node + jsdom) é um objeto
incompleto, sem `clear` nem `removeItem`.
ALTERNATIVAS: forçar um polyfill no setup dos testes; adaptar os testes.
DECISÃO: não mexer no ambiente. `depositoDoNavegador()` já detecta armazenamento inutilizável e
cai para um depósito em memória, então cada montagem do app nos testes fica isolada sozinha.
VALIDAÇÃO: os seis casos do teste de fumaça passam sem nenhuma limpeza entre eles. O episódio
serve como prova acidental de que o app continua jogável num navegador que bloqueia
armazenamento — cenário previsto no desenho, agora exercitado de verdade.

[2026-08-10] CONTEXTO: definir o tamanho do bundle aceitável com o baralho embutido.
ALTERNATIVAS: carregar as coleções por importação dinâmica; manter tudo no bundle inicial.
DECISÃO: manter tudo no bundle. O modo padrão mistura todas as coleções, então o carregamento
tardio não evitaria baixar nada — só adicionaria estado de carregamento e complexidade.
VALIDAÇÃO: com 500 histórias, o build fica em 734 kB brutos e 220 kB comprimidos. Se o
baralho passar de mil cartas, revisitar: aí a importação dinâmica por coleção começa a compensar.

---

## 📝 NOTAS GERAIS

[2026-08-10] O projeto foi alinhado por um questionário de 24 perguntas antes de qualquer linha
de código. As respostas estão condensadas nas seções acima; as que mais restringem o desenho são:
um aparelho só, mestre humano, sem backend, GitHub Pages, mobile-first, sem filtro de conteúdo.

[2026-08-10] Fora de escopo por decisão explícita: IA como mestre, multiplayer remoto, PWA
offline, filtro de conteúdo, contas de usuário, backend. A próxima fase provável é **biblioteca
compartilhada de histórias** — por isso cada carta já nasce com `id` estável e `origem`
registrada.

[2026-08-10] O projeto de referência (SpicyGame, do mesmo autor) tem toda a lógica num único
arquivo de 770 linhas, sem testes nem lint. A instrução original era "usar os mesmos padrões",
mas o dono do projeto optou pelo padrão de qualidade completo — por isso a estrutura aqui é
bastante diferente da do projeto que a inspirou.

---

## 🧠 RESUMOS DE DECISÃO

[2026-08-10] CONTEXTO: o card original pedia respostas apenas de "sim ou não", mas a pesquisa
sobre o jogo de referência mostrou que o formato usa três respostas (sim, não, irrelevante).
ALTERNATIVAS: seguir o card ao pé da letra; seguir o original; estender.
DECISÃO: quatro respostas — as três do original mais "quase lá", escolha do dono do projeto para
encurtar partidas travadas.
VALIDAÇÃO: `RESPOSTAS` no domínio é a fonte única; a interface deriva os botões dela, então
acrescentar ou remover uma resposta é uma linha só.

[2026-08-10] CONTEXTO: definir como tratar as cartas das edições oficiais num repositório público.
ALTERNATIVAS: código público com o baralho oficial fora do git; repositório privado com tudo;
repositório público com tudo; abrir mão das cartas oficiais.
DECISÃO: o dono do projeto escolheu **repositório público com tudo dentro**, ciente do risco de
reivindicação dos detentores de direitos.
VALIDAÇÃO: o risco foi comunicado antes da escolha e reafirmado. As mitigações aplicadas são:
campo `origem` em cada carta, nota de conteúdo na LICENSE, crédito aos autores originais no
README e um canal explícito de remoção por issue. Nenhuma carta transcrita das edições oficiais
foi incluída até agora — as 200 atuais são clássicos de domínio público, casos reais referenciados
e textos originais.

[2026-08-10] CONTEXTO: onde guardar o estado da rodada em andamento.
ALTERNATIVAS: persistir no localStorage para retomar; manter só em memória.
DECISÃO: só em memória.
VALIDAÇÃO: retomar uma rodada exigiria decidir o que fazer com o lado da carta ao reabrir — e
restaurar no verso é justamente o pior caso possível (spoiler ao abrir o app). Sorteio, histórico
e histórias continuam persistidos.

---

> Projeto iniciado em 2026-08-10, seguindo o padrão de qualidade **Felixo System Design**.
> Origem do padrão: https://github.com/Felipe-Alcantara/Felixo-System-Design

---

## [2026-09-14] Auditoria editorial e continuidade

Foi executada uma auditoria somente leitura do baralho publicado em `src/dados/`, com o script
`python scripts/auditar_baralho.py` e amostra determinística das posições 1, 20, 40, 60, 80 e
100 de cada coleção. O resultado atual é 500 cartas, 100 por coleção, sem ids, títulos,
situações ou soluções repetidos após normalização local, sem solução completa vazada na frente e
com 3–4 fatos-chave por carta.

O principal achado editorial foi a existência de **289 cartas com `origem.referencia` vazia**:
98 em Cômicas, 97 em Pesadas e 94 em Creepypasta. A coleção Casos reais tem 100 referências
preenchidas, mas a amostra não constitui checagem factual carta a carta. A coleção Da internet
usa 38 rótulos de “enigma clássico de domínio público” e 62 de “variação de enigma clássico”;
essa etiqueta não é prova de domínio público ou licença e a decisão de direitos ficou registrada
como pendência.

Para dar continuidade ao uso no celular, os filtros de dificuldade/tema e o checklist receberam
alvos de toque maiores, foco visível e estado acessível; a rodada agora anuncia quando todos os
fatos foram descobertos. `src/dados/baralhoBase.test.ts` passou a exigir exatamente 500 cartas,
100 por coleção e unicidade textual normalizada. O relatório completo e os limites da revisão
estão em `AUDITORIA.md`.

**Correção de contexto:** a nota histórica acima que descreve “as 200 atuais” como clássicos de
domínio público não deve ser usada como conclusão sobre o baralho atual. Ela foi preservada por
regra de memória do projeto; README e LICENSE agora qualificam a procedência, a inspiração em
*Black Stories* e a ausência de licença presumida. Referências consultadas: descrição editorial
da Galápagos (https://lojistagalapagosjogos.wordpress.com/2021/07/02/historias-sinistras-black-stories/)
e regras da moses
(https://www.moses-verlag.de/media/48/68/02/1599659367/212-0_black_stories_Anleitung_web.pdf).

Ainda falta uma partida presencial com grupo. Foram abertas tarefas para essa validação, para a
origem das 289 cartas sem referência, para a revisão factual dos casos reais, para a decisão de
direitos da coleção Da internet e para a validação em aparelho físico.

---

## [2026-09-27] Revisão integral do baralho, da regra crítica e do fluxo mobile

**Contexto.** A auditoria de 14/09 leu 6 cartas por coleção e não achou enigmas quebrados. A
tarefa de continuidade pedia justamente conferir se "a solução realmente fecha com a situação" —
e amostra de 6% não responde isso.

**O que foi feito.**

- Leitura integral das 500 cartas. 148 tiveram o conteúdo corrigido e 31 só o aviso (179 no
  total), sempre com os ids preservados e um motivo por carta, via `scripts/aplicar_revisao.py`.
  Tipos de defeito, pela menção no motivo: erro factual 50, aviso que entregava a resposta 43,
  contradição entre frente e verso 40, furo lógico ou solução inalcançável 35, título 16,
  premissa repetida 13. A lista carta a carta está no apêndice da `AUDITORIA.md`.
- Ferramentas novas: `scripts/aplicar_revisao.py` (revisão por id, simulação por padrão, tudo ou
  nada, idempotente) e `scripts/premissas.py` (pares com premissa parecida por TF-IDF; a
  auditoria falha a partir de 0,40 e o mesclador avisa). O menu ganhou "Auditar o baralho" e
  "Aplicar revisão editorial". `comum.py` passou a guardar `normalizar()` e o vocabulário do
  domínio.
- Avisos de conteúdo: rótulo sensível fica sempre; rótulo de mecanismo ou de categoria de crime
  sai quando entrega o enigma. Vocabulário caiu de 75 para 57 rótulos, ainda sem controle.
- Interface: contraste AA no texto secundário, alvos de 44 px, rótulos com acento
  (`ROTULO_DIFICULDADE`, `ROTULO_TEMA`), ícones da biblioteca em telas estreitas, chips do editor
  com `aria-pressed` e a descrição da coleção Creepypasta, que prometia o contrário do conteúdo.
- Manutenção: `vitest` 4.1.11 (fecha GHSA-82fw-gwwq-j7x9) e `*.tsbuildinfo` fora do git.

**Decisões do dono do projeto (perguntadas nesta sessão).**

- Casos reais: as quatro tragédias recentes (`rea-001`, `rea-043`, `rea-044`, `rea-048`) ficam,
  com cuidado — fatos corrigidos e nada sensacionalista. Alternativas oferecidas: trocar por casos
  antigos (recomendação do agente) ou trocar só Brumadinho.
- Da internet: as charadas de lógica e matemática serão trocadas aos poucos por enigmas de
  história, na tarefa de curadoria da coleção.

**Bugs com causa não óbvia.**

- BUG: com filtro de coleção, o sorteio "sem reposição" repetia cartas ao voltar para o baralho
  completo. CAUSA: ao esgotar um recorte, `sortearProxima` devolvia `idsJogados: [escolhida.id]`,
  apagando o histórico dos outros filtros. FIX: só os ids do recorte esgotado saem do histórico
  (`src/dominio/baralho.ts`). Teste novo falha na versão anterior.
- BUG: na frente da carta, "Ler a solução em voz alta" levava ao verso com um toque, pulando a
  confirmação "Sou o mestre" que existe para o aparelho passar de mão em mão. CAUSA: o botão era
  renderizado nos dois lados. FIX: só no verso (`src/telas/TelaRodada.tsx`). Teste novo.
- LACUNA: um teste de mutação mostrou que a frente podia exibir a solução sem nenhum teste
  falhar — o teste de fumaça só olhava os selos. Teste novo confere o texto da carta sorteada.
- MEDIÇÃO ENGANOSA (registrada para não repetir): o Tailwind 4 devolve cores em `oklch(...)` no
  `getComputedStyle`; um cálculo de contraste que só lê `rgb(...)` pula esses textos e relata
  "nenhum problema". A medição correta pinta a cor num canvas e lê o pixel em sRGB.

**Evidência.** Mutações: revelar sem forçar o verso, resolver com um fato a menos, aceitar fato
de outra carta, sortear ignorando o histórico e virar sem confirmação foram pegos pelos testes;
"frente com a solução" sobreviveu até o teste novo. Mobile (Playwright no build, 360×740 e
390×844): contraste mínimo foi de 3,98:1 para 6,47:1; alvos abaixo de 44 px foram de 502 na
biblioteca e 1 na rodada para 0 entre 1.102 medidos; sem rolagem horizontal nem erro no console.
Auditoria: nenhum par de premissas acima de 0,40; um par de 0,26 intencional (`int-013` ×
`int-025`); 281 referências de origem vazias (eram 289; 8 cartas reescritas ganharam a sua).

**Validação.** `npm run test`: 7 arquivos, 52 testes passando (eram 46). `npm run lint`: limpo.
`npm run build`: aprovado (≈739 kB JS, 222 kB gzip; aviso de chunk grande já conhecido).
`python scripts/auditar_baralho.py`: aprovado. `npm audit`: 0 vulnerabilidades. As duas opções
novas do menu foram exercitadas com as perguntas do `questionary` simuladas: a auditoria roda até
o fim e a revisão já aplicada responde "0 alteradas, 33 sem mudança" sem gravar nada.

**Não validado.** Nenhuma partida real com grupo e nenhum aparelho físico: o fluxo foi medido em
navegador headless. A checagem factual completa de Casos reais e a procedência das cartas sem
referência continuam por fazer.

---

## [2026-10-02] Procedência de todas as cartas

**Contexto.** 281 cartas tinham `origem.referencia` vazia e cinco diziam "autoral — Escrita para
este projeto". Sem fonte, o rótulo de origem não sustentava autoria nem licença.

**O que foi medido.** O git responde de onde as cartas vieram: Cômicas, Pesadas e Creepypasta
nasceram em três commits de 10/08/2026 co-escritos pelo Claude Opus 5 — `2c42c32` (ids 001–040),
`218318a` (041–070) e `c606212` (071–100), conferido com `git show <commit>:src/dados/*.json`.
As cinco "autorais" estão no primeiro commit; o dono do projeto confirmou que não as escreveu.

**Decisão.** Toda carta que estava sem referência aponta o commit em que nasceu. Quem retoma premissa conhecida vira
`internet` e nomeia a fonte (sete cartas); quem só lembra uma obra fica `ia` com "lembra ..."
(três). Lista completa e critério em `AUDITORIA.md`, seção "Procedência — 02/10/2026". Aplicado
com `scripts/aplicar_revisao.py` (286 alteradas; segunda execução: 0 alteradas, 286 sem mudança).

**Guarda.** Referência vazia reprova o teste `toda carta diz de onde veio` e a auditoria Python;
os dois reprovaram antes da correção listando as 281 cartas.

**Validação.** `npm run test`: 7 arquivos, 53 testes passando. `npm run lint`: limpo.
`npm run build`: aprovado. `python scripts/auditar_baralho.py`: aprovado, 0 referências vazias.
`ruff check`: 1 erro anterior a esta tarefa (`start_app.py:350`, `ErroDeGeracao` importado e não
usado), deixado como tarefa própria.

**Não validado.** A busca por premissas de terceiros foi leitura humana, sem comparação com a web
nem com as cartas oficiais de *Black Stories*; as fontes reconhecidas não foram reconferidas na
web nesta sessão.

---

## [2026-10-02] Direitos da coleção Da internet

**Contexto.** 36 cartas diziam "Enigma clássico de domínio público" e 64 "Variação de enigma
clássico". Nenhuma dessas afirmações tinha prova, e várias "variações" eram premissas da IA.

**Decisões do dono (perguntadas nesta sessão, todas na opção recomendada).** Clássicos ficam com
rótulo honesto (premissa de circulação popular + texto por IA e commit), sem "domínio público";
falsas variações viram `ia` e ficam na coleção; um link público de circulação por clássico; esta
task cuida só dos rótulos — charadas e `int-010` seguem na tarefa própria.

**Por que é defensável.** A Lei 9.610/98 (art. 8º, I) não protege ideias, só a expressão; o texto
de todas as cartas foi escrito pela IA neste repositório (commits `2c42c32`, `218318a`,
`c606212` e, para quatro premissas trocadas, `275eb29`).

**Resultado.** 42 clássicos com link (16 deles na lista de situation puzzles de Jed Hartman; os
demais em Wikipedia, Snopes e sites de charadas) e 58 cartas `ia`. Tabela em `AUDITORIA.md`,
seção "Direitos da coleção Da internet — 02/10/2026". Descrição da coleção na tela inicial
(`DESCRICAO_COLECAO.internet`) passou a dizer "e outros criados no mesmo estilo".

**Guarda.** Teste `nenhuma carta se declara em domínio público` e falha equivalente na auditoria;
os dois reprovaram antes, listando as 36 cartas.

**Não validado.** Links provam circulação, não licença; não houve comparação com as cartas
oficiais de *Black Stories*; a busca pelas 58 premissas da IA foi limitada às consultas desta
sessão.

---

## [2026-10-02] Checagem factual de Casos reais

**Contexto.** A revisão de 27/09 corrigiu o que se sabia de cor, mas não abriu fonte nenhuma; a
task pedia as 100 cartas conferidas, as quatro que não eram casos trocadas e `rea-087`/`rea-095`
resolvidas.

**Método.** Introdução do artigo da Wikipedia (inglês) de cada caso, baixada pela API, mais
trechos do corpo quando a introdução não cobria o detalhe; o caso de Houston, por busca na web.
A API devolve HTTP 429 com mais de ~1 requisição por segundo: a segunda rodada usou 4 s de
intervalo e mesmo assim `rea-002`, `rea-041`, `rea-064` e `rea-068` ficaram sem fonte aberta.

**Resultado.** 40 cartas corrigidas (dois lotes de `aplicar_revisao.py`, ambos reaplicados sem
mudança). Os erros mais sérios eram mitos repetidos como fato: o rei e o segundo convés do Vasa,
a poltrona "intacta" de Mary Reeser, o projeto "seguro" do Hyatt Regency, a "batalha" de Den
Helder. As quatro cartas genéricas viraram Hiroo Onoda, o Fantasma de Heilbronn, o frango Mike e
Douglas Corrigan. `rea-087`: a queda foi de dez metros; `rea-095`: é o caso de Houston (NYT 2012).

**Validação.** `npm test` 54 testes passando, lint limpo, build aprovado, auditoria aprovada
(nenhuma premissa nova parecida com outra).

**Não validado.** Quatro cartas sem fonte aberta; a Wikipedia é fonte secundária; o tom das
tragédias não foi reavaliado (decisão do dono de 27/09 mantida).

---

## [2026-10-08] As quatro cartas de Casos reais que ficaram sem fonte

**Contexto.** Em 02/10 a API da Wikipedia devolveu HTTP 429 para `rea-002`, `rea-041`, `rea-064`
e `rea-068`, e o registro daquele dia disse que a leitura delas não achou divergência.

**O que mudou.** Com a fonte aberta (5–6 s entre consultas, sem nenhum 429), as quatro tinham
erro — a leitura sozinha não tinha bastado. O mais sério: `rea-002` contava como fato o mito de que
a chave levada por David Blair era a do armário dos binóculos do Titanic; segundo a Wikipedia, o
armário guardava o telefone da gávea. Detalhes por carta em `AUDITORIA.md`, "Complemento —
08/10/2026". Lição registrada: "li e não achei nada" não substitui abrir a fonte.

**Validação.** `npm test` 54 passando, lint limpo, build aprovado, auditoria aprovada; lote
reaplicado sem mudança.


---

## [2026-10-26] Lista fechada de avisos de conteúdo

**Contexto.** A revisão de 27/09 tirou rótulos de mecanismo de 31 cartas, mas o vocabulário
continuava livre: eram 58 rótulos em 225 usos, com pares que diziam a mesma coisa (`morte`/`mortes`,
`acidente`/`acidentes`), e nada impedia um rótulo-pista de voltar pelo gerador ou pelo mesclador.

**Decisões do dono (26/10), com o motivo.**
- *Lista enxuta, 22 avisos.* Avisos largos entregam menos do enigma; os que faltavam na lista da
  task (`desaparecimento`, `perseguição e ameaça`, `guerra`, `discriminação`) entraram.
- *Rótulos de trama ganham categoria própria* (`crime patrimonial`, `procedimento médico`), em vez
  de sumir. A recomendação era removê-los; a escolha foi não perder nenhum.
- *Lista rígida também no app* (editor por seleção, importação e estado salvo só aceitam a lista).
  A recomendação era limitar ao baralho base. **Consequência aceita:** texto livre que a pessoa
  tenha escrito e que não esteja em `SINONIMOS_DE_AVISO` é descartado ao carregar, sem aviso na tela.
- *Gerador e mesclador recusam só a carta* com aviso fora da lista, com o rótulo no relatório.

**O que mudou.**
- `AVISOS_DE_CONTEUDO` em `tipos.ts`, espelho em `scripts/comum.py` (paridade pelo
  `vocabularioPython.test.ts`); `Historia.avisosConteudo` passou a ser tipado. O limite
  `avisoConteudo` (60 caracteres) saiu: com lista fechada não tem função.
- `validacao.ts` normaliza caixa e acento e converte os 58 rótulos antigos pela tabela
  `SINONIMOS_DE_AVISO` (um `Record` sobre todos os avisos: o compilador cobra a entrada de aviso novo).
- Dado: 88 cartas migradas por `aplicar_revisao.py`. 58 rótulos / 225 usos viraram 22 / 218 (a
  diferença é duplicata que se fundiu, como `morte` + `inanição`). Só o campo `avisosConteudo`
  mudou; conferido contra o `HEAD` carta por carta.
- Três desvios da tabela aprovada, porque a carta contava outra coisa: `ferimento(s) grave(s)`
  (`rea-031`, `rea-099`) é acidente, não violência; `incêndio criminoso` (`pes-047`) e o incêndio
  provocado de `pes-084` não têm morte, então vão para `crime patrimonial`, não `homicídio`/`acidente
  grave`; `crianças` solto (`pes-051`) saiu porque a carta já traz `sequestro`. A lista ficou com
  `acidente grave` em vez do `acidente com mortes` da task: em `rea-031` e `rea-099` a pessoa
  sobrevive ferida, e um aviso "com mortes" seria falso para elas.
- A chave `colecao` saiu das 300 cartas que a tinham. O gerador (`gerar_historias.py`) também a
  gravava, e a task só citava o mesclador; os dois pararam, e `auditar_baralho.py` acusa a carta que
  a trouxer.

**Validação.** `npm test` 65 passando (eram 54), lint limpo, build aprovado, `auditar_baralho.py`
aprovado. Os testes novos foram vistos **falhando** contra o dado, a validação e o editor antigos
(102 usos fora da lista, 300 cartas com `colecao`, 4 de 6 casos de validação, 3 de 3 do editor). O
mesclador, a revisão e o gerador foram exercitados por simulação com a gravação interceptada (não há
suíte Python no repositório).

**Não validado.** A interface não foi aberta no navegador: o do ambiente não alcançou o servidor
local; o editor foi coberto por teste de componente. O gerador não foi rodado de verdade (exige chave
de API), então não se sabe se o modelo respeita a lista no prompt. Os 22 avisos e a tabela de
sinônimos não foram revisados por quem joga: `acidente grave` e `procedimento médico` são os nomes
mais discutíveis.


---

## [2026-10-26] Import morto no menu de gerar histórias

**Contexto.** A entrada de 02/10 deixou registrado que `ruff check scripts start_app.py` reprovava
em `start_app.py:350` (`ErroDeGeracao` importado e não usado, F401) e levantou a hipótese de que o
menu "Gerar histórias com IA" cairia com traceback se o gerador levantasse esse erro.

**O que foi medido.** A hipótese de traceback não se sustenta. O `except ValueError` apontado como
único tratamento (`start_app.py`, perto da linha 369) protege só o `int()` da quantidade digitada; a
chamada a `gerar` fica em `try/except Exception` (linha 381), com o comentário `# ErroDeGeracao,
ErroDeDados e falhas de rede`, que imprime `✗ mensagem` e volta ao menu. Simulando o gerador falhando
(com `questionary` substituído por respostas fixas), os três casos — `ErroDeGeracao`, `ErroDeDados` e
`ConnectionError` — mostram a mensagem e nenhum traceback escapa. O `ruff` acusava só o F401.

**Decisão.** Remover o import, sem mudar comportamento. Estreitar o `except` para
`(ErroDeGeracao, ErroDeDados)` usaria o import, mas deixaria qualquer outro erro derrubar o menu,
contra a promessa do docstring de `start_app.py` de voltar ao menu "inclusive quando algo dá errado";
o `mesclar` do mesmo arquivo usa o mesmo `except Exception`.

**Validação.** `ruff check scripts start_app.py` e `ruff check .`: nenhum erro. Simulação do menu
repetida depois da mudança: 3 casos sem traceback. `npm test` 65 passando, lint limpo, auditoria
aprovada.

**Não validado.** O menu rodando num terminal de verdade (o `questionary` foi simulado) e o gerador
contra a API real, que exige chave.

---

## [2026-12-28] Fontes e ineditismo das cartas escritas por IA

**Contexto.** As entradas de 02/10 deixaram sem validar as fontes reconhecidas só na leitura e a
busca, na web, por premissas de terceiros nas cartas `ia`.

**O que foi medido.** As 345 cartas `ia` e as 13 `internet` de Cômicas, Pesadas e Creepypasta foram
lidas e comparadas com listas públicas de enigmas. As 16 fontes já citadas existem. Das 61 cartas `ia`
buscadas uma a uma, 10 repetiam premissa conhecida, 22 só lembram obra, conceito ou caso e 29 não
tiveram correspondência. Nenhuma cópia de texto foi encontrada.

**Decisão.** Vale a regra de 02/10: premissa conhecida vira `internet` e nomeia a fonte; semelhança
fica `ia` com "lembra ...". Mudou só o campo `origem` de 37 cartas (10 + 22 + 5 fontes genéricas que
ganharam nome). A `int-047`, dada como não encontrada em 02/10, é de Dudeney (1907). Tabelas e links em
`AUDITORIA.md`, seção "Fontes e ineditismo das cartas escritas por IA — 28/12/2026".

**Validação.** `scripts/aplicar_revisao.py`: 37 alteradas; segunda execução, 0 alteradas e 37 sem
mudança. `python scripts/auditar_baralho.py`: aprovado, 0 referências vazias.

**Não validado.** `npm test`, lint e build não foram rodados nesta sessão. 281 cartas `ia` não tiveram
busca individual, e as cartas oficiais de *Black Stories* não foram comparadas. Falta publicar com
`npm run deploy`.

---

## [2026-12-28] Charadas de lógica trocadas por enigmas de história

**Contexto.** Em 27/09 o dono decidiu trocar as "~17 charadas de lógica e matemática" de Da internet, que
não são histórias para reconstruir com sim ou não. A lista não tinha sido registrada.

**Decisão.** Critério: sai a carta cuja frente é conta, física, jogo lógico ou pergunta de pegadinha, sem
acontecimento a descobrir. Deu 17, mais a `int-047` (Dudeney, 1907). As 18 receberam textos originais
escritos por IA, no mesmo id e com a mesma dificuldade. Lista, critério e semelhanças em `AUDITORIA.md`,
seção "Charadas de lógica trocadas em Da internet — 28/12/2026".

**Consequência.** Como os ids foram mantidos, quem já tinha jogado a carta antiga só vê a nova quando o
ciclo do sorteio recomeçar.

**Validação.** `scripts/aplicar_revisao.py`: 18 alteradas; segunda execução, 0 alteradas e 18 sem mudança.
`python scripts/auditar_baralho.py`: aprovado, 500 cartas, nenhum par novo de premissas parecidas.

**Não validado.** `npm test`, lint e build não foram rodados; nenhuma das 18 cartas foi jogada; as cartas
oficiais de *Black Stories* não foram comparadas. Falta publicar com `npm run deploy`.

---

## [2026-12-29] Gate de qualidade no GitHub Actions

**Contexto.** O `ruff` ficou vermelho na `main` por semanas sem ninguém ver: nada rodava sozinho. E 7 dos
10 casos de `App.test.tsx` falhavam, porque o `localStorage` do ambiente de teste passou a ser real e o
progresso salvo por um caso vazava para o seguinte. Isso substitui a decisão de 10/08 de não limpar nada
entre os casos, que valia para o armazenamento incompleto daquela época.

**Decisão.** `.github/workflows/qualidade.yml` roda dois jobs em `push` e `pull_request` para a `main`:
`site` (lint, testes, build) e `scripts` (`ruff`, auditoria do baralho). `ruff` com versão fixa em
`requirements-dev.txt`, para uma versão nova não reprovar a `main` sozinha. O deploy continua manual.
`App.test.tsx` limpa o armazenamento antes de cada caso.

**Validação.** No Actions: sem a limpeza, 7 testes falhando; com ela, os dois jobs verdes (PR #3). Um
import morto plantado numa branch descartável deixou o job `scripts` vermelho (PR #4, fechado sem merge).

**Não validado.** Os testes não foram rodados com Node 26, em que o `localStorage` global muda de novo.

---

## [2026-12-29] Suíte pytest dos scripts do baralho

**Contexto.** Os scripts gravam direto nos JSONs que o app carrega e não tinham teste: em 26/10 a lógica
dos avisos foi conferida por um script descartável.

**Decisão.** `scripts/test_baralho.py`, com `pytest` em `requirements-dev.txt` ao lado do `ruff`. Mora na
própria pasta `scripts/` porque assim o `pytest` acha `comum.py` e os outros sem configuração. Uma fixture
automática troca `comum.PASTA_DADOS` por uma pasta temporária em todos os testes. A CI roda a suíte.

**Validação.** 5 testes passando. Seis alterações plantadas em cópias dos scripts (mesclador gravando
`colecao`, mesclador e revisão aceitando aviso solto, comparação ignorando maiúsculas, gerador devolvendo
`colecao`, prompt sem a lista) derrubaram, cada uma, o teste correspondente. `src/dados` ficou intacta.

**Não coberto.** `gerar_historias.gerar`, que chama a API, e o menu `start_app.py`.

---

## [2026-12-29] Recado quando um aviso de conteúdo é descartado

**Contexto.** A lista fechada de 26/10 vale também no app, e a consequência aceita foi descartar texto
livre "sem aviso na tela". Quem tinha escrito um aviso próprio não sabia que a carta passara a abrir sem ele.

**Alternativas.** A) recado na tela pelos canais que já existem; B) guardar o texto num campo à parte, o
que traz de volta o vocabulário solto; C) manter como estava.

**Decisão.** A, a recomendada na tarefa. A lista continua fechada. `validarLote` devolve
`avisosDescartados`, sem repetir; o carregamento soma o recado às observações (e por isso a cópia de
resgate guarda o original) e a importação o mostra no resultado. Rótulo antigo convertido não aparece.

**Validação.** No Actions: os três testes novos do recado falharam antes da mudança e passaram depois,
com lint e build verdes (PR #6).

**Não validado.** A tela não foi aberta num navegador. Carta com mais de 8 avisos válidos continua perdendo
os excedentes sem recado. Falta publicar com `npm run deploy`.
