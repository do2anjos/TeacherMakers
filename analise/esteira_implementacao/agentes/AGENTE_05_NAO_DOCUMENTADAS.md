# AGENTE 05 — Funcionalidades Não Documentadas (validação na esteira de implementação)

**Data:** 28/11/2026 · **Base analisada:** HEAD `9ff22eb` + working tree com 21 arquivos modificados (`git diff --stat`: 494 inserções / 94 remoções) · **Modo:** somente leitura. Nenhum documento oficial nem código foi alterado; apenas este relatório foi escrito.

**Baseline executado nesta onda:** `npm test -- --silent` em `Back/` → **6 suítes, 63/63 testes aprovados**, confirmando o baseline informado. `git status --short` permanece idêntico ao estado inicial (sem alterações induzidas por esta análise).

**Fontes confrontadas:** `analise/auditoria_implementacao/05_FUNCIONALIDADES_NAO_DOCUMENTADAS.md` (ND-01..ND-15), `Docs/API_Documentation.md`, `Docs/Elicitacao_Requisitos.md`, `git diff` integral do working tree e leitura direta do código com numeração de linha atual.

**Classificações usadas:** `INTENCIONAL` (implementação deliberada e coerente), `EXPERIMENTAL` (artefato pronto, mas não exercitado/coletado), `OBSOLETA` (código presente sem produtor/caminho efetivo no estado atual), `DUPLICADA` (mesma funcionalidade já catalogada sob outro ID), `INVALIDADA` (afirmação de código/documento contradita pela evidência atual). Classificar como obsoleta/duplicada **não** implica remoção — nenhuma funcionalidade foi sugerida para exclusão apenas por falta de documentação.

---

## 1. Inventário validado — ND-01 a ND-15 (estado atual)

