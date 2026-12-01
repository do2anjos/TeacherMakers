# 05 — Funcionalidades Implementadas Fora das Matrizes (consolidação final)

**Data:** 28/11/2026 · **Agente:** A05 (ONDA 7 — consolidação documental)
**Escrita autorizada:** exclusivamente este arquivo. Nenhum código, teste, configuração, Swagger, documento de `Docs/`, matriz ou relatório da auditoria original foi alterado; nenhum `commit`/`push`/`reset` foi executado.
**Baseline observado:** HEAD `9ff22eb`, árvore com 43 entradas (39 modificadas + 4 não rastreadas) conforme o parecer final do AGENTE 11. Os números de testes abaixo são **reportados** pelos relatórios A11/A12 (78/78 Back + 10/10 Front = 88/88; 8/8 limiares de cobertura; 0 vulnerabilidades `high+` em Back e Front); **não foram reexecutados nesta onda** (modo somente leitura de código).

**Fontes confrontadas:**
- `analise/auditoria_implementacao/05_FUNCIONALIDADES_NAO_DOCUMENTADAS.md` (inventário original, ND-01..ND-15 — congelado);
- `analise/esteira_implementacao/agentes/AGENTE_02_RASTREABILIDADE.md` (8 originais + 10 "novos" renomeados ND-09..ND-18);
- `analise/esteira_implementacao/agentes/AGENTE_05_NAO_DOCUMENTADAS.md` (ND-01..ND-15 validados + ND-16..ND-31 propostos);
- `AGENTE_03_DIVERGENCIAS.md`, `AGENTE_04_IMPLEMENTACAO.md`, `AGENTE_06_EVIDENCIAS.md`, `AGENTE_10_CODE_REVIEW_FINAL.md`, `AGENTE_11_VALIDACAO_FINAL.md`, `AGENTE_12_CORRECAO_FINAL.md`;
- leitura direta do código atual (back-end, front-end, CI, Swagger e testes) com numeração de linha conferida nesta onda.

**Status permitidos (taxonomia única):**
- **INTENCIONAL** — implementação deliberada, coerente e mantida;
- **EXPERIMENTAL** — artefato pronto, mas sem exercício/coleta real;
- **OBSOLETA** — código presente sem caminho efetivo no estado atual, mantido por decisão (nunca removido por falta de documentação);
- **DUPLICADA** — **ID/numeração** que representa funcionalidade já catalogada sob outro ID estável (usado no §2 para aliases e IDs aposentados; não gera linha adicional no inventário do §3).

---

## 1. Por que a numeração divergiu (e a regra de consolidação)

Havia **três numerações simultâneas e incompatíveis** para o mesmo conjunto de descobertas:

| Fonte | IDs usados | Problema |
|---|---|---|
| Auditoria original `05_...NAO_DOCUMENTADAS.md` | ND-01..ND-15 | inventário inicial, sem status normalizado; recomenda NF-01..NF-15 no README |
| AGENTE 02 (`02_MATRIZ_RASTREABILIDADE.md` / relatório) | 8 originais (ND-01..ND-08) + 10 novos renomeados **ND-09..ND-18** | os novos **colidem** com os originais ND-09..ND-15 (`X-Request-Id`, assinatura de imagem, órfãos, rate limit, CORS, erros diagnósticos, `aria-live`) |
| AGENTE 05 (`AGENTE_05_NAO_DOCUMENTADAS.md`) | ND-01..ND-15 **+ ND-16..ND-31** | os novos ND-16..ND-18 **colidem** com os ND-16..ND-18 do AGENTE 02; ND-15 classificado como duplicata de ND-04 |

O AGENTE 08 (`08_RESUMO_EXECUTIVO.md:157-163`) já sinalizava explicitamente: "não há consenso de inventário ... exige consolidação documental antes de qualquer inventário final".

**Regras aplicadas nesta consolidação:**

1. **ID estável = ND-01..ND-40**, com a numeração do AGENTE 05 como base (é o superconjunto) e extensão ND-32..ND-40 para funcionalidades criadas pelas ONDAs 2/3 e pela correção final.
2. **Uma funcionalidade = uma linha.** Aliases de outros agentes são mapeados no §2 e **não** criam linhas novas no §3.
3. **ND-15 foi aposentado como ID** e fundido em **ND-04** — as duas descrevem o mesmo bloco de código; o critério de acessibilidade (`aria-live`, "Jornada de Aprendizado · 1 de 2") foi **preservado integralmente** como critério de aceitação de ND-04. Nenhuma funcionalidade foi removida; apenas o ID duplicado deixou de existir.
4. **Nada foi excluído**: as 31 funcionalidades do inventário A05 continuam rastreadas (30 linhas canônicas + 1 absorvida), mais 9 novas.
5. Os status `OBSOLETA` (ND-11) e `EXPERIMENTAL` (ND-07) são mantidos com a mesma honestidade do relatório de origem; a reclassificação de ND-26 para `INTENCIONAL` reflete a implementação do gate também no backend (REM-05) e seus testes, não uma mudança de escopo pedagógico.

---

## 2. Mapa de numeração — todos os aliases reconciliados

### 2.1 IDs originais (auditoria `05_...`) → IDs estáveis

| Original | ID estável | Situação |
|---|---|---|
| ND-01..ND-14 | ND-01..ND-14 | ID idêntico; descrição e critérios preservados |
| ND-15 (posição `aria-live` do carrossel) | **ND-04** | **DUPLICADA** — absorvida no critério de aceitação de ND-04; ID aposentado |

### 2.2 IDs "novos" do AGENTE 02 (ND-09..ND-18) → IDs estáveis

