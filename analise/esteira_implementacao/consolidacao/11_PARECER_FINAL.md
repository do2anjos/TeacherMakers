# 11 — Parecer Final Independente (consolidação da ONDA 7)

**Data:** 28/11/2026 · **Agente:** A11, em sessão nova · **Escrita restrita:** somente este arquivo.
**Raiz:** `C:\Users\Matheus Pinheiro\OneDrive - Am Tech\Área de Trabalho\TeacherMakers`
**HEAD confirmado por leitura nesta sessão:** `9ff22eb96f0857865df0d4a7d7a46ba0a6942162` · `git status --porcelain` = **43 entradas** (39 ` M` + 4 `??`) · **0 commits**.

**Fontes lidas integralmente:** `agentes/AGENTE_11_VALIDACAO_FINAL.md` (v final, revalidação), `agentes/AGENTE_10_CODE_REVIEW_FINAL.md`, `agentes/AGENTE_12_CORRECAO_FINAL.md`, `evidencias/VALIDACAO_FINAL.txt`, `consolidacao/01_DIAGNOSTICO_ATUALIZADO.md`, `consolidacao/02_MATRIZ_RASTREABILIDADE_ATUALIZADA.md`, `consolidacao/03_DIVERGENCIAS_ATUALIZADAS.md`, `consolidacao/04_FUNCIONALIDADES_PENDENTES_ATUALIZADAS.md`, `consolidacao/05_FUNCIONALIDADES_DOCUMENTADAS.md`. **Não localizado:** `consolidacao/06_EVIDENCIAS_TECNICAS_ATUALIZADAS.md` (glob `**/06_EVIDENCIAS_TECNICAS_ATUALIZADAS.md` → nenhum arquivo); portanto não é citado como fonte e nenhum dado seu é suposto.

**Metodologia:** confrontação dos pareceres com os logs versionados e com as tabelas consolidadas; nenhum número abaixo foi estimado. Nenhum código, teste, configuração, workflow ou arquivo de `analise/auditoria_implementacao/**` foi alterado; nenhum commit/push/reset/checkout foi executado.

> **Convenção importante:** "invalidado" é usado aqui no sentido de *alegação histórica que não se sustenta no estado final*. Nas tabelas formais de consolidação, a coluna **INVALIDADO** permanece **0** (F-01..F-20 e D-01..D-40): as correções eliminaram defeitos, não negaram a auditoria. As duas afirmações são compatíveis e não se confundem.

---

## 1. O que foi efetivamente implementado

