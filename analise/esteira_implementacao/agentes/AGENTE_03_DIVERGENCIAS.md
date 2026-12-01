# AGENTE 03 — Divergências, Segurança e Correções Críticas

**Data:** 28/11/2026 · **Natureza:** somente leitura e investigação (nenhum código alterado, nenhum commit).
**Documento de origem:** `analise/auditoria_implementacao/03_DIVERGENCIAS_IMPLEMENTACAO.md` (HEAD original `9ff22eb`).
**Estado analisado:** working tree com 21 arquivos modificados não commitados + diretório `analise/auditoria_implementacao/` não rastreado.

## Metodologia e baseline

- `git diff` integral dos 21 arquivos; leitura direta dos arquivos no estado atual.
- `grep` em todo `Back/src` e todo `Front/public/**/*.js`.
- Execução de `npm run test:coverage` em `Back/` (somente leitura de código; `coverageDirectory` aponta para `os.tmpdir()` conforme `jest.config.js:8`): **63/63 testes aprovados**, 6 suítes, 92,09% statements / 82,48% branches / 94,05% lines. Contagem estática independente (`Select-String 'test\('` em `Back/tests/**/*.test.js`) = **63**.
- Baseline da missão (63 testes) confirmado. O número antigo de 62 testes do documento de auditoria está defasado.

> Legenda: **RESOLVIDA** = divergência eliminada no código atual; **PARCIAL** = correção real, mas incompleta ou com ressalva; **CONFIRMADA** = divergência persiste; **INVALIDADA** = evidência original não se sustenta.

---

## 1. Quadro completo D-01 … D-40 (estado atual)

| ID | Status | Evidência no estado atual (`arquivo:linha`) |
|---|---|---|
| D-01 | **RESOLVIDA** (com ressalva de oráculo) | `Back/src/models/contentModel.js:68-79` projeta `id, questoes_id, texto, ordem`; único consumidor `Back/src/services/contentService.js:185-186`; teste `Back/tests/integration/contentFlows.test.js:172-173` |
| D-02 | **PARCIAL** | `Back/src/middlewares/authMiddleware.js:3,6-9` (logger + 503 reais); teste `Back/tests/integration/authFlows.test.js:151-167`. Falta validação no startup (`Back/src/server.js:98-103`) e revogação de token (`:19-20`) |
| D-03 | **CONFIRMADA** | `Back/src/services/contentService.js:7,21-27` (gate 403 `DIAGNOSTIC_REQUIRED`); `render.yaml:14-15`; `Back/.env:7`; documento `Docs/API_Documentation.md:129-131` não atualizado. Gate agora também no front em `Front/public/script/introducao.js:68-75` — divergência documental aumentou |
| D-04 | **PARCIAL** | `Front/public/script/introducao.js:68-75` passou a checar `getDiagnostic()`; mas `Back/src/controllers/authController.js:40-49` conclui onboarding sem verificar diagnóstico (bypass direto via `PATCH /api/auth/onboarding`) |
| D-05 | **RESOLVIDA** | `Front/public/script/theme.js:1-5` já usava `document.documentElement`; `Front/public/style.css:1324-1339,2936-3027` e `Front/public/script/sidebar.js:260-274` alinhados para `html.dark` |
| D-06 | **PARCIAL** | `Front/public/script/aula.js:88-104` cria `<video>` quando `url_video` existe; mas `db_dump.json:1351-1483` = 12/12 `url_video: null` → placeholder estático permanece na prática |
| D-07 | **RESOLVIDA** (com ressalva XSS) | `Front/public/script/certificado.js:25-124` + `Front/public/script/api.js:105-109`; rota `Back/src/routes/progressRoutes.js:29`, controller `Back/src/controllers/progressController.js:106-125`, idempotência `Back/src/services/progressService.js:185-224`; teste `Back/tests/integration/qualityFlows.test.js:248-257`. Ressalva: sinks em `certificado.js:57,75` |
| D-08 | **PARCIAL** | `Front/public/script/aula.js:177-232` (role=dialog, aria-modal, focus trap, Escape, retorno de foco); `Front/public/style.css:1983-2000` (radio focável). Persistem dois `<h1>` em `Front/public/aula.html:24,70`; ver também REG-01 |
| D-09 | **CONFIRMADA** (número mudou) | Documentos dizem 11/21/30/31/55/60/62; real agora **63** declarações `test(`; `npm run test:coverage` = 63/63 |
| D-10 | **CONFIRMADA** | glob `**/*lighthouse*` → vazio; nenhum JSON/HTML de relatório no repositório |
| D-11 | **CONFIRMADA** | Nenhum log/badge de check-run anexado; `.github/workflows/backend-tests.yml` foi alterado, mas não registra evidência do run |
| D-12 | **CONFIRMADA** | `Back/src/services/progressService.js:135-172` inalterado; nenhum log bruto do restart na Render no repo |
| D-13 | **CONFIRMADA** | Documentos dizem "31 testes"; real 63 |
| D-14 | **CONFIRMADA** (número mudou) | Documento diz 92,3%; medição atual: 92,09% stmts / 82,48% branches / 94,05% lines sobre 8 arquivos instrumentados (`Back/jest.config.js:9-18`) |
| D-15 | **CONFIRMADA** | Documentos não alterados nesta onda |
| D-16 | **CONFIRMADA** | `analise/matrizes/README.md:28` ainda `DE0E9AD7…`; arquivo real `C343BA82…` |
| D-17 | **CONFIRMADA** | `analise/dados/02_backlog_melhorias.csv` e matriz v2 não sincronizados |
| D-18 | **CONFIRMADA** | `analise/dados/05_matriz_testes.csv` (TC-14..23) sem rastreabilidade para os testes atuais |
| D-19 | **CONFIRMADA** | `06_criterios_aceite_v2.md` × `04_relatorio_auditoria_implementacao.md` inalterados |
| D-20 | **CONFIRMADA** | Dados brutos UEQ-S por item divergentes entre `01_relatorio_auditoria.md` e `Analises_Realizadas.md` |
| D-21 | **CONFIRMADA** | `11_status_atual_projeto.md` troca PB-09/PB-10 e status; inalterado |
| D-22 | **CONFIRMADA** | `Back/src/models/userModel.js:22-37` (estados server-side) × `Docs/…/Overview Release 2.0` (localStorage) |
| D-23 | **CONFIRMADA** | `12_inventario_arquivos.md` obsoleto (HEAD/estrutura) |
| D-24 | **CONFIRMADA** | `README.md` raiz cita `Back/tests/manual/`, `legacy/` e `npm run reset-db` — inexistentes; `Back/package.json` sem `reset-db` |
| D-25 | **CONFIRMADA** | Matriz 12.7 rotulada "Desempenho" com conteúdo de acessibilidade |
| D-26 | **CONFIRMADA** | SUS (§11) × UEQ-S (§12.3/planilha) |
| D-27 | **CONFIRMADA** | 13 links `file:///c:/Users/Do2anjos/Desktop/T.I/…` em `analise/**`, p. ex. `analise/evidencias/Caderno_de_Evidencias_de_Qualidade.md:9-16` |
| D-28 | **RESOLVIDA** (real) | `render.yaml:16-17` + `Back/docs/diagnostic-questions.json` + `Back/src/services/diagnosticService.js:7,63-72`; detalhe na §2.3 |
| D-29 | **RESOLVIDA** | `render.yaml` não declara mais `disk:` nem `DATA_DIR`; `Back/src/config/storage.js:19-24` trata produção sem `DATA_DIR` explicitamente |
| D-30 | **CONFIRMADA** | `Back/.env.example:1-11` mantém 3 chaves ativas (3 linhas comentadas adicionadas); `.env` real tem 7 |
| D-31 | **PARCIAL** | `.github/workflows/backend-tests.yml:27-34` adicionou `npm audit --omit=dev --audit-level=high` e `node --check` no front; permanece sem lint e `Front/package.json:8` (`test` falha sempre) |
| D-32 | **CONFIRMADA** | `Back/src/utils/updateSummaries.js:115` ainda `UPDATE aulas SET resumo = ?` (coluna inexistente) |
| D-33 | **CONFIRMADA** | `Back/src/utils/migrateUploads.js:21` trata `/api/progress/...` como "missing" |
| D-34 | **CONFIRMADA** | `Back/src/config/swagger.js:32` (`apis` sem anotações `@openapi` nas rotas); `specs.paths` vazio |
| D-35 | **CONFIRMADA** | `Front/public/script/dashboard.js:70-75` mantém fallback com 4 badges/descrições antigas (apesar dos escapes em `:222-223`) |
| D-36 | **CONFIRMADA** | `Front/public/home.html:103` fixo "de 4"; `dashboard.js:282-293` atualiza `.stat-of` só de aulas/práticas, não de módulos |
| D-37 | **PARCIAL** | `Front/public/home.html:27,34-36` limpo; `Front/public/aula.html:31` e `certificado.html:34` mantêm "Matheus" no HTML, hidratados em runtime por `Front/public/script/sidebar.js:36-44`; ver REG-01 |
| D-38 | **CONFIRMADA** | `Front/public/script/pre-teste.js` não contém `URLSearchParams`; `?view=result` gerado em `dashboard.js:141` continua inerte |
| D-39 | **CONFIRMADA** | `Front/public/manifest.json` inalterado (mesmo PNG para 192/512, sem service worker) |
| D-40 | **CONFIRMADA** | `Back/src/services/progressService.js:162-175` ainda descarta `continuarNoModulo` ao montar `proximoPasso` (`:175`); `Front/public/script/praticas.js:247-249` lê campo inexistente |

