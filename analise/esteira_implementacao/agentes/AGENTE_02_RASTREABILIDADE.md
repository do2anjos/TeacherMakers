# AGENTE 02 — Rastreabilidade de Requisitos (revalidação no estado atual)

**Data:** 28/11/2026 · **Modo:** leitura (nenhum código/documento original alterado; nenhum commit)
**Raiz:** `C:\Users\Matheus Pinheiro\OneDrive - Am Tech\Área de Trabalho\TeacherMakers`
**Documento auditado:** `analise/auditoria_implementacao/02_MATRIZ_RASTREABILIDADE.md`
**Fontes conferidas:** `Docs/Elicitacao_Requisitos.md` (RF01..RF15, RNF01..RNF08) e `analise/matrizes/Matriz_Consolidada_de_Problemas.md` (PB-01..PB-18).

## 0. Método, baseline e regra de contagem

**Estado Git observado (não o HEAD):** HEAD `9ff22eb`; `git status --short` = **21 arquivos modificados + 2 entradas não rastreadas** (`analise/auditoria_implementacao/`, `opencode.json`); `git diff --stat` = 494 inserções / 94 remoções. A auditoria anterior afirmava `working tree` limpo (PB-18 = IV); **essa premissa não vale mais**.

**Baseline reexecutado nesta sessão (comando real, saída real):**
- `npx jest --runInBand --coverage --coverageDirectory=<temp>` → **6 suítes / 63 testes aprovados**, **92,09% statements**, 82,48% branches, 97,43% funcs, 94,05% lines (coverage direcionada a `%TEMP%`, sem gravar no repositório).
- `npm audit --omit=dev --audit-level=high` em `Back/` → **`found 0 vulnerabilities`** (executado agora, não heredado de relatório de outro agente).

**Legenda:** IV = implementado e validado · INV = implementado, não validado · PI = parcial · NI = não implementado · II = implementado incorretamente · AI = apenas interface · MS = mock/simulação · ND = não documentado · BL = bloqueado · OB = obsoleto.

**Regra de status primário adotada (necessária para contar sem duplicidade):** quando a auditoria atribuiu **dois status** a um mesmo requisito (ex.: `II + INV`, `AI (front) / IV (backend)`, `IV (vídeo) / NI (resumo)`), adoto o **status limitante** como status primário. Assim cada um dos 41 requisitos entra **uma única vez** na contagem. Isso difere da tabela §5 do documento original, que somou 5 PB + 12 RF + 2 RNF = 19 contando alguns status duplos e omitindo outros (ver §6).

**Evidência aceita:** código no working tree + teste Jest que falharia se a correção fosse revertida, ou evidência direta de configuração/comando executado nesta sessão. **Declaração de outro agente ou de relatório não é aceita como comprovação.**

---

## 1. Problemas Consolidados — PB-01 … PB-18