| Entrega | Evidência de código/configuração | Evidência de execução |
|---|---|---|
| Gate server-side do pré-teste | `authController.js:62-68` (403 `DIAGNOSTIC_REQUIRED`, 404 antes do gate, guarda pós-update); `contentService.js:7,21-27`; `render.yaml:14-15` | `authFlows.test.js:160-215` (403/`code`, flag `'false'` → 200, concluído → 200); `contentFlows.test.js:99`; `qualityFlows.test.js:331-368` |
| Certificado dinâmico, idempotente e concorrente | `progressService.js:186-235` (intro por onboarding em `:197-206`, `crypto.randomBytes` em `:214`, `withTransaction`/`isCertificateRaceError` em `:217-234`/`:341-348`); `progressModel.js:145-160`; `certificado.js:57-67` (`textContent`) | `qualityFlows.test.js:444-478` — 201 sem `UPDATE` manual, regex `^TM-<id>-[0-9A-F]{12}$`, `Promise.all` → `[200,201]`, mesmo código, 1 linha; `dom.test.js:142-157` |
| Escape fail-closed nos sinks do front | `api.js:8-10`; `aula.js:11-18,300,302,308`; `certificado.js:2-8,57-67`; `praticas.js:3-18,107-133`; `dashboard.js:8-22,213,504,510,522`; `pre-teste.js:1-7,108-121` — **20 sinks** remapeados (A11 §3) | `dom.test.js:112-177` (a–d), `:289-326` (i/j) |
| Quiz acessível no código | `aula.js:222-270` (`role=dialog`, `aria-modal`, foco inicial, focus trap, `Escape`, restauração), `:278-320`; `style.css:2012-2019` (radio focável) | `dom.test.js:289-326`; **sem** prova em navegador/leitor de tela |
| Sidebar, hidratação e `<h1>` preservado | `sidebar.js:48-53,117,160`; chamadas em `home.html:192`, `aula.html:171`, `certificado.html:91`; `aula.html:24` (`<h1>`), `:70` (`<h2>`) | `dom.test.js:127-138 (b)`, `:179-202 (e)`, `:204-226 (f)`, `:243-260 (h)` |
| Dark mode migrado para `html.dark` | `theme.js:1-5`; `style.css:23,1331-1351,2960+`; `sidebar.js:260-274`; `404.html:14`; grep `body.dark` = 0 | verificação estática; experimento ad hoc **não versionado** |
| Player com validação de URL | `aula.js:101-132` (`new URL()` + allowlist `http(s):`, fallback `video-unavailable`) | `dom.test.js:228 (g)` |
| Persistência escopada das etapas | `aula.js:145-190` (chave `tm_aula_<userId>_<aulaId>_<etapa>_done`, migração suave da legada) | sem teste versionado; experimento ad hoc |
| Swagger com 17 paths | `swagger.js:33-37` (glob derivado de `__dirname`); `@openapi` nas 4 rotas | `authFlows.test.js:296-304`; A10 §5 e A11 §5 confirmam 17 paths |
| Scripts utilitários | `updateSummaries.js:134-165` (coluna real `descricao`, `--dry-run`/`--force`, anti-sobrescrita); `migrateUploads.js:14-16,33` | `evidencias/SCRIPTS_DRYRUN.txt`; A10 §5 |
| CI com Back + Front + auditoria explícita | `.github/workflows/backend-tests.yml:24-66` — 10 steps (parse `js-yaml`), `working-directory` explícito em Back/Front, root-check, `npm test --prefix Front`, `node --check` | execuções locais reprodutadas; **GitHub Actions não executado nesta máquina** |
| 409 de divergência preservado | `diagnosticService.js:158-163` exclui `DIAGNOSTIC_CONTENT_VERSION_MISMATCH` do `isKnownConfigurationError()`; `:209-213` relança | `diagnosticStability.test.js:377-409` (409 + `code`, sem path/stack, linha inalterada); REM-09 em `:338` preservado |

**Síntese transversal (A04 §2):** 11 entregas listadas acima; em termos de status final, **9 de 24 funcionalidades pendentes** estão CONCLUÍDO E VALIDADO (P-01, P-02, P-04, P-07, P-10, P-17, P-18, P-21, P-24), 7 PARCIAIS, 3 NÃO IMPLEMENTADAS, 4 BLOQUEADAS e 1 dependente de validação humana.

---

## 2. O que foi corrigido

- **4/4 P0** (A11 §3; consolidado 01 §4): P0-1 gabarito (`contentModel.js:71` projeta `id, questoes_id, texto, ordem`; `diagnosticService.js:175` projeta só `id, prompt, options`), P0-2 `JWT_SECRET` (`authMiddleware.js:11-13` → 503 antes do BD; `server.js:105-107` → `CRITICAL` + `process.exit(1)`; `authService.js:46-51`), P0-3 Blueprint (`render.yaml:8,14-17`; artefato `approved`/v1.0/10 questões), P0-4 XSS sem exceção (20 sinks, fail-closed em `aula.js`).
- **3/3 bloqueios do handoff A10/A11** (A12 §1/§3, revalidados por A11 §2): fail-open de `aula.js`, `versionMismatch` engolido, auditoria de CI vácua.
- **11 achados F-01..F-20** passaram a RESOLVIDO (F-01, F-02, F-04, F-05, F-06, F-07, F-08, F-09, F-15, F-16, F-17); 3 passaram a PARCIAL (F-03, F-18, F-19); 6 permanecem (F-10..F-14, F-20). **0 INVALIDADOS** (01 §2.1).
- **12 divergências D-01..D-40** fechadas: D-01, D-02, D-04, D-05, D-07, D-28, D-29, D-32, D-33, D-34, D-37, D-38 (03 §1). Em relação à ONDA 1 são **+7 RESOLVIDAS** (D-02, D-04, D-32, D-33, D-34, D-37, D-38); restam 6 PARCIAIS e 22 PERMANECEM.
- **5 promoções a IV** na matriz de rastreabilidade: PB-17, RF08, RF14, RF15, RNF04 (02 §4.2).
- **Cobertura e limiares:** de 93,24/84,83/97,5/95,12 (A10 §4) para **93,65/85,57/97,5/95,34**, 8/8 limiares; suíte de 77→**78** no Back e 8→**10** no Front.
- **A10 não encontrou nenhum CRÍTICO ou ALTO novo**: 0 CRÍTICO, 0 ALTO, 10 MÉDIO, 9 BAIXO (A10 §1). Os M1, M3 e M5 do A10 foram posteriormente fechados.

