# AGENTE 10 — Revisão Independente de Código

**Revisor:** Agente 10 (revisor independente — não participou das implementações)
**Data:** 2026-11-28
**Baseline:** `9ff22eb`
**Escopo revisado:** `git diff` completo — 21 arquivos modificados, 494 inserções / 94 remoções
**Metodologia:** leitura integral do diff + leitura dos arquivos finais para conferência de linhas/contexto + execução local de `npm test -- --coverage` (63/63 testes, 92,09% stmts) e `npm audit --omit=dev --audit-level=high` (0 vulnerabilidades). Nenhum código foi alterado e nenhum commit foi feito.

---

## PARECER FINAL: **REPROVADO**

A diff contém correções corretas e bem testadas (vazamento de gabarito, 503 do middleware, idempotência sequencial do certificado, remoção do disco efêmero), **mas introduz um bloqueio funcional no fluxo de certificado e duas regressões de segurança/UI que impedem homologação**.

### Problemas que BLOQUEIAM a aprovação (devem ser corrigidos antes da homologação)

| ID | Severidade | Arquivo:linha | Resumo |
|----|-----------|---------------|--------|
| C1 | **CRÍTICO** | `Front/public/script/certificado.js:97-102` + `Back/src/services/progressService.js:201-210` + `Front/public/script/dashboard.js:445-448` | Regra de disponibilidade do front diverge do backend; o módulo "Introdução" nunca pode ser concluído pela UI, então a emissão falha com 400 para usuários reais. |
| A1 | **ALTO** | `Front/public/script/certificado.js:57` e `:75` | `codigo` e `cargaHoraria` interpolados em `innerHTML` sem escape, apesar de `tmEscapeHtml` existir. Sink de XSS stored latente. |
| A2 | **ALTO** | `Front/public/script/sidebar.js:46-49` | `hydrateHeaderUser()` sobrescreve incondicionalmente o `<h1>` de `aula.html` ("Sala de Aula"); em falha de carregamento da aula o título errado permanece. |

**Contagem por severidade:** 1 CRÍTICO · 2 ALTO · 10 MÉDIO · 3 BAIXO = **16 achados**.

---

## 1. Achados CRÍTICOS

### C1 — Certificado inemitível no fluxo real por divergência de regra (CRÍTICO)

**Arquivos:**
- `Front/public/script/certificado.js:97-102`
- `Back/src/services/progressService.js:201-210`
- `Front/public/script/dashboard.js:445-448` (causa raiz)
- `Back/tests/integration/qualityFlows.test.js:244` (teste mascara o defect)

**Evidência do diff:**
`certificado.js` passou a calcular a disponibilidade assim:

```js
const concluidos = (modulos || []).filter((modulo) => {
  const introConcluida = modulo.isIntro && user.onboarding_concluido;
  return modulo.status === 'concluido' || introConcluida;
}).length;

if (total > 0 && concluidos === total) {
  renderCertificadoDisponivel(certificado);
```

O backend, porém, exige:

```js
const todosConcluidos = modulos.every(m => {
  const p = progressoModulos.find(prog => prog.modulo_id === m.id);
  return p && p.status === 'concluido' && p.percentual === 100;
});
```

**Análise técnica:**
1. O módulo `0 — Introdução` existe em `db_dump.json` e possui 1 aula; `contentModel.findAllModulos()` o inclui.
2. A UI **`nunca` conclui essa aula**: `dashboard.js:445-448` redireciona todo item `isIntro` para `introducao.html`, que apenas chama `POST /auth/onboarding` (`introducao.js:71`). `userModel.completeOnboarding()` (`userModel.js:40-47`) atualiza somente `usuarios.onboarding_concluido` — não grava `progresso_modulo`.
3. Logo, para um usuário real, `progresso_modulo` do módulo 0 fica `pendente`/`0` para sempre. O front, usando `introConcluida`, conta o módulo como concluído e exibe **"Certificado disponível"**; ao clicar em "Emitir", o backend retorna **400** ("Você precisa concluir todos os módulos...").
4. O teste `qualityFlows.test.js:244` aplica `UPDATE progresso_modulo SET status='concluido', percentual=100 WHERE usuario_id=?` — ou seja, **força todos os módulos, inclusive o intro**, e por isso passa. Ele não reproduz o caminho do usuário.