| ID | Status anterior | Status atual | Evidência código:linha (working tree) | Teste / evidência | Justificativa |
|---|---|---|---|---|---|
| PB-01 | II (+ INV código) | **II** | `Back/src/services/progressService.js:142-182` (`db.withTransaction`, `catch` só relança); `Back/src/config/database.js:84-101` (`BEGIN IMMEDIATE`/`COMMIT`/`ROLLBACK`, sem WAL/mutex); `Back/src/server.js:119` | `qualityFlows.test.js:87,98,123,149,173` | Transação e reconciliação existem e passam; **compensação, WAL e txQueue continuam ausentes**, mas a matriz `analise/matrizes/Matriz_Consolidada_de_Problemas.md:42` continua afirmando que existem. Inalterado. |
| PB-02 | PI | **PI** | `Front/public/style.css:16,2450,2480`; `Front/public/aula.html:24,70` (dois `<h1>`); `Front/public/script/aula.js:178-224,254-270` (modal com `role=dialog`, `aria-modal`, focus trap, Escape, `radiogroup`); `Front/public/script/api.js:6-9` | `contentFlows.test.js:161-175` (API); **nenhum teste de front/Lighthouse** | Houve ganho real de acessibilidade de teclado no quiz, porém **permanece sem artefato Lighthouse no repo** e com dois `<h1>` em `aula.html`. Não é IV. |
| PB-03 | PI | **PI** | `Front/public/style.css:158,2456-2461` | Nenhum teste; matriz cita validação em 3 resoluções (`Matriz_Consolidada_de_Problemas.md:44`) | Código inalterado no working tree; sem evidência anexada de tempo de tarefa. Inalterado. |
| PB-04 | INV | **INV** | `Back/src/services/contentService.js:13-42`; `Front/public/script/dashboard.js:547-551` | `qualityFlows.test.js:200-208`; `contentFlows.test.js:62` | Badge "Comece por Aqui" e bloqueio existem; **nenhum teste cronometrado <10 s**. Inalterado. |
| PB-05 | INV | **INV** | `Front/public/script/praticas.js:216-269` (`showModal`, foco, protocolo); `Front/public/style.css:2416` | `qualityFlows.test.js:123-147` (protocolo persistido) | Modal persistente implementado; sem evidência visual de retenção de foco no working tree. Inalterado. |
| PB-06 | IV | **IV** | `Back/src/models/userModel.js:22-37` (1º módulo `available`, demais `locked`); `authFlows.test.js:62`; `qualityFlows.test.js:200-203` | `authFlows.test.js:62`, `qualityFlows.test.js:200` | Testes confirmam estado inicial sem conclusão automática da introdução. Inalterado. |
| PB-07 | PI | **PI** | `Back/src/services/progressService.js:14-24,286-305`; `Back/src/config/achievements.js:5-30`; `Front/public/script/dashboard.js:157-216` (alterado só para escape HTML); kit em `analise/protocolos/Questionario_UEQ-S_V2.md` | `achievementsCatalog.test.js:10,20,27,34,40` | Catálogo validado; **nenhuma resposta UEQ-S V2 coletada**, meta QH > +0,80 não medida; `dashboard.js:71-74` mantém fallback duplicado. Inalterado. |
| PB-08 | II (+ IV mecanismo) | **II** | `Back/src/services/diagnosticService.js:259-262`; `Back/src/services/contentService.js:21-27,117-118`; `render.yaml:16-17` (novo: `DIAGNOSTIC_QUESTIONS_FILE`); `Front/public/script/introducao.js:30-35,71-75` (novo gate no front) | `contentFlows.test.js:99-110`; `qualityFlows.test.js:288-335` | **Lacuna fechada:** Blueprint agora declara `DIAGNOSTIC_QUESTIONS_FILE`. **Persiste a contradição:** `Docs/API_Documentation.md:131` afirma que onboarding não depende do pré-teste e `qualityFlows.test.js:331-335` garante 200 sem diagnóstico, enquanto o front bloqueia. Status documental permanece II. |
| PB-09 | BL | **BL** | `analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2.md`, `..._template.csv` | Nenhuma sessão/resposta localizada | N≥8, gravações, SEQ e <5 min não coletados. Inalterado. |
| PB-10 | INV (/ B produção) | **INV** | `Back/src/migrations/005_evidencia_foto_blob.js`; `progressService.js:135-156`; `progressController.js:7-24`; `config/storage.js:20-24`; **`render.yaml:7-17` (removidos `disk` 1 GB e `DATA_DIR`)** | `qualityFlows.test.js:123-147,173-198` (BLOB + GET da foto) | **Lacuna de config fechada:** o Blueprint não pede mais disco. Continua sem log bruto de restart em produção no working tree; BLOB validado localmente. Inalterado. |
| PB-11 | INV | **INV** | `Back/jest.config.js:9-27` (**novos thresholds** para `diagnosticService`, `diagnosticController`, `errorHandler` em `:25-27`); 8 arquivos instrumentados | Execução real: 63 testes, 92,09% stmts | Cobertura ampliada e estável, mas a "matriz formal completa" do backend e TC-14..23 seguem sem implementação. Inalterado. |
| PB-12 | IV | **IV** | `Back/src/config/logger.js:6-17`; `server.js:67,106`; `middlewares/errorHandler.js:25` | `diagnosticStability.test.js:68-80` | Log estruturado com correlação e teste de preservação de path. Inalterado. |
| PB-13 | IV | **IV** | `scripts/dossier/build_professional_dossier.py`, `build_dossier_zip.py`; `scripts/analysis/create_excel_matrix.py:18-25,202-203` | `--dry-run` 17/17 (relatório histórico) | Arquivos não modificados; sem nova execução nesta sessão, mas código de proteção presente. Inalterado. |
| PB-14 | IV (ausência conferida) | **IV** | `Back/tests/legacy` e `Back/tests/manual` inexistentes; 6 suítes no checkout | `git ls-files` + execução das 6 suítes | Ausência confirmada no working tree. Inalterado. |
| PB-15 | IV (com ressalva) | **IV** | `analise/matrizes/README.md:28` declara hash `DE0E9AD7…`; `Get-FileHash` real = `C343BA82…`; `Matriz_Consolidada_de_Problemas.md:2,6` (v2.0, 25/11) | Hash calculado nesta sessão | Canonicidade declarada, **hash da canônica continua divergente e a data no README continua 24/11**. Mantido IV (fato idêntico ao da auditoria), ressalva listada em pendências. |
| PB-16 | INV | **INV** | `.github/workflows/backend-tests.yml:1-34` (**novos**: `npm audit` em `:27-28`, `node --check` do front em `:29-34`) | Nenhum log de execução remota no working tree | Workflow versionado e ampliado, mas sem execução de CI reproduzível localmente. Inalterado. |
| PB-17 | INV | **IV** ⬆ | `Back/package-lock.json` (sqlite3 6.0.1, node-gyp 12.4.0, tinyglobby 0.2.15, fdir 6.5.0, picomatch 4.0.4); `.github/workflows/backend-tests.yml:27-28` | **`npm audit --omit=dev --audit-level=high` executado agora → `found 0 vulnerabilities`** | O problema original eram **5 high em produção**; verificado 0 high agora e com gate no CI. As 19 moderate em dev são risco aceito fora do escopo de PB-17. **Mudou de status.** |
| PB-18 | IV | **NI** ⬇ | `git status --short`: 21 arquivos ` M` + `?? analise/auditoria_implementacao/` + `?? opencode.json`; `git diff --stat` 494/94; HEAD `9ff22eb` | Nenhum teste (critério é estado do repositório) | A condição "árvore limpa" **regrediu**. Não é II: o controle simplesmente não está em vigor no estado atual. **Mudou de status.** |

