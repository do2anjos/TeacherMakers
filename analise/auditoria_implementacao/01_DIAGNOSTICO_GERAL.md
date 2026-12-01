# Auditoria Técnica de Implementação — TeacherMakers

## Diagnóstico Geral

**Data da auditoria:** 28/11/2026
**Branch auditada:** `release/2.0-baseline-de-avaliacao`
**HEAD auditado:** `9ff22eb` (`Feito até o PB-11`)
**Natureza:** investigativa, somente leitura. Nenhum arquivo de código ou matriz original foi alterado.
**Critério de verdade:** código-fonte, migrations, rotas, schema e execuções de teste — não a documentação.

---

## 1. Síntese executiva

O sistema TeacherMakers possui um **núcleo backend funcional e coerente**: autenticação JWT, conteúdo sequencial com gate, progresso, quizzes, práticas com evidência em BLOB, diagnóstico versionado, conquistas centralizadas, certificados e logging estruturado existem, estão conectados e são exercitados por **6 suítes / 62 testes** com **92,21% de cobertura de statements** no conjunto instrumentado. O CI do commit `d1471e5` foi verificado como **success** via API pública do GitHub.

Contudo, a auditoria encontrou **divergências relevantes** entre o que as matrizes declaram e o que o código/ambiente efetivamente entregam. Os problemas não são majoritariamente "falta de código", e sim: **(a) segurança**, **(b) integração front-back incompleta**, **(c) evidências documentais desatualizadas ou ausentes** e **(d) configuração de produção não declarada no Blueprint**.

A afirmativa central que melhor resume o estado real:

> O backend está funcional e majoritariamente alinhado ao declarado; o frontend contém diversas funcionalidades que existem apenas como casca visual ou que não persistem estado; a documentação está em estados temporais distintos e superestima a completude de PB-02, PB-08, PB-10, PB-11 e PB-16.

---

## 2. Achados de maior severidade (com evidência)

