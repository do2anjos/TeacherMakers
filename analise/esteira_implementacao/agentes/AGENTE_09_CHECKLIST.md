# AGENTE 09 — Checklist e Aceitação Funcional (revalidação independente)

**Data:** 28/11/2026
**Objeto:** estado ATUAL do working tree — não o HEAD, não a declaração dos agentes 01/03/04
**HEAD:** `9ff22eb96f0857865df0d4a7d7a46ba0a6942162` (`9ff22eb Feito até o PB-11`)
**Branch:** `release/2.0-baseline-de-avaliacao`
**Documento reavaliado:** `analise/auditoria_implementacao/09_CHECKLIST_VALIDACAO.md` (snapshot @ `9ff22eb`)
**Referências cruzadas lidas na íntegra:** `AGENTE_01_DIAGNOSTICO.md`, `AGENTE_03_DIVERGENCIAS.md`, `AGENTE_04_IMPLEMENTACAO.md`
**Modo:** somente leitura. Nenhum código, matriz ou documento original alterado. Nenhum commit/push.

> **Independência:** nenhum item foi promovido a ✅ apenas porque os agentes 01/03/04 ou a documentação o declararam. Todo ✅ abaixo exige evidência obtida nesta sessão (execução de comando ou leitura de `arquivo:linha` do working tree). Toda declaração documental confirmada como falsa foi **reprovada explicitamente** (§8).

---

## 1. Metodologia e evidências de execução

### 1.1 Comandos executados nesta sessão (resultados brutos resumidos)

| Comando | Resultado obtido | Uso |
|---|---|---|
| `git status --porcelain=v1` | 21 arquivos `M`; `?? analise/auditoria_implementacao/`; `?? analise/esteira_implementacao/`; `?? opencode.json` | PB-18 |
| `git rev-parse HEAD` / `git log -1 --oneline` | `9ff22eb96f…` / `9ff22eb Feito até o PB-11` | Introdução |
| `git diff --stat` | 21 arquivos, **494 inserções / 94 remoções** — idêntico ao reportado pelos agentes; **nenhuma alteração nova desde os relatórios** | Escopo |
| `cd Back; npm test -- --silent` | **6 suítes / 63 testes aprovados**, 0 falhas (saída 7,8 s; ruído de stderr = apenas logs Winston) | PB-11, RF, fluxos |
| `cd Back; npm run test:coverage -- --coverageReporters=text-summary` | **Statements 92,09% (443/481)**, branches 82,48%, functions 97,43%, lines 94,05%; thresholds passam; 63/63 | PB-11, REG-02 |
| `cd Back; npm audit --omit=dev --audit-level=high` | **found 0 vulnerabilities** | PB-17 |
| `node --check` em `Front/public/script/*.js` | exit **0** (todos os 12 scripts sintaticamente válidos) | REG-03 |
| `Get-FileHash -Algorithm SHA256 analise/matrizes/Matriz_Consolidada_de_Problemas.xlsx` | `C343BA823FB7EF9F8E7A7B75C3C85E5F42AD6D259B1A2E1AE18297D5E18E6DC3` | F-11 |
| `node -e "require('./src/config/swagger').specs.paths"` em `Back` | **0 paths** | F-16 |
| Varredura de `@openapi` em `Back/src/routes/*.js` | **0 ocorrências** | F-16 |
| Varredura de `serviceWorker`/`service-worker` em `Front/public` | **0 ocorrências** | F-20 |
| `db_dump.json` (12 aulas) | **12/12 com `url_video` nulo** | RF06, F-05 |
| Matriz de inclusão de scripts nas 9 páginas | `theme.js`: 9/9 · `injectSidebar(...)`: **3/9** · `dashboard-wrapper`: 3/9 · `dark-mode-toggle`: 3/9 | F-03, F-05 |
| Grep de `body.dark` em `Front/public/style.css` | **0 ocorrências**; CSS migrado para `html.dark` | F-05 |
| Grep de `--bg-soft` em `style.css` | **1 ocorrência** (`:1337`, uso); **nenhuma definição** | REG-07 |
| `Test-Path Back/tests/legacy` e `Back/tests/manual` | `False` / `False`; 6 arquivos `*.test.js` em `Back/tests/integration` | PB-14 |
| `create_excel_matrix.py` | `--dry-run`/`--force` presentes (`:12-21`) | PB-13 |

### 1.2 Limitações declaradas (o que NÃO foi verificado nesta sessão)

- **Nenhum navegador, leitor de tela, Lighthouse ou emulador de tablet foi executado.** Não há artefato de Lighthouse, screenshot ou gravação no repositório (`glob **/*lighthouse*` vazio).
- **Nenhum deploy/Render/restart foi feito** — não há acesso ao painel, logo TC-20 e a validação remota de PB-16 não são reexecutáveis aqui.
- **Nenhuma sessão com participante** foi coletada.
- **DOCX/PDF/PPTX do dossiê não foram renderizados.**
- Consequentemente, itens dependentes de DOM real, artefato visual ou campo são classificados como ⚠️/❓/⛔ e **nunca** como ✅ por inferência.

### 1.3 Legenda

✅ atendido com evidência · ⚠️ parcial (não conta como concluído) · ❌ não atendido / reprovado · ⛔ bloqueado (depende de campo/deploy) · ❓ não verificável com critério mensurável disponível.

---

## 2. Reavaliação dos 18 Problemas Consolidados (PB-01 … PB-18)