---

## 3. O que foi invalidado na auditoria anterior

Não se trata de invalidar evidência original — a coluna formal **INVALIDADO é 0** em 01 §2.1 e 03 §1. Trata-se de **alegações históricas que não resistem ao confronto com o working tree final**:

| Alegação histórica | Por que é falsa / insustentável | Evidência |
|---|---|---|
| **"Working tree limpo"** (PB-18 classificado `IV` na auditoria) | Falso no estado final: **43 entradas** (39 ` M` + 4 `??`). O item regrediu de `IV` para **`NI`** — é a única regressão de governança do cômputo. | 02 §1 PB-18; `git status --porcelain` reconfirmado nesta sessão; `VALIDACAO_FINAL.txt:66-72` |
| **"19/41 = 46,3%"** (`02_MATRIZ_RASTREABILIDADE.md:103`) | **Não reproduzível** a partir das próprias linhas da auditoria: deu crédito de IV a RF06 (`AI`/`IV`), RF07 (`IV`/`NI`) e RF15 (`AI`/`IV`) — contagem dupla — e subcontou PB-14 e PB-18, que são `IV` nas linhas. Com um status limitante por requisito, o número correto da auditoria é **16/41** (PB 6 + RF 8 + RNF 2). | 02 §4.3 |
| **"14/18" RESOLVIDO** (`Matriz_Consolidada_de_Problemas.md:71`) | **Escopo e critério distintos**: mede só os 18 PB e é *declaração de estado*, não medição de `IV` com teste. Inclui PB-01, PB-08, PB-10, PB-11, PB-16 e PB-17 (classificados `II`/`INV` na auditoria) e declara PB-18 resolvido quando o estado final é `NI`. Não é comparável a 20/41. | 02 §4.4 |
| **"WAL / txQueue / compensação"** em PB-01 (`Matriz_Consolidada_de_Problemas.md:42`) | Falso no código: `progressService.js:142-183` usa `db.withTransaction`, `database.js:84-101` faz `BEGIN IMMEDIATE`/`COMMIT`/`ROLLBACK` e o `catch` apenas relança. **Não há WAL, mutex/txQueue nem compensação.** Status limitante documental, inalterado. | 01 §2 F-13; 02 §1 PB-01 (`II`) |
| **"Gabarito protegido" no baseline** | Falso: `contentModel.js` fazia `SELECT * FROM opcoes` e `contentService.js` serializava `correta` em `quiz[].opcoes`; o teste antigo só verificava `texto` e não detectava o vazamento. A proteção só passou a existir com a projeção explícita e o teste `not.toHaveProperty('correta')`. | 03 §2 P0-1; 01 §2 F-01; A11 §3 P0-1 |
| **"55/55 testes", "60/60", "92,3%", "31 testes aprovados", "62 testes"** na documentação | Defasados e não reproduzíveis: o real medido é **78 Back + 10 Front = 88**, com **93,65% stmts / 85,57% branches / 95,34% lines**. | 01 §2 F-14; 03 §1 D-09, D-13, D-14; `VALIDACAO_FINAL.txt:6-38,40-53` |

---

## 4. O que foi comprovadamente resolvido

