# AGENTE 07 — Plano de Implementação e Dependências (versão inicial da esteira)

**Data:** 28/11/2026 · **Versão:** v0.1 (inicial — a atualizar a cada onda da esteira)
**Origem:** `analise/auditoria_implementacao/07_PLANO_IMPLEMENTACAO.md` (plano diagnóstico sobre `9ff22eb`) revalidado contra `AGENTE_01_DIAGNOSTICO.md`, `AGENTE_02_RASTREABILIDADE.md`, `AGENTE_03_DIVERGENCIAS.md`, `AGENTE_04_IMPLEMENTACAO.md` e `AGENTE_05_NAO_DOCUMENTADAS.md`.
**Estado observado:** HEAD `9ff22eb` (`release/2.0-baseline-de-avaliacao`), working tree com **21 arquivos modificados + 2 entradas `??`**; baseline reexecutado pelos agentes 01–05: **63/63 testes, 92,09% statements, 82,48% branches, 94,05% lines, 8/8 arquivos com threshold**. Nenhuma das correções prévias foi commitada.
**Regra de escrita desta onda:** somente este arquivo. Nenhum código, matriz, documento canônico ou workflow foi alterado; nenhum commit/push.

---

## 1. Convenções do plano

1. **Revisor de TODAS as tarefas: AGENTE 10** (revisão final/QA). Não é repetido nas linhas para economia de largura. O agente 10 não escreve código: produz parecer de aceite com evidência anexada.
2. **Responsável:** sempre um dos agentes 01–09. Os papéis de 06–10 não estão explicitados em arquivo no repositório (busca por `AGENTE_0[6-9]`/`AGENTE_10` sem ocorrências); foram inferidos da numeração dos documentos de auditoria e confirmados pelos relatórios 01–05. Qualquer correção de papel deve ser registrada na próxima versão deste plano.
   | Agente | Papel adotado | Área de escrita |
   |---|---|---|
   | 01 | Diagnóstico / revalidação de estado | relatório de revalidação na esteira |
   | 02 | Rastreabilidade e matrizes canônicas | `analise/matrizes/**`, `analise/dados/**` |
   | 03 | Divergências, segurança e correções críticas | backend de auth/config/gate, rotas, front com sinks XSS |
   | 04 | Implementação full stack | progresso, aula, sidebar, tema, HTML, PWA |
   | 05 | Funcionalidades não documentadas / contrato | `Docs/**`, `Back/docs/**`, config do Swagger |
   | 06 | Evidências técnicas, testes e CI | `Back/tests/**`, `Front/tests/**`, `jest.config.js`, CI, config/infra |
   | 07 | Planejamento (este documento) | `AGENTE_07_PLANEJAMENTO.md` |
   | 08 | Resumo executivo e decisões de produto | consolidação executiva da esteira |
   | 09 | Checklist/validação e coleta de campo | protocolos, dados brutos, checklist revalidado |
   | 10 | Revisão/QA final | pareceres de aceite (sem código) |
3. **Propriedade de escrita:** um único agente escreve cada arquivo por onda. Quando uma tarefa cruza arquivos de donos diferentes, ela é **fatiada** em tarefas com dependência explícita. A tabela §4 é a autoridade; conflito de escrita é bloqueio, não detalhe.
4. **Natureza:** `TÉCNICA` (executável com código/config no repositório), `HUMANA` (participantes, navegador, deploy, consentimento — nenhuma linha de código resolve), `DECISÃO` (produto/negócio precisa decidir antes de codar), `CONDICIONAL` (só executa se a decisão correspondente assim determinar).
5. **ID:** `REM-xx` = tarefa remanescente do plano antigo; `DEC-xx` = decisão de negócio. A coluna "Origem" mapeia para P-xx (plano antigo), F-xx (diagnóstico), D-xx (divergências), N-xx/REG-xx/S-xx/B-xx (achados novos), ND-xx (não documentadas), T-xx (testes de regressão sugeridos).
6. **Critério de evidência:** nenhuma tarefa é fechada por afirmação. Exige teste que falhe se a correção for revertida, log, artefato ou comando executado — mesma regra adotada pelo AGENTE 02 (§0).

---

## 2. Sumário executivo — contagem por prioridade

| Prioridade | Tarefas REM | Decisões DEC | Total | Técnicas | Humanas | Condicionais |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **P0 — Crítica** | **7** | 0 | **7** | 7 | 0 | 0 |
| **P1 — Alta** | **13** | 4 | **17** | 9 | 3 | 1 |
| **P2 — Média** | **15** | 2 | **17** | 12 | 1 | 2 |
| **P3 — Baixa** | **5** | 2 | **7** | 4 | 0 | 1 |
| **Total** | **40** | **8** | **48** | 32 | 4 | 4 |

**Leitura:** das 40 tarefas remanescentes, **32 são tecnicamente executáveis**, **4 dependem de validação humana** (REM-17/18/19/31) e **4 são condicionais a decisão** (REM-16, REM-28, REM-29, REM-40). As 8 decisões são pré-requisito de 9 tarefas/subtarefas (REM-04, 10, 16, 18, 28, 29, 30b, 37, 40). O plano antigo tinha 24 itens (P-01..P-24); 5 fecharam de fato (P-01, P-03, P-08, P-17 e o mecanismo de P-07/P-10), 3 fecharam no código mas reabriram por resíduo (P-02, P-04, P-05) e 2 mudaram de natureza (P-11 → conteúdo, P-13..16 → coleta).

**As 3 maiores dependências críticas:**
1. **Coleta humana P-13 → P-14/P-15 → TC-14..23 → reconciliação documental/dossiê** (REM-17 → 18/19 → 31 → 32/33/34/35). Nenhuma linha de código substitui participantes; é o caminho mais longo e o único irreversível por implementação.
2. **Decisões de produto DEC-01 (etapa resumo) e DEC-02 (URLs de vídeo) → RF06/RF07** (REM-29/30). O código do player e do `localStorage` já existe, mas 12/12 aulas estão com `url_video: null` e não há `resumo_concluido` no backend.
3. **Estabilização P0 + evidência DOM → homologação** (REM-01/02/03/04/05/06/07 + REM-15). XSS em `praticas.js`/`certificado.js`, `JWT_SECRET` sem fail-fast, regressão do cabeçalho, gate apenas no cliente e elegibilidade divergente do certificado bloqueiam segurança, RF03 e RF15 até que REM-15 entregue testes de front de verdade.

---

## 3. Prioridades corrigidas após a revalidação

