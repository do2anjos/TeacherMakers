# Funcionalidades Pendentes, Incompletas ou Incorretas — TeacherMakers

**Data:** 28/11/2026 · **HEAD:** `9ff22eb` · **Natureza:** diagnóstica. Nenhuma correção foi aplicada.

---

## 1. Inventário de pendências

| ID | Funcionalidade | Situação | O que já existe | O que falta | Por que a atual é insuficiente | Arquivos a modificar | Dependências | Testes necessários | Critério de conclusão | Complexidade | Risco | Prioridade |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P-01 | Gabarito do quiz de aula | II | Quiz, opções, persistência de `acertou` | Projeção que oculte `correta` na leitura do aluno | `SELECT *` devolve a resposta; documentação promete proteção | `Back/src/models/contentModel.js:66-73`; `Back/src/services/contentService.js:180-195` | Nenhuma | Ajustar `contentFlows.test.js:169-171` para assertir ausência de `correta` | Nenhuma rota de aluno devolve `correta`; teste cobrindo | Baixa | Alto (fraude) | **P0** |
| P-02 | Middleware de autenticação | II | JWT sign/verify, guards | Import de `logger`; validação de config no startup; checagem de usuário ativo | `ReferenceError` fora do try gera 500; token órfão opera em vários endpoints | `Back/src/middlewares/authMiddleware.js:1-22`; `Back/src/server.js` | logger | Teste com `JWT_SECRET` ausente e com usuário removido | 401/503 controlado sem stack; nenhum token órfão opera | Baixa | Alto | **P0** |
| P-03 | Config do banco de questões no Blueprint | BL | JSON aprovado v1.0; env var adicionada manualmente no Render | Declarar `DIAGNOSTIC_QUESTIONS_FILE` em `render.yaml` | Re-deploy limpo pelo Blueprint gera 503 no `/api/diagnostic` e trava o gate | `render.yaml:13-31` | Acesso ao repositório (não ao painel) | Teste de config: inicializar sem env var local e com GitHub Actions | `/api/diagnostic` 200 após deploy pelo Blueprint | Baixa | Alto (trava produto) | **P0** |
| P-04 | Escape de dados da API no front | II | Renderização funcional | `textContent` ou sanitização nos sinks de `innerHTML` | Conteúdo do backend comprometido executaria script | `pre-teste.js:99-107`; `dashboard.js:213-227,576-597,403`; `aula.js:90,185-192` | Nenhuma | Teste com string `<script>` em fixture de prompt/nome | Nenhum sink de `innerHTML` com dado da API | Média | Alto (XSS) | **P0** |
| P-05 | Sidebar de navegação global | AI | CSS da sidebar, `injectSidebar()`, chamadas em 3 páginas | Gerar markup real; usar `activeId`; incluir em todas as páginas | Função não cria nada; CSS órfão; sem navegação global | `Front/public/script/sidebar.js:52-89`; HTMLs; `style.css:859-918` | Nenhuma | Teste de DOM: `<aside.sidebar>` presente e item ativo correto | Navegação Jornada/Conquistas/Certificado funcional em todas as páginas | Média | Médio | **P1** |
| P-06 | Modo escuro universal | II | `theme.js`, regras `body.dark` | Aplicar classe no `body` (ou ajustar CSS para `html.dark`) | `html.dark` nunca casa com `body.dark` | `Front/public/script/theme.js:1-6`; `style.css:1324-1339`; `sidebar.js:173-184` | Nenhuma | Teste em 9 páginas com `theme=dark` | Todas as páginas com fundo escuro | Baixa | Médio | **P1** |
| P-07 | Obrigatoriedade real do pré-teste no onboarding | PI | Gate backend (403) e link no front | `introducao.js` deve exigir `getDiagnostic()` concluído antes de `completeOnboarding()` | Usuário conclui onboarding sem linha de base; doc da API nega o gate | `Front/public/script/introducao.js:57-73`; `Docs/API_Documentation.md:129-131` | P-03 | Teste E2E: tentar concluir sem pré-teste → bloqueio | Impossível concluir onboarding sem pré-teste | Baixa | Médio | **P1** |
| P-08 | Persistência das etapas da aula | PI | Variáveis em memória, `video_assistido` no backend | Usar `getAulaStepKey()` (definida, nunca chamada) e gravar no servidor/localStorage persistente | Recarregar volta ao passo 1 | `Front/public/script/aula.js:93-115`; `Back/src/services/progressService.js:26-49` | Nenhuma | Teste: concluir vídeo, recarregar, etapa permanece | Estado preservado após reload | Média | Médio | **P1** |
| P-09 | Quiz acessível por teclado | PI | Radios, label, submit | Radios visíveis/performáveis, `role=dialog`, `aria-modal`, focus trap, Escape | `display:none` + onclick no label; modal é `div` | `Front/public/script/aula.js:177-183,145-149,278-281`; `aula.html:130-166` | Nenhuma | Teste Tab/Enter/Escape no quiz com axe/Lighthouse | Quiz fully operable por teclado e leitor de tela | Média | Alto (contraria PB-02) | **P1** |
| P-10 | Certificado utilizável pela UI | AI | Endpoint backend, regra 100%, página estática | Chamar `getModulos()` e `emitirCertificado()`; exibir código; tratar 2ª emissão | Página sempre "bloqueado"; 500 não mapeado no backend | `Front/public/certificado.html:69-82`; `script/certificado.js:1-29`; `Back/src/models/progressModel.js:145-156` | Nenhuma | Teste: 100% → emitir; 2ª emissão → mensagem clara | Certificado emitido e consultável pela UI | Média | Alto (RF15) | **P1** |
| P-11 | Player de vídeo | AI | `url_video` no schema, placeholder | <video>/iframe com a URL; fallback quando vazia | 12/12 aulas sem URL no dump; "concluir" funciona sem assistir | `Front/public/aula.html:93-97`; `Back/src/config/database.js:151-162`; `db_dump.json` | Conteúdo (URLs) | Teste com URL preenchida | Vídeo reproduzível quando houver URL | Média | Médio | **P2** |
| P-12 | Etapa "resumo" separada | NI/PI | `complete-video-btn`, quiz | Etapa de resumo independente ou remover requisito do documento | RF07 fala em "vídeo e resumo"; código só vídeo+quiz | `Docs/Elicitacao_Requisitos.md`; `Front/public/script/aula.js`; `Back/src/services/progressService.js` | Decisão de produto | Teste de fluxo das etapas | Requisito e implementação alinhados | Média | Médio | **P2** |
| P-13 | Pesquisa de usabilidade V2 (PB-09) | BL | Protocolo + CSV modelo | N≥8 sessões, gravações consentidas, SEQ, tempo, análise | Nenhum participante coletado | `analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2.md` | Participantes, ferramenta de gravação | Aplicação do protocolo e consolidação | N≥8, >90% conclusão, <5 min, primeiro clique <10 s | Alta | Médio | **P1** (externo) |
| P-14 | Nova medição UEQ-S (PB-07) | PI | Kit V2 (questionário, CSV, script), baseline +0,31 | Aplicar V2 e calcular QH; meta > +0,80 | Nenhuma resposta V2 | `analise/protocolos/Questionario_UEQ-S_V2.md`; `scripts/analysis/compare_ueqs_v2.py` | P-13 (participantes) | Reaplicação e comparação | QH V2 medido e comparado ao baseline | Alta | Médio | **P1** (externo) |
| P-15 | Pareamento pré/pós (PB-08) | PI | Gate, banco aprovado, respostas do pré-teste | Coletar pós-teste pareado e calcular ganho/Teste T | Status RESOLVIDO antecipa conclusão | `analise/protocolos/`; `Back/src/services/diagnosticService.js` | P-13 | Coleta pareada e cálculo | N pareado e ganho calculados | Alta | Médio | **P1** (externo) |
| P-16 | Rastreabilidade TC-14..23 | NI | Casos "Planejado para V2" | Preencher resultados, vincular PBs, executar | DoD critério 9 quebrado | `Dossie…/02_plano_execucao.md` (via `05_matriz_testes.csv`) | P-13/P-14/P-15 | Execução dos TCs | Todos os TCs com resultado e evidência | Média | Médio | **P2** |
| P-17 | Thresholds de cobertura faltantes | PI | 8 arquivos instrumentados, 5 com threshold | Incluir `diagnosticService.js`, `diagnosticController.js`, `errorHandler.js` | Regressões nesses arquivos não quebram o CI | `Back/jest.config.js:20-24` | Nenhuma | `npm run test:coverage` | Todos os instrumentados com gate | Baixa | Médio | **P2** |
| P-18 | Erros de `progressController` sem teste | PI | 84,93% stmts; margem de 4,93 p.p. | Cobrir 404 de foto, 401 de usuário inválido, 400 de praticaId | Caminhos de erro sem gate efetivo | `Back/src/controllers/progressController.js:13-15,22,31,70-72,76-78` | Nenhuma | Novos testes em `qualityFlows.test.js` | Cobertura acima do threshold com margem | Baixa | Médio | **P2** |
| P-19 | CI sem lint/audit/front | PI | Workflow backend com test:coverage | Adicionar `npm audit --omit=dev`, lint e teste de front (ou remover script quebrado) | Gate protege só backend | `.github/workflows/backend-tests.yml`; `Front/package.json:8` | Nenhuma | Execução no Actions | Pipeline cobre back, front e dependências | Média | Médio | **P2** |
| P-20 | Reconciliação documental | II | Matriz v2 desatualizada em vários pontos | Corrigir síntese 19→18, hash README, contagens, backlog, API doc, Overview, README raiz | Estado declarado ≠ estado real | 12 documentos listados em `03_DIVERGENCIAS_IMPLEMENTACAO.md` | Nenhuma | Revisão cruzada | Todas as divergências D-09..D-40 fechadas | Alta | Médio | **P2** |
| P-21 | Swagger vazio / scripts quebrados / código morto | AI/II | `specs.paths={}`, `updateSummaries`, `migrateUploads`, variáveis órfãs | Anotações OpenAPI; corrigir SQL; limpar código morto | Documentação e manutenção enganosas | `swagger.js`, `routes/*.js`, `utils/*.js`, `progressModel.js`, `contentService.js:28`, `progressController.js:67` | Nenhuma | Teste de spec e dry-run dos scripts | Swagger com paths; scripts funcionais; sem código morto | Média | Baixo | **P3** |
| P-22 | Foco e atributos de review do pré-teste | PI | `showReview()` | `tabindex="-1"` no h2; foco no modal; link "Voltar" durante preenchimento | `focus()` em h2 é no-op; usuário em andamento fica preso | `pre-teste.js:111`, `pre-teste.html:29`, `dashboard.js:370-382,405-408` | Nenhuma | Teste de navegação por teclado | Foco gerenciado em todos os modais/review | Baixa | Baixo | **P3** |
| P-23 | PWA (ícones/service worker) | PI | manifest com tamanhos errados | Ícones reais 192/512; registrar SW | Instalação incorreta | `Front/public/manifest.json:10-20`, `img/favicon.png` | Nenhuma | Lighthouse PWA | Instalável com ícones corretos | Média | Baixo | **P3** |
| P-24 | Consistência de nomes/denominadores | MS | HTML com "Matheus", "de 14/16" | Hidratar sempre; remover hardcodes | Outro usuário vê nome errado | `home.html:27,79,91`, `aula.html:31,33`, `certificado.html:34,36`, `sidebar.js:94` | Nenhuma | Teste com usuário diferente | Nenhum dado fixo na UI | Baixa | Médio | **P2** |

