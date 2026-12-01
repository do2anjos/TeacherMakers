# 07 — Plano Remanescente Pós-Esteira (ONDA 7)

**Data:** 28/11/2026 · **Agente:** A07 (planejamento) · **Escrita restrita:** somente este arquivo.
**Raiz:** `C:\Users\Matheus Pinheiro\OneDrive - Am Tech\Área de Trabalho\TeacherMakers`
**Baseline:** HEAD `9ff22eb96f0857865df0d4a7d7a46ba0a6942162` · **nenhum commit/push/reset/checkout**.
**Auditoria original congelada:** `analise/auditoria_implementacao/**` — não alterada. Nenhum código, teste, matriz canônica ou workflow foi modificado por este agente.

**Fontes lidas:** `agentes/AGENTE_07_PLANEJAMENTO.md` (numeração REM-01..REM-40, autoridade deste documento), seções de implementação de `AGENTE_03_DIVERGENCIAS.md`, `AGENTE_04_IMPLEMENTACAO.md` e `AGENTE_06_EVIDENCIAS.md`, `AGENTE_10_CODE_REVIEW_FINAL.md` (APROVADO COM RESSALVAS — 0 CRÍTICO / 0 ALTO / 10 MÉDIO / 9 BAIXO), `AGENTE_11_VALIDACAO_FINAL.md` e `AGENTE_12_CORRECAO_FINAL.md`, além das consolidações 01–05 e dos pareceres A10/A11 anteriores.

> **Atenção à numeração:** `01_BACKLOG_CONSOLIDADO.md`/`03_CONTROLE_EXECUCAO.md` usam uma numeração REM própria (REM-01..REM-26 com significados diferentes). Aqui prevalece a numeração do **plano vivo A07**, conforme solicitado. Onde um item mudou de dono ou de natureza ao longo das ondas, o estado final é o verificado pelo código/teste e pelo parecer A11, não o estado histórico do plano.

---

## 1. Números finais e parecer aplicável

| Verificação | Resultado final (A11/A12) |
|---|---|
| Backend | **78/78 testes** (6/6 suítes, 0 falhas) |
| Frontend | **10/10 testes** jsdom (`dom.test.js`), 0 falhas |
| Total | **88/88 testes, 0 falhas** |
| Cobertura Back | **93,65% statements** / 85,57% branches / 97,5% funcs / 95,34% lines — **8/8 limiares** |
| Sintaxe | `node --check` **12/12 OK** |
| Auditoria `high+` | `npm audit --omit=dev --audit-level=high`: **0 em Back e 0 em Front** |
| Correções A12 | **3/3 fechadas** (fail-closed de `aula.js`, 409 preservado, CI com auditoria explícita) |
| P0 | **4/4 fechados** (gabarito, `JWT_SECRET`, Blueprint, XSS em todos os sinks) |
| Parecer A10 final | **APROVADO COM RESSALVAS** (0 CRÍTICO, 0 ALTO, 10 MÉDIO, 9 BAIXO) |
| Parecer A11 final | ✅ **APROVADO para homologação TÉCNICA PARCIAL** · ❌ **REPROVADO para homologação integral/100%** |
| Commit | **nenhum** — worktree com 39 arquivos modificados + 4 entradas `??` |

**Consequência direta:** o plano remanescente não contém "últimos P0". Contém (a) resíduos técnicos de qualidade/evidência e documentação canônica e (b) pendências que nenhuma linha de código resolve. O parecer de 100% depende destas últimas.

---

## 2. Estado final das tarefas REM-01 .. REM-26

Legenda: **CONCLUÍDO E VALIDADO** (código + teste/artefato executado) · **PARCIAL** (entrega real com resíduo) · **NÃO INICIADO** (sem alteração correspondente) · **BLOQUEADO** (depende de outra tarefa não fechada) · **DEPENDENTE DE HUMANO** (participante/deploy/navegador) · **DEPENDENTE DE DECISÃO** (produto precisa decidir antes de codar).