O plano antigo tratava P-01..P-04 como "a executar" e dava P-07/P-10 como essencialmente resolvidos. O working tree inverte várias dessas leituras.

| Item | Prioridade antiga | Prioridade nova | Tarefa | Razão da correção (evidência) |
|---|---|---|---|---|
| XSS em `praticas.js` (`etapa.titulo`, `etapa.texto_instrucao`) | P-04/P0 — tido como resolvido pelo helper | **P0 (reaberto)** | REM-02 | `praticas.js:114-121` ainda interpola dado de `GET /content/praticas/:id` em `slide.innerHTML`; S-01/S-02 e B-02 classificados ALTA |
| XSS em `certificado.js` (`codigo`, `cargaHoraria`) | P-10/P1 — tido como resolvido | **P0 (promovido)** | REM-03 | `certificado.js:26,57,75`; S-03/S-04, B-01 e R-01; escape inconsistente com o resto do front |
| Regressão do cabeçalho ("Sala de Aula" → "Olá, nome!") | P-05/P1 | **P0 (promovido)** | REM-04 | REG-01/N-01: `sidebar.js:46-49` sobrescreve qualquer `.dash-greeting-title`; `aula.js:76` e `praticas.js:43` também escrevem no mesmo seletor |
| Escopo/Global da sidebar + links | P-05/P1 | **P1 (mantido, reescopado)** | REM-10/REM-11 | N-05: só 3/9 páginas; link "Conquistas" (`?panel=conquistas`) sem handler; "Aulas" duplica "Jornada" |
| `JWT_SECRET` no startup | P-02/P0 — tido como resolvido pelo 503 por request | **P0 (causa-raiz reaberta)** | REM-01 | D-02/B-10: `server.js:98-103` não valida; `/health` 200 (`server.js:86`) enquanto rotas autenticadas respondem 503; login sem secret gera 500 cru em `authService.js:48` |
| Token de usuário removido | P-02/P0 (implícito no mesmo item) | **P1 (explicitado)** | REM-08 | D-02 item 3/B-11: `authMiddleware.js:19-20` não checa existência; JWT de 7 dias opera em rotas sem `requireActiveUserId` |
| Gate do pré-teste no onboarding | P-07/P1 — tido como IMPLEMENTADO | **P0 (promovido)** | REM-05 | D-04/B-09/R-02/ND-26: `authController.js:40-49` conclui onboarding sem `diagnosticService.isPretesteConcluido` (`diagnosticService.js:259`); `qualityFlows.test.js:331-335` garante 200 sem diagnóstico |
| Elegibilidade do certificado | P-10/P1 — tido como IMPLEMENTADO | **P0 (promovido)** | REM-06/07 | N-02/R-04: `certificado.js:98` usa `onboarding_concluido` mas `progressService.js:203` exige `status='concluido' && percentual=100`; teste depende de `UPDATE` manual |
| Oráculo do gabarito via `POST /quiz/submit` | P-01/P0 — tido como fechado | **P1 + DECISÃO** | REM-16/DEC-04 | D-01 ressalva/A-4: cliente conhece todas as opções e `acertou` permite enumeração; pode ser feedback formativo aceito ou limite de tentativas |
| Corrida na emissão de certificado | fora do plano antigo | **P1 (novo)** | REM-14 | REG-05/T-10: `findCertificadoByUser` (`progressService.js:189`) e `createCertificado` (`:214`) fora da mesma transação; `UNIQUE` evita duplicata mas 2ª request vira 500 |
| CI sem teste de front (`node --check` apenas) | P-19/P2 | **P1 (promovido)** | REM-15 | REG-03/N-07: os P0 de XSS e a regressão da sidebar não têm evidência DOM; `Front/package.json:8` mantém `npm test` que falha sempre |
| Dependência oculta do Turso no Blueprint | fora do plano antigo (P-03 tido como fechado) | **P1 (novo)** | REM-13 | N-08: `render.yaml:24-27` com `sync: false`; `database.js:8` cai silenciosamente para SQLite efêmero se as variáveis faltarem |
| P-13..P-15 e TC-14..23 | P1/P1/P1 e P2 | **P1/P2 (inalterada, natureza explicitada)** | REM-17/18/19/31 | protocolos prontos, mas nenhuma sessão/resposta/dados pareados no repositório |
| P-20 reconciliação documental | P2 | **P2 (mantido, mas bloqueio de dossiê)** | REM-32..35 | D-09..D-40; contagens agora defasadas para 63 testes e 92,09% |

---

## 4. Matriz de propriedade de escrita (um agente por arquivo)

| Dono | Arquivos / globs | Tarefas que escrevem |
|---|---|---|
| **A03** | `Back/src/server.js`, `authMiddleware.js`, `authService.js`, `authController.js`, `diagnosticService.js`, `contentService.js`; `Back/src/routes/*.js`; `Back/src/utils/imageValidation.js`; `Front/public/script/api.js`, `praticas.js`, `certificado.js`, `dashboard.js`, `introducao.js`; `Back/tests/integration/authFlows.test.js`, `contentFlows.test.js`, `diagnosticStability.test.js` | REM-01, 02, 03, 05, 07, 08, 09, 11, 16, 22, 26, 28 |
| **A04** | `Back/src/services/progressService.js`, `Back/src/models/progressModel.js`, `Back/src/controllers/progressController.js`, `Back/src/migrations/*.js`; `Front/public/script/aula.js`, `sidebar.js`, `pre-teste.js`, `theme.js`; `Front/public/*.html`; `Front/public/style.css`, `manifest.json`, `sw.js`, `img/*` | REM-04, 06, 10, 12, 14, 25, 27, 29, 30, 36, 37, 38, 40 |
| **A05** | `Docs/**`, `Back/docs/**`, `Back/src/config/swagger.js` | REM-23, 33 |
| **A06** | `Back/jest.config.js`, `Back/tests/integration/qualityFlows.test.js`, `achievementsCatalog.test.js`, `Front/tests/**`, `Front/package.json`, `.github/workflows/backend-tests.yml`, `render.yaml`, `Back/src/config/database.js`, `storage.js`, `Back/src/utils/updateSummaries.js`, `migrateUploads.js` | REM-13, 15, 21, 24, 39 |
| **A02** | `analise/matrizes/**`, `analise/dados/**` (matrizes/CSV canônicos) | REM-32 |
| **A08** | `analise/esteira_implementacao/resumo_executivo.md` (novo; não sobrescrever o snapshot em `auditoria_implementacao/`) | REM-35, DEC-01..08 |
| **A09** | `analise/protocolos/**`, `analise/dados/**` (dados brutos coletados), `scripts/analysis/**`, `analise/esteira_implementacao/agentes/AGENTE_09_*.md` | REM-17, 18, 19, 31, 34 |
| **A01** | `analise/esteira_implementacao/agentes/AGENTE_01_*.md` (revalidação) | REM-20 |
| **A07** | `analise/esteira_implementacao/agentes/AGENTE_07_PLANEJAMENTO.md` | atualização viva deste plano |
| **A10** | nenhum arquivo de código/documento — pareceres de aceite | revisão de todas as linhas |

