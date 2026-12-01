# 01 — Diagnóstico Atualizado (consolidação final da esteira)

**Data:** 28/11/2026 · **Agente:** A01 (ONDA 7 — consolidação) · **Escrita restrita:** somente este arquivo.
**Raiz:** `C:\Users\Matheus Pinheiro\OneDrive - Am Tech\Área de Trabalho\TeacherMakers`
**Baseline:** `9ff22eb96f0857865df0d4a7d7a46ba0a6942162` (`Feito até o PB-11`) — **nenhum commit/push/reset/checkout**.
**Auditoria original congelada:** `analise/auditoria_implementacao/01_DIAGNOSTICO_GERAL.md` (F-01..F-20) — **não alterada**, assim como os outros oito arquivos de `analise/auditoria_implementacao/`.
**Fontes consolidadas:** relatório A01 da ONDA 1, relatórios A03/A04/A06 (inclusive as seções de implementação ONDA 2/3 e correções), pareceres `AGENTE_10_CODE_REVIEW_FINAL.md`, `AGENTE_11_VALIDACAO_FINAL.md` (revalidação) e `AGENTE_12_CORRECAO_FINAL.md`, mais conferência direta do working tree final.

> Este documento **reavalia o status final** de cada achado da auditoria. Onde a ONDA 1 classificou um item como CONFIRMADO e as ONDAs 2/3/A12 o corrigiram, prevalece o estado final verificado no código, não o estado histórico.

---

## 1. Metodologia e baseline confirmado nesta sessão

Leitura integral dos relatórios listados no cabeçalho; `git rev-parse HEAD`, `git status --porcelain=v1` e `git diff --stat`; leitura/grep direta de backend, frontend, HTML, CI, matriz e scripts; reexecução das suítes e do hash da matriz canônica. Nenhum artefato de cobertura foi gravado dentro do repositório.

| Comando executado nesta sessão | Resultado observado |
|---|---|
| `git rev-parse HEAD` | `9ff22eb96f0857865df0d4a7d7a46ba0a6942162` |
| `git status --porcelain=v1` | **39 arquivos `M` + 4 entradas `??`** (`Front/tests/`, `analise/auditoria_implementacao/`, `analise/esteira_implementacao/`, `opencode.json`); nenhum commit |
| `git diff --stat` | 39 arquivos, **2.553 inserções / 1.432 remoções** |
| `Back`: `npm test -- --silent` (`NODE_ENV=test`, `JWT_SECRET=ci-test-secret`) | **6/6 suítes, 78/78 testes**, 0 falhas |
| `Back`: `npm run test:coverage -- --silent --coverageReporters=text-summary` | **93,65% stmts (487/520) · 85,57% branches · 97,5% funcs · 95,34% lines**; 78/78; limiares atendidos |
| `npm test --prefix Front` | **10/10 testes jsdom**, 0 falhas |
| `Get-FileHash -Algorithm SHA256 analise/matrizes/Matriz_Consolidada_de_Problemas.xlsx` | `C343BA823FB7EF9F8E7A7B75C3C85E5F42AD6D259B1A2E1AE18297D5E18E6DC3` |
| `grep` de `serviceWorker` em `Front/public` | **0 ocorrências** |
| `grep` de `@openapi` em `Back/src/routes` | Presente em todas as 4 rotas (17 paths no total) |

**Baseline final herdado e confirmado:** Back **78/78** + Front **10/10** = **88/88 testes, 0 falhas**; cobertura Back **93,65 / 85,57 / 97,5 / 95,34**, **8/8 limiares**; `node --check` **12/12 OK** (A11 §1.4); `npm audit --omit=dev --audit-level=high` **0 em Back e 0 em Front** (A11 §1.5). **4/4 P0 fechados**. Parecer A10: **APROVADO COM RESSALVAS** (0 CRÍTICO, 0 ALTO, 10 MÉDIO, 9 BAIXO). Parecer A11: **APROVADO para homologação técnica parcial · REPROVADO para integral**.

### 1.1 Convenção de classificação

- **RESOLVIDO** — o defeito descrito não se reproduz no estado final; há correção de causa e evidência versionada ou verificação estrutural.
- **PARCIAL** — o núcleo foi corrigido, mas resta escopo funcional, contratual ou de validação relevante.
- **PERMANECE** — o achado continua aberto no estado final (equivalente a CONFIRMADO da auditoria).
- **INVALIDADO** — a afirmação original não se sustenta contra o código; **não há nenhum caso nesta consolidação**.

