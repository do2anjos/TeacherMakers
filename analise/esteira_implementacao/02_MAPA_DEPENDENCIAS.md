# 02 — Mapa de Dependências e Controle de Concorrência — TeacherMakers

## 1. Grafo (seta = "antes de")

```text
REM-01 (JWT fail-fast) ──► REM-08 (token órfão)
REM-05 (gate onboarding) ──► REM-09 (fail-closed)
REM-06 (elegibilidade certificado) ──► REM-07 (front) ──► REM-13 ──► REM-14
REM-04 (regressão h1) ──► REM-10 (sidebar global) ──► REM-24 (hardcodes)
REM-02/REM-03 (XSS) ──► REM-17 (harness jsdom como evidência)
REM-17 (testes/CI) ──► REM-18 (Swagger) ──► REM-15 (reconciliação documental)
REM-16 (coleta humana) ──► REM-15 (status final de PB-07/08/09)
```

## 2. Propriedade de escrita (um dono por arquivo por onda)

| Arquivo / glob | Dono na ONDA 2 | Dono na ONDA 3 |
|---|---|---|
| `Back/src/server.js`, `authService.js`, `authController.js`, `authMiddleware.js`, `diagnosticService.js` | A03 | A03 |
| `Front/public/script/praticas.js`, `certificado.js`, `dashboard.js`, `api.js` | A03 | A03 |
| `Front/public/script/sidebar.js`, `aula.js`, `pre-teste.js`, `theme.js` | A04 | A04 |
| `Back/src/services/progressService.js`, `Back/src/models/progressModel.js`, `Back/src/controllers/progressController.js` | A04 | A04 |
| `Front/public/*.html`, `Front/public/style.css`, `manifest.json` | A04 | A04 |
| `Back/tests/integration/authFlows.test.js` | A03 | A03 |
| `Back/tests/integration/qualityFlows.test.js`, `diagnosticStability.test.js` | A06 | A06 |
| `Front/package.json`, `Front/tests/**`, `.github/workflows/backend-tests.yml`, `render.yaml` | A06 | A06 |
| `Docs/**`, `Back/docs/**`, `Back/src/routes/*.js` | — | A03/A05 |
| `analise/matrizes/**`, `analise/auditoria_implementacao/**` | congelado | A02 (somente fora da auditoria) |

**Regra de conflito:** `progressService.js` é A04 em REM-06/13/14 e é citado por A03 em REM-18 apenas como leitura; nenhuma edição simultânea. `certificado.js` é A03 em REM-03/07; A04 altera apenas `certificado.html`. `qualityFlows.test.js` é A06, inclusive para atualizar a asserção antiga de onboarding sem pré-teste (REM-05).

## 3. Paralelismo da ONDA 2 (P0)

| Agente | Tarefas | Arquivos (disjuntos) |
|---|---|---|
| A03 | REM-01, REM-02, REM-03, REM-05 | auth server/service/controller; praticas.js; certificado.js/api.js; authFlows.test.js; diagnosticService.js |
| A04 | REM-04, REM-06 | sidebar.js, aula.html; progressService.js |
| A06 | REM-17 (parcial) | Front/package.json, Front/tests/**, CI, qualityFlows.test.js |

Depois da ONDA 2: integração → `npm test` + cobertura → revisão A10 → correções → ONDA 3.

## 4. Isolamento

- Não há worktrees isoladas: o repositório possui alterações prévias não commitadas que devem ser preservadas e não podem ser duplicadas/divergidas sem autorização.
- Isolamento obtido por **serialização de dono de arquivo** e ordem de integração por dependência, conforme §2.
- Nenhuma operação destrutiva do Git; nenhum commit/push sem autorização.
