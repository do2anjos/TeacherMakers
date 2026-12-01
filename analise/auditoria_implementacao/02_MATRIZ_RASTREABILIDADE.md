# Auditoria Individual de Requisitos — TeacherMakers

**Legenda de status real (conforme §6 do escopo):**
`IV` = IMPLEMENTADO E VALIDADO · `INV` = IMPLEMENTADO — NÃO VALIDADO · `PI` = PARCIALMENTE IMPLEMENTADO · `NI` = NÃO IMPLEMENTADO · `II` = IMPLEMENTADO INCORRETAMENTE · `AI` = APENAS INTERFACE · `MS` = MOCK OU SIMULAÇÃO · `ND` = NÃO DOCUMENTADO · `BL` = BLOQUEADO · `OB` = OBSOLETO

**Confiança:** A = código lido + execução/evidência direta; M = código lido sem execução de integração; B = depende de ambiente externo.

---

## 1. Problemas Consolidados (PB-01 … PB-18)

| ID | Descrição original (resumo) | Status declarado | Status real | Evidências (arquivo:linha) | Lacunas | Prio | Conf |
|---|---|---|---|---|---|---|---|
| PB-01 | Gravação parcial em `/progress/pratica/finish` | RESOLVIDO | **II** (documental) + `INV` (código) | `progressService.js:142` (`db.withTransaction`), `:180-182` (catch só relança); `database.js:84-101` (BEGIN/COMMIT/ROLLBACK, sem WAL/mutex); `server.js:119`; `qualityFlows.test.js` 13 testes | Matriz cita WAL/txQueue e compensação inexistentes; "31 testes" defasado | P1 | A |
| PB-02 | Acessibilidade (Lighthouse 50/100) | RESOLVIDO | **PI** | `style.css:16` (#3b5ce4), `:2438` focus-visible, `:2468` reduced-motion; `<main>` em `index.html`; `aula.html:24,70` dois `<h1>`; `aula.js:177-183` quiz sem teclado | Sem relatório Lighthouse no repo; sem leitor de tela; dois h1 | P2 | M |
| PB-03 | Responsividade tablet 768–1024px | RESOLVIDO | **PI** | `style.css:158` min-height 48px; `@media 768-1024` em `:2444-2453`; validação declarada em 3 resoluções | Critério original "<5 min" não medido/anexado | P2 | M |
| PB-04 | Hesitação para localizar Módulo 1 | PARCIALMENTE RESOLVIDO | **INV** (coerente) | `dashboard.js:547-551` badges; `contentService.js:13-42`; `qualityFlows.test.js:200` | Falta teste cronometrado <10s | P3 | A |
| PB-05 | Toast efêmero de confirmação | PARCIALMENTE RESOLVIDO | **INV** (coerente) | `praticas.js:216-269` showSuccessModal, `:268` showModal; `style.css:2416-2432`; `qualityFlows.test.js:123-147` | Sem evidência visual de retenção de foco; TC-18 planejado | P3 | A |
| PB-06 | Módulo intro concluído no 1º login | RESOLVIDO | **IV** | `userModel.js:22-37` (available/locked); `authFlows.test.js:62`; `qualityFlows.test.js:200`. Overview v2.0 afirma o contrário (documento desatualizado) | Nenhuma funcional | P3 | A |
| PB-07 | QH UEQ-S neutra (+0,31) | PARCIALMENTE RESOLVIDO | **PI** (coerente) | `achievements.js:5-30` 4 emblemas; `achievementsCatalog.test.js` 5 testes; kit UEQ-S V2 em `analise/protocolos/`; `dashboard.js:71-74` fallback duplicado | Nenhuma resposta V2; meta QH>+0,80 não medida; catálogo duplicado no front | P4 | A |
| PB-08 | Ausência de pré-teste pareado | RESOLVIDO ⚠️ | **II** (status) + `IV` (mecanismo) | `diagnosticService.js:259-262` isPretesteConcluido; `contentService.js:21-27,117-118` gate 403; `contentFlows.test.js:99`; JSON aprovado v1.0. A própria evidência diz "pendente coleta pareada"; `Docs/API_Documentation.md:129-131` nega o gate | Status deveria ser PARCIAL; doc da API contradiz; Blueprint omite `DIAGNOSTIC_QUESTIONS_FILE` | P4 | A |
| PB-09 | Amostra N=2, sem gravações | PENDENTE | **BL** | Protocolo V2 e CSV modelo prontos; nenhuma sessão/resposta localizada | N≥8, SEQ, >90% conclusão, <5 min — nenhum coletado | P2 | A |
| PB-10 | Perda de dados no filesystem efêmero | RESOLVIDO ⚠️ | **INV** (código) / **B** (produção) | `migrations/005_evidencia_foto_blob.js`; `progressService.js:135-172`; `progressController.js:10-18`; `storage.js:22-24`; `render.yaml:6-10` ainda declara disk 1GB | Restart real no Render é narrativa, sem log bruto; BLOB exige JWT na rota; `migrateUploads.js` desatualizado | P1 | A/M |
| PB-11 | Cobertura limitada a poucos arquivos | RESOLVIDO ⚠️ | **INV** | `jest.config.js:9-24` 8 arquivos instrumentados, 5 com threshold; 6 suítes/62 testes executados: 92,21% stmts; CI `d1471e5` success | Alegações 31/55/60 defasadas; `diagnosticService.js` 87,87% sem threshold; TC-14..23 planejados | P2 | A |
| PB-12 | Ausência de logs estruturados | RESOLVIDO | **IV** | `logger.js` (Winston JSON); `server.js:67-74` (http_request + correlação); `errorHandler.js:25`; `diagnosticStability.test.js:68` | Retenção/rotação não definida | P3 | A |
| PB-13 | Caminhos de scripts documentais | RESOLVIDO | **IV** | `build_professional_dossier.py`, `build_dossier_zip.py` (analise/* + --dry-run); `create_excel_matrix.py:18-25,202-203` anti-sobrescrita | Validação 17/17 não reexecutada; limpeza de temporários sem `finally` | P2 | A |
| PB-14 | Testes legados sem equivalência | RESOLVIDO | **IV** (ausência conferida) | `Back/tests/legacy` e `manual` não existem; 6 suítes no checkout; `README.md` raiz ainda diz que estão preservados | Equivalência "100%" é documental; README desatualizado | P3 | A |
| PB-15 | Duplicidade de matrizes | RESOLVIDO | **IV** com ressalva | `analise/matrizes/README.md` declara canônica; hashes das 3 cópias históricas conferem | **Hash da canônica v2 divergente** (`README:28` DE0E9AD7 vs real C343BA82); data 24/11 vs 25/11 | P3 | A |
| PB-16 | Workflow não versionado | RESOLVIDO ⚠️ | **INV** | `.github/workflows/backend-tests.yml:1-26` (push/PR em release/**, Node 22, npm ci, test:coverage); check run `d1471e5` = success via API GitHub | Sem lint/audit/front; evidência cita "31 testes" defasado; nenhum log no repo | P2 | A/M |
| PB-17 | 5 vulnerabilidades high | RESOLVIDO | **INV** | Lockfile confere sqlite3 6.0.1, node-gyp 12.4.0, tinyglobby 0.2.15, fdir 6.5.0, picomatch 4.0.4; `npm audit --omit=dev` = 0 (sessão anterior) | 19 moderate em dev (jest/nodemon/glob) exigem downgrade major — risco aceito documentado | P2 | A/M |
| PB-18 | Working tree sujo | RESOLVIDO | **IV** | `git status --short` vazio; HEAD `9ff22eb`; commits temáticos | Documento cita HEAD f908a06 (sequência plausível mas não rastreável) | P3 | A |

---

## 2. Requisitos Funcionais (RF01 … RF15) — `Docs/Elicitacao_Requisitos.md`

| ID | Descrição (resumo) | Status declarado | Status real | Evidências | Lacunas | Prio | Conf |
|---|---|---|---|---|---|---|---|
| RF01 | Cadastro (nome, e-mail, nível, senha) | Implementada | **IV** | `authController.js:10`, `userModel.js:25-28`, `authFlows.test.js:54` | Validação só "truthy", sem formato de e-mail/força de senha | Alta | A |
| RF02 | Autenticar por e-mail/senha | Implementada | **IV** | `authService.js:31-58`, `authFlows.test.js:91-108` | Sem refresh/revogação de token | Alta | A |
| RF03 | Onboarding no 1º acesso | Implementada | **PI** | `authController.js:40-53`, `userModel.js:40-47`, `introducao.js:57-73` | Link "obrigatório" não bloqueia conclusão (F-04) | Média | A |
| RF04 | Dashboard com módulos e progresso | Implementada | **IV** | `contentService.js:45-142`, `dashboard.js`, `home.html:73` | Critério <10s (PB-04) não medido | Alta | A |
| RF05 | Bloqueio estruturado de módulos/aulas | Implementada | **IV** | `contentService.js:13-42`, 403 em `contentFlows.test.js:99,119,144,176` | `estado_acesso` escrito mas nunca lido para autorização | Alta | A |
| RF06 | Sala com player de vídeo e resumo | Implementada | **AI** (player) / **IV** (estrutura) | `aula.html:93-97` placeholder; `url_video` vazio em 12/12; `aula.js:88,90` usa `resumo` inexistente no schema | Nenhum `<video>`/iframe; resumo rico nunca aparece | Alta | A |
| RF07 | Marcar vídeo e resumo concluídos | Implementada | **IV** (vídeo+quiz) / **NI** (resumo) | `complete-video-btn`, `progressModel.js:34-38`, `progressService.js:35-43` | Requisito fala em etapa de resumo separada; código só vídeo+quiz | Alta | A |
| RF08 | Quiz interativo ao final da aula | Implementada | **II** (gabarito vaza) | `contentService.js:180-195`, `contentModel.js:66-73`, `aula.js:157-231` | F-01 (correta devolvida) | Alta | A |
| RF09 | Feedback imediato e avanço só no acerto | Implementada | **IV** | `progressService.js:98-115`, `:35-43`, `aula.js:203-231` | — | Alta | A |
| RF10 | Roteiros passo a passo nas práticas | Implementada | **IV** | `praticas.js:38-139`, `contentFlows.test.js:203` | — | Alta | A |
| RF11 | Slide dinâmico com links do Drive | Parcialmente implementada | **PI** | `praticas.js:59-101` (9 URLs, 3 pastas nunca usadas), 9/9 links responderam | "Dinâmico" é `includes()` hardcoded; sem validação em tempo real | Média | M |
| RF12 | Diário de Bordo obrigatório | Implementada | **IV** | `progressService.js:122-124` ≥100 chars; `praticas.js:178` | Divergência trim front/back (M12 do front) | Alta | A |
| RF13 | Foto da Atividade obrigatória | Implementada | **IV** | `progressService.js:125-139`, `imageValidation.js:12-20`, `progressController.js:10-18` | Erro `LIMIT_FILE_SIZE` chega em inglês | Alta | A |
| RF14 | Persistência de status e datas | Implementada | **PI** | `database.js:209-272` (progresso_*), `data_conclusao` em `:81`, `data_envio` em `:157` | "Data de início" não localizada como coluna explícita | Alta | M |
| RF15 | Certificado com nome/carga/código | Implementada | **AI** (front) / **IV** (backend) | `progressService.js:185-206`, `certificados.codigo_validacao UNIQUE` em `database.js:278`; `certificado.js:1-29` não chama API | 2ª emissão → 500 por UNIQUE não mapeado; UI sempre bloqueada | Alta | A |

---

## 3. Requisitos Não Funcionais (RNF01 … RNF08)

| ID | Descrição (resumo) | Status real | Evidências | Lacunas | Conf |
|---|---|---|---|---|---|
| RNF01 | Cliente-servidor, API RESTful | **IV** | Front estático + Express API em `Back/src/routes` | — | A |
| RNF02 | SQLite com FK rigorosas | **PI** | `database.js` cria schema com FK; `PRAGMA foreign_keys` em conexões locais | Turso é libSQL; compatibilidade de FK não medida | M |
| RNF03 | Hash irreversível de senha | **IV** | `bcryptjs` (10 rounds) em `authService.js:5,19`; `authFlows.test.js:62` | — | A |
| RNF04 | JWT em rotas protegidas | **II** | `authMiddleware.js:16-22`; `diagnosticService.js:132-141` revalida usuário | `ReferenceError` sem JWT_SECRET (F-02); maioria dos endpoints não revalida usuário ativo | A |
| RNF05 | Interface responsiva mobile-first | **PI** | Breakpoints 640/768/900/1024 em `style.css`; 48px global | Sem capturas/anexos; PB-03 parcialmente medido | M |
| RNF06 | Carregamento ≤ 3 s | **PI** | Baseline FCP 0,5s/LCP 2,0s em `05_matriz_testes.csv` TC-08 | Nenhuma medição pós-V2 | M |
| RNF07 | Upload ≤10MB, só JPG/PNG | **II** | `storage.js:10-12`, `imageValidation.js:17` aceita JPG/PNG/**WEBP** | Divergência JPG/PNG vs WEBP; `LIMIT_FILE_SIZE` em inglês | A |
| RNF08 | URLs/botões sem IDs explícitos | **ND / não verificável** | Rotas usam `:id`, mas requisito é sobre imersão da UI | Sem critério mensurável declarado | B |

---

## 4. Funcionalidades NÃO DOCUMENTADAS nas matrizes

| ID | Funcionalidade | Evidência | Status |
|---|---|---|---|
| ND-01 | Endpoint `GET /api/progress/evidencias/:token/foto` | `progressRoutes.js:15`, `progressController.js:7-24` | `IV` (código) / `ND` |
| ND-02 | Gate `DIAGNOSTIC_REQUIRED` (403) | `contentService.js:21-27` + `progressService.js:33,101,131` | `IV` / `ND` — alcance maior que o declarado em PB-08 |
| ND-03 | Tela de consulta das respostas do pré-teste | `pre-teste.js:89-112`, `pre-teste.html:29-36` | `IV` / `ND` |
| ND-04 | Carrossel de painéis no dashboard | `dashboard.js:83-114`, `home.html:133-178` | `IV` / `ND` |
| ND-05 | Grid 2x2 de conquistas | `style.css:2796-2804` | `IV` / `ND` |
| ND-06 | 4 emblemas (expansão de 2 para 4) | `achievements.js:5-30` | `IV` / `ND` |
| ND-07 | Kit UEQ-S V2 (questionário + CSV + script) | `analise/protocolos/Questionario_UEQ-S_V2.md`, `scripts/analysis/compare_ueqs_v2.py` | `INV` / `ND` |
| ND-08 | `db_dump.json` versionado | commit `05316f1`, `.gitignore:30` removido | `IV` / `ND` |

---

## 5. Contagens consolidadas

| Status real | PB | RF | RNF | ND | Total |
|---|:---:|:---:|:---:|:---:|:---:|
| IMPLEMENTADO E VALIDADO (IV) | 5 | 12 | 2 | 4 | **23** |
| IMPLEMENTADO — NÃO VALIDADO (INV) | 7 | 0 | 0 | 1 | **8** |
| PARCIALMENTE IMPLEMENTADO (PI) | 4 | 3 | 3 | 0 | **10** |
| NÃO IMPLEMENTADO (NI) | 0 | 1 (parcial RF07) | 0 | 0 | **1** |
| IMPLEMENTADO INCORRETAMENTE (II) | 5 | 2 | 2 | 0 | **9** |
| APENAS INTERFACE (AI) | 2 | 2 | 0 | 0 | **4** |
| MOCK OU SIMULAÇÃO (MS) | 1 | 0 | 0 | 0 | **1** |
| NÃO DOCUMENTADO (ND) | 0 | 0 | 1 | 8 | **9** |
| BLOQUEADO (BL) | 1 | 0 | 0 | 0 | **1** |
| OBSOLETO (OB) | 0 | 0 | 0 | 0 | **0** |

**Total de requisitos auditados:** 18 PB + 15 RF + 8 RNF + 8 ND = **49** (sem dupla contagem: ND são itens adicionais).
**Denominador para percentual de conclusão comprovada:** 41 requisitos originais (18+15+8). Implementados e validados: 19/41 = **46,3%**. Somando implementados não validados: 27/41 = **65,9%**.

> Regras de cálculo: (1) parciais **não** contam como concluídos; (2) `II`, `AI`, `MS`, `BL`, `NI` contam como não concluídos; (3) `ND` não entra no denominador original, pois são funcionalidades descobertas.

---

## 6. Divergências declarado × real (resumo)

| ID | Declarado | Real | Natureza |
|---|---|---|---|
| PB-01 | RESOLVIDO (WAL, compensação, 31 testes) | Transação existe; WAL/compensação não; 62 testes | Documental |
| PB-02 | RESOLVIDO (Lighthouse 100) | Código parcial; sem artefato; 2 h1 | Evidência ausente |
| PB-07 | PARCIAL (60/60) | 62 testes; catálogo duplicado no front | Contagem |
| PB-08 | RESOLVIDO | Coleta pareada falta; doc da API nega gate | Status + contradição |
| PB-10 | RESOLVIDO (disco/restart) | BLOB no código; restart narrativo; Blueprint ainda pede disco | Evidência + config |
| PB-11 | RESOLVIDO (55/55, 92,3%) | 62 testes, 92,21%; diagnosticService sem threshold | Contagem + lacuna |
| PB-15 | RESOLVIDO (hash canônico) | Hash divergente no README | Integridade |
| PB-16 | RESOLVIDO (CI 100%) | CI success verificado, mas 31 testes citados | Contagem |
| PB-17 | RESOLVIDO (55/55) | 62 testes; 19 moderate em dev | Contagem |
| PB-18 | RESOLVIDO (HEAD f908a06) | HEAD real 9ff22eb | Rastreabilidade |