| Item | Resultado medido/revalidado |
|---|---|
| **P0 (4/4)** | Gabarito fora das APIs; 503/fail-fast sem `JWT_SECRET`; Blueprint + banco `approved` v1.0; nenhum dado da API cru em `innerHTML` — inclusive o antigo fail-open de `aula.js`. |
| **Testes** | Back **6/6 suítes, 78/78**, 0 falhas (`VALIDACAO_FINAL.txt:6-12`); Front **10/10**, 0 falhas (`:40-53`); total **88/88**. A10 §4 e A11 §1 reexecutaram de forma independente. |
| **Cobertura** | **93,65% stmts (487/520) · 85,57% branches · 97,5% funcs · 95,34% lines**, **8/8 limiares** do `jest.config.js` (`VALIDACAO_FINAL.txt:19-38`). |
| **Sintaxe** | `node --check` em 11 scripts + `dom.test.js` = **12/12 OK** (`:55-58`). |
| **Auditoria de dependências** | `npm audit --omit=dev --audit-level=high` → **0 vulnerabilidades em Back e 0 em Front**, `EXIT=0` (`:60-64`). |
| **Divergências fechadas** | **12/40** RESOLVIDAS (03 §1 contagens): D-01, D-02, D-04, D-05, D-07, D-28, D-29, D-32, D-33, D-34, D-37, D-38 — incluindo as quatro P0 e as três correções do A12. A verificação do CI é estrutural (GitHub Actions não executado localmente). |
| **Correções A12** | **3/3** fechadas; duas com testes que falhariam se revertidos (A11 §2.1/§2.2), a terceira por verificação estrutural do workflow (A11 §2.3, com ressalva explícita). |
| **Fluxos versionados** | 403 `DIAGNOSTIC_REQUIRED`; 409 sem vazar `v1-old`/`v2-new`/path/stack; certificado idempotente e concorrente; player com `javascript:` rejeitado; `<h1>`/sidebar; 17 paths de Swagger; REM-09 preservado. |

**Ressalva de lastro probatório (declarada, não omitida):** na revalidação A11 **não foram repetidos** o experimento supertest de 6 endpoints (`leak=false` em todos, feito na A11 v1) nem a auditoria da raiz; a confirmação de P0-1 é por código + suíte (`VALIDACAO_FINAL.txt:110-116`). O GitHub Actions não rodou nesta máquina (`:100-108`).

---

## 5. Regressões identificadas e corrigidas

| Regressão / achado novo | Origem | Desfecho |
|---|---|---|
| **REG-01** — `<h1>Sala de Aula</h1>` sobrescrito por `hydrateHeaderUser` | A03 ONDA 1 §4 / N-01 do A01 | **FECHADO (núcleo):** `sidebar.js:48-53` hidrata só com `data-greeting` ou prefixo "Olá"; `aula.html:24` preservado e `:70` virou `<h2>`; teste `dom.test.js:204-226`. Ressalva **B2**: `aula.js:73-76` troca o título quando a API resolve. |
| **XSS em `praticas.js` e `certificado.js`** (S-01..S-04, B-01/B-02, A10 A1/A2) | A01/A10 ONDA 1 | **FECHADO:** `praticas.js:3-18,107-133` (escape fail-closed + allowlist de URL + HTML local por identidade do objeto); `certificado.js:2-8,57-67` (`replaceChildren`/`textContent`); testes `dom.test.js:142-177`. |
| **Fail-open de escape em `aula.js`** (A11 v1: `img=true, script=true`) | A11 v1 / P0-4 | **FECHADO (A12):** `aula.js:11-18` lança erro se `window.tmEscapeHtml` não é função; três usos migrados; testes **i** (sem `<img>`/`<script>`) e **j** (payload como texto); `grep` não encontra `window.tmEscapeHtml \|\|`. |
| **`versionMismatch` engolido** (A10 M1) | A10 §2 M1 | **FECHADO (A12):** 409 chega ao cliente, sem path/stack, linha inalterada; teste `diagnosticStability.test.js:377-409`. REM-09 preservado (`200` + `questions: []` + aviso). |
| **Gate de auditoria de CI vácuo** (A10 M3) | A10 §2 M3 | **FECHADO (A12):** steps explícitos Back/Front em `.github/workflows/backend-tests.yml:38-43`, root-check em `:44-56`; parse `js-yaml` = 10 steps. Verificação estrutural; Actions remoto não executado. |
| **REG-02 / REG-03** (baseline de cobertura; "front check" só `node --check`) | A01/A03 ONDA 2 | REG-02 absorvido (8/8 limiares, sem queda); REG-03 fechado (`npm test --prefix Front` + `node --check` no CI). D-31 segue PARCIAL **apenas** pelo lint ausente. |
| **REG-05 / REG-06** (corrida e previsibilidade do código do certificado) | ONDA 2 | FECHADOS: `withTransaction` + `crypto.randomBytes`; `[200,201]`, mesmo código, 1 linha (DEC-07). |
| **REG-04** (`/uploads` efêmero após remoção do disco `/data`) | ONDA 2 | **Ressalva BAIXA preservada** — decisão correta para BLOBs, mas evidências pré-migração podem desaparecer após restart. |