| ID | Tarefa (plano A07) | **Estado final** | Evidência / ressalva que define o estado |
|---|---|:---:|---|
| **REM-01** | Fail-fast de `JWT_SECRET` + `/health` e login coerentes | **CONCLUÍDO E VALIDADO** | `server.js:102-108` (`CRITICAL` + `exit(1)` antes do DB, em produção); `authService.js:46-52` (503 controlado); `/health` expõe `autenticacaoDisponivel`; `authFlows.test.js` cobre login 503; A11 §3 P0-2. **Fora do código:** boot real no Render não executado (§6.1). |
| **REM-02** | XSS em `praticas.js` (`etapa.titulo`/`texto_instrucao`) | **CONCLUÍDO E VALIDADO** | `praticas.js:3-18,107-133` — escape fail-closed, HTML local confiável por identidade do objeto, `href` validado por `new URL()` + allowlist `http(s):`; teste `dom.test.js (d)` com `<img onerror>`; A10 §1 e A11 §3 P0-4. **Resíduo de evidência:** M10(b) — `<b>` em `texto_instrucao` não é afirmado diretamente como texto. |
| **REM-03** | XSS em `certificado.js` + fail-closed do escape | **CONCLUÍDO E VALIDADO** | `certificado.js:2,58-67,111-140` usa `textContent`/`replaceChildren` e helper fail-closed; `api.js:59` propaga `erro.status`; teste `dom.test.js (c)`; A10 §1 e A11 §3. |
| **REM-04** | Regressão REG-01 do `<h1>Sala de Aula</h1>` | **CONCLUÍDO E VALIDADO** | `sidebar.js:48-53` só hidrata `data-greeting`/prefixo "Olá"; `aula.html:24` com um único `<h1>`, `:70` virou `<h2 class="aula-title">`; A1-N fechada na ONDA 3 (`certificado.html:34,36` vazios); testes `dom.test.js (b/e/f)`; A11 §3. **Resíduo B2:** `aula.js:73-76` troca o `<h1>` pelo título do módulo quando a API responde (comportamento de baseline). |
| **REM-05** | Gate server-side do onboarding | **CONCLUÍDO E VALIDADO** | `authController.js:52-72` (404 → 403 `DIAGNOSTIC_REQUIRED` → 200); `errorHandler.js:26-32` serializa `code` sem stack; regra unificada `=== 'true'`; testes `authFlows.test.js` (403/200/flag) e `qualityFlows.test.js`; A11 §1. **Resíduos M2/M8** (§5.1) e contrato documental `Docs/API_Documentation.md:131` contraditório. |
| **REM-06** | Elegibilidade do certificado alinhada no backend | **CONCLUÍDO E VALIDADO** | `progressService.js:197-206` espelha `contentService.js:116` (intro por `onboarding_concluido`); teste HTTP sem `UPDATE` manual em `qualityFlows.test.js:444-457`; A10 C1 e A11 §5. **Resíduos M9** (`isIntroModule` duplicado) e M4 (Turso). |
| **REM-07** | `GET /certificado` como fonte + erro diferenciado | **PARCIAL** | `api.js:59` + `certificado.js:111-140` mapeiam só 401/404 para "sem certificado" e mostram 500/503 em `aria-live`; XSS fechado. **Não literal:** disponibilidade ainda é calculada no cliente (`certificado.js:119-124`), com a regra espelhada no back; sem teste versionado M10(a); B8 — JSDoc anuncia 404 where o controller responde `200 {dados:null}`. Funcionalmente equivalente (A10 C1), contratualmente incompleto. |
| **REM-08** | Token de usuário removido → 401 | **CONCLUÍDO E VALIDADO** | `authMiddleware.js:21-42` (`userModel.findById` após `jwt.verify`; sem usuário → 401 `SESSAO_INATIVA`; falha de BD → 503; sem `JWT_SECRET` não consulta BD); teste de remoção/restauração em `authFlows.test.js`; A10 §5 e A11 §1. |
| **REM-09** | Fail-closed do gate com banco de questões ausente/inválido | **CONCLUÍDO E VALIDADO** | `diagnosticService.js:158-163,203-218` consulta a tentativa antes do banco; `completed` → 200 + `questions: []` + aviso sem path/stack; usuário novo → 503 legível; testes `diagnosticStability.test.js:338` e `:377-409` (409 preservado por A12); A11 §2.2. **Resíduo M8** (mensagem 503 no front). |
| **REM-10** | Completar sidebar nas páginas acordadas | **PARCIAL** | Sidebar + hidratação em `home/aula/certificado` (3/9) com testes `dom.test.js (b/e/f/h)`; deep link `?panel=conquistas` funcional. **DEC-05 revisada** pelo A04: não estender a `introducao/pre-teste/praticas`. Restam item "Aulas" duplicando "Jornada" (`sidebar.js:101`), B1 (`aria-controls` do toggle em `certificado.html:26`) e aceite final de auth/landing (§7). |
| **REM-11** | `?panel=conquistas`, `?view=result` e sinks do dashboard | **CONCLUÍDO E VALIDADO** | `dashboard.js:54-61,149,213,504,510` — `URLSearchParams`, `corSegura()` (allowlist), `data-*` + listener no lugar de `onclick`, escape fail-closed; teste `dom.test.js (h)`; A10 §1 e A11 §3. |
| **REM-12** | Dark mode residual | **PARCIAL** | Código feito: `--bg-soft` em `:root`/`html.dark`, 9+ overrides `html.dark` em `style.css`, cores inline de `aula.html` convertidas em variáveis, `theme.js` em `404.html`; grep `body.dark` = 0. **Sem teste DOM versionado de tema** e sem medição de contraste — A11 §4.2/§4.3 classifica como experimento ad hoc. |
| **REM-13** | Fail-fast das variáveis Turso no Blueprint | **PARCIAL** | Parte de config validada: `render.yaml:16-17` + `Back/docs/diagnostic-questions.json` `approved` v1.0/10 questões, `BLUEPRINT_CHECK.txt`, A11 §3 P0-3. **Não implementado:** fail-fast de `TURSO_*` (`render.yaml:24-27`, `database.js` com `sync:false`); `render.yaml`/`database.js` inalterados por A06. Deploy real é humano (§6.1). |
| **REM-14** | Idempotência concorrente na emissão | **CONCLUÍDO E VALIDADO** | `progressService.js:217-234` (`withTransaction` + `isCertificateRaceError :341-348`), `progressModel.js` com `ORDER BY`; teste `Promise.all` em `qualityFlows.test.js:459-478` → `[200,201]`, mesmo código, 1 linha; A10 §5 e A11 §5. **Ressalva M4/M5:** prova apenas em SQLite; Turso depende de homologação (§6.1). |
| **REM-15** | Harness de testes de front + lint no CI | **PARCIAL** | `Front/package.json:8` corrigido (`node --test tests/dom.test.js`), `jsdom@24.1.3`, CI com 10 steps e auditorias explícitas (A12), **10/10 testes**; A11 §1. **Falta ESLint** (inexistente em Back e Front) e o GitHub Actions não foi executado nesta máquina; M7 (12 vulnerabilidades em devDependencies do Front fora do gate `--omit=dev`). |
| **REM-16** | Oráculo do gabarito (`DEC-04`) | **PARCIAL** | **DEC-04 tomada:** manter `acertou` imediato como feedback formativo e registrar o risco de enumeração (`00_ORQUESTRACAO.md` §5.4; A11 §4). Nenhuma linha de código necessária; falta o registro documental do risco em `Docs/**` (técnico, §5.2). |
| **REM-17** | P-13 — coleta de N≥8 sessões V2 | **DEPENDENTE DE HUMANO** | Protocolo/CSV prontos, **zero sessões**. Exige participantes, consentimento, gravação e cronômetro; critério N≥8, >90% conclusão, <5 min, 1º clique <10 s (§6.4). |
| **REM-18** | P-14 — nova medição UEQ-S V2 | **DEPENDENTE DE HUMANO** | Kit V2 e `compare_ueqs_v2.py` prontos, **zero respostas V2**. Depende de REM-17 e da meta canônica contraditória (DEC-06, §7). |
| **REM-19** | P-15 — pareamento pré/pós + Teste T | **DEPENDENTE DE HUMANO** | Pré-teste existe em planilha; sem pós pareado, sem ganho, sem Teste T. PB-08 continua parcial até aqui; depende de REM-17 (§6.4). |
| **REM-20** | Revalidação final do diagnóstico (A01) | **CONCLUÍDO E VALIDADO** | `consolidacao/01_DIAGNOSTICO_ATUALIZADO.md` reavalia F-01..F-20 com os números finais 78/78 e 93,65%; `git status`, `node --check`, hash da matriz e leitura direta do worktree; nenhum item marcado ✅ sem evidência. |
| **REM-21** | Cobertura de erros do `progressController` | **CONCLUÍDO E VALIDADO** | `qualityFlows.test.js:412-424,435-448` (404 de foto, consulta sem emissão, 400/404 de `praticaId`, 401); medição A11: `progressController.js` **93,67 / 89,74 / 100 / 93,58** (~13,67 p.p. acima do gate). Linhas `31,70-72,125` seguem sem cobertura (baixo, §5.1). |
| **REM-22** | Anotações OpenAPI nas rotas | **CONCLUÍDO E VALIDADO** | `swagger.js:33-37` (glob por `__dirname`); **17** blocos `@openapi` nas 4 rotas; A10 §5 e A11 §5 confirmam paths com cwd `Back/` e na raiz. Resíduo documental B8 (JSDoc do `GET /certificado` anuncia 404). |
| **REM-23** | Documentação do contrato de API | **NÃO INICIADO** | `Docs/API_Documentation.md:131` ainda afirma onboarding sem pré-teste; `Back/docs/diagnostic-content-contract.md` sem REM-09/409/política de versão. `consolidacao/05_FUNCIONALIDADES_DOCUMENTADAS.md` marca ambas como **PENDENTE**. Tecnicamente executável por A05 (§5.2). |
| **REM-24** | Scripts utilitários quebrados | **CONCLUÍDO E VALIDADO** | `updateSummaries.js` grava em `descricao` (coluna real), com `--dry-run`/`--force` e anti-sobrescrita; `migrateUploads.js` reconhece URLs BLOB como `alreadyMigrated`; evidência `SCRIPTS_DRYRUN.txt` (6 atualizadas/1 preservada; `--force` 7/7; `alreadyMigrated=2`, `EXIT=2` contratual). `apply` destrutivo não executado, por decisão de escopo. |
| **REM-25** | `continuarNoModulo` no backend | **NÃO INICIADO** | D-40 permanece: `progressService.js` descarta o campo ao montar `proximoPasso`; nenhuma alteração nas ONDAs 2/3/A12. Tecnicamente executável por A04 (§5.1). |
| **REM-26** | `continuarNoModulo` no front | **NÃO INICIADO** | `praticas.js` segue lendo campo inexistente; depende de REM-25. Tecnicamente executável por A03 após REM-25 (§5.1). |

