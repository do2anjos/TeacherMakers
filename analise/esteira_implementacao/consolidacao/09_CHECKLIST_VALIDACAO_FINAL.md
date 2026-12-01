# 09 — Checklist de Homologação Final (ONDA 7)

**Agente:** A09 (checklist/aceitação) · **Data:** 28/11/2026 · **Modo:** somente leitura — nenhum código, teste, configuração, auditoria original ou workflow alterado; nenhum commit/push/reset/checkout.

**Raiz:** `C:\Users\Matheus Pinheiro\OneDrive - Am Tech\Área de Trabalho\TeacherMakers`
**HEAD observado:** `9ff22eb96f0857865df0d4a7d7a46ba0a6942162` · `git status --porcelain` = **43 entradas** (39 ` M` + 4 `??`).
**Documento reavaliado:** `analise/auditoria_implementacao/09_CHECKLIST_VALIDACAO.md` (snapshot @ `9ff22eb`, baseline **63/63**) — preservado, não sobrescrito.
**Este checklist usa os números FINAIS da esteira: Backend 78/78 · Frontend 10/10 (88/88, 0 falhas).**

**Fontes confrontadas (lidas na íntegra):**
- `agentes/AGENTE_09_CHECKLIST.md` (reavaliação independente A09, baseline 63/63);
- `agentes/AGENTE_10_CODE_REVIEW_FINAL.md`, `agentes/AGENTE_11_VALIDACAO_FINAL.md` (parecer final), `agentes/AGENTE_12_CORRECAO_FINAL.md`;
- `consolidacao/02_MATRIZ_RASTREABILIDADE_ATUALIZADA.md` (status final IV/INV/PI/NI/II/BL/ND);
- `evidencias/VALIDACAO_FINAL.txt`, `evidencias/CORRECAO_FINAL.txt`;
- auditoria original 09, `Docs/Elicitacao_Requisitos.md`, `analise/matrizes/Matriz_Consolidada_de_Problemas.md`, `analise/matrizes/README.md`;
- leitura direta do working tree com numeração de linha (sidebar/theme, matriz canônica, `pre-teste.html`, `dashboard.js`, `sidebar.js`, `manifest.json`, scripts utilitários, anotações `@openapi`).

---

## 1. Metodologia, regras de marcação e legenda

### 1.1 Regras aplicadas (idênticas às do checklist original, reforçadas)

1. **Não marcar ✅ sem evidência anexada** — log, JSON, screenshot, commit, output de comando ou leitura `arquivo:linha` do working tree final. Declaração de matriz ou de relatório **não** é comprovação.
2. **Parcial nunca conta como concluído.** Todo item ⚠️ fica fora do cômputo de homologação, mesmo com código implementado.
3. **Itens dependentes de participantes, navegador/artefato ou deploy ficam ⛔/❓ com o motivo explícito.** Nenhum deles é promovido por inferência de código.
4. **Um único status por critério** (status limitante), sem dupla contagem, em conformidade com `consolidacao/02_MATRIZ_RASTREABILIDADE_ATUALIZADA.md` §0.
5. Nenhum número de teste, medição ou artefato foi inventado; onde a evidência é histórica e não reexecutada nesta esteira, isso está declarado.

### 1.2 Legenda

| Símbolo | Significado |
|:---:|---|
| ✅ | Atendido com evidência de execução/código + teste ou artefato anexado |
| ⚠️ | Parcial — implementado, mas critério incompleto ou sem evidência de ponta a ponta; **não conta como concluído** |
| ❌ | Não atendido / reprovado (inclusive afirmação documental falsa) |
| ⛔ | Bloqueado — depende de participantes/campo/deploy; nenhuma linha de código muda o status |
| ❓ | Não verificável com critério mensurável ou artefato disponível |

### 1.3 Evidência de execução final (reexecutada por A11/A12, não reemitida aqui)

| Evidência | Resultado | Artefato |
|---|---|---|
| Back `npm test -- --silent` (`NODE_ENV=test`, `JWT_SECRET=ci-test-secret`) | **6/6 suítes, 78/78 testes, 0 falhas, EXIT=0** | `evidencias/VALIDACAO_FINAL.txt:6-12`; `evidencias/CORRECAO_FINAL.txt:200-204` |
| Back `npm run test:coverage` | **93,65% stmts / 85,57% branches / 97,5% funcs / 95,34% lines; 8/8 limiares** | `VALIDACAO_FINAL.txt:19-38`; `CORRECAO_FINAL.txt:212-240` |
| Front `npm test --prefix Front` (jsdom) | **10/10 testes, 0 falhas, EXIT=0** (a–j) | `VALIDACAO_FINAL.txt:40-53`; `CORRECAO_FINAL.txt:247-271` |
| `node --check` (11 scripts + `dom.test.js`) | **12/12 OK** | `CORRECAO_FINAL.txt:278-292` |
| `npm audit --omit=dev --audit-level=high` | **0 em Back e 0 em Front** | `VALIDACAO_FINAL.txt:60-64`; `CORRECAO_FINAL.txt:242-245,273-276` |
| Parse `js-yaml` do CI | **10 steps**, `working-directory` explícitos por pacote | `CORRECAO_FINAL.txt:294-317`; `AGENTE_11...:99-103` |
| Correções A12 / P0 | **3/3 correções fechadas; 4/4 P0 fechados** | `AGENTE_11...:80-116` |

**Limitações declaradas:** nenhum navegador, Lighthouse, leitor de tela, emulador de tablet, cronômetro com participante, deploy no Render ou restart em produção foi executado/anexado nesta esteira. Nenhum dado foi simulado.

---

## 2. Reavaliação final — Problemas Consolidados (PB-01 … PB-18)

