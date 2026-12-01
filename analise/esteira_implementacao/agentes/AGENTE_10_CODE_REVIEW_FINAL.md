# AGENTE 10 — Revisão Independente Final de Código

**Revisor:** Agente 10 (revisor independente — não implementou nenhuma alteração nesta esteira)
**Data:** 28/11/2026
**Baseline:** `9ff22eb` (HEAD; todo o trabalho permanece não commitado no worktree)
**Escopo revisado:** `git diff` completo contra `9ff22eb` (39 arquivos versionados, +2.485/−1.432), `Front/tests/**`, `analise/esteira_implementacao/**` (inclusive `AGENTE_03`, `AGENTE_04` e `AGENTE_06`, seções "IMPLEMENTAÇÃO ONDA 2/3" e "CORREÇÃO ONDA 3") e os relatórios de auditoria `03`, `04` e `06`.
**Metodologia:** leitura integral do diff + conferência nos arquivos finais + execução independente de `npm run test:coverage` (Back), `npm test` (Front), `npm audit --omit=dev --audit-level=high` (raiz e Back), `npm audit` (Front), `node --check` nos 12 arquivos JS. Nenhum código foi alterado; nenhum commit foi feito. A única escrita foi este relatório.

---

## PARECER FINAL: **APROVADO COM RESSALVAS**

Os **quatro bloqueios CRÍTICOS/ALTOS levantados nas revisões anteriores estão fechados e verificados no código final**, com testes que realmente exercitam os cenários (não apenas `node --check`). Não encontrei nenhum problema **CRÍTICO** ou **ALTO** novo introduzido nas ONDAs 2/3.

Há, porém, **um bug funcional novo de severidade MÉDIA** (`versionMismatch` engolido no caminho de revisão do pré-teste), uma divergência de gate front/back quando a flag está ausente, um gate de auditoria de CI ineficaz e um conjunto de ressalvas MÉDIO/BAIXO já registradas nas ondas anteriores que permanecem em aberto. Nenhuma delas impede a homologação técnica, mas devem virar plano de ação antes de produção/consolidação final.

| Severidade | Quantidade |
|------------|-----------|
| CRÍTICO    | **0**     |
| ALTO       | **0**     |
| MÉDIO      | **10**    |
| BAIXO      | **9**     |
| **Total**  | **19**    |

---

## 1. Conferência dos bloqueios anteriores

| # | Achado anterior | Situação final | Evidência verificada |
|---|-----------------|----------------|----------------------|
| 1 | **CRÍTICO C1** — elegibilidade/idempotência do certificado (ONDA 1) | **FECHADO** | `Back/src/services/progressService.js:197-206` espelha `contentService.js:116` e reconhece o módulo intro por onboarding; teste HTTP sem `UPDATE` manual em `qualityFlows.test.js:444-457` retorna 201 com `^TM-<id>-[0-9A-F]{12}$` e deixa `modulo_id=1` pendente/0. Idempotência sequencial em `:188-190` e concorrente em `:217-234` (`db.withTransaction` + `isCertificateRaceError` `:341-348`); teste `Promise.all` em `qualityFlows.test.js:459-471` devolve `[200,201]`, mesmo código, 1 linha. Front calcula a mesma regra em `certificado.js:119-124`. **Sem remanescente funcional**; ressalva de Turso em M4. |
| 2 | **ALTO A1** — XSS em `certificado.js` | **FECHADO** | `codigo`/`cargaHoraria` inseridos por `preencherCodigoCertificado()` (`certificado.js:58-67`) com `replaceChildren()` + `createTextNode` + `textContent`; não há `innerHTML` com dado do servidor nos antigos pontos `:57/:75`. `escapeHtmlObrigatorio()` (`:2-7`) é fail-closed. Teste jsdom `dom.test.js:142-157` injeta `TM-</strong><script>…` e confirma `<strong>` literal e nenhum `<script>`. |
| 3 | **ALTO A2 / REG-01** — `<h1>` da aula sobrescrito | **FECHADO (núcleo)** | `sidebar.js:48-53` só hidrata saudação com `data-greeting` ou texto iniciado por "Olá", preservando `<h1 class="dash-greeting-title">Sala de Aula</h1>` de `aula.html:24` (teste `dom.test.js:204-226`). `aula.html:70` passou a `<h2 class="aula-title">` e não há outro `<h1>` na página. **Nome fixo da ONDA 2 (A1-N) também fechado:** `certificado.html:34,36` esvaziou "Matheus"/"M"; teste real de página em `dom.test.js:179-202` afirma placeholders vazios e hidratação com "Ana Souza"/"A". Ressalva transitiva em B2. |
| 4 | **ALTO** — XSS em `praticas.js` e sinks residuais | **FECHADO em `praticas.js`; parcial em `aula.js`** | `praticas.js:3-18` (escape fail-closed + validação de URL), `:107-133` (`titulo`/`texto_instrucao` escapados, HTML local confiável por identidade do objeto, `href` validado por `new URL()` + allowlist `http(s):` + `rel=noopener`), teste `dom.test.js:159-177`. `dashboard.js:6-22,213,504,522` e `pre-teste.js:1-7,108-118` também passaram a fail-closed. **Residual:** `aula.js:289` ainda usa fallback de identidade (M5). |

