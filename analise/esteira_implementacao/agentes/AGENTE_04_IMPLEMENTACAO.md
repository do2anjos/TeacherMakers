# AGENTE 04 — Funcionalidades Pendentes e Implementação Full Stack

**Data:** 28/11/2026 · **Modo:** somente leitura (nenhum código alterado, nenhum commit) · **Working tree:** 21 arquivos modificados, 2 diretórios novos (`analise/auditoria_implementacao/`, `opencode.json`).

**Baseline executada para validação (sem gravação no repositório — `coverageDirectory` aponta para `os.tmpdir()`, `Back/jest.config.js:8`):**
`npm run test:coverage` → **6 suítes, 63/63 testes, 92,09% stmts / 82,48% branches / 97,43% funcs / 94,05% lines**. Todos os thresholds configurados passam.

Documento de origem: `analise/auditoria_implementacao/04_FUNCIONALIDADES_PENDENTES.md:9-34`.

---

## 1. Classificação atual de P-01..P-24

Legenda: **IMPLEMENTADO** = critério do documento satisfeito com evidência; **PARCIAL** = código presente mas com lacuna funcional, de qualidade ou de segurança; **NÃO IMPLEMENTADO** = sem alteração correspondente; **BLOQUEADO/DEPENDENTE DE HUMANO** = depende de pessoas, conteúdo ou decisão externa; **INVALIDADO** = pendência deixou de fazer sentido.