| ID | Critério de aceite | Status FINAL | Evidência (`arquivo:linha`, teste ou artefato) |
|---|---|:---:|---|
| PB-01 | 100% de recusa de payloads anômalos; zero órfãos em 100% dos testes | ❌ | Núcleo real: `Back/src/services/progressService.js:142-183` (`db.withTransaction`, `catch` só relança), `Back/src/config/database.js:84-101` (`BEGIN IMMEDIATE`/`COMMIT`/`ROLLBACK`, sem WAL/txQueue), `server.js:129-133`; rollback e reconciliação exercitados em `qualityFlows.test.js:87,98,123,149,173` (78/78). **Reprovado:** `analise/matrizes/Matriz_Consolidada_de_Problemas.md:42` afirma WAL/txQueue e compensação que não existem (F-13), e não há asserção de "zero órfãos em 100% dos testes" (H-13). Status limitante II em `consolidacao/02_...:36`. |
| PB-02 | Lighthouse ≥90; contraste ≥4,5:1; teclado sem armadilha | ⚠️ | Segundo `<h1>` virou `<h2>` (`Front/public/aula.html:70`), modal do quiz com `role=dialog`/`aria-modal`/focus trap (`aula.js:222-270`), testes `dom.test.js:127,204` e API `contentFlows.test.js:161-175`. **Sem JSON/HTML de Lighthouse, contraste recalculado ou prova de foco em navegador real** (A11 §4.2/§4.3). PI em `02_...:37`. |
| PB-03 | Sem sobreposição; campos 100%; alvos ≥48px; tarefa <5 min | ⚠️ | `Front/public/style.css:165,2480-2485` (`@media 768–1024px`, alvos ≥48px). Sem captura/emulador anexado e sem tempo de tarefa medido na esteira; validação apenas narrativa em `Matriz_Consolidada_de_Problemas.md:44`. PI em `02_...:38`. |
| PB-04 | 100% dos novos usuários clicam no Módulo 1 em <10 s | ⚠️ | `Back/src/services/contentService.js:121-125,131-138` (`isCurrent`, `acesso`) e `Front/public/script/dashboard.js:601-608` (badge "Comece por Aqui"); testes `qualityFlows.test.js:200`, `contentFlows.test.js:62,81,90`. Nenhum teste cronometrado de primeiro clique. INV em `02_...:39`. |
| PB-05 | Modal centralizado, foco retido, protocolo/data, fecha só por ação | ⚠️ | `Front/public/script/praticas.js:244-298` (`showSuccessModal`, `dialog.showModal()`, foco no botão em `:297`), protocolo persistido validado em `qualityFlows.test.js:123`. Retenção de foco e "fecha só por ação" **não executados em navegador**. INV em `02_...:40`. |
| PB-06 | 0% de conclusão indevida da introdução em novos perfis | ✅ | `Back/src/models/userModel.js:22-37` (1º módulo `available`, demais `locked`); `authController.js:64-69`; testes `qualityFlows.test.js:200`, `authFlows.test.js:80,204` aprovados na suíte **78/78**. IV em `02_...:41`. |
| PB-07 | QH UEQ-S > +0,80 e catálogo pedagógico validado | ⚠️ | Catálogo em `Back/src/config/achievements.js:5-30` validado por `achievementsCatalog.test.js:10,20,27,34,40` (78/78). **Nenhuma resposta UEQ-S V2 coletada**; meta QH > +0,80 não medida. Depende de participantes. PI em `02_...:42`. |
| PB-08 | Respostas pareadas gravadas; pré-teste obrigatório antes da Aula 1 | ❌ | Mecanismo real: `contentService.js:7,21-27`, `authController.js:62-69` (403 `DIAGNOSTIC_REQUIRED`), `render.yaml:14-17`, `introducao.js:71-76`; testes `contentFlows.test.js:99`, `authFlows.test.js:160,186,204`. **Reprovado:** `Matriz_Consolidada_de_Problemas.md:49` mantém **RESOLVIDO** e `Docs/API_Documentation.md:131` contradiz o gate (A10-M2); coleta pré/pós pareada inexistente. II em `02_...:43`. |
| PB-09 | N≥8 sessões gravadas, >90% conclusão, <5 min, 1º clique <10 s | ⛔ | `analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2.md` e `..._template.csv` sem dados preenchidos; nenhuma sessão/gravação localizada. **Bloqueado por participantes** — nenhuma alteração de código aprova este item. BL em `02_...:44`. |
| PB-10 | 100% de dados/fotos preservados após cold restart | ⚠️ | BLOB real em `progressService.js:136-157`, `progressController.js:7-24`, `config/storage.js:19-24`, `render.yaml:1-27` (sem bloco `disk`); testes `qualityFlows.test.js:123,149,173,412`. **Sem log bruto de restart no repositório**; narrativa em `Matriz_Consolidada_de_Problemas.md:51` não reexecutada; deploy no Render não validado (A11 §4.2). INV em `02_...:45`. |
| PB-11 | ≥80% de cobertura nos fluxos críticos; 100% dos testes aprovados | ⚠️ | Medido: **78/78, 93,65% stmts / 85,57% branches, 8/8 limiares** (`VALIDACAO_FINAL.txt:21-38`). **Parcial:** `Back/jest.config.js:9-27` instrumenta 8 arquivos; `progressService.js`/`progressModel.js` ficam de fora (A10-M6) e a documentação canônica ainda diz 31/55/60 (F-14). INV em `02_...:46`. |
| PB-12 | Logs JSON com status, duração, correlação e exceções | ✅ | `Back/src/config/logger.js:6-20`; `server.js:56-79` (`http_request` com `requestId`, duração e caminho sem query); `errorHandler.js:19-33`; teste `diagnosticStability.test.js:68`. Logs reais em `CORRECAO_FINAL.txt:22-192` (ex.: `requestId":"30ecd38b-…"`, `statusCode:403`). IV em `02_...:47`. |
| PB-13 | Caminhos corrigidos; proteção anti-sobrescrita da matriz | ✅ | `scripts/analysis/create_excel_matrix.py:18-25,202-203` (`--dry-run`/`--force`, bloqueio de sobrescrita) conferido no working tree; `--dry-run` 17/17 registado em `evidencias/SCRIPTS_DRYRUN.txt` (artefato histórico, **não reexecutado na ONDA 7**). IV em `02_...:48`. |
| PB-14 | Equivalência comprovada; diretórios legados removidos | ✅ | `Back/tests/legacy` e `Back/tests/manual` inexistentes (`Test-Path=False`); `git ls-files` + **6 suítes ativas, 78/78** (`VALIDACAO_FINAL.txt:8-9`). IV em `02_...:49`. |
| PB-15 | Fonte canônica declarada; hashes catalogados | ⚠️ | `analise/matrizes/README.md:3,28-29` declara `analise/matrizes/` como canônica, **mas `:28` registra `DE0E9AD7…` e o hash real é `C343BA82…`** (F-11, não corrigido); data 24/11 no README vs 25/11 no arquivo. Ressalva em `02_...:50`. |
| PB-16 | Workflow versionado e executado no remoto | ⚠️ | `.github/workflows/backend-tests.yml:1-7,24-43,57-66` versionado e ampliado; parse `js-yaml` = 10 steps (`CORRECAO_FINAL.txt:294-317`). **Sem log de check-run remoto anexado**; GitHub Actions não executado nesta máquina. INV em `02_...:51`. |
| PB-17 | 0 vulnerabilidades high em produção | ✅ | `npm audit --omit=dev --audit-level=high` reexecutado: **found 0 vulnerabilities** em Back e Front (`VALIDACAO_FINAL.txt:60-64`); steps explícitos em `.github/workflows/backend-tests.yml:38-43`. IV em `02_...:52`. |
| PB-18 | Working tree limpo e commits temáticos | ❌ | **Reprovado:** `git status --porcelain` = **43 entradas** (39 ` M` + 4 `??`: `Front/tests/`, `analise/auditoria_implementacao/`, `analise/esteira_implementacao/`, `opencode.json`) — `VALIDACAO_FINAL.txt:66-72`; `Matriz_Consolidada_de_Problemas.md:59` afirma "totalmente consolidado e limpo"; 0 commits. NI em `02_...:53`. |