| ID do A02 (colisão) | Funcionalidade | ID estável | Status do alias |
|---|---|---|---|
| A02 ND-09 | `GET /api/progress/certificado` | **ND-16** | DUPLICADA (ID alternativo) |
| A02 ND-10 | Emissão idempotente (`jaEmitido`, 200 vs 201) | **ND-17** | DUPLICADA (ID alternativo) |
| A02 ND-11 | Front do certificado consome a API | **ND-18** | DUPLICADA (ID alternativo) |
| A02 ND-12 | Helper global `tmEscapeHtml` | **ND-19** | DUPLICADA (ID alternativo) |
| A02 ND-13 | Modal do quiz acessível | **ND-23** | DUPLICADA (ID alternativo) |
| A02 ND-14 | Persistência local das etapas | **ND-22** | DUPLICADA (ID alternativo) |
| A02 ND-15 | Gate de pré-teste no onboarding | **ND-26** | DUPLICADA (ID alternativo) |
| A02 ND-16 | Sidebar injetada + toggle + `html.dark` | **ND-24 + ND-30** | DUPLICADA (ID agregado, desdobrado em dois) |
| A02 ND-17 | CI com `npm audit` + checagem de sintaxe | **ND-29** | DUPLICADA (ID agregado) |
| A02 ND-18 | Thresholds de cobertura ampliados | **ND-29** | DUPLICADA (mesmo ID canônico de ND-17 do A02) |

> **Aviso de colisão:** os IDs A02 ND-09..ND-15 **não** são os mesmos que os IDs canônicos ND-09..ND-15. Leituras cruzadas devem usar esta tabela, nunca o número bruto. O mesmo vale para A02 ND-16..ND-18 versus A05 ND-16..ND-18.

### 2.3 IDs propostos pelo AGENTE 05 (ND-16..ND-31) → IDs estáveis

| ID A05 | ID estável | Observação |
|---|---|---|
| ND-16..ND-31 | ND-16..ND-31 | ID idêntico, mantido como estável |

### 2.4 Funcionalidades novas da esteira (sem ID anterior) → IDs estáveis

| Funcionalidade nova | ID estável | Origem |
|---|---|---|
| Anotações OpenAPI / Swagger com 17 paths | **ND-32** | A03 (ONDA 3, REM-18) |
| Token assinado de conta removida → 401 | **ND-33** | A03 (ONDA 3, REM-08) |
| `code` serializado no corpo da resposta de erro | **ND-34** | A03 (ONDA 3, achado Médio A10) |
| Deep links `?panel=conquistas` / `?view=result` via `URLSearchParams` | **ND-35** | A03 (ONDA 3, REM-11 / D-38) |
| 409 de divergência de versão preservado na revisão do pré-teste | **ND-36** | A12 (correção do achado M1 do A10) |
| Revisão de tentativa concluída com banco indisponível → 200 + aviso seguro | **ND-37** | A06/A03 (REM-09), confirmada por A11 |
| Cabeçalho sem dados de usuário fixos (placeholders vazios) | **ND-38** | A04 (ONDA 2/3, A1-N) |
| Denominadores de aulas/práticas calculados pela API | **ND-39** | A04 (ONDA 3) |
| Suíte DOM jsdom no CI (`Front/tests/dom.test.js`) | **ND-40** | A06 (ONDA 2, REM-15), ampliada por A12 |

**Evoluções (não são novas linhas — estão registradas nas linhas canônicas correspondentes):**
- `tmEscapeHtml` **fail-closed** → ND-19 (A04/A12; substitui o fallback de identidade).
- **Validação de URL do player** (`new URL()` + allowlist `http:`/`https:` + fallback visível) → ND-20 (A04, REM-22).
- **Chaves de etapa por usuário** (`tm_aula_<userId>_<aulaId>_<etapa>_done`, com leitura da chave legada) → ND-22 (A04, REM-38).
- `GET /api/progress/certificado` e **emissão idempotente** (inclusive concorrência e código criptográfico) → ND-16 e ND-17.

---

## 3. Inventário ÚNICO — 39 funcionalidades

> Coluna **Destino canônico** = onde a funcionalidade **deve** ser documentada oficialmente. "PENDENTE" significa que o documento ainda **não** foi atualizado nesta esteira (vide §4); "JÁ REGISTRADO" significa que há anotação/evidência versionada no próprio código/teste, mas ainda sem ID de requisito nas matrizes.

### 3.1 IDs ND-01 a ND-14 (inventário original)