| ID | Funcionalidade | Evidência atual (`arquivo:linha`) | Classificação | Regra de negócio + aceite mínimo | Observação nesta onda |
|---|---|---|---|---|---|
| ND-01 | Endpoint de leitura da foto BLOB | `Back/src/routes/progressRoutes.js:12,15`; `Back/src/controllers/progressController.js:7-24`; `Back/src/services/progressService.js:137,156` | **INTENCIONAL** | Regra: a foto é servida por token opaco, com JWT, usando o MIME gravado e cache privado de 1 h. Aceite: 200 com bytes + `Content-Type`; 404 para token inexistente; 401 sem `Authorization`. | Continua ausente de `Docs/API_Documentation.md` e do Swagger (`Back/src/config/swagger.js:32`; rotas sem `@swagger`). |
| ND-02 | Gate `DIAGNOSTIC_REQUIRED` com escopo ampliado | `Back/src/services/contentService.js:7,21-27`; `Back/src/services/progressService.js:33,101,131`; `Back/tests/integration/contentFlows.test.js:99` | **INTENCIONAL** | Regra: com `REQUIRE_DIAGNOSTIC_PRETEST=true`, leitura **e** mutações de progresso exigem pré-teste concluído, exceto módulo intro. Aceite: 403 com `code=DIAGNOSTIC_REQUIRED` em GET/POST/submit/finish. | Escopo real permanece maior que o descrito em PB-08; manter como requisito explícito. |
| ND-03 | Consulta das respostas do pré-teste após conclusão | `Back/src/services/diagnosticService.js:190-200`; `Front/public/script/pre-teste.js:89-112`; `Front/public/pre-teste.html:29-36` | **INTENCIONAL** | Regra: tentativa concluída devolve enunciados/opções e respostas escolhidas, nunca gabarito. Aceite: `status=completed` com `questions` e `answers`, sem `correctOptionId`. | `pre-teste.js:95,102-103` passou a aplicar `window.tmEscapeHtml` nos textos exibidos. |
| ND-04 | Carrossel de painéis do dashboard | `Front/public/home.html:133-159`; `Front/public/script/dashboard.js:83-114`; `Front/public/style.css:2748-2766` | **INTENCIONAL** | Regra: alternar "Jornada"/"Conquistas" por `translateX`, com `aria-hidden`/`inert` coerentes. Aceite: 2 painéis; setas desabilitadas nas extremidades; painel oculto não focável. | Sem alteração nesta onda. |
| ND-05 | Grid 2x2 de conquistas centralizado | `Front/public/style.css:2808-2816` | **INTENCIONAL** | Regra: no máximo 4 cards em 2 colunas, largura máxima 760 px centralizada. Aceite: `repeat(2, minmax(0,1fr))`, `max-width:760px`, `margin:0 auto`. | Sem alteração nesta onda. |
| ND-06 | Catálogo de 4 emblemas validado | `Back/src/config/achievements.js:5-30`; `Back/tests/integration/achievementsCatalog.test.js:9-43`; `Front/public/script/dashboard.js:71-74,182` | **INTENCIONAL** | Regra: exatamente 4 conquistas alcançáveis pelo conteúdo real, com códigos únicos. Aceite: 5 testes do catálogo aprovados (confirmado nos 63/63). | **Duplicidade associada (D-35):** o front mantém fallback com descrição divergente para `primeiro-circuito`; não remover, mas sincronizar. |
| ND-07 | Kit de reaplicação UEQ-S V2 | `analise/protocolos/Questionario_UEQ-S_V2.md:1-40`; `analise/protocolos/Questionario_UEQ-S_V2_template.csv`; `scripts/analysis/compare_ueqs_v2.py:1-8,36-41` | **EXPERIMENTAL** | Regra: instrumento de 8 itens, notas 1–7, duplicados recusados, aviso para N<8, comparação com baseline por IC95/Welch, somente leitura. Aceite: script não grava arquivos (`open(..., newline=...)` em `:41` é leitura). | Nenhuma resposta V2 coletada; depende de P-13/P-14. |
| ND-08 | `db_dump.json` como fixture canônica | `db_dump.json` (raiz); `Back/src/utils/seeder.js:6`; `Back/tests/integration/achievementsCatalog.test.js:6-7`; `.gitignore:1-45` (sem entrada do dump) | **INTENCIONAL** | Regra: seed e teste de catálogo consomem o mesmo snapshot versionado. Aceite: parse bem-sucedido; alterar o dump exige revisar `achievements.js`. | Acoplamento frágil permanece: regressão pode gerar falso positivo no teste de alcançabilidade. |
| ND-09 | Correlação de requisições `X-Request-Id` | `Back/src/server.js:56-79`; `Back/src/config/logger.js:6-20`; `Back/tests/integration/diagnosticStability.test.js:68-79` | **INTENCIONAL** | Regra: toda requisição recebe um `requestId` (header recebido validado por `/^[\w.-]{1,80}$/` ou UUID) e loga status/duração/caminho sem query. Aceite: header presente na resposta e `http_request` no log. | **Lacuna de teste:** o teste citado no inventário original valida apenas `path`, não o header de correlação. |
| ND-10 | Validação de assinatura de imagem | `Back/src/utils/imageValidation.js:1-20`; `Back/tests/integration/qualityFlows.test.js:103-110,129-138` | **INTENCIONAL** | Regra: JPG/JPEG/PNG/WEBP exigem extensão + MIME + magic bytes coerentes. Aceite: 415 para MIME divergente; 413 acima de `UPLOAD_MAX_BYTES`. | RNF07 cita só JPG/PNG; WEBP segue fora do documento oficial. |
| ND-11 | Reconciliação de arquivos órfãos no startup | `Back/src/services/progressService.js:229-262`; `Back/src/server.js:117-121`; `Back/src/config/storage.js:19-24`; `Back/tests/integration/qualityFlows.test.js:173-190`; `render.yaml` (diff: disco e `DATA_DIR` removidos) | **OBSOLETA (em produção)** | Regra residual: limpar `*.part` e arquivos sem registro no banco no startup. Aceite: teste com arquivos sintéticos passa; em produção sem `DATA_DIR`, `ensureStorage()` retorna sem criar diretórios (`storage.js:22-24`) e a rotina é efetivamente no-op. | A evidência agora é BLOB (`progressService.js:135-139`). **Manter a rotina** até decisão formal; não excluir só por não estar documentada. |
| ND-12 | Rate limiting global em `/api` | `Back/src/server.js:12-13,44-49` | **INTENCIONAL** | Regra: 100 requisições por IP em 15 min, com mensagem padronizada. Aceite: 429 após o limite; `/health` e `/api-docs` fora do escopo. | Continua sem teste automatizado (confirmado por inspeção das suítes). |
| ND-13 | Allowlist de CORS | `Back/src/server.js:20-40`; `Front/public/script/api.js:1-4` | **INTENCIONAL** | Regra: aceitar `localhost:\d+`, `127.0.0.1:\d+`, `*.onrender.com` e `FRONTEND_URL`. Aceite: origem externa recebe erro de CORS; `credentials:true`. | Regex `.*\.onrender\.com` é ampla (qualquer subdomínio Render). |
| ND-14 | Tratamento seguro de erros diagnósticos | `Back/src/middlewares/errorHandler.js:3-13,15-28`; `Back/docs/diagnostic-content-contract.md:71-73`; `Back/tests/integration/diagnosticStability.test.js:207-210,229-231` | **INTENCIONAL** | Regra: códigos `DIAGNOSTIC_CONTENT_*`/`DIAGNOSTIC_DRAFT_*` geram mensagem segura, sem path/stack ao cliente. Aceite: 503 legível; corpo sem `diagnosticService` nem stack. | Contrato técnico documentado, mas sem ID de requisito nas matrizes. |
| ND-15 | Posição do carrossel com `aria-live` | `Front/public/home.html:137`; `Front/public/script/dashboard.js:94-108` | **DUPLICADA (subconjunto de ND-04)** | Regra: anunciar "Jornada de Aprendizado · 1 de 2" a cada troca de painel. Aceite: `position.textContent` atualizado em `showPanel()`. | Mesmo bloco de código de ND-04; recomenda-se fundir os IDs na consolidação, sem perder o critério de acessibilidade. |