---

## 6. O que ainda falta

**Documental / canônico (executável pela esteira, mas não executado):**
- `Docs/API_Documentation.md:131` contradiz o gate obrigatório; `REQUIRE_DIAGNOSTIC_PRETEST` segue sem contrato documental (D-03).
- D-09, D-13, D-14 (contagens 62/31/55/60 e 92,3%), D-15 (síntese 19 × planilha 18), D-16 (hash `DE0E9AD7…` × real `C343BA82…`), D-17..D-27 (backlog CSV, matriz de testes, critérios de aceite, UEQ-S bruto, PB-09/PB-10, Overview 2.0, inventário, README raiz, dimensão 12.7, SUS × UEQ-S, 13 links `file:///`). P-20 está **NÃO IMPLEMENTADO**: nenhum dos 12 documentos foi alterado.
- `03_CONTROLE_EXECUCAO.md:9-14,24-27` desatualizado (ONDA 2 "EM EXECUÇÃO", 3–7 "PLANEJADA").

**Técnico / qualidade (ressalvas do A10; nenhuma CRÍTICA ou ALTA):**
- **Lint:** nenhum ESLint configurado — terceiro termo da divergência D-31/P-19 permanece.
- **PWA:** `manifest.json:10-20` declara o mesmo PNG 1024×1024 como 192 e 512; **0** ocorrências de `serviceWorker` em `Front/public` (D-39/P-23/DEC-08).
- **Foco/teclado real:** B1 (`aria-controls`/`aria-expanded` do toggle em `certificado.html:26`), B2 (`<h1>` transitório), B4 (`closeQuizModal()` não chamado em `aula.js:362-379`), P-22 (`pre-teste.html:30` sem `tabindex="-1"`; `focus()` é no-op). Trap depende de `offsetParent`, sempre `null` no jsdom.
- **Gate duplo (A10 M2/M8):** sem a flag, backend libera (`authController.js:62`) e a UI bloqueia (`introducao.js:71-77`); `introducao.js:82-85` reporta 503 de configuração como "Conclua o pré-teste obrigatório".
- **Certificado (M4/M6/M9, B6/B8):** concorrência provada só em SQLite; `progressService.js`/`progressModel.js` fora da instrumentação; `isIntroModule` duplicado; `dataEmissao` `Date` × string; contrato anuncia 404, controller responde `200 {dados:null}`.
- **Margem estreita:** `diagnosticService.js` 87,7% stmts / 81,5% branches e `contentService.js` 83,09% branches — sem folga para novas branches.
- **Supply-chain (M7):** 12 vulnerabilidades em devDependencies do Front (`jsdom`/`live-server`), fora do gate `--omit=dev`.
- **Conteúdo:** `db_dump.json` = **12/12 aulas com `url_video: null`**; fallback visível existe, mas não há vídeos reais.

---

## 7. O que depende exclusivamente de intervenção humana