| ID | Funcionalidade | Evidência (`arquivo:linha`) | Regra de negócio | Critério de aceitação | Status | Destino canônico |
|---|---|---|---|---|---|---|
| ND-01 | Endpoint de leitura da foto BLOB | `Back/src/routes/progressRoutes.js:15-27`; `Back/src/controllers/progressController.js:7-24`; `Back/src/services/progressService.js:135-156` | Foto servida por token opaco, com JWT, usando o `foto_mime` gravado e `Cache-Control: private,max-age=3600` | 200 com bytes + `Content-Type`; 404 para token inexistente; 401 sem `Authorization` | INTENCIONAL | `Docs/API_Documentation.md` + Swagger (JSDoc `@openapi`) — **PENDENTE** no documento humano |
| ND-02 | Gate `DIAGNOSTIC_REQUIRED` com escopo ampliado | `Back/src/services/contentService.js:7,21-27`; `Back/src/services/progressService.js:33,101,131`; `Back/tests/integration/contentFlows.test.js:99` | Com `REQUIRE_DIAGNOSTIC_PRETEST=true`, leitura **e** mutações de progresso exigem pré-teste concluído, exceto módulo intro | 403 com `code=DIAGNOSTIC_REQUIRED` em GET/POST/submit/finish | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RF03) + `Matriz_Consolidada_de_Problemas.md` (PB-08) — **PENDENTE** |
| ND-03 | Consulta das respostas do pré-teste após conclusão | `Back/src/services/diagnosticService.js:190-200`; `Front/public/script/pre-teste.js:89-112`; `Front/public/pre-teste.html:29-36` | Tentativa concluída devolve enunciados/opções e respostas escolhidas, **nunca** gabarito | `status=completed` com `questions` e `answers`, sem `correctOptionId`; textos exibidos com escape | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (novo RF) + `Docs/API_Documentation.md` — **PENDENTE** |
| ND-04 | Carrossel de painéis do dashboard (**inclui o antigo ND-15 — `aria-live`**) | `Front/public/home.html:133-159`; `Front/public/script/dashboard.js:83-114`; `Front/public/style.css:2748-2766` | Alternar "Jornada"/"Conquistas" por `translateX`, com `aria-hidden`/`inert` coerentes; anunciar "Jornada de Aprendizado · 1 de 2" a cada troca | 2 painéis; setas desabilitadas nas extremidades; painel oculto não focável; `position.textContent` atualizado em `showPanel()` | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (acessibilidade) — **PENDENTE** |
| ND-05 | Grid 2x2 de conquistas centralizado | `Front/public/style.css:2808-2816` | No máximo 4 cards em 2 colunas, largura máxima 760 px centralizada | `repeat(2, minmax(0,1fr))`, `max-width:760px`, `margin:0 auto` | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RNF de layout) — **PENDENTE** |
| ND-06 | Catálogo de 4 emblemas validado | `Back/src/config/achievements.js:5-30`; `Back/tests/integration/achievementsCatalog.test.js:9-43`; `Front/public/script/dashboard.js:71-74,182` | Exatamente 4 conquistas alcançáveis pelo conteúdo real, com códigos únicos | 5 testes do catálogo aprovados; **ressalva:** fallback do front com descrição divergente para `primeiro-circuito` (D-35) | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` + matriz PB-07 — **PENDENTE** |
| ND-07 | Kit de reaplicação UEQ-S V2 | `analise/protocolos/Questionario_UEQ-S_V2.md:1-40`; `Questionario_UEQ-S_V2_template.csv`; `scripts/analysis/compare_ueqs_v2.py:1-8,36-41` | Instrumento de 8 itens, notas 1–7, duplicados recusados, aviso para N<8, comparação com baseline por IC95/Welch, **somente leitura** | Script não grava arquivos; nenhuma resposta V2 coletada (depende de P-13/P-14) | EXPERIMENTAL | `analise/matrizes/Matriz_Consolidada_de_Problemas.md` (PB-07) — **PENDENTE** |
| ND-08 | `db_dump.json` como fixture canônica | `db_dump.json` (raiz); `Back/src/utils/seeder.js:6`; `Back/tests/integration/achievementsCatalog.test.js:6-7` | Seed e teste de catálogo consomem o mesmo snapshot versionado | Parse bem-sucedido; alterar o dump exige revisar `achievements.js` (acoplamento frágil) | INTENCIONAL | `analise/matrizes/README.md` (proveniência do dump) — **PENDENTE** |
| ND-09 | Correlação de requisições `X-Request-Id` | `Back/src/server.js:56-79`; `Back/src/config/logger.js:6-20`; `Back/tests/integration/diagnosticStability.test.js:68-79` | Cada requisição recebe `requestId` (header validado por `/^[\w.-]{1,80}$/` ou UUID) e loga status/duração/caminho sem query | Header presente na resposta e `http_request` no log; **lacuna:** testo citado valida só `path` | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (novo RNF) — **PENDENTE** |
| ND-10 | Validação de assinatura de imagem | `Back/src/utils/imageValidation.js:1-20`; `Back/tests/integration/qualityFlows.test.js:103-110,129-138` | JPG/JPEG/PNG/WEBP exigem extensão + MIME + magic bytes coerentes | 415 para MIME divergente; 413 acima de `UPLOAD_MAX_BYTES`; **RNF07 cita só JPG/PNG** | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RNF07) — **PENDENTE** (DEC-03: aceitar WEBP e corrigir requisito) |
| ND-11 | Reconciliação de arquivos órfãos no startup | `Back/src/services/progressService.js:247-262`; `Back/src/server.js:117-121`; `Back/src/config/storage.js:19-24`; `Back/tests/integration/qualityFlows.test.js:173-190` | Limpar `*.part` e arquivos sem registro no banco no startup; evidência agora é BLOB | Teste com arquivos sintéticos passa; sem `DATA_DIR` em produção, `ensureStorage()` retorna sem criar diretórios e a rotina é **no-op** | OBSOLETA | `Back/docs/diagnostic-content-contract.md` / README como **legado mantido** — **PENDENTE**; não remover |
| ND-12 | Rate limiting global em `/api` | `Back/src/server.js:12-13,44-49` | 100 requisições por IP em 15 min, com mensagem padronizada | 429 após o limite; `/health` e `/api-docs` fora do escopo; sem teste automatizado | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (novo RNF de segurança) — **PENDENTE** |
| ND-13 | Allowlist de CORS | `Back/src/server.js:20-40`; `Front/public/script/api.js:1-4` | Aceitar `localhost:\d+`, `127.0.0.1:\d+`, `*.onrender.com` e `FRONTEND_URL`; `credentials:true` | Origem externa recebe erro de CORS; regex ampla para subdomínios Render (risco registrado) | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (novo RNF) — **PENDENTE** |
| ND-14 | Tratamento seguro de erros diagnósticos | `Back/src/middlewares/errorHandler.js:1-34`; `Back/docs/diagnostic-content-contract.md:71-73`; `Back/tests/integration/diagnosticStability.test.js:207-210,229-231` | Códigos `DIAGNOSTIC_CONTENT_*`/`DIAGNOSTIC_DRAFT_*` geram mensagem segura, sem path/stack ao cliente | 503 legível; corpo sem `diagnosticService`, path ou stack | INTENCIONAL | `Back/docs/diagnostic-content-contract.md` (já descrito tecnicamente) + matriz PB-11 — **PENDENTE** como requisito |

### 3.2 IDs ND-16 a ND-31 (propostos pelo A05, confirmados no código atual)

| ID | Funcionalidade | Evidência (`arquivo:linha`) | Regra de negócio | Critério de aceitação | Status | Destino canônico |
|---|---|---|---|---|---|---|
| ND-16 | **`GET /api/progress/certificado`** (consulta do certificado emitido — A02 ND-09) | `Back/src/routes/progressRoutes.js:158-170`; `Back/src/controllers/progressController.js:120-127`; `Back/src/services/progressService.js:237-245`; `Back/src/models/progressModel.js:145-160`; `Front/public/script/api.js:105`; `Back/tests/integration/qualityFlows.test.js:415-424` | Endpoint **somente consulta**: não gera código nem grava registro; sem certificado responde `200` com `dados: null` | (a) existente → `200` `{codigo,cargaHoraria,dataEmissao}`; (b) inexistente → `200`, `dados:null`; (c) sem JWT → `401`; (d) mesmo código do `POST /emitir` | INTENCIONAL | `Docs/API_Documentation.md` (seção `/progress`) + Swagger — **PENDENTE** no documento humano ( Swagger já anotado, ver ND-32); ressalva B8: JSDoc ainda anuncia 404 para o `GET` |
| ND-17 | **Emissão idempotente de certificado** (A02 ND-10) | `Back/src/controllers/progressController.js:108-118`; `Back/src/services/progressService.js:186-235,330-348`; `Back/src/config/database.js:275-278`; `Back/tests/integration/qualityFlows.test.js:444-457,459-471` | Primeira emissão válida → `201`/`jaEmitido:false`; seguintes → `200`/`jaEmitido:true`, preservando código/carga/data. Código `^TM-<id>-[0-9A-F]{12}$` por `crypto.randomBytes(6)`; `UNIQUE(usuario_id)` + transação + `isCertificateRaceError` cobrem a corrida | Todos os módulos a 100% (intro por `onboarding_concluido`, `progressService.js:197-206`); 2ª chamada não cria registro; `Promise.all` devolve `[200,201]` com o mesmo código e 1 linha | INTENCIONAL | `Docs/API_Documentation.md` (revisar item 11: 201/200 + `jaEmitido`) + `Docs/Elicitacao_Requisitos.md` (RF15) + matriz — **PENDENTE** |
| ND-18 | Tela de certificado com estados bloqueado/disponível e reemissão (A02 ND-11) | `Front/public/script/certificado.js:24-117`; `Front/public/script/api.js:105-109`; `Front/tests/dom.test.js:142-157` | "Bloqueado" com contagem de módulos quando <100%; "disponível" com código/carga e botão "Emitir"/"Reemitir"; estados de carregamento/erro com `aria-live` | Renderização distinta; botão desabilitado durante emissão e reabilitado em erro; 401/404 mapeados para `null`, 500/503 relançados; dado do servidor via `textContent`/`replaceChildren` (`certificado.js:58-67`) | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RF15) — **PENDENTE** |
| ND-19 | Helper global `tmEscapeHtml` + **escape fail-closed** (A02 ND-12) | `Front/public/script/api.js:6-10`; wrappers em `certificado.js:2-7`, `aula.js:11-18`, `dashboard.js:8-13`, `pre-teste.js:2-7`, `praticas.js:3-8`; aplicado em `aula.js:300,302,308`, `dashboard.js:213,504,510`, `pre-teste.js:108`, `certificado.js:50`; testes `Front/tests/dom.test.js:142-177,289-326` | Nenhum dado da API ou do armazenamento local pode ser interpolado cru em `innerHTML`; se `window.tmEscapeHtml` não é função, a renderização **aborta** (`Error`) — sem fallback de identidade | `& < > " '` convertidos em entidades; helper disponível antes dos consumidores; com helper removido, payload hostil não cria `<img>`/`<script>` (teste **i**); com helper presente, payload aparece como texto (teste **j**) | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (novo RNF de sanitização) + checklist de segurança — **PENDENTE** como requisito (código e testes já registrados) |
| ND-20 | Player `<video>` real na sala de aula + **validação de URL** (resolve P-11/D-06) | `Front/public/script/aula.js:101-132` (`new URL()` em `:109`, allowlist em `:110`, fallback em `:125-131`); `Front/public/aula.html:94`; `Front/public/style.css:1942`; teste `Front/tests/dom.test.js` (g) | Se `aula.url_video` for URL **absoluta** `http:`/`https:`, exibir `<video controls preload="metadata">` com `aria-label`; qualquer outro valor (vazio, relativo, `javascript:`, malformado) exibe `<p class="video-unavailable">` visível, sem `src` | `javascript:` não gera `<video>` e `https:` gera com `src` correto (teste **g**); "concluir vídeo" funciona independentemente da reprodução; **12/12 aulas do dump seguem sem URL** (pendência de conteúdo) | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RF06) + `04_FUNCIONALIDADES_PENDENTES.md` (P-11) e `03_DIVERGENCIAS_IMPLEMENTACAO.md` (D-06) — **PENDENTE** registrar o desfecho nos documentos canônicos |
| ND-21 | Resumo da aula renderizado como texto seguro | `Front/public/script/aula.js:134-140` | Resumo tratado como texto puro; HTML no conteúdo do banco não é interpretado | `replaceChildren()` + `textContent`; marcação `<h3>/<p>` do dump aparece como texto | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RF06/RF07) — **PENDENTE** |
| ND-22 | Persistência das etapas da aula — **chaves por usuário** (REM-38) | `Front/public/script/aula.js:143-190` (`getAulaUserId():143-151`, legada `:153-155`, escopada `:159-162`, leitura `:164-186`, escrita `:189`), `:307` | Etapas vídeo/resumo/quiz memorizadas em `tm_aula_<userId>_<aulaId>_<etapa>_done`; escrita **somente** na chave escopada; chave legada `tm_aula_<aulaId>_<etapa>_done` lida apenas na migração suave (nunca apagada/reescrita); aula concluída no backend sobrepõe o estado local | Recarregar preserva etapas; `status==='concluido'` marca as três; falha de `localStorage` degrada sem quebrar; nenhum estado de outro usuário é sobrescrito | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RF07) — **PENDENTE** (registro local, sem persistência servidor) |
| ND-23 | Modal do quiz acessível (foco, `Esc`, `role=dialog`, `closeQuizModal`) | `Front/public/script/aula.js:178-226,251-281,364`; `Front/public/style.css:1983-1999` | Ao abrir, foco no primeiro focável; `Tab`/`Shift+Tab` presos ao diálogo; `Esc` fecha; foco retorna ao elemento anterior | `role="dialog"`, `aria-modal="true"`, `aria-label`; `closeQuizModal()` limpa handler, restaura `overflow` e foco; rádios ocultos continuam focáveis; `aria-labelledby` no grupamento | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (acessibilidade) + matriz PB-02 — **PENDENTE**; trap real depende de navegador (jsdom não prova) |
| ND-24 | Sidebar gerada por JS com toggle responsivo (A02 ND-16, parte 1) | `Front/public/script/sidebar.js:52-60,87-177`; `Front/public/home.html:189-191` | Navegação injetada quando ausente, link ativo por `aria-current`, aberta/fechada por botão, overlay, clique em link ou `Esc`; cobertura real: home, aula, certificado (DEC-05 revisada) | `injectSidebarMarkup()` não duplica; `aria-controls` aponta para o `id` efetivo; `aria-expanded` acompanha `classList`; overlay e `Esc` fecham | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RNF05/acessibilidade) — **PENDENTE**; B1 pendente em `certificado.html:26` |
| ND-25 | Hidratação dinâmica do cabeçalho do dashboard | `Front/public/script/sidebar.js:41-53`; `Front/public/home.html:27-36` | Saudação e avatar exibem o nome da sessão; placeholders estáticos são preenchidos; **não** sobrescreve `<h1>` que não começa com "Olá" nem tem `data-greeting` | Com `user.nome` → "Olá, <primeiro nome>!" e inicial do avatar; sem nome, placeholder preservado; `<h1>` da aula sobrevive (teste `dom.test.js:204-226`) | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` — **PENDENTE** |
| ND-26 | Gate de pré-teste na conclusão da introdução (front **e** backend; A02 ND-15) | `Front/public/script/introducao.js:24-35,64-87`; `Back/src/controllers/authController.js:48-72`; `Back/tests/integration/authFlows.test.js`; `render.yaml:14-15` | `PATCH /auth/onboarding` exige diagnóstico concluído; 404 antes do gate, 403 `DIAGNOSTIC_REQUIRED`, guarda pós-update; padrão seguro = exigir quando a flag ausente | Sem pré-teste → 403 com `code`; com `status='completed'` → 200; flag desligada explicitamente → 200; quem já concluiu não é bloqueado | INTENCIONAL | `Docs/API_Documentation.md:129-131` (**contradiz** a implementação — correção obrigatória) + RF03/PB-08 — **PENDENTE**; ressalva M2: flag `=== 'true'` no back vs gate incondicional no front |
| ND-27 | Falha fechada (e fail-fast) sem `JWT_SECRET` | `Back/src/middlewares/authMiddleware.js:9-14`; `Back/src/server.js:102-108`; `Back/tests/integration/authFlows.test.js:140-151,249-262`; `render.yaml` (`generateValue`) | Config crítica ausente → `503` sem processar token nem consultar banco; em produção, `CRITICAL` + `process.exit(1)` | Log `CRITICAL`; resposta `503` com mensagem de suporte; teste restaura a variável; `/health` expõe `autenticacaoDisponivel` | INTENCIONAL | `Docs/API_Documentation.md` + `Docs/Elicitacao_Requisitos.md` (RNF04) + PB-11 — **PENDENTE** no contrato público |
| ND-28 | Projeção pública de opções sem o gabarito `correta` | `Back/src/models/contentModel.js:66-78`; `Back/src/models/progressModel.js:65-72`; `Back/tests/integration/contentFlows.test.js:172-174`; `Back/src/services/diagnosticService.js:175` | Projeção pública contém só `id`, `questoes_id`, `texto`, `ordem`; `correta` é usado apenas na correção interna | `not.toHaveProperty('correta')` e comparação das chaves exatas; verificação server-side mantida | INTENCIONAL | `Docs/API_Documentation.md` + RF08/PB-11 — **PENDENTE** |
| ND-29 | Quality gates de CI (audit de produção + syntax check + limiares) | `.github/workflows/backend-tests.yml:28-66`; `Back/jest.config.js:9-27` | Push/PR em branches protegidas executa cobertura, `npm audit --omit=dev --audit-level=high` explícito por pacote e `node --check` do front | Steps com `working-directory` explícitos (Back/Front/raiz); 8/8 limiares; **ressalva:** 12 vulnerabilidades transitivas em dev do Front (M7) fora do gate | INTENCIONAL | `Back/docs/` / política de CI do repositório — **PENDENTE** registro da exceção de supply-chain |
| ND-30 | Dark mode migrado para a raiz `html.dark` (A02 ND-16, parte 2) | `Front/public/style.css:1324-1335,2936-2987`; `Front/public/script/sidebar.js:261-276`; `Front/public/script/theme.js`; `Front/public/404.html` | Tema aplicado ao `<html>` para cobrir raiz e portais; preferência em `localStorage.theme` sincronizada por evento `storage`; `--bg-soft` e overrides para ilhas claras; `404.html` carrega `theme.js` no `<head>` | `html.dark` nos seletores; `applyTheme()` no load/change; nenhum toggle residual em `document.body` | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RNF de tema/contraste) — **PENDENTE**; validação visual/homologação humana pendente |
| ND-31 | Configuração de deploy sem disco e com banco de pré-teste aprovado | `render.yaml` (sem `disk`/`DATA_DIR`; `DIAGNOSTIC_QUESTIONS_FILE=docs/diagnostic-questions.json`); `Back/src/config/storage.js:19-24`; `Back/docs/diagnostic-questions.json:234-236` | Em produção, evidências vivem no BLOB; Render não monta disco; banco `approved` v1.0 obrigatório; rascunho 0.1 proibido em produção | `render.yaml` sem disco; `ensureStorage()` não cria diretórios; artefato lido com `STATUS=approved VERSION=1.0` | INTENCIONAL | `Back/docs/diagnostic-content-contract.md` + `README` de deploy — **PENDENTE** (política de promoção de versão, R-09) |

### 3.3 IDs ND-32 a ND-40 — funcionalidades criadas na própria esteira

| ID | Funcionalidade | Evidência (`arquivo:linha`) | Regra de negócio | Critério de aceitação | Status | Destino canônico |
|---|---|---|---|---|---|---|
| ND-32 | **Swagger anotado — especificação com 17 paths** (REM-18) | `Back/src/config/swagger.js:33-40` (glob derivado de `__dirname`, barras `/`); blocos `@openapi` em `Back/src/routes/{authRoutes,contentRoutes,diagnosticRoutes,progressRoutes}.js` (ex.: `progressRoutes.js:15,30,139,157`); `AGENTE_03_DIVERGENCIAS.md:352-353` | Toda rota pública deve ter JSDoc OpenAPI com `security` e respostas 401/403/503 onde aplicável; `/api-docs` reflete o contrato real, inclusive certificado e foto | `specs.paths` não vazio, 17 paths listados; verificado com cwd `Back/` **e** na raiz; ressalva B8: `GET /certificado` ainda declara 404 no JSDoc | INTENCIONAL | `Docs/API_Documentation.md` (contrato humano) + Swagger (`/api-docs`) — Swagger **JÁ REGISTRADO**; documento humano **PENDENTE** |
| ND-33 | Token assinado de conta removida → `401` (REM-08) | `Back/src/middlewares/authMiddleware.js:9,30-41`; `Back/tests/integration/authFlows.test.js` (teste de remoção/restauração de usuário) | Assinatura/expiração não bastam: após `jwt.verify`, consultar `userModel.findById(decoded.id)`; sem usuário → 401 controlada; falha de banco → 503 controlada; sem `JWT_SECRET`, **nenhuma** consulta ao banco | Token órfão recebe 401 com mensagem `SESSAO_INATIVA`; token válido continua `req.user`; teste remove e restaura usuário + progresso | INTENCIONAL | `Docs/API_Documentation.md` (401 de conta inativa) + `Docs/Elicitacao_Requisitos.md` (segurança) — **PENDENTE** |
| ND-34 | `code` serializado no corpo da resposta de erro | `Back/src/middlewares/errorHandler.js:26-33`; `Back/tests/integration/authFlows.test.js` (`response.body.code === 'DIAGNOSTIC_REQUIRED'`) | O cliente precisa discriminar erros controlados; serializar somente `code`, mantendo mensagens seguras e **nunca** `stack`, mesmo em 5xx | Corpo com `code` quando presente; corpo sem `diagnosticService`, path ou stack; mensagens do mapa `SAFE_DIAGNOSTIC_MESSAGES` preservadas | INTENCIONAL | `Docs/API_Documentation.md` (tabela de códigos) + `Back/docs/diagnostic-content-contract.md` — **PENDENTE** |
| ND-35 | **Deep links `?panel=conquistas` / `?view=result` via `URLSearchParams`** (REM-11/D-38) | `Front/public/script/dashboard.js:54-61,149`; `Front/public/script/pre-teste.js:32-42`; `Front/public/script/aula.js:47`; `Front/tests/dom.test.js` (teste **h**) | Parâmetros de URL abrem o painel/resultado corretos reutilizando `showPanel()` do carrossel; atributos inline `onclick` substituídos por `data-storage-key`/`data-item-id` + listener; `mod.cor` validado por `corSegura()` (allowlist `#hex`/`var(--…)`) | `?panel=conquistas` ativa o 2º painel (`aria-hidden` do 1º = `true`); `?view=result` mostra a revisão somente se a seção existir; nenhum `item.id` interpolado em `onclick` | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (navegação/acessibilidade) + matriz D-38 — **PENDENTE** |
| ND-36 | 409 de divergência de versão preservado na revisão do pré-teste | `Back/src/services/diagnosticService.js:158-163` (`if (code === 'DIAGNOSTIC_CONTENT_VERSION_MISMATCH') return false;`), `:213`; `Back/tests/integration/diagnosticStability.test.js:377-409` | Divergência de versão é conflito de estado (409), **não** erro de configuração; nunca devolver questões da versão nova com respostas da antiga | Tentativa `completed` em `v1-old` + banco `v2-new` → 409 com `code`, sem path/versões/stack, linha inalterada; REM-09 preservado para os demais códigos | INTENCIONAL | `Docs/API_Documentation.md` (409) + `Back/docs/diagnostic-content-contract.md` — **PENDENTE** |
| ND-37 | Revisão de tentativa concluída com banco indisponível/invalidado → 200 + aviso seguro (REM-09) | `Back/src/services/diagnosticService.js` (`getForUser`, caminho `completed`); `Back/tests/integration/diagnosticStability.test.js:338`; `Front/public/script/pre-teste.js:121`; `AGENTE_11_VALIDACAO_FINAL.md:145` | Quem já concluiu não é bloqueado por configuração ausente/inválida do banco: devolve `questions: []` + `bancoIndisponivel`/aviso sem path/stack; usuário novo recebe 503 legível e nenhuma tentativa é criada | 200 + `diagnostic_review_bank_unavailable` no log/teste; tela exibe "Suas respostas não estão disponíveis no momento."; 503 legível para usuário novo | INTENCIONAL | `Docs/API_Documentation.md` + `Back/docs/diagnostic-content-contract.md` — **PENDENTE** |
| ND-38 | Cabeçalho sem dados de usuário fixos (A1-N) | `Front/public/certificado.html:34,36`; `Front/public/home.html:34,36`; `Front/public/aula.html:31,33`; `Front/public/script/sidebar.js:41-53`; `Front/tests/dom.test.js:179-202,204-226` | Placeholders de nome/avatar começam vazios e são preenchidos em runtime pelo usuário autenticado; nenhum nome ("Matheus") ou inicial fixa no HTML | Teste com "Ana Souza"/"A" passa; `<h1>Sala de Aula</h1>` preservado; grep não encontra nomes fixos nos HTMLs | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (hidratação de sessão) — **PENDENTE** |
| ND-39 | Denominadores de aulas/práticas calculados pela API | `Front/public/home.html:79,91` (`.stat-of` esvaziados); `Front/public/script/dashboard.js:283-289`; `AGENTE_04_IMPLEMENTACAO.md:290-291` | Números "de 14"/"de 16" (divergentes do dump: 12 aulas, 9 práticas) foram removidos; `renderStats()` preenche com os totais reais | Sem numeração fixa no HTML; com API disponível exibe `de ${totalAulas}` / `de ${totalPraticas}`; se a API falhar, o cartão mostra "0" sem denominador (degradação visual registrada, B9) | INTENCIONAL | `Docs/Elicitacao_Requisitos.md` (RF04) — **PENDENTE** |
| ND-40 | **CI com suíte DOM jsdom** (`Front/tests/dom.test.js`, scripts reais) | `Front/package.json` (`"test": "node --test tests/dom.test.js"`); `Front/package-lock.json` (`jsdom@24.1.3`); `Front/tests/dom.test.js` (testes a–j); `.github/workflows/backend-tests.yml:25-27,57-59` | Testes de comportamento de interface com HTML real e scripts de produção; stubs **apenas** de infraestrutura (URL, `localStorage`, `fetch`, `alert`); `npm ci --prefix Front` + `npm test --prefix Front` no CI | 10/10 testes aprovados (A11); `node --check` 12/12; payloads hostis em certificado/práticas/quiz viram texto; **limite honesto:** trap de `Tab` depende de `offsetParent` (sempre `null` no jsdom) e não é provado aqui; 12 vulnerabilidades `moderate+` em devDependencies (M7) | INTENCIONAL | Política de CI/QA do repositório + `analise/matrizes/README.md` (seção de evidências) — harness **JÁ REGISTRADO**; política de exceção e evidências de navegador real **PENDENTES** |

