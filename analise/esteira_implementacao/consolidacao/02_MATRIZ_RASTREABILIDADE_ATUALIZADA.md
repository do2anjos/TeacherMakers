# Matriz de Rastreabilidade Atualizada — Consolidação Final (ONDA 7)

**Agente:** A02 (rastreabilidade) · **Data:** 28/11/2026 · **Modo:** leitura; nenhum código, configuração, teste ou documento original foi alterado; nenhum commit.

**Raiz:** `C:\Users\Matheus Pinheiro\OneDrive - Am Tech\Área de Trabalho\TeacherMakers`
**HEAD observado:** `9ff22eb96f0857865df0d4a7d7a46ba0a6942162` — `git status --porcelain` = **43 entradas** (39 ` M` + 4 `??`: `Front/tests/`, `analise/auditoria_implementacao/`, `analise/esteira_implementacao/`, `opencode.json`).

**Fontes confrontadas:**
- `agentes/AGENTE_02_RASTREABILIDADE.md` (revalidação anterior do A02 — baseline 63/63);
- `agentes/AGENTE_10_CODE_REVIEW_FINAL.md`, `agentes/AGENTE_11_VALIDACAO_FINAL.md` (parecer final), `agentes/AGENTE_12_CORRECAO_FINAL.md`;
- `evidencias/VALIDACAO_FINAL.txt`, `evidencias/CORRECAO_FINAL.txt`;
- `analise/auditoria_implementacao/02_MATRIZ_RASTREABILIDADE.md` (auditoria original);
- `Docs/Elicitacao_Requisitos.md` (RF01–RF15, RNF01–RNF08), `analise/matrizes/Matriz_Consolidada_de_Problemas.md` (PB-01…PB-18);
- leitura direta do working tree com numeração de linha.

**FABTS FINAIS (conforme A11/A12, não reemitidos aqui):** backend **78/78 testes** (6/6 suítes), frontend **10/10 testes** (jsdom) — 88/88, 0 falhas; cobertura backend **93,65% stmts / 85,57% branches / 97,5% funcs / 95,34% lines**, **8/8 limiares**; `node --check` 12/12; `npm audit --omit=dev --audit-level=high` = 0 em Back e 0 em Front. **A11: APROVADO para homologação TÉCNICA PARCIAL; REPROVADO para homologação técnica integral/100%** — deploy real no Render, Lighthouse/contraste, leitor de tela/teclado real, participantes V2 e baseline de hash não foram verificados, e nenhum dado foi inventado.

---

## 0. Legenda, regra de contagem e baseline

`IV` = implementado e validado · `INV` = implementado, não validado · `PI` = parcialmente implementado · `NI` = não implementado · `II` = implementado incorretamente · `AI` = apenas interface · `MS` = mock/simulação · `ND` = não documentado/não verificável · `BL` = bloqueado · `OB` = obsoleto.

**Regra adotada (sem dupla contagem):** cada um dos 41 requisitos originais entra **uma única vez**, com o **status limitante** quando a auditoria atribuiu dois status (ex.: `II + IV`, `AI / IV`, `IV / NI`). Parciais (`PI`) **não** contam como concluídos; `II`, `AI`, `MS`, `BL`, `NI` e `ND` também não. Evidência aceita: código no working tree **mais** teste que falharia se a correção fosse revertida, ou evidência direta de configuração/comando executado. Declaração de relatório ou de matriz **não** é comprovação.

**Na tabela, "Status anterior" = status real da auditoria original** (`02_MATRIZ_RASTREABILIDADE.md`, §1–§3, já reduzido ao status limitante nos casos de dupla classificação). "Status final" = estado conferido no working tree ao final da ONDA 7 (inclui ONDAs 2/3 e as três correções do A12). Onde a revalidação anterior do A02 (baseline 63/63) já havia promovido ou regressado um item, isso é registado na justificativa.

**Baselines recalculados com a mesma regra:** auditoria original = **16/41 = 39,02%**; revalidação A02 anterior = **20/41 = 48,78%**; **estado final = 20/41 = 48,78%**. O cômputo final coincide com o da revalidação anterior, mas o lastro probatório mudou: as ONDAs 2/3 e o A12 fecharam os quatro P0 do A11, o fail-open de `aula.js`, o 409 engolido e o gate de auditoria do CI, sem promover nenhum requisito adicional além do limiar de IV.

---

## 1. Problemas Consolidados — PB-01 … PB-18