**Contagem:** 5 RESOLVIDAS (D-01, D-05, D-07, D-28, D-29) · 7 PARCIAIS (D-02, D-04, D-06, D-08, D-30, D-31, D-37) · 28 CONFIRMADAS · 0 INVALIDADAS.

---

## 2. Análise detalhada dos 4 P0

### 2.1 D-01 — Gabarito: **CORREÇÃO REAL**, com ressalva de oráculo (risco residual MÉDIO)

**Antes:** `contentModel.js:66-73` fazia `SELECT * FROM opcoes` e `contentService.js:180-195` serializava as linhas em `quiz[].opcoes`, expondo `correta` em `GET /api/content/aulas/:id`.

**Agora (cadeia fechada):**
- `Back/src/models/contentModel.js:68-79`: `SELECT id, questoes_id, texto, ordem FROM opcoes …` — projeção explícita, sem `correta`.
- Único consumidor dessa função: `Back/src/services/contentService.js:185-186` (`getAulaDetalhes`), que chega ao cliente por `Back/src/routes/contentRoutes.js:11` → `Back/src/controllers/contentController.js:31`. Não existe segunda rota que devolva `opcoes`.
- `grep` de `opcoes` em `Back/src` retorna apenas: `contentModel.js:71` (projeção), `contentService.js:185-186` (consumo), `progressModel.js:67` (interno), além de DDL/seed (`database.js:178`, `database.js:247`, `seeder.js:51-57`, migrations).
- `grep` de `correta` em `Back/src` retorna apenas: comentário em `contentModel.js:66`; `diagnosticService.js:54,240-242` (cálculo interno do pré-teste); `progressService.js:109` (cálculo interno); DDL/seed. **Nenhuma resposta HTTP contém `correta`.**
- `progressModel.findOpcaoById` (`Back/src/models/progressModel.js:65-72`) **ainda usa `SELECT *`**, mas é chamado somente por `progressService.submeterRespostaQuiz` (`:102-110`) para computar `acertou`; o objeto `opcao` nunca é serializado. Uso legítimo.
- O pré-teste já omitia a resposta correta: `Back/src/services/diagnosticService.js:198-199` (`questions: … ({ id, prompt, options })`).
- Teste de regressão real: `Back/tests/integration/contentFlows.test.js:172-173` verifica `not.toHaveProperty('correta')` **e** o conjunto exato de chaves `['id','ordem','questoes_id','texto']`.

**Ressalva (MÉDIA):** `POST /api/progress/quiz/submit` (`Back/src/routes/progressRoutes.js:17`) devolve `acertou` (`Back/src/services/progressService.js:112-115`). Como o questionário público expõe `id`/`texto` de todas as opções, um cliente pode enumerar os `opcaoId` até obter `acertou: true` — oráculo do gabarito. É comportamento formativo intencional (`front/script/aula.js:379-381` exibe feedback imediato), mas contraria a afirmação literal "gabarito protegido". Decisão necessária: documentar como aceito ou atrasar o feedback até a conclusão / limitar tentativas por usuário-questão.

### 2.2 D-02 — Middleware JWT: **CORREÇÃO REAL, MAS INCOMPLETA** (risco ALTO)

**O que foi realmente corrigido:**
- `Back/src/middlewares/authMiddleware.js:3` importa `logger`; `:6-9` registra o erro e responde **503 controlado**. O `ReferenceError: logger is not defined` foi eliminado.
- A rota usada no teste está protegida: `Back/src/routes/contentRoutes.js:6` (`router.use(authMiddleware)`).
- Teste cobre o cenário: `Back/tests/integration/authFlows.test.js:151-167` remove `JWT_SECRET`, chama `GET /api/content/modulos` com token válido e espera 503 + `sucesso:false` + mensagem. Confirmado na execução (63/63).

**Causa-raiz não tratada:**
1. **Sem validação de JWT_SECRET no startup.** `Back/src/server.js:98-103` apenas loga `runtime_environment` (inclui `diagnosticQuestionsConfigured`, mas não `jwtSecretConfigured`); `:117-130` inicializa DB e sobe o servidor. Com a variável ausente, `/health` responde 200 (`server.js:86-88`), `/api/auth/register` funciona (`authRoutes.js:6`), porém **toda rota autenticada responde 503**. Falha silenciosa em produção — o serviço parece saudável e está inoperante. Recomenda-se fail-fast no startup (ou, no mínimo, log `CRITICAL` + health degradado).
2. **Inconsistência no login.** `Back/src/services/authService.js:46-50` chama `jwt.sign(..., process.env.JWT_SECRET, ...)` sem guarda; sem a chave, `jsonwebtoken` lança e o `errorHandler` devolve **500**, enquanto as rotas protegidas devolvem 503.
3. **Token de usuário removido ainda opera — CONFIRMADO.** `authMiddleware.js:19-20` confia apenas em assinatura + expiração (`JWT_EXPIRATION = '7d'`, `authService.js:6,46-50`) e faz `req.user = decoded`. Não há blacklist, denylist, `tokenVersion` nem verificação de existência do usuário no middleware. `userModel.findById` (`userModel.js:13-19`) é chamado em `contentService.js:16,48` e `diagnosticService.js:134`, mas **não** nas rotas de progress (`progressController.js:29,36,47,65,110,122` usam apenas `req.user.id`). `authRoutes.js:6-8` não tem logout/revogação. Na prática, um usuário removido do BD continua emitindo certificados, respondendo quizzes e salvando práticas até o JWT expirar.
4. **Lacunas de teste:** não há teste de startup sem secret, de login sem secret, nem de token órfão (usuário deletado → rota protegida). O teste existente cobre apenas o caminho 503 do middleware.