| ID | Funcionalidade | Estado ATUAL | Evidência (arquivo:linha) | Lacuna / ressalva real | Dependência |
|---|---|---|---|---|---|
| **P-01** | Gabarito do quiz | **IMPLEMENTADO** | `Back/src/models/contentModel.js:66-80` (projeção `SELECT id, questoes_id, texto, ordem`); `Back/tests/integration/contentFlows.test.js:169-173` (asserta ausência de `correta` e conjunto exato de chaves); `progressModel.js:65-68` + `progressService.js:102-115` (verificação internamente, resposta só `acertou`/`mensagem`) | Nenhuma rota de aluno expõe `correta`; único `SELECT * FROM opcoes` restante é interno. | Nenhuma |
| **P-02** | Middleware de autenticação | **PARCIAL** | `Back/src/middlewares/authMiddleware.js:3,6-9` (logger importado, 503 controlado); `Back/tests/integration/authFlows.test.js:150-167` | Falta validação de `JWT_SECRET` no startup (`server.js:98-103` só loga config do diagnóstico) e checagem de usuário ativo no middleware (`authMiddleware.js:18-21` aceita qualquer `decoded` válido). Token órfão ainda opera em rotas que não chamam `requireActiveUserId`. | Decisão de config (fail-fast vs 503) |
| **P-03** | Config do banco no Blueprint | **IMPLEMENTADO** | `render.yaml:16-17` declara `DIAGNOSTIC_QUESTIONS_FILE: docs/diagnostic-questions.json`; arquivo existe em `Back/docs/diagnostic-questions.json`; loader em `diagnosticService.js:63-123` | A remoção de `disk`/`DATA_DIR` (visível no `git diff` de `render.yaml`) é coerente com `storage.js:20-24` e com a validação em produção já registrada — não é regressão. | Deploy pelo Blueprint (validação em prod, humano) |
| **P-04** | Escape de dados da API no front | **PARCIAL** | `Front/public/script/api.js:8-10` (`tmEscapeHtml`); `dashboard.js:173,222-223,459,518,535,583-584`; `pre-teste.js:95,102-103`; `aula.js:254-270` | Sinks não escapados: `certificado.js:50,57,75` (`codigo`, `cargaHoraria`), `praticas.js:114-120` (`etapa.titulo`, `etapa.texto_instrucao`), `dashboard.js:453` (`item.id` dentro de `onclick`). | Nenhuma |
| **P-05** | Sidebar de navegação global | **PARCIAL** | `sidebar.js:52-60,87-141,143-177`; chamadas em `home.html:192` (`'home'`), `aula.html:171` (`'aulas'`), `certificado.html:91` (`'certificado'`) | Markup só injetado onde há `.dashboard-wrapper` — 3 de 9 páginas core. Link "Conquistas" (`sidebar.js:98`) aponta para `home.html?panel=conquistas`, mas `dashboard.js` não lê `?panel`; link "Aulas" vai para `home.html` (mesmo destino de "Jornada"). | Nenhuma |
| **P-06** | Modo escuro universal | **PARCIAL** | `theme.js:1-6` aplica `html.dark`; `style.css:1324-1339,2936-3027` convertido para `html.dark`; `sidebar.js:261-275` também usa `document.documentElement`; grep de `body.dark` no código: **0 ocorrências** | `dark-mode-toggle` existe em só 3/9 páginas; `404.html:4-14` não carrega `theme.js`; cores fixas（`style.css:2488-2489` `.diagnostic-page`/`.diagnostic-card`, `:2470` `.achievement-panel`, `aula.html:64,99,112` inline）ignoram o tema; `--bg-soft` usado em `style.css:1337` **não está definido** → `html.dark .auth-card` fica transparente. | Nenhuma |
| **P-07** | Gate real do pré-teste no onboarding | **IMPLEMENTADO** (com ressalva) | `introducao.js:24-35,64-88` exige `getDiagnostic()` com `status === 'completed'` antes de `completeOnboarding()`; `api.js:89`; `diagnosticService.js:170-200` responde **200** com `status: 'in_progress'` quando não há tentativa (cria uma); `contentService.js:21,54` mantém o gate backend de conteúdo | `authController.completeOnboarding` (`authController.js:40-49`) **não** valida o pré-teste: chamada direta à API marca `onboarding_concluido=1`. O bloqueio real de conteúdo permanece, mas a regra "impossível concluir onboarding" é só client-side. Com config quebrada, `getForUser` lança 503 antes de ler a tentativa (`diagnosticService.js:172`) e **bloqueia todos os usuários**, inclusive os que já concluíram. | P-03 (resolvida) |
| **P-08** | Persistência das etapas da aula | **IMPLEMENTADO** | `aula.js:119-148` (`getAulaStepKey()` agora chamada; `localStorage` por aula), `:59-60` (load na abertura), `:125-129` (status `concluido` do backend) | Só `video_assistido` é persistido no servidor; `resumo`/`quiz` ficam apenas no `localStorage` deste navegador. `updateSidebarProgress` (`sidebar.js:182-188`) usa `sessionStorage` e `TOTAL_AULAS = 14` fixo, enquanto o dump tem 12 aulas. | Nenhuma |
| **P-09** | Quiz acessível por teclado | **PARCIAL** | `style.css:1986-2000` (input 1px/opacity 0 focável + `:focus-within`); `aula.js:178-226` (`role=dialog`, `aria-modal`, focus trap, Escape, restauração de foco); `:272-276` (`change` nos radios); `:287-317` (feedback sem dado da API) | `closeQuizModal()` não é chamado em `handleFinishAula` (`:319-336`) nem quando a API falha; `showQuestion()` (`:234-277`) não move o foco para o primeiro radio da questão seguinte; atributos `role/aria-modal` não são removidos ao fechar. | Nenhuma |
| **P-10** | Certificado utilizável pela UI | **PARCIAL** | `certificado.js:85-117` (`getModulos()` + `getCertificado()`), `:49-83` (emissão/msg); `api.js:105-109`; `progressRoutes.js:28-29`; `progressController.js:108-127`; `progressService.js:185-227`; `progressModel.js:145-158`; teste em `qualityFlows.test.js:245-255` (1ª emissão 201, consulta 200, 2ª emissão 200 + `jaEmitido`) | XSS em `certificado.js:57,75`; `getCertificado()` (`api.js:105`) não trata 404 explicitamente e `loadCertificado:92` engole **toda** exceção como "sem certificado"; emitir 2× em paralelo pode duplicar registro (`progressService.js:186-214`, sem UNIQUE). | Nenhuma |
| **P-11** | Player de vídeo | **PARCIAL** | `aula.js:92-108` cria `<video controls preload=metadata>` quando `aula.url_video`; `contentModel.js:22-35` (`SELECT a.*` inclui `url_video`); `database.js:158` (coluna existe) | `db_dump.json:1351-1483`: **12/12 aulas com `url_video: null`**. Sem URL, resta o placeholder com botão de play e só `aria-label` — nenhum texto visível de indisponibilidade. `video.src` é atribuído sem validar esquema (`:99`). | **Conteúdo humano**: URLs reais das 12 aulas |
| **P-12** | Etapa "resumo" separada | **PARCIAL** | `aula.html:80-83,111-122`; `aula.js:5-9,140-148,158-176,357-360` (`pane-resumo`, `complete-resumo-btn`, `saveAulaStepState('resumo')`); `Docs/Elicitacao_Requisitos.md:44` (RF07) | UI independente implementada, mas não há `resumo_concluido` no backend (`progressService.js:26-49` só `video_assistido` + quiz) e o estado some ao limpar storage/trocar dispositivo. | Decisão de produto (RF07 vs persistência) |
| **P-13** | Pesquisa de usabilidade V2 | **BLOQUEADO/DEPENDENTE DE HUMANO** | Protocolo e CSV em `analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2.md` e `..._template.csv` (sem dados preenchidos) | Nenhuma sessão coletada; N≥8, gravações consentidas, SEQ, tempo e primeiro clique não existem. | Participantes, ferramenta de gravação, consentimento |
| **P-14** | Nova medição UEQ-S | **BLOQUEADO/DEPENDENTE DE HUMANO** | `analise/protocolos/Questionario_UEQ-S_V2.md`, `..._template.csv`, `scripts/analysis/compare_ueqs_v2.py` (sem respostas V2 em `analise/dados/`) | QH V2 não calculado. | P-13 (mesmos participantes) |
| **P-15** | Pareamento pré/pós | **BLOQUEADO/DEPENDENTE DE HUMANO** | Pré-teste em `analise/dados/Avaliação de Conhecimento... (respostas).xlsx`; `diagnosticService.js:259-262` | Sem pós-teste pareado, sem Teste T. | P-13 + coleta pareada |
| **P-16** | Rastreabilidade TC-14..23 | **BLOQUEADO/DEPENDENTE DE HUMANO** | `analise/matrizes/05_matriz_testes.csv` (via Dossiê); sem alteração no working tree | TC-14..23 continuam "Planejado para V2". | P-13, P-14, P-15 |
| **P-17** | Thresholds de cobertura | **IMPLEMENTADO** | `Back/jest.config.js:25-27` (diagnosticService 85/75/90/85, diagnosticController 90/90/90/90, errorHandler 90/85/90/90) | Execução confirmada: 87,87% / 100% / 100% stmts nesses arquivos. `progressController.js` ficou em 84,81% (gate 80%). | Nenhuma |
| **P-18** | Erros de `progressController` sem teste | **NÃO IMPLEMENTADO** | Nenhum teste novo além do fluxo de certificado em `qualityFlows.test.js:245-255`; cobertura reportada: `progressController.js:13-15,22,31,70-72,76-78,125` não cobertos | Margem caiu de 4,93 p.p. para **4,81 p.p.** (84,81% vs gate 80%). Caminhos 404 de foto/401/400 ainda sem assertion. | Nenhuma |
| **P-19** | CI com lint/audit/front | **PARCIAL** | `.github/workflows/backend-tests.yml:27-34` (`npm audit --omit=dev --audit-level=high` + `node --check` em `Front/public/script/*.js`) | Não há lint configurado; `Front/package.json:8` mantém `npm test` quebrado (`exit 1`); syntax check não é teste de front. | Decisão: adicionar runner de testes ou remover script quebrado |
| **P-20** | Reconciliação documental | **NÃO IMPLEMENTADO** | Nenhum dos 12 documentos listados em `03_DIVERGENCIAS_IMPLEMENTACAO.md` foi alterado (working tree mostra só `analise/auditoria_implementacao/` novo) | D-09..D-40 seguem abertos; inclusive novas divergências criadas nesta onda (ex.: `Docs/Alterações/Overview...md:88-90` já descreve player que o dump não suporta). | P-16 + estabilização do código |
| **P-21** | Swagger/scripts/código morto | **NÃO IMPLEMENTADO** | `Back/src/config/swagger.js:32-35` (`apis` aponta para rotas, mas nenhuma rota tem `@openapi`); `progressRoutes.js:28-29` sem anotação; `migrateUploads.js` e `updateSummaries` intactos | `specs.paths` continua vazio na prática. | Nenhuma |
| **P-22** | Foco/atributos do review do pré-teste | **NÃO IMPLEMENTADO** | `pre-teste.html:30` (`<h2 id="diagnostic-review-title">` sem `tabindex`), `pre-teste.js:112` (`focus()` no-op); `pre-teste.html:20` já tem `tabindex="-1"` na `<legend>` (preexistente) | Sem link "Voltar" durante o preenchimento; usuário em andamento não tem saída além de recarregar. | Nenhuma |
| **P-23** | PWA | **NÃO IMPLEMENTADO** | `Front/public/manifest.json:10-20` declara 192/512 apontando para `img/favicon.png`, que mede **1024×1024**; nenhum `serviceWorker.register` em `Front/public` | Ícones incorretos, sem service worker. | Ativos de design (ícones 192/512) |
| **P-24** | Consistência de nomes | **PARCIAL** | `home.html:27,34-36` corrigido (saudação "Olá!" e campos vazios); `sidebar.js:30-49` hidrata nome/avatar/saudação em todas as páginas que chamam `injectSidebar` | `aula.html:31,33` e `certificado.html:34,36` ainda com "Matheus"/"M" no HTML estático; sem JS (ou antes da hidratação) outro usuário vê nome errado. | Nenhuma |

**Contadores:** **5 IMPLEMENTADO** (P-01, P-03, P-07, P-08, P-17) · **10 PARCIAL** (P-02, P-04, P-05, P-06, P-09, P-10, P-11, P-12, P-19, P-24) · **5 NÃO IMPLEMENTADO** (P-18, P-20, P-21, P-22, P-23) · **4 BLOQUEADO/DEPENDENTE DE HUMANO** (P-13, P-14, P-15, P-16) · **0 INVALIDADO**.

---

## 2. Anál técnica das implementações prévias (qualidade, não presença)

### 2.1 Sidebar (P-05)

`injectSidebarMarkup()` começa com dois guards: `if (document.querySelector('.sidebar')) return;` (`sidebar.js:88`) e `if (!wrapper) return;` (`:90-91`), onde `wrapper = document.querySelector('.dashboard-wrapper')`. Matriz das páginas HTML:

