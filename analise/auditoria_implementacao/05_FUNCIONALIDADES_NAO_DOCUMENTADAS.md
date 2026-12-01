# Funcionalidades Implementadas mas Não Documentadas nas Matrizes — TeacherMakers

**Data:** 28/11/2026 · **HEAD:** `9ff22eb`
**Escopo:** funcionalidades presentes no código que não constam como requisitos próprios em `Matriz_Consolidada_de_Problemas.xlsx/.md`, `Matriz_de_Avaliacao.xlsx`, `Docs/Elicitacao_Requisitos.md` ou `Docs/API_Documentation.md`.

> Critério adotado: uma funcionalidade é "não documentada" quando existe implementação funcional (com evidência de código) e não possui ID, descrição ou critério de aceite próprio nas matrizes. Menções incidentais em evidências de PBs não substituem documentação formal.

---

## 1. Inventário

| ID | Funcionalidade | Caminho / linhas | O que faz | Evidência de funcionamento | Status real | Risco da ausência | Conf |
|---|---|---|---|---|---|---|---|
| ND-01 | Endpoint de leitura da foto BLOB | `Back/src/routes/progressRoutes.js:15`; `Back/src/controllers/progressController.js:7-24` | `GET /api/progress/evidencias/:token/foto` serve os bytes com `Content-Type` do `foto_mime` e `Cache-Control: private,max-age=3600` | Implementado; teste indireto em `qualityFlows.test.js` valida bytes; exigência de JWT confirmada no código | INV | Contrato da API não menciona a rota; consumidor externo não sabe que precisa de header | A |
| ND-02 | Gate `DIAGNOSTIC_REQUIRED` com escopo ampliado | `Back/src/services/contentService.js:7,21-27,117-118`; `Back/src/services/progressService.js:33,101,131` | 403 com `code` específico quando pré-teste pendente — **também** nas mutações de progresso, não apenas na leitura de conteúdo | Teste em `contentFlows.test.js:99`; validado local e no Render em sessão anterior | IV | Matriz PB-08 descreve só o bloqueio de módulos; alcance real é maior | A |
| ND-03 | Consulta das respostas do pré-teste após conclusão | `Front/public/script/pre-teste.js:89-112`; `pre-teste.html:29-36`; `Back/src/services/diagnosticService.js:197-199` | Backend devolve `questions` mesmo quando `status=completed` (sem gabarito); front renderiza cada pergunta com a alternativa escolhida | Execução local: `status in_progress` → 10 questões; após submit → review com 10 respostas | IV | Não há requisito, critério de aceite nem teste E2E dedicado | A |
| ND-04 | Carrossel de painéis do dashboard | `Front/public/home.html:133-178`; `Front/public/script/dashboard.js:83-114`; `style.css:2741-2754` | Alterna "Jornada" / "Conquistas" com `translateX`, `aria-hidden` e `inert` atualizados | Validação visual local: 2 painéis, setas, indicador "1 de 2" | IV | Ausente em `Docs/Elicitacao_Requisitos.md`; risco de regressão de acessibilidade | A |
| ND-05 | Grid 2x2 de conquistas centralizado | `Front/public/style.css:2796-2804` | `repeat(2, minmax(0,1fr))`, `max-width:760px`, `margin:0 auto` | Validação no navegador: 4 cards em 2 linhas, largura 760px em painel de 880px | IV | Ajuste visual sem critério documentado | A |
| ND-06 | Catálogo ampliado de 4 emblemas | `Back/src/config/achievements.js:5-30`; `achievementsCatalog.test.js` | 4 conquistas (Primeiro Circuito, Mestre da Decomposição, Caçador de Padrões, Pensador Computacional) com validação de alcançabilidade contra `db_dump.json` | 5 testes específicos aprovados | IV | Matriz PB-07 cita "catálogo validado" sem especificar quantidade nem critérios; front mantém fallback duplicado (D-35) | A |
| ND-07 | Kit de reaplicação UEQ-S V2 | `analise/protocolos/Questionario_UEQ-S_V2.md`; `Questionario_UEQ-S_V2_template.csv`; `scripts/analysis/compare_ueqs_v2.py` | Questionário, template e comparador com IC95/Welch, validação de notas 1–7 e duplicados, aviso N<8, **somente leitura** | Arquivos lidos; auto-verificação declarada (QP +1,19 / QH +0,31 / QG +0,75 / delta 0) | INV | Não há PB ou TC associado; não garante que a coleta será feita | A |
| ND-08 | `db_dump.json` versionado como fixture canônica | raiz do repositório (commit `05316f1`); `.gitignore:30` removido | 4 módulos, 12 aulas, 9 práticas, 27 etapas, 36 questões, 144 opções, 12 quizzes | Parseado com sucesso; usado por `achievementsCatalog.test.js:6-7` e `seeder.js:6` | IV | Sem declaração de proveniência nem política de atualização; acoplamento a snapshot histórico | A |
| ND-09 | Correlação de requisições `X-Request-Id` | `Back/src/server.js:56-79`; `logger.js` | Middleware global de log estruturado com status, duração e requestId | Teste em `diagnosticStability.test.js:68` | IV | PB-12 cobre "logs", mas não o header de correlação como requisito | A |
| ND-10 | Validação de assinatura de imagem | `Back/src/utils/imageValidation.js:12-20` | Verifica extensão, MIME e magic bytes (JPG/PNG/WEBP) antes da persistência | Testes em `qualityFlows.test.js` (415 para MIME divergente) | IV | RNF07 fala só em JPG/PNG; WEBP e assinatura não documentados | A |
| ND-11 | Reconciliação de arquivos órfãos no startup | `Back/src/services/progressService.js:209-242`; `Back/src/server.js:119` | Limpa `.tmp/uploads/*.part` e arquivos sem registro no banco | Teste em `qualityFlows.test.js` com arquivos sintéticos | IV | PB-01 cita a rotina, mas sem critério próprio; em produção sem DATA_DIR falha silenciosamente | A |
| ND-12 | Rate limiting global em `/api` | `Back/src/server.js:44-49` | `express-rate-limit` 100 requisições / 15 min | Código lido; não executado | INV | Nenhum requisito de segurança menciona limite de requisições | M |
| ND-13 | Allowlist de CORS | `Back/src/server.js:20-40` | Aceita `localhost:\d+`, `127.0.0.1:\d+` e `*.onrender.com` | Código lido e conferido com `api.js:1-4` | INV | Não documentado; risco de configuração acidental em novo domínio | A |
| ND-14 | Tratamento seguro de erros diagnósticos | `Back/src/middlewares/errorHandler.js:3-13,17-20`; `docs/diagnostic-content-contract.md:71-73` | Mapa `SAFE_DIAGNOSTIC_MESSAGES` e prefixos `DIAGNOSTIC_CONTENT_*` / `DIAGNOSTIC_DRAFT_*` evitam path/stack ao cliente | Testes em `diagnosticStability.test.js:207-210,229-231` | IV | Contrato documenta, mas nenhuma matriz registra como requisito | A |
| ND-15 | Paginação/posição do carrossel com `aria-live` | `Front/public/home.html:137`; `dashboard.js:94-113` | Anúncio "Jornada de Aprendizado · 1 de 2" para leitores de tela | Código lido | INV | Acessibilidade beyond PB-02 não catalogada | A |

---

## 2. Observações consolidadas

1. **Maior risco de não documentação:** ND-02 (gate com escopo maior que o declarado) e ND-06 (catálogo de 4 emblemas com fallback divergente no front). Ambos podem gerar expectativas incorretas em auditorias futuras.
2. **Maior oportunidade de documentação:** ND-03 e ND-04 — funcionalidades visíveis ao usuário, sem requisito, sem critério de aceite e sem teste E2E.
3. **Dependência externa:** ND-07 (kit UEQ-S V2) existe, mas não produz valor sem coleta (P-13/P-14 em `04_FUNCIONALIDADES_PENDENTES.md`).
4. **Acoplamento frágil:** ND-08 — o catálogo de conquistas é validado contra um snapshot (`db_dump.json`); alterar o dump sem revisar `achievements.js` quebra o teste ou cria falso positivo.

---

## 3. Recomendação geral (não aplicada)

Criar uma seção "Funcionalidades implementadas fora do escopo das matrizes" no README de `analise/matrizes/` e atribuir IDs próprios (ex.: NF-01…NF-15) com statuses e critérios mínimos, de modo que o estado real do software não dependa de menções incidentais em evidências de PBs.