---

## 3. Estado final das tarefas REM-27 .. REM-40 (complementar)

Mesma numeração do plano vivo A07; incluídas porque diversas pendências remanescentes citadas na missão (foco residual, PWA, legado de reconciliação) estão nesta faixa.

| ID | Tarefa | **Estado final** | Evidência / ressalva |
|---|---|:---:|---|
| **REM-27** | Hardcodes e denominadores | **CONCLUÍDO E VALIDADO** | `home.html:34-36,79,91`, `aula.html:31,33`, `certificado.html:34,36` com placeholders vazios; `dashboard.js:323-329` preenche totais reais; grep "Matheus"/">M<"/"de 14"/"de 16" = 0; testes `dom.test.js (e/f)`. Resíduos B2/B15. |
| **REM-28** | WEBP × JPG/PNG | **PARCIAL** | **DEC-03 tomada:** manter aceitação atual e corrigir RNF07 na documentação; nenhuma linha de código. Falta a redação documental (§5.2). |
| **REM-29** | Persistência backend da etapa resumo | **PARCIAL** | **DEC-01 tomada:** manter client-only, sem migration; falta documentar RF07 como "registro local" (§5.2). Sem código, por decisão. |
| **REM-30** | Player — endurecimento do código | **CONCLUÍDO E VALIDADO** | `aula.js:109-129` (`new URL()` sem base + allowlist `http(s):`, `<p class="video-unavailable">` visível, botão "concluir vídeo" independente); teste `dom.test.js (g)` rejeita `javascript:` e aceita `https:`. **Subitem REM-30b (12 URLs) é humano** — §6.5. |
| **REM-31** | P-16 — preencher TC-14..23 e vincular PBs | **PARCIAL** | Evidências parciais já executadas (TC-19 e TC-21 aprovados; parte backend do TC-14 e protocolo do TC-18), mas a matriz `05_matriz_testes.csv` segue sem resultado formal. Conclusão depende de navegador/participantes (§6.3). |
| **REM-32** | Reconciliação das matrizes canônicas | **NÃO INICIADO** | Síntese 19≠18, hash `DE0E9AD7…` ≠ real `C343BA82…`, PB-08 marcado RESOLVIDO, WAL/txQueue/compensação inexistentes, contagens 55/60/62 vs 78/78 e 93,65%. Parcialmente bloqueado por REM-19/31 para PB-08/09; o restante é técnico (§5.2). |
| **REM-33** | Reconciliação dos 12 documentos | **NÃO INICIADO** | D-09..D-40 abertos; `Docs/API_Documentation.md:131` contraditório; 13 links `file:///`; Overview 2.0 descreve player que o dump não suporta. Depende de REM-32/23 (§5.2). |
| **REM-34** | Revalidação do checklist de validação | **NÃO INICIADO** | `09_CHECKLIST_VALIDACAO.md` segue como snapshot de 62 testes; nenhuma coluna "Revalidar" preenchida na esteira. Depende de REM-32 (§5.2). |
| **REM-35** | Consolidação executiva da esteira | **NÃO INICIADO** | `resumo_executivo.md` não existe; `08_RESUMO_EXECUTIVO.md` (snapshot) continua com números antigos. Depende de REM-32/33/34 (§5.2). |
| **REM-36** | Foco do review do pré-teste | **NÃO INICIADO** | `pre-teste.html:30` sem `tabindex="-1"`; `pre-teste.js` `focus?.()` é no-op; sem link "Voltar". Tecnicamente executável por A04 (§5.1). |
| **REM-37** | PWA instalável | **DEPENDENTE DE HUMANO** | `manifest.json:10-20` segue declarando 192/512 para um PNG 1024×1024; nenhum `serviceWorker.register`. **DEC-08:** implementar somente se houver assets reais — depende de exportação pelo design (§6.6). |
| **REM-38** | Escopo das chaves de etapa | **PARCIAL** | `aula.js:119-176` usa `tm_aula_<userId>_<aulaId>_<etapa>_done` com leitura da chave legada como migração suave. Sem teste versionado de reload — A11 §4.3 registra apenas experimento ad hoc (§5.1). |
| **REM-39** | Legado de reconciliação e `/uploads` efêmero | **PARCIAL** | Rotina `*.part`/reconciliação mantida em `progressService.js:229-262` e no startup (`server.js`); `storage.js`/`server.js:54` inalterados. Falta registrar a decisão "legado mantido" (ND-11) e o risco REG-04 no contrato (§5.2). Nenhuma remoção de código. |
| **REM-40** | Código de certificado imprevisível | **CONCLUÍDO E VALIDADO** | **DEC-07 tomada e implementada:** `progressService.js:214` usa `crypto.randomBytes(6).toString('hex').toUpperCase()`; regex `^TM-<id>-[0-9A-F]{12}$` validada em `qualityFlows.test.js:444-457`; A10 §5. |

