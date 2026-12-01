# 03 — Divergências Atualizadas (consolidação final da esteira)

**Data:** 28/11/2026 · **Agente:** A03 (ONDA 7 — consolidação) · **Escrita restrita:** somente este arquivo.
**Baseline:** `9ff22eb96f0857865df0d4a7d7a46ba0a6942162` (`release/2.0-baseline-de-avaliacao`). **Commit/push/reset/checkout:** nenhum.
**Auditoria original congelada:** `analise/auditoria_implementacao/03_DIVERGENCIAS_IMPLEMENTACAO.md` (não alterada).
**Fontes consolidadas:** `AGENTE_03_DIVERGENCIAS.md` (seções ONDA 1, ONDA 2, ONDA 3 e CORREÇÃO ONDA 3), `AGENTE_10_CODE_REVIEW_FINAL.md`, `AGENTE_11_VALIDACAO_FINAL.md` (revalidação), `AGENTE_12_CORRECAO_FINAL.md` e conferência direta do worktree final.

**Legenda (conforme missão):**
- **RESOLVIDA** — divergência eliminada no código/configuração final, com teste versionado ou verificação estrutural.
- **PARCIAL** — correção real, porém incompleta, com ressalva funcional ou dependente de decisão pendente.
- **PERMANECE** — divergência ainda aberta no estado final (equivalente a "CONFIRMADA" da auditoria original).
- **INVALIDADA** — evidência original que não se sustenta no estado final.

**Baseline de execução final (A11 revalidação, logs em `analise/esteira_implementacao/evidencias/VALIDACAO_FINAL.txt`):**
Back **6/6 suítes, 78/78 testes**; Front **10/10 testes**; total **88/88, 0 falhas**. Cobertura Back **93,65% stmts / 85,57% branches / 97,5% funcs / 95,34% lines**, **8/8 limiares** (`Back/jest.config.js`). `node --check` **12/12 OK**. `npm audit --omit=dev --audit-level=high`: **0 em Back e 0 em Front**. Árvore: 39 modificados + 4 não rastreados, sem commit.

> Regra de atualização adotada: o status da ONDA 1 (A03) foi **reavaliado** com as correções das ONDAs 2/3 e do A12. Itens que a ONDA 1 marcou como CONFIRMADA e que foram corrigidos depois (D-32, D-33, D-34, D-38, D-37, entre outros) aparecem aqui com o status final, não com o status histórico.

---

## 1. Tabela final D-01 … D-40