**Contagem PB-01…PB-18:** ✅ **5** (PB-06, 12, 13, 14, 17) · ⚠️ **9** (PB-02, 03, 04, 05, 07, 10, 11, 15, 16) · ❌ **3** (PB-01, 08, 18) · ⛔ **1** (PB-09) · ❓ **0** — total **18**.

---

## 3. Reavaliação final — Requisitos Funcionais (RF01 … RF15)

| ID | Critério | Status FINAL | Evidência (`arquivo:linha`, teste ou artefato) |
|---|---|:---:|---|
| RF01 | Cadastro com 4 campos obrigatórios | ✅ | `authController.js:7-18`, `authService.js:9-28`, `userModel.js:22-37`; `authFlows.test.js:72` (400 campos ausentes), `:80` (201 + hash), `:100` (e-mail duplicado), `qualityFlows.test.js:273` — 78/78. IV em `02_...:61`. |
| RF02 | Login por e-mail/senha | ✅ | `authService.js:31-65` (`bcrypt.compare:39`, `jwt.sign:53-57`), `authController.js:24-42`; `authFlows.test.js:109,115,121,126` (400/401/401/200) — 78/78; log `CORRECAO_FINAL.txt:25-28`. IV em `02_...:62`. |
| RF03 | Onboarding no 1º acesso | ⚠️ | Gate server-side real em produção: `authController.js:62-69` (403), `authFlows.test.js:160,186,204`, log `CORRECAO_FINAL.txt:33,87`. **Parcial:** sem a flag `REQUIRE_DIAGNOSTIC_PRETEST` o back libera e o front continua bloqueando (A10-M2, `introducao.js:71-76`); `Docs/API_Documentation.md:131` contradiz; `introducao.js:82-85` trata 503 como "conclua o pré-teste". PI em `02_...:63`. |
| RF04 | Dashboard com progresso percentual | ✅ | `contentService.js:45-142`, `dashboard.js:507-693` (`:601-608` badge); `contentFlows.test.js:62,81,90` — 78/78. IV em `02_...:64`. |
| RF05 | Bloqueio de módulos/aulas | ✅ | `contentService.js:13-42` (`assertModuleAvailable`), `:117-118,145,174,199,217`; `contentFlows.test.js:99,119,144,179`; logs 403 `DIAGNOSTIC_REQUIRED` em `CORRECAO_FINAL.txt:65,152` — 78/78. IV em `02_...:65`. |
| RF06 | Player de vídeo + resumo | ⚠️ | `aula.js:101-132` cria `<video>` só com URL http(s) e rejeita `javascript:`; resumo como texto em `:134-140`; `Front/tests/dom.test.js:228` (teste g) — 10/10. **Parcial:** `db_dump.json` = 0/12 aulas com `url_video` e `database.js:151-162` não tem coluna `resumo` → nenhuma aula renderiza vídeo de fato. Depende de conteúdo humano. PI em `02_...:66`. |
| RF07 | Marcar vídeo e resumo concluídos | ⚠️ | `aula.js:143-192` (estado em `localStorage` escopado ao usuário), `:350,396,401`; `progressModel.js:6` (`video_assistido` é o único sinal do backend). **Sem teste versionado da etapa resumo e sem persistência oficial no servidor** (A11 §4). PI em `02_...:67`. |
| RF08 | Quiz interativo | ✅ | `contentModel.js:66-79` (projeção sem `correta`), `progressModel.js:65-72`, `progressService.js:99-117` (só `acertou`); `contentFlows.test.js:161-175` (`:173` `not.toHaveProperty('correta')`), `diagnosticConfig.test.js:142`, `dom.test.js:228` — 78/78 + 10/10; P0-1 fechado em `VALIDACAO_FINAL.txt:110-116`. Ressalva: oráculo enumerável via `acertou` é decisão de negócio, não reprova o critério literal. IV em `02_...:68`. |
| RF09 | Só avança com acerto | ✅ | `progressService.js:36-43` (exige todas as questões corretas), `:99-117`; `qualityFlows.test.js:220-238` — 78/78. IV em `02_...:69`. |
| RF10 | Roteiros passo a passo | ✅ | `praticas.js:57-167` (etapas), `:169-242` (navegação); `contentService.js:198-222`; `contentFlows.test.js:186,206` — 78/78. IV em `02_...:70`. |
| RF11 | Slide dinâmico com links do Drive | ⚠️ | `praticas.js:76-105` mantém 9 URLs por `includes()` fixo; `:107-125` valida URL (controle de segurança, não dinamismo); nenhum teste versionado de links. PI em `02_...:71`. |
| RF12 | Diário ≥100 caracteres | ✅ | `progressService.js:123-125`, `progressController.js:81-92`, `praticas.js:202-209`; `qualityFlows.test.js:98-104,112-120,260`; log 422/400 em `CORRECAO_FINAL.txt:59,79` — 78/78. IV em `02_...:72`. |
| RF13 | Foto obrigatória com validação | ✅ | `imageValidation.js:1-19`, `progressService.js:126-128,136-157`, `progressController.js:94-99`, `migrations/005_evidencia_foto_blob.js`; `qualityFlows.test.js:87,98,123,149,412`; logs 400/415/413/201 em `CORRECAO_FINAL.txt:58-63` — 78/78. IV em `02_...:73`. |
| RF14 | Status e datas persistidos | ✅ | **Promovido:** `database.js:209-220` (`data_inicio:215`, `data_conclusao:216`), `:222-234` (`:228-229`), `:250-261` (`:256-257`), `:263-273` (`data_envio:271`); `progressModel.js:31-46,128-143`; `qualityFlows.test.js:118,125,134-139,202-203` consulta o banco após as operações — 78/78. IV em `02_...:74`. |
| RF15 | Certificado com nome, carga e código único | ✅ | **Promovido:** `certificado.js:57-67,85-86,104-142` (`textContent`, sem UI estática), `progressService.js:186-245` (idempotência `:188-190,216,219-221`, consulta `:237-245`), `database.js:275-282` (`UNIQUE`); `qualityFlows.test.js:424,444-457` (sem `UPDATE` manual), `:459-471` (concorrência `[200,201]`); `dom.test.js:142,157,179`; logs 201→200→200 em `CORRECAO_FINAL.txt:75-77`; C1 fechado em `AGENTE_10_CODE_REVIEW_FINAL.md:31`. Ressalva Turso (A10-M4) não altera o critério local. IV em `02_...:75`. |