---

## 4. Contagens

| Faixa | CONCLUÍDO E VALIDADO | PARCIAL | NÃO INICIADO | BLOQUEADO | DEP. HUMANO | DEP. DECISÃO | Total |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **REM-01..REM-26** (escopo principal) | **14** | **6** | **3** | 0 | **3** | 0 | **26** |
| REM-27..REM-40 (complementar) | 3 | 5 | 5 | 0 | 1 | 0 | 14 |
| **Total REM-01..REM-40** | **17** | **11** | **8** | **0** | **4** | **0** | **40** |

- IDs **CONCLUÍDO E VALIDADO (01–26):** REM-01, 02, 03, 04, 05, 06, 08, 09, 11, 14, 20, 21, 22, 24.
- IDs **PARCIAL (01–26):** REM-07, 10, 12, 13, 15, 16.
- IDs **NÃO INICIADO (01–26):** REM-23, 25, 26.
- IDs **DEPENDENTE DE HUMANO (01–26):** REM-17, 18, 19 (+ REM-30b e REM-37 na faixa complementar, + deploy/Lighthouse/leitor de tela na §6).

> Nenhuma tarefa está **BLOQUEADO** por conflito de escrita ou **DEPENDENTE DE DECISÃO** neste momento: as oito DEC do plano estão registradas (cinco totalmente decididas, duas com pendência documental e duas com pendência humana — §7). Onde há dependência interna (REM-26 ← REM-25; REM-32 ← REM-31), ela é sequenciamento técnico, não bloqueio externo.