**Impacto:** funcionalidade central do produto inalcançável pelo fluxo normal; erro 400 genérico no clique. Correção deve unificar a regra (ex.: backend considerar `onboarding_concluido` para módulo intro, ou front usar a mesma projeção de `progresso_modulo` do backend) e adicionar teste de integração que percorra o fluxo real sem UPDATE manual.

---

## 2. Achados ALTO

### A1 — Interpolação não escapada em `innerHTML` no certificado (ALTO)

**Arquivo:** `Front/public/script/certificado.js:57` e `:75`

```js
${codigo ? `Código de validação: <strong>${codigo}</strong> · Carga horária: ${certificado.cargaHoraria}h` : ''}
...
resultado.innerHTML = `Código de validação: <strong>${emitido.codigo}</strong> · Carga horária: ${emitido.cargaHoraria}h`;
```

**Análise técnica:** `api.js:6-10` introduziu `window.tmEscapeHtml` exatamente para esse fim, e outros arquivos o usam (`dashboard.js`, `pre-teste.js`, `aula.js`), mas `certificado.js` não o aplica nos dois pontos onde insere dados do servidor como HTML. Hoje `codigo` é gerado no servidor (`progressService.js:212`, `TM-${userId}-${Date.now()...}`) e `cargaHoraria` é inteiro, o que limita a exploração imediata — por isso classifico como **ALTO (latente)** e não CRÍTICO. Ainda assim é um sink de stored XSS: qualquer caminho futuro de importação/edição administrativa ou comprometimento do Turso transforma o campo em execução de script no contexto do aluno. `renderCertificadoCard()` (`certificado.js:24-31`) generaliza o padrão para todo o card. Correção trivial: trocar por `textContent`/nós DOM ou aplicar `tmEscapeHtml` em `codigo`, `cargaHoraria` e `erro.message` (este último já escapa em `:113`).

### A2 — `hydrateHeaderUser()` destrói o `<h1>` da sala de aula (ALTO)

**Arquivo:** `Front/public/script/sidebar.js:46-49`

```js
const greetingTitle = document.querySelector('.dash-greeting-title');
if (greetingTitle && user.nome) {
  greetingTitle.textContent = `Olá, ${user.nome.split(' ')[0]}!`;
}
```

**Análise técnica:** a condição anterior exigia `greetingTitle.textContent.includes('Matheus')`, o que tornava o comportamento inócuo em páginas com título próprio. A nova condição é baseada apenas na existência do elemento e do usuário. Conferência nos HTMLs:

- `home.html:27` — `<h1 class="dash-greeting-title">Olá!</h1>` → correto, vira "Olá, <primeiro nome>!".
- `aula.html:24` — `<h1 class="dash-greeting-title">Sala de Aula</h1>` → **sobrescrito** por `injectSidebar('aulas')` (executado inline em `aula.html:171`, antes do `DOMContentLoaded`). `aula.js:73-76` só restaura o título depois que `GET /content/aulas/:id` resolve; se a API falhar, `aula.js:62-65` faz `alert` e retorna, deixando o h1 como "Olá, Fulano!" definitivamente. Há ainda flash visual de conteúdo errado em toda abertura da aula.
- `certificado.html:29` — `<div class="dash-greeting"></div>` (sem h1): sem impacto.

A lógica também está duplicada em `dashboard.js:48-56`, com o mesmo cálculo de primeiro nome — fonte de divergência futura (ex.: `sidebar` usa `nome.charAt(0)` para o avatar; `dashboard` usa `firstName.charAt(0)`). Correção: restringir a hidratação ao contexto do dashboard (por exemplo, exigir que o título atual seja "Olá!"/"Olá, ...!" ou usar `activeId === 'home'`).

---

## 3. Achados MÉDIO

### M1 — Idempotência do certificado não é atômica (`Back/src/services/progressService.js:186-214`)
O check `findCertificadoByUser` e o `INSERT` (`progressModel.js:160-171`) ocorrem em etapas separadas, sem transação/unique-conditional. A tabela tem `UNIQUE(usuario_id)` (`database.js:275-282`), então duas POSTs concorrentes: ambas veem `existente = null`, uma insere, a outra estoura `SQLITE_CONSTRAINT_UNIQUE` → **500** em vez de 200 com o código existente. O comportamento idempotente revisado é apenas sequencial. Correção sugerida: `INSERT OR IGNORE` + re-leitura, ou transação com `BEGIN IMMEDIATE`.