**Contagem RF01…RF15:** ✅ **11** (RF01, 02, 04, 05, 08, 09, 10, 12, 13, 14, 15) · ⚠️ **4** (RF03, 06, 07, 11) · ❌ **0** · ⛔ **0** · ❓ **0** — total **15**.

---

## 4. Reavaliação final — Requisitos Não Funcionais (RNF01 … RNF08)

| ID | Critério | Status FINAL | Evidência (`arquivo:linha`, teste ou artefato) |
|---|---|:---:|---|
| RNF01 | Cliente-servidor / REST | ✅ | `Front/public` estático + Express em `Back/src/routes/*.js` (`server.js:81-84`); `render.yaml:29-41`; 6 suítes HTTP via `supertest` — **78/78**. IV em `02_...:83`. |
| RNF02 | SQLite com FK rigorosas | ⚠️ | `database.js:72-83` (`PRAGMA foreign_keys = ON`), FKs em `:161-281`, modo Turso/libSQL em `:8-18,57-70,115-124`; cascata testada em `qualityFlows.test.js:118-119,194-197`. **Compatibilidade Turso/libSQL não medida.** PI em `02_...:84`. |
| RNF03 | Hash bcrypt | ✅ | `authService.js:1,5,19` (`bcryptjs`, 10 rounds), `:39` (`compare`); `authFlows.test.js:80,126` — 78/78. IV em `02_...:85`. |
| RNF04 | JWT em rotas protegidas | ✅ | **Promovido:** `authMiddleware.js:11-14` (503 controlado sem `JWT_SECRET`), `:16-28` (401), `:30-41` (revalida usuário ativo); `server.js:102-108` (fail-fast em produção); `authFlows.test.js:140-151,249-262,264` ("token de usuário removido do banco é rejeitado com 401 — REM-08"); logs 503/401 em `CORRECAO_FINAL.txt:29,47,50`. Deploy no Render fora do critério do requisito. IV em `02_...:86`. |
| RNF05 | Responsivo mobile-first | ⚠️ | Breakpoints em `style.css:165,747,841,1358,1420,1428,1711,2474,2480,2504`; toggle/overlay em `sidebar.js:52-177`; `dom.test.js:243` cobre só o carrossel. **Nenhuma captura/anexo visual.** PI em `02_...:87`. |
| RNF06 | Carregamento ≤3 s | ⚠️ | Apenas baseline FCP/LCP em `analise/.../05_matriz_testes.csv` TC-08; **nenhuma medição pós-V2 no repositório**. Depende de ambiente real. PI em `02_...:88`. |
| RNF07 | Upload ≤10MB, JPG/PNG | ❌ | `storage.js:10-12` (10 MB), `imageValidation.js:1-6` aceita WEBP em `:5` e o anuncia em `:16`; `progressRoutes.js:127-154` devolve `413` sem traduzir (`CORRECAO_FINAL.txt:61` mostra `"message":"File too large"`). Requisito exige **somente JPG/PNG**. II em `02_...:89`. |
| RNF08 | Sem IDs explícitos em URLs/botões | ❓ | Rotas com `:id` (ex.: `progressRoutes.js:72,100,127`); critério de imersão da UI **sem métrica mensurável fornecida**. ND em `02_...:90`; deve ser reescrito/removido antes de qualquer homologação integral. |

**Contagem RNF01…RNF08:** ✅ **3** (RNF01, 03, 04) · ⚠️ **3** (RNF02, 05, 06) · ❌ **1** (RNF07) · ⛔ **0** · ❓ **1** (RNF08) — total **8**.

---

## 5. Reavaliação final — Achados de segurança e interface (F-01 … F-20)