| Página | `.dashboard-wrapper` | `theme.js` | `sidebar.js` + `injectSidebar()` | `dark-mode-toggle` |
|---|---|---|---|---|
| `home.html` | sim (`:20`) | sim (`:15`) | sim — `'home'` (`:191-192`) | sim (`:51`) |
| `aula.html` | sim (`:19`) | sim (`:15`) | sim — `'aulas'` (`:170-171`) | sim (`:48`) |
| `certificado.html` | sim (`:20`) | sim (`:15`) | sim — `'certificado'` (`:90-91`) | sim (`:51`) |
| `index.html` | não | sim (`:14`) | não | não |
| `Login.html` | não | sim (`:14`) | não | não |
| `Cadastro.html` | não | sim (`:14`) | não | não |
| `introducao.html` | não | sim (`:14`) | não | não |
| `pre-teste.html` | não | sim (`:8`) | não | não |
| `praticas.html` | não | sim (`:14`) | não | não |
| `404.html` (fora do escopo das 9) | não | **não** (`:4-14`) | não | não |

Portanto: **3/9 páginas recebem sidebar**; as outras 6 (landing, auth, onboarding, pré-teste, práticas) seguem sem navegação global. Isso pode ser aceitável como escopo (páginas de auth não deveriam ter sidebar), mas o critério original era explícito: "incluir em todas as páginas".

Links gerados em `sidebar.js:95-100`:
- `home` → `home.html` ✔ (correto, mesmo diretório);
- `aulas` → `home.html` ⚠ (não existe `aulas.html`; destino duplica "Jornada");
- `conquistas` → `home.html?panel=conquistas` ✘ — `dashboard.js` não consulta `URLSearchParams` nem `location.search` (grep: apenas carousel interno em `:85-105`); o clique leva ao painel inicial, não às conquistas (que ficam no 2º panel do carousel em `home.html:138`);
- `certificado` → `certificado.html` ✔.

Pontos fortes: `aria-current="page"` e classe `active` corretos (`:102-108`), overlay/toggle com `aria-expanded`/`aria-controls` e Escape (`:143-177`), CSS de overlay/z-index coerente (`style.css:1091-1098`, `:1361-1369`, `:1423-1436`), ícones existem em `icons.js:10,11,18,23,24`.

### 2.2 Dark mode (P-06)

- `theme.js:1-6` aplica `document.documentElement.classList.add('dark')` no `<head>`, antes do paint.
- `style.css:1324-1339` e `:2936-3027` convertidos de `body.dark` para `html.dark`. **Grep de `body.dark` no código: zero** (restam apenas 4 menções em `analise/auditoria_implementacao/*.md`, que são documentação, não código).
- `sidebar.js:261-275` trocou `document.body.classList.toggle('dark', ...)` por `document.documentElement.classList.toggle('dark', ...)` — coerente.
- `style.css:15-30` define as variáveis em `:root`; `html.dark` (especificidade maior) as sobrescreve; `body` consome `var(--bg)` (`:35-40`). ✔

Falhas de qualidade:
1. `--bg-soft` (`style.css:1337`) não existe em `:root` nem em `html.dark` → `background: var(--bg-soft)` é inválido e `html.dark .auth-card` perde o fundo. Afeta Login/Cadastro/index.
2. `style.css:2488-2489` fixa `.diagnostic-page { background:#f8fafc; color:#0f172a }` e `.diagnostic-card { background:#fff; ... }`; não há override `html.dark` para esses seletores → pré-teste permanece claro com texto escuro.
3. `:2470` `.achievement-panel { background:#fff }`, `:640`, `:717`, `:1080`, `:1594`, `:1830`, `:2063`, `:2295`, `:2354`, `:2407`, `:2437` também usam branco/`#f8fafc` fixo; `aula.html:64,99,112` tem `style="background: white; ... color:#1e293b"` inline — a sala de aula fica com "ilhas" claras.
4. `404.html` não inclui `theme.js`, então a preferência não é aplicada nessa página.
5. Toggle presente em 3/9 páginas (tabela acima). Como `theme.js` aplica automaticamente, a preferência é respeitada na maioria, mas o usuário não consegue alternar fora do dashboard.

### 2.3 Certificado (P-10) — XSS e tratamento de erro

- Rota GET adicionada: `progressRoutes.js:29` → `progressController.obterCertificado` (`:120-127`) → `progressService.obterCertificado` (`:219-227`) → `progressModel.findCertificadoByUser` (`:145-158`). Sem certificado, o controller responde **200 com `dados: null`** (`responseHelper.js:2-8`), não 404.
- `TeacherMakersApi.getCertificado()` (`api.js:105`) **não trata 404 explicitamente**: `request()` (`:57-59`) lança para qualquer `!resposta.ok`. Quem absorve é `certificado.js:92` (`.catch(() => null)`). Consequência: erro de rede, 401, 500 e 404 são todos convertidos em "sem certificado" — o cache/estado fica silenciosamente errado.
- `renderCertificadoBloqueado(concluidos, total)` (`certificado.js:33-47`): **seguro**. `concluidos` vem de `.filter().length` (`:97-100`) e `total` de `.length` (`:96`); são números primitivos, sem caminho para string controlada pela API.
- `renderCertificadoDisponivel` (`certificado.js:49-83`): **inseguro**. `const codigo = certificado?.codigo || ''` (`:50`) é interpolado em `<strong>${codigo}</strong>` (`:57`) via `card.innerHTML = html` (`:26`). `cargaHoraria` também entra sem escape. O handler de emissão faz `resultado.innerHTML = ... ${emitido.codigo} ... ${emitido.cargaHoraria}h` (`:75`). Hoje o backend gera `codigo` com `TM-${userId}-${Date.now()}` (`progressService.js:212`) e `cargaHoraria` é número (`CERTIFICATE_HOURS = 40`, `:11`), portanto a exploração exige banco/API comprometidos — mas o sink existe e o critério do P-04 era "nenhum sink de innerHTML com dado da API". O helper `tmEscapeHtml` já está disponível (`api.js:8-10`) e é usado corretamente no catch (`certificado.js:113`), o que torna a omissão nas linhas 57/75 inconsistente.
- Idempotência: 2ª emissão retorna 200 com o mesmo código (`progressService.js:192-199`, controller `:112-114`), testado em `qualityFlows.test.js:245-255`. Condição de corrida: duas POSTs concorrentes passam pelo `findCertificadoByUser` antes do `createCertificado` (`:186,214`) e criam dois registros; `findCertificadoByUser` usa `LIMIT 1` sem `ORDER BY` (`:151`).

### 2.4 Quiz/aula (P-08, P-09, P-11, P-12)