| ID | Status final | Evidência final (`arquivo:linha` + teste/verificação) |
|---|---|---|
| **D-01** | **RESOLVIDA** | `Back/src/models/contentModel.js:66,71` (projeção `id, questoes_id, texto, ordem`, sem `correta`); `Back/src/services/contentService.js:185-186` (único consumidor); `Back/tests/integration/contentFlows.test.js:173-174` — `not.toHaveProperty('correta')` **e** conjunto exato `['id','ordem','questoes_id','texto']`. Ressalva DEC-04 (oráculo do gabarito, ver §4). |
| **D-02** | **RESOLVIDA** | `Back/src/middlewares/authMiddleware.js:11-13` (503 controlado, `logger` importado), `:34-40` (`findById` → 401 para token órfão / 503 em falha de BD); `Back/src/server.js:105-107` (fail-fast `CRITICAL` + `process.exit(1)` antes do DB), `:90,112` (sinais de observabilidade); `Back/src/services/authService.js:48-53` (guarda 503 antes do `jwt.sign`). Testes: `Back/tests/integration/authFlows.test.js:140-149,244,249-260`; subprocesso `NODE_ENV=production` com `JWT_SECRET=''` → `EXIT=1`, sem `listen` (A12/A11). |
| **D-03** | **PERMANECE** | Código/config corretos: `Back/src/services/contentService.js:7,21-25` (403 `DIAGNOSTIC_REQUIRED`), `render.yaml:14-15` (`REQUIRE_DIAGNOSTIC_PRETEST`), `Back/.env:7`, teste `contentFlows.test.js:99`. **Documento segue contradizendo:** `Docs/API_Documentation.md:131` afirma que o onboarding "nao altera o progresso dos modulos nem condiciona o onboarding". Fecha só com revisão documental/humana. |
| **D-04** | **RESOLVIDA** | `Back/src/controllers/authController.js:62-67` (gate server-side após o 404 contratual; `REQUIRE_DIAGNOSTIC_PRETEST === 'true'`, alinhado a `contentService.pretesteGateAtivo()` na CORREÇÃO ONDA 3). Testes: `Back/tests/integration/authFlows.test.js:160-183` (403 + `code`), `:186-197` (flag `'false'` → 200), `:204-215` (pré-teste concluído → 200); `Back/tests/integration/qualityFlows.test.js:331-356`. Ressalva: **gate duplo no front** (A10 M2 / §4.2), novo achado relacionado — ver §3. |
| **D-05** | **RESOLVIDA** | `Front/public/script/theme.js:1-5` (`document.documentElement`); `Front/public/style.css:1324-1339,2936-3027` e `Front/public/script/sidebar.js:260-274` (`html.dark`). A10 §5: grep não encontrou toggles residuais em `document.body`. |
| **D-06** | **PARCIAL** | `Front/public/script/aula.js:101-131` cria `<video>` quando `url_video` é URL `http(s):` válida, com aviso `video-unavailable` no lugar do player (`:126-130`) e teste de player no Front (A11 §1.3). **Ressalva:** `db_dump.json:1351-1483` = 12/12 `url_video: null`, então o placeholder estático continua sendo o estado real dos dados. |
| **D-07** | **RESOLVIDA** | `Front/public/script/certificado.js:57-67` (`replaceChildren` + `createTextNode`/`textContent` para dados do servidor); `Back/src/services/progressService.js:188-190` (idempotência), `:212` (`crypto.randomBytes`), `:217-234` + `:341-348` (concorrência transacionada); rota `Back/src/routes/progressRoutes.js:29`, controller `:106-125`. Testes: `Back/tests/integration/qualityFlows.test.js:453-478` (201/200, mesmo código, 1 linha), `Front/tests/dom.test.js:142-157`. Ressalvas M4 (Turso) e M6 (instrumentação) em §3/§5. |
| **D-08** | **PARCIAL** | `Front/public/aula.html:24` (único `<h1>`), `:70` (`<h2 class="aula-title">`); `Front/public/script/aula.js:232-268` (`role=dialog`, `aria-modal`, focus trap, `Escape`, retorno de foco); `Front/public/style.css:1983-2000` (radio focável). Testes `Front/tests/dom.test.js:127-138,204-226`. **Ressalva B2:** `aula.js:73-76` ainda troca "Sala de Aula" pelo título da aula quando a API resolve; Lighthouse/leitor de tela/teclado real pendentes (§4). |
| **D-09** | **PERMANECE** | Documentos citam 11/21/30/31/55/60/62; real final = **78 testes Back + 10 Front = 88** (`AGENTE_11_VALIDACAO_FINAL.md` §1.1/§1.3). Nenhum documento foi atualizado. |
| **D-10** | **PERMANECE** | glob `**/*lighthouse*` → vazio; nenhum JSON/HTML de relatório. A11 §4.2.2: Lighthouse/contraste/responsividade **não medidos**; depende de execução humana. |
| **D-11** | **PERMANECE** | `.github/workflows/backend-tests.yml` revisado (A12), mas nenhum log/badge de check-run anexado; A11 §2.3 registra explicitamente que o GitHub Actions **não foi executado** na máquina. Fecha com evidência de run. |
| **D-12** | **PERMANECE** | `Back/src/services/progressService.js:135-172` (código BLOB confirmado); nenhum log bruto do restart na Render no repositório; A11 §4.2.1: deploy limpo **não executado**. |
| **D-13** | **PERMANECE** | Documentos dizem "31 testes aprovados"; real final 78 Back / 88 total. |
| **D-14** | **PERMANECE** | Documentos dizem "92,3%"; medição final A11 §1.2: **93,65 / 85,57 / 97,5 / 95,34** sobre os 8 arquivos instrumentados (`Back/jest.config.js`), 8/8 limiares. Número documental defasado. |
| **D-15** | **PERMANECE** | Síntese da matriz 19 (14+3+1+1) × painel da planilha 18 (14+3+1+0); "Não validados = 1" órfão. Inalterado. |
| **D-16** | **PERMANECE** | `analise/matrizes/README.md:28` ainda `DE0E9AD7…`; arquivo real `C343BA82…`. A11 §4.2.5: originais são `??` e **não há hash baseline registrado**. |
| **D-17** | **PERMANECE** | `analise/dados/02_backlog_melhorias.csv` (12 PBs `Pendente`, P0–P3) × matriz v2 (14 RESOLVIDO, P1–P4), sem tabela de conversão. |
| **D-18** | **PERMANECE** | `analise/dados/05_matriz_testes.csv` (TC-14..23) sem rastreabilidade bidirecional para os testes atuais (78/10). |
| **D-19** | **PERMANECE** | `06_criterios_aceite_v2.md` (12/12 "Conforme Especificado") × `04_relatorio_auditoria_implementacao.md` (0/12). |
| **D-20** | **PERMANECE** | Dados brutos UEQ-S por item divergentes entre `01_relatorio_auditoria.md` e `Analises_Realizadas.md` (médias coincidem). |
| **D-21** | **PERMANECE** | `11_status_atual_projeto.md` troca PB-09/PB-10 e status; inalterado. |
| **D-22** | **PERMANECE** | `Back/src/models/userModel.js:22-37` (estados server-side `available`/`locked`) × `Docs/…/Overview Release 2.0` (conquistas via `localStorage`). |
| **D-23** | **PERMANECE** | `12_inventario_arquivos.md` obsoleto (HEAD `7774c05`, 162 arquivos, caminhos na raiz) × `9ff22eb` e estrutura `analise/**`. |
| **D-24** | **PERMANECE** | `README.md` raiz cita `Back/tests/manual/`, `legacy/` e `npm run reset-db` — diretórios/script inexistentes (`Back/package.json`); conflito com a suíte real `Front/tests/`. |
| **D-25** | **PERMANECE** | Matriz 12.7 rotulada "Desempenho" com conteúdo de acessibilidade/teclado; Relatório Mestre 12.7 trata de performance. |
| **D-26** | **PERMANECE** | Matriz Mestra §11 usa SUS; §12.3 e planilha usam UEQ-S para a mesma dimensão. |
| **D-27** | **PERMANECE** | 13 links `file:///c:/Users/Do2anjos/Desktop/T.I/…` em `analise/**`, p. ex. `analise/evidencias/Caderno_de_Evidencias_de_Qualidade.md:9-16`. |
| **D-28** | **RESOLVIDA** | `render.yaml:16-17` (`DIAGNOSTIC_QUESTIONS_FILE: docs/diagnostic-questions.json`) e `:14-15` (flag `true`), `:8` (`cd Back && npm start`); `Back/docs/diagnostic-questions.json:235-236` (`status approved`, `version 1.0`, 10 questões com `correctOptionId`); resolução por `__dirname` em `Back/src/services/diagnosticService.js:7,70-72`. Verificação A11 §3: `STATUS=approved VERSION=1.0 QUESTIONS=10 UNIQUE_IDS=10 ABCD=true`; testes de config aprovados. **Ressalva:** deploy real no Render não validado (§4). |
| **D-29** | **RESOLVIDA** | `render.yaml` não declara mais `disk:`/`DATA_DIR`; `Back/src/config/storage.js:21-22` trata produção sem `DATA_DIR` explicitamente. A10 §5 confirma. Ressalva REG-04 (`/uploads` efêmero, BAIXA) em §3. |
| **D-30** | **PARCIAL** | `Back/.env.example:1-11` mantém 3 chaves ativas (`NODE_ENV`, `PORT`, `JWT_SECRET`); apenas 3 linhas comentadas foram acrescentadas (`:6,10,11`) para as variáveis do pré-teste, contra 7 chaves do `Back/.env` real. |
| **D-31** | **PARCIAL** | `.github/workflows/backend-tests.yml:38-43` audita explicitamente Back e Front (`--omit=dev --audit-level=high`), `:44-56` guarda a premissa da raiz sem dependências de produção; `npm test --prefix Front` executa os 10 testes jsdom no CI (A10/A12); `node --check` 12/12 (`:61`). **Ressalva:** segue sem **lint** — um dos três termos da divergência original permanece. |
| **D-32** | **RESOLVIDA** | `Back/src/utils/updateSummaries.js:134-139,147,162` grava em `descricao` (coluna real), com `--dry-run`/`--force` e anti-sobrescrita (`:154-165`). A10 §5 confirma "grava em `descricao` (coluna real)". Status atualizado de CONFIRMADA (ONDA 1) para RESOLVIDA. |
| **D-33** | **RESOLVIDA** | `Back/src/utils/migrateUploads.js:14-16` reconhece URLs BLOB já migradas em `/api/progress/evidencias/:token/foto` (antes classificadas como `missing`). A10 §5 confirma. |
| **D-34** | **RESOLVIDA** | `Back/src/config/swagger.js:33-37` (glob derivado de `__dirname`, barras `/`, compatível com Windows e cwd raiz); blocos `@openapi` nas 4 rotas → **17 paths**; teste `Back/tests/integration/authFlows.test.js:301` (`specs.paths` contém `/auth/onboarding.patch`); A11 §5 confirma os 17 paths. |
| **D-35** | **PARCIAL** | `Front/public/script/dashboard.js:90-101` mantém fallback com 4 badges/descrições antigas quando `GET /conquistas` falha; o caminho normal usa a API e escapa `nome`/`descricao` (`:262-263`). |
| **D-36** | **PARCIAL** | `Front/public/home.html:103` ainda fixa `de 4` para módulos; `Front/public/script/dashboard.js:323-329` atualiza `.stat-of` só de aulas e práticas. A10 B9 registra a degradação visual quando a API falha (os números fixos errados "de 14"/"de 16" foram corretamente removidos em `:79,91`). |
| **D-37** | **RESOLVIDA** | `Front/public/certificado.html:34,36` esvaziados; `Front/public/aula.html` sem "Matheus"/">M<"; hidratação segura em `Front/public/script/sidebar.js:48-53`. Teste real de página `Front/tests/dom.test.js:179-202` (placeholders vazios + hidratação "Ana Souza"/"A"). A10 §1.3: A1-N fechado. |
| **D-38** | **RESOLVIDA** | `Front/public/script/pre-teste.js:32-34` usa `URLSearchParams` (exibe revisão quando o elemento existe); `Front/public/script/dashboard.js:57-59` trata `?panel=conquistas` e gera o link `?view=result`. Teste `Front/tests/dom.test.js` cobre `?panel=conquistas` (A11 §1.3). |
| **D-39** | **PERMANECE** | `Front/public/manifest.json:10-20` inalterado (mesmo PNG para 192/512, sem service worker). DEC-08: só implementar com assets reais; pendente de decisão/homologação. |
| **D-40** | **PERMANECE** | `Back/src/services/progressService.js:165` calcula `continuarNoModulo: true`, mas `:176` monta `proximoPasso` apenas com `{ moduloId, titulo }` — campo descartado; consumidor `Front/public/script/praticas.js:247-249` lê campo inexistente. Teste T-09 ainda ausente. |