### 2.3 D-28 — Blueprint Render: **CORREÇÃO REAL E ROBUSTA**

- `render.yaml:16-17` declara `DIAGNOSTIC_QUESTIONS_FILE` com valor `docs/diagnostic-questions.json`.
- Arquivo real no repositório: `Back/docs/diagnostic-questions.json` (10 questões com `correctOptionId`; `metadata.status = "approved"`, `version "1.0"` em `:234-236`).
- `Back/src/services/diagnosticService.js:7`: `backendRoot = path.resolve(__dirname, '../..')` → `__dirname = Back/src/services`, portanto `backendRoot = Back/`. Em `:70-72`, caminhos relativos são resolvidos com `path.resolve(backendRoot, configuredFile)` → `Back/docs/diagnostic-questions.json`. **Confere exatamente com o arquivo.**
- `startCommand` é `cd Back && npm start` (`render.yaml:8`). Mesmo que o cwd fosse a raiz do repositório, a resolução usa `__dirname`, não `process.cwd()` — portanto o valor é independente do cwd.Não há divergência de caminho.
- `render.yaml:14-15` também declara `REQUIRE_DIAGNOSTIC_PRETEST: true`, coerente com `contentService.js:7`.
- **Lacuna:** nenhum teste automatizado valida `render.yaml` contra `fs.existsSync(path.resolve(Back, valor))` nem o `metadata.status`. Uma edição futura no Blueprint pode reintroduzir D-28 silenciosamente.

### 2.4 F-15 / XSS: **CORREÇÃO PARCIAL** (2 sinks ALTOS restantes)

**O que foi realmente corrigido:**
- `Front/public/script/api.js:6-9`: helper `tmEscapeHtml` exposto em `window`.
- `Front/public/script/aula.js:88-104`: resumo deixou de ser `innerHTML` e passou a `replaceChildren` + `textContent`; `:254-268`: `q.pergunta` e `opt.texto` escapados; `:379-382`: toast usa apenas strings literais.
- `Front/public/script/dashboard.js:173,222-223,459,518,535,584-585`: `badge.nome`, `badge.descricao`, rótulos de itens, `topicTitle`, `cleanTitle` e `mod.descricao` escapados.
- `Front/public/script/pre-teste.js:94,102-105`: `question.prompt` e `rotulo` escapados.
- Ordem de carregamento conferida: `api.js` precede todos os consumidores em `aula.html:168-170`, `home.html:189-191`, `praticas.html:43-44`, `certificado.html:88-90`, `pre-teste.html:38-39`, `introducao.html:120-121`.
- CSS `Front/public/style.css:1983-2000` mantém o radio focável (1px, opacity 0) e `:focus-within` — acessibilidade preservada.

**Falha de defesa:** os consumidores usam `window.tmEscapeHtml || ((value) => String(value ?? ''))` (p. ex. `aula.js:254`, `dashboard.js:173,459`, `pre-teste.js:94`). Se `api.js` não carregar (CSP, erro de rede, CDN), o escape degrada **silenciosamente para identidade**. Recomenda-se fail-closed (lançar erro/abortar render) ou definir o helper em arquivo independente carregado antes de todos.

---

## 3. Sinks `innerHTML` restantes com dado da API

Varredura: `grep` de `innerHTML|outerHTML|insertAdjacentHTML|document.write` em `Front/public/**/*.js` (21 ocorrências). Classificação:

| # | Local | Dado interpolado | Origem | Classificação |
|---|---|---|---|---|
| S-01 | `Front/public/script/praticas.js:114,117` | `${etapa.titulo}` | `GET /api/content/praticas/:id` → `etapas_pratica.titulo` (`contentService.js:210-219`, `database.js:203`) | **ALTA** — sem escape |
| S-02 | `Front/public/script/praticas.js:114,120` | `${etapa.texto_instrucao}` | mesma rota; conteúdo do BD (`db_dump.json:1130+` é texto simples) | **ALTA** — sem escape; atenção: o `linksStep` local em `:91-98` contém HTML intencional, então a correção deve sanitizar (DOMPurify) ou separar HTML confiável de texto do servidor |
| S-03 | `Front/public/script/certificado.js:51-63,57` | `${codigo}`, `${certificado.cargaHoraria}` | `GET /api/progress/certificado` (`api.js:105`, `progressRoutes.js:29`) | **MÉDIA** — sem escape (código é gerado em `progressService.js:212` como `TM-<userId>-<base36 timestamp>`, previsível; não é vetor prático de XSS, mas é sink com dado da API e precisa de escape consistente) |
| S-04 | `Front/public/script/certificado.js:75` | `${emitido.codigo}`, `${emitido.cargaHoraria}` | resposta de `POST /api/progress/certificado/emitir` | **MÉDIA** — sem escape; exatamente o ponto sinalizado na missão |
| S-05 | `Front/public/script/dashboard.js:591` | `background:${mod.cor \|\| 'var(--primary)'}` | `mod.cor` vem de `GET /api/content/modulos` (`seeder.js:17-18`) inserido em atributo `style` | **MÉDIA** — injeção de CSS/atributo; `tmEscapeHtml` não basta para CSS, validar com allowlist de cor (`/^#[0-9a-f]{3,8}$/i`) |
| S-06 | `Front/public/script/dashboard.js:453` | `'${item.id}'` dentro de `onclick="sessionStorage.setItem(...)"` | id vindo da API | **BAIXA** — id numérico na prática; trocar por `data-*` + `addEventListener` |
| S-07 | `Front/public/script/dashboard.js:404` | `listEl.innerHTML = aulasHTML` | HTML agregado em `:491-545` | **BAIXA** (agregador) — valores de usuário já escapados em `:518,535`; porém sem teste que garanta isso |
| S-08 | `Front/public/script/sidebar.js:113,156`; `Front/public/script/icons.js:31`; `Front/public/script/auth.js:27-32`; `Front/public/script/aula.js:379`; `Front/public/script/dashboard.js:349` | SVG/localização estática | objetos `icons`/strings literais | **INFORMATIVO** — nenhum dado da API |

**Total: 6 sinks com dado da API ainda não escapados/validados (2 ALTOS, 3 MÉDIOS, 1 BAIXO), mais 1 agregador sem teste.**

---

## 4. Regressões introduzidas pelas alterações prévias