| ID | Resumo | Status anterior | Status final | Evidência `arquivo:linha` (working tree) | Teste que comprova (nome / arquivo) | Justificativa |
|---|---|---|---|---|---|---|
| PB-01 | Gravação parcial em `/progress/pratica/finish` | II (+INV código) | **II** | `Back/src/services/progressService.js:142-183` (`db.withTransaction`, `catch` só relança); `Back/src/config/database.js:84-101` (`BEGIN IMMEDIATE`/`COMMIT`/`ROLLBACK`, sem WAL/txQueue); `Back/src/server.js:129-133` | `qualityFlows.test.js:87` "rejeita envio sem arquivo e sem persistir progresso"; `:98` "valida tamanho mínimo, tipo, conteúdo e limite do arquivo antes da persistência"; `:123` "salva evidência e progresso atomicamente e retorna protocolo persistido"; `:149` "rollback remove progresso e BLOB em falha ao salvar evidência"; `:173` "reconciliação de arquivos órfãos…" | Transação atômica, rollback e reconciliação passam, mas **compensação, WAL e txQueue continuam ausentes** enquanto `analise/matrizes/Matriz_Consolidada_de_Problemas.md:42` afirma que existem. Status limitante documental; inalterado. |
| PB-02 | Acessibilidade (Lighthouse 50/100) | PI | **PI** | `Front/public/style.css:16,165,2474,2480,2504`; `Front/public/aula.html:24` (h1 único; `:70` agora é `<h2>`); `Front/public/script/sidebar.js:49-53`; `Front/public/script/aula.js:228-258` (`role=dialog`, `aria-modal`, focus trap, `Escape`, `radiogroup`) | `Front/tests/dom.test.js:127` "b) hydrateHeaderUser preserva o h1 próprio 'Sala de Aula'"; `:204` "f) hydrateHeaderUser preserva o h1 próprio de aula.html…"; API em `contentFlows.test.js:161-175` | Ganho real: segundo `<h1>` virou `<h2>` e o modal do quiz é navegável por teclado no código. **Sem relatório Lighthouse versionado, leitor de tela ou prova de foco em navegador real** (A11 §4.2/§4.3). Não é IV. |
| PB-03 | Responsividade tablet 768–1024px | PI | **PI** | `Front/public/style.css:165,2480-2485` (`@media (min-width:768px) and (max-width:1024px)`, alvos ≥48px) | Nenhum teste versionado; validação apenas declarada em `Matriz_Consolidada_de_Problemas.md:44` | Código inalterado na esteira; sem captura, emulador anexado ou tempo de tarefa medido. Inalterado. |
| PB-04 | Hesitação para localizar o Módulo 1 | INV | **INV** | `Back/src/services/contentService.js:121-125,131-138` (`isCurrent`, `acesso`); `Front/public/script/dashboard.js:601-608` (badge "Comece por Aqui") | `qualityFlows.test.js:200` "cria estado inicial sem conclusão e impede acesso à trilha bloqueada"; `contentFlows.test.js:62,81,90` | Badge e bloqueio validados por API; **nenhum teste cronometrado <10 s** nem evidência visual. Inalterado. |
| PB-05 | Toast efêmero de confirmação | INV | **INV** | `Front/public/script/praticas.js:244-298` (`showSuccessModal`, `dialog.showModal()`, foco no botão em `:297`); `Front/public/style.css:2468` | `qualityFlows.test.js:123` "salva evidência e progresso atomicamente e retorna protocolo persistido" | Modal persistente e protocolo validados no back; **sem evidência visual de retenção de foco no front**. Inalterado. |
| PB-06 | Módulo intro concluído no 1º login | IV | **IV** | `Back/src/models/userModel.js:22-37` (1º módulo `available`, demais `locked`); `Back/src/controllers/authController.js:64-69`; `contentService.js:116` | `qualityFlows.test.js:200`; `authFlows.test.js:80,204` | Testes confirmam estado inicial sem conclusão automática da introdução; contrato de intro por `onboarding_concluido` preservado. Inalterado. |
| PB-07 | QH UEQ-S neutra (+0,31) | PI | **PI** | `Back/src/config/achievements.js:5-30`; `Back/src/services/progressService.js:15-24,304-323`; `Front/public/script/dashboard.js:71-100` (fallback duplicado); kit em `analise/protocolos/Questionario_UEQ-S_V2.md` | `achievementsCatalog.test.js:10,20,27,34,40` ("toda conquista é alcançável com as práticas do conteúdo real", etc.) | Catálogo validado; **nenhuma resposta UEQ-S V2 coletada**, meta QH > +0,80 não medida, fallback duplicado no front. **Depende de validação humana.** Inalterado. |
| PB-08 | Ausência de pré-teste pareado | II (+IV mecanismo) | **II** | `Back/src/services/diagnosticService.js:302-305`; `contentService.js:7,21-27,54,117-118`; `authController.js:62-69` (403 `DIAGNOSTIC_REQUIRED`); `render.yaml:14-17`; `Front/public/script/introducao.js:71-76`; `Docs/API_Documentation.md:131` (contradição) | `contentFlows.test.js:99` "gate do pré-teste bloqueia módulo não-intro com 403 DIAGNOSTIC_REQUIRED"; `authFlows.test.js:160,186,204`; `qualityFlows.test.js:331,357` | Mecanismo server-side, config no Blueprint e gate no front fechados; **contradição documental persiste** (`API_Documentation.md:131`) e A10-M2 regista divergência quando a flag está ausente. Coleta pré/pós pareada depende de participantes. Status limitante II; inalterado. |
| PB-09 | Amostra N=2, sem gravações | BL | **BL** | `analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2.md`, `..._template.csv` | Nenhuma sessão, resposta ou gravação localizada | N≥8, SEQ, >90% de conclusão, <5 min e gravações — nada coletado. **Depende de validação humana.** Inalterado. |
| PB-10 | Perda de dados no filesystem efêmero | INV (/B produção) | **INV** | `Back/src/migrations/005_evidencia_foto_blob.js`; `progressService.js:136-157` (foto BLOB, sem `fs.writeFile`); `progressController.js:7-24`; `config/storage.js:19-24`; `render.yaml:1-27` (sem bloco `disk` e sem `DATA_DIR`) | `qualityFlows.test.js:123,149,173,412` ("foto de evidência com token inexistente responde 404…") | BLOB validado localmente e config do Blueprint corrigida; **sem log bruto de restart em produção**; A11 §4.2: deploy limpo no Render não validado. INV mantido. |
| PB-11 | Cobertura limitada a poucos arquivos | INV | **INV** | `Back/jest.config.js:9-27` (8 arquivos instrumentados, 8 limiares) | Execução final: 78/78 testes, 93,65% stmts, 8/8 limiares (`evidencias/VALIDACAO_FINAL.txt:21-38`) | Cobertura ampliada e estável, porém `progressService.js`/`progressModel.js` (lógica nova de certificado) seguem fora da instrumentação (A10-M6) e a matriz formal completa do backend não foi implementada. INV. |
| PB-12 | Ausência de logs estruturados | IV | **IV** | `Back/src/config/logger.js:6-20`; `server.js:56-79` (`http_request` com `requestId`, duração e caminho sem query); `errorHandler.js:19-33` | `diagnosticStability.test.js:68` "HTTP request logger preserves the received path under a mounted router" | Log estruturado, correlação e erro sem stack no cliente comprovados; retenção/rotação fora do escopo do problema. Inalterado. |
| PB-13 | Caminhos de scripts documentais | IV | **IV** | `scripts/dossier/build_professional_dossier.py`, `scripts/dossier/build_dossier_zip.py`; `scripts/analysis/create_excel_matrix.py:18-25,202-203` (anti-sobrescrita) | `--dry-run` 17/17 registado em `evidencias/SCRIPTS_DRYRUN.txt` (histórico; não reexecutado na ONDA 7) | Arquivos não alterados na esteira; proteção contra sobrescrita presente no código final. Inalterado. |
| PB-14 | Testes legados sem equivalência | IV | **IV** | `Back/tests/legacy` e `Back/tests/manual` inexistentes; 6 suítes no checkout | `git ls-files` + execução das 6 suítes (78/78) | Ausência confirmada no working tree final. Inalterado. |
| PB-15 | Duplicidade de matrizes | IV (com ressalva) | **IV** | `analise/matrizes/README.md:28` regista hash `DE0E9AD7…`; hash real calculado `C343BA82…`; `Matriz_Consolidada_de_Problemas.md:2,6` (v2.0, 25/11) | `Get-FileHash` calculado; A11 §4.2: integridade absoluta dos nove originais depende de baseline humano | Canonicidade declarada; **hash divergente e data 24/11 vs 25/11 permanecem**. Mantido IV (fato idêntico ao da auditoria), ressalva listada nas pendências. |
| PB-16 | Workflow não versionado | INV | **INV** | `.github/workflows/backend-tests.yml:1-7,24-43,57-66` (10 steps; gates explícitos Back/Front + root check) | Parse `js-yaml` = 10 steps (`evidencias/CORRECAO_FINAL.txt:294-317`); `npm audit` 0 em Back/Front; **GitHub Actions não executado nesta máquina** | Workflow versionado e ampliado — a correção 3 do A12 fechou o gate vazio (M3). Sem log de check run remoto anexado. INV. |
| PB-17 | 5 vulnerabilidades high | INV | **IV** | `Back/package-lock.json` (sqlite3 6.0.1, node-gyp 12.4.0, tinyglobby 0.2.15, fdir 6.5.0, picomatch 4.0.4); `.github/workflows/backend-tests.yml:38-43` | `npm audit --omit=dev --audit-level=high` → `found 0 vulnerabilities` em Back e Front (`VALIDACAO_FINAL.txt:60-64`) | 0 vulnerabilidades `high+` em produção e gate explícito no CI. As 19 `moderate` em dev e as 12 do Front (A10-M7) são risco aceito fora do escopo de PB-17. Promoção mantida. |
| PB-18 | Working tree sujo | IV | **NI** | `git status --porcelain` = 43 entradas (39 ` M` + 4 `??` listadas no cabeçalho); HEAD `9ff22eb` | Nenhum teste — o critério é o estado do repositório; 0 commits registados | A condição "árvore limpa" regrediu em relação à auditoria e **não foi restabelecida até o parecer final**. Não é `II`: o controle simplesmente não está em vigor. Regressão mantida. |