---

## 2. Requisitos Funcionais — RF01 … RF15

| ID | Status anterior | Status atual | Evidência código:linha | Teste / evidência | Justificativa |
|---|---|---|---|---|---|
| RF01 | IV | **IV** | `Back/src/controllers/authController.js:10`; `Back/src/models/userModel.js:25-28` | `authFlows.test.js:54,62`; `qualityFlows.test.js:273` | Cadastro com nome/e-mail/nível/senha validado. Lacuna conhecida (validação só truthy) não é nova. |
| RF02 | IV | **IV** | `Back/src/services/authService.js:31-58` (`bcrypt.compare` `:39`, `jwt.sign` `:46`) | `authFlows.test.js:91,97,103,108` | Login e JWT testados. Inalterado. |
| RF03 | PI | **PI** | `Front/public/script/introducao.js:30-35,71-75` (novo bloqueio no **front**); `Back/src/controllers/authController.js:40-49` (sem gate); `Docs/API_Documentation.md:131` | `qualityFlows.test.js:331-335` garante **200 sem diagnóstico**; `authFlows.test.js:129-139` | **Nova contradição:** o front exige `status === 'completed'`, mas o backend e o teste permitem concluir onboarding sem pré-teste. Não pode ser IV; permanece PI. |
| RF04 | IV | **IV** | `Back/src/services/contentService.js:45-142`; `Front/public/script/dashboard.js:459-590` | `contentFlows.test.js:62,81,90` | Dashboard com módulos/percentual validado. Inalterado. |
| RF05 | IV | **IV** | `Back/src/services/contentService.js:13-42,117-118`; `progressService.js:84-94` | `contentFlows.test.js:99,119,144,179`; `qualityFlows.test.js:205-208` | Bloqueio 403 e trilha validados. `estado_acesso` escrito mas não usado na autorização (lacuna antiga). Inalterado. |
| RF06 | AI (player) / IV (estrutura) | **PI** ⬆ | `Front/public/script/aula.js:92-107` (**novo**: cria `<video controls>` se `url_video`); `:110-118` (resumo como texto, sem `innerHTML`); `Front/public/aula.html:94` | `db_dump.json`: **0/12 aulas com `url_video`**; schema `Back/src/config/database.js:156-161` não tem coluna `resumo`; **nenhum teste de front** | Código do player deixou de ser placeholder puro, mas **nenhuma aula renderiza vídeo de fato** e o "resumo" vem do fallback `descricao`. Melhorou de AI para PI; não é IV. |
| RF07 | IV (vídeo+quiz) / NI (resumo) | **PI** ⬆ | `Front/public/script/aula.js:112-118,133-147,307` (novo: `localStorage` para `video`/`resumo`/`quiz`); `Back/src/services/progressService.js:45` (`video_assistido` é o único sinal do backend) | `contentFlows.test.js:133,161`; `qualityFlows.test.js:237-238`; **nenhum teste da etapa "resumo"** | Etapa de resumo agora é registrada no cliente; **não há persistência servidor/estado oficial** para ela. Status limitante sobe de NI para PI. |
| RF08 | II | **IV** ⬆ | `Back/src/models/contentModel.js:66-79` (`SELECT id, questoes_id, texto, ordem` — **sem `correta`**); `Back/src/models/progressModel.js:65-72` (`findOpcaoById` interno com `SELECT *`); `progressService.js:98-115` (devolve só `acertou`) | `contentFlows.test.js:161-175` — `:173` `not.toHaveProperty('correta')` e `:174` exige exatamente as 4 chaves; `qualityFlows.test.js:230-235` | Gabarito vazou em `GET /aulas/:id` e foi removido; verificação continua server-side. **Mudou de status.** |
| RF09 | IV | **IV** | `Back/src/services/progressService.js:35-43,98-115`; `Front/public/script/aula.js:290-315` (novo `saveAulaStepState('quiz')` em `:307`) | `qualityFlows.test.js:224-238`; `contentFlows.test.js:161` | Feedback imediato e avanço só no acerto validados. Inalterado. |
| RF10 | IV | **IV** | `Front/public/script/praticas.js:38-139` (etapas), `:141-199` (navegação) | `contentFlows.test.js:186,206`; `qualityFlows.test.js:123` | Roteiros passo a passo presentes. Inalterado. |
| RF11 | PI | **PI** | `Front/public/script/praticas.js:59-101` (9 URLs `includes()` hardcoded, 3 pastas não usadas) | Nenhum teste de links no working tree | "Dinâmico" continua simulado por lista fixa. Inalterado. |
| RF12 | IV | **IV** | `Back/src/services/progressService.js:122-124` (≥100 caracteres); `progressController.js:101` (normalização); `praticas.js:178` | `qualityFlows.test.js:98-104,112-120` | Obrigatoriedade e limite validados. Divergência trim front/back é pendência antiga. Inalterado. |
| RF13 | IV | **IV** | `Back/src/services/progressService.js:125-139`; `Back/src/utils/imageValidation.js:12-20`; `progressController.js:7-24`; `migrations/005_evidencia_foto_blob.js` | `qualityFlows.test.js:87,98,123-147` | Upload obrigatório, assinatura de imagem e BLOB validados. Inalterado. |
| RF14 | PI | **IV** ⬆ | `Back/src/config/database.js:209-220` (`data_inicio` `:215`, `data_conclusao` `:216`), `:222-234` (`:228-229`), `:250-261` (`:256-257`), `:263-273` (`data_envio` `:271`); `progressModel.js:31-46,128-143`; `progressService.js:75-82,143-157` | `qualityFlows.test.js:118,125,134-139,202-203` consultam o banco após as operações e confirmam persistência; `authFlows.test.js:138` | **Correção de fato da auditoria:** a afirmação "data de início não localizada como coluna explícita" estava errada — as colunas existem no schema. Persistência de status/datas comprovada. |
| RF15 | AI (front) / IV (backend) | **IV** ⬆ | `Front/public/script/certificado.js:49-83,85-121` (**novo**: `loadCertificado` chama a API e habilita emissão/reemissão); `Front/public/script/api.js:105-110`; `progressService.js:185-227` (idempotente `jaEmitido` `:192-199,216`, consulta `:219-227`); `progressModel.js:145-158`; `progressController.js:108-127`; `progressRoutes.js:28-29`; `database.js:275-282` (`UNIQUE`) | `qualityFlows.test.js:220,242-257` — 400 antes da conclusão, 201 na 1ª emissão, **200 + mesmo código na 2ª**, GET 200 | Antes a UI estava sempre bloqueada e a 2ª emissão dava 500 por `UNIQUE`. Agora frontend consome API e backend é idempotente. **Mudou de status.** |