**Resultado do inventário anterior:** 13 INTENCIONAIS, 1 EXPERIMENTAL (ND-07), 1 OBSOLETA (ND-11), 1 DUPLICADA (ND-15), 0 INVALIDADAS. Todos os 15 IDs têm evidência de código no estado atual; nenhum foi removido.

---

## 2. Novas funcionalidades não documentadas introduzidas pelas alterações prévias (ND-16..ND-31)

| ID | Funcionalidade | Evidência (`arquivo:linha`) | Classificação |
|---|---|---|---|
| ND-16 | Consulta do certificado emitido (`GET /api/progress/certificado`) | `Back/src/routes/progressRoutes.js:29`; `Back/src/controllers/progressController.js:120-127`; `Back/src/services/progressService.js:219-227`; `Back/src/models/progressModel.js:145-160`; `Front/public/script/api.js:105`; `Back/tests/integration/qualityFlows.test.js:250-252` | INTENCIONAL |
| ND-17 | Emissão idempotente de certificado | `Back/src/controllers/progressController.js:109-114`; `Back/src/services/progressService.js:183-217`; `Back/src/config/database.js:275-278`; `Back/tests/integration/qualityFlows.test.js:248-256` | INTENCIONAL |
| ND-18 | Tela de certificado com estados bloqueado/disponível e reemissão | `Front/public/script/certificado.js:24-117`; `Front/public/script/api.js:105-109` | INTENCIONAL |
| ND-19 | Helper global de escape HTML `tmEscapeHtml` | `Front/public/script/api.js:6-10`; aplicado em `aula.js:254,257,259,265`, `dashboard.js:173,222-223,459,518,535,584-585`, `pre-teste.js:95,102-103`, `certificado.js:113` | INTENCIONAL |
| ND-20 | Player `<video>` real na sala de aula (resolve P-11/D-06) | `Front/public/script/aula.js:92-108`; `Front/public/aula.html:94`; `Front/public/style.css:1942` | INTENCIONAL |
| ND-21 | Resumo da aula renderizado como texto seguro | `Front/public/script/aula.js:110-116` | INTENCIONAL |
| ND-22 | Persistência local das etapas da aula (`localStorage`) | `Front/public/script/aula.js:119-148,304-307` (`tm_aula_<id>_<etapa>_done`) | INTENCIONAL |
| ND-23 | Modal do quiz acessível (foco, `Esc`, `role=dialog`, `closeQuizModal`) | `Front/public/script/aula.js:178-226,251-281,364`; `Front/public/style.css:1983-1999` | INTENCIONAL |
| ND-24 | Sidebar gerada por JS com toggle responsivo | `Front/public/script/sidebar.js:52-60,87-177`; `Front/public/home.html:189-191` | INTENCIONAL |
| ND-25 | Hidratação dinâmica do cabeçalho do dashboard | `Front/public/home.html:27-36`; `Front/public/script/sidebar.js:41-49` | INTENCIONAL |
| ND-26 | Gate de pré-teste na conclusão da introdução (somente cliente) | `Front/public/script/introducao.js:24-35,64-87` | EXPERIMENTAL (parcial: cliente) |
| ND-27 | Falha fechada do `authMiddleware` sem `JWT_SECRET` (503) | `Back/src/middlewares/authMiddleware.js:1-9`; `Back/tests/integration/authFlows.test.js:151-167` | INTENCIONAL |
| ND-28 | Projeção pública de opções sem o gabarito `correta` | `Back/src/models/contentModel.js:66-76`; `Back/tests/integration/contentFlows.test.js:172-174` | INTENCIONAL |
| ND-29 | Quality gates de CI (audit de produção + syntax check + limiares de cobertura) | `.github/workflows/backend-tests.yml:27-34`; `Back/jest.config.js:19-27` | INTENCIONAL |
| ND-30 | Dark mode migrado para a raiz `html.dark` | `Front/public/style.css:1324-1335,2936-2987`; `Front/public/script/sidebar.js:261-276` | INTENCIONAL |
| ND-31 | Configuração de deploy sem disco e com banco de pré-teste aprovado | `render.yaml` (diff: bloco `disk` e `DATA_DIR` removidos; `DIAGNOSTIC_QUESTIONS_FILE=docs/diagnostic-questions.json`); `Back/docs/diagnostic-questions.json:234-236` (`approved`, v1.0) | INTENCIONAL |