---

## 5. Pendências 100% TÉCNICAS (executáveis no repositório)

> **Regra de separação:** tudo nesta seção é executável com código/config/documento versionado, sem participantes, deploy, navegador ou nova decisão de produto. Nada desta seção depende de humano; nada da §6 é atribuído a agente de código.

### 5.1 Resíduos de código, testes e CI

| # | Item (origem) | Responsável sugerido | Critério de aceitação |
|---|---|---|---|
| T-01 | **M2** — unificar sinal do gate: back usa `=== 'true'` (`authController.js:62-66`), front `introducao.js:71-76` continua incondicional quando a flag está ausente | A03 | Um único sinal de gate para conteúdo/onboarding/UI (ex.: expor `requerPreteste` na API ou aplicar a mesma regra no front); teste 403/200 com flag ausente, `'true'` e `'false'`; nenhuma asserção enfraquecida |
| T-02 | **M8** — `introducao.js:82-85` mostra "Conclua o pré-teste..." até para 503 de configuração | A04 (com A03) | `erro.status === 503` exibe mensagem de indisponibilidade controlada (`erro.message`), sem path/stack; teste DOM do caminho 503 |
| T-03 | **B1** — `aria-controls`/`aria-expanded` do toggle preexistente em `certificado.html:26` | A04 | Atributos aplicados também quando o botão já existe no HTML; teste DOM afirma `aria-controls="tm-sidebar"` e `aria-expanded` alternando |
| T-04 | **B2** — `aula.js:73-76` sobrescreve o `<h1>` com o título do módulo após a API | A04 | Contrato único do `.dash-greeting-title`: título da página preservado ou atualizado apenas por placeholders declarados; teste DOM com resposta assíncrona resolvida falha se revertido |
| T-05 | **B3** — `escapeHtmlObrigatorio` duplicado em 4 scripts | A03 | Helper único carregado antes de todos os consumidores (padrão `api.js`), com os 4 call sites importando-o; suíte 10/10 preservada |
| T-06 | **B4** — `closeQuizModal()` não chamado ao concluir/falhar a aula; `role/aria-modal` não removidos; foco não reposicionado | A04 | Modal fechado em success/catch, `overflow` restaurado, atributos ARIA removidos, foco no 1º radio da questão seguinte; teste DOM versionado |
| T-07 | **M6** — instrumentar `progressService.js`/`progressModel.js` (lógica nova de certificado fora da cobertura) | A06 | Incluídos em `collectCoverageFrom`/`coverageThreshold` com limites adequados; 8/8 (ou mais) limiares atendidos com 78/78 testes |
| T-08 | **M5/M9/M10** — fechar lacunas de teste: 409 em `completed` (já fechado por A12), `texto_instrucao` como texto, `loadCertificado()` 401/404 vs 500/503, `questions: []` na revisão, `isIntroModule` compartilhado, linhas `31,70-72,125` de `progressController.js` | A03/A04/A06 | Cada cenário com teste versionado que falhe se revertido; `isIntroModule` extraído para helper único sem divergência de semântica; margem de cobertura preservada |
| T-09 | **REM-36** — foco do review do pré-teste | A04 | `tabindex="-1"` no container, `focus()` efetivo, Tab/Shift+Tab consistentes, link "Voltar" sem recarregar; teste DOM (complementar à prova real de teclado em §6.3) |
| T-10 | **REM-25 → REM-26** — `continuarNoModulo` no back e no front | A04 → A03 (sequencial) | Back devolve `proximoPasso.continuarNoModulo === true` para prática em módulo não concluído (teste T-09 do plano); front consome o campo e desabilita/redireciona o botão de avanço |
| T-11 | **REM-12/REM-38** — testes DOM versionados de tema e de reload de etapas | A06 (com A04) | Suíte jsdom afirma persistência após simular reload e aplicação de `html.dark`; substitui os experimentos ad hoc citados por A11 §4.3 |
| T-12 | **REM-15 (lint)** — configurar ESLint no Back e no Front e adicionar step no CI | A06 | `npm run lint` sai 0 nos dois pacotes; step no workflow; `node --check` e `npm test --prefix Front` preservados |
| T-13 | **M7** — registrar exceção de supply-chain das 12 vulnerabilidades em devDependencies do Front | A06 | Exceção documentada com justificativa da versão fixada `jsdom@24.1.3` (compatível com Node 22) e plano de atualização; `--omit=dev --audit-level=high` permanece 0/0 |
| T-14 | **REM-39** — registrar legado ND-11 e risco REG-04 (`/uploads` efêmero) | A05 (doc) + A06 | Decisão "legado mantido, sem remoção" registrada em contrato; risco REG-04 com desfecho explícito; nenhuma mudança em `server.js` sem tarefa nova |