---

## 2. Comparativo ANTES (auditoria @ `9ff22eb`) × DEPOIS (working tree final) — F-01..F-20

| # | Achado (ANTES) | Classificação final | DEPOIS — evidência `arquivo:linha` | Teste / verificação |
|---|---|---|---|---|
| **F-01** | Gabarito de quiz devolvido ao aluno (`contentModel.js:66-73` `SELECT *`; `contentService.js:180-195` serializava `correta`) | **RESOLVIDO** | `Back/src/models/contentModel.js:66,71` projeta `id, questoes_id, texto, ordem`; `Back/src/services/contentService.js:185-186` (único consumidor); `Back/src/services/diagnosticService.js:175` projeta só `{id, prompt, options}`; `correta` resta apenas em DDL/seed/cálculo interno (`progressService.js:110`) | `contentFlows.test.js:173-174` exige `not.toHaveProperty('correta')` **e** conjunto exato de chaves. Ressalva **DEC-04**: `POST /quiz/submit` devolve `acertou` (oráculo aceito como feedback formativo) |
| **F-02** | `authMiddleware` lançava `ReferenceError: logger is not defined` sem `JWT_SECRET` → 500 cru | **RESOLVIDO** | `Back/src/middlewares/authMiddleware.js:3,11-13` (logger importado + 503 controlado antes de consultar BD), `:34-40` (`findById` → 401 para token órfão / 503 em falha de BD); `Back/src/server.js:105-107` (fail-fast em produção antes do DB); `Back/src/services/authService.js:46-51` (guarda 503 antes do `jwt.sign`); `:90,112` expõem sinais de observabilidade | `authFlows.test.js:140-149,249-260,264`; subprocesso `NODE_ENV=production` sem secret → `EXIT=1` sem `listen` (A10/A11) |
| **F-03** | Sidebar global nunca injetada; CSS órfão | **PARCIAL** | Injeção real em 3 de 9 páginas: `home.html:192`, `aula.html:171`, `certificado.html:91`; `sidebar.js:40-52` (hidratação restrita), `:117` (markup), `:160` (toggle). `DEC-05` foi **revisada**: não estender a `introducao`/`pre-teste`/`praticas` (fluxos de imersão) — A04 §12.6 | `Front/tests/dom.test.js:127-138` (b: `<h1>` preservado), `:179-202` (e: hidratação), `:204-226` (f). Ressalva **B1**: `certificado.html:26` já traz o toggle e não recebe `aria-controls`/`aria-expanded` (`sidebar.js:152-163`) |
| **F-04** | Pré-teste "obrigatório" burlável no onboarding (link decorativo) | **RESOLVIDO** | Gate **server-side**: `Back/src/controllers/authController.js:62-68` (`REQUIRE_DIAGNOSTIC_PRETEST === 'true'` → 403 `DIAGNOSTIC_REQUIRED`, após o 404 contratual); `Back/src/services/contentService.js:7,21` (mesma regra para conteúdo); front `introducao.js:71-77` exige `status === 'completed'` | `authFlows.test.js:160-215` (403 + `code`, flag `'false'` → 200, pré-teste concluído → 200); `qualityFlows.test.js:331-368`. Ressalva: problema novo **gate duplo** (§3) e mensagem 503 enganosa em `introducao.js:82-85` |
| **F-05** | Modo escuro não funciona fora do dashboard (`theme.js` em `html`, CSS em `body.dark`) | **RESOLVIDO** | `Front/public/script/theme.js:1-5` aplica `html.dark`; `style.css:23,1331-1351,2960+` usa `html.dark` e define `--bg-soft`; `sidebar.js:260-274` coerente; `404.html:14` passou a carregar `theme.js`; nenhum `body.dark` no código | Verificação estática + grep (A10 §5); A11 §4.3.4 registra que o experimento de tema é **ad hoc não versionado** |
| **F-06** | Progresso das etapas da aula não persiste | **RESOLVIDO** | `Front/public/script/aula.js:145-190`: chave escopada `tm_aula_<userId>_<aulaId>_<etapa>_done` (`:159-162`), leitura com migração suave da chave legada (`:173-181`), escrita em `:184-190` | Sem teste versionado; verificação estática + experimento ad hoc do A11 §4.3.4. Ressalva: chave legada ainda é lida por outro usuário até a primeira escrita escopada |
| **F-07** | Quiz não operável por teclado/leitor de tela | **RESOLVIDO (código)** | `aula.js:222-270` (`role=dialog`, `aria-modal`, foco inicial, focus trap, `Escape`, restauração de foco), `:278-320` (`radiogroup`, `change` nos radios, escape obrigatório); `style.css:2012-2019` mantém o radio focável com `:focus-within`; `aula.js:11-17` substituiu o fallback fail-open | `Front/tests/dom.test.js:289-306` (i: fail-closed sem `<img>`/`<script>`) e `:308-326` (j: payload hostil como texto). Ressalvas **B2/B4** e sem prova em navegador/leitor de tela (§6) |
| **F-08** | Página de certificado estática | **RESOLVIDO** | `Back/src/routes/progressRoutes.js:29`, controller `:106-125`; `progressService.js:186-235` (elegibilidade do intro por `onboarding_concluido` em `:197-206`, código `crypto.randomBytes` em `:214`, emissão atômica em `:217-234`); `progressModel.js` com `executor`/`ORDER BY`; front `certificado.js:2-8,57-67,85-140`, `api.js:59,105-110` | `qualityFlows.test.js:424,453-478` (201/200, mesmo código, 1 linha, sem `UPDATE` manual); `Front/tests/dom.test.js:142-157` (c). Ressalvas **M4/M6/M9/B6/B8** (§5) |
| **F-09** | `render.yaml` sem `DIAGNOSTIC_QUESTIONS_FILE` | **RESOLVIDO** | `render.yaml:16-17` declara `docs/diagnostic-questions.json`; `:14-15` declara a flag `true`; `:8` mantém `cd Back && npm start`; resolução por `__dirname` em `diagnosticService.js:7,70-72`; artefato real `approved`, v1.0, 10 questões | `diagnosticConfig.test.js:116,142`; A11 §3 leu `STATUS=approved VERSION=1.0 QUESTIONS=10`. Deploy real no Render permane humano (§6) |
| **F-10** | Síntese da matriz soma 19, mas há 18 PBs | **PERMANECE** | `analise/matrizes/Matriz_Consolidada_de_Problemas.md:71-75` mantém 14+3+1+1 e a linha órfã "Não validados = 1"; planilha traz 14+3+1+0. Nenhum documento original foi alterado | Verificação direta de linhas; sem teste (documental) |
| **F-11** | Hash canônico divergente | **PERMANECE** | `analise/matrizes/README.md:28` ainda declara `DE0E9AD7…`; `Get-FileHash` nesta sessão devolveu `C343BA823FB7EF9F8E7A7B75C3C85E5F42AD6D259B1A2E1AE18297D5E18E6DC3` | Hash recalculado nesta sessão. Sem baseline de hash registrado para os originais (A11 §4.2.5) |
| **F-12** | PB-08 marcado RESOLVIDO com coleta pareada pendente | **PERMANECE** | `Matriz_Consolidada_de_Problemas.md:49` diz "Pendente apenas a coleta pré/pós pareada" e mantém **RESOLVIDO**, contrariando a própria definição em `:28-29` | Sem dados V2 no repositório; depende de participantes (§6) |
| **F-13** | PB-01 cita WAL/txQueue e compensação inexistentes | **PERMANECE** | `Matriz_Consolidada_de_Problemas.md:42` mantém a redação; o código real usa `db.withTransaction` (`BEGIN IMMEDIATE/COMMIT/ROLLBACK`) e `catch` que apenas relança — sem WAL/mutex/compensação | Verificação estática; documento não alterado |
| **F-14** | Contagens de testes defasadas na documentação | **PERMANECE (agravado)** | `Matriz_Consolidada_de_Problemas.md:52,58` cita 55/55 e 92,3%; `analise/protocolos/README.md:39` cita 60/60. Real medido nesta sessão: **78 Back + 10 Front**, 93,65% stmts | `npm test` (78/78) e `npm test --prefix Front` (10/10) executados nesta sessão |
| **F-15** | XSS sinks com dados da API | **RESOLVIDO (sem exceção)** | `api.js:8-10` helper; `aula.js:11-17,300-308` fail-closed; `certificado.js:2-8,57-67` (`textContent`/`replaceChildren`); `praticas.js:3-18,129-133` (escape + URL allowlist); `dashboard.js:8-22,213,504,510,522` (`corSegura`, `data-*`) e `pre-teste.js:1-7,108-121`. A11 re-mapeou **20 sinks** sem dado cru da API | `Front/tests/dom.test.js:112-177` (a–d), `:289-326` (i/j); A10 §1 e A11 §3. Ressalva **M10(b)**: falta teste específico para `texto_instrucao` |
| **F-16** | Swagger expunha especificação vazia | **RESOLVIDO** | `Back/src/config/swagger.js:33-37` (glob derivado de `__dirname`, barras `/`); blocos `@openapi` nas 4 rotas (`progressRoutes.js:15,30,53,75,103,139,157`; `diagnosticRoutes.js:9`, entre outros) → **17 paths** | `authFlows.test.js:296-304` assere `paths` não vazio e rotas-chave; A11 §5 confirma os 17 paths |
| **F-17** | Scripts utilitários quebrados | **RESOLVIDO** | `Back/src/utils/updateSummaries.js:134-165` grava em `descricao` (coluna real), com `--dry-run`/`--force` e anti-sobrescrita; `Back/src/utils/migrateUploads.js:14-16,33` reconhece URLs BLOB `/api/progress/evidencias/:token/foto` como já migradas | Dry-run registrado em `analise/esteira_implementacao/evidencias/SCRIPTS_DRYRUN.txt` e confirmado por A10 §5. Sem teste Jest versionado |
| **F-18** | Denominadores e nomes hardcoded no front | **PARCIAL** | Corrigidos: `home.html:27,34-36,79,91`; `aula.html:31,33`; `certificado.html:34,36`; hidratação em `sidebar.js:40-52`; totais em `dashboard.js:323-329`. Grep não encontra "Matheus"/">M<"/"de 14"/"de 16" nos HTMLs | `Front/tests/dom.test.js:179-202` (e), `:204-226` (f). **Resíduos:** fallback com 4 badges de descrições antigas em `dashboard.js:95-100` (D-35) e `.stat-of` vazio sem fallback se a API falhar (B9) |
| **F-19** | Dropout de foco e modal do quiz | **PARCIAL** | Corrigido no quiz: `aula.js:222-270` + `style.css:2012-2019`. **Permanece:** `dashboard.js:411-415` (`closeModal()` não restaura foco); `pre-teste.html:30` (`<h2 id="diagnostic-review-title">` sem `tabindex="-1"`, `pre-teste.js:112` foca no-op); `aula.js:362-379` (`handleFinishAula` não chama `closeQuizModal()` — B4) | Verificação estática; sem teste de foco em navegador. A11 §4.2.3: trap depende de `offsetParent`, sempre `null` no jsdom |
| **F-20** | PWA incompleta | **PERMANECE** | `Front/public/manifest.json:10-20` continua declarando o mesmo `img/favicon.png` (1024×1024) como 192 e 512; `grep serviceWorker` em `Front/public` → 0 ocorrências | DEC-08: implementar só com assets reais; depende de design (§6) |