| ID | Regressão | Evidência | Classificação |
|---|---|---|---|
| REG-01 | **Título da página corrompido.** `hydrateHeaderUser` trocou a condição `textContent.includes('Matheus')` por `if (greetingTitle && user.nome)`. Em `aula.html:24` o `.dash-greeting-title` é `<h1>Sala de Aula</h1>` — passa a ser sobrescrito por `Olá, <nome>!`. Antes isso não acontecia. Agrava D-08 (dois `<h1>` em `aula.html:24,70`) | `Front/public/script/sidebar.js:46-49` × `Front/public/aula.html:24` (sidebar carregada em `aula.html:170`) | **ALTA** |
| REG-02 | **Baseline de cobertura mudou.** Foram adicionados 3 arquivos ao `collectCoverageFrom`/`coverageThreshold` (`diagnosticService.js`, `diagnosticController.js`, `errorHandler.js`). Medição atual 92,09% vs 92,21% documentado. Hoje passa (87,87 / 100 / 100), mas qualquer queda futura em módulo não relacionado quebra o CI | `Back/jest.config.js:9-28`; medição `npm run test:coverage` | **MÉDIA** |
| REG-03 | **CI "front check" é só sintaxe.** `node --check` não detecta interpolação não escapada, e `Front/package.json:8` continua com `test` que falha sempre. A aparência de validação de front pode induzir falsa segurança | `.github/workflows/backend-tests.yml:29-34`; `Front/package.json:6-9` | **MÉDIA** |
| REG-04 | **Remoção do disco `/data`.** Decisão correta para BLOBs (`storage.js:19-24` lida com ausência de `DATA_DIR`), mas `express.static` em `server.js:54` agora aponta para diretório efêmero dentro de `Back/`; evidências pré-migração servidas por `/uploads/...` podem desaparecer após restart | `render.yaml` (bloco `disk` removido) × `Back/src/server.js:54`, `Back/src/config/storage.js:5-9` | **BAIXA** |
| REG-05 | **Concorrência na emissão de certificado.** A checagem `findCertificadoByUser` (`:189,192`) e o `createCertificado` (`:214`) não estão na mesma transação; duas requisições simultâneas podem gerar códigos distintos. A `UNIQUE(usuario_id)` em `database.js:277` evita duplicata, mas a segunda requisição vira 500 em vez de 200 idempotente | `Back/src/services/progressService.js:185-216`; `Back/src/config/database.js:275-277` | **BAIXA** |
| REG-06 | **Código de certificado previsível.** `TM-${userId}-${Date.now().toString(36).toUpperCase()}` — sequencial/inferível. Sem endpoint público de validação hoje, mas contradiz a ideia de "código de validação" | `Back/src/services/progressService.js:212` | **BAIXA** |

Não encontrei regressão no gabarito, no middleware 503, no Blueprint, no dark mode ou no escape de `aula.js`/`dashboard.js`/`pre-teste.js`.

---

## 5. Testes de regressão necessários

| ID | Teste | Objetivo |
|---|---|---|
| T-01 | Estender `contentFlows.test.js` para afirmar que **nenhuma** rota (`GET /modulos`, `/aulas/:id`, `/praticas/:id`) devolve `correta`, e que `findOpcaoById` nunca é serializado | Fechar D-01 contra futuras projetões `SELECT *` |
| T-02 | Teste de startup: subprocesso com `JWT_SECRET` unset → falha explícita (ou health degradado), não "200 operante" | D-02 causa-raiz |
| T-03 | Teste de login sem `JWT_SECRET` → 503/500 controlado com mensagem inequívoca (hoje exceção crua do `jsonwebtoken`) | D-02 consistência |
| T-04 | Teste de token órfão: emitir JWT, remover linha do usuário, chamar `GET /api/progress/conquistas` → 401/403 | D-02 revogação |
| T-05 | Teste unitário do Blueprint: ler `render.yaml`, extrair `DIAGNOSTIC_QUESTIONS_FILE`, `fs.existsSync(path.resolve(Back, valor))`, validar `metadata.status === 'approved'` e 10 questões | D-28 |
| T-06 | Teste estático/DOM dos sinks: varrer `Front/public/script/*.js` procurando `innerHTML` com campos da API sem `tmEscapeHtml`, com allowlist para SVG local; teste jsdom injetando `<img src=x onerror=...>` em `etapa.titulo`, `emitido.codigo`, `mod.cor` e `item.id` | F-15 / S-01..S-06 |
| T-07 | Teste DOM de regressão: `injectSidebar('aulas')` não altera o texto do `<h1>Sala de Aula</h1>` | REG-01 |
| T-08 | Teste de D-04: com `REQUIRE_DIAGNOSTIC_PRETEST=true`, `PATCH /api/auth/onboarding` sem diagnóstico concluído → 403 (gate **server-side**, não apenas no front) | D-04 bypass |
| T-09 | Teste de D-40: prática em módulo não concluído → `proximoPasso.continuarNoModulo === true` na resposta | D-40 |
| T-10 | Teste de concorrência: duas chamadas simultâneas a `POST /certificado/emitir` → 201 + 200 com o mesmo `codigo` | REG-05 |
| T-11 | Teste de fallback de escape: bloquear/carregar `api.js` ausente deve abortar render, não renderizar HTML cru | Falha silenciosa do `|| identity` |

---

## 6. Achados priorizados (o que sobrou para o orquestrador)

**CRÍTICO**
- Nenhum dos 4 P0 permanece integralmente em aberto: D-01 e D-28 estão resolvidos de verdade; D-02 e F-15 estão parciais. O item mais grave em aberto é a **falha silenciosa de configuração do JWT_SECRET em produção** (servidor "saudável", rotas autenticadas 503) — embora não seja mais um 500, continua sendo indisponibilidade total com aparência de normalidade.

**ALTA**
- A-1: XSS em `praticas.js:117,120` (`etapa.titulo`, `etapa.texto_instrucao`) — dado direto do BD em `innerHTML`.
- A-2: REG-01 — `sidebar.js:46-49` sobrescreve o `<h1>Sala de Aula</h1>` de `aula.html:24`.
- A-3: D-02 — token de usuário removido continua válido por 7 dias (sem blacklist / checagem de existência no middleware).
- A-4: Oráculo do gabarito via `POST /quiz/submit` (ressalva de D-01).

**MÉDIA**
- M-1: XSS em `certificado.js:57,75` (`codigo`, `cargaHoraria` sem escape).
- M-2: Injeção de atributo/CSS via `mod.cor` em `dashboard.js:591`.
- M-3: D-04 — gate de pré-teste é apenas client-side; backend conclui onboarding sem verificar.
- M-4: D-40 — `continuarNoModulo` descartado em `progressService.js:175`.
- M-5: CI sem teste de front de verdade (apenas `node --check`); fallback de escape degrada silenciosamente.
- M-6: 28 divergências documentais seguem abertas (D-09..D-27, D-30, D-32..D-36, D-38..D-40), com números de teste/cobertura agora defasados para 63 / 92,09%.

**BAIXA**
- S-06 (`item.id` em `onclick`), REG-04 (/uploads efêmero), REG-05 (corrida na emissão), REG-06 (código previsível).

---

## 7. Limitações

- Não foi executado Lighthouse, leitor de tela nem teste de contraste/navegação por teclado em navegador real; a análise de D-08 é estática.
- `npm run test:coverage` foi executado para confirmar o baseline; não houve alteração de arquivos versionados (o diretório de cobertura fica em `os.tmpdir()`).
- Log bruto do check-run do GitHub e da Render continua fora do repositório (D-11/D-12).
- DOCX/PDF/PPTX do dossiê não foram abertos; a reconciliação documental cobriu `.md`/`.csv`.

---