### M2 — `obterCertificado` sem 404 e front engole todos os erros (`Back/src/controllers/progressController.js:120-124`, `Front/public/script/certificado.js:90-93`)
O endpoint responde `200 { dados: null }` quando não há certificado; não há distinção semântica de 404. No front, `TeacherMakersApi.getCertificado().catch(() => null)` transforma **401, 403, 500, 503 e falha de rede** em "sem certificado", exibindo "Emitir certificado" e escondendo a condição de indisponibilidade. A autorização em si está correta — `progressRoutes.js:12` aplica `authMiddleware` e o controller usa `req.user.id` (sem ID vindo do cliente), então não há vazamento entre usuários. Ainda assim, o tratamento de erro é superficial. Correção: 404 explícito no backend (`erro.status = 404`) e, no front, só mapear 404 para "sem certificado", propagando os demais erros para o estado de falha.

### M3 — `JWT_SECRET` sem validação no startup (`Back/src/middlewares/authMiddleware.js:6-9`, `Back/src/services/authService.js:46-50`)
O `return responseHelper.erro(..., 503)` corrigiu corretamente o baseline (onde `logger.error` era chamado sem `require`, gerando `ReferenceError`/500). Duas lacunas restam: (a) não há fail-fast na inicialização — `authService.login()` continua chamando `jwt.sign(..., undefined)` e retorna 500 genérico; (b) com secret ausente, `logger.error` executa **a cada requisição protegida**, permitindo flood de log. `grep` confirma que só existem 4 usos de `JWT_SECRET` no `src/`, nenhum em `server.js`. Correção: validar no bootstrap e logar uma única vez (ou usar `logger` com throttling). O 503 está **fora do try**, o que é aceitável porque `responseHelper.erro` não lança; não é um bug, apenas merece registro.

### M4 — Fallback de escape é no-op (`aula.js:254`, `dashboard.js:173`, `dashboard.js:459`, `pre-teste.js:92`)
Padrão repetido: `const escape = window.tmEscapeHtml || ((value) => String(value ?? ''));`. Se `api.js` não estiver carregado (CDN/cache/ordem de script diferente, ou execução isolada em teste), a "proteção" silenciosamente deixa de escapar `<`, `>` e `&`. Hoje `api.js` vem primeiro em todas as páginas verificadas, mas um fallback de segurança deve falhar fechado, não aberto. Correção: definir o escape localmente (duplicar a função em um módulo compartilhado) ou remover o fallback e falhar explicitamente.

### M5 — Feedback do quiz sem anúncio para leitores de tela (`Front/public/script/aula.js:367-387`)
`showFeedbackToast()` cria `.toast-overlay`/`.toast-card` com `innerHTML`, sem `role="alert"` ou `aria-live`. O resultado "Correto!/Ops, tente novamente" aparece por 1,5 s (`handleCheckAnswer`, `:298-312`) e é invisível para tecnologia assistiva, enquanto o diff explícita e corretamente adicionou `role="status" aria-live="polite"` no resultado do certificado (`certificado.js:56`). Inconsistência de acessibilidade dentro da própria esteira. Correção: `sobreposicao.setAttribute('role', 'alert')` (ou `aria-live='assertive'`).

### M6 — Gate do pré-teste é apenas client-side (`Front/public/script/introducao.js:68-76`)
O novo `GET /diagnostic` antes de `completeOnboarding()` é contornado por uma chamada direta à API: `authController.completeOnboarding()` (`authController.js:40-53`) não verifica `diagnosticService.isPretesteConcluido`. Além disso, se o `GET /diagnostic` falhar por configuração (503 — `DIAGNOSTIC_QUESTIONS_FILE`), o `catch` em `:81-83` exibe "Conclua o pré-teste obrigatório...", mensagem enganosa para o usuário. Correção: mover a checagem para o backend e diferenciar erro de indisponibilidade de pré-teste não concluído.

