# AGENTE 10 — Revisão Independente de Código (ONDA 2)

**Revisor:** Agente 10 (revisor independente — não implementou nada nesta onda)
**Data:** 28/11/2026
**Baseline:** `9ff22eb` (todo o worktree permanece não commitado)
**Escopo:** `git diff` completo contra `9ff22eb` (28 arquivos versionados + `Front/tests/**` + `analise/esteira_implementacao/**`), leitura dos arquivos finais e das seções "IMPLEMENTAÇÃO ONDA 2" dos relatórios A03, A04 e A06.
**Metodologia:** leitura integral do diff + conferência nos arquivos finais + execução local independente de `npm test`, `npm run test:coverage`, `npm test --prefix Front`, `npm audit --omit=dev --audit-level=high` (Back) e `npm audit --prefix Front`. Nenhum código foi alterado; nenhum commit foi feito.

---

## PARECER FINAL: **REPROVADO**

Os **três bloqueios da ONDA 1 foram, no essencial, realmente corrigidos** — C1 (elegibilidade), A1 (XSS no certificado) e o núcleo de A2 (`<h1>Sala de Aula</h1>`) estão resolvidos com código correto e testes reais. O P0 de autenticação, o gate server-side do onboarding e o XSS em `praticas.js` também estão bem implementados. **Contudo**, a estratégia escolhida para A2 ("só preenche placeholders vazios") **trouxe uma regressão nova e persistente**: a página do certificado mantém "Matheus"/"M" fixos para todos os usuários, porque ninguém esvaziou esses placeholders (ao contrário de `home.html` e `aula.html`). Isso é exatamente a mesma classe de defeito de REG-01 que a onda propunha eliminar — e o próprio A04 registrou a pendência sem corrigi-la por "fora da propriedade", embora a permanência do valor estático seja causada pela mudança dele. Há ainda lacunas de contrato (`errorHandler` não serializa `code`), divergência de configuração do gate e risco de concorrência não provado no Turso.

### Bloqueia a ONDA 3

| ID | Sev. | Arquivo:linha | O que bloqueia |
|----|------|---------------|----------------|
| **A1-N** | **ALTO** | `Front/public/certificado.html:34,36` + `Front/public/script/sidebar.js:38-46` | Nome/avatar estáticos ("Matheus"/"M") passam a ser **permanentes** na página do certificado para qualquer usuário logado. Corrigir esvaziando os placeholders em `certificado.html` (padrão já usado em `home.html:34,36` e `aula.html:31,33`) ou hidratando com origem explícita. |

**Contagem por severidade:** 0 CRÍTICO · 1 ALTO · 7 MÉDIO · 6 BAIXO = **14 achados**.

---

## 1. Confirmação dos 3 bloqueios anteriores

### 1.1 C1 (CRÍTICO) — elegibilidade do certificado: **RESOLVIDO**

- `Back/src/services/progressService.js:197-206` agora calcula `concluidoPorOnboarding = isIntroModule(modulo) && !!user?.onboarding_concluido`, com `userModel.findById(userId)` no `Promise.all`. A regra espelha `contentService.js:116` (`(isIntro && onboarding_concluido) || percentual === 100`), inclusive o detector de intro de `contentService.js:9-11`. Usei `db_dump.json` para confirmar que o módulo intro é `id=0` em produção e que o teste usa `id=1` com título "Introdução" (`qualityFlows.test.js:69`) — **ambos os caminhos são reconhecidos** por `progressService.js:326-328`.
- O teste novo `qualityFlows.test.js:444-457` percorre o fluxo HTTP real (onboarding → prática → emissão), deixa o intro **sem linha em `progresso_modulo`** e emissão retorna 201 com `^TM-<id>-[0-9A-F]{12}$`. Acessei e confirmei a asserção `modulo_id = 1` pendente/0 — no fixture esse é o módulo "Introdução", então o teste prova REM-06. O teste antigo com `UPDATE` manual foi preservado, não removido.
- **Concorrência/idempotência:** `progressService.js:217-233` faz leitura + `INSERT` dentro de `db.withTransaction`. No SQLite local (`database.js:84-101`) há `BEGIN IMMEDIATE` com `busy_timeout=5000`, que serializa escritores; no Turso (`database.js:57-68`) há transação de escrita com commit otimista. A conversão de erro em `isCertificateRaceError` (`:341-348`) cobre `SQLITE_CONSTRAINT*`, `SQLITE_BUSY`, `SQLITE_BUSY_SNAPSHOT`, `SQLITE_LOCKED` e a mensagem `UNIQUE constraint failed: certificados.(usuario_id|codigo_validacao)`, relendo o registro fora da tx e devolvendo `jaEmitido: true` com o **mesmo código**. O teste `qualityFlows.test.js:459-471` (`Promise.all` de duas emissões) passou na minha execução: 201 + 200, mesmo código, 1 linha.
- `crypto.randomBytes(6).toString('hex').toUpperCase()` (`:212`) está correto e o `require('crypto')` existe em `:10`. Não há `Date.now()` residual no código do certificado.
- **Ressalva não-bloqueante:** ver M6 (a prova de concorrência é apenas SQLite local; o caminho Turso/optimistic-commit não é exercitado) e B6 (formato inconsistente de `dataEmissao`).

