# Evidências Técnicas da Auditoria — TeacherMakers

**Data:** 28/11/2026 · **HEAD:** `9ff22eb` · **Branch:** `release/2.0-baseline-de-avaliacao`
**Nota de integridade:** todas as verificações foram de leitura ou execução de testes com dados temporários. Nenhum arquivo de código, matriz ou dado de produção foi alterado.

---

## 1. Comandos executados e resultados

### 1.1 Estado do repositório

```powershell
git status --short
# (saída vazia — working tree limpa)

git log --oneline -5
# 9ff22eb Feito até o PB-11
# d1471e5 test(backend): cobrir gate do pre-teste e reducers de progresso no contentService (PB-11)
# 71f3267 style(dashboard): organizar conquistas em grid 2x2 centralizado (PB-07)
# 05316f1 fix(tests): versionar db_dump.json e corrigir validacao do catalogo de conquistas (PB-07)
# e43c257 fez(avaliacao): valida catalogo de conquistas e prepara UEQ-S V2 (PB-07)
```

### 1.2 Testes e cobertura

```powershell
cd Back
$env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'
npm test -- --silent
# Test Suites: 6 passed, 6 total
# Tests:       62 passed, 62 total

npm run test:coverage
# Test Suites: 6 passed, 6 total
# Tests:       62 passed, 62 total
# File                      | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
# All files                 |   92.21 |    82.22 |    97.4  |   94.19 |
#  controllers              |   91.89 |    87.23 |     100  |   91.72 |
#   authController.js       |     100 |      100 |     100  |   100   |
#   contentController.js    |   96.96 |      100 |     100  |  96.96 | 11
#   diagnosticController.js |     100 |      100 |     100  |   100   |
#   progressController.js   |   84.93 |    82.85 |     100  |  84.72 | 13-15,22,31,70-72,76-78
#  middlewares              |     100 |    90.9  |     100  |   100   |
#   errorHandler.js         |     100 |    90.9  |     100  |   100   | 20-22
#  services                 |   92.16 |    80.09 |    96.55 |   95.32 |
#   authService.js          |     100 |      100 |     100  |   100   |
#   contentService.js       |   95.96 |    80.28 |    96.42 |   100   | 28-32,37-54,115,117,133-159,177-183
#   diagnosticService.js    |   87.87 |    79.03 |    96.42 |   90.97 | 38,54,74,156-166,213,218,222,232
```

Conferência estática independente: soma de `test(` nos 6 arquivos = 5+10+16+10+8+13 = **62**, coerente com a execução.

### 1.3 Auditoria de dependências

```powershell
npm audit --omit=dev    # raiz, Back, Front
# found 0 vulnerabilities (nos três diretórios)
```

Versões conferidas no `Back/package-lock.json`: `sqlite3 6.0.1`, `node-gyp 12.4.0`, `tinyglobby 0.2.15`, `fdir 6.5.0`, `picomatch 4.0.4`, `jest 30.5.2`, `nodemon 3.1.14`.

### 1.4 CI (API pública do GitHub)

```
GET https://api.github.com/repos/do2anjos/TeacherMakers/commits/d1471e5/check-runs
→ status: completed | conclusion: success
→ https://github.com/do2anjos/TeacherMakers/actions/runs/46198871134/job/141146252922

GET .../commits/71f3267/check-runs → failure (step "Run npm run test:coverage")
GET .../commits/05316f1/check-runs → failure (mesmo step)
```

Causa dos failures anteriores reproduzida localmente:

```
Jest: Coverage for statements (89.51%) does not meet "src/services/contentService.js" threshold (90%)
```

Corrigida em `d1471e5` com 2 testes em `contentFlows.test.js:90-110`.

### 1.5 Verificações empíricas em memória (sem escrita)

| Verificação | Método | Resultado |
|---|---|---|
| Migration 004 em schema recém-criado | SQLite in-memory | `SAME_SCHEMA_AFTER_004=true` — early-return em `:12`, no-op em banco novo |
| `authMiddleware` sem `JWT_SECRET` | invocação direta | `THROWN=ReferenceError: logger is not defined` (fora do try) |
| Swagger | geração de `specs` em memória | `specs.paths = {}` — nenhuma anotação `@openapi` |
| Hash da matriz canônica | `Get-FileHash` via Python | real `C343BA82…`; README declara `DE0E9AD7…` |
| Links do Google Drive (`praticas.js:60-84`) | 9 requisições HTTP | 9/9 retornaram título válido |
| Grid de conquistas | Playwright, viewport 1280×900 | `cards:4, linhas:2, porLinha:[2,2], largura:760` em painel de 880px |
| Pré-teste local | Playwright + token de teste | `status in_progress`, 10 questões, 0 respostas, sem vazamento de `correctOptionId` |

---

## 2. Referências de código por achado