### 5.2 Documentação canônica e reconciliação

| # | Item | Responsável sugerido | Critério de aceitação |
|---|---|---|---|
| D-01 | **REM-23** — `Docs/API_Documentation.md` e `Back/docs/diagnostic-content-contract.md` | A05 | `:131` corrigido (gate obrigatório); contrato único com 201/200 + `jaEmitido`, `200 {dados:null}`, 401 `SESSAO_INATIVA`, 403 `DIAGNOSTIC_REQUIRED`, 409 de versão, 503 por `JWT_SECRET`/config, REM-09, `code` no corpo, 17 paths e política v1.0 `approved`; zero contradições com `qualityFlows.test.js`/Swagger; B8 (404 anunciado) corrigido |
| D-02 | **REM-28/29/16/07** — registrar decisões já tomadas nos documentos | A05 | DEC-03 (WEBP aceito), DEC-01 (RF07 como registro local), DEC-04 (risco do oráculo aceito), REM-07 (disponibilidade calculada no cliente com regra espelhada) escritos em `Docs/**` sem reabrir código |
| D-03 | **REM-34** — revalidar `09_CHECKLIST_VALIDACAO.md` | A09 | Todas as colunas "Revalidar" preenchidas com os números finais 78/78, 10/10, 93,65%; parcial nunca conta como concluído; regras 1–6 respeitadas |
| D-04 | **REM-32** — matriz canônica | A02 (após D-03 e REM-19/31) | Síntese 18 (não 19), hash real `C343BA82…`, PB-08 PARCIAL até REM-19, sem WAL/txQueue/compensação, contagens 78/78 e 93,65% |
| D-05 | **REM-31 (parte automática)** — preencher TC-19, TC-21, TC-14-backend e protocolo do TC-18 | A09 (registro) | Resultados/evidências anexadas para o que já foi executado; os demais TCs permanecem explicitamente pendentes de humano — sem inventar execução |
| D-06 | **REM-33** — 12 documentos + 13 links `file:///` | A05 | D-09..D-40 fechados um a um, SUS × UEQ-S coerente, Overview 2.0 ajustado ao player real; **sem** sobrescrever `analise/auditoria_implementacao/**` |
| D-07 | **REM-35** — `resumo_executivo.md` | A08 | Indicadores recalculados com regra de status primário; DEC-01..08 registradas; parecer A11 (parcial) transcrito sem otimismo; A10 revisa |
| D-08 | **B7** — `03_CONTROLE_EXECUCAO.md` desatualizado | A07 (esteira) | Ondas 2–7 marcadas como concluídas com evidência; aprovações/reprovações A10/A11/A12 registradas; gate de homologação refletindo o parecer parcial |

### 5.3 Infraestrutura preparatória (técnica; execução real é humana)

| # | Item | Responsável sugerido | Critério de aceitação |
|---|---|---|---|
| I-01 | **REM-13** — fail-fast de `TURSO_*` em produção | A06 | Ausência de URL/token encerra boot com mensagem explícita; dev local continua em SQLite; teste de config; `storage.js:22-24` sem regressão; `render.yaml` coerente |

---

## 6. Pendências 100% HUMANAS (nenhuma linha de código resolve)