### 2.1 Regras de negócio e critérios de aceitação mínimos

**ND-16 — Consulta de certificado**
- Regra: o endpoint apenas consulta; se o usuário autenticado não possui certificado, responde `200` com `dados: null`. Nunca gera código nem grava registro.
- Aceite: (a) certificado existente → `200`, `{ codigo, cargaHoraria, dataEmissao }`; (b) inexistente → `200`, `dados: null` (`progressService.js:221`); (c) sem JWT → `401` (`progressRoutes.js:12`); (d) mesmo código retornado por `POST /emitir` (`qualityFlows.test.js:250-252`).

**ND-17 — Emissão idempotente**
- Regra: a primeira emissão válida retorna `201` e `jaEmitido:false`; emissões posteriores retornam `200` e `jaEmitido:true`, preservando código, carga horária e data originais. A restrição `UNIQUE(usuario_id)` (`database.js:277`) é a garantia final de integridade.
- Aceite: (a) todos os módulos concluídos a 100% para emitir (`progressService.js:201-207`); (b) segunda chamada não cria novo registro nem novo código; (c) teste de idempotência aprovado (`qualityFlows.test.js:248-256`).

**ND-18 — Tela de certificado**
- Regra: exibir "bloqueado" com contagem de módulos quando não houver 100%; exibir "disponível" com código/carga e botão "Emitir"/"Reemitir" quando houver; estados de carregamento/erro com `aria-live`.
- Aceite: (a) `renderCertificadoBloqueado` e `renderCertificadoDisponivel` produzem cards distintos; (b) botão desabilitadoDuring emissão e reabilitado em erro (`certificado.js:69-81`); (c) mensagem de erro escapada (`certificado.js:113`).