| Achado | Arquivo:linha | Trecho / símbolo |
|---|---|---|
| F-01 gabarito vaza | `Back/src/models/contentModel.js:66-73` | `findOpcoesByQuestaoId` → `SELECT * FROM opcoes` |
| | `Back/src/services/contentService.js:180-195` | `quizCompleto` devolve `opcoes` integralmente |
| F-02 middleware | `Back/src/middlewares/authMiddleware.js:5-7`, `:16-22` | `logger.warn(...)` sem import; `try` começa em 16 |
| F-03 sidebar | `Front/public/script/sidebar.js:52-89` | `injectSidebar(activeId)` não usa `activeId`, não cria markup |
| F-04 onboarding | `Front/public/script/introducao.js:24-28`, `:57-73` | link criado; `completeOnboarding()` sem checar `getDiagnostic()` |
| F-05 dark mode | `Front/public/script/theme.js:1-6`; `style.css:1324-1339` | `document.documentElement.classList` vs `body.dark` |
| F-06 etapas aula | `Front/public/script/aula.js:93-115` | `getAulaStepKey()` nunca chamada |
| F-07 quiz a11y | `Front/public/script/aula.js:177-183`; `aula.html:130-166` | `input[type=radio]{display:none}`, sem `role=dialog` |
| F-08 certificado | `Front/public/script/certificado.js:1-29` | nenhuma chamada `getModulos`/`emitirCertificado` |
| F-09 Blueprint | `render.yaml:13-31` | 9 chaves; ausente `DIAGNOSTIC_QUESTIONS_FILE` |
| F-10 síntese | `Matriz_Consolidada_de_Problemas.md:71-75` | 14+3+1+1=19 |
| F-11 hash | `analise/matrizes/README.md:28` | `DE0E9AD7…` vs real `C343BA82…` |
| F-12 PB-08 | `Matriz…md:49` | "Pendente apenas a coleta pré/pós pareada" |
| F-13 PB-01 | `progressService.js:142`, `:180-182`; `database.js:84-101` | `withTransaction`; catch só relança; sem WAL |
| F-14 contagens | múltiplos documentos | 11/21/30/31/55/60 vs 62 reais |
| F-15 XSS sinks | `pre-teste.js:99-107`; `dashboard.js:213-227,576-597,403`; `aula.js:90,185-192` | `innerHTML` com dados da API |
| F-16 Swagger | `Back/src/config/swagger.js:32` | `apis: ['./src/routes/*.js']` sem anotações |
| F-17 scripts | `updateSummaries.js:115`; `migrateUploads.js:21` | coluna `resumo` inexistente; URL BLOB como "missing" |
| F-18 hardcodes | `home.html:27,79,91`; `dashboard.js:71-74` | "Matheus", "de 14/16", fallback duplicado |
| F-19 foco | `dashboard.js:370-382,405-408`; `pre-teste.js:111` | sem restauração; `focus()` em h2 |
| F-20 PWA | `Front/public/manifest.json:10-20` | PNG 1024 como 192 e 512 |

---

## 3. Evidências de funcionalidades confirmadas

| Funcionalidade | Evidência |
|---|---|
| Transação atômica da prática | `progressService.js:142-178` cobre progresso, recálculo, BLOB, conquistas e resposta; teste de rollback com falha injetada em `qualityFlows.test.js` |
| Evidência BLOB | `migrations/005_evidencia_foto_blob.js:4-17`; `progressService.js:135-156`; `progressController.js:7-24`; teste valida 68 bytes idênticos |
| Diagnóstico versionado | `diagnosticService.js:32-61` (contrato), `:63-123` (carga), `:170-201` (tentativa), `:203-248` (submissão); 18 testes nas duas suítes de diagnóstico |
| Gate `DIAGNOSTIC_REQUIRED` | `contentService.js:21-27`; teste em `contentFlows.test.js:99`; env vars local e Render |
| Conquistas 4 emblemas | `achievements.js:5-30`; `achievementsCatalog.test.js` (5 testes) |
| Certificado backend | `progressService.js:185-206`; regra 100% em `:191-200`; `CERTIFICATE_HOURS=40`; código `TM-<userId>-<base36>` |
| Logs estruturados | `logger.js` (Winston), `server.js:56-79` (http_request + X-Request-Id), `errorHandler.js:15-29` |
| CI verde | check run `d1471e5` = success (API GitHub) |

---

## 4. Limitações de evidência

1. **Lighthouse não reexecutado** — nenhum artefato no repositório; afirmação "100/100" é documental.
2. **Render não reproduzido nesta auditoria** — IDs de serviço/deploy e "68 bytes idênticos" vêm de sessão anterior com a API; sem log bruto anexado.
3. **Nenhuma sessão de usabilidade/UEQ-S V2** existe — PB-07 e PB-09 não podem ser validados por medição.
4. **Leitor de tela e contraste calculado não executados** — análise de acessibilidade é estática + Lighthouse documental.
5. **DOCX/PDF/PPTX do dossiê não abertos** — apenas `.md`/`.csv`.
6. **Fórmulas XLSX não avaliadas** — leitura com `data_only=True`.
7. **Células truncadas** em `Matriz_Consolidada_de_Problemas.xlsx` (J11/J13) foram complementadas com o espelho Markdown.