# IMPLEMENTAÇÃO ONDA 2

**Data:** 28/11/2026 · **Agente:** A03 (único escritor dos arquivos listados) · **Baseline:** 63 testes OK, 92,09% stmts.
**Escopo:** REM-01, REM-02, REM-03 e REM-05. Nenhum commit foi feito. Arquivos de A04/A06 não foram tocados.

## 1. Tarefas executadas (causa-raiz, não maquiagem)

| ID | Causa-raiz | Correção de causa |
|---|---|---|
| **REM-01** | `JWT_SECRET` ausente em produção: servidor iniciava, `/health` respondia 200 e todas as rotas autenticadas devolviam 503 (falha silenciosa). No login, `jwt.sign(..., undefined)` deixava o `jsonwebtoken` lançar erro cru → 500 genérico, inconsistente com o 503 do middleware. | Fail-fast no bootstrap, sinal de observabilidade no health e guarda antes do `jwt.sign`, com mensagem controlada reencaminhada ao cliente. |
| **REM-02** | `etapa.titulo` e `etapa.texto_instrucao` (texto simples confirmado em `db_dump.json:1130+`) entravam em `innerHTML` sem escape; o bloco local `linksStep` é HTML intencional e impedia uma solução homogenizada de "escapar tudo". | Escapo todo texto da API;o HTML confiável é identificado por **identidade do objeto local** (não por flag fornecida pela API) e seus dois interpolados são validados/escapados. |
| **REM-03** | `codigo`/`cargaHoraria` em `innerHTML` (`certificado.js:57,75`); fallback `window.tmEscapeHtml ? ... : ...` degradava a proteção silenciosamente; `.catch(() => null)` transformava 401/403/500/503/rede em "sem certificado". | `textContent`/nós DOM para os dados do servidor, helper fail-closed, propagação de `erro.status` no `api.js` e mapeamento restrito de 401/404. |
| **REM-05** | Gate do pré-teste existia no front (`introducao.js`) e no conteúdo (`contentService.js`), mas `PATCH /api/auth/onboarding` concluía o onboarding por chamada direta — bypass server-side. | Gate no controller usando `diagnosticService.isPretesteConcluido()` (consulta só a tabela de tentativas; não carrega o banco de questões), **após** a verificação de usuário/onboarding para preservar o 404 contratual. |

## 2. Arquivos alterados e diff resumido

| Arquivo | Alteração |
|---|---|
| `Back/src/server.js` | Guarda `NODE_ENV === 'production' && !JWT_SECRET` com `logger.error('CRITICAL: ...')` + `process.exit(1)` **antes** de `initDatabase()` (`:103-108`); `jwtSecretConfigured` no `runtime_environment` (`:112`); `autenticacaoDisponivel: Boolean(process.env.JWT_SECRET)` no `/health` mantendo status 200 (`:90`). |
| `Back/src/services/authService.js` | Guarda 503 com mensagem `'Serviço de autenticação indisponível. Contate o suporte.'` imediatamente antes de `jwt.sign` (`:46-52`). |
| `Back/src/controllers/authController.js` | Import de `diagnosticService`; `login` repassa mensagens 503 controladas ao cliente (`:37-41`); `completeOnboarding` faz `findById` (404) → `isPretesteConcluido` (403 `DIAGNOSTIC_REQUIRED`) → `completeOnboarding` (`:45-70`). |
| `Front/public/script/api.js` | Correção do comentário que superestimava a sanitização; `erro.status = resposta.status` em `request()` (`:59`). |
| `Front/public/script/praticas.js` | `escapeHtmlObrigatorio()` e `urlHttpSegura()` fail-closed (`:3-18`); `tituloProjeto` escapado, `href` validado com `new URL()` + allowlist `http:`/`https:` e `rel="noopener noreferrer"` (`:107-123`); `etapa.titulo`/`texto_instrucao` escapados, exceto o objeto local `linksStep` (`:129-133`). Estrutura das etapas e navegação inalteradas para URLs válidas. |
| `Front/public/script/certificado.js` | `escapeHtmlObrigatorio()` (`:2-8`); `preencherCodigoCertificado()` com `textContent` + `replaceChildren` (`:58-65`); cartão disponível sem interpolação dinâmica em `innerHTML` (`:68-100`); `.catch` mapeia só 401/404 para `null` (`:113`); erro 500/503/rede em `<p role="status" aria-live="polite">` via `textContent` (`:136-140`). |
| `Back/tests/integration/authFlows.test.js` | +4 testes, 2 fixtures (`registrarUsuario`, `marcarPretesteConcluido`), import de `authController`/`userModel`; teste de onboarding 200 adaptado para registrar pré-teste concluído. |
| `Back/src/middlewares/authMiddleware.js` | **Não alterado nesta onda** (o 503 e o `logger` já estavam no baseline; o diff exibido contra HEAD é pré-existente). |
| `Back/src/services/diagnosticService.js` | **Não alterado** — `isPretesteConcluido` já existia em `:259-262` e satisfaz o requisito sem carregar o banco de questões. |

**Total do diff desta onda:** 8 arquivos modificados, ~311 inserções / 20 remoções (inclui o estado pré-existente da wave contra HEAD).

## 3. Justificativas técnicas

- **Fail-fast antes do DB:** evita o "servidor saudável e inoperante". A guarda roda depois do `require('./config/database')`, que carrega o `.env` — portanto um secret fornecido por arquivo é aceito; apenas a ausência real aborta. Confirmado por subprocesso com preload que força `JWT_SECRET=''` (o dotenv não sobrescreve a variável já definida).
- **503 controlado no login:** o `errorHandler` mascara mensagens com `status >= 500` para `'Erro interno do servidor.'`. Como a mensagem de indisponibilidade de autenticação é explicitamente segura, o `authController.login` a reenvia via `responseHelper.erro`, alinhando-se ao padrão já usado pelo middleware (sem alterar `errorHandler.js`, que não está sob minha propriedade).
- **`code` no erro, não no corpo HTTP:** o `errorHandler` não serializa `erro.code`. O controller lança o erro com `status`, `code` e mensagem conforme contrato; o teste valida o status/mensagem pela rota HTTP e valida `code` no objeto lançado via chamada direta ao controller — sem editar arquivo de outro agente.
- **Confiança por identidade em `praticas.js`:** uma flag `htmlConfiavel` viajando nos dados da API permitiria que um banco comprometido marcasse seu próprio texto como HTML confiável. A comparação `etapa === linksStepLocal` garante que só o objeto criado localmente conserva HTML.
- **`api.js` com `erro.status`:** sem o status HTTP, o front não consegue distinguir "sem certificado" (401/404) de falha do serviço (500/503) — a causa do engolimento anterior.
- **Regra de elegibilidade preservada:** o cálculo de `concluidos`/`total` em `certificado.js` não foi alterado; o alinhamento com o backend (achado C1 do A10) permanece com A04.

## 4. Testes criados / adaptados (`Back/tests/integration/authFlows.test.js`)