- `showQuestion()` (`aula.js:234-277`) usa `escape = window.tmEscapeHtml || ...` (`:254`) em `opt.id` (`:257`), `opt.texto` (`:259`) e `q.pergunta` (`:265`). ✔
- `handleCheckAnswer()` (`:288-317`) não monta HTML; `showFeedbackToast()` (`:367-387`) usa `innerHTML`, mas só com literais fixos (`'Correto!'`, `'Ops, tente novamente'`). ✔
- `setActiveAulaStep()` (`:150-156`) só alterna classes — sem `innerHTML`. ✔
- `renderAula()` (`:70-117`) usa `textContent`/`replaceChildren` para título, subtítulo, resumo e descrição. ✔
- Seleção por radio: `input[type=radio]` deixou de ser `display:none`; agora é 1px, `opacity:0`, `pointer-events:none` (`style.css:1986-1995`). O `change` é registrado diretamente no input (`aula.js:272-276`) e o clique no `<label>` ainda ativa o input; navegação por Tab + setas funciona e `:focus-within` desenha o outline no label (`:1996-2000`). ✔
- Modal: `openQuizModal()` (`:178-215`) seta `role=dialog`, `aria-modal=true`, `aria-label`, guarda o foco anterior, focus trap e Escape; `closeQuizModal()` (`:217-226`) restaura foco e `overflow`. ✔ **mas** `handleFinishAula()` (`:319-336`) redireciona sem chamar `closeQuizModal()`; se `concluirAula` falhar (catch em `:333-335`), o modal permanece aberto com `body.overflow:hidden`. Além disso, depois de acertar a última questão (`:301-308`) o foco continua no botão "Verificar" que acabou de ser escondido, e `showQuestion()` não reposiciona o foco na questão seguinte.
- `btn-next` (`aula.html:156-159`) é sempre escondido por `showQuestion:250` e nunca exibido — código morto inofensivo.
- Persistência (`:119-148`): `getAulaStepKey()` agora é usado; cada etapa grava `tm_aula_<id>_<etapa>_done = '1'` no `localStorage`. `loadAulaStepState()` ainda considera `dadosAulaAtual.video_assistido` do backend. Funciona para reload, mas `resumo`/`quiz` não sobem ao servidor e `updateSidebarProgress()` (`sidebar.js:179-201`) continua contando `sessionStorage` com `TOTAL_AULAS = 14` (`:182`) — divergente das 12 aulas do dump.
- Player (`:92-108`): `<video>` é criado somente quando `aula.url_video` é truthy, com `controls`, `preload=metadata`, `aria-label` e estilo inline. Coluna existe (`database.js:158`, `contentModel.js:22-35`), mas **12/12 valores são `null`** (`db_dump.json:1351-1483`), então o caminho do player nunca é exercitado em dados reais. No fallback (`:105-107`) só muda o `aria-label`; o `<div class="video-play-btn">` de `aula.html:95` continua visível e inerte. `video.src` (`:99`) aceita qualquer string da API sem checar `http(s):`.
- Resumo (P-12): etapa independente existe (`aula.html:111-122`, `aula.js:357-360`), mas `progressService.completarAula` (`:26-49`) só grava `video_assistido` e exige quiz correto; não há campo `resumo_concluido` em nenhum lado além do `localStorage`.

### 2.5 Onboarding gate (P-07) e config (P-03)

`GET /api/diagnostic` (`diagnosticRoutes.js:7`) → `diagnosticController.get` (`diagnosticController.js:5-8`) → `diagnosticService.getForUser` (`:170-200`). **Quando não há tentativa**, o serviço cria uma linha `in_progress` com `status='in_progress'` e responde 200 com `status` (`:173-178`) — exatamente o que o front verifica em `introducao.js:71-76`. Portanto o gate não depende de 404 e não há bloqueio por "tentativa inexistente".

Risco real: `getForUser` chama `loadQuestionBank()` **antes** de consultar a tentativa (`:172`). Sem `DIAGNOSTIC_QUESTIONS_FILE` (ou arquivo inválido/draft em produção) a chamada lança 503 (`:63-123`); `api.js:57-59` transforma em exceção; `introducao.js:82-85` mostra o aviso e **bloqueia todo usuário**, inclusive quem já concluiu o pré-teste. `render.yaml:16-17` resolve isso em deploy pelo Blueprint; em dev local sem `.env`, o gate permanece duro.

Ressalva de segurança: `PATCH /api/auth/onboarding` (`authController.js:40-49`) não verifica `diagnosticService.isPretesteConcluido` (disponível em `:259-262` e já usado por `contentService.js:21,54`). Chamada direta à API marca onboarding; o acesso aos módulos continua bloqueado pelo gate de conteúdo, mas a afirmação documental "impossível concluir onboarding sem pré-teste" só vale para a UI.

### 2.6 Segurança backend (P-01, P-02), cobertura e CI (P-17, P-19)

- P-01: `contentModel.findOpcoesByQuestaoId` (`contentModel.js:68-80`) trocou `SELECT *` por colunas explícitas. O único outro acesso à coluna `correta` é `progressModel.findOpcaoById` (`:65-68`, `SELECT *` interno), usado apenas em `progressService.submeterQuiz` (`:102-115`) que devolve `{ acertou, mensagem }`. Teste em `contentFlows.test.js:169-173` asserta `not.toHaveProperty('correta')` e o conjunto exato `['id','ordem','questoes_id','texto']`. ✔
- P-02: `authMiddleware.js:3` importa logger (antes era `ReferenceError`), `:6-9` responde 503 controlado; teste `authFlows.test.js:150-167` cobre. ✔ parcial. Restam: startup (`server.js:98-103` não valida `JWT_SECRET`; sem ele, todas as rotas protegidas respondem 503 em vez de falhar no boot) e token órfão (`:18-21` não consulta `userModel.findById`; apenas `diagnosticService.requireActiveUserId` em `:132-141` faz isso).
- P-17: thresholds adicionados em `jest.config.js:25-27`. Execução real confirma 87,87% em `diagnosticService.js`, 100% em `diagnosticController.js` e 100% em `errorHandler.js` — acima dos gates. ✔
- P-19: `backend-tests.yml:27-28` roda `npm audit --omit=dev --audit-level=high` dentro de `Back` (defaults em `:12-14`) ✔; `:29-34` roda `node --check` nos scripts do front com `working-directory: .` ✔. Mas não há lint, não há teste de front e `Front/package.json:8` segue com script deliberadamente quebrado. Parcial.

---

## 3. Bugs encontrados nesta auditoria