**Regras de conflito:**
- `analise/dados/**` tem dois donos por finalidade: A02 escreve **matrizes/CSV Derivadas**, A09 escreve **dados brutos coletados**. Se o mesmo arquivo precisar de ambos, A09 entrega primeiro e A02 consolida (dependência explícita em REM-31 → REM-32).
- `Front/public/script/sidebar.js` é A04, mas a raiz da regressão REM-04 envolve também `dashboard.js`/`praticas.js`/`aula.js` (A03/A04). A correção é **contrato único de seletor** decidido por DEC-05 e executado por A04 em `sidebar.js` + A03 em `dashboard.js`/`praticas.js` + A04 em `aula.js`, nessa ordem (REM-04 → REM-11).
- Nenhuma tarefa pode começar se o arquivo-alvo estiver em poder de outra tarefa não fechada na mesma onda.

---

## 5. Tarefas remanescentes — TÉCNICAS EXECUTÁVEIS

### 5.1 P0 — Crítica (7)

| ID | Tarefa (Origem) | Resp. | Dep. | Arquivos previstos | Estado inicial → Critério de aceitação |
|---|---|---|---|---|---|
| **REM-01** | Fail-fast de `JWT_SECRET` no boot + coerência `/health` e login (P-02 resíduo · D-02 · B-10 · T-02/T-03) | A03 | nenhuma | `Back/src/server.js`, `authService.js`, `authFlows.test.js` | Hoje `server.js:86` responde 200 e `authService.js:48` lança 500 cru. Aceite: sem secret em produção, processo encerra com log `CRITICAL` e código ≠ 0 (ou `/health` degradado 503, se DEC decidir disponibilidade); login sem secret → 503 com mensagem controlada; subprocesso de teste cobre o cenário; `render.yaml:20-21` já gera o valor, então o gate não quebra deploy pelo Blueprint. |
| **REM-02** | Sanitizar XSS em `praticas.js` (F-15 · S-01/S-02 · B-02 · P-04 reaberto) | A03 | REM-15 (evidência DOM; verificação estática imediata) | `Front/public/script/praticas.js`, fixture em `Front/tests/**` (A06) | `praticas.js:114-121` interpola `etapa.titulo`/`etapa.texto_instrucao` em `slide.innerHTML`. Aceite: nenhum dado da API entra cru em HTML; HTML intencional de `linksStep` (`:91-98`) preservado por sanitizador allowlist ou separação texto/HTML; fixture `<img src=x onerror=...>` renderiza como texto; etapas e navegação seguem funcionando. |
| **REM-03** | Sanitizar XSS em `certificado.js` + fail-closed do escape (F-15 · S-03/S-04 · B-01 · R-01 · T-11) | A03 | REM-15 (evidência DOM) | `Front/public/script/certificado.js`, `api.js` | `certificado.js:26,57,75` interpolam `codigo`/`cargaHoraria` sem escape; fallback `window.tmEscapeHtml || identity` degrada silenciosamente. Aceite: `:57` e `:75` usam `tmEscapeHtml`/`textContent`; ausência do helper aborta o render em vez de renderizar HTML cru; payload hostil vira texto; `api.js:6-10` permanece carregado antes dos consumidores. |
| **REM-04** | Corrigir regressão REG-01/N-01 do cabeçalho (P-05 · N-01 · REG-01 · T-07) | A04 | DEC-05 (contrato do seletor), REM-15 | `Front/public/script/sidebar.js`, contrato replicado em `aula.js`/`praticas.js`/`dashboard.js` por A03/A04 | `sidebar.js:46-49` troca qualquer `.dash-greeting-title` por "Olá, <nome>!"; `aula.js:76` e `praticas.js:43` também escrevem nesse seletor. Aceite: `injectSidebar('aulas')` preserva `<h1>Sala de Aula</h1>` de `aula.html:24`; hidratação restrita a placeholders explícitos (`data-greeting`/texto iniciado por "Olá"); teste DOM T-07 falha se a correção for revertida. |
| **REM-05** | Gate server-side do onboarding (P-07 resíduo · D-04 · B-09 · R-02 · ND-26 · T-08) | A03 | REM-23 (doc corrigida), A06 atualiza `qualityFlows.test.js:331-335` | `Back/src/controllers/authController.js`, `diagnosticService.js`, `authFlows.test.js` | `authController.js:40-49` marca `onboarding_concluido=1` sem pré-teste; helper `diagnosticService.js:259` existe e é usado só por `contentService.js:21,54`. Aceite: `PATCH /api/auth/onboarding` sem diagnóstico concluído → 403 com código acordado; com `status='completed'` → 200; quem já concluiu não é bloqueado (checar tentativa antes de exigir banco de questões — B-08/REM-09); teste de ponta a ponta no mesmo commit. |
| **REM-06** | Alinhar elegibilidade do certificado no backend (P-10 resíduo · N-02 · R-04) | A04 | nenhuma | `Back/src/services/progressService.js` | `progressService.js:203` exige linha em `progresso_modulo` com 100%, mas onboarding só atualiza `usuarios.onboarding_concluido` (`userModel.js:40-47`); teste usa `UPDATE` manual. Aceite: `emitirCertificado` espelha `contentService.js:116` (`isIntro && onboarding_concluido`), 400 desaparece para aluno elegível; teste de emissão sem `UPDATE` manual; remoção/ajuste da assertiva antiga por A06. |
| **REM-07** | Certificado: usar `GET /certificado` como fonte + diferenciar erros (B-12 · R-04) | A03 | REM-06, REM-03 (mesmo arquivo, sequencial) | `Front/public/script/certificado.js` | `certificado.js:92` engole 404/401/500 como "sem certificado"; disponibilidade é calculada no cliente (`:98-108`). Aceite: disponibilidade vem da API; erro de consulta é visível com `aria-live`; 400 de emissão tem mensagem específica; markup estático de `certificado.html` (flash) removido por A04 em REM-27. |