---

## 2. Achados MÉDIO

### M1 — [NOVO] `versionMismatch` é engolido na revisão do pré-teste (MÉDIO)
**Arquivo:** `Back/src/services/diagnosticService.js:125-129`, `:156-160`, `:203-218`.

`versionMismatch()` usa `code = 'DIAGNOSTIC_CONTENT_VERSION_MISMATCH'`, que **começa com `DIAGNOSTIC_CONTENT_`**; portanto `isKnownConfigurationError()` o classifica como erro de configuração e o `catch` de `:209-215` o engole. O comentário de `:205` ("A checagem de versão é preservada quando o banco está disponível") não corresponde ao comportamento.

Reprodução independente (banco isolado, tentativa `completed` com `versao_conteudo='v1'`, banco carregado em `v2`):

```json
{"status":"completed","questions":10,"firstPrompt":"NEW prompt 1",
 "bancoIndisponivel":true,"versaoConteudo":"v1"}
```

Ou seja: o esperado 409 de divergência de versão virou 200, o enunciado **novo** é exibido junto com as respostas **antigas**, e `bancoIndisponivel: true` é sinalizado mesmo com banco disponível (o front `pre-teste.js:102-125` ignora esse campo). O teste existente cobre apenas o caminho `in_progress` (`diagnosticConfig.test.js:216-226`); não há teste para `completed` + versão divergente.

**Correção sugerida:** excluir `DIAGNOSTIC_CONTENT_VERSION_MISMATCH` de `isKnownConfigurationError` (ou testar `error.status !== 409` antes de engolir) e acrescentar teste HTTP 409 para tentativa concluída. Responsável: A03/A06.

### M2 — [NOVO] Gate do onboarding alinhado a `=== 'true'` no back, mas ainda incondicional no front (MÉDIO)
**Arquivos:** `Back/src/controllers/authController.js:62-66` vs `Front/public/script/introducao.js:71-76`.

A correção trocou `!== 'false'` por `=== 'true'`, alinhando o controller a `contentService.pretesteGateAtivo()` (`contentService.js:7`). Em produção (`render.yaml:14-15`, `true`) e no CI (testes que setam `'true'`) nada muda — **os testes 403/200 continuam cobrindo o contrato**. Porém, em ambiente sem a flag (dev/local), o backend agora permite `PATCH /auth/onboarding` sem pré-teste, enquanto `introducao.js` continua chamando `GET /diagnostic` e bloqueando a conclusão pela UI com `gateWarning`. Os dois contratos voltam a divergir — agora no sentido inverso do corrigido na ONDA 2. Não é bloqueio (o aluno pode fazer o pré-teste), mas é comportamento incoerente e merece decisão de produto: usar a mesma função de gate no front (ex.: expor sinalização via API) ou documentar que REM-05 é incondicional na UI.

### M3 — [NOVO] Gate de auditoria de dependências do CI é vacuo (MÉDIO)
**Arquivo:** `.github/workflows/backend-tests.yml:31-33`.

O step "Dependency audit (produção)" roda sem `working-directory`, portanto no **raiz** do repositório, cujo `package.json` não declara dependências e cujo `package-lock.json` contém apenas a entrada `""`. `npm audit --omit=dev --audit-level=high` ali sempre retorna `found 0 vulnerabilities`, independentemente do estado de `Back/`. A auditoria manual em `Back/` também deu 0 hoje, mas o gate do CI não a protege. Correção: `working-directory: Back` (ou `npm audit --prefix Back --omit=dev --audit-level=high`). Responsável: A06/A03.

### M4 — [Residual ONDA 2] Concorrência do certificado provada apenas em SQLite (MÉDIO)
**Arquivos:** `Back/src/config/database.js:57-68`, `Back/src/services/progressService.js:217-234`, `:341-348`.