### 1.2 A1 (ALTO) — XSS em `certificado.js`: **RESOLVIDO**

- `codigo`/`cargaHoraria` são inseridos por `preencherCodigoCertificado()` (`:58-67`) via `replaceChildren()` + `createTextNode` + `strong.textContent`. Não há `innerHTML` com dado do servidor em nenhum dos dois pontos antigos (`:57` e `:75` do review anterior).
- `escapeHtmlObrigatorio()` (`:2-7`) é **fail-closed de verdade**: lança se `window.tmEscapeHtml` não é função; sem fallback de identidade. Os números em `renderCertificadoBloqueado` (`:50`) também passam por ele.
- `api.js:59` propaga `erro.status`; `certificado.js:111-115` mapeia **somente** 401/404 para `null` e relança 500/503/rede para o estado de falha (`:131-141`, com `role="status" aria-live="polite"` e `textContent`). O backend responde `200 { dados: null }` quando não há certificado (`progressController.js:120-124`), o que o front trata corretamente como "emitir".
- Teste jsdom `dom.test.js:106-121` injeta `TM-</strong><script>…</script>` e verifica que o `<strong>` contém o texto literal e que nenhum `<script>` foi criado. **Passou**.

### 1.3 A2 (ALTO) — REG-01 / `sidebar.js.hydrateHeaderUser`: **PARCIALMENTE RESOLVIDO (nova regressão)**

- **O que passou:** `sidebar.js:48-53` só hidrata `.dash-greeting-title` quando há `data-greeting` ou o texto começa com "Olá" (case-insensitive). Em `aula.html:24` o `<h1 class="dash-greeting-title">Sala de Aula</h1>` sobrevive a `injectSidebar('aulas')` — confirmado pelo teste jsdom `dom.test.js:91-104`. `aula.html` tem **exatamente um `<h1>`** (`:24`); o antigo `<h1 class="aula-title">` virou `<h2 class="aula-title">` (`:70`) e o CSS usa apenas `.aula-title` (`style.css:1236`, `:1820`), sem seletor `h1.aula-title`.
- **O que não passou:** ver A1-N. Além disso, ainda existem outros escritores incondicionais do seletor (`aula.js:76`, `dashboard.js:53`, `praticas.js:62` — B2), e o toggle lateral de `certificado.html` continua sem `aria-controls` (B1).

---

## 2. Achado ALTO

### A1-N — Nome/avatar estáticos agora permanentes na página do certificado (ALTO — NOVO)

**Arquivos:** `Front/public/script/sidebar.js:38-46`, `Front/public/certificado.html:34,36`

```js
nameEls.forEach((el) => {
  if (!el.textContent.trim()) el.textContent = user.nome;   // :40
});
avatarEls.forEach((el) => {
  if (!el.textContent.trim()) el.textContent = user.nome.charAt(0).toUpperCase(); // :45
});
```

```html
<p class="dash-header-user-name">Matheus</p>   <!-- certificado.html:34 -->
<div class="user-avatar">M</div>               <!-- certificado.html:36 -->
```

**Análise:** `injectSidebar('certificado')` é executado em `certificado.html:91` e chama `hydrateHeaderUser()`. Como "Matheus" e "M" não estão vazios, a hidratação é skipada. `certificado.html` **não carrega `dashboard.js`** (scripts em `:88-91`), então nada mais corrige o valor. No baseline (`git show HEAD:Front/public/script/sidebar.js:36-44`) a atribuição era incondicional — qualquer usuário via seu próprio nome. A mudança desta onda, combinada com a ausência da limpeza do HTML, inverteu o comportamento: **todo usuário vê "Matheus"/"M" na tela do certificado**. É REG-01 reaparecendo em outra página, agora de forma estável. O A04 registrou o item como "pendência fora da propriedade" (`AGENTE_04_IMPLEMENTACAO.md:264`), mas a persistência é efeito direto da nova regra.