| # | Severidade | Bug | Arquivo:linha |
|---|---|---|---|
| B-01 | **Alta (XSS)** | `codigo`/`cargaHoraria` da API interpolados em `innerHTML` sem escape, inclusive após emissão | `Front/public/script/certificado.js:50,57,75`; sink em `:26` |
| B-02 | **Alta (XSS)** | `etapa.titulo` e `etapa.texto_instrucao` (dados de `/content/praticas/:id`) em `innerHTML` | `Front/public/script/praticas.js:114-120` |
| B-03 | Média (XSS latente) | `item.id` da API dentro de `onclick="sessionStorage.setItem('...','${item.id}')"` | `Front/public/script/dashboard.js:453` |
| B-04 | Média (a11y) | `closeQuizModal()` não chamado ao concluir/falhar; foco não vai para o 1º radio da próxima questão; `aria-modal` não removido ao fechar | `Front/public/script/aula.js:196-226,234-277,301-308,319-336` |
| B-05 | Média (tema) | `--bg-soft` indefinido deixa `.auth-card` transparente no escuro | `Front/public/style.css:1336-1339`; variáveis em `:15-30` |
| B-06 | Média (tema) | Cores fixas em `.diagnostic-page/.diagnostic-card/.achievement-panel` e inline de `aula.html` ignoram `html.dark` | `style.css:2488-2489,2470,640,717,1080,1594,1830,2063,2295,2354,2407,2437`; `aula.html:64,99,112` |
| B-07 | Média (navegação) | Link "Conquistas" usa `?panel=conquistas` sem handler no front | `sidebar.js:98`; `dashboard.js:85-105`; `home.html:138` |
| B-08 | Média (gate) | `getForUser` lança 503 antes de ler a tentativa → bloqueio universal com config ausente/inválida | `Back/src/services/diagnosticService.js:172`; `Front/public/script/introducao.js:82-85` |
| B-09 | Média (gate) | `completeOnboarding` da API não exige pré-teste (bypass por chamada direta) | `Back/src/controllers/authController.js:40-49`; helper em `diagnosticService.js:259-262` |
| B-10 | Média (config) | `JWT_SECRET` não validado no startup; somente 503 por request | `Back/src/server.js:98-103`; `authMiddleware.js:5-9` |
| B-11 | Média (auth) | Token JWT de usuário removido continua válido em rotas sem `requireActiveUserId` | `Back/src/middlewares/authMiddleware.js:18-21` |
| B-12 | Baixa (getter) | `getCertificado()` não diferencia 404/401/500; `loadCertificado` engole todas as exceções | `Front/public/script/api.js:105`; `certificado.js:90-93` |
| B-13 | Baixa (concorrência) | Duas emissões simultâneas podem criar 2 certificados; `LIMIT 1` sem `ORDER BY` | `Back/src/services/progressService.js:186-214`; `progressModel.js:145-158` |
| B-14 | Baixa (player) | Fallback sem texto visível; `video.src` sem validação de esquema | `Front/public/script/aula.js:94-107`; `db_dump.json:1351-1483` |
| B-15 | Baixa (consistência) | `TOTAL_AULAS = 14` fixo e `sessionStorage` divergente das 12 aulas e do `localStorage` das etapas | `sidebar.js:182-188`; `aula.js:119-148` |
| B-16 | Baixa (conteúdo) | "Matheus"/"M" estáticos ainda em aula/certificado antes da hidratação | `aula.html:31,33`; `certificado.html:34,36` |
| B-17 | Baixa (a11y) | `<h2>` do review sem `tabindex="-1"` → `focus()` é no-op; sem "Voltar" durante preenchimento | `pre-teste.html:30`; `pre-teste.js:112`; `pre-teste.html:17-28` |
| B-18 | Baixa (PWA) | Manifest declara 192/512 para um PNG 1024×1024; sem service worker | `manifest.json:10-20`; `img/favicon.png`; grep de `serviceWorker` vazio |

---

## 4. Dependências e bloqueios reais

```
P-01 (ok) ──► nada
P-02 (logger/503 ok) ──► [decisão: fail-fast no boot?] ──► [deploy]
P-03 (ok no repo) ──► [deploy pelo Blueprint — acesso Render] ──► P-07 (front ok)
                                                                    │
                                                                    ▼
P-13 [N≥8 participantes + gravação + consentimento] ──┬──► P-14 [UEQ-S V2, QH]
                                                       ├──► P-15 [pós pareado + Teste T]
                                                       └──► P-16 [TC-14..23]
                                                                │
                                                                ▼
                                                       P-20 [reconciliação dos 12 docs]
P-04/P-05/P-06/P-09/P-10/P-24 ──► independentes, código apenas
P-08/P-12 ──► [decisão de produto: resumo persistido no backend ou só no cliente?]
P-11 ──► [conteúdo: URLs reais das 12 aulas — humano]
P-19 ──► [decisão: runner de teste front + lint, ou remover `npm test` quebrado]
P-21/P-22/P-23 ──► independentes (P-23 depende de ativos de design)
P-18 ──► independente; P-17 depende apenas de não regredir cobertura
```

Bloqueios **humanos/de externos**, explicitamente:
- **P-13**: participantes (mínimo 8), ferramenta de gravação com consentimento, aplicação do protocolo.
- **P-14/P-15**: mesmas sessões de P-13; o pré-teste já existe em planilha, falta o pós pareado.
- **P-16**: resultados de P-13..15 para preencher TC-14..23 com evidência.
- **P-11**: 12 URLs de vídeo válidas (decisão de conteúdo).
- **P-12**: decisão de produto sobre RF07 (etapa client-only vs persistência).
- **P-19**: escolha de stack de teste/lint do front.
- **P-23**: exportação de ícones 192/512 pelo design.
- **P-03/P-02**: validação em produção exige acesso ao Render/deploy, mas **não** exige faturamento ou painel para a alteração de código.

Dependências entre si: P-07 ← P-03 (resolvida no repo); P-14 ← P-13; P-15 ← P-13; P-16 ← P-13/14/15; P-20 ← P-16 + estabilização do código. Não há outras dependências duras — P-01/P-02/P-04/P-05/P-06/P-08/P-09/P-10/P-17/P-18/P-21/P-22/P-24 são paralelizáveis.

---

## 5. Plano sugerido de execução (próximas ondas)

**Onda A — segurança (imersão imediata, paralelizável)**
1. **P-04 residual + B-01/B-02/B-03**: `Front/public/script/certificado.js:49-83` (usar `tmEscapeHtml` ou `textContent` em `codigo`/`cargaHoraria`), `praticas.js:114-134` (escapar `etapa.titulo`/`etapa.texto_instrucao`; texto instrucional pode ser rico — decidir sanitizador), `dashboard.js:453` (trocar `onclick` inline por `addEventListener` ou escapar `item.id`). Incluir fixture com `<script>` nos testes.
2. **P-02 restante + B-10/B-11**: `Back/src/server.js:98-103` (fail-fast `JWT_SECRET` no boot), `Back/src/middlewares/authMiddleware.js:18-21` (validar usuário ativo; avaliar custo de 1 query por request). Novos testes em `Back/tests/integration/authFlows.test.js`.
3. **B-08/B-09 (gate)**: `Back/src/services/diagnosticService.js:170-172` (checar status antes de exigir banco de questões quando já concluído) e `Back/src/controllers/authController.js:40-49` (reforçar gate no endpoint). Testes em `Back/tests/integration/diagnosticStability.test.js` e `authFlows.test.js`.

**Onda B — casca/front (depende só da Onda A para reuso do escape)**
4. **P-05 + B-07**: decidir escopo da sidebar; se "todas as páginas", adicionar `.dashboard-wrapper` + `icons.js`/`api.js`/`sidebar.js` + `injectSidebar(...)` em `index.html`, `Login.html`, `Cadastro.html`, `introducao.html`, `pre-teste.html`, `praticas.html`; implementar handler de `?panel=conquistas` em `dashboard.js:85-105` (abrir o carousel no painel correto) e renomear/redirecionar o item "Aulas" em `sidebar.js:95-100`.
5. **P-06 + B-05/B-06**: `style.css` — definir `--bg-soft` em `:root`/`html.dark`, substituir cores fixas listadas por variáveis ou adicionar overrides `html.dark`, trocar inline styles de `aula.html:64,99,112` por classes; incluir `theme.js` em `404.html:4-14`; opcionalmente levar o toggle a todas as páginas (extraindo-o para um parcial/componente).
6. **P-08/P-09/P-11/P-12 + B-04/B-14/B-15/B-16**: `Front/public/script/aula.js` — chamar `closeQuizModal()` em `handleFinishAula`/catch, mover foco no `showQuestion`, remover `role/aria-modal` ao fechar; validar `url_video` com `new URL()` e esquema http(s), exibir texto visível no fallback; trocar `TOTAL_AULAS` fixo por contagem da API; limpar "Matheus"/"M" em `aula.html:31,33` e `certificado.html:34,36` (P-24). Decidir com produto se `resumo` será persistido no backend (novo campo em `progressModel`/`progressService` + migração) ou documentado como client-only.
7. **P-10 + B-12/B-13**: `certificado.js` (já na Onda A), `api.js:105` (explicitar "sem certificado" para 404), `progressService.js:185-214` + `progressModel.js:145-170` (UNIQUE em `usuario_id` ou transação/INSERT OR IGNORE).