| ID | Critério de aceite | Status ATUAL | Evidência independente (working tree) |
|---|---|:---:|---|
| PB-01 | 100% de recusa de payloads anômalos; zero órfãos em 100% dos testes | ⚠️ | Núcleo real: `progressService.js:142` (`db.withTransaction`), `:229-262` (`reconciliarArquivosOrfaos`), `progressRoutes.js:7-9` (multer `memoryStorage`, limite 10 MB) e testes de payload inválido em `qualityFlows.test.js:224-235`. **Massa documental falsa permanece** (`Matriz_Consolidada_de_Problemas.md:42` cita WAL/txQueue em `:140` e compensação em `:179-183`; o código não tem WAL nem compensação — `catch` em `:180-182` só relança). Sem medição de "zero órfãos em 100% dos testes". |
| PB-02 | Lighthouse ≥90; contraste ≥4,5:1; teclado sem armadilha | ⚠️ | Nenhum relatório Lighthouse no repositório → componente ❓. `style.css:16` declara `--primary #3b5ce4` e `:focus-visible` existe; quiz ganhou teclado (`aula.js:178-232`), **mas** `aula.html:24,70` mantém dois `<h1>` e REG-01 corrompe o cabeçalho. Parcial, não homologável. |
| PB-03 | Sem sobreposição; campos 100%; alvos ≥48px; tarefa <5 min | ⚠️ | CSS de tablet e `min-height:48px`/`width:100%` presentes; nenhuma captura/emulador anexado e tempo de tarefa não medido nesta sessão. A medição de 25/11 é narrativa, não artefato verificável aqui. |
| PB-04 | 100% dos novos usuários clicam no Módulo 1 em <10 s | ⚠️ | Hierarquia de badges e bloqueio em `dashboard.js` + `contentService.assertModuleAvailable`; teste `qualityFlows.test.js:200` cobre estado inicial. Cronômetro de primeiro clique ausente. |
| PB-05 | Modal centralizado, foco retido, protocolo/data, fecha só por ação | ⚠️ | `praticas.js:216-269` (`showSuccessModal`, protocolo em `:229`, `dialog.showModal()` em `:268`) e `style.css:2415` (`margin:auto`). Retenção de foco e "fecha só por ação" **não executados em navegador**; `dashboard.js:371-383` (outro modal) não restaura foco (F-19). |
| PB-06 | 0% de conclusão indevida da introdução em novos perfis | ✅ | `userModel.js:22-37` cria intro como `'pendente', 0`; `qualityFlows.test.js:200` ("cria estado inicial sem conclusão…") e `:288-329` (diagnóstico não altera onboarding nem `progresso_modulo`) **executados e aprovados** na suíte 63/63. |
| PB-07 | QH UEQ-S > +0,80 e catálogo pedagógico validado | ⚠️ | Catálogo em `Back/src/config/achievements.js` com teste `achievementsCatalog.test.js` (4 emblemas); **nenhuma resposta UEQ-S V2** em `analise/dados/` → QH > +0,80 impossível de aferir. |
| PB-08 | Respostas pareadas gravadas; pré-teste obrigatório antes da Aula 1 | ⚠️ | Gate backend real (`contentService.js:7,21-27`, 403 `DIAGNOSTIC_REQUIRED`) e gate front (`introducao.js:70-77`); **pareamento pré/pós ausente**. A matriz insiste em **RESOLVIDO** (`:49`) — reprovado em §8.3. |
| PB-09 | N≥8 sessões gravadas, >90% conclusão, <5 min, 1º clique <10 s | ⛔ | `analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2*.md/.csv` sem dados preenchidos. Bloqueado por participantes; nenhuma linha de código muda este status. |
| PB-10 | 100% de dados/fotos preservados após cold restart | ⚠️ | BLOB real em `progressService.js:135-156` (`foto_blob`, `foto_token`) e endpoint `/evidencias/:token/foto`; `render.yaml` **não declara mais disco** (corrigindo a afirmação antiga do checklist). Porém a prova de restart é apenas narrativa (matriz `:51`) e não foi reexecutada nesta sessão. |
| PB-11 | ≥80% de cobertura nos fluxos críticos; 100% dos testes aprovados | ⚠️ | Medido: **92,09% statements / 63/63 aprovados**, 8/8 arquivos com threshold. A documentação continua em 55/55, 60/60, 62 e 92,21% (F-14). Cobertura incide sobre 8 arquivos instrumentados, não sobre todo o backend. |
| PB-12 | Logs JSON com status, duração, correlação e exceções | ✅ | Winston em `logger.js`; `requestId` visível nas linhas de log da própria execução de `npm test` (ex.: `requestId":"730dfc35-790f-45af-b81b-2033c35efc78"`, `statusCode:503`, `durationMs:4.29`); teste em `diagnosticStability.test.js:63`. |
| PB-13 | Caminhos corrigidos; proteção anti-sobrescrita da matriz | ✅ | `scripts/analysis/create_excel_matrix.py:12-21` com `--dry-run`/`--force` e bloqueio de sobrescrita confirmados por leitura. |
| PB-14 | Equivalência comprovada; diretórios legados removidos | ✅ | `Test-Path Back/tests/legacy` = `False`; `Back/tests/manual` = `False`; 6 suítes ativas em `Back/tests/integration`. |
| PB-15 | Fonte canônica declarada; hashes catalogados | ⚠️ | `analise/matrizes/README.md:26-32` declara canônica, **mas** `:28` registra `DE0E9AD7…` e o hash real é `C343BA82…` (F-11). |
| PB-16 | Workflow versionado e executado no remoto | ⚠️ | `.github/workflows/backend-tests.yml` versionado e reforçado (`:27-34`); **nenhum badge/log de check-run no repositório** para revalidar a execução remota nesta sessão. Histórico `d1471e5` citado na auditoria não é verificável localmente. |
| PB-17 | 0 vulnerabilidades high em produção | ✅ | `npm audit --omit=dev --audit-level=high` executado agora: **found 0 vulnerabilities**. |
| PB-18 | Working tree limpo e commits temáticos | ❌ | **Reprovado no estado atual:** `git status` mostra **21 arquivos modificados + 3 diretórios não rastreados** (`analise/auditoria_implementacao/`, `analise/esteira_implementacao/`, `opencode.json`). A matriz `:59` afirma "working tree totalmente consolidado e limpo". |

**Contagem PB:** ✅ 5 · ⚠️ 11 · ❌ 1 · ⛔ 1 · ❓ 0.

---

## 3. Reavaliação dos 15 Requisitos Funcionais (RF01 … RF15)