| ID | Critério de aceite para fechar | Status FINAL | Evidência / motivo |
|---|---|:---:|---|
| F-01 | Nenhuma API de conteúdo devolve `correta` | ✅ | `contentModel.js:66-79` projeta `id, questoes_id, texto, ordem`; `contentFlows.test.js:172-174` (conjunto exato de chaves, `:173` `not.toHaveProperty`) e `diagnosticConfig.test.js:142` aprovados; P0-1 fechado em `VALIDACAO_FINAL.txt:110-116`. Ressalva (não reprova o critério literal): `acertou` em `/quiz/submit` é oráculo enumerável — decisão de negócio A11 §4. |
| F-02 | Sem JWT_SECRET → 503 controlado; token órfão → 401 | ✅ | **Promovido:** `authMiddleware.js:11-14` (503), `:16-28`, `:30-41` (401 pós-`jwt.verify`); `authFlows.test.js:140-151,249-262,264`; P0-2 fechado em `VALIDACAO_FINAL.txt:118-123`; logs 503 em `CORRECAO_FINAL.txt:29,47` e 401 em `:50`, token órfão em `VALIDACAO_FINAL.txt:17`. Critério conjuntivo agora atendido. |
| F-03 | `<aside.sidebar>` em 9 páginas com item ativo | ❌ | **Reprovado:** `injectSidebar(...)` presente em apenas **3/9** páginas — `aula.html:171`, `home.html:192`, `certificado.html:91` (varredura direta em `Front/public/*.html`); guard em `sidebar.js:49-53` exige `.dashboard-wrapper`; link "Conquistas" agora tem handler (`dom.test.js:243`, teste h), mas a cobertura 3/9 permanece. Sem teste de página a página (ND-24 `INV`, `02_...:172`). |
| F-04 | Onboarding exige pré-teste concluído | ⚠️ | Gate server-side real (`authController.js:62-69`, `authFlows.test.js:160`, log `CORRECAO_FINAL.txt:33`) e gate no front (`introducao.js:71-76`). **Parcial:** sem a flag o back permite e o front bloqueia (A10-M2); `Docs/API_Documentation.md:131` contradiz; `introducao.js:82-85` é mensagem enganosa. ND-26 `II` documental em `02_...:174`. |
| F-05 | 9 páginas aplicam `theme=dark` | ⚠️ | `theme.js` presente em todas as páginas (varredura direta: `index.html:14`, `Login.html:14`, `Cadastro.html:14`, `home.html:15`, `aula.html:15`, `praticas.html:14`, `pre-teste.html:8`, `certificado.html:15`, `introducao.html:14`, `404.html:14`); CSS migrado para `html.dark` (A10 §5). **Parcial:** toggle `dark-mode-toggle` só em `home.html:51`, `aula.html:48`, `certificado.html:51`; experimento ad hoc não versionado (ND-30 `INV`, `02_...:178`). |
| F-06 | Etapa da aula persiste após reload | ⚠️ | Cadeia `localStorage` escopada ao usuário em `aula.js:143-192`, chamada em `:350,396,401`. **Sem teste versionado e sem reload em DOM real** (ND-22 `INV`, `02_...:170`; A11 §4) — código não basta para ✅. |
| F-07 | Quiz operável por Tab/Enter/Escape com aria | ⚠️ | `aula.js:222-270` (`role=dialog`, `aria-modal`, foco inicial, focus trap, `Escape`, restauração em `:268`), `style.css:1997-2029`; `dom.test.js:127,204` cobrem apenas o `<h1>`. **Trap de `Tab` depende de `offsetParent` (sempre `null` no jsdom)** — A11 §4.3; modal não fechado ao concluir (B4, `aula.js:354-371`). |
| F-08 | Certificado emitível/consultável pela UI | ✅ | **Promovido:** `certificado.js:57-67` (`textContent`), `:85-86,104-142` (consome a API); `api.js:107-111`; `progressService.js:186-245`; `qualityFlows.test.js:424,444-457,459-471` (sem `UPDATE` manual, concorrência `[200,201]`); `dom.test.js:142,157,179`; logs 201→200→200 em `CORRECAO_FINAL.txt:75-77`; C1 fechado em `AGENTE_10_CODE_REVIEW_FINAL.md:31`. Ressalva de contrato 404 vs 200 (B8)_sem impacto funcional. |
| F-09 | Blueprint declara `DIAGNOSTIC_QUESTIONS_FILE` | ✅ | `render.yaml:16-17` = `docs/diagnostic-questions.json`; `startCommand` coerente em `:8`; banco lido em `Back/docs/diagnostic-questions.json` com `STATUS=approved VERSION=1.0 QUESTIONS=10 UNIQUE_IDS=10 ABCD=true` — `VALIDACAO_FINAL.txt:125-128`. P0-3 fechado. |
| F-10 | Síntese da matriz soma 18 | ❌ | **Reprovado:** `analise/matrizes/Matriz_Consolidada_de_Problemas.md:71-74` = 14 resolvidos + 3 parciais + 1 pendente + **1 "Não validado" órfão = 19**, com 18 PBs. |
| F-11 | Hash do README confere com arquivo real | ❌ | **Reprovado:** `analise/matrizes/README.md:28` declara `DE0E9AD7744A…`; hash real calculado `C343BA823FB7…` (registrado em `02_...:50` e no checklist A09 §1.1). Data 24/11 vs 25/11 também divergente. |
| F-12 | PB-08 reclassificado como parcial até pareamento | ❌ | **Reprovado:** `Matriz_Consolidada_de_Problemas.md:49` mantém **RESOLVIDO** e "Pendente apenas a coleta pré/pós pareada"; contradição em `Docs/API_Documentation.md:131` (A10-M2). |
| F-13 | Evidência do PB-01 corrigida (sem WAL/compensação) | ❌ | **Reprovado:** `Matriz_Consolidada_de_Problemas.md:42` ainda cita `db.withTransaction com WAL/txQueue` e "compensação em `:179-183`"; código real `progressService.js:142-183` (catch só relança) e `database.js:84-101` (sem WAL/txQueue) — `02_...:36`. |
| F-14 | Contagens de testes unificadas em 62 | ❌ | **Reprovado e agravado:** `Matriz_Consolidada_de_Problemas.md:42` diz 31, `:48` diz 60, `:51,52,58` dizem 55; a execução final é **78/78 Back + 10/10 Front** (`CORRECAO_FINAL.txt:200-204,263-271`). Nem o checklist original (62/63) está sincronizado. |
| F-15 | Nenhum `innerHTML` com dado da API | ✅ | **Promovido:** P0-4 fechado sem exceção — 20 sinks mapeados (`VALIDACAO_FINAL.txt:130-135`); `aula.js:11-18` (`escapeHtmlObrigatorio`, fail-closed) e usos em `:300,302,308`; `certificado.js:58-67` (`textContent`); `praticas.js:129-133`; `pre-teste.js:108-121`; `dashboard.js:213,510` + `corSegura:17-22`; testes `i)`/`j)` em `dom.test.js:289-326` — 10/10. Correção 1 do A12 fechada. |
| F-16 | Swagger com paths documentados | ✅ | **Promovido:** `AGENTE_10_CODE_REVIEW_FINAL.md:146` regista **17 paths documentados**; anotações reais em `Back/src/routes/progressRoutes.js:15,30,53,75,103,139,157` e `contentRoutes.js:9,24,46` (varredura `@openapi` no working tree). |
| F-17 | `updateSummaries`/`migrateUploads` funcionais | ✅ | **Promovido:** `Back/src/utils/updateSummaries.js:6-7` (`--dry-run`/`--force`), `:133-165` grava em `descricao` (coluna real) com anti-sobrescrita (`:154-157`) e `UPDATE aulas SET descricao = ?` em `:162`; `migrateUploads.js:14-16` reconhece URLs BLOB já migradas e `:29,39` classifica ausências reais. Confirmado em `AGENTE_10_CODE_REVIEW_FINAL.md:148`. |
| F-18 | Nenhum nome/denominador hardcoded | ❌ | **Parcial insuficiente para o critério absoluto:** nomes próprios removidos (`certificado.html:34,36` vazios; `dom.test.js:179-202`; `AGENTE_10_CODE_REVIEW_FINAL.md:142`), mas permanecem `sidebar.js:186` `const TOTAL_AULAS = 14` (12 reais no `db_dump.json`) e `home.html:103` `<span class="stat-of">de 4</span>` estático. B9 registra degradação sem API. |
| F-19 | Foco gerenciado em modais e review | ❌ | **Reprovado:** `dashboard.js:411-415` (`closeModal()` não restaura foco); `pre-teste.html:30` `<h2 id="diagnostic-review-title">` sem `tabindex="-1"` → `pre-teste.js:125` `focus?.()` é no-op. Ganhos parciais (`aula.js:238,268`; `praticas.js:293`; `pre-teste.html:20` legend com `tabindex`) não fecham o critério; foco real depende de navegador/leitor de tela (A11 §4.3). |
| F-20 | PWA com ícones corretos e service worker | ❌ | **Reprovado:** `Front/public/manifest.json:12-18` declara 192 e 512 apontando para o mesmo `img/favicon.png`; zero ocorrências de `serviceWorker`/`service-worker` em `Front/public`. Tema permanece **decisão de negócio DEC-08** em `AGENTE_11...:147`. |