### 2.1 Contagens finais por status

| Status | Quantidade | IDs |
|---|---:|---|
| **RESOLVIDO** | **11** | F-01, F-02, F-04, F-05, F-06, F-07, F-08, F-09, F-15, F-16, F-17 |
| **PARCIAL** | **3** | F-03, F-18, F-19 |
| **PERMANECE** | **6** | F-10, F-11, F-12, F-13, F-14, F-20 |
| **INVALIDADO** | **0** | — |
| **Total** | **20** | F-01 … F-20 |

**Delta em relação ao diagnóstico da ONDA 1** (7 completos / 3 parciais / 10 confirmados): **+4 RESOLVIDOS** (F-08, F-15, F-16, F-17); F-18 e F-19 passaram de CONFIRMADOS a PARCIAIS; F-10..F-14 e F-20 seguem abertos. Nenhuma evidência original foi invalidada — as correções eliminaram defeitos, não negaram a auditoria.

---

## 3. Problemas novos descobertos na esteira e seu desfecho

| Achado novo (origem) | Relação com F-xx | Desfecho final e evidência |
|---|---|---|
| **REG-01** — `<h1>Sala de Aula</h1>` sobrescrito por `hydrateHeaderUser` (A03 ONDA 1 §4 / N-01 do A01) | F-03 | **FECHADO (núcleo).** `sidebar.js:48-53` só hidrata com `data-greeting` ou texto iniciado por "Olá"; `aula.html:24` preservado e `:70` virou `<h2 class="aula-title">`; teste `Front/tests/dom.test.js:204-226`. Ressalva **B2**: `aula.js:73-76` troca o título pelo `modulo_titulo` quando a API resolve |
| **XSS em `praticas.js` e `certificado.js`** (S-01..S-04, B-01/B-02, A10 A1/A2) | F-15, F-08 | **FECHADO.** `praticas.js:3-18` (escape fail-closed + `urlHttpSegura`) e `:107-133` (`titulo`/`texto_instrucao` escapados; HTML local confiável por **identidade do objeto**, não por flag da API); `certificado.js:2-8,57-67` (`replaceChildren` + `textContent`); testes `dom.test.js:142-177` (c/d). A10 §1 e A11 §3 confirmam |
| **Fail-open de escape em `aula.js`** (A11 v1, P0-4; `window.tmEscapeHtml \|\| identity` com `img=true, script=true`) | F-15, F-07 | **FECHADO (A12).** `aula.js:11-18` lança `Error('Helper de escape indisponível; renderização abortada por segurança.')`; os três usos em `container.innerHTML` (`:300,302,308`) usam `escapeHtmlObrigatorio`. Testes `dom.test.js:289-306` (i: erro + sem `<img>`/`<script>`) e `:308-326` (j: payload como texto). `grep` não encontra mais `window.tmEscapeHtml \|\|` |
| **`versionMismatch` engolido** (A10 M1: `DIAGNOSTIC_CONTENT_VERSION_MISMATCH` casava com `startsWith('DIAGNOSTIC_CONTENT_')` e virava 200 com questões novas + respostas antigas) | F-09 (subsistema), F-01 | **FECHADO (A12).** `Back/src/services/diagnosticService.js:158-163` exclui o código do `isKnownConfigurationError()`; `:209-213` preserva o 409. Teste `diagnosticStability.test.js:377-409` exige 409 + `code`, sem path/stack e linha inalterada; REM-09 (`:338`) continua 200 + `questions: []` + aviso sem path/stack. A11 §2.2: falharia se revertido |
| **Gate duplo / divergência de flag** (A10 M2: back `=== 'true'` × `introducao.js` incondicional) | F-04 | **PARCIAL / pendente de decisão.** Unificado no back (`authController.js:62` = `contentService.js:7`); em produção (`render.yaml:14-15`, `true`) os contratos coincidem e os testes 403/200 cobrem. Sem a flag, o back libera e a UI continua bloqueando (`introducao.js:71-77`); `introducao.js:82-85` reporta 503 de configuração como "não concluiu o pré-teste" |
| **Gate de auditoria de CI vácuo** (A10 M3) | F-14 (infra) | **FECHADO (A12).** `.github/workflows/backend-tests.yml:38-43` com `working-directory: Back` e `Front`; `:44-56` guarda a premissa da raiz sem dependências de produção; `:57-59` executa os 10 testes jsdom. Parse `js-yaml` → 10 steps; A11 §2.3 registra verificação **estrutural** (GitHub Actions não executado localmente) |
| **REG-02** — mudança do baseline de cobertura (+3 arquivos instrumentados) | F-14 | **Absorvido**: medição final 93,65/85,57/97,5/95,34 com **8/8 limiares**; a divergência documental F-14 permanece |
| **REG-03** — "front check" do CI era só `node --check` | F-14 | **FECHADO**: `npm test --prefix Front` (10 testes) no CI e `node --check` 12/12. Falta apenas lint |
| **REG-04** — remoção do disco `/data`: `/uploads` efêmero | F-09 | **Ressalva BAIXA preservada**: decisão correta para BLOBs (`storage.js:21-22`), mas evidências pré-migração servidas por `/uploads/...` podem desaparecer após restart |
| **REG-05** — corrida na emissão do certificado | F-08 | **FECHADO**: `progressService.js:217-234` + `isCertificateRaceError:341-348`; teste `qualityFlows.test.js:468-478` → `[200,201]`, mesmo código, 1 linha. Ressalva **M4** (prova só em SQLite) |
| **REG-06** — código de certificado previsível | F-08 | **FECHADO (DEC-07)**: `progressService.js:214` usa `crypto.randomBytes(6)`, regex `^TM-<id>-[0-9A-F]{12}$` validada no teste |
| **Regressões/adicionais do A10** (M4, M6, M7, M8, M9, M10; B1–B9) | F-08, F-18, F-19 | **Em aberto** (M1, M3 e M5 foram fechados; restam 7 MÉDIO + 9 BAIXO). Não são CRÍTICOS/ALTOS e não impedem a homologação técnica parcial — detalhamento em §5 |
| **Controle de execução desatualizado** (A10 B7) | transversal | **Pendente documental**: `analise/esteira_implementacao/03_CONTROLE_EXECUCAO.md:9-14,24-27` ainda marca ONDA 2 "EM EXECUÇÃO" e 3–7 "PLANEJADA" |