> **Regra de separação:** nenhum item desta seção é atribuído a agente de implementação. Todos exigem pessoa, ambiente externo, navegador, consentimento ou decisão de negócio; nenhum foi afirmado como verificado e nenhum dado foi inventado.

| # | Pendência | Quem / bloqueio | Não pode ser marcado como concluído antes de |
|---|---|---|---|
| H-01 | **Deploy limpo no Render pelo Blueprint** (`JWT_SECRET: generateValue`, `TURSO_* sync:false`, `/health` coerente, `/api/diagnostic` 200) — A11 §4.1 | A06 + operação (acesso ao Render) | existir log/check-run de deploy com os endpoints respondendo; produção não foi validada nesta esteira |
| H-02 | **Concorrência de certificado no Turso** (M4/M5) | Operação/A06 em staging | haver evidência de `Promise.all` no caminho libsql com `[200,201]`, mesmo código e nenhum 500 |
| H-03 | **Lighthouse ≥90, contraste ≥4,5:1, responsividade em 768/800/1024 px e alvos ≥48px** (TC-15/16) | A09 + navegador | existirem JSON/HTML de Lighthouse, capturas e medições anexadas — hoje `glob **/*lighthouse*` é vazio |
| H-04 | **Leitor de tela e foco real de teclado** (TC-18, trap de `Tab`) | A09 + navegador/leitor de tela | haver gravação/relatório; o trap depende de `offsetParent`, sempre `null` no jsdom |
| H-05 | **Execução do GitHub Actions** com o workflow modificado | Operação | haver check-run remoto; o workflow foi validado por `js-yaml` (10 steps) e comandos locais, não no Actions |
| H-06 | **Baseline de hash dos nove documentos originais** | Humano com snapshot original | haver snapshot/hash inicial comparável; A11 registrou apenas hashes e mtimes atuais |
| H-07 | **REM-17 — N≥8 sessões V2 gravadas com consentimento** | Participantes + termo + ferramenta de gravação | gravações e planilha bruta com N≥8, >90% conclusão, <5 min, 1º clique <10 s |
| H-08 | **REM-18 — UEQ-S V2 (QH) e REM-19 — pós pareado + Teste T** | Mesmos participantes + DEC-06 | respostas V2, comparador executado contra +0,31, pares e ganho calculados; PB-08 deixa de ser parcial |
| H-09 | **REM-31 — TC-17/20/22/23 e fechamento da matriz** | Participantes + Render + navegador | os 23 TCs com resultado/evidência e vínculo com PB-04/05/07/08/09 |
| H-10 | **REM-30b / DEC-02 — 12 URLs de vídeo válidas e licenciadas** | Dono do conteúdo | `db_dump.json` deixar de ter 12/12 `url_video: null`; nenhuma URL foi inventada |
| H-11 | **REM-37 / DEC-08 — ícones PWA 192/512 + service worker** | Design (exportação de assets) | PNGs reais no repositório; depois disso a parte técnica (manifest/registro do SW) é executável |
| H-12 | **Aceite final de escopo DEC-05** em auth/landing/404 | Produto | decisão explícita sobre saída do onboarding e presença de sidebar fora das 3 páginas core; o A04 já decidiu não estender a fluxos full-screen |

---

## 7. DEC-01..DEC-08 — desfecho e pendências

| ID | Desfecho na esteira | Pendência restante (natureza) |
|---|---|---|
| **DEC-01** | Decidida — etapa resumo **client-only**, sem migration | Documentar RF07 como registro local → **técnica** (D-02) |
| **DEC-02** | **Em aberto** — 12 URLs reais e quem as fornece | Conteúdo → **humana** (H-10) |
| **DEC-03** | Decidida — manter WEBP e corrigir RNF07 | Redação → **técnica** (D-02) |
| **DEC-04** | Decidida — manter `acertou` imediato, registrar risco | Registro do risco → **técnica** (D-02) |
| **DEC-05** | Decidida pelo orquestrador e **revisada** pelo A04: sem sidebar em `introducao/pre-teste/praticas` | Aceite final de auth/landing/404 → **humana** (H-12); resíduos B1/B2 → **técnica** (T-03/T-04) |
| **DEC-06** | Registrada com contradição: duas metas com horizontes distintos (+0,31 baseline × >+0,80 checklist) | Definição canônica da meta → **humana** (H-08) |
| **DEC-07** | Decidida e implementada — `crypto.randomBytes(6)` com idempotência | Nenhuma |
| **DEC-08** | Decidida — PWA somente com assets reais | Exportação de ícones → **humana** (H-11) |

**Responsável das decisões:** A08 (registro) com A10 (revisão); produto/design para DEC-02, DEC-06, DEC-08 e para o aceite final de DEC-05.

---

## 8. Responsáveis sugeridos (consolidado)

