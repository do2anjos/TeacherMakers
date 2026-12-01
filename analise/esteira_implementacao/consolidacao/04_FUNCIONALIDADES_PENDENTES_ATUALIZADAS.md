# Consolidação — Funcionalidades Pendentes (P-01..P-24) — Estado Final da Esteira

**Agente:** A04 (ONDA 7) · **Data:** 28/11/2026 · **Escopo de escrita:** somente este arquivo.
**Origem congelada:** `analise/auditoria_implementacao/04_FUNCIONALIDADES_PENDENTES.md` (não alterado) e `analise/esteira_implementacao/agentes/AGENTE_04_IMPLEMENTACAO.md` (seções ONDA 2 e ONDA 3).
**Referências de parecer:** `AGENTE_10_CODE_REVIEW_FINAL.md` (APROVADO COM RESSALVAS — 0 CRÍTICO / 0 ALTO / 10 MÉDIO / 9 BAIXO), `AGENTE_11_VALIDACAO_FINAL.md` (APROVADO para homologação técnica parcial; REPROVADO para homologação integral), `AGENTE_12_CORRECAO_FINAL.md` (3/3 correções fechadas), `AGENTE_07_PLANEJAMENTO.md` e `00_ORQUESTRACAO.md` (DEC-01..DEC-08).
**Regra de evidência adotada:** status só é CONCLUÍDO E VALIDADO quando há código verificável **e** teste/artefato executado nesta esteira. Implementação sem teste versionado é PARCIAL; ausência de execução de campo é BLOQUEADO ou DEPENDENTE DE VALIDAÇÃO HUMANA; nenhum número ou conclusão de campo foi inventado.

---

## 1. Síntese — o que foi efetivamente implementado nesta esteira

| # | Entrega | Evidência de código + teste |
|:--:|---|---|
| 1 | **Sidebar com nome hidratado** | `Front/public/script/sidebar.js:30-54` (`hydrateHeaderUser()`: preenche placeholders vazios; saudação só muda com `data-greeting` ou prefixo "Olá"), `:91-145` (markup real, `aria-current`), `:147-163` (toggle/overlay). Chamadas em `home.html`, `aula.html`, `certificado.html`. Testes `Front/tests/dom.test.js:127-136 (b)`, `:179-202 (e)`, `:204-226 (f)`, `:243-260 (h)`. |
| 2 | **Dark mode consistente** | `Front/public/script/theme.js:1-6` aplica `html.dark` no `<head>`; `style.css:15-30,23,1331-1351,2960-3101` define `--bg-soft` em `:root`/`html.dark` e adiciona overrides `html.dark` para ilhas claras; `aula.html` trocou cores inline por variáveis; `404.html` agora carrega `theme.js`. Grep de `body.dark` no código: 0. |
| 3 | **Player com validação de URL** | `Front/public/script/aula.js:109-129`: `trim()` + `new URL()` sem base (somente absolutas) + allowlist `http:`/`https:`; qualquer outro valor cai em `<p class="video-unavailable">` visível. Teste `dom.test.js` **(g)**: `javascript:` não gera `<video>`; `https:` gera com `src` correto. |
| 4 | **Certificado: UI + emissão idempotente** | `certificado.js:2,58-67,111-140` (`textContent`, `aria-live`, 401/404 → `null`, demais erros relançados); `progressService.js:197-206` (intro elegível por onboarding), `:214` (`crypto.randomBytes(6)`), `:217-234` (`withTransaction` + `isCertificateRaceError` `:341-348`); `progressModel.js:145-158` (`ORDER BY` determinístico). Testes `qualityFlows.test.js:444-457` (201 sem `UPDATE` manual, regex `^TM-\d+-[0-9A-F]{12}$`) e `:459-478` (`Promise.all` → `[200,201]`, mesmo código, **1** linha). |
| 5 | **Quiz acessível** | `style.css:1986-2000` (radio 1px/opacity 0 focável + `:focus-within`); `aula.js:225-270` (`role=dialog`, `aria-modal`, `aria-label`, focus trap, Escape, restauração de foco); `:278-308` escape **fail-closed**. Testes `dom.test.js:289-306 (i)` e `:308-326 (j)`. |
| 6 | **Persistência de etapas** | `aula.js:119-176` — leitura/escrita de `tm_aula_<userId>_<aulaId>_<etapa>_done` com chave legada apenas na leitura (`:154-161`); `video_assistido` vem do backend. |
| 7 | **Gate real do pré-teste** | `authController.js:52-72` (404 antes do gate; 403 `DIAGNOSTIC_REQUIRED`; guarda pós-update), `errorHandler.js:26-32` serializa `code`, `diagnosticService.js:158-163,203-218` (tentativa consultada antes do banco; 409 de versão preservado), `introducao.js:24-35,64-88`. Testes `authFlows.test.js` (403/200/flag) e `diagnosticStability.test.js:338 (REM-09), :377-409 (409 sem path/stack)`. |
| 8 | **XSS fail-closed em todo o front** | 20 sinks `innerHTML` remapeados: `aula.js:11-18,300,302,308`; `certificado.js:2,58-67`; `praticas.js:3-18,107-133`; `dashboard.js:6-22,213,504,510`; `pre-teste.js:108-121`; `api.js:8-10`. Testes `dom.test.js:142-157 (c), :159-177 (d), :289-326 (i/j)`. |
| 9 | **Swagger com 17 paths** | `Back/src/config/swagger.js:33-37` (glob derivado de `__dirname`, funciona com cwd `Back/` e na raiz); 17 anotações `@openapi` em `authRoutes.js:7,32,57`, `contentRoutes.js:9,24,46,68,90`, `diagnosticRoutes.js:9,34`, `progressRoutes.js:15,30,53,75,103,139,157`. Verificado por A10 §5. |
| 10 | **Scripts utilitários** | `updateSummaries.js` grava na coluna real `descricao`, com `--dry-run`/`--force` e anti-sobrescrita; `migrateUploads.js` reconhece URLs BLOB já migradas. Evidência `evidencias/SCRIPTS_DRYRUN.txt` (dry-run: 6 atualizadas/1 preservada; `--force`: 7/7; `migrateUploads`: `alreadyMigrated=2`, `EXIT=2` contratual). |
| 11 | **CI com front** | `.github/workflows/backend-tests.yml:24-65`: `npm ci` (Back/Front), `test:coverage`, `npm test --prefix Front` (DOM), `npm audit --omit=dev --audit-level=high` com `working-directory` explícito em Back e Front, root-check, `node --check`. `Front/package.json:8` corrigido. Parse `js-yaml`: 10 steps (A11 §2.3). |