| ID | Critério | Status ATUAL | Evidência independente |
|---|---|:---:|---|
| RF01 | Cadastro com 4 campos obrigatórios | ✅ | `authController.js:10` valida `nome, email, senha, nivel_ensino`; teste em `authFlows.test.js` (cadastro/400) executado. |
| RF02 | Login por e-mail/senha | ✅ | `authService.js:31-58`, JWT em `authService.js:46-50`; testes 400/401/200 em `authFlows.test.js` executados. |
| RF03 | Onboarding no 1º acesso | ⚠️ | `introducao.js:64-88` exige pré-teste **no front**, mas `authController.js:40-49` conclui onboarding sem verificar; pior: `qualityFlows.test.js:331-335` **institucionaliza o bypass** ("onboarding remains available without a diagnostic attempt" → 200 e `onboarding_concluido=1`). |
| RF04 | Dashboard com progresso percentual | ✅ | `contentService.js:45-142` calcula percentual; `calculateGlobalCourseProgress` em `sidebar.js:1-24`; testes de progresso executados. |
| RF05 | Bloqueio de módulos/aulas | ✅ | `contentService.assertModuleAvailable` com 403 `DIAGNOSTIC_REQUIRED`; teste de trilha bloqueada em `qualityFlows.test.js:200` executado. |
| RF06 | Player de vídeo + resumo | ❌ | **Reprovado:** `aula.js:92-107` cria `<video>` apenas se `aula.url_video`; `db_dump.json` tem **12/12 nulos** → na prática só o placeholder inerte (`aula.html:94-96`) é exibido, sem texto visível de indisponibilidade. Resumo existe como texto (`aula.js:110-116`), mas não há `resumo_concluido` no backend. |
| RF07 | Marcar vídeo e resumo concluídos | ⚠️ | Vídeo persistido em `progresso_aula` (`progressService.js:45`) e quiz validado (`:35-43`); etapa resumo apenas em `localStorage` (`aula.js:140-148`). |
| RF08 | Quiz interativo | ⚠️ | Funcional e agora com teclado/ARIA (`aula.js:178-277`), mas `POST /quiz/submit` devolve `acertou` (`progressService.js:112-115`) → oráculo do gabarito por enumeração de opções; `showQuestion()` não reposiciona foco na questão seguinte. |
| RF09 | Só avança com acerto | ✅ | `progressService.js:35-43` exige todas as respostas corretas antes de `completarAula`; teste de quiz executado. |
| RF10 | Roteiros passo a passo | ✅ | Etapas ordenadas em `aula.js:150-176` e `praticas.js`; testes de conteúdo/ordem executados. |
| RF11 | Slide dinâmico com links do Drive | ⚠️ | `praticas.js:60-84` tem **9 URLs do Drive hardcoded**; nenhuma vem da API. |
| RF12 | Diário ≥100 caracteres | ✅ | `progressService.js:122-124` (`Array.from(diarioBordo.trim()).length < 100` → 422) e validação no front; teste 422 em `qualityFlows.test.js` executado. |
| RF13 | Foto obrigatória com validação | ✅ | `imageValidation.js:1-20` (assinatura de JPG/PNG/WEBP + MIME) e multer em `progressRoutes.js:7-9`; testes de foto inválida executados. |
| RF14 | Status e datas persistidos | ⚠️ | `data_conclusao`/`data_envio` em `progressService.js:81,157`; `data_inicio` existe apenas em `diagnosticos`/tabelas de diagnóstico (`database.js:215,228,256`), **não exposto** no progresso de módulo/aula da UI. |
| RF15 | Certificado nome/carga/código | ❌ | **Reprovado na ponta do usuário:** backend gera código/carga e a idempotência funciona (`progressService.js:185-227`), **mas** a UI conta o intro como concluído via `onboarding_concluido` (`certificado.js:97-100`) enquanto o backend exige `progresso_modulo.status='concluido', percentual=100` para **todos** os módulos (`progressService.js:201-204`). O próprio teste precisa de `UPDATE` manual (`qualityFlows.test.js:244`). Resultado: botão "disponível" → 400. |

**Contagem RF:** ✅ 8 · ⚠️ 5 · ❌ 2 · ⛔ 0 · ❓ 0.

---

## 4. Reavaliação dos 8 Requisitos Não Funcionais (RNF01 … RNF08)

| ID | Critério | Status ATUAL | Evidência independente |
|---|---|:---:|---|
| RNF01 | Cliente-servidor / REST | ✅ | Express em `Back/src/server.js` + front estático em `Front/public`; contrato `sucesso/dados` em `responseHelper.js`. |
| RNF02 | SQLite com FK rigorosas | ⚠️ | DDL com `FOREIGN KEY … ON DELETE CASCADE` em `database.js` (ex.: `:161`), mas o alvo de produção é Turso/libSQL e **não foi medido/reexecutado aqui**. |
| RNF03 | Hash bcrypt | ✅ | `authService.js` usa bcrypt com 10 rounds; teste de hash/senha incorreta executado em `authFlows.test.js`. |
| RNF04 | JWT em rotas protegidas | ⚠️ | 503 controlado sem secret confirmado (`authMiddleware.js:5-9`, teste `authFlows.test.js:152-163`), **mas** `authMiddleware.js:18-21` aceita qualquer `decoded` válido sem checar existência do usuário → token órfão continua operando em rotas de progresso. Login sem secret ainda lança exceção crua (`authService.js:46-50`). |
| RNF05 | Responsivo mobile-first | ⚠️ | Breakpoints presentes em `style.css`; nenhuma captura/emulação anexada. |
| RNF06 | Carregamento ≤3 s | ⚠️ | Baseline narrativa (0,5/2,0 s); nenhuma medição pós-V2 no repositório. |
| RNF07 | Upload ≤10MB, JPG/PNG | ⚠️ | `storage.js:10-12` (padrão 10 MB, `UPLOAD_MAX_BYTES=10485760` em `render.yaml:12-13`) e `progressRoutes.js:9` aplicam o limite. **Ressalva:** `imageValidation.js:5,16` aceita WEBP e o anuncia na mensagem — fora do critério literal. A afirmação antiga de "erro em inglês" **não se sustenta**: `:13-18` estão em português e `progressRoutes.js:22` normaliza `MulterError` para 400. |
| RNF08 | Sem IDs explícitos em URLs/botões | ❓ | Sem critério mensurável fornecido; não há como emitir juízo de aprovação. |