---

## 2. Agrupamento por dependência (ordem de execução recomendada)

```
P-01, P-02, P-04  (segurança — independentes, parallelizáveis)
        │
        ▼
P-03 (config Blueprint) ──► P-07 (gate real no onboarding) ──► P-15 (pareamento)
        │                                                          │
        ▼                                                          ▼
P-05, P-06, P-08, P-09, P-10 (front/casca)                 P-13 (participantes)
        │                                                          │
        ▼                                                          ▼
P-14 (UEQ-S V2) ◄──────────────────────────────────────────────────┘
        │
        ▼
P-16 (TC-14..23) ──► P-20 (reconciliação documental)
        │
        ▼
P-17, P-18, P-19, P-21, P-22, P-23, P-24 (qualidade/robustez)
```

---

## 3. Observações sobre pendências externas

- **P-13, P-14 e P-15 dependem de pessoas**, não de código. Nenhuma implementação adicional resolve N≥8 ou UEQ-S V2 sem coleta em campo.
- **P-03 depende apenas do repositório** (declarar a env var no `render.yaml`), não de faturamento ou acesso ao painel — a validação em produção já foi feita em sessão anterior com a variável adicionada via API.
- **P-01 e P-02 têm evidência empírica direta** e devem ser tratadas antes de qualquer nova homologação de segurança.