**Números finais verificados (A11/A12):** Back **78/78** testes (6/6 suítes) · Front **10/10** testes · **88/88, 0 falhas** · cobertura Back **93,65% stmts / 85,57% branches / 97,5% funcs / 95,34% lines**, **8/8 limiares** · `node --check` **12/12** · `npm audit --omit=dev --audit-level=high`: **0 em Back e 0 em Front** · 3/3 correções do A12 fechadas · **nenhum commit**.

---

## 2. Tabela final P-01..P-24

Legenda de status: **CONCLUÍDO E VALIDADO** (código + teste/artefato executado) · **PARCIAL** (entrega real com resíduo) · **NÃO IMPLEMENTADO** (sem alteração correspondente) · **BLOQUEADO** (depende de campo/pessoas) · **DEPENDENTE DE VALIDAÇÃO HUMANA** (código pronto; falta execução em ambiente real) · **DEPENDENTE DE DECISÃO** (aguarda produto antes de codar).

| ID | Funcionalidade | Status final | Evidência real (código + teste/artefato) | O que ainda falta / dependência |
|---|---|---|---|---|
| **P-01** | Gabarito do quiz | **CONCLUÍDO E VALIDADO** | `contentModel.js:66-78` projeta `id, questoes_id, texto, ordem`; `diagnosticService.js:175` projeta `id, prompt, options` (sem `correctOptionId`); `progressService.js:102-115` devolve só `acertou`/`mensagem`. Testes `contentFlows.test.js:172-174` (`not.toHaveProperty('correta')`) e `diagnosticConfig.test.js:142`; A11 §3 (P0-1). | Nenhum bloqueio funcional. Registrar **DEC-04**: feedback imediato `acertou` permanece como comportamento formativo aceito (risco de enumeração documentado). |
| **P-02** | Middleware de autenticação | **CONCLUÍDO E VALIDADO** | `authMiddleware.js:11-14` (503 controlado sem `JWT_SECRET`), `:21-42` (consulta ao usuário ativo após `jwt.verify`); `server.js:102-108` (`CRITICAL` + `process.exit(1)` em produção); `/health` expõe `autenticacaoDisponivel`; `render.yaml` com `generateValue`. Testes `authFlows.test.js:140-151,249-262` (503, token órfão 401). | Boot fail-fast já observado localmente; **execução real no Render não validada** — acompanhar em P-03 / A11 §4.1. |
| **P-03** | Config do banco no Blueprint | **DEPENDENTE DE VALIDAÇÃO HUMANA** | `render.yaml:8,16-17` declara `DIAGNOSTIC_QUESTIONS_FILE: docs/diagnostic-questions.json` com `startCommand: cd Back && npm start`; artefato lido em A11 §3: `STATUS=approved VERSION=1.0 QUESTIONS=10 UNIQUE_IDS=10`; `BLUEPRINT_CHECK.txt`; testes de config passam. | Falta **deploy limpo pelo Blueprint** e `/api/diagnostic` 200 em produção (A11 §4.1); `TURSO_* sync:false` depende de env vars preenchidas. Nenhuma linha de código resolve. |
| **P-04** | Escape de dados da API no front | **CONCLUÍDO E VALIDADO** | 20 sinks mapeados, sem dado da API cru: `aula.js:11-18,300,302,308` (fail-closed), `certificado.js:2,58-67`, `praticas.js:3-18,107-133`, `dashboard.js:6-22,213,504,510`, `pre-teste.js:108-121`. Testes `dom.test.js:142-157 (c),159-177 (d),289-306 (i),308-326 (j)` — payload hostil vira texto; A11 §3 (P0-4). | Ressalva baixa **B3**: `escapeHtmlObrigatorio` duplicado em 4 arquivos (corpos idênticos); sem bloqueio. |
| **P-05** | Sidebar de navegação global | **PARCIAL** | `sidebar.js:30-54,91-145,147-163`; links em `:99-104`; handler `?panel=conquistas` em `dashboard.js:54-59`; chamadas em `home.html`, `aula.html`, `certificado.html`. Testes `dom.test.js:127-136 (b),179-202 (e),204-226 (f),243-260 (h)`. | Cobertura real **3/9 páginas core**, deliberadamente não estendida a fluxos full-screen (**DEC-05 revisada**, ver §4.1). Resíduos: item "Aulas" duplica "Jornada" (`sidebar.js:101`); **B1** — `aria-controls`/`aria-expanded` não definidos no toggle preexistente de `certificado.html:26`; aceite de escopo auth/landing (DEC-05) pendente. |
| **P-06** | Modo escuro universal | **PARCIAL** | `theme.js:1-6` (`html.dark` antes do paint); `style.css:23,1331-1351,2960-3101` (`--bg-soft` definido; 9+ overrides `html.dark`); `aula.html` sem cores inline fixas; `404.html` com `theme.js`; grep `body.dark` = 0. Validação estática: sintaxe 12/12 + inspeção de CSS. | **Sem teste DOM versionado de tema** e sem medição de contraste (A11 §4.2/§4.3). Homologação visual em navegador é humana. |
| **P-07** | Gate real do pré-teste no onboarding | **CONCLUÍDO E VALIDADO** | `authController.js:52-72` (403 `DIAGNOSTIC_REQUIRED`, 404 antes do gate, guarda pós-update); `errorHandler.js:26-32` (serializa `code` sem stack); `diagnosticService.js:158-163,203-218` (tentativa antes do banco; 409 preservado); `introducao.js:24-35,64-88`. Testes `authFlows.test.js` (403/200/flag desligada), `diagnosticStability.test.js:338 (REM-09), :377-409 (409 sem vazamento)`. | Ressalvas **M2** (divergência front/back quando a flag está ausente no dev local) e **M8** (`introducao.js:82-85` mostra "não concluiu" inclusive para 503). Contrato em `Docs/API_Documentation.md:131` segue contraditório — decisão documental. |
| **P-08** | Persistência das etapas da aula | **PARCIAL** | `aula.js:119-176` (load/save; `:154-161` chave escopada por usuário+aula+etapa com leitura da chave legada); `video_assistido` persistido no backend. | **Sem teste versionado de reload** (A11 §4.3); `resumo`/`quiz` ficam só no `localStorage` (DEC-01: client-only); `TOTAL_AULAS = 14` e `sessionStorage` em `sidebar.js:186-192` divergem das 12 aulas do dump (**B-15**). |
| **P-09** | Quiz acessível por teclado | **PARCIAL** | `style.css:1986-2000` (radio focável + `:focus-within`); `aula.js:225-270` (`role=dialog`, `aria-modal`, focus trap, Escape, restauração); `:278-308` com `escapeHtmlObrigatorio`. Testes `dom.test.js:289-306 (i),308-326 (j)`. | **B-04/B4**: `closeQuizModal()` não chamado em `handleFinishAula` (`aula.js:362-379`) nem no catch; foco não reposicionado no 1º radio da questão seguinte; `role/aria-modal` não removidos ao fechar. Trap depende de `offsetParent` — prova exige navegador/leitor de tela. |
| **P-10** | Certificado utilizável pela UI | **CONCLUÍDO E VALIDADO** | `certificado.js:2,58-67,111-140`; `api.js:59`; `progressService.js:197-206,214,217-234,341-348`; `progressModel.js:145-158`. Testes `qualityFlows.test.js:444-457` (201 sem `UPDATE` manual, regex do código) e `:459-478` (concorrência: `[200,201]`, mesmo código, 1 linha); `dom.test.js:142-157 (c)`. | Validação de concorrência é **SQLite/CI**. Resíduos: **M4** (Turso não provado), **M6** (`progressService`/`progressModel` fora da instrumentação), **M10(a)** (teste 401/404 vs 500/503), **B8** (contrato documental anuncia 404; controller responde 200 `{ dados: null }`). |
| **P-11** | Player de vídeo | **PARCIAL** | `aula.js:109-129` (`new URL()` + allowlist `http(s)`; fallback `<p class="video-unavailable">` visível; botão "concluir vídeo" independente); coluna em `database.js:158` e `contentModel.js:22-35`. Teste `dom.test.js` **(g)** rejeita `javascript:` e aceita `https:`. | **12/12 aulas com `url_video: null`** (`db_dump.json`) — conteúdo humano, **DEC-02/REM-30b**; nenhuma URL inventada. Falta teste de reprodução em navegador real. |
| **P-12** | Etapa "resumo" separada | **PARCIAL** | `aula.html:80-83,111-122`; `aula.js:5-9,140-148,158-176,357-360` (pane próprio + `saveAulaStepState('resumo')`); `Docs/Elicitacao_Requisitos.md:44` (RF07). | Não há `resumo_concluido` no backend (`progressService.js:26-49`); **DEC-01** decidiu manter client-only → falta documentar RF07 como "registro local" e fechar REM-29; estado some ao trocar dispositivo. |
| **P-13** | Pesquisa de usabilidade V2 | **BLOQUEADO** | Protocolo e CSV modelo em `analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2.md` e `..._template.csv`, **sem dados preenchidos**; nenhuma sessão registrada. | Nenhuma conclusão inventada. Faltam **N≥8 participantes**, gravações com consentimento, ferramenta de gravação, cronômetro, SEQ, tempo < 5 min e 1º clique < 10 s. |
| **P-14** | Nova medição UEQ-S | **BLOQUEADO** | Kit V2 (`Questionario_UEQ-S_V2.md`, `..._template.csv`, `scripts/analysis/compare_ueqs_v2.py`); **zero respostas V2** em `analise/dados/`. | Nenhum QH V2 calculado. Depende de P-13 (mesmos participantes) **e de DEC-06** (meta canônica: +0,31 × > +0,80 — contradição registrada, não resolvida). |
| **P-15** | Pareamento pré/pós | **BLOQUEADO** | Pré-teste existe em planilha (`analise/dados/Avaliação de Conhecimento... (respostas).xlsx`); `diagnosticService.js` mantém o gate. | Nenhum pós-teste pareado, nenhum ganho calculado, nenhum Teste T. PB-08 continua parcial. Depende de P-13 + coleta pareada. |
| **P-16** | Rastreabilidade TC-14..23 | **BLOQUEADO** | `analise/matrizes/05_matriz_testes.csv` (via Dossiê) — TCs seguem "Planejado para V2"; sem alteração nesta esteira. | Nenhum TC preenchido com evidência. Depende de P-13, P-14, P-15 e de medições em navegador real (Lighthouse, contraste, leitor de tela). |
| **P-17** | Thresholds de cobertura | **CONCLUÍDO E VALIDADO** | `Back/jest.config.js:25-27` (3 limiares novos; **8/8** arquivos com gate). Execução A11 §1.2: 78/78 testes; **93,65 / 85,57 / 97,5 / 95,34**; 8/8 limiares atendidos. | **M6**: `progressService.js`/`progressModel.js` (onde está a lógica nova do certificado) seguem fora de `collectCoverageFrom`/`coverageThreshold`; margem estreita em `diagnosticService.js` (87,7/81,5) e `contentService.js` (83,09 branches). |
| **P-18** | Erros de `progressController` sem teste | **CONCLUÍDO E VALIDADO** | `qualityFlows.test.js:412-424` (404 de foto sem detalhes internos; consulta sem emissão → 200 `{dados:null}`), `:435-448` (400/404 de `praticaId`), `:212` (401); cobertura `progressController.js` **93,67 / 89,74 / 100 / 93,58** (A11 §1.2) — ~13,67 p.p. acima do gate de 80%. | Linhas `31, 70-72, 125` ainda não cobertas (baixo); registrar na próxima rodada de testes. |
| **P-19** | CI com lint/audit/front | **PARCIAL** | `.github/workflows/backend-tests.yml:24-65` (Back + Front + `npm test --prefix Front` + audits explícitos + root-check + `node --check`); `Front/package.json:8` corrigido. A12/A11: `js-yaml` 10 steps, 10/10 Front, 12/12 sintaxe, 0/0 auditorias `high+`. | **ESLint inexistente** (`AGENTE_06_EVIDENCIAS.md:80,189`) — remanescente do critério original. **M7**: 12 vulnerabilidades em devDependencies do Front fora do gate `--omit=dev`. GitHub Actions não executado nesta máquina (A11 §2.3). |
| **P-20** | Reconciliação documental | **NÃO IMPLEMENTADO** | Nenhum dos 12 documentos listados em `03_DIVERGENCIAS_IMPLEMENTACAO.md` foi alterado. `Docs/API_Documentation.md:131` ainda contradiz o gate; `03_CONTROLE_EXECUCAO.md:9-14` desatualizado; diretórios `testes/` e `consolidacao/` vazios até este arquivo (A11 §4.3). | D-09..D-40, hash/contagens e inventário ND seguem abertos. Depende de P-16 + autorização para editar documentação canônica (A08 §7, risco 9). |
| **P-21** | Swagger/scripts/código morto | **CONCLUÍDO E VALIDADO** | `swagger.js:33-37` (glob derivado de `__dirname`); **17** `@openapi` em `authRoutes.js:7,32,57`, `contentRoutes.js:9,24,46,68,90`, `diagnosticRoutes.js:9,34`, `progressRoutes.js:15,30,53,75,103,139,157` — A10 §5 confirma `specs.paths` com 17 paths em ambos os cwd. `SCRIPTS_DRYRUN.txt`: `updateSummaries.js` usa `descricao` (6 atualizadas/1 preservada; `--force` 7/7), `migrateUploads.js` conta URLs BLOB como `alreadyMigrated`. | Ressalva inofensiva: `btn-next` (`aula.html`) permanece como código morto. Falta validar `/api-docs` em produção. |
| **P-22** | Foco/atributos do review do pré-teste | **NÃO IMPLEMENTADO** | Confirmado no estado final: `pre-teste.html:30` `<h2 id="diagnostic-review-title">` **sem** `tabindex="-1"`; `pre-teste.js:125` `focus?.()` é no-op; formulário não tem link "Voltar". | REM-36: `tabindex="-1"` no container, foco efetivo, saída sem recarregar e teste de navegação por teclado. |
| **P-23** | PWA (ícones/service worker) | **NÃO IMPLEMENTADO** | `Front/public/manifest.json:10-20` segue declarando 192/512 apontando para `img/favicon.png` (1024×1024); nenhum `serviceWorker.register` no front; `manifest.json` **inalterado** na ONDA 3 (A04 §11). | **DEC-08** decidiu diferir até existirem assets reais. Depende de exportação de ícones 192/512 pelo design (humana); nenhum ícone fictício criado. |
| **P-24** | Consistência de nomes/denominadores | **CONCLUÍDO E VALIDADO** | `home.html:34-36,79,91`, `aula.html:31,33`, `certificado.html:34,36` com placeholders vazios; `sidebar.js:30-54` hidrata; `dashboard.js:323-329` preenche denominadores com totais reais. Grep "Matheus"/">M<"/"de 14"/"de 16" nos HTMLs: **0**. Testes `dom.test.js:179-202 (e),204-226 (f)` (Ana Souza / "A"; `<h1>Sala de Aula</h1>` preservado). | Ressalvas menores: **B-15** (`TOTAL_AULAS = 14` em `sidebar.js:186`) e **B2** (`aula.js:73-76` troca o `<h1>` pelo título do módulo quando a API responde — comportamento de baseline). |