**Contagem RNF:** ✅ 2 · ⚠️ 5 · ❌ 0 · ⛔ 0 · ❓ 1.

---

## 5. Reavaliação dos 20 Achados (F-01 … F-20)

| ID | Critério de aceite | Status ATUAL | Evidência independente / motivo |
|---|---|:---:|---|
| F-01 | Nenhuma API de conteúdo devolve `correta` | ✅ | `contentModel.js:66-79` projeta `id, questoes_id, texto, ordem`; teste `contentFlows.test.js:172-173` (conjunto exato de chaves) executado nos 63. Varredura de `correta` em `Back/src`: só DDL/seed, cálculo interno (`diagnosticService.js`, `progressService.js:109`) e comentário. **Ressalva (não reprova o critério literal):** `acertou` em `/quiz/submit` é oráculo enumerável. |
| F-02 | Sem JWT_SECRET → 503 controlado; token órfão → 401 | ⚠️ | 503 **confirmado por execução** (`authFlows.test.js:152-163`, log `CRITICAL` + `statusCode:503`). **Token órfão → 401 NÃO atendido**: `authMiddleware.js:18-21` não consulta `userModel.findById`; `qualityFlows.test.js:132-133` só valida usuário inexistente em prática. Critério conjuntivo → reprovado em §8.7. |
| F-03 | `<aside.sidebar>` em 9 páginas com item ativo | ❌ | **Reprovado:** `injectSidebar(...)` presente em apenas 3/9 páginas (`aula.html:171`, `home.html:192`, `certificado.html:91`); guard `sidebar.js:90-91` exige `.dashboard-wrapper`, ausente nas outras 6. Ver REG-01 e REG-08 (link "Conquistas" sem handler). |
| F-04 | Onboarding exige pré-teste concluído | ⚠️ | Front OK (`introducao.js:70-77`, fail-closed no `catch :82-85`); backend **não**: `authController.js:40-49` e teste `qualityFlows.test.js:331-335` garantem o bypass. |
| F-05 | 9 páginas aplicam `theme=dark` | ⚠️ | `theme.js:1-6` aplica `html.dark` e está nas 9 páginas; `style.css` migrado para `html.dark` (0 ocorrências de `body.dark`). **Mas** `--bg-soft` é usado em `:1337` e nunca definido (cartão de auth transparente), cores fixas em `.diagnostic-page`/`.diagnostic-card` (`:2488-2489`) e `aula.html:64,99,112` ignoram o tema; toggle existe em 3/9. |
| F-06 | Etapa da aula persiste após reload | ✅ | Cadeia completa em `aula.js:119-148`: chave `tm_aula_<id>_<etapa>_done`, gravação em `:140-146`, restauração em `:123-138`, chamada em `:59` e `:307`. **Ressalva:** validado por código, não em DOM real; chaves sem escopo por usuário (N-06). |
| F-07 | Quiz operável por Tab/Enter/Escape com aria | ⚠️ | `aula.js:178-232` (`role=dialog`, `aria-modal`, foco inicial, focus trap, Escape, restauração) e `:234-277` (`radiogroup`, radios focáveis) + `style.css:1983-2001`. **Lacunas:** foco não vai para o 1º radio da questão seguinte (`:301-303`); `closeQuizModal()` não é chamado em `handleFinishAula`/catch (`:319-336`), deixando `overflow:hidden` se a API falhar; `role/aria-modal` não são removidos ao fechar. |
| F-08 | Certificado emitível/consultável pela UI | ❌ | **Reprovado:** `certificado.js:85-117` usa endpoints novos (`api.js:105-109`), mas divergência de elegibilidade (N-02) gera 400 no fluxo real; `innerHTML` não escapado em `:50,57,75`; flash do markup estático "bloqueado" em `certificado.html:72-81`. |
| F-09 | Blueprint declara `DIAGNOSTIC_QUESTIONS_FILE` | ✅ | `render.yaml:16-17` = `docs/diagnostic-questions.json`; arquivo existe em `Back/docs/diagnostic-questions.json`; resolução por `__dirname` em `diagnosticService.js:7,70-72` confere com `startCommand` (`render.yaml:8`). |
| F-10 | Síntese da matriz soma 18 | ❌ | **Reprovado:** `Matriz_Consolidada_de_Problemas.md:67-75` = 14 resolvidos + 3 parciais + 1 pendente + 1 não validado = **19**, com "Não validados = 1" órfão (há 18 PBs). |
| F-11 | Hash do README confere com arquivo real | ❌ | **Reprovado:** declarado `DE0E9AD7744A…` (`analise/matrizes/README.md:28`); real `C343BA823FB7EF9F8E7A7B75C3C85E5F42AD6D259B1A2E1AE18297D5E18E6DC3`. |
| F-12 | PB-08 reclassificado como parcial até pareamento | ❌ | **Reprovado:** matriz `:49` mantém **RESOLVIDO** e "Pendente apenas a coleta pré/pós pareada". |
| F-13 | Evidência do PB-01 corrigida (sem WAL/compensação) | ❌ | **Reprovado:** matriz `:42` ainda cita `db.withTransaction com WAL/txQueue` em `:140` e "compensação em `:179-183`". Código real: transação em `:142`, catch em `:180-182` apenas relança. |
| F-14 | Contagens de testes unificadas em 62 | ❌ | **Reprovado e agravado:** matriz `:42,52,58` diz 31/55 e `analise/protocolos/README.md:39` diz 60; a execução atual é **63/63**. Nem a auditoria (62) está sincronizada. |
| F-15 | Nenhum `innerHTML` com dado da API | ❌ | **Reprovado:** `praticas.js:114,117,120` interpola `etapa.titulo`/`etapa.texto_instrucao` sem escape; `certificado.js:26,50,57,75` interpola `codigo`/`cargaHoraria` sem escape. Agravante: consumidores usam `window.tmEscapeHtml \|\| identity` (ex.: `aula.js:254`), que degrada silenciosamente se `api.js` falhar. |
| F-16 | Swagger com paths documentados | ❌ | **Reprovado:** `swagger.js:32` aponta `./src/routes/*.js`, mas 0 anotações `@openapi` e `specs.paths` com **0 chaves** (medido com `node -e`). |
| F-17 | `updateSummaries`/`migrateUploads` funcionais | ❌ | **Reprovado:** `updateSummaries.js:115` executar `UPDATE aulas SET resumo = ?`, mas `database.js:151-162` não tem coluna `resumo`; `migrateUploads.js:21-28` classifica referências `/api/progress/…` como `missing`. |
| F-18 | Nenhum nome/denominador hardcoded | ❌ | **Reprovado:** `aula.html:31,33` e `certificado.html:34,36` mantêm "Matheus"/"M"; `home.html:79,91` e `:103` mantêm "de 14"/"de 16"/"de 4"; `dashboard.js:70-75` tem fallback com descrições antigas; `sidebar.js:182` fixa `TOTAL_AULAS = 14` contra 12 reais. |
| F-19 | Foco gerenciado em modais e review | ❌ | **Reprovado:** `dashboard.js:371-383` (`closeModal()` não restaura foco); `pre-teste.html:30` `<h2 id="diagnostic-review-title">` sem `tabindex="-1"` → `pre-teste.js:112` `focus()` é no-op; quiz sem reposicionamento de foco (F-07). |
| F-20 | PWA com ícones corretos e service worker | ❌ | **Reprovado:** `manifest.json:10-20` declara 192/512 apontando para o mesmo `img/favicon.png` (1024×1024) e zero ocorrências de `serviceWorker` em `Front/public`. |