### Contagens finais por status

| Status | Quantidade | IDs |
|---|---:|---|
| **RESOLVIDA** | **12** | D-01, D-02, D-04, D-05, D-07, D-28, D-29, D-32, D-33, D-34, D-37, D-38 |
| **PARCIAL** | **6** | D-06, D-08, D-30, D-31, D-35, D-36 |
| **PERMANECE** | **22** | D-03, D-09, D-10, D-11, D-12, D-13, D-14, D-15, D-16, D-17, D-18, D-19, D-20, D-21, D-22, D-23, D-24, D-25, D-26, D-27, D-39, D-40 |
| **INVALIDADA** | **0** | — |
| **Total** | **40** | D-01 … D-40 |

Comparativo com a ONDA 1 (5 RESOLVIDAS / 7 PARCIAIS / 28 CONFIRMADAS / 0 INVALIDADAS): **+7 RESOLVIDAS** (D-02, D-04, D-32, D-33, D-34, D-37, D-38), **−1 PARCIAL** (D-30 permanece, D-31 melhora mas continua parcial; D-06/D-08/D-35/D-36 inalterados), **−6 PERMANECEM**. Nenhuma evidência original foi invalidada — as correções eliminaram divergências, não negaram a auditoria.

---

## 2. Os 4 P0 — causa-raiz e como foram corrigidos