### M7 — Thresholds de cobertura adicionados em arquivos não alterados; lógica nova fora do gate (`Back/jest.config.js:25-27`)
Foram adicionados limites para `diagnosticService.js`, `diagnosticController.js` e `errorHandler.js` — **nenhum desses arquivos foi modificado nesta diff**. Enquanto isso, `progressService.js` e `progressModel.js`, onde está toda a lógica nova de certificado, **não** entram em `collectCoverageFrom` (`jest.config.js:9-18`) nem em `coverageThreshold`. O resultado é um aumento artificial da barreira de qualidade sem cobrir o código mudou. Verificação local: `progressController.js` está em 84,81% stmts com a linha 125 (`catch` de `obterCertificado`) descoberta; `diagnosticService.js` em 87,87% — ambos acima dos limites, então o CI passa, mas não mede o risco real. Correção: incluir `progressService.js`/`progressModel.js` no `collectCoverageFrom` com limites adequados e limitar os thresholds novos aos arquivos tocados (ou justificar a inclusão).

### M8 — Suficiência dos testes novos: lacunas relevantes (`Back/tests/integration/*.test.js`)
Os testes **não foram enfraquecidos** (o diff contém apenas acréscimos), mas são insuficientes para o que foi implementado:
- `authFlows.test.js:192-208` cobre apenas o 503 do middleware; não cobre login com secret ausente nem inicialização.
- `contentFlows.test.js:172-174` cobre bem a remoção de `correta` (inclusive chaves exatas) — ponto positivo.
- `qualityFlows.test.js:231-240` cobre 200/201 e o mesmo código na reemissão, mas não cobre: GET sem certificado (404), isolamento entre usuários, concorrência (M1), divergência com o fluxo real do módulo intro (C1).
- **Nenhum teste de frontend**: a esteira inteira de UI (`sidebar.js`, `certificado.js`, `aula.js`, escape XSS, focus trap) só é validada por `node --check` no CI, que detecta sintaxe, não comportamento.

### M9 — `aria-controls`/`aria-expanded` não aplicados ao toggle existente (`Front/public/script/sidebar.js:148-159`)
`setupSidebarToggle()` só define `aria-label`, `aria-expanded` e `aria-controls="tm-sidebar"` **dentro do bloco `if (!toggle)`**. `certificado.html:26` já possui `<button class="sidebar-toggle" id="sidebar-toggle" aria-label="Menu">`, então nessa página: `aria-controls` nunca é definido, `aria-expanded` só aparece após o primeiro clique e o rótulo permanece "Menu" em vez de "Abrir menu de navegação". `sidebar.id = 'tm-sidebar'` (`:159`) é atribuído corretamente, mas aponta para um controle que o botão não referencia. Correção: mover os `setAttribute` para fora do `if`, aplicando-os a qualquer toggle.

### M10 — `introducao.js` reporta erro de configuração como erro do aluno (`Front/public/script/introducao.js:81-83`)
Comentário em M6; registrado separadamente por ser tratamento de erro distinto do gate client-side. O `catch` genérico não distingue `DIAGNOSTIC_CONTENT_NOT_CONFIGURED`/`_FILE_NOT_FOUND` (503) de falha de rede, exibindo sempre a mesma mensagem de "conclua o pré-teste".

---

## 4. Achados BAIXO

### B1 — Conclusão da aula sem fechar o modal (`Front/public/script/aula.js:319-335`)
`handleFinishAula()` navega para `home.html` sem chamar `closeQuizModal()`. `body.style.overflow = 'hidden'` (`openQuizModal`, `:186`) só é restaurada se o usuário clicar em "Revisar Vídeo"/Esc. Se a navegação for lenta ou falhar, a página fica com scroll travado e o `onkeydown` do trap ainda preso ao wrapper. Correção: chamar `closeQuizModal()` antes do `window.location.href`. O `lastFocusedBeforeModal` também não é limpo após o fechamento (`:217-226`), mantendo referência desnecessária.

### B2 — Comentário de escape do `api.js` superestima a cobertura (`Front/public/script/api.js:6-10`)
"Escapa dados dinâmicos antes de qualquer interpolação em `innerHTML`" não é verdadeiro: `certificado.js:57/75` (A1) não usa o helper, e `dashboard.js:453` (`onclick` com `item.id`) e `:591` (`background:${mod.cor}` em atributo `style`) continuam interpolando diretamente. Esses dois últimos são preexistentes, mas o comentário novo cria falsa sensação de sanitização global.