---

## 4. As quatro correções P0 — confirmação final no código

| P0 | Status | Evidência confirmada nesta sessão |
|---|---|---|
| **P0-1 gabarito** | **FECHADO** | `contentModel.js:71` (projeção sem `correta`); `contentFlows.test.js:173-174`; nenhuma resposta HTTP contém o gabarito. Ressalva DEC-04 (oráculo via `acertou`) |
| **P0-2 `JWT_SECRET`** | **FECHADO** | `authMiddleware.js:11-13` → 503 antes do BD; `server.js:105-107` → fail-fast em produção; `authService.js:46-51`; testes `authFlows.test.js:140-149,249-260,264` |
| **P0-3 Blueprint** | **FECHADO** | `render.yaml:8,14-17`; `Back/docs/diagnostic-questions.json` `approved`/v1.0/10 questões; `diagnosticConfig.test.js:116,142`. Deploy real não validado (humano) |
| **P0-4 XSS em todos os sinks** | **FECHADO** | 20 sinks re-mapeados; `aula.js:11-18` fail-closed; `certificado.js:57-67`; `praticas.js:107-133`; `dom.test.js:142-177,289-326`. Sem dado da API cru em `innerHTML` |

---

## 5. Pendências TÉCNICAS / documentais (executáveis pela esteira; não bloqueiam a homologação parcial)