| Teste | Finalidade |
|---|---|
| `sem JWT_SECRET responde 503 controlado em vez de erro cru do jsonwebtoken` | REM-01: remove a env, credenciais válidas, espera 503 + `sucesso:false` + mensagem; restaura em `finally`. |
| `mantém 200 e expõe a disponibilidade de autenticação` | `/health` mantém 200 e reflete `Boolean(JWT_SECRET)`. |
| `bloqueia sem diagnóstico com 403 e code DIAGNOSTIC_REQUIRED` | REM-05(a): usuário fixture sem tentativa → 403, mensagem e `code` no erro do controller. |
| `conclui o onboarding com pré-teste concluído e persiste a flag (200)` | REM-05(b): adaptado para inserir tentativa `completed` antes de PATCH. |
| `rejeita onboarding repetido (404) sem exigir diagnóstico novamente` | Verifica a ordem findById → diagnóstico (contrato 404 preservado). |
| `mantém 404 se outra requisição concluir o onboarding na janela de corrida` | Cobre o guarda defensivo pós-`completeOnboarding` (100% de `authController`). |

## 5. Comandos e resultados

```
cd Back; $env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'; npm test -- --silent
```
- Antes do último teste de corrida: **6 suítes, 1 falha, 65/66 OK**.
- Depois: **6 suítes, 1 falha, 66/67 OK**, 4,1 s. Única falha: `qualityFlows.test.js:334` — ver §7.

```
cd Back; $env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'; npm run test:coverage
```
- `All files`: **92,36% stmts / 83,09% branches / 97,43% funcs / 94,27% lines** (baseline 92,09% stmts — sem queda).
- `authController.js`: **100% / 100% / 100% / 100%** (limites: 90/80/100/90). `authService.js`: 100%. `diagnosticService.js`: 87,87% (limite 85).
- Nenhum limiar de cobertura foi violado; a execução falha apenas pelo teste de §7.

```
node --require <preload força JWT_SECRET=''> src/server.js   # NODE_ENV=production
```
- Saída: `{"level":"error","message":"CRITICAL: JWT_SECRET não está definido. Abortando a inicialização em produção."}` · `EXIT=1` · nenhuma conexão com banco, nenhum `listen`.

```
node --check Front/public/script/api.js
node --check Front/public/script/praticas.js
node --check Front/public/script/certificado.js
```
- **OK** (nenhuma saída, código 0).

## 6. Problemas encontrados na revisão própria

1. **Confiança via flag de API** (corrigido): a primeira versão usava `etapa.htmlConfiavel`; trocada por identidade do objeto local para não abrir um bypass.
2. **`errorHandler` não expõe `code`**: resolvido no teste por verificação no objeto lançado; registrar como pendência de API se o time quiser `code` no corpo HTTP.
3. **Subprocesso de validação do startup**: `dotenv` carrega `Back/.env`, que contém `JWT_SECRET`. Para reproduzir a ausência real foi necessário preload definindo a variável como string vazia antes do `require` (o dotenv não sobrescreve chaves já presentes). Isso mostra que a guarda protege contra configuração ausente de verdade, não contra `.env` presente.
4. **Aviso de line endings** do git (`LF will be replaced by CRLF`) em `authController.js` e `certificado.js`: comportamento normal do `core.autocrlf` no Windows; nenhuma mudança semântica.
5. **Fallbacks remanescentes** em `aula.js:254`, `dashboard.js:173,459`, `pre-teste.js:95` — arquivos fora da minha propriedade (M4/A10, T-11). Não alterados.

## 7. Pendências (fora da minha propriedade)

| ID | Pendência | Responsável sugerido |
|---|---|---|
| P-A03-1 | **`qualityFlows.test.js:331-336`** (`onboarding remains available without a diagnostic attempt`) espera 200 sem diagnóstico e agora recebe 403. É contradição direta com REM-05: o teste precisa criar uma tentativa `completed` (ou alterar a expectativa para 403). **Não alterei o arquivo.** | A04/A06 (dono de `qualityFlows.test.js`) |
| P-A03-2 | A04 está alinhando a regra de elegibilidade do certificado (C1 do A10); não toquei em `progressService.js`/`progressModel.js`/`dashboard.js`. | A04 |
| P-A03-3 | Substituir os 4 fallbacks `window.tmEscapeHtml || ((value) => String(value ?? ''))` por fail-closed nos scripts fora da minha posse. | A04 |
| P-A03-4 | D-02.3 (token de usuário removido continua válido por 7 dias) permanece em aberto — fora do escopo desta onda. | Orquestrador |
| P-A03-5 | O gate REM-05 é incondicional; se o produto quiser desligá-lo via `REQUIRE_DIAGNOSTIC_PRETEST`, a decisão deve ser registrada e implementada explicitamente (hoje o teste `qualityFlows` assume o comportamento antigo). | Orquestrador |

---

# IMPLEMENTAÇÃO ONDA 3

**Data:** 28/11/2026 · **Agente:** A03 (escritor exclusivo dos arquivos da missão) · **Baseline no início da onda:** 73 testes OK, 6 suítes.
**Escopo:** REM-08, serialização de `code`, ressalva REM-05, REM-11 (dashboard/pre-teste) e REM-18 (Swagger). Nenhum commit. Nenhum arquivo de A04/A06 foi editado.

## 1. Tarefas executadas

| ID | Causa-raiz | Correção de causa |
|---|---|---|
| **REM-08** | `authMiddleware` confiava apenas em assinatura/expiração; JWT de 7 dias continuava válido após a remoção da conta. | Middleware assíncrono consulta `userModel.findById(decoded.id)` após `jwt.verify`; sem usuário → **401** com mensagem controlada; falha de BD → 503 controlada; **sem consulta ao BD no caminho sem `JWT_SECRET`** (503 preservada). Teste remove e restaura usuário + progresso. |
| **Médio A10 — `code`** | `errorHandler` punha `code` apenas em `req.requestError` (log), invisível ao cliente. | Corpo HTTP passa a incluir `code` quando `erro.code` existe. Mensagens seguras mantidas; `stack` nunca serializado, inclusive em 5xx. Asserção `response.body.code === 'DIAGNOSTIC_REQUIRED'` no teste de onboarding. |
| **REM-05 (ressalva)** | Gate do onboarding era incondicional, ignorando `REQUIRE_DIAGNOSTIC_PRETEST`. | `gatePretesteObrigatorio = process.env.REQUIRE_DIAGNOSTIC_PRETEST !== 'false'`: `'false'` libera; ausente/vazio continua exigindo (padrão seguro e compatível com os testes 403/200). Comentário explica a regra. Novo teste cobre 200 com a flag desligada. |
| **REM-11** | `?panel=conquistas` e `?view=result` inertes; `onclick` inline com `item.id`; `mod.cor` interpolado em `style`; fallback de escape degradava para identidade. | `URLSearchParams` no dashboard (`showPanel('panel-achievements')` reusa o carrossel; `view=result` abre a consulta via link do resumo) e no pré-teste (mostra revisão se o elemento existir); `escapeHtmlObrigatorio()` fail-closed nos dois arquivos; `corSegura()` com allowlist `#hex`/`var(--…)`; `data-storage-key`/`data-item-id` + listener no lugar do `onclick`. |
| **REM-18** | `swagger.js:32` apontava para rotas sem anotações; `specs.paths` vazio. | Blocos `@openapi` nas 4 rotas (17 paths, com 401/403/503 onde aplicável); glob derivado de `__dirname` com barras `/` (compatível com Windows e com cwd raiz). Teste assere `paths` não vazio e rotas-chave. |

## 2. Arquivos alterados nesta onda

