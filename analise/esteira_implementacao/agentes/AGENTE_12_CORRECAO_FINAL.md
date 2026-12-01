# AGENTE 12 — Correção Final (handoff A10 / A11)

**Data:** 28/11/2026 · **Agente:** A12 (agente de correção final, com propriedade exclusiva dos cinco arquivos abaixo)
**Raiz:** `C:\Users\Matheus Pinheiro\OneDrive - Am Tech\Área de Trabalho\TeacherMakers`
**Baseline:** `9ff22eb` · **Commit:** nenhum (nem commit, nem push, nem reset/checkout)

**Propriedade exclusiva editada:** `Front/public/script/aula.js`, `Front/tests/dom.test.js`, `Back/src/services/diagnosticService.js`, `Back/tests/integration/diagnosticStability.test.js`, `.github/workflows/backend-tests.yml`.
**Entregáveis autorizados adicionais:** `analise/esteira_implementacao/evidencias/CORRECAO_FINAL.txt` (logs) e este relatório.
**Nenhum outro arquivo foi alterado.**

---

## 1. Escopo e causa-raiz

| # | Bloqueio | Causa-raiz | Status |
|---|----------|-----------|--------|
| 1 | A11 (P0-4) — fail-open de XSS em `aula.js` | `showQuestion()` usava `window.tmEscapeHtml \|\| ((value) => String(value ?? ''))`. Sem `api.js`, o helper faltava e a identidade virava escape: `q.pergunta` e `opt.texto` iam crus para `innerHTML` → `<img onerror>`/`<script>` executáveis. A11 reproduziu `img=true, script=true`. | **FECHADO** (fail-closed) |
| 2 | A10 M1 — `versionMismatch` engolido | `versionMismatch()` usa `code='DIAGNOSTIC_CONTENT_VERSION_MISMATCH'`, que casa com `startsWith('DIAGNOSTIC_CONTENT_')` em `isKnownConfigurationError()`. No caminho `completed` de `getForUser`, o `catch` tratava o 409 como erro de configuração (REM-09), devolvendo 200 com questões da versão **nova** e respostas da versão **antiga**, além de `bancoIndisponivel:true` com banco disponível. | **FECHADO** (409 preservado) |
| 3 | A10 M3 — gate de auditoria vacuo | O step único `Dependency audit (produção)` rodava no `working-directory` padrão do job (`Back`) com nome genérico: não auditava `Front` e não declarava o escopo. A raiz não tem dependências de produção (`package.json` sem `dependencies`; lockfile só com a entrada `""`), então um audit ali sempre dá `found 0`. | **FECHADO** (steps explícitos) |

---

## 2. Diffs aplicados (incremental — o estado recebido já continha as ondas anteriores)

### 2.1 `Front/public/script/aula.js`

```diff
+// Fail-closed: se api.js não tiver carregado, aborta a renderização em vez de
+// degradar silenciosamente para identidade (que reintroduziria o XSS).
+function escapeHtmlObrigatorio(value) {
+    if (typeof window.tmEscapeHtml !== 'function') {
+        throw new Error('Helper de escape indisponível; renderização abortada por segurança.');
+    }
+    return window.tmEscapeHtml(value);
+}
@@ showQuestion()
-    const escape = window.tmEscapeHtml || ((value) => String(value ?? ''));
     const htmlOpcoes = q.opcoes.map((opt) => `
         <label class="quiz-opt">
-          <input type="radio" name="quiz_q" value="${escape(opt.id)}">
+          <input type="radio" name="quiz_q" value="${escapeHtmlObrigatorio(opt.id)}">
           <span class="quiz-opt-marker" aria-hidden="true"></span>
-          <span class="quiz-opt-text">${escape(opt.texto)}</span>
+          <span class="quiz-opt-text">${escapeHtmlObrigatorio(opt.texto)}</span>
         </label>
     `).join('');
-            <h4 id="quiz-question-title">${indiceQuestaoAtual + 1}. ${escape(q.pergunta)}</h4>
+            <h4 id="quiz-question-title">${indiceQuestaoAtual + 1}. ${escapeHtmlObrigatorio(q.pergunta)}</h4>
```