1. **Gate e mensagem (A10 M2/M8):** uniformizar o sinal `REQUIRE_DIAGNOSTIC_PRETEST` entre `authController.js:62`, `contentService.js:7` e `introducao.js:71-77`; diferenciar 503 de configuração em `introducao.js:82-85` (hoje sempre "Conclua o pré-teste obrigatório").
2. **Certificado (A10 M4/M6/M9; B6/B8):** homologar concorrência no Turso (`progressService.js:217-234`, rollback em `database.js:64-67`); instrumentar `progressService.js`/`progressModel.js` em `Back/jest.config.js:9-18`; extrair `isIntroModule` compartilhado (`progressService.js:326-328` × `contentService.js:9-11`); padronizar `dataEmissao` (`Date` em `:224` × string em `:243`); alinhar o contrato documentado 404 × resposta `200 {dados:null}` (`progressRoutes.js:158-167` × `progressController.js:120-124`).
3. **Cobertura/testes (A10 M6/M10):** acrescentar cenários de 401/404 vs 500/503 em `loadCertificado`, escape de `texto_instrucao` em `praticas.js`, `questions: []` na revisão; registrar em suíte versionada os experimentos ad hoc de trap de teclado, persistência de etapas, tema e sidebar (A11 §4.3.4).
4. **Supply-chain (A10 M7):** 12 vulnerabilidades transitivas em devDependencies do Front (`jsdom`/`live-server`); registrar exceção ou corrigir com cautela (não atualizar às cegas).
5. **Acessibilidade/UX residuais (B1–B4, B9):** `aria-controls`/`aria-expanded` do toggle em `certificado.html:26`; título transitório da aula (`aula.js:73-76`); helpers `escapeHtmlObrigatorio` duplicados em 4 scripts; `closeQuizModal()` não chamado em `aula.js:362-379`; `.stat-of` sem fallback (`home.html:79,91` + `dashboard.js:102-105`); fallback de conquistas antigas (`dashboard.js:95-100`, F-18).
6. **Higiene de testes/controle (B5/B7):** restauração de `process.env.JWT_SECRET` com `original === undefined` em `authFlows.test.js:139,149`; atualizar `03_CONTROLE_EXECUCAO.md:9-14,24-27`.
7. **Documentação F-10..F-14 e divergências D-03/D-09/D-13..D-27:** síntese 18 (14+3+1+0), hash `C343BA82…`, PB-08 como PARCIAL, remover WAL/txQueue/compensação, atualizar contagens para **78 Back + 10 Front / 93,65%**, corrigir `Docs/API_Documentation.md:131` (gate) e o inventário/README raiz desatualizados.
8. **Lint:** nenhum ESLint configurado; o CI ainda não cobre estilo/erros estáticos (D-31 permanece PARCIAL).