---

## 2. Requisitos Funcionais — RF01 … RF15

| ID | Resumo | Status anterior | Status final | Evidência `arquivo:linha` | Teste que comprova (nome / arquivo) | Justificativa |
|---|---|---|---|---|---|---|
| RF01 | Cadastro com nome, e-mail, nível e senha | IV | **IV** | `Back/src/controllers/authController.js:7-18`; `Back/src/services/authService.js:9-28`; `Back/src/models/userModel.js:22-37` | `authFlows.test.js:72` "rejeita cadastro com campos obrigatórios ausentes (400)"; `:80` "cadastra usuário com senha hashes e progresso inicial dos módulos (201)"; `:100` "rejeita e-mail duplicado…"; `qualityFlows.test.js:273` | Campos obrigatórios e hash validados. Lacuna antiga (validação só "truthy", sem formato de e-mail/força de senha) não é nova. Inalterado. |
| RF02 | Autenticar por e-mail/senha | IV | **IV** | `Back/src/services/authService.js:31-65` (`bcrypt.compare` `:39`, `jwt.sign` `:53-57`); `authController.js:24-42` | `authFlows.test.js:109,115,121,126` ("rejeita login sem e-mail ou senha (400)", "…inexistente (401)", "…senha incorreta (401)", "autentica com sucesso e devolve JWT válido…") | Login e emissão de JWT testados, senha não exposta. Inalterado. |
| RF03 | Onboarding no 1º acesso | PI | **PI** | `Front/public/script/introducao.js:24-35,64-87` (gate no cliente); `authController.js:45-77` (404 antes do gate, 403 em `:64-69`); `render.yaml:14-15`; `Docs/API_Documentation.md:131` | `authFlows.test.js:160` "bloqueia sem diagnóstico com 403 e code DIAGNOSTIC_REQUIRED"; `:186` (flag desligada → 200); `:204` (pré-teste concluído → 200); `qualityFlows.test.js:331,357` | Gate server-side passou a existir em produção, mas A10-M2: **sem a flag o backend permite e o front continua bloqueando**; documento contradiz. Não é IV. |
| RF04 | Dashboard com módulos e progresso percentual | IV | **IV** | `Back/src/services/contentService.js:45-142`; `Front/public/script/dashboard.js:507-693` (`renderHomeModulesGrid`), `:601-608` | `contentFlows.test.js:62` "retorna módulos com progresso, trilha ordenada e item atual (200)"; `:81,90` | Módulos, percentual e trilha validados por API. Inalterado. |
| RF05 | Bloqueio estruturado de módulos e aulas | IV | **IV** | `contentService.js:13-42` (`assertModuleAvailable`), `:117-118,145,174,199,217`; `progressService.js:34,102,132` | `contentFlows.test.js:99,119,144,179`; `qualityFlows.test.js:200` | 403 de pré-requisito e de pré-teste validados. `estado_acesso` escrito mas não usado na autorização (lacuna antiga). Inalterado. |
| RF06 | Sala com player de vídeo e painel de resumo | AI (player) / IV (estrutura) | **PI** | `Front/public/script/aula.js:101-132` (cria `<video>` só com URL http(s), aviso explícito se ausente); `:134-140` (resumo como texto via `aula.resumo \|\| aula.descricao`); `Front/public/aula.html:94`; `database.js:151-162` (sem coluna `resumo`); `db_dump.json` = **0/12** aulas com `url_video` | `Front/tests/dom.test.js:228` "g) player de aula: javascript: não cria `<video>`; URL https permitida cria `<video>`" | Player deixou de ser placeholder puro e o sink é seguro, mas **nenhuma aula renderiza vídeo de fato** e o "resumo" vem de `descricao`. **Depende de conteúdo humano.** PI (não IV). |
| RF07 | Marcar vídeo e resumo como concluídos | IV (vídeo+quiz) / NI (resumo) | **PI** | `Front/public/script/aula.js:143-192` (estado por `localStorage` escopado ao usuário), `:350,396,401`; `Back/src/models/progressModel.js:6` (`video_assistido` é o único sinal do backend); `progressService.js:46` | `contentFlows.test.js:133,161`; `qualityFlows.test.js:220,238`; **nenhum teste da etapa "resumo"** | Etapa de resumo passou a ser registrada no cliente; **sem persistência/estado oficial no servidor**. Status limitante sobe de NI para PI. |
| RF08 | Quiz interativo ao final da aula | II | **IV** | `Back/src/models/contentModel.js:66-79` (`SELECT id, questoes_id, texto, ordem` — sem `correta`); `progressModel.js:65-72` (`findOpcaoById` interno); `progressService.js:99-117` (devolve só `acertou` e mensagem); `diagnosticService.js:175` | `contentFlows.test.js:161-175` (`:173` `not.toHaveProperty('correta')`, `:174` exige exatamente 4 chaves); `diagnosticConfig.test.js:142`; A11 P0-1 fechado | Gabarito vazava em `GET /aulas/:id` e foi removido; correção permanece server-side. Promoção mantida. |
| RF09 | Feedback imediato e avanço só no acerto | IV | **IV** | `Back/src/services/progressService.js:36-43` (exige todas as questões corretas), `:99-117`; `Front/public/script/aula.js:331-360` | `qualityFlows.test.js:220-238` "valida os demais fluxos de progresso e impede certificado antes da conclusão"; `contentFlows.test.js:161` | Feedback e avanço condicionado validados. Inalterado. |
| RF10 | Roteiros passo a passo nas práticas | IV | **IV** | `Front/public/script/praticas.js:57-167` (etapas), `:169-242` (navegação); `contentService.js:198-222` | `contentFlows.test.js:186` "retorna práticas com etapas (200)"; `:206` "retorna prática com etapas ordenadas (200)"; `qualityFlows.test.js:123` | Etapas textuais presentes e ordenadas. Inalterado. |
| RF11 | Slide dinâmico com links do Drive | PI | **PI** | `Front/public/script/praticas.js:76-105` (9 URLs por `includes()` fixo), `:107-125` (validação de URL) | Nenhum teste versionado de links | Continua lista fixa disfarçada de "dinâmica"; a validação de URL é controle de segurança, não dinamismo. Inalterado. |
| RF12 | Diário de Bordo obrigatório | IV | **IV** | `Back/src/services/progressService.js:123-125` (≥100 caracteres); `progressController.js:81-92` (normalização/trim); `Front/public/script/praticas.js:202-209` | `qualityFlows.test.js:98-104,112-120,260` ("rejeita prática inexistente e diário ausente sem salvar evidência") | Obrigatoriedade e limite validados no back e no front. Inalterado. |
| RF13 | Foto da Atividade obrigatória | IV | **IV** | `Back/src/services/progressService.js:126-128,136-157`; `Back/src/utils/imageValidation.js:1-19`; `progressController.js:94-99`; `migrations/005_evidencia_foto_blob.js` | `qualityFlows.test.js:87,98,123,149,412` | Upload obrigatório, assinatura de imagem e gravação em BLOB validados. Inalterado. |
| RF14 | Persistência de status e datas | PI | **IV** | `Back/src/config/database.js:209-220` (`data_inicio` `:215`, `data_conclusao` `:216`), `:222-234` (`:228-229`), `:250-261` (`:256-257`), `:263-273` (`data_envio` `:271`); `progressModel.js:31-46,128-143`; `progressService.js:148,158` | `qualityFlows.test.js:118,125,134-139,202-203` (consultas ao banco após as operações) | Correção de fato da auditoria: as colunas de data de início **existem**; persistência de status/datas comprovada. Promoção mantida. |
| RF15 | Certificado com nome, carga e código único | AI (front) / IV (back) | **IV** | `Front/public/script/certificado.js:57-67` (`textContent`), `:85-86,104-142` (consome a API); `api.js:107-111`; `progressService.js:186-235` (idempotência `:188-190,216,219-221`, consulta `:237-245`); `progressController.js:108-127`; `database.js:275-282` (`UNIQUE`) | `qualityFlows.test.js:424` "consulta de certificado sem emissão prévia responde 200 com dados nulo"; `:453` "emite certificado com intro concluída por onboarding, sem UPDATE manual…"; `:468` "emissões paralelas retornam o mesmo código (201 e 200)…"; `dom.test.js:142,179`; A10 C1 fechado | Front deixou de ficar sempre bloqueado; 2ª emissão devolve 200 com o mesmo código; concorrência testada em SQLite. Ressalva Turso (A10-M4) não altera o IV. Promoção mantida. |