Os **três** usos de `escape(...)` do arquivo passaram a `escapeHtmlObrigatorio(...)`; a variável de fallback foi removida.

**`showFeedbackToast` confirmado, sem alteração:** as únicas interpolações em `toast.innerHTML` são `estaCorreto ? 'Correto!' : 'Ops, tente novamente'` e `estaCorreto ? 'Excelente! ...' : 'Essa não era ...'` — literais fixos; `estaCorreto` é booleano usado apenas como seletor, nunca interpolado. As cores em `Object.assign(toast.style, ...)` também são strings fixas (`var(--feedback-*-bg/border/text)`). Não há dado externo no sink, portanto não se aplica o helper (e não foi introduzida mudança gratuita).

### 2.2 `Back/src/services/diagnosticService.js`

```diff
 // Erros de configuração do banco de questões são conhecidos e não devem bloquear
 // a revisão de uma tentativa já concluída (REM-09). A divergência de versão NÃO
 // é configuração: é conflito de estado (409) e precisa chegar ao cliente, senão
 // questões da versão nova seriam exibidas junto com respostas da versão antiga.
 function isKnownConfigurationError(error) {
   const code = error && error.code;
+  if (code === 'DIAGNOSTIC_CONTENT_VERSION_MISMATCH') return false;
   return typeof code === 'string' &&
     (code.startsWith('DIAGNOSTIC_CONTENT_') || code.startsWith('DIAGNOSTIC_DRAFT_'));
 }
```

Efeito: apenas o `catch` do caminho `completed` em `getForUser` deixa de engolir o 409. Os demais códigos (`DIAGNOSTIC_CONTENT_NOT_CONFIGURED`, `_FILE_NOT_FOUND`, `_JSON_INVALID`, `_INVALID`, `_UNREADABLE`, `DIAGNOSTIC_DRAFT_*`) continuam classificados como configuração → **REM-09 preservado** (200 + `questions: []` + `bancoIndisponivel:true`, sem path/stack). Os caminhos `in_progress`/`submit` e `initialize()` não foram tocados.

### 2.3 `.github/workflows/backend-tests.yml`

```diff
-      - name: Dependency audit (produção)
-        run: npm audit --omit=dev --audit-level=high
+      # Raiz sem dependências de produção: auditoria --omit=dev só em Back/Front.
+      - name: Dependency audit (produção — Back)
+        working-directory: Back
+        run: npm audit --omit=dev --audit-level=high
+      - name: Dependency audit (produção — Front)
+        working-directory: Front
+        run: npm audit --omit=dev --audit-level=high
+      - name: Root production dependencies check (audit não aplicável na raiz)
+        working-directory: .
+        shell: bash
+        run: |
+          node -e '... falha se package.json.dependencies deixar de estar vazio ...'
```

`npm ci` (Back), `npm ci --prefix Front`, `npm run test:coverage`, `npm test --prefix Front` e o `for file in Front/public/script/*.js; node --check` foram **preservados**. O workflow foi parseado com `js-yaml`: 10 steps, `working-directory` = `Back` para ci/coverage/audit-Back, `Front` para audit-Front, `.` para instalação do Front, root-check, DOM tests e syntax check.

### 2.4 Testes novos

**`Front/tests/dom.test.js`** — acrescentados `HTML_QUIZ`, `prepararQuizHostil()` e os testes **i)** e **j)**:
- **i)** com `delete window.tmEscapeHtml`, `showQuestion()` com `q.opcoes[0].texto = '<img src=x onerror=...><script>...'` captura erro controlado contendo `Helper de escape indisponível`; `#quiz-container` fica vazio, sem `<img>`/`<script>`, `window.__xss === undefined`.
- **j)** com o helper presente, o mesmo payload aparece como **texto** em `.quiz-opt-text` e `#quiz-question-title`, sem elementos injetados.