**Contagem F:** ✅ 3 (F-01, F-06, F-09) · ⚠️ 4 (F-02, F-04, F-05, F-07) · ❌ 13 · ⛔ 0 · ❓ 0.

---

## 6. Testes dos fluxos críticos verificáveis por código e execução local (não participantes)

| # | Fluxo | Resultado | Evidência obtida / por que não é ✅ total |
|---|---|:---:|---|
| 1 | **Gabarito não vaza** | ✅ | Projeção pública em `contentModel.js:71`, teste `contentFlows.test.js:172-173` executado, varredura de `correta` em `Back/src` sem saída em resposta HTTP. **Ressalva:** oráculo via `acertou` (`progressService.js:112-115`) — documentar como risco aceito ou corrigir. |
| 2 | **503 sem JWT_SECRET** | ✅ | Log da própria execução: `CRITICAL: JWT_SECRET não está definido` + `statusCode:503` em `GET /api/content/modulos`; teste `authFlows.test.js:152-163` aprovado na suíte 63/63. **Ressalva:** login sem secret e startup continuam inconsistentes (D-02). |
| 3 | **Onboarding gate** | ⚠️ | Front barra (`introducao.js:70-77`, fail-closed em `:82-85`); backend **não** (`authController.js:40-49`), com teste que afirma o bypass em `qualityFlows.test.js:331-335`. Gate de **conteúdo** sim é real (403 em `contentService.js:21-27`). |
| 4 | **Certificado emitir/consultar/2ª emissão** | ❌ | Backend isolado: 201 → 200 (consulta) → 200 com `jaEmitido:true` (`qualityFlows.test.js:245-257`, executado) **somente após `UPDATE` manual em `:244`**. Fluxo do usuário: UI mostra "Certificado disponível" (`certificado.js:97-102`) e o servidor responde 400 (`progressService.js:201-209`) → **reprovado de ponta a ponta**. |
| 5 | **Quiz por teclado** | ⚠️ | Código: `role=dialog`/`aria-modal`/focus trap/Escape (`aula.js:178-232`), radios 1px/opacity 0 com `:focus-within` (`style.css:1983-2001`). **Não executado em navegador**; lacunas de foco documentadas em F-07. |
| 6 | **Persistência de etapas** | ⚠️ | Cadeia `localStorage` completa em `aula.js:119-148` e restaurada em `:59`. Reload **não executado em DOM**; chaves sem escopo por usuário e sem limpeza; `resumo`/`quiz` não sobem ao servidor. |
| 7 | **Dark mode** | ⚠️ | `theme.js:1-6` + `html.dark` em todo o CSS; 9/9 páginas incluem o script; toggle funcional em 3/9. **Defeito real:** `--bg-soft` indefinido em `style.css:1337` e cores fixas em `:2470,2488-2489` + inline em `aula.html:64,99,112` → "ilhas claras" no tema escuro. |
| 8 | **Sidebar** | ❌ | 3/9 páginas (`aula`, `home`, `certificado`); link "Conquistas" (`sidebar.js:98`) aponta `home.html?panel=conquistas`, mas `dashboard.js` não lê `location.search` → destino inerte; item "Aulas" duplica "Jornada". Ver REG-01. |

**Contagem fluxos críticos:** ✅ 2 · ⚠️ 4 · ❌ 2 · ⛔ 0 · ❓ 0.

---

## 7. Regressões e incompatibilidades introduzidas pelo trabalho prévio

### REG-01 — REGRESSÃO CONFIRMADA: sobrescrita do `<h1>Sala de Aula</h1>` ⚠️ ALTA

**Cadeia verificada nesta sessão (independente do agente 03):**

1. `Front/public/aula.html:24` define `<h1 class="dash-greeting-title">Sala de Aula</h1>`.
2. `Front/public/script/sidebar.js:46-49` (`hydrateHeaderUser`) trocou a condição original `includes('Matheus')` por `if (greetingTitle && user.nome)` e grava **qualquer** `.dash-greeting-title` com `Olá, <primeiro nome>!`.
3. `aula.html:171` chama `injectSidebar('aulas')` **em script inline síncrono** (após `sidebar.js` na ordem `:168-171`), que executa `hydrateHeaderUser()` em `sidebar.js:58` **antes** do `DOMContentLoaded`.
4. Depois, `aula.js:29` (registrado antes, mas disparado no `DOMContentLoaded`) chama `renderAula()` → `aula.js:73-76` **sobrescreve o mesmo elemento** com `aula.modulo_titulo || 'Módulo'`.