---

## 3. Requisitos Não Funcionais — RNF01 … RNF08

| ID | Resumo | Status anterior | Status final | Evidência `arquivo:linha` | Teste que comprova (nome / arquivo) | Justificativa |
|---|---|---|---|---|---|---|
| RNF01 | Cliente-servidor, API RESTful | IV | **IV** | `Front/public` (estático) + Express em `Back/src/routes/*.js` (`server.js:81-84`); `render.yaml:29-41` | 6 suítes de integração HTTP via `supertest` (78/78 testes) | Arquitetura e contrato REST validados. Inalterado. |
| RNF02 | SQLite com FK rigorosas | PI | **PI** | `Back/src/config/database.js:72-83` (`PRAGMA foreign_keys = ON` no SQLite local), `:161-281` (FKs no schema), `:8-18,57-70,115-124` (modo Turso/libSQL) | `qualityFlows.test.js:118-119,194-197` (cascata e BLOB) | FK rigorosas no SQLite local; **compatibilidade Turso/libSQL não medida**. Inalterado. |
| RNF03 | Hash irreversível de senha | IV | **IV** | `Back/src/services/authService.js:1,5,19` (`bcryptjs`, 10 rounds), `:39` (`compare`) | `authFlows.test.js:80,126` | Hash e comparação testados. Inalterado. |
| RNF04 | JWT em rotas protegidas | II | **IV** | `Back/src/middlewares/authMiddleware.js:11-14` (503 controlado sem `JWT_SECRET`), `:16-28` (401), `:30-41` (revalida usuário ativo); `server.js:102-108` (fail-fast em produção); `authService.js:46-51` | `authFlows.test.js:140-151` "sem JWT_SECRET responde 503 controlado em vez de erro cru do jsonwebtoken"; `:249-262`; `:264` "token de usuário removido do banco é rejeitado com 401 (REM-08)" | F-02 (`ReferenceError` sem chave) corrigido e coberto por teste de regressão. Deploy no Render não validado (A11), fora do critério do requisito. Promoção mantida. |
| RNF05 | Interface responsiva mobile-first | PI | **PI** | `Front/public/style.css:165,747,841,1358,1420,1428,1711,2474,2480,2504`; `Front/public/script/sidebar.js:52-177` (toggle/overlay) | Nenhuma captura/anexo; `dom.test.js:243` cobre apenas o carrossel | Melhoria real de navegação móvel, mas **sem evidência visual**; A11 §4.2 mantém como dependente de humano. Inalterado. |
| RNF06 | Carregamento ≤ 3 s | PI | **PI** | Baseline FCP/LCP em `analise/.../05_matriz_testes.csv` TC-08 | Nenhuma medição pós-V2 | Sem medição nova; **depende de validação humana/ambiente real**. Inalterado. |
| RNF07 | Upload ≤10 MB, somente JPG/PNG | II | **II** | `Back/src/config/storage.js:10-12` (10 MB); `Back/src/utils/imageValidation.js:1-6` (WEBP aceito em `:5`), `:16` ("Use JPG, PNG ou WEBP"); `progressRoutes.js:127-154` (`413` sem traduzir mensagem do multer) | `qualityFlows.test.js:98-116` (413 e 415) | Requisito diz **somente JPG/PNG**; WEBP continua aceito e `LIMIT_FILE_SIZE` segue em inglês. Inalterado. |
| RNF08 | URLs/botões sem IDs explícitos | ND / não verificável | **ND** | Rotas com `:id` (ex.: `progressRoutes.js:72,100,127`); critério é imersão da UI | Nenhum critério mensurável | Permanece dentro dos 41 como **não documentado/não verificável** e conta como não concluído; não se confunde com a seção de funcionalidades ND (§5). Inalterado. |