---

## 3. Requisitos Não Funcionais — RNF01 … RNF08

| ID | Status anterior | Status atual | Evidência código:linha | Teste / evidência | Justificativa |
|---|---|---|---|---|---|
| RNF01 | IV | **IV** | Front estático (`Front/public`) + Express em `Back/src/routes/*.js`; `render.yaml:1-41` | 6 suítes de integração via HTTP (`supertest`) | Arquitetura cliente-servidor/REST validada. Inalterado. |
| RNF02 | PI | **PI** | `Back/src/config/database.js:80,89` (`PRAGMA foreign_keys = ON` em SQLite local); `:161-281` (FKs no schema); modo Turso em `:70` e `createLibsqlExecutor:115` | `qualityFlows.test.js:118-119,194-197` (cascata/BLOB) | FK rigorosas no SQLite local; compatibilidade Turso/libSQL não medida. Inalterado. |
| RNF03 | IV | **IV** | `Back/src/services/authService.js:1,19` (`bcryptjs`, 10 rounds); `:39` (`compare`) | `authFlows.test.js:62,108` | Hash irreversível testado. Inalterado. |
| RNF04 | II | **IV** ⬆ | `Back/src/middlewares/authMiddleware.js:3,5-9` (import de `logger` e **503 controlado** quando `JWT_SECRET` falta); `:11-24` (401/verify); `diagnosticService.js:132-141` | `authFlows.test.js:151-165` — delete de `JWT_SECRET` → **503**, `sucesso:false`, mensagem compatível | F-02 (`ReferenceError` sem `JWT_SECRET`) corrigido e coberto por teste de regressão. Rotas protegidas usam `authMiddleware` (`progressRoutes.js:12`). **Mudou de status.** |
| RNF05 | PI | **PI** | `Front/public/style.css:158,2456-2461` (breakpoints 640/768/900/1024); `Front/public/script/sidebar.js:62-160` (novo toggle/overlay) | Nenhuma captura/anexo no working tree | Melhoria de navegação móvel, mas sem evidência visual; PB-03 parcial. Inalterado. |
| RNF06 | PI | **PI** | Baseline FCP/LCP em `analise/.../05_matriz_testes.csv` TC-08 | Nenhuma medição pós-V2 | Inalterado. |
| RNF07 | II | **II** | `Back/src/config/storage.js:10` (10 MB); `Back/src/utils/imageValidation.js:1-6` (aceita **WEBP** em `:5`), `:16` ("Use JPG, PNG ou WEBP"); `progressRoutes.js:7-10,21` (413 sem traduzir mensagem do multer) | `qualityFlows.test.js:98-116` (413, 415) | Requisito diz **somente JPG/PNG**; WEBP continua aceito e erro `LIMIT_FILE_SIZE` segue em inglês. Inalterado. |
| RNF08 | ND / não verificável | **ND** | Rotas com `:id` (ex.: `progressRoutes.js:15,16`); requisito sobre imersão da UI | Nenhum critério mensurável | Inalterado; fora do denominador de 41. |