**Resultado líquido:** o texto "Sala de Aula" nunca sobrevive — é substituído duas vezes na mesma carga. Há ainda **dois `<h1>`** na página (`aula.html:24` e `:70`), agravando PB-02. **Classificação: REGRESSÃO ALTA, não aceita.** Correção mínima: limitar `hydrateHeaderUser` a títulos que começam com "Olá" (ou usar `data-greeting`) **e** impedir que `renderAula` reescreva o cabeçalho global, mantendo a identidade da página.

### Demais regressões (confirmadas por código)

| ID | Regressão | Evidência | Severidade |
|---|---|---|:---:|
| REG-02 | Baseline de cobertura alterado de 92,21% para **92,09%** pela inclusão de 3 arquivos em `jest.config.js:9-28`; hoje passa, mas margem menor | Medição `npm run test:coverage` nesta sessão | Média |
| REG-03 | "Front check" do CI é apenas `node --check` (`.github/workflows/backend-tests.yml:29-34`); `Front/package.json:8` mantém `npm test` que falha sempre | Leitura + execução (exit 0 só de sintaxe) | Média |
| REG-04 | Bloco `disk` removido do `render.yaml`; `/uploads` em `server.js:54` passa a apontar para diretório efêmero | `render.yaml` (sem `disk`) × `storage.js:5-9` | Baixa |
| REG-05 | Checagem e criação de certificado fora da mesma transação (`progressService.js:186,214`) → duas POSTs concorrentes podem virar 500 em vez de 200 idempotente | Leitura; `UNIQUE(usuario_id)` evita duplicata, mas não a corrida | Baixa |
| REG-06 | Código de certificado previsível: `TM-${userId}-${Date.now().toString(36).toUpperCase()}` (`progressService.js:212`) | Leitura | Baixa |
| REG-07 | `--bg-soft` usado em `style.css:1337` e **nunca definido** → `html.dark .auth-card` fica sem fundo | Grep: 1 uso, 0 definições | Média |
| REG-08 | Link "Conquistas" da sidebar (`sidebar.js:98`) sem handler de `?panel=conquistas` no front | Grep de `URLSearchParams` em `dashboard.js`: ausente | Média |
| REG-09 | **Divergência de elegibilidade do certificado (N-02):** UI usa `onboarding_concluido` (`certificado.js:98`), backend exige `progresso_modulo` 100% (`progressService.js:201-204`); onboarding só atualiza `usuarios` (`userModel.js:40-47`) | Leitura + teste com `UPDATE` manual em `qualityFlows.test.js:244` | **ALTA** |
| REG-10 | Fallback de escape `window.tmEscapeHtml \|\| identity` (`aula.js:254`, `dashboard.js:173,459`, `pre-teste.js:94`) degrada para identidade se `api.js` não carregar | Leitura | Média |

**Conclusão sobre regressões:** a alegação do agente 03 (REG-01) é **confirmada e agravada** — há duas sobrescritas, não uma. Nenhuma correção prévia removeu REG-01, REG-07, REG-08, REG-09 ou REG-10.

---

## 8. Reprovações explícitas (entregas que NÃO atendem aos critérios)

| # | Entrega reprovada | Critério não atendido | Motivo objetivo |
|---|---|---|---|
| 1 | **Certificado como entrega funcional** (RF15 / F-08) | Emitível/consultável pela UI | UI anuncia disponibilidade que o backend não honra (REG-09); emissão real depende de `UPDATE` manual no teste. Não homologar. |
| 2 | **Sidebar "global"** (F-03 / P-05) | `<aside.sidebar>` em 9 páginas com item ativo | Apenas 3/9; link "Conquistas" inerte; regressão REG-01 destrói o cabeçalho da aula. Não homologar. |
| 3 | **PB-08 como RESOLVIDO** (F-12 / PB-08) | Pareamento pré/pós gravado | Coleta pareada inexistente; reclassificar como PARCIAL. Não homologar o status. |
| 4 | **Documentação canônica** (F-10…F-14, PB-15, PB-18) | Síntese 18, hash correto, contagens, WAL, tree limpa | 19 na síntese, hash divergente, 31/55/60/62 vs 63, WAL/compensação inexistentes, 21 arquivos sujos. Não homologar. |
| 5 | **Segurança de XSS no front** (F-15) | Nenhum `innerHTML` com dado da API | `praticas.js:117,120` e `certificado.js:50,57,75` seguem sem escape; fallback degrada para identidade. Não homologar. |
| 6 | **Autenticação completa** (F-02 / RNF04) | Token órfão → 401 | Middleware não valida existência do usuário; teste não cobre o caso. Parcial não conta como 503 + 401. |
| 7 | **Gate de onboarding como "obrigatório"** (F-04 / RF03 / PB-04) | Impossível concluir sem pré-teste | Bypass via API está **coberto por teste positivo** (`qualityFlows.test.js:331-335`). Não homologar a afirmação documental. |
| 8 | **Player de vídeo** (RF06) | Player + resumo funcionais | 12/12 aulas sem `url_video`; caminho do player nunca exercitado em dados reais. Não homologar. |
| 9 | **Swagger / scripts / PWA** (F-16, F-17, F-20) | paths documentados, scripts funcionais, ícones + SW | 0 paths, SQL inválido, 0 referências a service worker. Não homologar. |
| 10 | **Acessibilidade e foco** (PB-02, F-07, F-19) | Sem armadilha de foco e foco gerenciado | Dois `<h1>`, `closeModal()` sem restauração, `<h2>` sem `tabindex`, foco não reposicionado no quiz. Não homologar sem teste em navegador. |
| 11 | **PB-09 / PB-07 / TC-22 / TC-23** | N≥8 sessões, QH > +0,80, pareamento | ⛔ bloqueado por participantes — nenhuma linha de código pode aprovar. |

> Regra aplicada: **parcial nunca conta como concluído** (regra 2 do checklist original). Os itens ⚠️ acima não entram no percentual de homologação.

---

## 9. Classificação dos casos TC-14 … TC-23