---

## 4. Recálculo, total IV, IV+INV e comparações

### 4.1 Contagem final — status primário único, sem dupla contagem

| Status primário | PB | RF | RNF | Total (denominador 41) |
|---|:---:|:---:|:---:|:---:|
| IV — implementado e validado | 6 (PB-06, 12, 13, 14, 15, 17) | 11 (RF01, 02, 04, 05, 08, 09, 10, 12, 13, 14, 15) | 3 (RNF01, 03, 04) | **20** |
| INV — implementado, não validado | 5 (PB-04, 05, 10, 11, 16) | 0 | 0 | **5** |
| PI — parcialmente implementado | 3 (PB-02, 03, 07) | 4 (RF03, 06, 07, 11) | 3 (RNF02, 05, 06) | **10** |
| NI — não implementado | 1 (PB-18) | 0 | 0 | **1** |
| II — implementado incorretamente | 2 (PB-01, 08) | 0 | 1 (RNF07) | **3** |
| AI / MS / OB | 0 | 0 | 0 | **0** |
| ND — não documentado / não verificável | 0 | 0 | 1 (RNF08) | **1** |
| BL — bloqueado | 1 (PB-09) | 0 | 0 | **1** |
| **Total** | **18** | **15** | **8** | **41** |

### 4.2 Percentual final calculado