### P0-1 · D-01 — Gabarito exposto em `GET /api/content/aulas/:id` → **RESOLVIDA**

- **Causa-raiz:** `contentModel.js` fazia `SELECT * FROM opcoes` e `contentService.js` serializava as linhas em `quiz[].opcoes`, incluindo a coluna `correta`. O teste original (`contentFlows.test.js:169-171`) só verificava `texto`, portanto não detectava o vazamento.
- **Correção de causa:** projeção explícita em `Back/src/models/contentModel.js:71` (`SELECT id, questoes_id, texto, ordem …`); `Back/tests/integration/contentFlows.test.js:173-174` passou a exigir ausência de `correta` **e** o conjunto exato de chaves. Varredura em `Back/src` confirma que `correta` só aparece em DDL/seed/migrações, cálculo interno do diagnóstico e do quiz (`progressModel.findOpcaoById` usa `SELECT *`, mas o objeto nunca é serializado); o pré-teste projeta só `{id, prompt, options}` em `diagnosticService.js:175`. Nenhuma resposta HTTP contém gabarito.
- **Ressalva (DEC-04):** `POST /api/progress/quiz/submit` devolve `acertou`, permitindo enumeração do oráculo. Decisão registrada: manter feedback formativo imediato; limitar tentativas exigiria decisão pedagógica.