### 5.2 P1 — Alta (9 técnicas + 3 humanas + 1 revalidação)

| ID | Tarefa (Origem) | Resp. | Natureza | Dep. | Arquivos previstos | Estado inicial → Critério de aceitação |
|---|---|---|---|---|---|---|
| **REM-08** | Token de usuário removido / revogação (D-02 item 3 · B-11 · T-04) | A03 | TÉCNICA | REM-01 | `authMiddleware.js`, `authFlows.test.js` | `authMiddleware.js:19-20` confia só em assinatura/expiração. Aceite: JWT de usuário excluído → 401 em rota protegida; custo de 1 consulta por request aceito ou alternativa (blacklist/tokenVersion) documentada; teste de regressão. |
| **REM-09** | Fail-closed do gate com banco de questões ausente/inválido (B-08) | A03 | TÉCNICA | REM-05 (mesmo arquivo) | `Back/src/services/diagnosticService.js`, `diagnosticStability.test.js` | `diagnosticService.js:172` carrega o banco antes de ler a tentativa → 503 bloqueia até quem já concluiu. Aceite: tentativa `completed` bypassa `loadQuestionBank`; usuário novo recebe 503 legível sem path/stack; teste com arquivo inválido. |
| **REM-10** | Completar sidebar nas páginas acordadas (P-05 · N-05 · REG-01) | A04 | TÉCNICA | DEC-05, REM-04 | `sidebar.js`, HTMLs de `introducao`, `pre-teste`, `praticas`, `index`, `Login`, `Cadastro`, `404` | `injectSidebarMarkup` exige `.dashboard-wrapper`, presente só em 3/9 páginas. Aceite: `<aside.sidebar>` nas páginas do escopo decidido; `aria-current`/item ativo corretos; toggle e overlay funcionais; nenhuma duplicação de markup. |
| **REM-11** | `?panel=conquistas`, `?view=result` e sinks residuais do dashboard (D-38 · B-07 · S-06 · D-35/D-36) | A03 | TÉCNICA | REM-04 (contrato de seletor) | `Front/public/script/dashboard.js` | Links apontam para `home.html?panel=conquistas` e `?view=result`, mas `dashboard.js` não lê `URLSearchParams`; `item.id` vai dentro de `onclick` (`:453`); fallback de 4 badges diverge (`:70-75`) e `.stat-of` não atualiza módulos. Aceite: parâmetros abrem o painel/resultado corretos; `onclick` inline trocado por `data-*` + listener; fallback sincronizado com `achievements.js`; `mod.cor` validado por allowlist de cor em `:591`. |
| **REM-12** | Dark mode residual (P-06 · B-05/B-06) | A04 | TÉCNICA | nenhuma | `style.css`, `aula.html`, `404.html` | `--bg-soft` usado em `style.css:1337` não existe → `.auth-card` transparente; cores fixas em `:2470,2488-2489` e inline em `aula.html:64,99,112`; `404.html` não carrega `theme.js`. Aceite: variável definida em `:root`/`html.dark`; overrides para `.diagnostic-page`/`.achievement-panel`/ilhas claras; `theme.js` em 404; contraste validado por A09 no navegador. |
| **REM-13** | Fail-fast das variáveis Turso no Blueprint (N-08) | A06 | TÉCNICA | nenhuma | `render.yaml`, `Back/src/config/database.js`, `storage.js` | `render.yaml:24-27` usa `sync:false`; `database.js:8` cai para SQLite efêmero em sistema de arquivos volátil. Aceite: em produção, ausência de URL/token encerra boot com mensagem explícita; teste de config; dev local continua com SQLite; nenhuma regressão em `storage.js:22-24`. |
| **REM-14** | Idempotência concorrente na emissão (REG-05 · T-10) | A04 | TÉCNICA | REM-06 | `progressService.js`, `progressModel.js`, `qualityFlows.test.js` (A06) | `findCertificadoByUser` (`:189`) e `createCertificado` (`:214`) fora da mesma transação; `LIMIT 1` sem `ORDER BY`. Aceite: duas POSTs paralelas → 201 + 200 com o **mesmo** `codigo`; violação de `UNIQUE(usuario_id)` tratada como idempotência, não 500. |
| **REM-15** | Harness de testes de front + lint no CI (P-19 · REG-03 · N-07) | A06 | TÉCNICA | nenhuma | `Front/package.json`, `Front/tests/**`, `.github/workflows/backend-tests.yml`, `Back/jest.config.js` | CI só roda `node --check`; `Front/package.json:8` falha sempre. Aceite: `npm test --prefix Front` executa suíte jsdom (sinks, sidebar, modal, certificado); ESLint configurado; substitui `node --check` sem removê-lo; `npm audit --omit=dev --audit-level=high` preservado; **é a porta de evidência de REM-02/03/04**. |
| **REM-16** | Oráculo do gabarito — implementação se DEC-04 exigir (D-01 ressalva · A-4) | A03 | CONDICIONAL | DEC-04 | `contentService.js`, `progressService.js` (A04), `aula.js` (A04), testes | `POST /quiz/submit` devolve `acertou` e o cliente possui todas as opções. Aceite **se** DEC-04 = limitar: tentativas por usuário-questão ou feedback adiado, com teste e doc; **se** DEC-04 = aceitar: nenhuma linha de código, apenas registro da decisão. |
| **REM-17** | P-13 — coleta de N≥8 sessões de usabilidade V2 (PB-09) | A09 | **HUMANA** | REM-05, REM-06, REM-07 (estabilidade antes da rodada) | `analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2.md`, `..._template.csv`, `analise/dados/**` (bruto) | Protocolo e CSV vazios; nenhuma sessão. Aceite: N≥8, >90% conclusão, <5 min, primeiro clique <10 s, gravações com consentimento; artefatos brutos no repositório. **Bloqueio:** participantes, ferramenta de gravação, termo de consentimento. |
| **REM-18** | P-14 — nova medição UEQ-S V2 (PB-07 · ND-07) | A09 | **HUMANA** | REM-17, DEC-06 | `analise/protocolos/Questionario_UEQ-S_V2*`, `scripts/analysis/compare_ueqs_v2.py`, `analise/dados/**` | Nenhuma resposta V2 coletada. Aceite: QH V2 calculado, comparado ao baseline +0,31, meta canônica definida por DEC-06 (baseline +0,31 em `07_PLANO_IMPLEMENTACAO.md` × meta QH > +0,80 em `AGENTE_02`/checklist); script permanece somente leitura. |
| **REM-19** | P-15 — pareamento pré/pós + Teste T (PB-08) | A09 | **HUMANA** | REM-17 | `analise/dados/**`, `scripts/analysis/**` | Pré-teste existe em planilha; falta pós pareado. Aceite: N pareado, ganho calculado, Teste T ou equivalente; **PB-08 só deixa de ser II/parcial depois disto**. |
| **REM-20** | Revalidação final do estado pelo diagnóstico (agrupa F-01..F-20 + N-01..N-08) | A01 | TÉCNICA | REM-01..16 (todas as técnicas de P0/P1) | `analise/esteira_implementacao/agentes/AGENTE_01_*.md` (novo) | Baseline anterior: 10 confirmados, 7 resolvidos, 3 parciais, 8 novos. Aceite: reexecutar 63→N testes/cobertura, `git status`, `node --check`; tabela ANTES×DEPOIS atualizada; nenhum item marcado ✅ sem evidência. |