---

## 3. Contagens finais

| Status | Quantidade | IDs |
|---|:---:|---|
| **CONCLUÍDO E VALIDADO** | **9** | P-01, P-02, P-04, P-07, P-10, P-17, P-18, P-21, P-24 |
| **PARCIAL** | **7** | P-05, P-06, P-08, P-09, P-11, P-12, P-19 |
| **NÃO IMPLEMENTADO** | **3** | P-20, P-22, P-23 |
| **BLOQUEADO** | **4** | P-13, P-14, P-15, P-16 |
| **DEPENDENTE DE VALIDAÇÃO HUMANA** | **1** | P-03 |
| **DEPENDENTE DE DECISÃO** | **0** | — (decisões pendentes registradas na seção §4; não reclassificam P-13..P-16, que permanecem BLOQUEADOS por coleta) |
| **Total** | **24** | P-01..P-24 |

Comparação com o snapshot congelado (`AGENTE_04`, classificação inicial): **5 → 9** CONCLUÍDOS, **10 → 7** PARCIAIS, **5 → 3** NÃO IMPLEMENTADOS, **4 → 4** BLOQUEADOS, **0 → 1** DEPENDENTE DE VALIDAÇÃO HUMANA. Os ganhos vêm das ONDAs 2/3 e das correções A12: XSS fail-closed, gate 403/409, emissão idempotente concorrente, 17 paths de Swagger, scripts utilitários, CI com testes de front e fail-fast de `JWT_SECRET`.