| Item | O que exige pessoa/ambiente externo |
|---|---|
| **P-13 / PB-09** | **N≥8 participantes**, termo de consentimento, ferramenta de gravação, aplicação do protocolo V2, >90% conclusão, <5 min, 1º clique <10 s. Nenhuma sessão coletada. |
| **P-14 / PB-07** | **UEQ-S V2** aplicado às mesmas sessões e **DEC-06** (meta +0,31 × >+0,80, contraditória). Zero respostas V2. |
| **P-15 / PB-08** | **Pareamento pré/pós**, cálculo de ganho e **Teste T**. Nenhum par, nenhum ganho calculado. |
| **P-16 / TC-14..23** | Preenchimento com evidência real: navegador, **Lighthouse**, contraste, leitor de tela, cronômetro, sessões gravadas e vínculo com PBs. Nenhum TC preenchido. |
| **P-03 / D-12 / D-28** | **Deploy limpo no Render pelo Blueprint** (`JWT_SECRET: generateValue: true`, `TURSO_* sync:false`, health check), `/api/diagnostic` 200 em produção e log bruto do restart. |
| **D-11 / PB-16** | **Check-run do GitHub Actions** (badge/log remoto); o workflow foi auditado localmente, mas não executado na máquina. |
| **P-06 / P-09 / F-07 / F-19** | Contraste calculado, responsividade e **foco real de teclado/leitor de tela** — jsdom não prova `offsetParent`. |
| **P-23 / DEC-08** | Exportação de **ícones reais 192/512** pelo design; nenhum ícone fictício criado. |
| **P-11 / DEC-02** | **12 URLs de vídeo válidas e licenciadas**; nenhuma inventada. |
| **P-20 / D-15..D-27** | Autorização para editar a **documentação canônica** e os nove documentos originais sem sobrescrever `analise/auditoria_implementacao/**`. |
| **Integridade (A11 §4.2.5)** | Os nove originais são `??` e **não há hash baseline registrado** — só hashes/mtimes atuais. Confirmação depende de snapshot original/humano. |
| **Decisões de negócio** | Contrato definitivo do gate (REM-05), oráculo/limite de tentativas do quiz (DEC-04), meta QH V2 (DEC-06), aceite de escopo SIDE/DARK (DEC-05), PWA (DEC-08). |

**Nenhum dado de campo, participante, medição ou deploy foi inventado em nenhum dos pareceres consolidados.**

---

## 8. Percentual real de conclusão

Denominador: **41 requisitos originais** (18 PB + 15 RF + 8 RNF). As **31 funcionalidades ND** (15 originais + 16 novas) ficam fora. Regra: **um status limitante por requisito**; parciais, `II`, `AI`, `MS`, `BL`, `NI` e `ND` **não** contam como concluídos.

| Status primário | PB | RF | RNF | Total |
|---|:---:|:---:|:---:|:---:|
| **IV** — implementado e validado | 6 | 11 | 3 | **20** |
| **INV** — implementado, não validado | 5 | 0 | 0 | **5** |
| PI | 3 | 4 | 3 | 10 |
| NI / II / ND / BL | 1 / 2 / 0 / 1 | 0 / 0 / 1 / 0 | 0 / 1 / 0 / 0 | 6 |
| **Total** | **18** | **15** | **8** | **41** |

- **Critério rigoroso (somente IV): 20/41 = 48,78% → 48,8%.**
- **Critério amplo (IV + INV): 25/41 = 60,98% → 61,0%.** Os 5 INV são PB-04, PB-05, PB-10, PB-11 e PB-16 — código/config prontos, mas sem execução real, captura, restart em produção ou check-run remoto.
- **Diferença de escopo entre os dois números:** 5 pontos percentuais não são "mais código", são **mais confiança**: o rigoroso exige código **e** teste/artefato executado que falharia se a correção fosse revertida; o amplo aceita implementação sem validação definitiva. Os mesmos 5 itens mudam de classificação quando o critério de evidência é afrouxado.
- **Auditoria original recalculada com a mesma regra: 16/41 = 39,02%.** Ganho líquido **+4** = cinco promoções a IV (PB-17, RF08, RF14, RF15, RNF04) **menos** uma regressão (PB-18, `IV` → `NI`). RF06/RF07 subiram para PI, mas não entraram no numerador.
- Os números **19/41** e **14/18** não são alternativas ao cômputo acima: o primeiro não é reproduzível (02 §4.3) e o segundo mede outro escopo com outro critério (02 §4.4).

---

## 9. O sistema está tecnicamente apto para homologação?

### ✅ **SIM — para homologação TÉCNICA PARCIAL**
Critérios satisfeitos e verificados:
1. **4/4 P0 fechados** com causa-raiz removida e teste/regressão versionada.
2. **88/88 testes, 0 falhas** (78 Back + 10 Front), **93,65% stmts**, **8/8 limiares**, **12/12 sintaxe**.
3. **0 vulnerabilidades `high+`** em Back e Front, com gate explícito por pacote no CI.
4. **0 CRÍTICO e 0 ALTO** no parecer A10 (APROVADO COM RESSALVAS); **3/3** correções do A12 fechadas.
5. Nenhum commit — árvore de trabalho preservada em forma (43 entradas), sem alteração da auditoria congelada.