---

## 4. Funcionalidades não documentadas nas matrizes

### 4.1 Os 8 itens ND originais — todos continuam não documentados

| ID | Funcionalidade | Evidência atual | Status |
|---|---|---|---|
| ND-01 | `GET /api/progress/evidencias/:token/foto` | `progressRoutes.js:15`; `progressController.js:7-24`; `qualityFlows.test.js:141-145` | `IV` / **ND (persiste)** |
| ND-02 | Gate `DIAGNOSTIC_REQUIRED` (403) | `contentService.js:21-27`; `progressService.js:33,101,131`; `render.yaml:14-17`; `contentFlows.test.js:99-110` | `IV` / **ND (persiste)** — agora com config no Blueprint e gate no front (`introducao.js:71-75`) |
| ND-03 | Consulta das respostas do pré-teste | `Front/public/script/pre-teste.js:89-112`, `pre-teste.html:29-36` | `IV` / **ND (persiste)** |
| ND-04 | Carrossel de painéis no dashboard | `Front/public/script/dashboard.js:83-114`, `home.html:133-178` | `IV` / **ND (persiste)** |
| ND-05 | Grid 2×2 de conquistas | `Front/public/style.css:2808-2810` | `IV` / **ND (persiste)** |
| ND-06 | 4 emblemas (expandiu de 2) | `Back/src/config/achievements.js:5-30`; `achievementsCatalog.test.js:10-40` | `IV` / **ND (persiste)** |
| ND-07 | Kit UEQ-S V2 | `analise/protocolos/Questionario_UEQ-S_V2.md`, `scripts/analysis/compare_ueqs_v2.py` | `INV` / **ND (persiste)** — nenhuma resposta coletada |
| ND-08 | `db_dump.json` versionado | `db_dump.json`; `seeder.js:6`; `.gitignore` | `IV` / **ND (persiste)** |