> **Não marquei nenhum TC como aprovado sem evidência de execução nesta sessão.** A coluna "Situação" distingue o que foi efetivamente medido do que apenas existe no código.

| TC | Descrição | Classificação | Situação / evidência |
|---|---|---|---|
| TC-14 | Anomalias multipart / zero órfãos | **EXECUTÁVEL LOCALMENTE** | ⚠️ Parcial: testes de payload inválido e transação executam (63/63), mas **nenhuma asserção de "zero órfãos em 100% dos testes"** e a evidência documental cita WAL inexistente. Falta teste explícito de reconciliação pós-falha. |
| TC-15 | Lighthouse ≥90 e contraste | **DEPENDENTE DE NAVEGADOR/ARTEFATO** | ❓ Sem JSON/HTML de Lighthouse no repositório; contraste não recalculado nesta sessão. |
| TC-16 | Tablet sem sobreposição, alvos 48px, <5 min | **DEPENDENTE DE NAVEGADOR/ARTEFATO** | ⚠️ CSS confere, mas sem emulador/screenshot e sem cronômetro de tarefa. |
| TC-17 | 1º clique <10 s no Módulo 1 | **DEPENDENTE DE PARTICIPANTES** | ⛔ Não executado; medir primeiro clique exige usuário real em sessão cronometrada. |
| TC-18 | Modal de sucesso com foco e protocolo | **DEPENDENTE DE NAVEGADOR/ARTEFATO** | ⚠️ Código de protocolo/dialog existe (`praticas.js:216-269`), mas retenção de foco e "fecha só por ação" não foram executados. |
| TC-19 | Novo perfil sem conclusão indevida | **EXECUTÁVEL LOCALMENTE** | ✅ **Aprovado com evidência:** `qualityFlows.test.js:200` e `:288-329` executados e aprovados na suíte 63/63; `userModel.js:22-37` confirma estado inicial `pendente/0`. |
| TC-20 | Preservação após cold restart | **DEPENDENTE DE NAVEGADOR/ARTEFATO** (ambiente Render) | ⚠️ Narrativo; sem log bruto de restart nem acesso ao serviço nesta sessão. |
| TC-21 | Cobertura ≥80% nos fluxos críticos | **EXECUTÁVEL LOCALMENTE** | ✅ **Aprovado com evidência:** 92,09% statements / 82,48% branches / 63/63 medidos agora. Ressalva: número documentado (92,21%/62) está defasado (F-14). |
| TC-22 | Pré/pós pareado e cálculo de ganho | **DEPENDENTE DE PARTICIPANTES** | ⛔ Não executado; sem pós-teste e sem Teste T. |
| TC-23 | N≥8 sessões de usabilidade | **DEPENDENTE DE PARTICIPANTES** | ⛔ Não executado; protocolo e CSV vazios. |

**Contagem:** EXECUTÁVEL LOCALMENTE **3** (TC-14, TC-19, TC-21) · DEPENDENTE DE NAVEGADOR/ARTEFATO **4** (TC-15, TC-16, TC-18, TC-20) · DEPENDENTE DE PARTICIPANTES **3** (TC-17, TC-22, TC-23).
**Aprovados com evidência:** apenas **TC-19** e **TC-21**.

---

## 10. Checklist de homologação final — o que falta para aprovar

### 10.1 Bloqueantes (não liberar homologação sem todos)

- [ ] **H-01 — REG-01/REG-09:** preservar `<h1>Sala de Aula</h1>` em `aula.html` (limitar `hydrateHeaderUser` e `renderAula`) **e** alinhar elegibilidade do certificado (fazer onboarding marcar `progresso_modulo` do intro como `concluido/100` **ou** fazer `emitirCertificado` usar a mesma regra de `moduleComplete`). Remover `UPDATE` manual do teste `qualityFlows.test.js:244` e validar 201 → 200 → 200 idempotente **sem** update.
- [ ] **H-02 — F-15/REG-10:** escapar `praticas.js:117,120` e `certificado.js:50,57,75`; trocar o fallback `|| identity` por fail-closed; validar `mod.cor` com allowlist (`dashboard.js:591`) e `item.id` (`dashboard.js:453`). Incluir fixture XSS em teste de front.
- [ ] **H-03 — F-02/RNF04:** checar existência do usuário no `authMiddleware` (ou exigir `requireActiveUserId` em todas as rotas de progresso) com teste de token órfão → 401. Decidir fail-fast de `JWT_SECRET` no startup e alinhar login sem secret.
- [ ] **H-04 — F-04/RF03:** mover o gate do pré-teste para o servidor em `authController.completeOnboarding` e **inverter** o teste `qualityFlows.test.js:331-335` (de 200 para 403 sem diagnóstico concluído).
- [ ] **H-05 — Documentação (F-10…F-14, PB-18):** síntese da matriz = 18; hash `C343BA82…`; PB-08 → PARCIAL; remover WAL/txQueue/compensação; unificar contagens em **63/63 e 92,09%**; consolidar os 21 arquivos em commits temáticos e limpar a tree.
- [ ] **H-06 — F-03/F-05:** sidebar nas 9 páginas (ou redefinir escopo e corrigir a documentação), corrigir link "Conquistas", definir `--bg-soft` e substituir cores fixas; levar `theme.js` para `404.html` se entrar no escopo.

### 10.2 Condicionantes de evidência (homologar só com artefato anexado)

- [ ] **H-07 — TC-15/TC-16/TC-17/TC-18:** anexar Lighthouse ≥90 por página, capturas em 768/800/834/1024 px, medição de alvos 48px, cronômetro de <5 min e de 1º clique <10 s, e gravação do modal com retenção de foco.
- [ ] **H-08 — TC-19/TC-20:** anexar log bruto do restart no Render (BLOB íntegro antes/depois) e manter o teste de novo perfil.
- [ ] **H-09 — RF06/RF11/RF14:** fornecer as 12 URLs de vídeo (ou documentar o placeholder como limitation aceita), mover links do Drive para a API e expor `data_inicio` no progresso.
- [ ] **H-10 — F-16/F-17/F-20/F-19:** anotações `@openapi` reais; corrigir `UPDATE aulas SET resumo` e a classificação de `/api/progress/...`; ícones PWA 192/512 + service worker; foco no review do pré-teste e no `closeModal()` do dashboard.

