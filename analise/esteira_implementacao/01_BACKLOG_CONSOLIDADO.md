# 01 — Backlog Consolidado — TeacherMakers

**Revisor de todas as tarefas:** AGENTE 10 · **Origem:** nove arquivos de auditoria + relatórios 01–10 da esteira.
**Regra:** um único proprietário por tarefa; status atualizado em `03_CONTROLE_EXECUCAO.md`.

| ID | Origem | Descrição | Prio | Responsável | Revisor | Dependências | Arquivos | Status | Aceitação | Evidências | Bloqueios |
|---|---|---|---|---|---|---|---|---|---|---|---|
| REM-01 | D-02 / F-02 / P-02 | `JWT_SECRET`: fail-fast no boot, login sem secret → 503, `/health` coerente | P0 | A03 | A10 | — | `server.js`, `authService.js`, `authFlows.test.js` | EM IMPLEMENTAÇÃO | sem secret em prod → boot aborta com log CRITICAL; login → 503 controlado; teste cobre | teste novo + log | — |
| REM-02 | F-15 / P-04 / S-01,S-02 | XSS em `praticas.js` (`etapa.titulo`, `texto_instrucao`) | P0 | A03 | A10 | — | `praticas.js` | EM IMPLEMENTAÇÃO | payload `<img onerror>` renderiza como texto; HTML intencional preservado | teste jsdom | — |
| REM-03 | F-15 / B-01 | XSS em `certificado.js` (`codigo`, `cargaHoraria`) + escape fail-closed | P0 | A03 | A10 | — | `certificado.js`, `api.js` | EM IMPLEMENTAÇÃO | nenhum dado cru em `innerHTML`; ausência do helper aborta render | teste jsdom | — |
| REM-04 | REG-01 / N-01 / F-03 | Regressão do `<h1>Sala de Aula</h1>` sobrescrito | P0 | A04 | A10 | DEC-05 | `sidebar.js`, `aula.html` | EM IMPLEMENTAÇÃO | `injectSidebar('aulas')` preserva o título; um único `<h1>` por página | teste DOM | — |
| REM-05 | D-04 / P-07 / R-02 | Gate server-side do onboarding (exigir pré-teste) | P0 | A03 | A10 | — | `authController.js`, `diagnosticService.js`, `qualityFlows.test.js`(A06) | EM IMPLEMENTAÇÃO | `PATCH /onboarding` sem diagnóstico → 403; com `completed` → 200 | teste de integração | teste antigo institutionalizava o bypass — alteração justificada |
| REM-06 | N-02 / R-04 / RF15 | Elegibilidade do certificado alinhar intro via `onboarding_concluido` | P0 | A04 | A10 | — | `progressService.js` | EM IMPLEMENTAÇÃO | emissão sem `UPDATE` manual de `progresso_modulo` da intro | teste de integração | — |
| REM-07 | B-12 / R-04 | `GET /certificado` como fonte e erro visível | P0 | A03 | A10 | REM-03, REM-06 | `certificado.js` | PLANEJADO | status vem da API; 401/404/500 com mensagem `aria-live` | teste jsdom | — |
| REM-08 | D-02 / B-11 | Token de usuário removido → 401 | P1 | A03 | A10 | REM-01 | `authMiddleware.js`, `authFlows.test.js` | PLANEJADO | JWT de usuário inexistente rejeitado em rota protegida | teste | — |
| REM-09 | B-08 | Fail-closed do gate quando banco de questões inválido | P1 | A03 | A10 | REM-05 | `diagnosticService.js`, `diagnosticStability.test.js` | PLANEJADO | tentativa `completed` não bloqueada por 503 de config | teste | — |
| REM-10 | N-05 / F-03 | Sidebar nas páginas autenticadas; parâmetros de URL | P1 | A04/A03 | A10 | REM-04 | `sidebar.js`, HTMLs, `dashboard.js` | PLANEJADO | `<aside.sidebar>` nas 6 páginas, item ativo correto, `?panel=conquistas` funcional | teste DOM | — |
| REM-11 | B-05,B-06 / F-05 | Dark mode residual (`--bg-soft`, `theme.js` na 404) | P1 | A04 | A10 | — | `style.css`, `aula.html`, `404.html` | PLANEJADO | variáveis definidas; sem ilhas claras; tema aplicado na 404 | evidência visual (A09) | validação em navegador |
| REM-12 | N-08 | Fail-fast das variáveis Turso no build | P1 | A06 | A10 | — | `render.yaml`, `database.js` | PLANEJADO | produção sem URL/token aborta com mensagem; dev local intacto | teste de config | deploy real (humano) |
| REM-13 | REG-05 / T-10 | Idempotência concorrente na emissão de certificado | P1 | A04 | A10 | REM-06 | `progressService.js`, `progressModel.js` | PLANEJADO | 2 POSTs paralelas → 201+200 mesmo código | teste | — |
| REM-14 | REG-06 / DEC-07 | Código de certificado imprevisível | P1 | A04 | A10 | REM-13 | `progressService.js` | PLANEJADO | `crypto.randomBytes` mantendo unicidade/idempotência | teste | — |
| REM-15 | F-10..F-14 / D-15,D-16 | Reconciliação documental (síntese 18, hash, contagens 63) | P1 | A02/A05 | A10 | ONDA 6 | `analise/matrizes/**`, `Docs/**`, `consolidacao/**` | PLANEJADO | sem divergências D-09..D-40 abertas nos documentos da esteira | relatório | participantes para PB-08/09 |
| REM-16 | P-13..P-15 / TC-14..23 | Coletas V2 (N≥8, UEQ-S, pareamento) | P1 | A09 | A10 | estabilidade P0 | protocolos, dados brutos | DEPENDENTE DE VALIDAÇÃO HUMANA | dados reais com consentimento | nenhum ainda | participantes, gravação, consentimento |
| REM-17 | P-17/P-18/P-19 | Testes de erro do `progressController`, CI e lint/front | P2 | A06 | A10 | — | `qualityFlows.test.js`, `Front/package.json`, `Front/tests/**`, CI | EM IMPLEMENTAÇÃO | erros 404/401/400 cobertos; `npm test --prefix Front` executa suíte real | logs | — |
| REM-18 | P-21 / F-16 | Swagger com paths documentados | P2 | A03 | A10 | contrato estável | `Back/src/routes/*.js` | PLANEJADO | `specs.paths` não vazio; inclui rotas novas | teste de spec | — |
| REM-19 | P-21 / F-17 | Scripts utilitários (`updateSummaries`, `migrateUploads`) | P2 | A06 | A10 | — | `Back/src/utils/*.js` | PLANEJADO | SQL usa coluna real; BLOB reconhecido; dry-run funcional | execução | — |
| REM-20 | P-22/P-23/P-24 | Foco, PWA, hardcodes e denominadores | P2/P3 | A04 | A10 | DEC-08 | `pre-teste.*`, `manifest.json`, HTMLs, `sidebar.js` | PLANEJADO | foco gerenciado; sem "Matheus"/"14/16"; ícones reais | evidência | assets de design |
| REM-21 | P-12 / RF07 | Etapa "resumo" client-only documentada | P2 | A05 | A10 | DEC-01 | `Docs/Elicitacao_Requisitos.md`, `consolidacao/**` | PLANEJADO | requisito ≡ implementação | doc | — |
| REM-22 | P-11 / RF06 | Player: validar esquema da URL e fallback visível | P2 | A04 | A10 | — | `aula.js`, `aula.html` | PLANEJADO | `new URL` + allowlist http(s); texto de indisponibilidade | teste | 12 URLs de vídeo (humano) |
| REM-23 | D-40 | `continuarNoModulo` no back e no front | P2 | A04/A03 | A10 | — | `progressService.js`, `praticas.js` | PLANEJADO | campo preservado e consumido | teste | — |
| REM-24 | F-18 / D-35,D-36,D-37 | Hidratação de identidade e denominadores | P2 | A04 | A10 | REM-10 | HTMLs, `dashboard.js`, `sidebar.js` | PLANEJADO | nenhum dado fixo na UI | teste DOM | — |
| REM-25 | F-19 / P-22 | Foco em modais e review do pré-teste | P3 | A04 | A10 | — | `pre-teste.*`, `dashboard.js` | PLANEJADO | `tabindex=-1`, foco efetivo, restauração | teste DOM | — |
| REM-26 | F-20 / P-23 | PWA (ícones 192/512 + service worker) | P3 | A04 | A10 | DEC-08/asset | `manifest.json`, `sw.js` | PLANEJADO | instalável com ícones reais | Lighthouse (humano) | assets de design |

**Estados:** IDENTIFICADO · EM REVISÃO · CONFIRMADO · INVALIDADO · PLANEJADO · EM IMPLEMENTAÇÃO · EM TESTES · EM CODE REVIEW · CORREÇÃO SOLICITADA · EM HOMOLOGAÇÃO · CONCLUÍDO E VALIDADO · BLOQUEADO · DEPENDENTE DE VALIDAÇÃO HUMANA.

**Duplicidades eliminadas:** P-04/F-15/D-XSS unificados em REM-02/03; P-07/D-04/F-04 unificados em REM-05; P-10/D-07/F-08 dividido em REM-06/07/13/14 por dono de arquivo; P-05/F-03/N-01/REG-01 unificados em REM-04/10; contagens F-10..F-14/D-09..D-14 unificadas em REM-15.