### 4.2 Novos itens ND surgidos no working tree

Todos ausentes de `analise/matrizes/Matriz_Consolidada_de_Problemas.md` e de `Docs/Elicitacao_Requisitos.md` (busca por `idempoten`, `jaEmitido`, `GET /progress/certificado`, `sidebar`, `tmEscapeHtml`, `localStorage`, `audit-level`, `syntax check`, `focus trap`, `aria-modal` → **zero ocorrências**).

| ID | Funcionalidade nova | Evidência código:linha | Teste / evidência | Status |
|---|---|---|---|---|
| ND-09 | `GET /api/progress/certificado` (consulta do certificado) | `progressRoutes.js:29`; `progressController.js:120-127`; `progressService.js:219-227`; `progressModel.js:145-158` | `qualityFlows.test.js:250-252` | `IV` / **ND novo** |
| ND-10 | Emissão idempotente de certificado (`jaEmitido`, 200 vs 201) | `progressService.js:192-199,216`; `progressController.js:111-114` | `qualityFlows.test.js:248,254-257` | `IV` / **ND novo** |
| ND-11 | Front do certificado passou a consumir a API (emissão/reemissão) | `Front/public/script/api.js:105-110`; `certificado.js:49-83,85-121` | Coberto indiretamente pelo teste de API; **sem teste de front** | `INV` / **ND novo** |
| ND-12 | Helper global `tmEscapeHtml` + sanitização de saída no front | `api.js:6-9`; `aula.js:254,257-266`; `dashboard.js:173,457,532,584-585`; `pre-teste.js:95-103` | **Sem teste de front** | `INV` / **ND novo** |
| ND-13 | Modal de quiz acessível por teclado (`role=dialog`, `aria-modal`, focus trap, Escape, `radiogroup`, rádio focável) | `aula.js:178-224,254-270`; `style.css:1986-2000` | **Sem teste de front** | `INV` / **ND novo** |
| ND-14 | Persistência local das etapas da aula em `localStorage` | `aula.js:133-147` (`getAulaStepKey`/`saveAulaStepState`), `:307` | **Sem teste** | `INV` / **ND novo** |
| ND-15 | Gate de onboarding no front (exige diagnóstico `completed`) | `introducao.js:30-35,71-75` | Contradiz `qualityFlows.test.js:331-335` | `II` / **ND novo** |
| ND-16 | Sidebar injetada via JS com toggle/overlay, `aria-expanded`/`aria-controls`, Escape e tema `html.dark` | `sidebar.js:56-160,260-278`; `style.css:1324-1337` (migração `body.dark` → `html.dark`) | **Sem teste de front** | `INV` / **ND novo** |
| ND-17 | CI ampliado com auditoria de produção e checagem de sintaxe do front | `.github/workflows/backend-tests.yml:27-34` | Config lida; `npm audit` executado localmente = 0; `node --check` não executado nesta sessão | `INV` / **ND novo** |
| ND-18 | Thresholds de cobertura ampliados para 3 arquivos | `Back/jest.config.js:25-27` | Execução real: 63 testes aprovados com os novos thresholds | `IV` / **ND novo** |

**Total de itens ND:** 8 originais + 10 novos = **18**. Eles **não entram no denominador de 41**.