- **Denominador: 41 requisitos originais** (18 PB + 15 RF + 8 RNF). As 31 funcionalidades ND da §5 são descobertas adicionais e ficam **fora**.
- **Conclusão comprovada (critério rigoroso: só IV): 20/41 = 48,78% → 48,8%.**
- **Implementado (critério amplo: IV + INV): 25/41 = 60,98% → 61,0%.**
- Parciais não contam; `II`, `AI`, `MS`, `BL`, `NI` e `ND` contam como não concluídos.
- Auditoria original recalculada com a mesma regra: **16/41 = 39,02%**. Ganho líquido até o estado final: **+4 requisitos** — cinco promoções a IV (PB-17, RF08, RF14, RF15, RNF04) descontadas de uma regressão (PB-18, IV → NI). RF06/RF07 subiram para PI, mas **não** entraram no numerator de IV.

### 4.3 Por que 19/41 da auditoria não é reproduzível

O `19/41 = 46,3%` registado em `analise/auditoria_implementacao/02_MATRIZ_RASTREABILIDADE.md:103` vem da tabela §5 (PB 5 + RF 12 + RNF 2 = 19). Esse total **não pode ser recomputado a partir das próprias linhas da auditoria**:

1. **Contagem dupla de status:** a tabela deu crédito de IV a RF06 (`AI` no player, `IV` na estrutura), RF07 (`IV` em vídeo+quiz, `NI` no resumo) e RF15 (`AI` no front, `IV` no backend). Com um status limitante por requisito, nenhum dos três é IV.
2. **Subcontagem de PB:** PB-14 e PB-18 estão classificados como IV nas linhas da própria auditoria, mas não entraram no "PB 5" da tabela §5.
3. Aplicando a regra de status primário às linhas da auditoria, o número correto é **16** (PB 6 + RF 8 + RNF 2), não 19. A coincidência numérica entre o "19" antigo e o "20" atual é casual: a **composição** é diferente (a auditoria contou duplas; a consolidação conta requisitos).

### 4.4 Por que 14/18 (declaração de PB) não é comparável diretamente

`14/18` é o número de PB marcados **RESOLVIDO** em `analise/matrizes/Matriz_Consolidada_de_Problemas.md:71`. Não é comparável a `20/41` por três razões:

1. **Escopo:** 14/18 mede somente os 18 problemas; 20/41 mede 18 PB + 15 RF + 8 RNF.
2. **Critério:** "RESOLVIDO" é uma **declaração de estado da matriz**, não medição de `IV` com código + teste que falharia se revertido. Inclui PB-01, PB-08, PB-10, PB-11, PB-16 e PB-17, que a auditoria classificou como `II`/`INV` no estado auditado.
3. **Evolução divergente:** PB-18 está declarado RESOLVIDO na matriz, mas o estado final da árvore é `NI` (43 entradas pendentes). Além disso, a matriz declara 3 parcialmente resolvidos e 1 pendente — categorias que o critério rigoroso de IV não admite como concluídas.

---

## 5. Funcionalidades NÃO DOCUMENTADAS nas matrizes — fora do denominador de 41

A numeração segue `analise/auditoria_implementacao/05_FUNCIONALIDADES_NAO_DOCUMENTADAS.md` e o inventário validado pelo A05: **15 originais (ND-01…ND-15) + 16 novos (ND-16…ND-31) = 31 itens**. Nenhum entra no denominador de 41; todos foram re-conferidos no working tree final (quando uma linha mudou em relação ao inventário anterior, prevalece a numeração conferida abaixo).

### 5.1 Os 15 ND originais

| ID | Funcionalidade | Evidência atual `arquivo:linha` | Classificação / status |
|---|---|---|---|
| ND-01 | `GET /api/progress/evidencias/:token/foto` (foto BLOB por token) | `Back/src/routes/progressRoutes.js:50`; `progressController.js:7-24`; `progressService.js:157`; `qualityFlows.test.js:412` | INTENCIONAL / `IV` código — ausente de `Docs/API_Documentation.md` e Swagger |
| ND-02 | Gate `DIAGNOSTIC_REQUIRED` (escopo maior que PB-08) | `contentService.js:7,21-27`; `authController.js:62-69`; `render.yaml:14-15`; `contentFlows.test.js:99` | INTENCIONAL / `IV` — ainda fora das matrizes |
| ND-03 | Consulta das respostas do pré-teste após conclusão | `diagnosticService.js:165-178,203-222`; `pre-teste.js:108-121`; `pre-teste.html:29-36`; `diagnosticStability.test.js:338,377` | INTENCIONAL / `IV` — nunca expõe `correctOptionId` |
| ND-04 | Carrossel de painéis do dashboard | `Front/public/home.html:133-159`; `dashboard.js:108-202`; `style.css:2474`; `dom.test.js:243` | INTENCIONAL / `IV` |
| ND-05 | Grid 2×2 de conquistas | `Front/public/style.css:2834,2839` | INTENCIONAL / `IV` |
| ND-06 | Catálogo de 4 emblemas | `Back/src/config/achievements.js:5-30`; `achievementsCatalog.test.js:10,20,27,34,40`; `dashboard.js:95-100` (fallback duplicado) | INTENCIONAL / `IV` — duplicidade front/back persiste |
| ND-07 | Kit de reaplicação UEQ-S V2 | `analise/protocolos/Questionario_UEQ-S_V2.md`, `..._template.csv`; `scripts/analysis/compare_ueqs_v2.py` | EXPERIMENTAL / `INV` — nenhuma resposta V2 |
| ND-08 | `db_dump.json` como fixture canônica | `db_dump.json`; `Back/src/utils/seeder.js:6`; `achievementsCatalog.test.js:6-7`; `.gitignore` sem entrada do dump | INTENCIONAL / `IV` |
| ND-09 | Correlação `X-Request-Id` de requisições | `Back/src/server.js:56-79`; `config/logger.js:6-20`; `diagnosticStability.test.js:68` | INTENCIONAL / `IV` — teste cobre `path`, não o header |
| ND-10 | Validação de assinatura de imagem | `Back/src/utils/imageValidation.js:1-19`; `qualityFlows.test.js:98-116,123-147` | INTENCIONAL / `IV` — WEBP segue fora do RNF07 |
| ND-11 | Reconciliação de arquivos órfãos no startup | `progressService.js:247-280`; `server.js:129-133`; `config/storage.js:19-24`; `qualityFlows.test.js:173` | OBSOLETA em produção (sem `DATA_DIR`) — rotina mantida |
| ND-12 | Rate limiting global em `/api` | `Back/src/server.js:12-13,44-49` | INTENCIONAL / `IV` — sem teste automatizado |
| ND-13 | Allowlist de CORS | `Back/src/server.js:20-40`; `Front/public/script/api.js:1-4` | INTENCIONAL / `IV` — regex `.*\.onrender\.com` ampla |
| ND-14 | Tratamento seguro de erros diagnósticos | `Back/src/middlewares/errorHandler.js:1-33`; `diagnosticService.js:154-163,212-218`; `diagnosticStability.test.js:377` | INTENCIONAL / `IV` |
| ND-15 | Posição do carrossel com `aria-live` | `Front/public/home.html:137`; `dashboard.js:108-202` | DUPLICADA (subconjunto de ND-04) |