- `Back/src/middlewares/authMiddleware.js` · `Back/src/middlewares/errorHandler.js`
- `Back/src/controllers/authController.js` · `Back/src/config/swagger.js`
- `Back/src/routes/{authRoutes,contentRoutes,progressRoutes,diagnosticRoutes}.js`
- `Back/tests/integration/authFlows.test.js`
- `Front/public/script/dashboard.js` · `Front/public/script/pre-teste.js`
- `analise/esteira_implementacao/agentes/AGENTE_03_DIVERGENCIAS.md` (este documento)

`Back/src/services/authService.js` **não foi alterado** nesta onda (guarda 503 de REM-01 já estava presente).

## 3. Validação

```
cd Back; $env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'; npm test -- --silent
```
- **6 suítes, 77 testes: 76 aprovados, 1 falha** (item §5, arquivo de outro agente). Os 4 testes novos/ajustados desta onda passam.

```
cd Back; $env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'; npm run test:coverage -- --silent
```
- `All files`: **93,17% stmts / 84,48% branches / 97,43% funcs / 94,93% lines**.
- `errorHandler.js`: 100% / 92,30% / 100% / 100%. `authController.js`: 100% em todos. `diagnosticService.js`: 85,45% stmts / 78,22% branches / 88,19% lines (limites 85/75/85). **Nenhum limiar violado.**

```
node --check Front/public/script/dashboard.js
node --check Front/public/script/pre-teste.js
```
- **OK** (código 0).

```
cd Front; npm test        # DOM (jsdom) — 8/8 OK, inclui '?panel=conquistas' no carrossel
```
- **8 testes aprovados, 0 falhas** (suíte de outro agente, executada somente para checar integração).

**Swagger — 17 paths:**
`/auth/register` · `/auth/login` · `/auth/onboarding` · `/content/modulos` · `/content/modulos/{moduloId}/aulas` · `/content/modulos/{moduloId}/praticas` · `/content/aulas/{id}` · `/content/praticas/{id}` · `/diagnostic/` · `/diagnostic/submit` · `/progress/conquistas` · `/progress/evidencias/{token}/foto` · `/progress/aula/{aulaId}/complete` · `/progress/quiz/submit` · `/progress/pratica/finish` · `/progress/certificado/emitir` · `/progress/certificado`. Verificado com cwd `Back/` e com cwd na raiz do repositório.

## 4. Decisões e ressalvas

1. **Semântica da flag divergente (registrada, não alterada):** `contentService.pretesteGateAtivo()` é `env === 'true'` (ausente → gate desligado para conteúdo), enquanto o onboarding passou a usar `env !== 'false'` (ausente → exigir), conforme instrução explícita da missão e necessário para preservar os testes 403/200. `contentService.js` pertence a outro agente e não foi tocado; alinhar em decisão de produto.
2. **`errorHandler` não usa mais `responseHelper.erro`:** a única diferença observável é o campo `code`; a serialização de `stack` em 5xx continua ausente.
3. **Fallback de escape remanescente:** `Front/public/script/aula.js:289` ainda usa `window.tmEscapeHtml || ((v) => String(v ?? ''))` — arquivo de A04, não alterado.

## 5. Falha em integração de arquivo de outro agente (registrada, sem edição)

- `Back/tests/integration/diagnosticStability.test.js:338` — teste **REM-09** adicionado por outro agente às 22h24, depois do baseline desta onda: espera `200` para tentativa `completed` com banco de questões inválido/ausente, mas `diagnosticService.getForUser()` chama `loadQuestionBank()` antes de consultar a tentativa e responde `503`. É a única falha do run (1/77). Responsável: A06 (`diagnosticService.js` / teste). Não foi editado por A03.

---

# CORREÇÃO ONDA 3 (ciclo de revisão)

**Data:** 28/11/2026 · **Agente:** A03, em modo correção · **Baseline medido:** 6 suítes, 77 testes, 1 falha (REM-09).
**Handoff explícito do A06:** propriedade exclusiva sobre `Back/src/services/diagnosticService.js`,
`Back/src/controllers/authController.js`, `Back/tests/integration/authFlows.test.js` e
`Back/tests/integration/qualityFlows.test.js`. **Nenhum commit.** Não editei
`diagnosticStability.test.js`, arquivos de Front, CI ou `contentService.js`.
Origem: `AGENTE_10_CODE_REVIEW_ONDA2.md` (M2), §IMPLEMENTAÇÃO ONDA 3 de A03 (§4.1) e de A06 (Tarefa 3).

## 1. Causa-raiz

**REM-09 (única falha da suíte).** `getForUser` (`diagnosticService.js:170-200`) chamava
`loadQuestionBank()` **antes** de consultar `diagnosticos`. O carregamento lança 503
(`DIAGNOSTIC_CONTENT_*` / `DIAGNOSTIC_DRAFT_*`) com banco ausente, inválido ou em rascunho
não autorizado. Consequência: um aluno que **já concluiu** o pré-teste recebia 503 na tela
de revisão — o estado persistido (`status='completed'`, `pontuacao`, `answers`) ficava
inacessível por uma falha de configuração do servidor, assunto alheio ao aluno. O teste
`diagnosticStability.test.js:338` (A06) institutionaliza exatamente esse contrato.

**Gate do onboarding (M2 do A10).** `authController.completeOnboarding` usava
`REQUIRE_DIAGNOSTIC_PRETEST !== 'false'` (ausente = exigir) enquanto
`contentService.pretesteGateAtivo()` usa `=== 'true'` (ausente = não exigir). Com a flag
ausente — dev, staging ou qualquer deploy sem a variável — o aluno conseguia acessar os
módulos mas **não concluía o onboarding**: dois contratos incompatíveis para o mesmo sinal.

## 2. Diff desta correção (estado anterior → estado final)

### `Back/src/services/diagnosticService.js`