---

## 6. Pendências HUMANAS / externas (fora do alcance automático; base da reprovação integral do A11)

1. **Deploy limpo no Render pelo Blueprint:** `JWT_SECRET: generateValue: true`, `TURSO_* sync:false`, health check em produção — **não executados**; comportamento da plataforma desconhecido. Falta também o log bruto do restart (D-12).
2. **Check-run do GitHub Actions:** workflow revisado e steps auditados localmente, mas o run remoto não foi executado nesta máquina; falta badge/log (D-11).
3. **Lighthouse, contraste calculado e responsividade:** nenhuma medição realizada; nenhum número inventado (D-10).
4. **Leitor de tela e foco real de teclado:** o focus trap depende de `offsetParent` (sempre `null` no jsdom); não há como provar sem navegador/leitor de tela (F-07/F-19).
5. **Pesquisa V2 (PB-08/PB-09, P-13..P-16):** N≥8 participantes, gravações com consentimento, coleta pré/pós pareada, UEQ-S V2, cálculo de ganho e Teste T, preenchimento de TC-14..23 — nenhum dado foi inventado.
6. **Decisões de negócio registradas e não tomadas:** contrato definitivo do gate (REM-05/gate duplo), oráculo/limite de tentativas do quiz (DEC-04), meta QH V2 (DEC-06), aceite final de escopo sidebar/tema (DEC-05), PWA/service worker (DEC-08).
7. **Assets e conteúdo:** ícones reais 192/512 para o PWA (DEC-08) e as **12/12 aulas com `url_video: null`** no `db_dump.json` (o fallback visível existe, mas não há vídeos reais).
8. **Integridade dos nove documentos originais:** estão não rastreados (`??`) e **não há hash baseline registrado**; confirmação depende de snapshot original/humano (A11 §4.2.5). Esta consolidação não os alterou.