Nota de harness: `dadosAulaAtual` é `let` do script de produção; a atribuição da fixture é feita no **mesmo** `eval` que carrega `aula.js` (`SOURCES['aula.js'] + '\ndadosAulaAtual = window.__fixture;'`), sem modificar uma linha do código de produção. A captura do erro usa `assert.ok(erro)` (não `instanceof Error`) por causa da fronteira de realm jsdom/Node. **Apenas stubs de infraestrutura** (JSDOM, `fetch`, `localStorage`, `alert`) — nenhuma regra de negócio foi simulada.

**`Back/tests/integration/diagnosticStability.test.js`** — acrescentado teste no final:
- cria usuário, tentativa `completed` com `versao_conteudo='v1-old'` e uma resposta antiga (`q1=A`), banco aprovado em `v2-new`;
- `GET /api/diagnostic` → **409**, `sucesso:false`, `code='DIAGNOSTIC_CONTENT_VERSION_MISMATCH'`, mensagem com "outra versão", sem `v1-old`/`v2-new`, sem `diagnosticService`, sem `dataRoot` e sem linha de stack;
- confirma que a linha permanece `completed`/`v1-old` (nenhuma reescrita).
- O teste REM-09 existente (`:338`) **não foi alterado** e continua passando.

---

## 3. Validação executada (logs integrais em `analise/esteira_implementacao/evidencias/CORRECAO_FINAL.txt`)

| Comando | Resultado |
|---------|-----------|
| Back: `$env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'; npm test -- --silent` | **6/6 suítes, 78/78 testes, 0 falhas, EXIT=0** (era 77; +1 teste novo) |
| Back: `npm run test:coverage` | **6/6, 78/78, EXIT=0**; **93,65% stmts / 85,57% branch / 97,5% funcs / 95,34% lines**; `diagnosticService.js` 87,7/81,5/96,66/90,18 — **8/8 limiares ok** (antes: 93,24/84,83/97,5/95,12) |
| Front: `npm test --prefix Front` | **10/10 testes, 0 falhas, EXIT=0** (era 8; +2 testes novos) |
| `node --check` (11 scripts + `dom.test.js`) | **12/12 OK, EXIT=0** |
| `npm audit --omit=dev --audit-level=high` em Back e Front | **`found 0 vulnerabilities` em ambos, EXIT=0** |
| `js-yaml` no `.github/workflows/backend-tests.yml` | **YAML OK**, 10 steps com os `working-directory` esperados |
| `git status --short` | **39 modificados + 4 não rastreados** — mesma forma do handoff; **nenhum commit** |

Os logs confirmam no Back, na nova suíte: `version:"v2-new"` → `statusCode:409` com `code DIAGNOSTIC_CONTENT_VERSION_MISMATCH`; e, no teste REM-09 intacto, dois `statusCode:200` com `diagnostic_review_bank_unavailable` seguidos de `503` legíveis para usuário novo.

---

## 4. Números finais

- **Correções fechadas:** 3/3 (A11 fail-open, A10 M1, A10 M3).
- **Testes Back:** 78/78 · **Testes Front:** 10/10 · **Total:** 88/88, **0 falhas**.
- **Cobertura Back:** 93,65 / 85,57 / 97,5 / 95,34 · **8/8 limiares**.
- **Sintaxe:** 12/12 · **Auditoria `high+`:** 0 em Back e 0 em Front · **Commit:** 0.

## 5. Declaração de propriedade

Foram editados **exclusivamente** os cinco arquivos da propriedade, mais os dois entregáveis documentais autorizados (evidência e este relatório). Nenhum arquivo de código, configuração, teste ou documentação fora dessa lista foi tocado; o `git status` final é idêntico em forma ao encontrado no início do handoff. **Nenhum commit foi feito.**

**Ressalva de escopo:** os demais pontos pendentes do A11 (diretórios `testes/`/`consolidacao/` vazios, `03_CONTROLE_EXECUCAO.md` desatualizado, contradição em `Docs/API_Documentation.md:131`, mensagem 503 em `introducao.js`, traps de teclado em navegador real e validação humana de deploy/coletas) **não estão nesta propriedade e permanecem como estavam**. Este relatório não concede homologação integral — apenas atesta o fechamento das três correções atribuídas.