**Correção:** esvaziar os dois placeholders em `certificado.html` (uma linha cada, exatamente como feito em `home.html` e `aula.html`) e adicionar um teste jsdom cobrindo a hidratação com placeholder vazio. **Bloqueia ONDA 3.**

---

## 3. Achados MÉDIO

### M1 — `errorHandler` não serializa `code`; contrato `DIAGNOSTIC_REQUIRED` não é observável (MÉDIO)

**Arquivos:** `Back/src/controllers/authController.js:63`, `Back/src/middlewares/errorHandler.js:28`, `Back/tests/integration/authFlows.test.js:160-178`, `Back/tests/integration/qualityFlows.test.js:331-346`

O controller define `erro.code = 'DIAGNOSTIC_REQUIRED'`, mas `errorHandler` devolve apenas `responseHelper.erro(res, safeClientMessage, status)` — `code` fica só em `req.requestError`, não no JSON. Os testes contornam chamando `authController.completeOnboarding` diretamente com `next = resolve` e verificando o objeto lançado, e o teste HTTP usa um `if (hasOwnProperty('code'))` condicional. Cliente real não consegue distinguir o 403 do gate de outros 403. A03 e A06 registraram a pendência; não foi corrigida. Não bloqueia a ONDA 3, mas deve virar contrato explícito (serializar `code` ou remover a pretensão de contrato).

### M2 — Gate do onboarding é incondicional; gate de conteúdo depende de flag (MÉDIO)

**Arquivos:** `Back/src/controllers/authController.js:60` vs `Back/src/services/contentService.js:7,21,117`, `render.yaml:14-15`

`authController.completeOnboarding` exige pré-teste **sempre**; `contentService` usa `pretesteGateAtivo() = process.env.REQUIRE_DIAGNOSTIC_PRETEST === 'true'`. Em produção `render.yaml` define `true`, então hoje estão alinhados. Se a flag for desligada (dev, outro deploy), o aluno consegue acessar módulos mas **não consegue concluir o onboarding** → estado incoerente. `qualityFlows.test.js:177` faz `delete process.env.REQUIRE_DIAGNOSTIC_PRETEST` e o teste é insensível a isso. Recomenda-se uma única função de gate compartilhada ou documentar que REM-05 é incondicional por design (A03 P-A03-5).

### M3 — Erro de configuração do pré-teste é reportado ao aluno como "não concluiu" (MÉDIO — M10 não resolvido)

**Arquivo:** `Front/public/script/introducao.js:30-34,71-84`

O novo `await TeacherMakersApi.getDiagnostic()` pode responder 503 (`DIAGNOSTIC_CONTENT_*`, ver `errorHandler.js:6-12`), mas o `catch` genérico sempre mostra `gateWarning` = "Conclua o pré-teste obrigatório antes de finalizar a introdução." (`:34`). O gate server-side (A03) eliminou o bypass, mas a mensagem continua enganosa — e a nova chamada tornou o caminho 503 mais frequente. Distinguir `erro.status === 503` e exibir `erro.message`.

### M4 — `isIntroModule` duplicado com semântica divergente (MÉDIO)

**Arquivos:** `Back/src/services/progressService.js:326-328` vs `Back/src/services/contentService.js:9-11`

`progressService` usa `Number(modulo.id) === 0` e `String(modulo.titulo || '')`; `contentService` usa `modulo.id === 0` e `modulo.titulo.toLowerCase()` (lança `TypeError` se `titulo` for nulo). Hoje as fontes são as mesmas e o comportamento coincide, mas a regra de elegibilidade do certificado depende dessa cópia — qualquer divergência futura reintroduz C1. Extrair para helper compartilhado.

### M5 — Concorrência provada apenas em SQLite local; caminho Turso sem prova (MÉDIO)

**Arquivos:** `Back/src/config/database.js:57-68`, `Back/src/services/progressService.js:226-234`, `Back/tests/integration/qualityFlows.test.js:459-471`

O teste roda com `DATA_DIR` isolado (`qualityFlows.test.js:5-8`), portanto sqlite3 + `BEGIN IMMEDIATE`. Em produção (`render.yaml:24-27`) o client é libsql/Turso, cuja transação é otimista: o conflito pode aparecer no `commit()`, e `database.js:64-67` faz `await transaction.rollback()` antes de relançar — se o rollback falhar, o erro original é substituído e `isCertificateRaceError` (`progressService.js:341-348`) não reconhece, e.g., `TRANSACTION_CLOSED` → 500. A lógica está **correta no desenho**, mas sem teste do caminho real. Não bloqueia, mas deve virar item de homologação no Render.