```diff
+ // Erros de configuração do banco de questões são conhecidos e não devem bloquear
+ // a revisão de uma tentativa já concluída (REM-09).
+ function isKnownConfigurationError(error) {
+   const code = error && error.code;
+   return typeof code === 'string' &&
+     (code.startsWith('DIAGNOSTIC_CONTENT_') || code.startsWith('DIAGNOSTIC_DRAFT_'));
+ }
+
+ function montarRespostaDiagnostico(attempt, bank, answers, bancoIndisponivel = false) {
+   const resposta = {
+     attemptId: attempt.id,
+     status: attempt.status,
+     versaoConteudo: attempt.versao_conteudo || null,
+     pontuacao: attempt.status === 'completed' ? attempt.pontuacao : null,
+     totalQuestoes: 10,
+     answers: Object.fromEntries(answers.map((answer) => [answer.questao_codigo, answer.resposta])),
+     // As questões são devolvidas também após a conclusão para permitir a consulta das respostas.
+     // Nunca expomos correctOptionId: o pré-teste é instrumento de percepção, não avaliativo.
+     questions: bank ? bank.questions.map(({ id, prompt, options }) => ({ id, prompt, options })) : []
+   };
+   if (bancoIndisponivel) resposta.bancoIndisponivel = true;
+   return resposta;
+ }
+
  getForUser: async (userId) => {
    userId = await requireActiveUserId(userId);
-   const bank = loadQuestionBank();
    let attempt = await queryGet(db, "SELECT * FROM diagnosticos WHERE usuario_id = ? AND tipo = 'pre'", [userId]);
+
+   if (attempt && attempt.status === 'completed') {
+     let bank = null;
+     let bancoIndisponivel = false;
+     try {
+       bank = loadQuestionBank();
+       // A checagem de versão é preservada quando o banco está disponível.
+       if (attempt.versao_conteudo && attempt.versao_conteudo !== bank.metadata.version) {
+         throw versionMismatch();
+       }
+     } catch (error) {
+       if (!isKnownConfigurationError(error)) throw error;
+       logger.warn('diagnostic_review_bank_unavailable', { attemptId: attempt.id, code: error.code });
+       bancoIndisponivel = true;
+     }
+     attempt = assertAttemptBelongsToUser(attempt, userId);
+     const answers = await queryAll(db, 'SELECT questao_codigo, resposta FROM respostas_diagnostico WHERE diagnostico_id = ?', [attempt.id]);
+     return montarRespostaDiagnostico(attempt, bank, answers, bancoIndisponivel);
+   }
+
+   // Sem tentativa ou com tentativa in_progress o banco continua sendo necessário
+   // para criar/atualizar a tentativa: a indisponibilidade segue como 503 legível.
+   const bank = loadQuestionBank();
    if (!attempt) { /* INSERT OR IGNORE ... 'in_progress' — inalterado */ }
    else if (attempt.versao_conteudo && attempt.versao_conteudo !== bank.metadata.version) {
      throw versionMismatch();
    } else if (!attempt.versao_conteudo && attempt.status === 'in_progress') {
      /* UPDATE versao_conteudo ... — inalterado */
    }
    attempt = assertAttemptBelongsToUser(attempt, userId);
    const answers = await queryAll(db, 'SELECT questao_codigo, resposta FROM respostas_diagnostico WHERE diagnostico_id = ?', [attempt.id]);
-   return { attemptId, status, versaoConteudo, pontuacao, totalQuestoes, answers,
-            questions: bank.questions.map(({ id, prompt, options }) => ({ id, prompt, options })) };
+   return montarRespostaDiagnostico(attempt, bank, answers);
  },
```

Contrato devolvido no caminho de revisão sem banco:
`{ attemptId, status: 'completed', versaoConteudo, pontuacao, totalQuestoes, answers,
questions: [], bancoIndisponivel: true }`. Nenhuma questão é inventada; nenhum
`path`/`stack` é serializado (o aviso ao logger contém somente `attemptId` e `code`).

### `Back/src/controllers/authController.js`

```diff
- // Regra do sinal REQUIRE_DIAGNOSTIC_PRETEST, espelhando contentService.pretesteGateAtivo():
- // a flag é a única fonte de decisão; ausente/vazio mantém o padrão seguro (exigir),
- // e somente o desligamento explícito ('false') libera o onboarding sem diagnóstico.
- const gatePretesteObrigatorio = process.env.REQUIRE_DIAGNOSTIC_PRETEST !== 'false';
+ // Mesma regra de contentService.pretesteGateAtivo() (fonte única de decisão):
+ // somente 'true' liga o gate; ausente/vazio mantém o padrão de conteúdo liberado.
+ // Os dois contratos precisam coincidir para não liberar módulos e bloquear o onboarding.
+ const gatePretesteObrigatorio = process.env.REQUIRE_DIAGNOSTIC_PRETEST === 'true';
```

### Testes (nenhuma asserção enfraquecida)

```diff
  authFlows.test.js:160  test('bloqueia sem diagnóstico ...')
+   const original = process.env.REQUIRE_DIAGNOSTIC_PRETEST;
+   process.env.REQUIRE_DIAGNOSTIC_PRETEST = 'true';
+   try { /* corpo integral: 403, sucesso=false, mensagem, code no HTTP e no controller */ }
+   finally { /* restaura ou delete */ }

  qualityFlows.test.js:331  test('onboarding exige pré-teste concluído ...')
+   const original = process.env.REQUIRE_DIAGNOSTIC_PRETEST;
+   process.env.REQUIRE_DIAGNOSTIC_PRETEST = 'true';
+   try { /* corpo integral: 403, code/mensagem, sucesso=false, flag 0 no BD */ }
+   finally { /* restaura ou delete */ }
```

Os casos `'false'` (`authFlows.test.js:178`) e `completed` (`authFlows.test.js:196`,
`qualityFlows.test.js:348`) seguem 200 sem alteração de asserção.

## 3. Justificativa da mudança de regra do gate

Escolhi `=== 'true'` (e não inverti o `contentService`) por três razões:
1. **Fonte única:** `contentService.pretesteGateAtivo()` (`:7`) já é a regra de acesso aos
   módulos e pertence a outro agente; alinhar o controller a ela elimina a divergência sem
   tocar em arquivo alheio.
2. **Consistência de deploy:** `render.yaml:14-15` define a flag como `true` em produção,
   portanto o comportamento de produção é **inalterado**; só muda o default implícito em
   ambientes sem a variável, que passa a ser coerente entre conteúdo e onboarding.
3. **Custo de teste explícito:** os dois testes que dependiam do "ausente = exigir" agora
   declaram a intenção com `'true'`. Nenhuma asserção foi removida ou relaxada — o gate
   continua coberto por 403 + `DIAGNOSTIC_REQUIRED` e pelos casos 200.

## 4. Resultados

Logs completos: `analise/esteira_implementacao/evidencias/ONDA3_CORRECAO.txt`.

| Comando | Resultado |
|---|---|
| `Back`: `$env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'; npm test -- --silent` | **6 suítes, 77/77 testes, 0 falhas, EXIT=0** |
| `Back`: contagem exata via `npx jest --runInBand --silent --json` | `numTotalTests=77`, `numPassedTests=77`, `numFailedTests=0`, EXIT=0 |
| `Back`: `npm run test:coverage -- --silent` | **93,24% stmts / 84,83% branches / 97,50% funcs / 95,12% lines**; `diagnosticService.js` 86,48 / 79,86 / 96,66 / 89,50; `authController.js` 100% em todos; **8/8 limiares**, EXIT=0 |
| Raiz: `npm test --prefix Front` | **8/8 testes**, EXIT=0 (~517 ms) |
| Teste REM-09 (`diagnosticStability.test.js:338`) | **PASSOU sem alteração** |

O enunciado da missão previa 75 testes (A06 mediu 74/75) e o A03 de ONDA 3 mediu 77;
o worktree corrente contém 77 declarações (9+18+19+16+10+5). O critério de **0 falhas**
foi plenamente atendido: 77/77.

Evidência de comportamento no log da suíte:
`{"attemptId":7,"code":"DIAGNOSTIC_CONTENT_FILE_NOT_FOUND","level":"warn","message":"diagnostic_review_bank_unavailable"}`
— aviso emitido sem `path`/`stack`; o cliente com tentativa concluída recebeu 200.

## 5. Ressalvas

- A serialização de `code` pelo `errorHandler` (M1 do A10) permanece como implementada
  na ONDA 3; não foi alterada nesta correção.
- `introducao.js` ainda trata 503 de configuração como "não concluiu o pré-teste" (M3 do
  A10) — arquivo de Front, fora da propriedade; a resposta 200 do revisão agora reduz a
  frequência desse caminho, mas a mensagem continua melhorável.
- `contentService.js`, `diagnosticStability.test.js`, CI e Front não foram tocados.
- Nenhum commit foi feito.