**Contagem F-01…F-20:** ✅ **7** (F-01, 02, 08, 09, 15, 16, 17) · ⚠️ **4** (F-04, 05, 06, 07) · ❌ **9** (F-03, 10, 11, 12, 13, 14, 18, 19, 20) · ⛔ **0** · ❓ **0** — total **20**.

---

## 6. Classificação final — Casos de teste V2 (TC-14 … TC-23)

> Conforme a regra 3 da §1.1, todo TC dependente de participantes ou navegador/artefato está marcado ⛔/❓ com o motivo — nenhum foi promovido por existência de código.

| TC | Descrição | Status FINAL | Situação / evidência / motivo do bloqueio |
|---|---|:---:|---|
| TC-14 | Anomalias multipart / zero órfãos | ⚠️ | **Executável localmente.** Rollback/atomicidade/reconciliação em `qualityFlows.test.js:87,98,123,149,173` e logs 400/422/415/413/201/500 em `CORRECAO_FINAL.txt:58-64`, dentro dos **78/78**. **Parcial:** não existe asserção explícita de "zero órfãos em 100% dos testes" (H-13) e a evidência documental cita WAL inexistente (F-13). |
| TC-15 | Lighthouse ≥90 e contraste | ❓ | **Dependente de navegador/artefato.** Nenhum JSON/HTML de Lighthouse versionado no repositório; contraste não recalculado na esteira (A11 §4.2; `02_...:37`). Sem artefato, não há critério mensurável executável aqui. |
| TC-16 | Tablet sem sobreposição, alvos 48px, <5 min | ❓ | **Dependente de navegador/artefato.** CSS confere em `style.css:165,2480-2485`, mas não há captura, emulador anexado ou cronômetro de tarefa (A11 §4.2; `02_...:38`). |
| TC-17 | 1º clique <10 s no Módulo 1 | ⛔ | **Dependente de participantes.** Medir o primeiro clique exige sessão real cronometrada; protocolo V2 sem dados e PB-04 `INV` (`02_...:39`). Nenhuma linha de código aprova este TC. |
| TC-18 | Modal de sucesso com foco e protocolo | ❓ | **Dependente de navegador/artefato.** Protocolo persistido em `qualityFlows.test.js:123` e modal em `praticas.js:244-298`, mas retenção de foco e "fecha só por ação" não executados em navegador; jsdom não prova `dialog.showModal()`/foco real (A11 §4.3). |
| TC-19 | Novo perfil sem conclusão indevida | ✅ | **Aprovado com evidência:** `qualityFlows.test.js:200` + `authFlows.test.js:80,204` executados nos **78/78**; `userModel.js:22-37` confirma estado inicial `pendente/0`; log 403/200 de onboarding em `CORRECAO_FINAL.txt:33,36-38`. |
| TC-20 | Preservação após cold restart | ❓ | **Dependente de ambiente/Render.** BLOB validado localmente em `progressService.js:136-157` e `qualityFlows.test.js:123,149,173,412`; narrativa em `Matriz_Consolidada_de_Problemas.md:51`, **sem log bruto de restart anexado e sem deploy validado** (A11 §4.2; PB-10 `INV`). |
| TC-21 | Cobertura ≥80% nos fluxos críticos | ✅ | **Aprovado com evidência:** **78/78 testes, 93,65% stmts / 85,57% branches, 8/8 limiares** — `VALIDACAO_FINAL.txt:21-38` e `CORRECAO_FINAL.txt:212-240`. Ressalva: instrumentação não cobre `progressService.js`/`progressModel.js` (A10-M6); número documentado (92,21%/62) está defasado (F-14). |
| TC-22 | Pré/pós pareado e cálculo de ganho | ⛔ | **Dependente de participantes.** Sem pós-teste, sem pareamento e sem Teste T; kit em `analise/protocolos/Questionario_UEQ-S_V2.md` e `..._template.csv` sem respostas (PB-08 `II`, `02_...:43`). |
| TC-23 | N≥8 sessões de usabilidade | ⛔ | **Dependente de participantes.** `analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2.md`/`.csv` sem sessões gravadas; N≥8, SEQ, >90% de conclusão e <5 min não coletados (PB-09 `BL`, `02_...:44`). |

**Contagem TC-14…TC-23:** ✅ **2** (TC-19, TC-21) · ⚠️ **1** (TC-14) · ❌ **0** · ⛔ **3** (TC-17, TC-22, TC-23) · ❓ **4** (TC-15, TC-16, TC-18, TC-20) — total **10**.

---