---

## 5. Contagens consolidadas (status primário, sem dupla contagem)

| Status primário | PB | RF | RNF | Total (41) |
|---|:---:|:---:|:---:|:---:|
| IV — implementado e validado | 6 | 11 | 3 | **20** |
| INV — implementado, não validado | 5 | 0 | 0 | **5** |
| PI — parcialmente implementado | 3 | 4 | 3 | **10** |
| NI — não implementado | 1 | 0 | 0 | **1** |
| II — implementado incorretamente | 2 | 0 | 1 | **3** |
| AI — apenas interface | 0 | 0 | 0 | **0** |
| MS — mock/simulação | 0 | 0 | 0 | **0** |
| ND — não documentado | 0 | 0 | 1 | **1** |
| BL — bloqueado | 1 | 0 | 0 | **1** |
| OB — obsoleto | 0 | 0 | 0 | **0** |
| **Total** | **18** | **15** | **8** | **41** |

### Percentual recalculado

- **Denominador: 41 requisitos originais** (18 PB + 15 RF + 8 RNF). Os 18 itens ND são funcionalidades descobertas e ficam **fora**.
- **Conclusão comprovada (critério rigoroso: só IV): 20/41 = 48,78% → 48,8%.**
- **Implementado (IV + INV): 25/41 = 60,98% → 61,0%.**
- Parciais **não** contam; `II`, `AI`, `MS`, `BL`, `NI` contam como não concluídos.
- Base anterior, **recalculada com a mesma regra de status primário**: 16/41 = **39,0%** (PB 6 + RF 8 + RNF 2). Ganho líquido: **+4 requisitos** (5 promoções a IV, 1 regressão).

### Por que não comparar 14/18 com 19/41 (ou com 20/41)

1. **14/18** é o número de PB marcados **RESOLVIDO** na matriz (`Matriz_Consolidada_de_Problemas.md:71`) — escopo **somente PB**, e inclui itens que a auditoria classificou como INV/II (PB-01, PB-08, PB-10, PB-11, PB-16, PB-17). É uma **declaração de estado**, não uma medição de IV.
2. **19/41** do documento original (`02_MATRIZ_RASTREABILIDADE.md:103`) vem da tabela §5 (PB 5 + RF 12 + RNF 2), que **soma status duplos** (RF06, RF07, RF15 contam como IV mesmo sendo AI/NI em partes) e **subconta PB** (PB-14, PB-18 são IV nas linhas, mas não entraram no 5). Não é comparável linha a linha.
3. O **20/41 (48,8%)** desta revalidação usa **um status por requisito** e exige código + teste/evidência no working tree. A coincidência numérica com o "19" antigo é casual; a **composição** é diferente.

---

## 6. Requisitos que mudaram de status

| ID | Anterior → Atual | Arquivo:linha que prova | Teste que prova (ou ausência) |
|---|---|---|---|
| PB-17 | INV → **IV** | `.github/workflows/backend-tests.yml:27-28`; `Back/package-lock.json` | `npm audit --omit=dev --audit-level=high` executado nesta sessão → `found 0 vulnerabilities` |
| PB-18 | IV → **NI** | `git status --short` (21 ` M` + 2 `??`); `git diff --stat` 494/94 | Nenhum (regressão de governança, não coberta por teste) |
| RF06 | AI → **PI** | `Front/public/script/aula.js:92-118`; `db_dump.json` (0/12 `url_video`) | Nenhum teste de front; schema sem coluna `resumo` (`database.js:156-161`) |
| RF07 | NI → **PI** | `Front/public/script/aula.js:112-118,133-147,307` | Nenhum teste da etapa resumo |
| RF08 | II → **IV** | `Back/src/models/contentModel.js:66-79`; `progressModel.js:65-72`; `progressService.js:98-115` | `contentFlows.test.js:161-175` (`:173-174` proíbe `correta`); `qualityFlows.test.js:230-235` |
| RF14 | PI → **IV** | `Back/src/config/database.js:215-216,228-229,256-257,271`; `progressModel.js:31-46,128-143` | `qualityFlows.test.js:118,125,134-139,202-203`; `authFlows.test.js:138` |
| RF15 | AI → **IV** | `Front/public/script/certificado.js:49-121`; `api.js:105-110`; `progressService.js:185-227`; `progressController.js:108-127`; `progressRoutes.js:28-29` | `qualityFlows.test.js:242-257` (400 → 201 → GET 200 → 200 idem) |
| RNF04 | II → **IV** | `Back/src/middlewares/authMiddleware.js:3,5-9` | `authFlows.test.js:151-165` (503 sem `JWT_SECRET`) |