**ND-19 — Escape HTML**
- Regra: nenhum dado vindo da API ou do armazenamento local pode ser interpolado cru em `innerHTML`; usar `tmEscapeHtml` (ou `textContent`).
- Aceite: (a) `& < > " '` convertidos para entidades (`api.js:8-9`); (b) helper disponível em `window` antes dos scripts consumidores (`api.js:10`; ordem em `home.html:189-191`, `aula.html:168-170`, `certificado.html:88-90`, `pre-teste.html:38-39`); (c) pontos já migrados permanecam escapados. **Pendência:** `certificado.js:57,75` ainda interpolam `codigo`/`emitido.codigo` sem escape (ver R-01).

**ND-20 — Player de vídeo**
- Regra: se `aula.url_video` existir, a sala exibe `<video controls preload="metadata">` com rótulo acessível; se não existir, mantém placeholder com `aria-label` explicativo.
- Aceite: (a) player criado somente com URL válida (`aula.js:94-104`); (b) sem URL, nenhum elemento `<video>` e sem erro (`aula.js:105-107`); (c) "concluir vídeo" continua funcionando independentemente da reprodução (comportamento legado preservado). **Nota:** o dump atual não fornece URLs preenchidas, portanto o caminho positivo não tem evidência de execução (P-11 permanece pendente de conteúdo).

**ND-21 — Resumo como texto**
- Regra: o resumo da aula é tratado como texto puro; HTML presente no conteúdo do banco não é interpretado.
- Aceite: (a) `replaceChildren()` + `textContent` (`aula.js:110-116`); (b) marcação `<h3>/<p>` do `db_dump.json` aparece como texto, não como elemento.

**ND-22 — Estado local das etapas**
- Regra: as etapas vídeo/resumo/quiz são memorizadas por aula em `localStorage` (`tm_aula_<id>_<etapa>_done`); aula concluída no backend sobrepõe o estado local.
- Aceite: (a) recarregar a página preserva etapas concluídas (`aula.js:132-138`); (b) `status === 'concluido'` marca as três etapas (`aula.js:125-129`); (c) falha de acesso ao `localStorage` degradada sem quebrar a página (`try/catch` em `:133,145`); (d) quiz passa a ser registrado como etapa (`aula.js:143,304-307`).

**ND-23 — Modal do quiz acessível**
- Regra: ao abrir, foco vai para o primeiro elemento focável; `Tab`/`Shift+Tab` ficam presos ao diálogo; `Esc` fecha; ao fechar, foco retorna ao elemento anterior.
- Aceite: (a) `role="dialog"`, `aria-modal="true"`, `aria-label` (`aula.js:187-189`); (b) `closeQuizModal()` limpa handler, restaura `overflow` e foco (`aula.js:217-226`); (c) radios ocultos visualmente continuam focáveis (`style.css:1986-1999`); (d) `aria-labelledby` no grupamento de opções (`aula.js:265-266`).