`db.withTransaction` no Turso usa transação de escrita otimista; conflito pode surgir no `commit()` e `database.js:64-67` faz `await transaction.rollback()` antes de relançar — se o rollback falhar, o erro original é substituído por algo como `TRANSACTION_CLOSED`, que `isCertificateRaceError` não reconhece → 500 em vez de 200 idempotente. O desenho está correto, mas sem prova no caminho real de produção. Manter como item de homologação no Render; responsável A03/A06.

### M5 — [Residual ONDA 1] Último fallback de escape fail-open em `aula.js` (MÉDIO)
**Arquivo:** `Front/public/script/aula.js:289`.

`const escape = window.tmEscapeHtml || ((value) => String(value ?? ''));` é o único consumidor que ainda degrada para identidade; os outros quatro scripts (`api.js`, `certificado.js`, `praticas.js`, `pre-teste.js`, `dashboard.js`) já exigem o helper. No fluxo normal é inalcançável (sem `api.js`, `TeacherMakersApi.getToken()` em `:33` já lança), mas a proteção deve falhar fechada. Responsável: A04.

### M6 — [Residual ONDA 1/2] Cobertura não instrumenta a lógica nova do certificado (MÉDIO)
**Arquivo:** `Back/jest.config.js:9-18`, `:24-27`.

Foram adicionados thresholds para `diagnosticService.js` (agora alterado na ONDA 3), `errorHandler.js` (alterado) e `diagnosticController.js` (**não alterado**). `progressService.js` e `progressModel.js`, onde está toda a lógica nova de emissão/concorrência/consulta, continuam fora de `collectCoverageFrom` e de `coverageThreshold`. A medição reportada (93,24%) não mede o risco realmente modificado. Incluir ambos com limites adequados; responsável A06.

### M7 — [Residual ONDA 2] Vulnerabilidades transitivas em devDependencies do Front (MÉDIO)
**Arquivos:** `Front/package.json:15`, `Front/package-lock.json`.

`npm audit --prefix Front --audit-level=high` reporta **12 vulnerabilidades** (1 critical em `websocket-driver`, 6 high, 5 moderate), oriundas de `jsdom`/`live-server`. O CI não audita o Front; `--omit=dev` não as cobre. A versão `^24.1.3` do jsdom é coerente com `engines` Node 22 — não atualizar às cegas. Registrar exceção de supply-chain em build; responsável A06.

### M8 — [Residual ONDA 1/2] Erro de configuração do pré-teste ainda é reportado ao aluno como "não concluiu" (MÉDIO)
**Arquivo:** `Front/public/script/introducao.js:30-35`, `:71-84`.

`GET /diagnostic` pode responder 503 (`DIAGNOSTIC_CONTENT_*`, `DIAGNOSTIC_DRAFT_*`), mas o `catch` genérico sempre mostra "Conclua o pré-teste obrigatório antes de finalizar a introdução.". A correção REM-09 reduziu a frequência (quem já concluiu recebe 200), mas o caminho permanece para alunos novos. Diferenciar `erro.status === 503` e exibir `erro.message`. Responsável: A04/A03.

### M9 — [Residual ONDA 2] `isIntroModule` duplicado com semântica divergente (MÉDIO)
**Arquivos:** `Back/src/services/progressService.js:326-328` vs `Back/src/services/contentService.js:9-11`.

`progressService` usa `Number(modulo.id) === 0` e `String(modulo.titulo || '')`; `contentService` usa `modulo.id === 0` e `modulo.titulo.toLowerCase()` (lança `TypeError` se `titulo` for nulo). Hoje as fontes coincidem, mas a elegibilidade do certificado depende dessa cópia — qualquer divergência futura reintroduz C1. Extrair helper compartilhado. Responsável: A03.

### M10 — Lacunas de teste após as ONDAs 2/3 (MÉDIO)
**Arquivos:** `Front/tests/dom.test.js:142-177`, `Back/tests/integration/diagnosticConfig.test.js:216-226`.

Os testes **não foram enfraquecidos nem removidos** (vide §4), mas faltam cenários para: (a) `loadCertificado()` distinguir 401/404 de 500/503; (b) escaping de `texto_instrucao` em `praticas.js` (o teste d só afirma `titulo`); (c) `completed` + versão divergente / `bancoIndisponivel` (M1); (d) `questions: []` na revisão do pré-teste. Responsável: A06.

---

## 3. Achados BAIXO