### M6 — Cobertura dos novos testes: insuficiências pontuais (MÉDIO)

**Arquivos:** `Front/tests/dom.test.js:106-141`, `Back/tests/integration/qualityFlows.test.js:415-424`

Os testes **não foram enfraquecidos**. A reescrita de `qualityFlows.test.js:331` é **tecnicamente justificada**: o teste antigo ("onboarding remains available without a diagnostic attempt") institutionalizava justamente o bypass que REM-05 remove, e foi substituído por um cenário 403 + um cenário 200 com fixture `completed` — houve acréscimo de cobertura, não perda. O harness jsdom usa stubs **apenas de infraestrutura** (URL, `localStorage`, `fetch` com fixtures, `alert` que lança), carrega os quatro scripts de produção e inspeciona o DOM real — nenhuma regra de negócio é simulada. Lacunas:
- `dom.test.js:131` coloca `'Instrução <b>segura</b>'` em `texto_instrucao`, mas não afirma que `<b>` não se tornou elemento; o escaping de `texto_instrucao` não é diretamente testado (só o de `titulo`).
- Nenhum teste de `loadCertificado()` distinguindo 401/404 de 500/503 (o código está correto, mas a proteção não é regression-tested).
- Nenhum teste cobre A1-N (placeholder já preenchido vs. vazio em `certificado.html`).
- O teste de concorrência é o único a exercitar a tx, e só em SQLite (M5).

### M7 — `jsdom` em devDependencies com vulnerabilidades transitivas (MÉDIO)

**Arquivos:** `Front/package.json:15`, `Front/package-lock.json`

`npm audit --prefix Front` reporta múltiplas vulnerabilidades transitivas (A06 registrou 12: 5 moderate, 6 high, 1 critical). O CI audita apenas `Back` com `--omit=dev` (`backend-tests.yml:32-33`), onde confirmei `found 0 vulnerabilities`. Como o harness roda no CI, há risco de supply-chain em ambiente de build; registrar exceção ou atualizar o lockfile quando houver versão compatível com Node 22 (a pinned 24.1.3 é correta por `engines`, não mudar às cegas).

---

## 4. Achados BAIXO

- **B1 — `aria-controls` do toggle existente (M9 residual).** `sidebar.js:152-163` define `aria-label`/`aria-expanded`/`aria-controls` apenas dentro de `if (!toggle)`. `certificado.html:26` já tem `<button class="sidebar-toggle" id="sidebar-toggle" aria-label="Menu">`, então nessa página o rótulo permanece "Menu" e `aria-controls` nunca é definido, embora `sidebar.id = 'tm-sidebar'` (`:163`) seja atribuído. Não corrigido nesta onda.
- **B2 — Outros escritores de `.dash-greeting-title`.** `aula.js:76`, `dashboard.js:53` e `praticas.js:62` continuam atribuindo incondicionalmente. Em `aula.html`, o `<h1>Sala de Aula</h1>` ainda é substituído pelo título do módulo quando `GET /content/aulas/:id` resolve — comportamento do baseline, mas confirma que a "preservação" é transitória. `praticas.html` não possui o seletor, então o escritor de `praticas.js` é código morto.
- **B3 — `GET /progress/certificado` não tem 404.** `progressController.js:120-124` responde `200 { dados: null }`; o front lida bem, e `qualityFlows.test.js:415-424` institutionaliza o contrato. Divergência em relação à sugestão M2 da ONDA 1, sem impacto funcional.
- **B4 — Restauração de env em teste.** `authFlows.test.js:142,149` faz `process.env.JWT_SECRET = original`; se `original` for `undefined`, a variável vira a string `'undefined'`. Em CI o valor existe (`ci-test-secret`), logo inócuo — mas o padrão correto é `delete`.
- **B5 — Nomes globais duplicados.** `certificado.js:2` e `praticas.js:3` declaram `function escapeHtmlObrigatorio` no escopo global; no harness jsdom (`dom.test.js:72`) a segunda definição sobrescreve a primeira. Corpos idênticos hoje; risco de colisão futura.
- **B6 — `dataEmissao` com tipos inconsistentes.** `progressService.js:224` devolve `new Date()` na emissão nova (serializado ISO) e `:334` devolve a string do banco (`YYYY-MM-DD HH:MM:SS`) na reemissão/consulta. Consumidores atuais não leem o campo.

---

## 5. Verificações que PASSARAM (confirmadas no diff real e na execução)