### 5.3 P2 — Média (12 técnicas + 1 humana + 2 condicionais)

| ID | Tarefa (Origem) | Resp. | Natureza | Dep. | Arquivos previstos | Estado inicial → Critério de aceitação |
|---|---|---|---|---|---|---|
| **REM-21** | Cobrir erros de `progressController` (P-18) | A06 | TÉCNICA | nenhuma | `Back/tests/integration/qualityFlows.test.js` | Linhas `:13-15,22,31,70-72,76-78,125` sem teste; margem 84,81% vs gate 80% (4,81 p.p.). Aceite: 404 de foto, 401, 400 de `praticaId`, erro do GET certificado assertados; margem >5 p.p. |
| **REM-22** | Anotações OpenAPI nas rotas (P-21 · D-34 · ND-06) | A03 | TÉCNICA | REM-05, REM-07 (contrato estável) | `Back/src/routes/*.js` | `swagger.js:32` aponta para rotas sem `@openapi`; `specs.paths` vazio. Aceite: todas as rotas públicas anotadas; `/api-docs` com paths; inclui `GET /certificado`, `GET /evidencias/:token/foto`, 503 do auth. |
| **REM-23** | Documentação do contrato de API (P-07/P-10 · D-03 · ND-01/16/17/26/27/28 · R-06) | A05 | TÉCNICA | REM-05, REM-22 | `Docs/API_Documentation.md`, `Back/docs/diagnostic-content-contract.md`, `Back/src/config/swagger.js` | `Docs/API_Documentation.md:129-131` afirma onboarding sem pré-teste; não cita novas rotas/ids. Aceite: contrato único client/server, 201/200 + `jaEmitido`, 503, projeção sem `correta`, política de versão do banco aprovado v1.0; zero contradições com `qualityFlows.test.js`. |
| **REM-24** | Scripts utilitários quebrados (P-21 · F-17 · D-32/D-33) | A06 | TÉCNICA | nenhuma | `Back/src/utils/updateSummaries.js`, `migrateUploads.js` | `updateSummaries.js:115` atualiza coluna `resumo` inexistente; `migrateUploads.js:21` classifica `/api/progress/...` como missing. Aceite: SQL contra coluna real; URLs BLOB reconhecidas; `--dry-run`/`--force` testados. |
| **REM-25** | `continuarNoModulo` no backend (D-40) | A04 | TÉCNICA | REM-14 (mesmo arquivo) | `Back/src/services/progressService.js` | `progressService.js:175` descarta o campo ao montar `proximoPasso`. Aceite: prática em módulo não concluído devolve `continuarNoModulo === true`; teste T-09. |
| **REM-26** | `continuarNoModulo` no front (D-40) | A03 | TÉCNICA | REM-25 | `Front/public/script/praticas.js` | `praticas.js:247-249` lê campo inexistente. Aceite: front consome o campo real; botão de avanço desabilitado/redirecionado conforme o sinal do backend. |
| **REM-27** | Hardcodes e denominadores (P-24 · F-18 · B-15/B-16 · D-36) | A04 | TÉCNICA | REM-10 (mesmo HTML) | `aula.html`, `certificado.html`, `home.html`, `sidebar.js` | "Matheus"/"M" em `aula.html:31,33` e `certificado.html:34,36`; "de 14"/"de 16"; `sidebar.js:182` com `TOTAL_AULAS=14` vs 12 aulas; flash do markup estático de `certificado.html:72-81`. Aceite: nenhum dado fixo na UI; contagem dinâmica da API; flash removido. |
| **REM-28** | RNF07 — WEBP × JPG/PNG (RNF07 · ND-10) | A03 | CONDICIONAL | DEC-03 | `Back/src/utils/imageValidation.js`, `progressRoutes.js` | requisito diz só JPG/PNG; `imageValidation.js:5,16` aceita WEBP; `progressRoutes.js:21` devolve `LIMIT_FILE_SIZE` em inglês. Aceite **se** DEC-03 = rejeitar WEBP: magic bytes/allowlist e 415; **se** = aceitar: requisito atualizado e mensagem 413 traduzida. |
| **REM-29** | Persistência backend da etapa resumo (P-12 · RF07) | A04 | CONDICIONAL | DEC-01 | `Back/src/services/progressService.js`, `progressModel.js`, `Back/src/migrations/*.js` | `progressService.js:26-49` só grava `video_assistido`; `resumo_concluido` existe apenas no `localStorage`. Aceite **se** DEC-01 = persistir: coluna + migration + serviço + teste, sobrepondo storage local; **se** = client-only: documentar RF07 como tal e fechar sem código. |
| **REM-30** | Player de vídeo — endurecimento do código (P-11 · D-06 · B-14) | A04 | TÉCNICA | REM-12 (mesmo HTML), DEC-02 só para conteúdo | `Front/public/script/aula.js`, `aula.html` | `aula.js:92-108` cria `<video>` com `video.src` sem validar esquema; fallback só muda `aria-label` e deixa botão de play inerte. Aceite: `new URL()` + allowlist http(s); fallback com texto visível de indisponibilidade; "concluir vídeo" continua independente da reprodução. **Conteúdo (12 URLs) é REM-30b/DEC-02, humano.** |
| **REM-31** | P-16 — preencher TC-14..23 e vincular PBs | A09 | **HUMANA** | REM-17, REM-18, REM-19, REM-15, REM-12 (Lighthouse) | `analise/protocolos/**`, `analise/dados/**` (bruto); A02 consolida `analise/matrizes/05_matriz_testes.csv` em REM-32 | TCs seguem "Planejado"; sem artefato Lighthouse/contraste nem resultados de sessão. Aceite: 23 TCs com resultado e evidência; PB-04/05/07/08/09 vinculados; passagem de bastão a A02. **Bloqueio:** participantes e navegador para TC-15/16/17/18/20. |
| **REM-32** | P-20 — reconciliação das matrizes canônicas (F-10..F-14 · PB-15 · D-15/D-16/D-21) | A02 | TÉCNICA | REM-31 | `analise/matrizes/Matriz_Consolidada_de_Problemas.md`, `analise/matrizes/README.md`, `analise/dados/02_backlog_melhorias.csv` | Síntese 19 (14+3+1+1) para 18 PBs; hash declarado `DE0E9AD7…` vs real `C343BA82…`; PB-08 marcado RESOLVIDO; WAL/txQueue/compensação inexistentes; contagens 55/60/62. Aceite: 18 coerente, hash real, PB-08 parcial até REM-19, sem WAL, 63 → N testes e 92,09% → novo valor. |
| **REM-33** | P-20 — reconciliação dos 12 documentos (D-17..D-40) | A05 | TÉCNICA | REM-32, REM-23 | `Docs/**`, `analise/**` (exceto diretório de auditoria congelado) | D-09..D-40 abertos; Overview 2.0 já descreve player que o dump não suporta; SUS × UEQ-S; 13 links `file:///.../Do2anjos/...`. Aceite: checklist D-09..D-40 fechado um a um, sem sobrescrever `analise/auditoria_implementacao/**`. |
| **REM-34** | Revalidação do checklist de validação | A09 | TÉCNICA | REM-32 | `analise/esteira_implementacao/agentes/AGENTE_09_*.md` (novo) | `09_CHECKLIST_VALIDACAO.md` é snapshot de 28/11 com 62 testes. Aceite: todas as colunas "Revalidar" preenchidas com evidência; regras 1–6 respeitadas; parcial nunca conta como concluído. |
| **REM-35** | Consolidação executiva da esteira | A08 | TÉCNICA | REM-32, REM-33, REM-34 | `analise/esteira_implementacao/resumo_executivo.md` (novo) | `08_RESUMO_EXECUTIVO.md` diz 62 testes/46,3%/92,21% e recomenda fechar P-01/P-02/P-09. Aceite: indicadores recalculados com a regra de status primário do AGENTE 02, decisões DEC registradas, parecer de homologação com A10. |