**Onda C — qualidade e tooling**
8. **P-18**: novos testes em `Back/tests/integration/qualityFlows.test.js` cobrindo `progressController.js:13-15,22,31,70-72,76-78,125` (404 de foto, 401, 400 de `praticaId`, erro do GET certificado) — elevar margem acima dos 4,81 p.p. atuais.
9. **P-19**: decidir runner de front; remover ou implementar `Front/package.json:8`; adicionar lint (ESLint) e substituir `node --check` por `npm test --if-present` + lint em `.github/workflows/backend-tests.yml:29-34`.
10. **P-22 + B-17**: `pre-teste.html:30` (`tabindex="-1"`), `pre-teste.js:112` (foco no container do review, não no h2), link "Voltar" no formulário.
11. **P-21**: anotações `@openapi` em `Back/src/routes/*.js`, corrigir SQL de `migrateUploads.js`, remover variáveis órfãs apontadas em `04_FUNCIONALIDADES_PENDENTES.md:31`.
12. **P-23 + B-18**: gerar `img/icon-192.png` e `img/icon-512.png`, atualizar `manifest.json:10-20`, criar `sw.js` e registrar em todas as páginas com `theme.js`.

**Onda D — externa (paralela, sem código)**
13. **P-13** (participantes/gravação) → **P-14** e **P-15** (análises) → **P-16** (TC-14..23) → **P-20** (reconciliação documental dos 12 docs, incluindo `Docs/Alterações/Overview Geral das Implementações (Release 2.0).md:88-90` e a matriz v2).

**Ordem crítica recomendada:** Onda A (1→2→3) → Onda B (4→5→6→7) → Onda C (8→9→10→11→12) → Onda D. P-01, P-03, P-17 e P-07 (front) podem ser marcados como fechados agora; P-11 e P-12 aguardam decisão/conteúdo, mas o código já pode ser endurecido na Onda B.

---

## 6. Conclusão

A onda prévia entregou valor real e verificável: gabarito protegido (P-01), config do Blueprint (P-03), gate no front (P-07), persistência local das etapas (P-08) e thresholds de cobertura (P-17) estão fechados; a suíte continua 63/63 com 92,09% de statements. Contudo, **nenhuma das cinco entregas de casca (sidebar, dark mode, certificado, quiz/a11y, consistência de nomes) está completa o suficiente para homologação**: há XSS confirmado em dois módulos, um `--bg-soft` órfão que quebra o cartão de autenticação no escuro, um link de navegação sem handler, e um gate que falha fechado para todos os usuários quando a config some. O próximo esforço deve priorizar P-04/P-02/gate (Onda A) antes de qualquer nova rodada de usuários, e tratar P-13..16 como trabalho externo que nenhuma linha de código resolve.

---

# IMPLEMENTAÇÃO ONDA 2 (P0)

**Data:** 28/11/2026 · **Modo:** implementação · **Baseline stated:** 63/63 testes OK · **Commit:** nenhum.

## 7. Arquivos alterados nesta onda (propriedade exclusiva do A04)

| Arquivo | Mudança | Item atendido |
|---|---|---|
| `Front/public/script/sidebar.js` | `hydrateHeaderUser()`: nome/avatar só preenchem placeholders vazios; saudação só é sobrescrita com `data-greeting` ou quando o texto começa com "Olá" (case-insensitive) | REM-04 / REG-01 / A2 / N-01 |
| `Front/public/aula.html` | Placeholders de nome/avatar esvaziados (`:31`, `:33`); segundo `<h1 class="aula-title">` virou `<h2 class="aula-title">` (`:70`) — classe preservada, CSS é `.aula-title` (`:1236`, `:1820`), não `h1.aula-title` | REM-04 / REG-01 / B-16 |
| `Back/src/services/progressService.js` | Elegibilidade do intro via `onboarding_concluido`; emissão atômica em `db.withTransaction`; código com `crypto.randomBytes(6)`; tratamento de `UNIQUE(usuario_id)`/conflito como idempotência | REM-06 / REM-13 / REM-14 / C1 / M1 |
| `Back/src/models/progressModel.js` | `findCertificadoByUser(userId, executor = db)` e `createCertificado(..., executor = db)`; `ORDER BY data_emissao DESC, id DESC` antes do `LIMIT 1` | REM-13 / B-13 |

Nenhum outro arquivo foi tocado: `certificado.js`, `praticas.js`, `dashboard.js`, `auth*`, `qualityFlows.test.js`, CI e demais HTMLs permanecem intactos.

## 8. Justificativas técnicas

1. **REG-01 (sidebar/cabeçalho da aula).** A condição anterior (`greetingTitle && user.nome`) sobrescrevia "Sala de Aula" com "Olá, <nome>!" já no parse de `aula.html:171`, antes de `aula.js` carregar o título real. Agora a hidratação é restrita a saudações legítimas (`data-greeting` ou prefixo "Olá"), preservando qualquer título de página. Nome e avatar seguem a mesma regra de não sobrescrita: só preenchem quando vazios. Para não deixar "Matheus"/"M" estáticos em `aula.html`, esses valores foram convertidos em placeholders vazios — a hidratação os preenche em runtime. Resultado: **exatamente um `<h1>` por página** (`aula.html:24`).
2. **REM-06 (elegibilidade).** `emitirCertificado` exigia `status='concluido' && percentual===100` para todos os módulos, mas o módulo intro nunca é concluído pela UI — `authController.completeOnboarding` só atualiza `usuarios.onboarding_concluido` (`userModel.completeOnboarding`). A validação agora espelha `contentService.js:116` (`(isIntro && onboarding_concluido) || percentual === 100`), usando o mesmo detector de intro de `contentService.js:9-11` e `userModel.findById(userId)` para ler a flag. `require` de `userModel` é seguro (o modelo só depende de `database.js`): não há ciclo.
3. **REM-13 (idempotência concorrente).** A leitura do certificado e o `INSERT` passaram a ocorrer dentro de um único `db.withTransaction`. No SQLite local o `BEGIN IMMEDIATE` serializa os escritores; no Turso/libsql, uma violação de `UNIQUE(usuario_id)` (ou `SQLITE_BUSY`/`SQLITE_BUSY_SNAPSHOT`/`SQLITE_LOCKED`) é capturada, o registro é relido fora da tx e devolvido com `jaEmitido: true` e **o mesmo código** — nunca 500. O caminho rápido de reemissão foi preservado (não revalida progresso).
4. **REM-14 (código imprevisível).** `Date.now().toString(36)` foi substituído por `crypto.randomBytes(6).toString('hex').toUpperCase()` (12 hex maiúsculos), mantendo o formato `TM-<userId>-<código>` e a unicidade. `obterCertificado` também passou a usar a consulta com `ORDER BY` determinístico.

## 9. Validação executada e resultados