### 5.2 Os 16 ND novos

| ID | Funcionalidade | Evidência atual `arquivo:linha` | Teste / evidência | Classificação |
|---|---|---|---|---|
| ND-16 | Consulta do certificado (`GET /api/progress/certificado`) | `progressRoutes.js:170`; `progressController.js:120-127`; `progressService.js:237-245`; `progressModel.js:145-160`; `api.js:107` | `qualityFlows.test.js:424` | INTENCIONAL / `IV` |
| ND-17 | Emissão idempotente de certificado | `progressRoutes.js:154`; `progressController.js:108-118`; `progressService.js:186-235`; `database.js:275-282` | `qualityFlows.test.js:453,468` | INTENCIONAL / `IV` (ressalva Turso A10-M4) |
| ND-18 | Tela de certificado com estados e reemissão | `certificado.js:41-142`; `api.js:107-111` | `dom.test.js:142,179` | INTENCIONAL / `IV` |
| ND-19 | Helper `tmEscapeHtml` + fail-closed nos consumidores | `api.js:6-10`; `aula.js:11-18`; `certificado.js:1-7`; `praticas.js:1-8`; `dashboard.js:6-13`; `pre-teste.js:1-7` | `dom.test.js:112,289,308` | INTENCIONAL / `IV` (A12 fechou o último fail-open) |
| ND-20 | Player `<video>` efetivo na sala de aula | `aula.js:101-132`; `aula.html:94` | `dom.test.js:228` | INTENCIONAL / `IV` código — 0/12 aulas com URL |
| ND-21 | Resumo da aula como texto seguro | `aula.js:134-140` | Sem teste específico | INTENCIONAL / `INV` |
| ND-22 | Persistência local das etapas da aula | `aula.js:143-192,350,396,401` | Sem teste versionado (experimento ad hoc, A11) | INTENCIONAL / `INV` |
| ND-23 | Modal do quiz acessível (foco, `Esc`, `role=dialog`) | `aula.js:222-270`; `style.css:1997-2029` | `dom.test.js:127,204` cobrem `<h1>`; trap não provável em jsdom (`offsetParent`) | INTENCIONAL / `INV` |
| ND-24 | Sidebar injetada por JS com toggle/overlay | `sidebar.js:49-53,158-169`; `style.css:1331` | Sem teste de página a página | INTENCIONAL / `INV` |
| ND-25 | Hidratação dinâmica do cabeçalho | `sidebar.js:49-53`; `dashboard.js:73-81` | `dom.test.js:127,204` | INTENCIONAL / `IV` |
| ND-26 | Gate de pré-teste na introdução | `introducao.js:24-35,64-87`; `authController.js:62-69`; `Docs/API_Documentation.md:131` | `authFlows.test.js:160,186,204` | EXPERIMENTAL / `II` documental (A10-M2) |
| ND-27 | Falha fechada do `authMiddleware` sem `JWT_SECRET` | `authMiddleware.js:11-14`; `server.js:102-108` | `authFlows.test.js:140-151,249-262` | INTENCIONAL / `IV` |
| ND-28 | Projeção pública de opções sem o gabarito | `contentModel.js:66-79`; `progressService.js:99-117` | `contentFlows.test.js:161-175`; `diagnosticConfig.test.js:142` | INTENCIONAL / `IV` |
| ND-29 | Quality gates de CI (audit + sintaxe + limiares) | `.github/workflows/backend-tests.yml:24-66`; `jest.config.js:19-27` | Parse `js-yaml` 10 steps; 8/8 limiares; GitHub Actions não executado | INTENCIONAL / `INV` (estrutural) |
| ND-30 | Dark mode migrado para `html.dark` | `Front/public/style.css:1331,2960-3029`; `sidebar.js:268-273` | Experimento ad hoc da sessão anterior; não versionado | INTENCIONAL / `INV` |
| ND-31 | Deploy sem disco e banco de pré-teste aprovado | `render.yaml:1-27`; `config/storage.js:19-24`; `Back/docs/diagnostic-questions.json` (`approved`, v1.0) | A11 P0-3 fechado por leitura direta; deploy Render não executado | INTENCIONAL / `INV` (produção) |

**Total de itens ND: 31 (15 originais + 16 novos). Fora do denominador de 41 e fora do cálculo de 48,78%.**