### 5.4 P3 — Baixa (5)

| ID | Tarefa (Origem) | Resp. | Dep. | Arquivos previstos | Estado inicial → Critério de aceitação |
|---|---|---|---|---|---|
| **REM-36** | Foco do review do pré-teste (P-22 · B-17 · F-19) | A04 | REM-12 | `pre-teste.html`, `pre-teste.js` | `pre-teste.html:30` não tem `tabindex="-1"`; `pre-teste.js:112` foca `<h2>` (no-op); não há link "Voltar" durante o preenchimento. Aceite: foco efetivo no container, Tab/Shift+Tab consistentes, saída sem recarregar. |
| **REM-37** | PWA instalável (P-23 · B-18 · F-20) | A04 | DEC-08 (assets de design) | `manifest.json`, `sw.js`, `img/icon-192.png`, `img/icon-512.png`, HTMLs | Mesmo PNG 1024×1024 declarado como 192 e 512; nenhum `serviceWorker.register`. Aceite: ícones reais nas duas sizes, service worker registrado, Lighthouse PWA instalável (evidência A09). |
| **REM-38** | Limpeza/escopo das chaves de etapa (N-06) | A04 | REM-29 | `Front/public/script/aula.js` | `tm_aula_<id>_<etapa>_done` não escopado por usuário e não limpo após conclusão. Aceite: chave por usuário+aula+etapa; limpeza controlada ao concluir; degradação segura sem `localStorage`. |
| **REM-39** | Legado de reconciliação e `/uploads` efêmero (ND-11 · REG-04) | A06 | nenhuma | `Back/src/config/storage.js`, docs de contrato (A05) | Rotina de `*.part` virou no-op em produção sem `DATA_DIR`; `server.js:54` serve diretório volátil. Aceite: ND-11 documentado como legado mantido (sem remoção por ausência de doc); risco REG-04 registrado com decisão; nenhuma mudança em `server.js` sem novo task. |
| **REM-40** | Código de certificado previsível (REG-06) | A04 | DEC-07 | `Back/src/services/progressService.js` | `progressService.js:212` gera `TM-<userId>-<base36 timestamp>`. Aceite **se** DEC-07 = endurecer: código imprevisível mantendo idempotência e 200/201; **se** = aceitar: risco registrado e documentado. |

---

## 6. Tarefas DEPENDENTES DE VALIDAÇÃO HUMANA (separação explícita)

> **Nenhuma destas é resolvida por código.** São as únicas tarefas cujo critério de aceitação exige participantes, consentimento, deploy ou navegador real. O kit já existe em `analise/protocolos/` e `scripts/analysis/compare_ueqs_v2.py`; o que falta é execução e evidência bruta.

| ID | O que exige humano | Quem/bloqueio | Não pode ser marcado como concluído antes de |
|---|---|---|---|
| **REM-17 (P-13)** | 8 participantes, gravação consentida, aplicação do protocolo V2, cronômetro | A09; participantes + termo de consentimento + ferramenta de gravação | existirem gravações e planilha bruta com N≥8, >90% conclusão, <5 min, 1º clique <10 s |
| **REM-18 (P-14)** | aplicação do UEQ-S V2 aos mesmos participantes e cálculo do QH | A09; depende de REM-17 + DEC-06 (meta canônica) | haver respostas V2 e comparador executado contra o baseline +0,31 |
| **REM-19 (P-15)** | pós-teste pareado ao pré-teste já existente e Teste T | A09; depende de REM-17 | haver pares e ganho calculado — PB-08 continua parcial até aqui |
| **REM-31 (P-16 / TC-14..23)** | navegador real, leitor de tela, Lighthouse, contraste, cold restart, cronômetro e sessões gravadas | A09; depende de REM-17/18/19 + REM-15 + REM-12 | os 23 TCs terem resultado/evidência anexada e vínculo com PBs |
| **REM-30b (P-11 conteúdo)** | 12 URLs de vídeo válidas e licenciadas | A08/produto + dono do conteúdo; DEC-02 | `db_dump.json` deixar de ter 12/12 `url_video: null` |
| **REM-37 (P-23 assets)** | exportação de ícones 192/512 pelo design | A08/design; DEC-08 | os PNGs reais existirem no repositório |
| **REM-13/REM-01 validação em produção** | acesso ao Render para confirmar deploy limpo pelo Blueprint e boot com secret | A06 + operação; sem exigência de faturamento | haver log/check-run de deploy com `/api/diagnostic` 200 e `/health` coerente |