### P0-2 · D-02 — `JWT_SECRET` ausente: 500 em vez de 401 → **RESOLVIDA**

- **Causa-raiz:** `authMiddleware.js:6` referenciava `logger` fora do `try` e sem import → `ReferenceError: logger is not defined` (500 cru). Agravantes descobertos na ONDA 1: (a) nenhuma validação no bootstrap — `/health` respondia 200 e as rotas autenticadas ficavam todas em 503 (serviço "saudável" e inoperante); (b) `jwt.sign(..., undefined)` no login lançava erro cru do `jsonwebtoken` → 500 genérico, inconsistente com o 503 do middleware; (c) JWT de 7 dias continuava válido após remoção da conta (sem blacklist/checagem de existência).
- **Correção de causa (ONDAs 2/3):**
  - `Back/src/middlewares/authMiddleware.js:11-13` — 503 controlado com mensagem segura antes de qualquer consulta ao BD (sem `JWT_SECRET`, nenhum `jwt.verify`);
  - `Back/src/server.js:105-107` — fail-fast em produção (`logger.error('CRITICAL: JWT_SECRET…')` + `process.exit(1)`) **antes** de `initDatabase()`; `:90,112` expõem `autenticacaoDisponivel`/`jwtSecretConfigured`;
  - `Back/src/services/authService.js:48-53` — guarda 503 imediatamente antes do `jwt.sign`;
  - `Back/src/middlewares/authMiddleware.js:34-40` (REM-08) — `userModel.findById(decoded.id)` após `jwt.verify`: sem usuário → 401 `SESSAO_INATIVA`; falha de BD → 503.
- **Testes:** `authFlows.test.js:140-149` (login sem secret → 503), `:244` (`/health`), `:249-260` (middleware sem secret → 503), mais teste de token órfão (remove/restaura usuário + progresso) e subprocesso de startup (`EXIT=1`, sem conexão com banco). A11 §3: P0-2 FECHADO. **Ressalva:** fail-fast observado com `dotenv` neutralizado por `.env`; deploy no Render não validado (§4).

### P0-3 · D-28 — Blueprint da Render sem o arquivo de questões → **RESOLVIDA**

- **Causa-raiz:** `render.yaml` não declarava `DIAGNOSTIC_QUESTIONS_FILE`; o valor era injetado manualmente via API da Render, de modo que um redeploy pelo Blueprint perderia a configuração. `diagnosticService.js` exige o arquivo e resolvia caminho relativo ao cwd.
- **Correção de causa:** `render.yaml:16-17` declara `DIAGNOSTIC_QUESTIONS_FILE: docs/diagnostic-questions.json`; `:14-15` declara `REQUIRE_DIAGNOSTIC_PRETEST: true`; `:8` mantém `cd Back && npm start`. O artefato real `Back/docs/diagnostic-questions.json:235-236` tem `status: approved`, `version: 1.0`, 10 questões com IDs únicos. `Back/src/services/diagnosticService.js:7` resolve por `__dirname` (`backendRoot = Back/`), tornando o caminho independente do cwd.
- **Verificação/teste:** A11 §3 leu o artefato (`STATUS=approved VERSION=1.0 QUESTIONS=10 UNIQUE_IDS=10 ABCD=true`) e os testes de config passaram; A10 §5 confirmou coerência com `startCommand`. **Ressalva:** nenhum teste versionado valida `render.yaml` contra `fs.existsSync()` (T-05 da auditoria original não implementado) e o deploy real não foi executado (§4).