### 10.3 Bloqueados externos (homologação condicionada a campo)

- [ ] **H-11 — PB-09/TC-23:** N≥8 sessões gravadas com consentimento e anonimização.
- [ ] **H-12 — PB-07/PB-08/TC-22:** questionário UEQ-S V2 (QH > +0,80) e pré/pós pareado com Teste T.
- [ ] **H-13 — TC-14:** asserção explícita de zero órfãos após falha multipart (executável localmente, ainda ausente).

### 10.4 Critério de corte sugerido

Homologação somente quando: **0 reprovações H-01…H-06**, **100% dos itens ✅ com evidência anexada nos H-07…H-10** e **H-11/H-12 concluídos ou formalmente reescopados com aceite registrado**. Itens ⚠️ **não** contam como aprovados.

---

## 11. Resumo final

### 11.1 Contagens consolidadas

| Conjunto | ✅ | ⚠️ | ❌ | ⛔ | ❓ | Total |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| PB-01…PB-18 | 5 | 11 | 1 | 1 | 0 | 18 |
| RF01…RF15 | 8 | 5 | 2 | 0 | 0 | 15 |
| RNF01…RNF08 | 2 | 5 | 0 | 0 | 1 | 8 |
| F-01…F-20 | 3 | 4 | 13 | 0 | 0 | 20 |
| Fluxos críticos | 2 | 4 | 2 | 0 | 0 | 8 |
| TC-14…TC-23 (classificação) | 2 aprovados* | 4** | 0 | 3 | 1 | 10 |

\* TC-19 e TC-21 aprovados com evidência de execução nesta sessão.
\** TC-14, TC-16, TC-18 e TC-20 são parciais; os 3 ⛔ são TC-17, TC-22 e TC-23 (participantes); TC-15 é ❓ (sem artefato).
**Total dos 61 critérios do checklist original: ✅ 18 · ⚠️ 25 · ❌ 16 · ⛔ 1 · ❓ 1.**

### 11.2 Aprovados (evidência própria)

- **PB-06, PB-12, PB-13, PB-14, PB-17**; **RF01, RF02, RF04, RF05, RF09, RF10, RF12, RF13**; **RNF01, RNF03**; **F-01, F-06, F-09**; fluxos **gabarito** e **503 sem JWT_SECRET**; **TC-19** e **TC-21**.

### 11.3 Reprovados (16 critérios + 11 entregas)

- **PB-18** (tree suja).
- **RF06, RF15**.
- **F-03, F-08, F-10, F-11, F-12, F-13, F-14, F-15, F-16, F-17, F-18, F-19, F-20** (13 itens).
- Fluxos **certificado ponta a ponta** e **sidebar**.
- Entregas reprovadas nominalmente na §8: certificado, sidebar, PB-08/RESOLVIDO, documentação canônica, XSS, autenticação (token órfão), gate de onboarding, player de vídeo, Swagger/scripts/PWA, acessibilidade/foco, e pesquisas com participantes.

### 11.4 Bloqueados

- **PB-09** e **TC-23** (N≥8 sessões); **TC-17** e **TC-22** (participantes); **TC-15/TC-16/TC-18/TC-20** (navegador/artefato/Render); **TC-14** depende apenas de novo teste local, portanto **não é bloqueio externo**.
- **RNF08** permanece ❓ por ausência de critério mensurável — deve ser reescrito ou removido do checklist antes da homologação.

### 11.5 As 5 principais reprovações

1. **Certificado inutilizável na ponta do usuário (REG-09 / RF15 / F-08 — ALTA).** UI oferece emissão com base em `onboarding_concluido`; backend exige `progresso_modulo` 100% e o teste só passa com `UPDATE` manual (`qualityFlows.test.js:244`). É a entrega mais visível e a mais quebrada.
2. **REG-01 + F-03 (ALTA).** `hydrateHeaderUser` (`sidebar.js:46-49`) e `renderAula` (`aula.js:73-76`) sobrescrevem duas vezes o `<h1>Sala de Aula</h1>` de `aula.html:24`; a sidebar cobre só 3/9 páginas e o link "Conquistas" é inerte.
3. **Documentação canônica falsa (F-10…F-14 + PB-18).** 19 em vez de 18, hash `DE0E9AD7…` vs `C343BA82…`, PB-08 marcado RESOLVIDO sem pareamento, WAL/compensação inexistentes, contagens 31/55/60/62 contra 63 reais e working tree com 21 alterações não commitadas.
4. **XSS residual e fallback de escape inseguro (F-15 / REG-10 — ALTA).** `praticas.js:117,120`, `certificado.js:50,57,75` e `window.tmEscapeHtml || identity`; `mod.cor` injetado em atributo `style`.
5. **Gate de onboarding e token órfão (F-04 / F-02 — ALTA/MÉDIA).** Bypass server-side não apenas presente, mas **testado como comportamento esperado** (`qualityFlows.test.js:331-335`); `authMiddleware.js:18-21` não valida existência do usuário, descumprindo a segunda metade do F-02.

### 11.6 Veredito

**NÃO HOMOLOGAR.** A evolução prévia é real e verificável nos eixos de segurança de backend (gabarito, 503, BLOB, Blueprint) e a suíte está saudável (63/63, 92,09%), mas **nenhuma das frentes de interface (sidebar, certificado, dark mode, quiz/a11y) nem a frente documental atinge o critério de aceite completo**. Os 18 ✅ não compensam os 16 ❌ e os 11 bloqueios de evidência/campo. Recomenda-se seguir a ordem H-01 → H-02 → H-03 → H-04 → H-05 antes de qualquer nova rodada com participantes.

---

**Arquivos alterados por este agente:** apenas `analise/esteira_implementacao/agentes/AGENTE_09_CHECKLIST.md`.
**Nenhum código-fonte, matriz, documento original ou workflow foi modificado. Nenhum commit realizado.**