| Agente | Técnicas remanescentes | Humanas / decisões |
|---|---|---|
| **A01** | — (REM-20 fechado; revalidar novamente após D-07) | — |
| **A02** | D-04 (matriz canônica, após REM-19/31) | — |
| **A03** | T-01, T-05, T-08 (back), T-10 (front, após REM-25) | — |
| **A04** | T-02, T-03, T-04, T-06, T-09, T-10 (back), T-11 (com A06) | — |
| **A05** | D-01, D-02, D-06, T-14 | — |
| **A06** | T-07, T-08 (testes), T-12, T-13, I-01, T-11 (com A04), H-01/H-02/H-05 **somente como apoio técnico** | execução em Render/Actions é de operação |
| **A07** | D-08 (controle de execução), revisão deste plano | — |
| **A08** | D-07 (resumo executivo) | registro de DEC-01..08 |
| **A09** | D-03, D-05 (registro do que já foi executado) | H-03, H-04, H-07, H-08, H-09 |
| **A10** | Revisão de todas as linhas técnicas e dos pareceres finais | — |
| **Fora da esteira** | — | Operação (H-01/H-02/H-05), participantes (H-07..H-09), produto (H-10/H-12), design (H-11), humano com snapshot (H-06) |

---

## 9. Ordem recomendada

1. **Bloco 1 — resíduos técnicos rápidos (paralelo por dono, respeitando a propriedade de arquivo):** T-01 → T-02 → T-03/T-04/T-05/T-06 → T-07/T-08/T-11/T-12/T-13 → T-09 → T-10 (sequencial A04 → A03) → I-01/T-14. Critério de saída: 78/78 + 10/10 preservados, limiares atendidos, nenhuma asserção removida.
2. **Bloco 2 — documentação canônica (depende só do Bloco 1 para estabilidade do contrato):** D-01 e D-02 em paralelo → D-03 → D-04 → D-05 → D-06 → D-07 → D-08. **Não sobrescrever** `analise/auditoria_implementacao/**`. Handoff obrigatório A09 → A02 em D-05 → D-04.
3. **Bloco 3 — evidência em ambiente real (humano, paralelo ao Bloco 2):** H-01/H-02/H-05 (operação) e H-03/H-04 (A09). Só depois disso o A11 pode reconsiderar o parecer de 100%.
4. **Bloco 4 — campo e conteúdo (humano, dependency chain rígida):** H-07 (REM-17) → H-08 (REM-18/19, com DEC-06) → H-09 (REM-31) → D-04/D-05 finais (PB-08/09). Em paralelo: H-10 (DEC-02) e H-11 (DEC-08) e H-12 (DEC-05).
5. **Gate de reavaliação:** nova rodada A10 → A11 somente após Blocos 1 e 2 fechados com evidência e os resultados de H-01..H-05 anexados. **Participantes V2 e PWA continuam fora do parecer técnico mesmo assim**, até H-07..H-11.

**Regras de paralelismo herdadas:** um único agente por arquivo por onda; A09 entrega dados brutos antes de A02 consolidar matriz; T-10 só começa após REM-25 fechado por A10; nenhuma tarefa técnica começa se o arquivo estiver em poder de tarefa não fechada.

---

## 10. Critérios de aceitação gerais (Definition of Done pós-esteira)

1. Tarefa fechada somente com teste que falhe ao reverter, log, artefato ou comando executado — afirmação não fecha tarefa.
2. Back `78/78` (ou superior) com **0 falhas** e todos os limiares preservados; cobertura final registrada a cada nova execução (referência: **93,65% stmts / 85,57% branches / 97,5% funcs / 95,34% lines**).
3. Front `10/10` jsdom + `node --check` 12/12 + `npm audit --omit=dev --audit-level=high` 0/0 preservados; lint, quando adicionado, passa.
4. Parcial nunca conta como concluído: requisito `II`/`PI`/`BL` só muda de status com evidência correspondente; PB-08 permanece parcial até REM-19.
5. Nenhum número de campo inventado: Lighthouse, contraste, teclado real, gravações, QH V2 e deploy só entram com artefato anexado.
6. Propriedade de escrita respeitada; `analise/auditoria_implementacao/**` permanece congelado; nenhum commit/push sem autorização explícita.
7. Parecer A11 continua sendo a autoridade: **homologação técnica parcial aprovada, homologação integral não aprovada** até que H-01..H-12 sejam evidenciadas ou formalmente reescopadas com aceite registrado.

---

## 11. Escopo e limitações deste documento

- Este arquivo é o **índice vivo do remanescente**; atualizações futuras devem alterar apenas a coluna de estado, o grafo e as contagens, com data da revisão.
- Nenhum código, teste, matriz, workflow ou documento canônico foi alterado por A07 nesta escrita; a auditoria original não foi tocada.
- A11 não emitiu parecer de 100%: qualquer leitura deste plano como "esteira homologada integralmente" é incorreta.
- Os números de linha citados refletem o worktree final de 28/11/2026 e devem ser reconferidos por quem implementar.