---

## 4. Onde a documentação canônica ainda precisa ser escrita (registro honesto)

**Estado real nesta onda: a documentação canônica NÃO foi atualizada.** Este arquivo é um inventário de consolidação; `Docs/`, as matrizes e os nove relatórios de `analise/auditoria_implementacao/` permanecem congelados, conforme `00_ORQUESTRACAO.md` ("os nove arquivos ... permanecem congelados como evidência histórica"). Os destinos abaixo são **propostas**, não alterações já aplicadas.

| Destino oficial | Ajuste necessário | IDs relacionados | Estado |
|---|---|---|---|
| `Docs/API_Documentation.md` | Incluir `GET /progress/certificado` (200 dados/`null`, 401); revisar emissão para 201/200 + `jaEmitido`; documentar `GET /evidencias/:token/foto`; 503 por `JWT_SECRET`; 401 de conta removida; `code` no corpo; 409 de versão; REM-09; **corrigir `:129-131`** (onboarding sem pré-teste — contradiz implementação e Blueprint); corrigir o 404 anunciado no JSDoc do `GET /certificado` (B8) | ND-01, ND-16, ND-17, ND-26, ND-27, ND-28, ND-32, ND-33, ND-34, ND-36, ND-37 | **PENDENTE** ( Swagger já anotado; texto humano não) |
| `Docs/Elicitacao_Requisitos.md` | RF03 (gate front+back), RF04 (stats dinâmicos), RF06 (player com validação de URL), RF07 (etapas escopadas por usuário), RF15 (consulta/reemissão e idempotência); novos RFs de acessibilidade (carrossel/`aria-live`, modal com foco preso, sidebar, deep links, hidratação); novos RNFs para escape fail-closed, rate limit, CORS, `X-Request-Id`, WEBP + magic bytes, theme, quality gates, jsdom | ND-02, ND-03, ND-04, ND-05, ND-06, ND-09, ND-10, ND-12, ND-13, ND-17, ND-18, ND-19, ND-20, ND-21, ND-22, ND-23, ND-24, ND-25, ND-26, ND-29, ND-30, ND-35, ND-38, ND-39, ND-40 | **PENDENTE** |
| `analise/matrizes/Matriz_Consolidada_de_Problemas.md` | PB-07 (UEQ-S V2 sem coleta), PB-08 (escopo real do gate), PB-11 (503/gabarito/409), novo registro para emissão idempotente e concorrência; registrar P-11/D-06 como "resolvido em código, pendente de URL de conteúdo" | ND-02, ND-07, ND-17, ND-20, ND-27, ND-28, ND-36 | **PENDENTE** (auditoria original não pode ser editada) |
| `analise/matrizes/README.md` | Criar a seção recomendada **"Funcionalidades implementadas fora das matrizes"** com os 39 IDs estáveis, statuses, regras e aceites deste arquivo — eliminando a dependência de menções incidentais em evidências de PBs | Todos | **PENDENTE** |
| `Back/docs/diagnostic-content-contract.md` | Registrar banco `approved` v1.0 sem disco, rascunho 0.1 restrito a dev, política de promoção de versão (R-09), 409 preservado, REM-09 e legado ND-11 | ND-11, ND-14, ND-31, ND-34, ND-36, ND-37 | **PENDENTE** |
| `Back/src/routes/*.js` (`/api-docs`) e `Docs/API_Documentation.md` | JSDoc OpenAPI já cobre 17 paths; falta sincronizar o contrato humano e o 404 divergente do `GET /certificado` | ND-01, ND-16, ND-17, ND-32 | **PARCIAL**: Swagger JÁ REGISTRADO, documento humano pendente |
| `.github/workflows/backend-tests.yml` / política de CI | Steps explícitos de auditoria por pacote, gate da raiz, DOM tests e syntax check já versionados; falta registrar exceção de supply-chain das devDependencies do Front (M7) e anexar log de execução do GitHub Actions | ND-29, ND-40 | **PARCIAL**: config JÁ REGISTRADA; política e execução remota pendentes |
| `Front/tests/dom.test.js`, `Back/tests/integration/*.test.js` | Evidências versionadas de escape fail-closed, player, certificado, gate, 409 e REM-09 já existem; faltam cenários M10(a–d), instrumentação de `progressService`/`progressModel` (M6) e prova real de trap de teclado/tema/sidebar página a página | ND-16, ND-17, ND-19, ND-20, ND-23, ND-26, ND-35, ND-36, ND-40 | **PARCIAL**: testes JÁ REGISTRADOS; lacunas pendentes |