| Comando / verificação | Resultado |
|---|---|
| `node --check Front/public/script/sidebar.js` | **OK** (exit 0) |
| `node --check Back/src/services/progressService.js` + `node --check Back/src/models/progressModel.js` | **OK** (exit 0) |
| Contagem de `<h1>` em `aula.html` (grep) | 1 `<h1>` (`:24`) + 1 `<h2 class="aula-title">` (`:70`) |
| `cd Back; $env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'; npm test -- --silent` (21:56:18) | **6 suítes, 63/63 testes OK** — baseline preservado |
| `npm run test:coverage -- --silent --coverageReporters=text-summary` (21:56:33) | 63/63 testes; global 91,81% stmts / 81,42% branches / 96,25% funcs / 93,55% lines. **Thresholds falharam somente em arquivos do A03**: `authController.js` funcs 80% < 100%; `authService.js` stmts/branches/lines 91,17% / 87,5% / 91,17% < 95%. O total de statements subiu de 481 (baseline) para 501 (+20 linhas dos 4 arquivos de auth alterados em paralelo). |
| Cobertura isolada dos arquivos deste agente (`--coverageThreshold='{}'`) | `progressService.js` 82,92% stmts / 64,8% branches / 90% funcs / 90,3% lines; `progressModel.js` 55,12% / 38,88% / 64,1% / 63,49% (predomínio de código legado não exercitado; `emitirCertificado` é exercitado pelo fluxo de certificado) |
| Script standalone fora do repositório (`%TEMP%\opencode\tm-agent04-verify.js`) | Usuário com `onboarding_concluido=1`, módulo 2 em 100% e **nenhuma linha de `progresso_modulo` para o intro**; duas emissões em `Promise.all`: mesmo código `TM-1-259161FC972E`, `jaEmitido` `false`/`true`, **1 registro** em `certificados`, regex `^TM-\d+-[0-9A-F]{12}$` OK — critério REM-06 e REM-13 confirmados |

### Falhas externas observadas (não corrigidas — fora da propriedade)

Reexecuções de `npm test -- --silent` já durante a onda (após A03 e A06 terem editado seus arquivos) passaram a apresentar falhas em `authFlows.test.js` e `qualityFlows.test.js`: `PATCH /api/auth/onboarding` esperava 200/404 e recebeu **403 `DIAGNOSTIC_REQUIRED`**; na última execução, 66 testes com 1 falha: `onboarding remains available without a diagnostic attempt` (`qualityFlows.test.js`) — conflito direto entre o novo gate backend de A03 e o teste recém-adicionado por A06. **O teste de certificado existente continuou PASS.** Não houve nenhuma alteração nestes arquivos por este agente.

## 10. Pendências

1. **A03/A06:** reconciliar o gate `DIAGNOSTIC_REQUIRED` do onboarding com o teste `onboarding remains available without a diagnostic attempt`; enquanto isso, `npm test` e os thresholds de cobertura de `authController`/`authService` ficam vermelhos — independentes desta onda.
2. **A06:** adicionar o teste de emissão sem `UPDATE` manual no módulo intro (não foi editado `qualityFlows.test.js` por este agente); o cenário já está verificado pelo script standalone registrado acima.
3. **Fora da propriedade:** `certificado.html:34,36` ainda contém "Matheus"/"M" estáticos (REG-01 residual em outra página); `jest.config.js` não instrumenta `progressService.js`/`progressModel.js` (achado M7 do A10).
4. Validação em navegador real da hidratação do cabeçalho e da hierarquia semântica (`<h1>`/`<h2>`) não foi executada — apenas estática (`node --check` + grep), conforme o escopo.

---

# IMPLEMENTAÇÃO ONDA 3

**Data:** 28/11/2026 · **Modo:** implementação · **Baseline:** parecer A10 **REPROVADO** (1 ALTO — A1-N) · **Commit:** nenhum · **Único escritor:** A04.

## 11. Arquivos alterados nesta onda (propriedade exclusiva do A04)

| Arquivo | Mudança | Item atendido |
|---|---|---|
| `Front/public/certificado.html` | `.dash-header-user-name` (`:34`) e `.user-avatar` (`:36`) esvaziados; estrutura do botão, ícones e dropdown preservados | **A1-N (bloqueante)** / REG-01 / P-24 |
| `Front/public/home.html` | `.stat-of` de "Aulas concluídas" (`:79`) e "Práticas concluídas" (`:91`) esvaziados — `dashboard.js:284,289` preenche com os totais reais da API | Denominadores fixos (14/16 divergentes do dump: 12 aulas, 9 práticas) |
| `Front/public/404.html` | `<script src="script/theme.js"></script>` adicionado ao `<head>` | REM-11 |
| `Front/public/style.css` | `--bg-soft` definido em `:root` e `html.dark`; 9 novos overrides `html.dark` para ilhas claras (`.diagnostic-page`, `.diagnostic-card`, `.achievement-panel`, `.achievement-card`, `.practice-success-dialog`, `.content-modal-list`, `.module-drawer-row`, `.aula-step-sidebar`, `.syllabus-card.locked`, `.intro-highlight-box`, `.pratica-dialog-box`, `.game-level.locked .level-circle`, alertas/feedback); variáveis `--feedback-*` para o toast; `.video-unavailable` | REM-11 / REM-22 |
| `Front/public/aula.html` | Cores fixas inline (`:64,99-101,104,112-114,116,140`) trocadas por `var(--bg-soft)`, `var(--white)`, `var(--border)`, `var(--text)`, `var(--text-muted)`, `var(--shadow-sm)` — **nenhum texto pedagógico alterado** | REM-11 |
| `Front/public/script/aula.js` | `renderAula()` valida `url_video` com `new URL()` + allowlist `http:`/`https:` e exibe `<p class="video-unavailable">` no fallback; chaves `localStorage` de etapas escopadas por `TeacherMakersApi.getUser().id` com leitura da chave legada; toast usa variáveis do tema | REM-22 / REM-38 / REM-11 |
| `Front/public/script/sidebar.js` | **Nenhuma alteração nesta onda** — escopo preservado (DEC-05 revisada abaixo) | DEC-05 |
| `Front/public/manifest.json` | **Nenhuma alteração** — P-23 depende de ícones 192/512 que o design ainda não exportou | P-23 |

Nenhum arquivo `Back/src`, teste, CI, `certificado.js`, `praticas.js`, `dashboard.js` ou `pre-teste.js` foi tocado nesta onda.

## 12. Justificativas técnicas