### P0-4 · D-07/F-15/REG-01 — XSS em sinks `innerHTML` e fail-open de escape → **RESOLVIDA (sem exceção)**

- **Causa-raiz:** dados da API interpolados em `innerHTML` sem escape (`praticas.js` `etapa.titulo`/`texto_instrucao`, `certificado.js` `codigo`/`cargaHoraria`, `dashboard.js` `mod.cor`/`item.id`, `aula.js` `q.pergunta`/`opt.texto`, `pre-teste.js` prompt). Agravante crítico descoberto pelo A11 v1: os consumidores usavam `window.tmEscapeHtml || ((value) => String(value ?? ''))` — se `api.js` não carregasse, o escape degradava **silenciosamente para identidade**; o A11 reproduziu `img=true, script=true` no quiz.
- **Correção de causa:**
  - `Front/public/script/aula.js:13-17` (A12) — `escapeHtmlObrigatorio()` **fail-closed**: lança `Error('Helper de escape indisponível; renderização abortada por segurança.')` se `window.tmEscapeHtml` não é função; os três usos em `container.innerHTML` (`:300,302,308`) passaram a chamá-lo. `grep` não encontra mais `window.tmEscapeHtml ||`.
  - `Front/public/script/certificado.js:2-8,57-67` — helper fail-closed + `replaceChildren`/`createTextNode`/`textContent` para dados do servidor; `.catch` mapeia só 401/404 (`api.js:59` propaga `erro.status`).
  - `Front/public/script/praticas.js:3-18,107-133` — escape obrigatório, HTML local confiável identificado por **identidade do objeto** (não por flag da API) e `href` validado por `new URL()` + allowlist `http(s):` + `rel=noopener`.
  - `Front/public/script/dashboard.js:8-22,213,262-263,504,510,522` — `escapeHtmlObrigatorio`, `corSegura()` com allowlist de cor e `data-*` no lugar de `onclick` inline; `pre-teste.js:1-7,108-121` — fail-closed em prompt/resposta.
  - A11 §3 re-mapeou **20 sinks `innerHTML`** e confirmou: nenhum dado da API interpolado cru, inclusive `toast.innerHTML` de `aula.js:423-426` (só literais fixos).
- **Testes:** `Front/tests/dom.test.js:289-306` (teste **i**: remove `tmEscapeHtml`, exige erro, sem `<img>`/`<script>`) e `:308-326` (teste **j**: payload hostil renderizado como texto); `:142-157` (certificado), `:159-177` (práticas), `:179-202` (identidade), `:204-226` (h1). A11 §3: P0-4 FECHADO sem exceção. Ressalva M10(b): falta teste específico para `texto_instrucao`.

---

## 3. Achados novos da esteira × IDs originais