**ND-24 — Sidebar dinâmica/toggle**
- Regra: a navegação principal é injetada quando ausente, com link ativo por `aria-current`, e pode ser aberta/fechada por botão, overlay, clique em link ou `Esc`.
- Aceite: (a) `injectSidebarMarkup()` não duplica a sidebar (guarda em `:88`); (b) `aria-controls="tm-sidebar"` aponta para o `id` efetivo (`aula.js`/`sidebar.js:155,159`); (c) `aria-expanded` acompanha `classList` (`sidebar.js:162-167`); (d) overlay e `Esc` fecham (`:170,174-176`).

**ND-25 — Hidratação do cabeçalho**
- Regra: saudação e avatar exibem o nome do usuário da sessão; Placeholders estáticos no HTML são preenchidos no carregamento.
- Aceite: (a) `user.nome` presente → "Olá, <primeiro nome>!" e inicial do avatar (`sidebar.js:41-49`); (b) sem nome, não sobrescreve o placeholder.

**ND-26 — Gate de pré-teste na introdução**
- Regra (atual, cliente): o botão "Concluir" da introdução só chama `PATCH /auth/onboarding` após `GET /diagnostic` retornar `status === 'completed'`; caso contrário exibe alerta `role="alert"` e foca o link do pré-teste.
- Aceite: (a) pré-teste pendente → onboarding não é concluído (`introducao.js:71-76`); (b) concluído → `onboarding_concluido=1` no `tm_user` e redirect (`introducao.js:77-81`); (c) falha de rede → alerta visível (`:82-85`).
- **Divergência crítica:** `Docs/API_Documentation.md:129-131` afirma que o onboarding pode ser concluído sem pré-teste, e o backend **não** aplica esse gate (`Back/src/controllers/authController.js:45` trata apenas duplicidade). A regra vale somente na UI; chamada direta à API bypassa o bloqueio. Ver R-02.

**ND-27 — `JWT_SECRET` ausente**
- Regra: configuração crítica de autenticação ausente deve falhar fechado com `503`, sem processar token.
- Aceite: (a) log `CRITICAL` (`authMiddleware.js:7`); (b) resposta `503` com mensagem de suporte (`:8`); (c) teste restaura `JWT_SECRET` em `finally` (`authFlows.test.js:153-165`).

**ND-28 — Gabarito não exposto**
- Regra: a projeção pública de opções contém apenas `id`, `questoes_id`, `texto`, `ordem`; a coluna `correta` é usada somente no escopo interno de correção (`progressModel.findOpcaoById`).
- Aceite: (a) `SELECT` explícito em `contentModel.js:67-72`; (b) teste nega `toHaveProperty('correta')` e compara as chaves exatas (`contentFlows.test.js:172-174`).

**ND-29 — Quality gates de CI**
- Regra: todo push/PR nas branches protegidas executa testes com cobertura, auditoria de dependências de produção (falha em `high`) e checagem sintática de todos os scripts do front.
- Aceite: (a) `npm audit --omit=dev --audit-level=high` (`backend-tests.yml:27-28`); (b) `for file in Front/public/script/*.js; node --check` (`:29-34`); (c) limiares de cobertura para `diagnosticService`, `diagnosticController` e `errorHandler` (`jest.config.js:25-27`).

**ND-30 — Dark mode na raiz**
- Regra: o tema escuto é aplicado ao `<html>` para cobrir raiz e portais; preferência persistida em `localStorage.theme` e sincronizada pelo evento `storage`.
- Aceite: (a) `html.dark` nos seletores (`style.css:1324-1335,2936-2987`); (b) `applyTheme()` no carregamento e no `change` (`sidebar.js:264-275`).

**ND-31 — Deploy sem disco persistente**
- Regra: em produção, evidências vivem no BLOB do banco; o Render não monta disco nem define `DATA_DIR`, e o banco de pré-teste aprovado v1.0 é configurado por `DIAGNOSTIC_QUESTIONS_FILE`.
- Aceite: (a) `render.yaml` sem `disk`/`DATA_DIR` (diff da working tree); (b) `storage.js:22-24` evita criar diretórios; (c) `Back/docs/diagnostic-questions.json:234-236` com `status: approved` — rascunho 0.1 continua proibido em produção (`diagnostic-content-contract.md:69`).