**Itens que dependem de decisão/validação humana e não devem ser "documentados como concluídos":** deploy limpo no Render, Lighthouse/contraste, leitor de tela e teclado real, participantes/coletas V2, oráculo e limite de tentativas do quiz, meta QH V2 (DEC-06), PWA/ícones (DEC-08) e aceite de sidebar em autenticação/landing (DEC-05). Nenhum número foi inventado.

---

## 5. Ressalvas abertas (sempre que não implicarem remoção)

| Ref. | Ressalva | Situação após a esteira |
|---|---|---|
| R-01 | Escape HTML incompleto no certificado | **FECHADO** — `certificado.js:58-67` usa `textContent`/`replaceChildren`; teste jsdom com payload hostil (ND-19) |
| R-02 | Contrato de onboarding × pré-teste | **PARCIAL** — gate existe no front e no back (ND-26), mas `Docs/API_Documentation.md:131` segue contradizendo e a semântica da flag diverge (M2) |
| R-03 | Múltiplas fontes de progresso da aula | **PARCIAL** — chaves agora escopadas por usuário (ND-22); `sessionStorage` legado e `TOTAL_AULAS=14` em `sidebar.js` seguem sem unificação |
| R-04 | Disponibilidade do certificado no front ≠ backend | **FECHADO** — front consome `GET /certificado` e regras alinhadas (ND-16/17/18) |
| R-05 | Catálogo de conquistas duplicado (front × back) | **ABERTO** — fallback em `dashboard.js:96-100` com descrição divergente (D-35) |
| R-06 | Rotas ausentes do contrato público | **PARCIAL** — Swagger com 17 paths (ND-32), `Docs/API_Documentation.md` pendente |
| R-07 | Ausência de testes front e de corrida na emissão | **PARCIAL** — jsdom 10/10 e concorrência com `Promise.all` versionados; M6 (instrumentação) e M10 (lacunas) abertos |
| R-08 | Rotina de órfãos inócua em produção | **MANTIDA** — ND-11 classificada OBSOLETA, sem remoção |
| R-09 | Política de versão do banco aprovado | **ABERTO** — `render.yaml` fixa v1.0, mas sem procedimento de promoção documentado |
| R-10 | `npm audit` pode bloquear CI | **PARCIAL** — steps explícitos por pacote; exceção de dev do Front (M7) pendente |
| M1 / A12 | 409 engolido na revisão do pré-teste | **FECHADO** — ND-36 com teste que falharia se revertido |
| B8 | JSDoc do `GET /certificado` anuncia 404, controller responde 200 `null` | **ABERTO** — documental, sem impacto funcional |
| M4 / M7 / M9 / B1–B9 | Concorrência em Turso, dependências de dev, `isIntroModule` duplicado, `aria-controls`, modal não fechado, tipos de `dataEmissao`, `.stat-of` sem fallback etc. | **ABERTAS** — registradas em `AGENTE_10_CODE_REVIEW_FINAL.md` e `AGENTE_11_VALIDACAO_FINAL.md`; nenhuma funcionalidade foi removida por elas |

