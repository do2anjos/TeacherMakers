# Caderno Final de Evidências de Qualidade de Software — TeacherMakers (v2.0)

## 1. Identificação e Escopo

Este caderno reúne as evidências empíricas originais da **v1.0** (Outubro de 2026) somadas às evidências técnicas, automatizadas e de produção coletadas até **30 de novembro de 2026** na branch `release/2.0-baseline-de-avaliacao`.

---

## 2. Evidências de Testes Automatizados (Executados em 30/11/2026)

### 2.1 Suíte Backend (`Back/` — Jest + Supertest)
Comando executado: `npx jest --runInBand --coverage`

- **Resultado:** **15/15 suítes aprovadas** | **164/164 testes aprovados** (0 falhas, 0 pulados).
- **Cobertura Global (11 arquivos instrumentados):**
  - **Statements:** `98.40%`
  - **Branches:** `94.41%`
  - **Functions:** `98.48%`
  - **Lines:** `99.14%`
- **Suítes Executadas:** `achievementsCatalog`, `authFlows`, `contentFlows`, `diagnosticConfig`, `diagnosticStability`, `pb07-awards`, `pb08-diagnostic-integrity`, `pb10-automation-guards`, `pb10-blob-persistence`, `pb10-db-hardening`, `pb10-evidence-integrity`, `pb10-production-config`, `pb11-diagnostic-paths`, `pb11-error-paths`, `qualityFlows`.

### 2.2 Suíte Frontend (`Front/` — `node --test` + `jsdom`)
Comando executado: `npm test --prefix Front`

- **Resultado:** **32/32 testes aprovados** (0 falhas, 1.667 ms).
- **Escopo Coberto:** escape fail-closed contra XSS, hidratação de sidebar e `<h1>`, player com allowlist de URLs, modal de quiz acessível por teclado, CTA do dashboard com instrumentação `tm:first-module-click`, persistência parcial `PUT /diagnostic/answers` e gate de pré-teste no onboarding.

### 2.3 Integração Contínua (GitHub Actions)
- **Workflow:** `.github/workflows/backend-tests.yml`
- **Execução Remota Comprovada (`PB-16`):** Run `46220571156` (`completed` / `success`), evento `push` na branch `release/2.0-baseline-de-avaliacao` (artefato JSON preservado em `Evidencias_Tecnicas/github-run-46220571156.json`).

---

## 3. Evidências de Produção e Infraestrutura (`PB-10`)

- **Ambiente:** Render (`srv-d7tcoakm0tmc73ck0neg`) + Turso (libSQL remoto).
- **Validação Real em Produção (29/11/2026):**
  - Upload de evidência sintética pelo endpoint real: `HTTP 201`, protocolo `TM-E-11`, `68 bytes`, MIME `image/png`, SHA-256 `e42beb65a7a6c1b0327fd16232615dbc8129ea5055a1439228afc12feb1da563`.
  - Restart controlado do serviço via API do Render (`HTTP 200`, mudança de instância `11d1421f-9219-4e33` → `dd9f42ff-7dfd-49d3`).
  - Verificação pós-restart: `GET /health` retornando `HTTP 200` com `persistenciaRemota=true` e `modoBanco=turso`; recuperação íntegra da mesma evidência (`68 bytes`, mesmo SHA-256) e preservação do progresso `concluido/100`.

---

## 4. Evidências de Navegador Real (Edge + `axe-core`)

Preservadas na subpasta `Evidencias_Tecnicas/`:
- **Acessibilidade (`PB-02`):** `browser-results.json` registra auditoria em **27 estados** com Microsoft Edge + `axe-core` WCAG A/AA com **0 violações** após correções de contraste no tema escuro, foco e `aria-live`.
- **Responsividade (`PB-03`):** 6 capturas em viewports tablet e desktop (`tablet-768.png`, `tablet-800.png`, `tablet-834.png`, `tablet-1024.png`, `tablet-1180.png`, `tablet-1280.png`), confirmando ausência de overflow horizontal e botões com altura mínima de 48px.
- **Modal de Sucesso (`PB-05`):** Captura `modal-focus.png` comprovando modal nativo visível, exibição de protocolo/data e retenção de foco.

---

## 5. Descarte Validado de Testes Legados (`PB-14`)

Em **25/11/2026**, os 4 scripts legados/manuais (`testAuth.js`, `testContent.js`, `testGaps.js`, `testFinal.js`) foram executados contra banco SQLite temporário isolado (`testAuth` e `testFinal` passaram; `testContent` e `testGaps` falharam por regras e assinaturas obsoletas da v1). Comprovada a cobertura 100% equivalente e superior na suíte Jest, os arquivos foram formalmente removidos no commit `531a6d8`.

---

## 6. Evidências Empíricas da Baseline v1.0 (Preservadas)

As 7 planilhas originais coletadas em Setembro–Outubro/2026 permanecem preservadas integralmente em `05_FONTES_E_REFERENCIAS/Fontes_Originais/`. A única lacuna empírica aberta é o **`PB-09`** (coleta V2 com `N >= 8` participantes reais).