---

## 3. Riscos de manutenção

| ID | Risco | Severidade | Evidência | Recomendação (sem remoção) |
|---|---|---|---|---|
| R-01 | Escape HTML incompleto: o helper novo não foi aplicado ao código do certificado | **Alta** | `certificado.js:57,75` interpolam `codigo`/`emitido.codigo` em `innerHTML`; helper em `api.js:8-10` | Aplicar `tmEscapeHtml` (ou `textContent`) nesses dois pontos e incluir testes de payload hostil. |
| R-02 | Documentação e implementação divergentes sobre onboarding × pré-teste; gate existe só no cliente | **Alta** | `Docs/API_Documentation.md:129-131` × `introducao.js:71-77`; backend sem checagem em `authController.js:45` | Decidir a regra canônica: ou documentar "gate apenas na UI" ou replicar no backend; atualizar o documento e o contrato da API. |
| R-03 | Múltiplas fontes de verdade para progresso da aula | **Alta** | `aula.js:133,145` (`localStorage tm_aula_*`), `aula.js:324` (`sessionStorage aula<n>_concluida`), `sidebar.js:182-188` (`TOTAL_AULAS=14`) e backend em `progressService.js:45-46` | Unificar no backend; alinhar `TOTAL_AULAS` ao conteúdo real (12 aulas no dump) ou removê-lo do cálculo. |
| R-04 | Critérios de aceite da tela de certificado divergem do backend | **Média-Alta** | `certificado.js:97-103` considera módulo intro concluído via `user.onboarding_concluido`, enquanto `progressService.js:201-207` exige `status==='concluido' && percentual===100`; `:92` engole erro do `GET` com `catch(()=>null)` | Usar o `GET /certificado` como fonte de disponibilidade; não silenciar falha de consulta; tratar `400` de emissão com mensagem específica. |
| R-05 | Catálogo de conquistas duplicado (front × back) com descrição divergente | **Média** | `dashboard.js:71-74` × `achievements.js:5-30` (descrição de `primeiro-circuito` diferente) | Single source of truth: carregar metadados do catálogo via API e remover literal do front na consolidação (D-35). |
| R-06 | Novas rotas e comportamentos ausentes do contrato público | **Média** | `Docs/API_Documentation.md:86-89,114-133` não cita `GET /certificado`, `jaEmitido`, 503 do auth, projeção sem `correta`; `swagger.js:32` aponta para rotas sem `@swagger` | Atualizar `API_Documentation.md` e anotar rotas com JSDoc OpenAPI para que `/api-docs` deixe de ser vazio. |
| R-07 | Ausência de testes front e de teste de corrida na emissão | **Média** | CI só roda `node --check` (`backend-tests.yml:29-34`); `findCertificadoByUser` + `createCertificado` são check-then-insert (`progressService.js:185-216`) | Testes unitários de UI (jsdom) para certificado/modal/sidebar; tratar violação de `UNIQUE(usuario_id)` como idempotência em vez de 500. |
| R-08 | Rotina de reconciliação órfã tornou-se inócua em produção | **Média** | `storage.js:22-24`; `render.yaml` sem `DATA_DIR`; upload em memória (`progressRoutes.js:7-10`) | Documentar ND-11 como legado mantido; avaliar futura remoção apenas por decisão de arquitetura, não por ausência de documentação. |
| R-09 | Configuração de produção do pré-teste sem política de atualização de versão | **Média** | `render.yaml` agora fixa `docs/diagnostic-questions.json` v1.0 aprovado; troca de versão durante tentativa gera 409 (`API_Documentation.md:124-128`) | Registrar versão/build e procedimento de promoção de banco aprovado no contrato `Back/docs/diagnostic-content-contract.md`. |
| R-10 | `npm audit --omit=dev --audit-level=high` pode bloquear CI por dependência transitiva | **Baixa-Média** | `backend-tests.yml:27-28` | Documentar janela de exceção/processo de atualização; separar "falha de build" de "aviso" conforme política do time. |