## 7. Consolidação das contagens (status final, sem dupla contagem)

| Conjunto | ✅ | ⚠️ | ❌ | ⛔ | ❓ | Total |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| PB-01…PB-18 | 5 | 9 | 3 | 1 | 0 | 18 |
| RF01…RF15 | 11 | 4 | 0 | 0 | 0 | 15 |
| RNF01…RNF08 | 3 | 3 | 1 | 0 | 1 | 8 |
| F-01…F-20 | 7 | 4 | 9 | 0 | 0 | 20 |
| TC-14…TC-23 | 2 | 1 | 0 | 3 | 4 | 10 |
| **TOTAL** | **28** | **21** | **13** | **4** | **5** | **71** |

**Regra de leitura:** os **21 ⚠️ não entram no percentual de homologação**. Os **4 ⛔ e 5 ❓** são bloqueios/ausência de critério, não reprovações de código — mas também não são aprovações.

**Comparativo com o snapshot original 09:** o checklist de 28/11 (63/63) registrava 18 ✅ / 25 ⚠️ / 16 ❌ / 1 ⛔ / 1 ❓ nos 61 critérios. A reavaliação final usa **78/78 + 10/10** e reflete as promoções verificáveis: RF14, RF15, RNF04, F-02, F-08, F-15, F-16, F-17 (8 promoções) e a regressão de governança PB-18 (que já era ❌ no checklist A09, agora com 43 entradas). O denominador deste documento é **71 critérios** (18+15+8+20+10), incluindo os 20 F e os 10 TC que o resumo de 61 critérios do A09 não computava da mesma forma.

---

## 8. Critérios de aceitação — homologação técnica parcial (**APROVADA**)

Conforme o parecer final do A11 (`AGENTE_11_VALIDACAO_FINAL.md:120-128,153`), a homologação **técnica parcial** está aprovada mediante a verificação cumulativa abaixo:

| # | Critério de aceite | Resultado verificado | Evidência |
|---|---|---|---|
| A-01 | Suíte backend integral sem falhas | **78/78 testes, 6/6 suítes, EXIT=0** | `VALIDACAO_FINAL.txt:6-12`; `CORRECAO_FINAL.txt:200-204` |
| A-02 | Suíte frontend jsdom sem falhas | **10/10 testes, EXIT=0** (a–j) | `VALIDACAO_FINAL.txt:40-53`; `CORRECAO_FINAL.txt:263-271` |
| A-03 | Cobertura e limiares back | **93,65 / 85,57 / 97,5 / 95,34; 8/8 limiares** | `VALIDACAO_FINAL.txt:19-38` |
| A-04 | Sintaxe de todos os scripts front | **12/12 `node --check` OK** | `CORRECAO_FINAL.txt:278-292` |
| A-05 | Auditoria de dependências de produção | **0 vulnerabilidades `high+` em Back e em Front** | `VALIDACAO_FINAL.txt:60-64`; `CORRECAO_FINAL.txt:242-245,273-276` |
| A-06 | Correções do A12 fechadas | **3/3** (fail-closed `aula.js`, 409 de versão, steps de audit no CI) — duas com teste que falharia se revertido | `AGENTE_11...:80-104`; `dom.test.js:289-326`; `diagnosticStability.test.js:377-409` |
| A-07 | Bloqueios P0 fechados | **4/4** (gabarito, `JWT_SECRET`, Blueprint/banco aprovado, `innerHTML` sem dado cru) | `VALIDACAO_FINAL.txt:110-135`; `CORRECAO_FINAL.txt:141,192` |
| A-08 | Revisão de código independente | **0 CRÍTICO, 0 ALTO**; 10 MÉDIO + 9 BAIXO como ressalvas | `AGENTE_10_CODE_REVIEW_FINAL.md:11-24,163` |
| A-09 | Integridade do escopo de escrita | Nenhum código/config/teste/auditoria original alterado por este agente; **0 commits**; árvore inalterada em forma (43 entradas) | `VALIDACAO_FINAL.txt:66-72`; `AGENTE_11...:7,128` |

**Veredito parcial:** ✅ **APROVADO para homologação TÉCNICA PARCIAL**, com os números finais **78/78 (Back) + 10/10 (Front) = 88/88, 0 falhas**. Nenhum número foi arredondado para cima e nenhum ⚠️ foi contado como concluído.

---

## 9. Bloqueios para homologação integral (100%) — humanos e documentais

> O parecer final é explícito: ❌ **REPROVADO para homologação técnica integral / 100%** (`AGENTE_11...:154,156-158`). Nenhum dos itens abaixo foi verificado e nenhum dado foi inventado.

### 9.1 Bloqueios humanos / de ambiente (fora do alcance automático)

| # | Bloqueio | Evidência de pendência | Motivo |
|---|---|---|---|
| H-01 | **Deploy limpo no Render pelo Blueprint** | `render.yaml:20-27` (`JWT_SECRET.generateValue`, `TURSO_* sync:false`, health check); A11 §4.2 e §4 §⛔1 | Não executado; comportamento real da plataforma desconhecido. Inclui concorrência do certificado em Turso (A10-M4) e restart real (TC-20). |
| H-02 | **Lighthouse / contraste / responsividade** | Nenhum JSON/HTML de Lighthouse anexado; PB-02/PB-03 `PI`, RNF05 `PI` (`02_...:37,38,87`) | TC-15 e TC-16 ficam ❓; nenhuma captura 768/800/834/1024px. |
| H-03 | **Leitor de tela e foco real de teclado** | Trap de `Tab` depende de `offsetParent`, sempre `null` no jsdom (A11 §4.3); F-07/F-19 ⚠️/❌ | Não há como provar sem navegador/leitor de tela; `?panel=conquistas` em jsdom (teste h) não substitui inspeção visual. |
| H-04 | **Participantes V2 (N≥8), gravações, SEQ, >90% conclusão, <5 min, 1º clique <10 s** | `Protocolo_Pesquisa_Usabilidade_V2.md`/`.csv` vazios; PB-09 `BL` | TC-17 e TC-23 ⛔; nenhuma sessão coletada. |
| H-05 | **UEQ-S V2 e ganho pareado (Teste T)** | `Questionario_UEQ-S_V2_template.csv` sem respostas; PB-07 `PI`, PB-08 `II` | Meta QH > +0,80 não medida; TC-22 ⛔; depende de H-04. |
| H-06 | **Baseline de integridade dos nove documentos originais** | São não rastreados (`??`) e **sem hash baseline registrado**; apenas hashes/mtimes atuais (19:10–19:14) no parecer v1 (`AGENTE_11...:136`) | Confirmação depende de snapshot original/humano; não se confunde com o hash divergente de F-11. |
| H-07 | **Execução remota do GitHub Actions** | Parse local `js-yaml` 10 steps; sem log de check-run (`CORRECAO_FINAL.txt:294-317`; PB-16 `INV`) | O gate é a configuração do CI; não foi executado nesta máquina. |