- **B1 — `aria-controls`/`aria-expanded` do toggle existente (ONDA 1 M9 / ONDA 2 B1).** `Front/public/script/sidebar.js:152-163` define os atributos apenas dentro de `if (!toggle)`. `Front/public/certificado.html:26` já traz `<button class="sidebar-toggle" id="sidebar-toggle" aria-label="Menu">`, então nessa página o rótulo permanece "Menu" e `aria-controls` nunca é definido, embora `sidebar.id = 'tm-sidebar'` seja atribuído em `:163`.
- **B2 — `<h1>` da aula ainda é transitório (ONDA 2 B2).** `Front/public/script/aula.js:73-76` substitui "Sala de Aula" pelo `aula.modulo_titulo` quando `GET /content/aulas/:id` resolve. É comportamento do baseline, mas confirma que a preservação do REG-01 dura até a resposta da API.
- **B3 — globais duplicados agravados.** `certificado.js:2`, `praticas.js:2`, `pre-teste.js:2` e `dashboard.js:8` declaram `escapeHtmlObrigatorio` no escopo global; corpos idênticos hoje, risco de colisão futura (era B5 da ONDA 2 com dois arquivos, agora são quatro).
- **B4 — modal não fechado ao concluir a aula (ONDA 1 B1).** `Front/public/script/aula.js:354-371` navega sem `closeQuizModal()`; `body.style.overflow='hidden'` pode permanecer se a navegação falhar.
- **B5 — restauração de env em teste (ONDA 2 B4).** `Back/tests/integration/authFlows.test.js:139,149` faz `process.env.JWT_SECRET = original`; se `original` for `undefined`, a variável vira a string `'undefined'`. Inócuo no CI, incorreto localmente.
- **B6 — `dataEmissao` com tipos inconsistentes (ONDA 2 B6).** `Back/src/services/progressService.js:224` devolve `Date` na emissão e `:243/:334` devolve string do banco na consulta/reemissão. Consumidores atuais não leem o campo.
- **B7 — controle de execução desatualizado.** `analise/esteira_implementacao/03_CONTROLE_EXECUCAO.md:9-13,24-27` ainda marca ONDA 2 como "EM EXECUÇÃO" e registra apenas a reprovação da ONDA 1, sem as aprovações/correções das ONDAs 2/3.
- **B8 — contrato documentado divergente.** `Back/src/routes/progressRoutes.js:158-167` anuncia `404` para `GET /progress/certificado`, mas `progressController.js:120-124` responde `200 { dados: null }` (institucionalizado em `qualityFlows.test.js:415-424`). Sem impacto funcional — o front trata `null` corretamente.
- **B9 — `.stat-of` esvaziado sem fallback (item levantado na missão).** `Front/public/home.html:79,91` passou a `<span class="stat-of"></span>`; `dashboard.js:323-329` **sempre** preenche com `de ${totalAulas}` / `de ${totalPraticas}` quando `getModulos()` resolve. Se a API falhar, o `catch` em `dashboard.js:102-105` não chama `renderStats()` e o cartão mostra "0" sem denominador. Degradação visual apenas; os números fixos errados ("de 14"/"de 16" vs. 12/9 do dump) foram corretamente removidos.

---

## 4. Qualidade e suficiência dos testes

| Verificação | Resultado independente |
|-------------|------------------------|
| Back `npm run test:coverage` (`NODE_ENV=test`, `JWT_SECRET=ci-test-secret`) | **6 suítes, 77/77 testes, exit 0**; **93,24% stmts / 84,83% branches / 97,50% funcs / 95,12% lines**; **8/8 limiares** atendidos. |
| Front `npm test` | **8/8 testes jsdom, exit 0** (~634 ms). |
| `node --check` (`Front/public/script/*.js` + `Front/tests/*.js`) | **12/12 OK**. |
| `npm audit --omit=dev --audit-level=high` (Back e raiz) | `found 0 vulnerabilities` em ambos (com a ressalva M3 sobre o root). |
| `npm audit --prefix Front --audit-level=high` | 12 vulnerabilidades em devDependencies (M7). |

**Não houve enfraquecimento ou remoção de testes.** No Back, o diff contém acréscimos e duas reescritas tecnicamente justificadas: (i) `authFlows.test.js` trocou "onboarding remains available without diagnostic" por cenários 403 + flag desligada + pré-teste concluído + corrida; (ii) `qualityFlows.test.js` retirou o `UPDATE` manual em `progresso_modulo` do cenário de certificado e o substituiu por fluxo HTTP real — ganho, não perda. No Front, não existia suíte no baseline (`Front/package.json` tinha `"test": "echo Error…"`); os 8 testes são todos novos e usam HTML real e scripts de produção, com stubs restritos a infraestrutura (URL, `localStorage`, `fetch`, `alert`).