---

## 6. Resultado da consolidação

- **39 itens únicos** no inventário final (IDs estáveis ND-01..ND-14 e ND-16..ND-40; **ND-15 aposentado** e fundido em ND-04).
- **Status:** 37 **INTENCIONAIS**, 1 **EXPERIMENTAL** (ND-07), 1 **OBSOLETA** (ND-11). O status **DUPLICADA** foi aplicado a 11 identificadores redundantes reconciliados no §2 (o ND-15 original + os 10 IDs "novos" do AGENTE 02), nenhum deles gerou linha adicional no inventário.
- **Cobertura das numerações:** 15 IDs da auditoria original + 18 do AGENTE 02 + 31 do AGENTE 05 + 9 novos da esteira = **73 menções de ID** mapeadas para **39 funcionalidades únicas**, sem duplicatas e sem perda de critério de aceitação.
- **As oito funcionalidades solicitadas estão presentes com ID estável:** `GET /api/progress/certificado` (ND-16), emissão idempotente (ND-17), `tmEscapeHtml` fail-closed (ND-19), `URLSearchParams` no dashboard (ND-35), validação de URL do player (ND-20), chaves de etapa por usuário (ND-22), Swagger anotado (ND-32) e CI com jsdom (ND-40).
- **Nenhuma funcionalidade foi removida**; `OBSOLETA` e `EXPERIMENTAL` indicam apenas estado de uso, não exclusão.
- **Nenhum código, teste, configuração, Swagger, matriz, documento de `Docs/` ou relatório de auditoria original foi alterado.** Este arquivo é o único escrito por esta onda.