### ❌ **NÃO — para homologação técnica integral / 100%**
Critérios de bloqueio (todos fora do alcance automático ou documentais):
1. Deploy limpo no Render e log de restart ausentes (P-03/D-12).
2. Lighthouse/contraste/responsividade não medidos (D-10); leitor de tela e teclado real não provados (F-07/F-19/P-09/P-22).
3. Nenhum participante V2, nenhuma resposta UEQ-S V2, nenhum par pré/pós, nenhum Teste T (P-13..P-15).
4. TC-14..23 sem evidência (P-16/D-18).
5. Documentação canônica divergente (D-03, D-09..D-27, F-10..F-14) e baseline de hash dos nove originais inexistente.
6. Ícones PWA e 12 vídeos reais ausentes (P-23/P-11).

**Veredito herdado e confirmado:** **APROVADO para homologação técnica parcial · REPROVADO para homologação integral**. **Não é emitido parecer de 100%.** Condição de reavaliação integral: executar/evidenciar os itens de §6 e §7, versionar os experimentos ad hoc de teclado/persistência/tema/sidebar e submeter o deploy do Blueprint à validação humana.

---

## 10. Riscos que permanecem

| Risco | Impacto / natureza | Origem |
|---|---|---|
| Concorrência do certificado provada só em SQLite; rollback no Turso pode mascarar erro (`TRANSACTION_CLOSED`) → 500 em vez de 200 idempotente | MÉDIO — produção | A10 M4 |
| `progressService.js`/`progressModel.js` fora da cobertura instrumentada: a medição de 93,65% não mede a lógica nova de certificado | MÉDIO — observabilidade | A10 M6 |
| 12 vulnerabilidades transitivas em devDependencies do Front (1 critical em `websocket-driver`); `--omit=dev` não as cobre | MÉDIO — supply-chain | A10 M7 |
| Gate duplo e mensagem enganosa: sem flag, back libera/UI bloqueia; 503 de configuração dito como "não concluiu o pré-teste" | MÉDIO — UX/contrato | A10 M2/M8 |
| Margem estreita de cobertura em `diagnosticService.js` e `contentService.js` | MÉDIO — regressão futura | A11 §1.2 |
| Acessibilidade residual: `aria-controls` do toggle, `<h1>` transitório, modal não fechado, foco no review do pré-teste sem `tabindex` | BAIXO/MÉDIO — acessibilidade | A10 B1/B2/B4; P-22 |
| `/uploads` efêmero no Render: evidências pré-migração podem desaparecer no restart | BAIXO — persistência | REG-04 |
| Oráculo do quiz (`acertou`) devolvido ao aluno; DEC-04 aceita como formativo, mas permite enumeração | BAIXO — pedagógico/segurança | DEC-04 |
| CORS com regex `.*\.onrender\.com` ampla; rate limiting sem teste automatizado | BAIXO — defesa em profundidade | ND-12/ND-13 |
| **43 entradas não commitadas** e nenhum hash baseline dos nove originais — risco de perda de entrega e de impossibilidade de provar integridade | MÉDIO — governança | PB-18; A11 §4.2.5 |
| Documentação canônica defasada e divergente da implementação (inclusive o contrato do gate) | MÉDIO — homologação/auditoria | D-03, D-09..D-27 |
| Nenhum vídeo real (12/12 `url_video: null`) e nenhum ícone PWA real | MÉDIO — produto | DEC-02/DEC-08 |

---

## 11. Declaração final

Parecer **independente e objetivo**, emitido sem alterar código, configuração, testes, workflow, relatórios de agente ou a auditoria original congelada, e sem commit/push/reset/checkout. Todo número aqui é proveniente das fontes lidas e/ou dos logs versionados em `analise/esteira_implementacao/evidencias/VALIDACAO_FINAL.txt`. O único arquivo escrito por este agente nesta sessão é este parecer.

**Resposta final, em uma linha:** *implementação consolidada com 4/4 P0 fechados, 88/88 testes e 0 vulnerabilidades high+; apta para homologação técnica parcial, reprovada para integral; conclusão comprovada de 48,8% (20/41) — 61,0% apenas sob o critério amplo que inclui 5 itens implementados não validados; nenhum parecer de 100% foi emitido.*

---

*Emitido por AGENTE 11 — Parecer Final Independente, ONDA 7 (consolidação).*