1. **A1-N (bloqueante do A10).** Com `hydrateHeaderUser()` preenchendo só placeholders vazios (ONDA 2), "Matheus"/"M" em `certificado.html` passavam a ser permanentes para qualquer usuário — `certificado.html` não carrega `dashboard.js`, então ninguém mais corrigia o valor. Esvaziar os dois nós aplica exatamente o padrão já vigente em `home.html:34,36` e `aula.html:31,33`: a hidratação de `sidebar.js` preenche em runtime com o usuário autenticado. Estrutura, `aria-haspopup`/`aria-expanded`, ícones e dropdown seguem idênticos.
2. **Denominadores.** `db_dump.json` tem 12 aulas e 9 práticas, mas o HTML estático anunciava "de 14"/"de 16". `renderStats()` (`dashboard.js:283-289`) já substitui ambos por `de ${totalAulas}` / `de ${totalPraticas}`; esvaziar os `<span class="stat-of">` elimina o número errado no intervalo antes da hidratação sem criar novo texto fixo. "de 4" (módulos) foi preservado: é correto (4 módulos no dump) e não é reescrito pelo JS.
3. **REM-11.** `--bg-soft` não existia, então `html.dark .auth-card` (`style.css:1351`) perdia o fundo; agora há valor claro (`#f4f5f9`) e escuro (`#1a1d2e`). As ilhas restantes com `#f8fafc`/`#fff`/`#0f172a` receberam overrides com `html.dark` (especificidade maior que a regra de classe, independentemente da ordem), todas usando `--bg`, `--bg-soft`, `--white`, `--text`, `--text-muted`, `--border`. O toast de quiz de `aula.js` recebeu `--feedback-*`, pois `Object.assign(toast.style, …)` escreve inline e não seria alcançado por nenhuma regra CSS. `404.html` agora executa `theme.js` no `<head>`, antes do paint — mesma estratégia das outras 8 páginas.
4. **REM-22.** `video.src = aula.url_video` aceitava qualquer string da API (risco de esquema `javascript:`/`data:`). Agora o valor é `trim()`ado e passa por `new URL(valor)` (sem base, portanto **somente URLs absolutas**); somente `http:`/`https:` viram `src`. Qualquer outro caso — vazio, `null`, relativo, malformado, esquema diverso — chama `replaceChildren()` e insere `<p class="video-unavailable">Vídeo ainda não disponível para esta aula.</p>`: mensagem **visível** no lugar do placeholder inerte, com `aria-label` mantido. O botão "Marcar como concluído" (`#complete-video-btn`) é irmão do placeholder e continua funcional, inclusive sem vídeo. **Nenhuma URL fictícia ou mock foi adicionada**; as 12 aulas do dump seguem com `url_video: null` (pendência humana de conteúdo).
5. **REM-38.** `getAulaStepKey()` passa a usar `tm_aula_<userId>_<aulaId>_<etapa>_done` quando `TeacherMakersApi.getUser().id` está disponível (guardas para API ausente, `getUser` não-função, JSON inválido e `id` vazio). A escrita (`saveAulaStepState`) usa **somente** a chave escopada. A chave legada `tm_aula_<aulaId>_<etapa>_done` é consultada **apenas na leitura** (`loadAulaStepState`) como migração suave, sem `removeItem` — estado de outro usuário nunca é apagado nem sobrescrito. Ressalva: num mesmo navegador, a chave legada (não escopada) ainda pode ser lida por outro usuário até que uma escrita escopada ocorra; é o custo aceito da migração suave determinada.
6. **DEC-05 (revisada) — sidebar em páginas full-screen.** **Decisão: NÃO estender a sidebar a `introducao.html`, `pre-teste.html` e `praticas.html`.** Justificativa: são fluxos de onboarding/imersão com etapas obrigatórias e conclusão controlada pelo servidor (gate `DIAGNOSTIC_REQUIRED`, `authController.completeOnboarding`). Inserir navegação global nelas permitiria sair antes da conclusão, quebrando a sequência pedagógica e o contrato de "impossível concluir onboarding sem pré-teste". Além disso, `injectSidebarMarkup()` depende de `.dashboard-wrapper`, ausente nessas páginas por desenho; forçar o wrapper exigiria reestruturar o layout e expor links de progresso/certificado antes que existam. A cobertura real permanece 3/9 páginas core (home, aula, certificado), todas com sidebar e hidratação de cabeçalho; auth/landing/404 seguem sem sidebar, e 404 agora respeita o tema. Reavaliar somente com decisão explícita de produto sobre o fluxo de saída do onboarding.

## 13. Validação executada e resultados

| Comando / verificação | Resultado |
|---|---|
| `node --check Front/public/script/sidebar.js` | **OK** (exit 0) — arquivo inalterado, checado para regressão |
| `node --check Front/public/script/aula.js` | **OK** (exit 0) |
| `npm test --prefix Front` (execução inicial, 4 testes) | **4/4 OK, exit 0** (~484 ms) — os testes originais não precisaram de ajuste |
| `npm test --prefix Front` (reexecução após A06 acrescentar os testes e–h) | **7/8 OK, exit 1** (~530 ms). **e)** certificado.html com placeholders vazios + hidratação "Ana Souza"/"A": **PASS**. **f)** `<h1>Sala de Aula</h1>` preservado + placeholders: **PASS**. **g)** `javascript:` não gera `<video>` e `https:` gera com `src` correto: **PASS** — REM-22 confirmado por teste real. **h)** `?panel=conquistas`: **FALHA** (`aria-hidden` do 1º painel continua `false`; esperado `true`) — trata-se de B-07 em `dashboard.js`, **fora da propriedade do A04** |
| Grep `Matheus\|>M<\|de 14\|de 16` em `Front/public/*.html` | **0 ocorrências** |
| Grep `dash-header-user-name\|user-avatar\|<h1` nos HTMLs | Cabeçalhos vazios em `home.html`, `aula.html`, `certificado.html`; **no máximo um `<h1>` por página** — páginas com cabeçalho têm exatamente 1 (`aula.html:24` é "Sala de Aula"; título da aula segue `<h2 class="aula-title">`); `certificado.html`, `introducao.html` e `praticas.html` não têm `<h1>` |
| Grep `--bg-soft` | Definido em `:root` (`:23`) e `html.dark` (`:1333`), consumido em `:1351` e `:3060` |
| `git diff --stat` dos arquivos da propriedade | 7 arquivos alterados; `sidebar.js`/`manifest.json` sem mudanças nesta onda |

Não houve alteração em testes por este agente. Os testes das responsabilidades desta onda (e, f, g) passam; a falha h pertence a `dashboard.js` (A03). Validação visual em navegador real (contraste do dark mode e renderização do player) **não** foi executada — escopo estático, conforme as ondas anteriores.

## 14. Pendências e devoluções

1. **A06 — resolvido:** o teste **e)** recém-adicionado carrega o HTML real de `certificado.html`, afirma os placeholders vazios e a hidratação com "Ana Souza"/"A". **Passou** — A1-N coberto por teste, sem necessidade de alteração do harness por este agente. **g)** também cobre REM-22 diretamente (esquema `javascript:` rejeitado, `https:` aceito) e passou.
2. **A03/A06 — novo bloqueio de teste (fora da propriedade):** o teste **h)** (`?panel=conquistas` ativa o 2º painel do carrossel) falha: `aria-hidden` do 1º painel segue `false`. A implementação correspondente é `dashboard.js` (B-07), arquivo do A03 — **devolvido**, sem edição de teste. Intermitentemente aparece também um `unhandledRejection` atribuído ao teste **g)** (`alert() não deveria ser executado` disparado pelo listener `DOMContentLoaded` de `aula.js` após o término do teste); é artefato do harness jsdom, não afeta as asserções — registrar no A06.
3. **A10/A03 (não-bloqueantes):** B1 (`aria-controls`/`aria-expanded` do toggle existente em `certificado.html:26` — arquivos são deste agente, mas o item não estava na tarefa desta onda e permanece em aberto), M1 (`code` não serializado no `errorHandler`), M2 (gate do onboarding incondicional vs. flag de conteúdo), M3 (503 do pré-teste reportado como "não concluiu"), M4 (`isIntroModule` duplicado), M5 (concorrência sem prova em Turso), B2 (outros escritores de `.dash-greeting-title`).
4. **Conteúdo humano (P-11):** 12/12 aulas com `url_video: null`. O fallback visível está implementado, mas não há vídeos reais — nenhuma URL foi inventada.
5. **P-23:** `manifest.json` segue apontando 192/512 para um PNG 1024×1024 e sem service worker; depende de ativos de design.
6. **Verificação em navegador:** contraste das novas regras `html.dark` e exibição do fallback de vídeo devem ser conferidos em homologação.