---

## 4. DEC-01..DEC-08 — registro e desfecho

| ID | Decisão | Desfecho na esteira | Evidência / impacto em P-xx |
|---|---|---|---|
| **DEC-01** | Etapa "resumo": persistir no backend ou documentar como client-only? | **Decidida:** manter **client-only**, sem migration nova; documentar RF07 como "registro local". | `00_ORQUESTRACAO.md` §5.3; `aula.js:154-161` (chave local escopada); `progressService.js:26-49` sem `resumo_concluido`. Fecha REM-29 por decisão; falta a redação documental (P-12). |
| **DEC-02** | URLs reais das 12 aulas / quem as fornece? | **Em aberto — conteúdo humano.** | Player endurecido (P-11 / REM-30 / REM-22) mas `db_dump.json` segue 12/12 `url_video: null`; REM-30b não executado; nenhuma URL inventada. |
| **DEC-03** | WEBP: aceitar no requisito ou rejeitar no código? | **Decidida:** manter a aceitação atual e **corrigir a documentação do RNF07** na consolidação. | `00_ORQUESTRACAO.md` §5.5; `imageValidation.js` inalterado. Pendência documental (P-20), não código. |
| **DEC-04** | Oráculo do gabarito: feedback imediato é formativo aceito? | **Decidida:** manter `acertou` imediato e **registrar o risco**; limitar tentativas exigiria decisão pedagógica. | `00_ORQUESTRACAO.md` §5.4; A11 §4 "DECISÃO DE NEGÓCIO (inalterada)". Ressalva em P-01/REM-16. |
| **DEC-05** | Escopo da sidebar e contrato do `.dash-greeting-title`. | **Decidida pelo orquestrador** (global nas páginas autenticadas: `home`, `aula`, `praticas`, `certificado`, `introducao`, `pre-teste`; auth/landing/404 sem sidebar) e **REVISADA pelo A04 na ONDA 3** — ver detalhamento abaixo. | `sidebar.js:30-54` (contrato do cabeçalho), `:94` (guard `.dashboard-wrapper`); P-05 permanece PARCIAL. |
| **DEC-06** | Meta QH V2: +0,31 ou > +0,80? | **Em aberto / contraditória:** manter as duas metas com horizontes distintos e registrar a contradição como pendência humana. | `00_ORQUESTRACAO.md` §5.8; A11 §4. Bloqueia o critério de aceite de P-14. |
| **DEC-07** | Código do certificado precisa ser imprevisível? | **Decidida e implementada:** randomização criptográfica mantendo idempotência e 200/201. | `progressService.js:214` (`crypto.randomBytes(6).toString('hex').toUpperCase()`); regex validada em `qualityFlows.test.js:444-457`; A10 §5. P-10 fechado. |
| **DEC-08** | PWA: investir em ícones 192/512 + service worker agora? | **Decidida:** implementar **somente se houver assets reais**; sem ícones fictícios. | `00_ORQUESTRACAO.md` §5.7; `manifest.json` inalterado na ONDA 3. P-23 segue NÃO IMPLEMENTADO, dependente de design. |