| # | Achado | Status real | Evidência | Impacto |
|---|---|---|---|---|
| **F-01** | Gabarito de quiz de aula é devolvido ao aluno | **IMPLEMENTADO INCORRETAMENTE** | `Back/src/models/contentModel.js:66-73` (`SELECT * FROM opcoes`) + `Back/src/services/contentService.js:180-195` devolve `quiz[].opcoes[]` com a coluna `correta`. Teste `contentFlows.test.js:169-171` verifica só `texto`. Documentação promete "gabarito protegido" (`Docs/Alterações/Overview…:22`). | Fraude / perda de validade das avaliações |
| **F-02** | `authMiddleware` lança `ReferenceError` quando `JWT_SECRET` falta | **IMPLEMENTADO INCORRETAMENTE** | `Back/src/middlewares/authMiddleware.js:5-7` usa `logger` sem importar, fora do `try` (que começa em `:16`). Verificação empírica em memória: `THROWN=ReferenceError: logger is not defined`. Express 5 → 500 genérico em vez de 401/503. | Falha de configuração vira erro opaco |
| **F-03** | Sidebar global nunca é injetada | **APENAS INTERFACE** | `Front/public/script/sidebar.js:52-89` (`injectSidebar`) recebe `activeId` mas nunca o usa e não cria `<aside class="sidebar">`. Nenhum HTML contém a sidebar; CSS em `style.css:859-918` está órfão. | Sem navegação global entre Jornada/Conquistas/Certificado |
| **F-04** | Pré-teste "obrigatório" é burlável no onboarding | **PARCIALMENTE IMPLEMENTADO** | `Front/public/script/introducao.js:57-73`: o botão "Concluir" chama `PATCH /auth/onboarding` sem consultar `getDiagnostic()`. O link "Iniciar pré-teste (obrigatório)" é apenas decorativo. Gate backend protege módulos, não o onboarding. | Aluno conclui onboarding sem linha de base |
| **F-05** | Modo escuro não funciona fora do dashboard | **IMPLEMENTADO INCORRETAMENTE** | `Front/public/script/theme.js:1-6` aplica classe em `document.documentElement` (`html.dark`), mas `style.css:1324-1339` define `body.dark`. `sidebar.js:173-184` aplica `body.dark` só em home/aula/certificado. | 7 páginas ignoram a preferência |
| **F-06** | Progresso das etapas da aula não persiste | **PARCIALMENTE IMPLEMENTADO** | `Front/public/script/aula.js:93-115`: `getAulaStepKey()` definida e nunca chamada; `saveAulaStepState()` altera só variável em memória. Backend grava apenas `video_assistido` ao concluir. | Recarregar volta ao passo 1 |
| **F-07** | Quiz de aula não é operável por teclado/leitor de tela | **PARCIALMENTE IMPLEMENTADO** | `aula.html:130-166` + `aula.js:177-183`: radios com `display:none`, seleção por `onclick` no `<label>`; sem `role="dialog"`, `aria-modal`, focus trap ou Escape. | Contraria PB-02 (acessibilidade) |
| **F-08** | Página de certificado é estática | **APENAS INTERFACE** | `Front/public/certificado.html:69-82` + `script/certificado.js:1-29`: sempre "bloqueado", nenhuma chamada a `getModulos` ou `emitirCertificado`. Endpoint `POST /api/progress/certificado/emitir` existe mas é nunca usado pelo front. | RF15 não entregue ao usuário final |
| **F-09** | `render.yaml` não declara `DIAGNOSTIC_QUESTIONS_FILE` | **BLOQUEADO** (config) | `render.yaml:13-31` declara 9 chaves, sem `DIAGNOSTIC_QUESTIONS_FILE`. Código exige-a (`diagnosticService.js:63-68`), senão `/api/diagnostic` → 503. Com `REQUIRE_DIAGNOSTIC_PRETEST=true` (`:20-21`), ninguém conclui o pré-teste e todos os módulos não-intro ficam 403. A env var foi adicionada manualmente no painel do Render via API, mas o Blueprint permanece divergente. | Re-deploy limpo pode travar o produto |
| **F-10** | Síntese da matriz canônica soma 19, mas há 18 PBs | **IMPLEMENTADO INCORRETAMENTE** (documental) | `Matriz_Consolidada_de_Problemas.md:71-75`: 14+3+1+1=19; planilha `Painel de acompanhamento` F6:G10 traz 14+3+1+0=18, correto. Linha "Não validados = 1" é órfã. | Contagem inflada; rastreabilidade comprometida |
| **F-11** | Hash canônico divergente | **IMPLEMENTADO INCORRETAMENTE** (documental) | `analise/matrizes/README.md:28` declara `DE0E9AD7…` (24/11); arquivo real `C343BA82…` (25/11). Cópias históricas e `Matriz_de_Avaliacao.xlsx` conferem. | Quebra de integridade da "fonte canônica viva" |
| **F-12** | PB-08 marcado RESOLVIDO, mas a coleta pareada falta | **IMPLEMENTADO INCORRETAMENTE** (status) | A própria evidência em `Matriz…md:49` diz "Pendente apenas a coleta pré/pós pareada", que era exatamente o problema original. Pela definição de `PARCIALMENTE RESOLVIDO` (`:29`), o status correto seria parcial. | Superestimação de conclusão |
| **F-13** | PB-01 cita WAL/txQueue e compensação inexistentes | **IMPLEMENTADO INCORRETAMENTE** (documental) | `progressService.js:142` usa `db.withTransaction`, mas `database.js:84-101` só faz `BEGIN IMMEDIATE/COMMIT/ROLLBACK` — sem WAL ou mutex. O `catch` em `:180-182` apenas relança (sem compensação). | Evidência técnica imprecisa |
| **F-14** | Contagens de testes defasadas em toda a documentação | **IMPLEMENTADO INCORRETAMENTE** (documental) | Documentos citam 11, 21, 30, 31, 55 e 60 testes; o checkout tem **62** declarações `test(` em 6 arquivos (confirmado por execução). | Nenhuma afirmação "N/N aprovados" é reproduzível |
| **F-15** | XSS sinks com dados da API | **IMPLEMENTADO INCORRETAMENTE** | `pre-teste.js:99-107`, `dashboard.js:213-227,576-597,403`, `aula.js:90,185-192` interpolam `prompt`, `label`, `nome`, `descricao`, `pergunta`, `texto`, `resumo` em `innerHTML` sem escape. | Exploração depende de backend comprometido; risco real |
| **F-16** | Swagger expõe especificação vazia | **APENAS INTERFACE** | `Back/src/config/swagger.js:32` aponta `apis: ['./src/routes/*.js']`, mas nenhuma rota tem anotação `@openapi`. Verificação em memória: `specs.paths = {}`. | `/api-docs` enganoso |
| **F-17** | Scripts utilitários quebrados | **IMPLEMENTADO INCORRETAMENTE** | `Back/src/utils/updateSummaries.js:115` atualiza coluna `resumo` inexistente no schema (`database.js:151-162`); `migrateUploads.js:21` classifica URLs BLOB `/api/progress/...` como "missing"; `seeder.js` depende de `db_dump.json` (restaurado e versionado em `05316f1`). | Manutenção insegura |
| **F-18** | Denominadores e nomes hardcoded no front | **MOCK OU SIMULAÇÃO** | `home.html:79,91` fixa "de 14" aulas e "de 16" práticas (renderStats corrige para 12/9); `home.html:27,34-36`, `aula.html:31,33`, `certificado.html:34,36` fixam "Matheus"/"M"; `dashboard.js:71-74` mantém fallback de conquistas com descrições antigas. | Flash de dados errados; outro usuário vê nome incorreto |
| **F-19** | dropout de foco e modal do quiz | **PARCIALMENTE IMPLEMENTADO** | `dashboard.js:370-382,405-408` não restaura foco ao fechar modal; `aula.js:145-149,278-281` sem Escape; `pre-teste.js:111` chama `focus()` em `<h2>` sem `tabindex="-1"`. | Acessibilidade incompleta |
| **F-20** | PWA incompleta | **PARCIALMENTE IMPLEMENTADO** | `manifest.json:10-20` declara o mesmo PNG 1024×1024 como 192×192 e 512×512; nenhum service worker registrado. | Instalação incorreta |