### B3 — Duplicação de hidratação de usuário (`Front/public/script/sidebar.js:30-50` vs `dashboard.js:48-56`)
Ambos leem `tm_user`, calculam `nome.split(' ')[0]` e escrevem `.dash-greeting-title`, `.dash-header-user-name` e `.user-avatar`. Com a mudança de A2, as duas implementações passam a ter condições diferentes e podem divergir. Consolidar em uma única função chamada explicitamente pela página do dashboard.

---

## 5. Verificações que PASSARAM (registradas para não repetir afirmações sem conferência)

| Item | Resultado da conferência |
|------|--------------------------|
| `Back/src/models/contentModel.js:66-79` | Projeção pública de `opcoes` agora seleciona apenas `id, questoes_id, texto, ordem`. `correta` permanece disponível somente em `progressModel.findOpcaoById:65-72` (escopo interno de `submeterRespostaQuiz`). `grep` em `Back/src` não encontrou outro vazamento; `diagnosticService.js:198-199` também filtra `correctOptionId`. Teste `contentFlows.test.js:172-174` verifica chaves exatas. **Correto.** |
| `Back/src/middlewares/authMiddleware.js:5-25` | `return` do 503 foi adicionado e `logger` passou a ser importado; isso elimina o `ReferenceError` do baseline. Sem "token órfão" novo: com secret ausente a requisição é encerrada antes de `jwt.verify`. **Correto**, ressalvas em M3. |
| `Back/src/controllers/progressController.js:108-118` | `status = jaEmitido ? 200 : 201` com mensagem correspondente; coerente com REST e com o teste. **Correto.** |
| `Back/src/routes/progressRoutes.js:12,29` | Nova rota GET herda `router.use(authMiddleware)`; `req.user.id` é a única origem do identificador. **Sem falha de autorização.** |
| `render.yaml:6-27` | Remoção de `disk`/`DATA_DIR` é coerente com `storage.js:19-31` (early-return em produção sem `DATA_DIR`), com evidências em BLOB (`progressService.js:153-156`) e leitura por token (`progressController.js:7-20`). `DIAGNOSTIC_QUESTIONS_FILE=docs/diagnostic-questions.json` é resolvido contra `backendRoot = Back/` em `diagnosticService.js:70-72`, o arquivo existe, é versionado e o `startCommand` já faz `cd Back`. **Correto.** |
| `Front/public/style.css` + `script/theme.js:1-6` | Troca `body.dark` → `html.dark` é consistente com `theme.js`; `grep` não encontrou mais toggles em `document.body`. **Correto.** |
| `.github/workflows/backend-tests.yml:27-34` | `npm audit --omit=dev --audit-level=high` executado localmente: 0 vulnerabilidades; `node --check` nos scripts é sintaticamente válido. Portabilidade Ubuntu/Node 22 OK. Ressalva: o job de auditoria falhará o CI se uma dependência de produção virar HIGH, sem janela de exceção — decisão a ser confirmada com o time. |
| Execução local | `jest --runInBand --coverage`: **6 suítes, 63 testes, 100% aprovados**, 92,09% de statements — todos os limiares configurados satisfeitos. |

---

## 6. Recomendação de correção antes de reenviar

1. **C1:** unificar a regra de conclusão do módulo intro entre front e backend (preferencialmente no backend, considerando `onboarding_concluido`) e escrever teste de integração que conclua onboarding + módulos normais sem UPDATE direto em `progresso_modulo`.
2. **A1:** eliminar `innerHTML` com `codigo`/`cargaHoraria` em `certificado.js`.
3. **A2:** limitar `hydrateHeaderUser()` ao cartão de saudação do dashboard (e consolidar com `dashboard.js`).
4. Corrigir M1 (insert atômico), M2 (404 + não engolir 500/401), M3 (fail-fast do secret), M5 (`aria-live` no toast) e M9 (`aria-controls` no toggle existente).
5. Ajustar `jest.config.js`/testes para cobrir a lógica realmente alterada e incluir testes de UI dos fluxos de certificado e modal.

**Veredito final: REPROVADO.** Aprovável somente após a correção de C1, A1 e A2 e reexecução da revisão de diff.