Lacunas restantes: M1 (409 de versão em tentativa concluída), M10(a-d), M4 (Turso) e M6 (instrumentação de `progressService`/`progressModel`). Nenhuma delas invalida os 77/77 + 8/8 atuais.

---

## 5. Verificações adicionais que PASSARAM

| Item | Evidência |
|------|-----------|
| C1 — regra do intro no back | `progressService.js:197-206` reconhece id `0` e título com "Introdução"; teste HTTP real em `qualityFlows.test.js:444-457`. |
| Idempotência concorrente | `progressService.js:217-234` + `isCertificateRaceError` `:341-348`; `Promise.all` em `qualityFlows.test.js:459-471`: `[200,201]`, mesmo código, 1 linha. |
| `crypto.randomBytes` | `progressService.js:212`, `require` em `:10`; regex `^TM-<id>-[0-9A-F]{12}$` validada no teste. |
| XSS certificado/práticas | `certificado.js:58-67` (`textContent`/`replaceChildren`) e `praticas.js:3-18,107-133`; payloads hostis testados em jsdom. |
| 401/404 vs 500/503 | `api.js:59` propaga `erro.status`; `certificado.js:111-115` mapeia só 401/404 para `null` e relança o resto para `:131-141`. |
| A1-N | `certificado.html:34,36` vazios + teste `dom.test.js:179-202`; grep não encontra "Matheus"/">M<" nos HTMLs. |
| REM-08 / fail-fast JWT | `authMiddleware.js:21-42` (consulta ao usuário após `jwt.verify`); `server.js:102-108` antes de `initDatabase()`; `/health` expõe `autenticacaoDisponivel`; `render.yaml` usa `generateValue`. |
| Gate server-side + `code` | `authController.js:48-72` (404 antes do gate, 403 `DIAGNOSTIC_REQUIRED`, guarda pós-update); `errorHandler.js:26-32` serializa `code` sem stack. Teste HTTP afirma `response.body.code`. |
| REM-09 | `getForUser` consulta a tentativa antes do banco; completed com banco ausente/inválido → 200 + `questions: []` + aviso sem path/stack; usuário novo → 503 legível e nenhuma tentativa criada (`diagnosticStability.test.js:338+`). **Não quebra a tela de revisão:** `pre-teste.js:121` exibe "Suas respostas não estão disponíveis no momento." (M10(c) permanece). |
| Swagger | 17 paths documentados, inclusive os novos de certificado; glob derivado de `__dirname` funciona com cwd `Back/` e com cwd na raiz. |
| Dark mode | `body.dark` → `html.dark` em `style.css` e `theme.js`; grep não encontrou toggles residuais em `document.body`. |
| Scripts utilitários | `updateSummaries.js` grava em `descricao` (coluna real), com `--dry-run`/`--force` e anti-sobrescrita; `migrateUploads.js` reconhece URLs BLOB já migradas. |
| Circularidade | `progressService → userModel → database` e `authController → diagnosticService → userModel → database`: sem ciclo. |
| Worktree | Nenhum commit criado por este revisor; `git status --short` preservado. |

---

## 6. Plano de ação sugerido (não bloqueante para homologação)

1. **A03/A06 — M1:** excluir `DIAGNOSTIC_CONTENT_VERSION_MISMATCH` do `isKnownConfigurationError` e adicionar teste 409 para tentativa `completed`.
2. **A03 — M2:** unificar o sinal do gate entre backend e `introducao.js` (ou formalizar a divergência como decisão de produto).
3. **A06 — M3:** corrigir o `working-directory` do step de auditoria para `Back`.
4. **A06 — M4/M6/M10:** homologar concorrência no Turso, instrumentar `progressService`/`progressModel`, fechar as lacunas de teste.
5. **A04 — M5/M8/B1/B2/B3/B4:** fail-closed em `aula.js`, mensagem 503 específica no `introducao.js`, `aria-controls` do toggle, singleton do helper de escape, fechamento do modal.
6. **A06/A03 — M7/M9/B5-B8:** exceção de auditoria dev do Front, helper `isIntroModule` compartilhado, higiene de testes/contratos/documentação de controle.

**Veredito final: APROVADO COM RESSALVAS.** Não há CRÍTICO nem ALTO aberto; os 19 achados restantes (10 MÉDIO, 9 BAIXO) são ressalvas de qualidade, contrato e observabilidade, sem impedir a homologação técnica da esteira.