### 4.1 Revisão da DEC-05 — sidebar não estendida a fluxos full-screen

**Decisão revisada (A04, ONDA 3, §12.6): NÃO estender a sidebar a `introducao.html`, `pre-teste.html` e `praticas.html`.**

Justificativa pedagógica registrada:

1. São fluxos de **onboarding/imersão com etapas obrigatórias e conclusão controlada pelo servidor** (gate `DIAGNOSTIC_REQUIRED` em `authController.js:64-72`, `authController.completeOnboarding`). Inserir navegação global permitiria **sair antes da conclusão**, quebrando a sequência didática e o contrato "impossível concluir onboarding sem pré-teste" (P-07).
2. `injectSidebarMarkup()` depende de `.dashboard-wrapper` (`sidebar.js:94-95`), ausente nessas páginas **por desenho**; forçar o wrapper exigiria reestruturar o layout e expor links de progresso/certificado **antes de existirem**.
3. A cobertura real permanece **3/9 páginas core** (`home.html`, `aula.html`, `certificado.html`), todas com sidebar e cabeçalho hidratado. Auth/landing/404 seguem sem sidebar; `404.html` agora respeita o tema (`theme.js` no `<head>`).
4. Reavaliar somente com **decisão explícita de produto** sobre o fluxo de saída do onboarding. A11 §4 mantém "aceite de escopo SIDE/DARK em autenticação/landing" como decisão de negócio inalterada.