**Regra de ouro (atualizada):** não iniciar REM-17 (coleta) antes de REM-05 + REM-06 + REM-07 estarem fechados e revalidados por REM-20; não encerrar REM-32 (matriz) antes de REM-31; não reclassificar PB-08 como RESOLVIDO antes de REM-19.

---

## 7. Decisões de negócio (DEC-01..DEC-08)

Todas têm responsável **A08** e revisor **A10**, não escrevem código e podem ser tomadas **em paralelo** com a Onda 1. Cada decisão desbloqueia tarefas específicas.

| ID | Prio | Decisão necessária | Opções | Desbloqueia | Impacto se não decidida |
|---|---|---|---|---|---|
| **DEC-01** | P1 | **P-12 / etapa resumo**: persistir no backend ou documentar como client-only? | (a) nova coluna/migration + serviço; (b) RF07 reescrito como "registro local" | REM-29 | RF07 permanece PI; estado some ao trocar dispositivo (R-03) |
| **DEC-02** | P2 | **P-11 / URLs de vídeo**: quais são as 12 URLs reais e quem as fornece? | (a) conteúdo licenciado; (b) manter placeholder e reescrever RF06 | REM-30b | Player implementado mas nunca exercitado (0/12) |
| **DEC-03** | P2 | **RNF07 / WEBP**: aceitar WEBP no requisito ou rejeitar no código? | (a) atualizar RNF07; (b) remover aceitação em `imageValidation.js` | REM-28 | Requisito ≡ implementação nunca convergem |
| **DEC-04** | P1 | **Oráculo do gabarito**: feedback imediato é comportamento formativo aceito? | (a) documentar como aceito; (b) limitar tentativas/atrasar feedback | REM-16 | "Gabarito protegido" continua afirmação frágil |
| **DEC-05** | P1 | **Escopo da sidebar**: todas as 9 páginas ou só autenticadas? Qual é o contrato do `.dash-greeting-title`? | (a) global (inclui auth/landing); (b) só dashboard/aula/certificado/práticas | REM-04, REM-10 | Correção da regressão não tem alvo definido; conflito entre 4 escritores do seletor |
| **DEC-06** | P1 | **Meta QH V2**: +0,31 (baseline do plano) ou >+0,80 (checklist)? | (a) +0,31; (b) >+0,80; (c) ambos com horizontes distintos | REM-18 | Critério de aceite da UEQ-S V2 é contraditório |
| **DEC-07** | P3 | **REG-06**: código do certificado precisa ser imprevisível? | (a) endurecer; (b) aceitar e documentar | REM-40 | Risco registrado sem desfecho |
| **DEC-08** | P3 | **PWA**: investir em ícones 192/512 + service worker agora? | (a) sim; (b) diferir e reescrever critério | REM-37 | Manifest declara sizes inexistentes |

---

## 8. Grafo de dependências e paralelização

### 8.1 Grafo (setas = "antes de")

```
ONDA 0 — decisões (A08, paralelas, sem arquivos de código)
  DEC-01 ──► REM-29        DEC-02 ──► REM-30b (humano)
  DEC-03 ──► REM-28        DEC-04 ──► REM-16 (condicional)
  DEC-05 ──► REM-04 ──► REM-10
  DEC-06 ──► REM-18        DEC-07 ──► REM-40   DEC-08 ──► REM-37

ONDA 1 — P0 (paralelizável entre donos; sequencial dentro do mesmo dono)
  A03: REM-01 ─┐
       REM-02 ─┤ (arquivos distintos: server/authService | praticas.js | certificado.js)
       REM-03 ─┤
       REM-05 ─┘  └─► REM-23 (A05), REM-22 (A03)
  A04: REM-04 ──► REM-06 ──► REM-07(A03)
                    └──────► REM-14 ──► REM-25 ──► REM-26(A03)
  A06: REM-15 ──► (evidência DOM de REM-02/03/04)
       REM-13 (config) ──► validação de deploy

ONDA 2 — P1 técnico + revalidação
  REM-08 ← REM-01     REM-09 ← REM-05     REM-11 ← REM-04
  REM-12 (livre)      REM-16 ← DEC-04     REM-21 (A06, livre)
  REM-01..16 ──► REM-20 (A01 revalida) ──► gate de homologação

ONDA 3 — coleta (HUMANA; só após REM-20)
  REM-17 ──┬──► REM-18 (← DEC-06)
           ├──► REM-19 ──┐
           └──► REM-31 ←─┴──► REM-32 (A02) ──► REM-33 (A05)
                                   ├─────────► REM-34 (A09)
                                   └─────────► REM-35 (A08) ──► parecer A10

ONDA 4 — P2/P3 residuais (paralelos, respeitando dono de arquivo)
  REM-22/23/24/27/36/38/39 livres após decisões/remaps
  REM-28 ← DEC-03   REM-29 ← DEC-01   REM-30 ← DEC-02   REM-37 ← DEC-08   REM-40 ← DEC-07
```

### 8.2 O que pode paralelizar sem conflito de escrita

| Onda | Agente | Tarefas | Arquivos tocados | Conflito com outro agente? |
|---|---|---|---|---|
| 0 | A08 | DEC-01..08 | nenhum código | **Não** |
| 1 | A03 | REM-01, 02, 03, 05 | `server.js`/`authService.js`, `praticas.js`, `certificado.js`, `authController.js`/`diagnosticService.js` | **Não** — arquivos distintos entre si |
| 1 | A04 | REM-04, 06 | `sidebar.js`+HTML, `progressService.js` | **Não** |
| 1 | A06 | REM-13, 15 | `render.yaml`/config, `Front/tests/**`/CI | **Não** |
| 2 | A03 | REM-07, 08, 09, 11, 16, 22, 26, 28 | `certificado.js`, `authMiddleware.js`, `diagnosticService.js`, `dashboard.js`, rotas, `praticas.js`, validação | **Não entre si** (sequenciar por arquivo); REM-07/26 dependem de A04 |
| 2 | A04 | REM-10, 12, 14, 25 | HTML/`style.css`, `progressService.js`/`progressModel.js` | **Não** |
| 2 | A05 / A01 | REM-23 / REM-20 | `Docs/**` / relatório da esteira | **Não** |
| 3 | A09 / A02 | REM-17..19, 31 → REM-32 | dados brutos → matrizes | **Handoff obrigatório** (A09 entrega antes de A02 consolidar) |
| 4 | A03/A04/A06 | REM-21, 24, 27, 28, 29, 30, 36..40 | conforme tabela §4 | **Não**, desde que DEC resolvidas |