| Achado novo (origem) | ID original relacionado | Situação final |
|---|---|---|
| **REG-01** — `<h1>Sala de Aula</h1>` sobrescrito por `hydrateHeaderUser` (A03 ONDA 1 §4) | **D-08**, **D-37** | **FECHADO (núcleo).** `Front/public/script/sidebar.js:48-53` só hidrata texto com `data-greeting` ou iniciado por "Olá"; `aula.html:24` preservado e `:70` virou `<h2>`; teste `Front/tests/dom.test.js:204-226`. Ressalva **B2**: `aula.js:73-76` ainda troca o título quando a API resolve — REG-01 dura até a resposta. |
| **REG-02** — baseline de cobertura mudou (3 arquivos adicionados ao `jest.config.js`) | **D-14** | **Ressalva absorvida.** 8/8 limiares, medição final 93,65/85,57/97,5/95,34 (A11 §1.2), sem queda. Divergência documental D-14 permanece (números defasados). |
| **REG-03** — "front check" do CI era só `node --check` | **D-31** | **FECHADO.** `npm test --prefix Front` (10 jsdom) executado no CI e `node --check` 12/12; A11 §1.4/§1.3. D-31 segue **PARCIAL** apenas pelo lint ausente. |
| **REG-04** — remoção do disco `/data`: `/uploads` efêmero no Render | **D-29** | **Ressalva BAIXA preservada.** Decisão correta para BLOBs (`storage.js:21-22`), mas evidências pré-migração servidas por `/uploads/...` podem desaparecer após restart. |
| **REG-05** — corrida na emissão de certificado | **D-07** | **FECHADO.** `progressService.js:217-234` + `isCertificateRaceError:341-348`; teste `Promise.all` em `qualityFlows.test.js:469-478` → `[200,201]`, mesmo código, 1 linha. Ressalva **M4**: prova apenas em SQLite; Turso não homologado (§4). |
| **REG-06** — código de certificado previsível | **D-07** | **FECHADO (DEC-07).** `progressService.js:212` usa `crypto.randomBytes`; regex `^TM-<id>-[0-9A-F]{12}$` validada no teste (A10 §5). |
| **XSS fail-open (A11 v1, P0-4) + S-01…S-07** | **D-07** (sinks de certificado), **D-08** (quiz); sinks de práticas/dashboard sem ID original | **FECHADO.** 20 sinks mapeados, fail-closed em `aula.js:13-17`, testes i/j; detalhe em §2 (P0-4). Ressalva M10(b) e M5 → hoje resolvida. |
| **Version mismatch engolido (A10 M1)** — `versionMismatch()` casava com `startsWith('DIAGNOSTIC_CONTENT_')` e era tratado como configuração no caminho `completed`, devolvendo 200 com questões novas + respostas antigas e `bancoIndisponivel:true` | **D-28** (mesmo subsistema de banco de questões), **D-01** (integridade das questões exibidas) | **FECHADO (A12).** `Back/src/services/diagnosticService.js:160` exclui `DIAGNOSTIC_CONTENT_VERSION_MISMATCH` de `isKnownConfigurationError()`; `:213` preserva o 409. Teste `Back/tests/integration/diagnosticStability.test.js:377-409` exige 409 + `code`, sem path/stack, linha inalterada; A11 §2.2 confirma que falharia se revertido. REM-09 preservado (200 + `questions: []` + aviso sem path/stack). |
| **Gate duplo / divergência de flag (A10 M2)** — back `=== 'true'` × `introducao.js:71-76` incondicional; na ausência da flag o back libera o onboarding e a UI bloqueia | **D-03**, **D-04** | **PARCIAL / pendente.** Correção ONDA 3 alinhou controller a `contentService.pretesteGateAtivo()` (`authController.js:62`, `contentService.js:7`), mas o front não lê o sinal; `introducao.js:82-85` ainda trata 503 de configuração como "não concluiu o pré-teste". Em produção (`render.yaml:14-15`, `true`) os contratos coincidem. Decisão de produto pendente (A11 §4.2.1/§4.2.2). |
| **CI audit vacuo (A10 M3 / REG-03)** — step único rodava onde não havia superfície de produção, sempre `found 0` | **D-31** | **FECHADO (A12).** `.github/workflows/backend-tests.yml:38-43` com `working-directory: Back` e `Front`, `:44-56` guarda a premissa da raiz; parse `js-yaml` → 10 steps. A11 §2.3: resolvido por verificação estrutural (GitHub Actions não executado localmente). |
| **Regressões/adicionais A10** — `isIntroModule` duplicado (M9), `dataEmissao` com tipos inconsistentes (B6), `aria-controls` do toggle (B1), modal não fechado (B4), globais duplicados (B3), contrato 404×200 do certificado (B8), `.stat-of` sem fallback (B9),lacunas M6/M7/M10 | **D-07**, **D-36**, **D-35** | **PARCIAL/BAIXO — em aberto.** Não alteram os 4 P0 nem os 88/88 atuais; constam do plano de ação do A10 §6 e seguem como ressalvas de qualidade/contrato. |
| **Controle de execução desatualizado (A10 B7)** — `03_CONTROLE_EXECUCAO.md:9-13,24-27` marca ONDA 2 "EM EXECUÇÃO" e 3–7 "PLANEJADA" | [transversal — não é D-xx] | **PENDENTE documental** (mesmo contexto das divergências D-15..D-27). |

---

## 4. Divergências que só fecham com intervenção humana/documental

Estas **não foram fechadas por código** e não devem ser reclassificadas como RESOLVIDAS sem evidência externa:

1. **Contradição documental do gate — `Docs/API_Documentation.md:131` (D-03).** Afirma que o pré-teste "nao condiciona o onboarding", enquanto `render.yaml:14-15`, `contentService.js:7,21-25` e `authController.js:62-67` exigem o pré-teste (`403 DIAGNOSTIC_REQUIRED`). Também `REQUIRE_DIAGNOSTIC_PRETEST` segue sem contrato documental. Ação: reescrever o trecho e publicar a semântica da flag (`=== 'true'`).
2. **Mensagem enganosa no front — `Front/public/script/introducao.js:82-85` (relacionada a D-04/gate duplo).** Qualquer erro, inclusive 503 de configuração do banco de questões, vira "Conclua o pré-teste obrigatório antes de finalizar a introdução." Ação de produto/UX (A11 §4.3.1).
3. **Lighthouse / contraste / responsividade (D-10).** Nenhuma medição; nenhum número foi inventado (A11 §4.2.2). Exige execução em navegador real com relatório anexado.
4. **Leitor de tela e foco real de teclado (D-08).** O focus trap depende de `offsetParent`, sempre `null` em jsdom; o teste DOM não prova comportamento real (A11 §4.2.3).
5. **Deploy limpo no Render pelo Blueprint (D-28/D-12).** `JWT_SECRET: generateValue: true`, `TURSO_* sync:false`, health check em produção — não executados; comportamento da plataforma desconhecido (A11 §4.2.1). Também falta anexar o log bruto do restart (D-12).
6. **Check-run do GitHub Actions (D-11).** Steps revisados e auditados localmente, mas o run remoto não foi executado nesta máquina; falta log/badge (A11 §2.3).
7. **Contagens e cobertura nos documentos (D-09, D-13, D-14).** Atualizar 62/31/92,3% para **78 Back + 10 Front / 93,65% stmts, 85,57% branches, 95,34% lines** com 8/8 limiares.
8. **Reconciliação documental interna (D-15…D-27).** Planilha × síntese, hash da canônica (D-16), backlog CSV (D-17), matriz de testes (D-18), critérios de aceite (D-19), dados brutos UEQ-S (D-20), PB-09/PB-10 (D-21), Overview Release 2.0 (D-22), inventário (D-23), README raiz (D-24), dimensão 12.7 (D-25), SUS × UEQ-S (D-26) e links `file:///` (D-27). Os nove documentos originais estão não rastreados e **não há hash baseline registrado** — confirmar integridade depende de snapshot original/humano.
9. **PWA/service worker (D-39).** DEC-08: implementar apenas com assets reais; decisão de negócio pendente.
10. **Decisões de produto registradas e não tomadas:** contrato definitivo do gate (REM-05), oráculo/limite de tentativas do quiz (DEC-04), meta de carga horária V2 (DEC-06), aceite de escopo SIDE/DARK (DEC-05), participantes V2 / coleta pré/pós pareada / Teste T (PB-08/PB-09 — A11 §4.2.4).
11. **`03_CONTROLE_EXECUCAO.md:9-14,24-27` desatualizado** e diretórios `analise/esteira_implementacao/testes/` e `consolidacao/` vazios no handoff (A11 §4.3.3) — este arquivo passa a preencher o segundo; o controle de execução depende de atualização documental.

---

## 5. Ressalvas desta consolidação

- Os números de execução (78/78 Back, 10/10 Front, 88/88, cobertura, `node --check` 12/12, auditoria 0/0) são os **medidos e revalidados pelo AGENTE 11**; esta consolidação não reexecutou os comandos nem inventou resultados. O experimento supertest de 6 endpoints (`leak=false`) da A11 v1 **não foi repetido** na revalidação — a confirmação de P0-1 é por código + suíte.
- Os 19 achados restantes do A10 (10 MÉDIO, 9 BAIXO) e as 4 pendências técnicas do A11 §4.3 permanecem como ressalvas de qualidade/contrato/observabilidade; **nenhum é CRÍTICO ou ALTO**, e nenhum impede a homologação técnica parcial.
- Veredito herdado do A11: **APROVADO para homologação técnica parcial · REPROVADO para homologação integral/100%**, condicionada aos itens humanos/documentais de §4.
- Nenhum código, configuração, teste, relatório de agente ou arquivo de `analise/auditoria_implementacao/**` foi alterado por esta consolidação. Nenhum commit foi feito.