---

## 5. Bloqueios humanos que nenhuma linha de código resolve

| Item | O que exige humano | Não pode ser marcado como concluído antes de |
|---|---|---|
| **P-13** | N≥8 participantes, termo de consentimento, ferramenta de gravação, aplicação do protocolo V2 | Existirem gravações e planilha bruta com N≥8, >90% conclusão, <5 min, 1º clique <10 s |
| **P-14** | Mesmas sessões + aplicação do UEQ-S V2 + DEC-06 | Haver respostas V2 e comparador executado contra o baseline +0,31 |
| **P-15** | Pós-teste pareado ao pré-teste existente + Teste T | Haver pares e ganho calculado; PB-08 continua parcial até aqui |
| **P-16** | Navegador real, leitor de tela, Lighthouse, contraste, cronômetro e sessões gravadas | Os 23 TCs terem resultado/evidência e vínculo com PBs |
| **P-03** | Acesso ao Render para deploy limpo pelo Blueprint | Haver check-run/log com `/api/diagnostic` 200 e `/health` coerente |
| **P-11 / DEC-02** | 12 URLs de vídeo válidas e licenciadas | `db_dump.json` deixar de ter 12/12 `url_video: null` |
| **P-06 / P-09** | Contraste visual, responsividade e foco real de teclado | Relatório de navegador/leitor de tela anexado (jsdom não prova `offsetParent`) |
| **P-23 / DEC-08** | Exportação de ícones 192/512 pelo design | Os PNGs reais existirem no repositório |
| **P-20** | Autorização para editar matrizes/README/12 documentos e P-16 | Divergências D-09..D-40 fechadas sem sobrescrever `analise/auditoria_implementacao/**` |

**Parecer final aplicável:** homologação **TÉCNICA PARCIAL** (A11). Não há parecer de 100%: deploy no Render, Lighthouse/contraste, leitor de tela, teclado real, participantes V2 e baseline de hash dos nove documentos originais permanecem fora do alcance da esteira. Nada disso foi afirmado como verificado, e nenhum dado foi inventado.

---

## 6. Declaração de escopo

Este arquivo é o único escrito por este agente. **Nenhum código, teste, configuração, workflow ou documento de auditoria original foi alterado**; em particular, `analise/auditoria_implementacao/04_FUNCIONALIDADES_PENDENTES.md` permanece congelado como evidência histórica. Nenhum commit, push, reset ou checkout foi executado. Todas as evidências citadas foram lidas do working tree ou extraídas dos pareceres e logs versionados em `analise/esteira_implementacao/evidencias/`.