---

## 4. Onde atualizar a documentação na consolidação final

| Destino | Ajustes necessários | IDs relacionados |
|---|---|---|
| `Docs/API_Documentation.md` | Novo item em `/progress`: `GET /certificado` (`200` com dados ou `null`, `401` sem JWT); revisar item 11 para `201`/`200` + `jaEmitido`; adicionar `GET /evidencias/:token/foto` (ND-01); documentar 503 por `JWT_SECRET` e a projeção sem `correta`; **corrigir** a afirmação de onboarding sem pré-teste (`:129-131`) com a regra cliente/servidor. | ND-01, ND-16, ND-17, ND-26, ND-27, ND-28 |
| `Docs/Elicitacao_Requisitos.md` | RF06: player `<video>` efetivo; RF15: consulta/reemissão de certificado; RF03: gate de pré-teste; novos RFs de acessibilidade (modal com foco preso, toggle de sidebar, `aria-live`); novos RNFs para escape HTML, rate limiting, allowlist CORS, correlação `X-Request-Id`, WEBP + magic bytes e quality gates de CI. | ND-04, ND-06, ND-10, ND-12, ND-13, ND-15, ND-19, ND-20, ND-23, ND-24, ND-26, ND-29 |
| `analise/auditoria_implementacao/04_FUNCIONALIDADES_PENDENTES.md` | P-11 (player) deve constar como **resolvido em código, pendente de conteúdo URL**; D-06 em `03_DIVERGENCIAS_IMPLEMENTACAO.md` idem. Não excluir as linhas — registrar o desfecho. | ND-20 |
| `analise/matrizes/Matriz_Consolidada_de_Problemas.md` | PB-07 (kit UEQ-S V2 sem coleta), PB-08 (escopo do gate), PB-11 (503, projeção sem gabarito) e novo registro para emissão idempotente. | ND-02, ND-07, ND-17, ND-27, ND-28 |
| `Back/docs/diagnostic-content-contract.md` | Registrar que o Render usa banco `approved` v1.0 sem disco persistente e que rascunho 0.1 é restrito a desenvolvimento. | ND-31 |
| `analise/matrizes/README` (ou seção equivalente) | Criar a seção "Funcionalidades implementadas fora das matrizes" recomendada no documento original, com IDs ND-01..ND-31, statuses, regras e aceites — evitando dependência de menções incidentais em evidências de PBs. | Todos |
| `Back/src/routes/*.js` (JSDoc OpenAPI) | Anotar rotas para que o Swagger UI em `/api-docs` reflita o contrato real. | ND-01, ND-16, ND-17 |

---

## 5. Conclusão

- **ND-01..ND-15 confirmados:** 15/15 com evidência no estado atual — 13 INTENCIONAIS, 1 EXPERIMENTAL (ND-07), 1 OBSOLETA (ND-11), 1 DUPLICADA (ND-15), 0 INVALIDADAS. Nenhum foi removido.
- **Novos NDs catalogados:** 16 (ND-16..ND-31) — 15 INTENCIONAIS e 1 EXPERIMENTAL parcial (ND-26, gate somente no cliente).
- **Total de funcionalidades rastreadas:** 31.
- **Principais riscos:** (1) escape HTML incompleto no certificado (R-01); (2) contrato de onboarding contradiz a UI e o backend não reforça o gate (R-02); (3) três fontes de progresso com contagem divergente de aulas (R-03); (4) critério de disponibilidade do certificado no front diferente do backend (R-04); (5) catálogo de conquistas duplicado (R-05).
- **Baseline:** 63/63 testes aprovados, sem alterações de código/documento introduzidas por esta onda.