---

## 7. Síntese final

- **Achados F-01..F-20:** **11 RESOLVIDOS · 3 PARCIAIS · 6 PERMANECEM · 0 INVALIDADOS**.
- **Problemas novos da esteira:** REG-01, XSS em `praticas`/`certificado`, fail-open de `aula.js`, `versionMismatch` engolido e auditoria de CI vácua **fechados**; **gate duplo** permanece PARCIAL/pendente de decisão; REG-04 e os ressalvas M/B do A10 seguem em aberto, sem CRÍTICO nem ALTO.
- **Execução:** **88/88 testes** (78 Back + 10 Front), **93,65% stmts**, **8/8 limiares**, **12/12 sintaxe**, **0 vulnerabilidades high+** em Back e Front, **39 M + 4 ??**, **0 commits**.
- **Veredito herdado e confirmado:** **APROVADO COM RESSALVAS** (A10) e **APROVADO para homologação técnica parcial / REPROVADO para homologação integral** (A11). A aprovação integral depende exclusivamente dos itens de §5 e, sobretudo, §6.
- **Escopo respeitado:** nenhum código, configuração, teste, relatório de agente ou arquivo de `analise/auditoria_implementacao/**` foi alterado por esta consolidação; nenhum commit/push/reset/checkout foi executado.

**Nível de confiança:** alta para os achados estáticos e para as execuções refeitas nesta sessão (testes, cobertura, hash, status do Git); média para F-06/F-07/F-19, cuja validação definitiva depende de navegador/leitor de tela e de testes versionados de DOM/foco.