**Não mudaram de status, mas tiveram evidência alterada:** PB-08 (novo `DIAGNOSTIC_QUESTIONS_FILE` em `render.yaml:16-17` e gate no front — permanece II pela contradição com `Docs/API_Documentation.md:131`), PB-10 (`render.yaml` sem disco/DATA_DIR — permanece INV), PB-11 (novos thresholds — permanece INV), PB-16 (novos passos de CI — permanece INV), RF03 (novo gate no front, mas backend/teste permitem onboarding sem diagnóstico — permanece PI).

---

## 7. Pendências

1. **Working tree sujo (PB-18/NI)** — 21 arquivos modified + 2 untracked; impede governança e invalida a referência de auditoria anterior.
2. **Contradição onboarding × pré-teste (RF03/ND-15)** — `introducao.js:71-75` bloqueia; `qualityFlows.test.js:331-335` e `Docs/API_Documentation.md:131` afirmam o contrário. Precisa de decisão de contrato + teste de ponta a ponta.
3. **Hash da matriz canônica divergente (PB-15)** — `analise/matrizes/README.md:28` registra `DE0E9AD7…`; real `C343BA82…`; data 24/11 vs 25/11 (`Matriz_Consolidada_de_Problemas.md:2`).
4. **Evidências ausentes de Lighthouse/visual (PB-02, PB-03, RNF05)** e dois `<h1>` em `aula.html:24,70`.
5. **Conteúdo sem vídeo (RF06)** — 0/12 aulas com `url_video` em `db_dump.json`; player criado em `aula.js:96` nunca é exercised; sem teste de front.
6. **Etapa "resumo" sem persistência backend (RF07)** — apenas `localStorage`; sem teste.
7. **RNF07 (II)** — WEBP aceito em `imageValidation.js:5,16` e erro `LIMIT_FILE_SIZE` em inglês (`progressRoutes.js:21`).
8. **PB-01 (II)** — documentação afirma WAL/txQueue/compensação inexistentes; `progressService.js:180-182` só relança.
9. **PB-09 (BL)** — N≥8, gravações, SEQ e <5 min sem coleta; **PB-07/ND-07** sem resposta UEQ-S V2.
10. **CI sem execução registrada no repo (PB-16)** — workflow ampliado mas sem log/check run anexado; `node --check` do front não executado nesta sessão.
11. **Moderates em dev (PB-17)** — 19 vulnerabilidades `moderate` fora do escopo do problema original, risco aceito; não alteram o IV de PB-17.
12. **Slides do Drive hardcoded (RF11)** — 9 URLs em `praticas.js:59-101`, 3 pastas não usadas.

---

## 8. Conclusão

No estado **atual do working tree**, com critério rigoroso (IV + evidência real), a conclusão comprovada é **20 de 41 requisitos (48,8%)**. A auditoria anterior reportou 19/41 (46,3%), mas esse número foi obtido com contagem dupla de status; recalculado com a mesma regra deste relatório, o baseline era 16/41 (39,0%). O ganho líquido de **+4 requisitos** vem das correções verificáveis em `contentModel.js` (gabarito), `database.js`/`progressService.js` (datas e certificado), `authMiddleware.js` (503) e `npm audit` (0 high), **descontada a regressão de governança (PB-18)**.

Os 8 itens ND originais **continuam não documentados** e **surgiram 10 novos**, Notavelmente as duas rotas de certificado adicionadas no working tree (consulta e emissão idempotente). Nenhum deles entra no denominador de 41.

**Recomendação de rastreabilidade:** antes de qualquer novo marco, (a) consolidar o working tree com commits temáticos, (b) resolver a contradição onboarding/pré-teste com teste de integração, e (c) atualizar a matriz canônica e seu hash — sem isso, o percentual de 48,8% permanece auditável, mas a governança que o sustenta não.