---

## 6. Requisitos que DEPENDEM DE VALIDAÇÃO HUMANA

O parecer final do A11 é explícito: **homologação técnica parcial**, não integral. Os itens abaixo **não** podem ser promovidos a IV por evidência automática nesta esteira; nenhum dado foi simulado ou inventado.

| Requisito | O que depende de humano | Por que a suíte não resolve |
|---|---|---|
| **PB-07** | Nova aplicação do UEQ-S V2 e comprovação de QH > +0,80 | O catálogo é validado por `achievementsCatalog.test.js`, mas não existe nenhuma resposta V2 coletada |
| **PB-08** | Coleta pré/pós **pareada**, cálculo de ganho e Teste T; decisão do contrato documental | O mecanismo 403 está testado, porém `Docs/API_Documentation.md:131` contradiz o gate e A10-M2 aponta divergência sem a flag |
| **PB-09** | Recrutar N≥8, gravar sessões, SEQ, >90% de conclusão e <5 min | Só existem o protocolo e o CSV modelo; nenhuma sessão/resposta |
| **RF06 — conteúdo** | Popular `url_video` das 12 aulas e fornecer resumo rico no schema | `db_dump.json` tem 0/12 URLs e `database.js:151-162` não tem coluna `resumo`; o teste `dom.test.js:228` só prova que o player é criado quando a URL existe |
| **RNF05 — evidência visual** | Capturas/inspeção em smartphones, tablets e desktop, contraste e alvos de toque | A suíte jsdom não produz capturas; A11 regista Lighthouse/contraste/responsividade como não medidos |
| **RNF06 — evidência visual/medição** | Medição de carregamento ≤3 s em conexão estável após a V2 | Só existe o baseline FCP/LCP em `05_matriz_testes.csv` TC-08; nenhuma medição pós-V2 |

**Demais dependências humanas registadas pelo A11 (fora da lista obrigatória acima, sem alterar contagem):** deploy limpo no Render pelo Blueprint (`render.yaml:20-27`, `JWT_SECRET.generateValue`, `TURSO_* sync:false`, health check), leitor de tela e foco real de teclado (o trap de `Tab` depende de `offsetParent`, sempre `null` no jsdom), e integridade absoluta dos nove documentos originais (não rastreados, sem hash baseline — apenas hashes/mtimes atuais registados no parecer v1). Também dependem de decisão/evidência humana, sem mudar de status: PB-02 (Lighthouse), PB-03/PB-04/PB-05 (visual/cronometrado), PB-10 (restart em produção), PB-16 (execução remota do CI), PB-15 (baseline de hash) e RNF02 (FK em Turso).

---

## 7. Ressalvas finais que NÃO alteram o cômputo

| Origem | Ressalva | Reflexo na matriz |
|---|---|---|
| A10-M2 | Divergência de gate quando `REQUIRE_DIAGNOSTIC_PRETEST` está ausente: back libera, front bloqueia | RF03/PB-08 permanecem PI/II |
| A10-M4 | Idempotência concorrente do certificado provada só em SQLite; Turso sem homologação | RF15 mantém IV; item de homologação |
| A10-M6 | `progressService.js`/`progressModel.js` fora da instrumentação de cobertura | PB-11 mantém INV |
| A10-M7 | 12 vulnerabilidades em devDependencies do Front (1 critical em `websocket-driver`) | PB-17 mantém IV (escopo = produção high) |
| A10-M8 | `introducao.js:82-85` trata 503 de configuração como "conclua o pré-teste" | RF03 permanece PI |
| A10-M9 | `isIntroModule` duplicado em `progressService.js:326-328` e `contentService.js:9-11` | Sem mudança de status; risco de reintroduzir C1 |
| A10-M10 | Lacunas de teste: 401/404 vs 500/503 no `loadCertificado`, escape de `texto_instrucao`, `completed` com versão divergente (já coberto em `diagnosticStability.test.js:377`), `questions: []` | Sem mudança de status |
| A10-B1…B9 | `aria-controls` do toggle, `<h1>` transitório da aula, globais de escape duplicados, modal não fechado ao concluir, restauração de `process.env`, tipos de `dataEmissao`, controle de execução desatualizado, contrato 404 vs 200 do certificado, `.stat-of` sem fallback | Ressalvas de qualidade/contrato; nenhuma eleva status |
| A11 §4 | `03_CONTROLE_EXECUCAO.md` desatualizado; diretórios `testes/` e `consolidacao/` vazios na data do parecer; margem estreita de cobertura em `diagnosticService.js` (87,7%) e `contentService.js` (83,09% branches) | Sem mudança de status |

---

## 8. Conclusão

No estado final do working tree, com **um status limitante por requisito**, critério rigoroso de IV (código + teste/evidência real) e denominador de **41** requisitos originais:

> **Total IV = 20/41 = 48,78% (48,8%).**
> **IV + INV = 25/41 = 60,98% (61,0%).**

O número `19/41` da auditoria não é reproduzível porque somou status duplos e subcontou PB; o `14/18` da matriz de problemas não é comparável porque é uma declaração de estado sobre escopo e critério diferentes. As cinco promoções a IV verificáveis (PB-17, RF08, RF14, RF15, RNF04) e a regressão de governança (PB-18) explicam o ganho líquido de +4 em relação aos 16/41 recalculados da auditoria. Os 31 itens ND — 15 originais e 16 novos — ficam fora do denominador. A homologação final continua **parcial** (A11), dependente de deploy real, Lighthouse/contraste, leitor de tela/teclado, participantes V2 e baseline de hash.

---

*Emitido por AGENTE 02 — Rastreabilidade, ONDA 7. Nenhum código, teste, configuração ou auditoria original foi alterado; nenhum commit foi executado.*