| Item | Evidência |
|------|-----------|
| C1 — regra do intro | `progressService.js:197-206` espelha `contentService.js:116`; teste HTTP sem `UPDATE` manual em `qualityFlows.test.js:444-457` retorna 201 e código no formato esperado. |
| Idempotência concorrente | `progressService.js:217-233` + teste `Promise.all` `:459-471`: statuses `[200,201]`, mesmo código, 1 linha em `certificados`. |
| `crypto.randomBytes` | `progressService.js:212`, `require` em `:10`; regex validada no teste. |
| XSS certificado | `certificado.js:58-67` usa `textContent`/`replaceChildren`; helper fail-closed em `:2-7`; teste jsdom `:106-121` com payload hostil passou. |
| 401/404 vs 500 | `api.js:59` + `certificado.js:111-115` e `:131-141`. |
| `<h1>` único em aula.html | `aula.html:24` é o único `<h1>`; `:70` virou `<h2 class="aula-title">`; CSS usa `.aula-title`. |
| REG-01 no h1 | `sidebar.js:48-53` + teste `dom.test.js:91-104`. |
| Fail-fast JWT | `server.js:102-108`, antes de `initDatabase()` em `:129`; `/health` expõe `autenticacaoDisponivel` (`:86-92`); `render.yaml:20-21` usa `generateValue`. |
| Login sem secret → 503 | `authService.js:46-52` + `authController.js:37-41` + teste `authFlows.test.js:140-151` (503, mensagem controlada, sem erro cru). |
| Gate server-side | `authController.js:51-72`: `findById` → 404 para já-concluído, `isPretesteConcluido` → 403 `DIAGNOSTIC_REQUIRED`, `completeOnboarding` → 200; guarda defensiva pós-atualização em `:68-72`. Nenhum erro bruto vazado. |
| XSS práticas | `praticas.js:3-18,107-133`: `titulo`/`texto_instrucao` escapados; HTML local preservado por **identidade do objeto** (`:131`), não por flag da API; URL validada por `new URL()` + allowlist `http:`/`https:` + `rel="noopener noreferrer"`. |
| Testes Back | Executei `npm test -- --silent` com `NODE_ENV=test`/`JWT_SECRET=ci-test-secret`: **6 suítes, 73/73 testes, exit 0**. |
| Cobertura | Executei `npm run test:coverage`: **93,97% stmts / 84,50% branches / 97,43% funcs / 95,81% lines**, **8/8 limiares** atendidos. |
| Testes Front | Executei `npm test --prefix Front`: **4/4 testes jsdom, exit 0** (~474 ms). |
| `node --check` | 11/11 scripts sintaticamente válidos (A06; não refiz, sem alterações desde então). |
| Auditoria prod | `npm audit --omit=dev --audit-level=high` em `Back`: `found 0 vulnerabilities`, exit 0. |
| CI/config | `backend-tests.yml` mantém `working-directory: Back` para `npm ci`, cobertura e auditoria; novos steps usam `working-directory: .` com `--prefix Front`; `shell: bash` no loop; cache com ambos os lockfiles. `render.yaml` sem disco efêmero e com `DIAGNOSTIC_QUESTIONS_FILE` apontando para arquivo versionado. Portabilidade Ubuntu/Node 22 OK. |
| Circularidade | `progressService → userModel → database` e `authController → diagnosticService → userModel → database`: **sem ciclo**. |

---

## 6. Recomendação antes de reenviar (ONDA 3)

1. **Bloqueante:** esvaziar `.dash-header-user-name`/`.user-avatar` em `certificado.html:34,36` e cobrir com teste jsdom (A1-N).
2. Serializar `erro.code` no `errorHandler` (ou retirar `DIAGNOSTIC_REQUIRED` do contrato) e atualizar os testes para não dependerem de chamada direta ao controller (M1).
3. Unificar o gate do pré-teste (M2), extrair `isIntroModule` compartilhado (M4) e diferenciar 503 no `introducao.js` (M3).
4. Cobrir com teste o caminho Turso de emissão concorrente e o escaping de `texto_instrucao`/`loadCertificado` (M5/M6).
5. Aplicar `aria-controls`/`aria-expanded` ao toggle existente (B1) e consolidar os escritores de `.dash-greeting-title` (B2).

**Veredito final: REPROVADO.** A ONDA 3 só deve começar após a correção de A1-N e a reexecução desta revisão de diff. Os demais itens MÉDIO/BAIXO são ressalvas a tratar antes da homologação, não impedem a revisão técnica da ONDA 3 uma vez corrigido o bloqueante.