### 9.2 Bloqueios documentais / de governança (corrigíveis sem navegador)

| # | Bloqueio | Evidência aberta | Critério para fechar |
|---|---|---|---|
| D-01 | Síntese da matriz soma **19**, não 18 | `Matriz_Consolidada_de_Problemas.md:71-74` (14+3+1+1), com "Não validado = 1" órfão (F-10 ❌) | Recontar 18 PBs e eliminar a categoria órfã. |
| D-02 | Hash canônico divergente | `analise/matrizes/README.md:28` = `DE0E9AD7…`; real `C343BA82…` (F-11 ❌); data 24/11 vs 25/11 | Atualizar README com hash e data reais, com evidência de `Get-FileHash`. |
| D-03 | PB-08 ainda **RESOLVIDO** sem pareamento | `Matriz_Consolidada_de_Problemas.md:49` (F-12 ❌); `Docs/API_Documentation.md:131` contradiz o gate (A10-M2) | Reclassificar como PARCIAL e alinhar o contrato documental ao `REQUIRE_DIAGNOSTIC_PRETEST=true`. |
| D-04 | Evidência falsa do PB-01 | `Matriz_Consolidada_de_Problemas.md:42` cita WAL/txQueue/compensação inexistentes (F-13 ❌) | Substituir por `progressService.js:142-183` + `database.js:84-101` (transação/rollback), sem WAL. |
| D-05 | Contagens de testes defasadas | `Matriz_Consolidada_de_Problemas.md:42` (31), `:48` (60), `:51,52,58` (55) vs **78/78 + 10/10** (F-14 ❌) | Unificar para 78/78 Back, 10/10 Front, 93,65% cobertura. |
| D-06 | Mensagem enganosa no front | `introducao.js:82-85` trata 503 de configuração como "Conclua o pré-teste obrigatório" (A10-M8) | Diferenciar `erro.status === 503` e exibir `erro.message`. |
| D-07 | Controle de execução desatualizado | `analise/esteira_implementacao/03_CONTROLE_EXECUCAO.md:9-14,24-27` marca ONDA 2 "EM EXECUÇÃO" e 3–7 "PLANEJADA" (B7) | Registrar aprovações/correções das ONDAs 2/3 e o parecer final. |
| D-08 | Working tree sujo / sem commits temáticos | **43 entradas** (39 ` M` + 4 `??`), 0 commits (PB-18 ❌; `VALIDACAO_FINAL.txt:66-72`) | Consolidar em commits temáticos com árvore limpa — **não foi feito neste agente**. |
| D-09 | RNF08 sem critério mensurável | `progressRoutes.js:72,100,127` usam `:id`; sem métrica de imersão (❓) | Reescrever o requisito com critério observável ou removê-lo do checklist. |

### 9.3 Ressalvas técnicas pendentes (não bloqueiam a homologação parcial, mas impedem 100%)

- A10-M2 — divergência de gate sem `REQUIRE_DIAGNOSTIC_PRETEST` (back libera/front bloqueia).
- A10-M4 — idempotência concorrente do certificado provada só em SQLite; Turso sem homologação.
- A10-M6 — `progressService.js`/`progressModel.js` fora da instrumentação de cobertura (PB-11 ⚠️).
- A10-M7 — 12 vulnerabilidades em `devDependencies` do Front (1 critical em `websocket-driver`); fora do escopo `high+` de produção.
- A10-M9 — `isIntroModule` duplicado (`progressService.js:326-328` vs `contentService.js:9-11`), risco de reintroduzir C1.
- A10-M10 — lacunas de teste: 401/404 vs 500/503 no `loadCertificado`, escape de `texto_instrucao`, `questions: []`.
- B1–B4, B6, B8, B9 — `aria-controls` do toggle, `<h1>` transitório da aula, globais de escape duplicados, modal não fechado ao concluir, tipos de `dataEmissao`, contrato 404 vs 200 do certificado, `.stat-of` sem fallback.
- Experimentos ad hoc de teclado, persistência de etapas, dark mode e sidebar página a página **não versionados** na suíte (A11 §4.4).

### 9.4 Decisões de negócio pendentes (A11 §4 — inalteradas)

Contrato definitivo do gate; oráculo/limite de tentativas do quiz; meta de carga horária V2 (DEC-06); PWA/service worker (DEC-08, F-20 ❌); aceite de escopo SIDE/DARK em autenticação/landing (DEC-05).

---

## 10. Critério de corte e veredito final

**Homologação técnica parcial — APROVADA** com A-01…A-09 e **78/78 + 10/10**.

**Homologação integral / 100% — NÃO APROVADA.** Liberação somente quando:
1. **0** itens ❌ nos bloqueios D-01…D-05 e D-08 corrigidos com evidência anexada;
2. **H-01…H-07** executados/evidenciados ou formalmente reescopados com aceite registrado (participantes, Render, Lighthouse/contraste, leitor de tela/teclado, baseline de hash, check-run remoto);
3. **TC-15/TC-16/TC-18/TC-20** convertidos de ❓ para ✅ com artefato, e **TC-17/TC-22/TC-23** convertidos de ⛔ para ✅ com coleta de campo;
4. **RNF08** reescrito ou removido (❓ → critério mensurável);
5. Itens ⚠️ **nunca** contabilizados como concluídos — em particular PB-01, PB-08, RF03, RF06, RF07, RF11, F-04…F-07.

Nenhuma evidência foi inventada, nenhum partially-completed foi promovido e nenhum artefato ausente foi inferido.

---

*Emitido por AGENTE 09 — Checklist/Homologação, ONDA 7. Escopo de escrita exclusivo: este arquivo. Nenhum código, teste, configuração, auditoria original ou documento canônico alterado; nenhum commit executado.*