**Regras de paralelismo:**
- Duas tarefas do **mesmo agente** podem correr em paralelo se os arquivos forem distintos; se coincidirem, aplicar a ordem do grafo.
- A troca de uma tarefa entre agentes só ocorre por **handoff explícito** com tarefa anterior marcada como fechada por A10 (ex.: A09 → A02 em REM-31 → REM-32).
- `REM-15` é a única tarefa da qual múltiplos P0 dependem para **evidência**; deve ser priorizada na Onda 1 mesmo sendo P1.

---

## 9. Bloqueios e critérios de homologação

| Bloqueio | Tarefas afetadas | Desbloqueio |
|---|---|---|
| Participantes/consentimento/gravação | REM-17, 18, 19, 31 | agendamento da rodada V2 com o protocolo pronto |
| Decisões de produto não tomadas | REM-04, 10, 16, 28, 29, 30b, 37, 40 | A08 publicar DEC-01..08 com parecer A10 |
| Contrato de onboarding contraditório (`Docs/API_Documentation.md:129-131` × `introducao.js:71-76`) | REM-05, 22, 23 | DEC sobre regra canônica + teste de ponta a ponta |
| Testes de front ausentes | REM-02, 03, 04, 31 | REM-15 (jsdom + ESLint no CI) |
| Elegibilidade do certificado divergente | REM-07, 14, homologação RF15 | REM-06 + REM-07 + teste sem `UPDATE` manual |
| Config Turso/secret sem fail-fast | REM-01, 13, validação de deploy | REM-01 + REM-13 + log de deploy limpo |
| Matriz canônica/hash divergentes | REM-32, 33, 34, 35 | REM-31 (resultados) antes de reescrever a matriz |
| Diretório de auditoria congelado | REM-33, 35 | criar novos arquivos em `analise/esteira_implementacao/`; **não** sobrescrever `analise/auditoria_implementacao/**` |

**Definition of Done da esteira (proposta, revisão A10):**
1. Tarefa fechada só com evidência anexada (teste que falha ao reverter, log, artefato ou comando).
2. `npm test` e `npm run test:coverage` em `Back/` com 0 falhas e thresholds preservados; nova cobertura registrada no plano.
3. `node --check` e suíte jsdom do front (após REM-15) sem erros.
4. Propriedade de escrita respeitada; nenhum arquivo com dois autores na mesma onda.
5. Parcial nunca conta como concluído; requisito `II`/`PI`/`BL` só muda de status com a evidência correspondente.
6. PB-08 permanece parcial até REM-19; P-13..15 e TC-14..23 permanecem bloqueados até coleta.

---

## 10. Rastreabilidade plano antigo → plano remanescente

| Plano antigo | Situação | Tarefas remanescentes |
|---|---|---|
| P-01 gabarito | Fechado de fato; ressalva de oráculo | REM-16 + DEC-04 |
| P-02 middleware | Parcial (503 ok; causa-raiz não) | REM-01, REM-08 |
| P-03 Blueprint | Fechado no repo; dependência oculta | REM-13 + validação de deploy |
| P-04 escape/XSS | Parcial — sinks altos reabertos | REM-02, REM-03, REM-11, REM-15 |
| P-05 sidebar | Parcial + regressão | REM-04, REM-10, REM-11, DEC-05 |
| P-06 dark mode | Parcial | REM-12 |
| P-07 gate onboarding | Front ok, backend faltando | REM-05, REM-09, REM-23 |
| P-08 persistência etapas | Fechado no cliente; fontes múltiplas | REM-29, REM-38 |
| P-09 quiz teclado | Fechado no modal; resíduo de foco | REM-11 (dashboard), REM-36 (review) |
| P-10 certificado | Parcial + regressão de elegibilidade | REM-06, REM-07, REM-14, REM-40 |
| P-11 player vídeo | Código presente, conteúdo ausente | REM-30 + REM-30b + DEC-02 |
| P-12 etapa resumo | Parcial, decisão em aberto | REM-29 + DEC-01 |
| P-13 / P-14 / P-15 | Bloqueados (humanos) | REM-17 / REM-18 / REM-19 |
| P-16 TC-14..23 | Bloqueado (humano) | REM-31 |
| P-17 thresholds | Fechado | monitorar em REM-20 |
| P-18 erros progressController | Aberto | REM-21 |
| P-19 CI | Parcial, promovido | REM-15 |
| P-20 reconciliação documental | Aberto | REM-32, REM-33, REM-34, REM-35 |
| P-21 Swagger/scripts | Aberto | REM-22, REM-23, REM-24, REM-39 |
| P-22 foco do review | Aberto | REM-36 |
| P-23 PWA | Aberto | REM-37 + DEC-08 |
| P-24 hardcodes | Parcial | REM-27 |
| Fora do plano antigo | Novos/ressalvas | REM-13 (N-08), REM-14 (REG-05), REM-16 (A-4), REM-38 (N-06), REM-39 (ND-11/REG-04), REM-40 (REG-06) |

---

## 11. Atualização viva deste plano (próximas ondas)

Este arquivo é o índice vivo da esteira. A cada onda, A07 deve:
1. atualizar a coluna de estado das tarefas (abrir uma coluna `Estado` com `BACKLOG | EM ANDAMENTO | AGUARDANDO A10 | FECHADO | BLOQUEADO`);
2. reorganizar o grafo se uma dependência mudar, registrando a revisão com data;
3. recontar prioridades e naturezas (§2) e os "3 maiores dependências críticas";
4. registrar decisões DEC tomadas e tarefas que deixaram de ser condicionais;
5. inserir a evidência de fechamento aprovada por A10 (teste/log/artefato) ao lado do ID;
6. **nunca** alterar código, matrizes ou os snapshots em `analise/auditoria_implementacao/**`.

**Premissas/limitações desta versão:** papéis de A06–A10 inferidos (não há definição explícita no repositório); validação em navegador/leitor de tela/Lighthouse/Render/DOCX-PDF-PPTX está fora do alcance estático e foi classificada como humana; os números de linha citados refletem o working tree observado em 28/11/2026 e devem ser reconferidos por quem implementar.