---

## 3. O que está realmente implementado e funcional (evidenciado)

- **Autenticação:** cadastro/l login/onboarding com bcrypt, JWT de 7 dias, progresso inicial transacional — `authController.js`, `authService.js`, `userModel.js:22-47`, `authFlows.test.js` (10 testes).
- **Conteúdo e gate:** listagem de módulos com trilha ordenada, badges, bloqueio sequencial (403) e gate `DIAGNOSTIC_REQUIRED` — `contentService.js:13-142`, `contentFlows.test.js` (16 testes).
- **Progresso:** conclusão de aula com quiz obrigatório, submissão de respostas, recálculo de módulo, prática com diário ≥100 chars e foto BLOB, protocolo `TM-E-<id>`, certificado com regra de 100% — `progressService.js`, `qualityFlows.test.js` (13 testes).
- **Diagnóstico:** banco aprovado v1.0 com 10 questões, contrato validado, tentativa única por usuário com versionamento (409 em mismatch), ans
weres preservadas na consulta pós-conclusão — `diagnosticService.js`, `diagnosticConfig.test.js` (10) e `diagnosticStability.test.js` (8).
- **Conquistas:** catálogo congelado de 4 emblemas em `Back/src/config/achievements.js`, convergência server-side, validação de alcançabilidade contra `db_dump.json` — `achievementsCatalog.test.js` (5 testes).
- **Infraestrutura:** transação `BEGIN IMMEDIATE`, migrations 001–005 idempotentes,SQLite/Turso adaptado, BLOB sem disco local, logs Winston com `X-Request-Id`, CI versionado e verde.

---

## 4. O que acreditávamos estar implementado e não está

| Item | Declaração | Realidade |
|---|---|---|
| Sidebar de navegação global | CSS e `injectSidebar()` existem | Nenhum markup é injetado; CSS órfão (F-03) |
| Modo escuro em todo o app | `theme.js` aplica tema | Só funciona em 3 páginas (F-05) |
| Player de vídeo na sala de aula | HTML com `<div class="video-placeholder">` | Nenhum `<video>`/iframe; `url_video` vazio em 12/12 aulas do dump (F-20 + §B8 do front) |
| Certificado emitível pela UI | Endpoint `POST /progress/certificado/emitir` | Página estática, endpoint nunca chamado (F-08) |
| Gabarito protegido | Afirmado em documentação de release | Quiz de aula devolve `correta` (F-01) |
| "Lighthouse 100/100 em 9 páginas" | Matriz PB-02 | Nenhum artefato de relatório no repositório; `aula.html` tem dois `<h1>` |
| "55/55 testes" | Matriz PB-10/11/17 | Checkout tem 62 testes (F-14) |
| "18 problemas, 14+3+1+1" | Síntese da matriz | Soma 19; o correto é 14+3+1+0 (F-10) |

---

## 5. O que está incompleto

- **PB-09** — Nenhuma sessão de usabilidade V2 coletada; protocolo e CSV modelo prontos, mas N≥8, SEQ e gravações não existem.
- **PB-07** — Nenhuma resposta UEQ-S V2; meta QH > +0,80 não mensurada; kit de reaplicação preparado.
- **PB-08** — Gate implementado, mas pareamento pré/pós ausente (F-12).
- **PB-04 / PB-05** — Validações cronometradas/visuais em navegador real pendentes.
- **TC-14 a TC-23** — Todos os casos de teste V2 permanecem "Planejado"; nenhum campo de resultado preenchido.
- **Observabilidade** — Retenção/rotação de logs indefinida.
- **CI** — Sem lint, sem `npm audit`, sem testes de frontend (o script `Front/package.json:test` sempre falha).

---

## 6. O que ainda precisa ser desenvolvido

Priorizado em `07_PLANO_IMPLEMENTACAO.md`. Em resumo: corrigir vazamento de gabarito (P0), corrigir middleware de auth (P0), declarar `DIAGNOSTIC_QUESTIONS_FILE` no Blueprint (P0), implementar sidebar/dark mode/certificado/persistência de etapas e teclado no quiz (P1), reconciliar documentação e contagens (P1/P2), coletar pesquisas V2 (P1, depende de participantes).

---

## 7. Cobertura e limitações da auditoria

| Dimensão | Cobertura |
|---|---|
| 18 PBs da matriz canônica | 18/18 classificados |
| 15 requisitos funcionais (RF01–RF15) | 15/15 classificados |
| 8 requisitos não funcionais (RNF01–RNF08) | 8/8 classificados |
| Matrizes em `analise/matrizes/` | 4/4 arquivos lidos integralmente |
| Backend (`Back/src/**`) | Integral |
| Frontend (`Front/public/**`) | Integral |
| CI/config/scripts | Integral |
| Execução de testes | `npm test` + `npm run test:coverage` executados: 62/62, 92,21% |
| Auditoria Lighthouse | **Não reexecutada** — sem artefato no repo |
| Deploy/restart no Render | **Não reproduzido** — evidência documental via API do Render (sessão anterior) |
| Leitor de tela / contraste calculado | **Não executado** |
| Dossiê DOCX/PDF/PPTX renderizado | **Não aberto** — apenas `.md`/`.csv` |

**Nível de confiança global:** Alta para achados estáticos e execuções de teste; Média para afirmações de ambiente externo; Baixa onde não há artefato bruto anexado.

---

## 8. Pergunta central — resposta objetiva

**O que está realmente implementado e funcional:** o núcleo transacional backend (auth, conteúdo com gate, progresso, prática com evidência BLOB, diagnóstico versionado, conquistas, logs, CI) — 62 testes aprovados e 92,21% de cobertura confirmados nesta auditoria.

**O que acreditávamos estar implementado e não está:** sidebar global, modo escuro universal, player de vídeo, certificado acionável pela UI, gabarito protegido no quiz de aula e relatórios Lighthouse/CI anexados.

**O que está incompleto:** pesquisas V2 (PB-09 e UEQ-S do PB-07), validações cronometradas (PB-04/05), pareamento pré/pós (PB-08), rastreabilidade formal (TC-14..23, DoD, backlog desatualizado) e integração front-back de etapas/foco/teclado.

**O que ainda precisa ser desenvolvido:** correções de segurança (F-01, F-02, F-15), config declarativa do Blueprint (F-09), as cascas visuais (F-03, F-05, F-08), persistência de estado e acessibilidade (F-06, F-07, F-19) e a reconciliação documental (F-10 a F-14, F-18).
