# Dossiê Final de Avaliação da Qualidade — TeacherMakers (v2.0)

## 1. Sumário Executivo

O **TeacherMakers** é uma plataforma web de formação continuada de docentes em Cultura Maker e Pensamento Computacional alinhada à BNCC. Após a avaliação empírica inicial (**v1.0**, Outubro de 2026), que identificou fragilidades críticas de integridade transacional, acessibilidade, responsividade e ausência de testes automatizados, o projeto passou por um ciclo completo de remediação, hardening de produção, auditoria de implementação e verificação automatizada (**v2.0**, Novembro de 2026).

### Veredicto Final de Homologação

- **Prontidão Técnica e Operacional:** **APROVADA** (`17/18` problemas da Matriz Consolidada resolvidos; `196/196` testes automatizados aprovados; produção Render + Turso validada com restart real).
- **Validação Científica / Empírica de Campo (`PB-09`):** **PENDENTE DE COLETA COM PARTICIPANTES REAIS** (`N >= 8` professores para estudo de usabilidade V2, aplicação do UEQ-S V2 e pareamento pré/pós-teste para Teste T de Student).

> Este dossiê separa de forma estrita e transparente o que foi **comprovado por engenharia e testes executados** daquilo que exige **participação humana em campo**. Nenhum dado de participante foi simulado.

---

## 2. Comparativo Consolidado: Baseline v1.0 × Versão Final v2.0

| Dimensão / Indicador | Baseline v1.0 (Out/2026) | Versão Final v2.0 (30/11/2026) | Evidência Principal |
| :--- | :--- | :--- | :--- |
| **Problemas Resolvidos (PB-01..PB-18)** | 0/8 resolvidos inicialmente | **17/18 RESOLVIDOS (94,4%)** | `Matriz_Consolidada_de_Problemas.xlsx` |
| **Testes Automatizados Backend** | Scripts manuais avulsos sem CI | **164/164 aprovados (15 suítes Jest)** | `npx jest --runInBand --coverage` |
| **Cobertura de Código Backend** | Não medida | **98,40% stmts · 94,41% br · 98,48% fn · 99,14% ln** | 11 arquivos instrumentados |
| **Testes Automatizados Frontend** | Nenhum | **32/32 aprovados (`node --test` + jsdom)** | `Front/tests/dom.test.js` |
| **CI/CD (GitHub Actions)** | Inexistente | **Workflow ativo e aprovado remotamente** | Run `46220571156` |
| **Persistência em Produção (`PB-10`)** | SQLite efêmero (risco de perda) | **Turso remoto + BLOB validado pós-restart** | `/health 200` + SHA-256 idêntico |
| **Acessibilidade (`PB-02`)** | Lighthouse 50/100 | **0 violações WCAG A/AA (`axe-core` 27 estados)** | `browser-results.json` |
| **Responsividade Tablet (`PB-03`)** | Quebra de layout em 768–1024px | **768 medições sem overflow; alvos >= 48px** | Capturas `tablet-*.png` |
| **Pré-teste Diagnóstico (`PB-08`)** | Apenas 1 pós-teste isolado | **Banco oficial v1.0 + gate + pareamento API** | `Back/docs/diagnostic-questions.json` |
| **Segurança de Dependências (`PB-17`)** | 5 vulnerabilidades high em produção | **0 vulnerabilidades high/critical em produção** | `npm audit --omit=dev` |
| **Coleta de Campo V2 (`PB-09`)** | N=2 usabilidade; 9 UEQ-S | **Protocolos V2 prontos; coleta N>=8 pendente** | `Protocolos_V2/` |

---

## 3. Arquitetura e Implementações Consolidadas na Release 2.0

### 3.1 Backend (`Back/`)
- **Persistência Transacional e Armazenamento (`PB-01`, `PB-10`):** `progressService.js` utiliza `db.withTransaction` (SQLite `BEGIN IMMEDIATE/COMMIT/ROLLBACK` e transações de escrita Turso). Fotos de evidência são validadas (`imageValidation.js`, limite 10 MB, validação de MIME/assinatura) e persistidas como `BLOB` no banco de dados remoto, eliminando dependência de disco efêmero no Render.
- **Módulo de Diagnóstico Pré/Pós-teste (`PB-08`):** Implementado em `diagnosticController.js`, `diagnosticService.js` e `diagnosticRoutes.js` com migrations `001` a `004`, versionamento de conteúdo (`diagnostic-questions.json`), persistência parcial (`PUT /diagnostic/answers`), gate obrigatório configurável (`REQUIRE_DIAGNOSTIC_PRETEST=true`) e consulta pareada sem exposição de gabarito.
- **Conquistas e Progresso (`PB-06`, `PB-07`):** Catálogo canônico de 4 emblemas concedidos server-side (`INSERT OR IGNORE` com `UNIQUE(usuario_id, codigo)`), inicialização de novos usuários com Módulo 1 `available` e demais `locked`, e emissão de certificado idempotente/concorrente (`TM-<id>-<hex>`).
- **Observabilidade e Documentação (`PB-12`):** Logger estruturado Winston com correlação de requisições (`requestId`), sanitização sem PII em erros e 17 endpoints documentados via Swagger/OpenAPI (`Back/src/config/swagger.js`).

### 3.2 Frontend (`Front/`)
- **Acessibilidade e Ergonomia (`PB-02`, `PB-03`):** Contraste WCAG AA em temas claro e escuro (`html.dark`), `aria-live`, trap de foco e suporte a teclado no modal de quiz e no modal de sucesso das práticas (`PB-05`), além de media queries corrigidas para viewports de tablet (768px a 1280px) e botões com área mínima de toque de 48px.
- **Fluxo de Aprendizagem (`PB-04`, `PB-08`):** CTA principal no topo do dashboard com instrumentação `tm:first-module-click`, hierarquia visual de badges (`Concluído`, `Em Andamento`, `Bloqueado`, `Comece por Aqui`), escape fail-closed contra XSS (`tmEscapeHtml`) em todos os pontos de renderização dinâmica e validação segura de URLs no player de aula.

---

## 4. Síntese dos Problemas Consolidados (`PB-01` a `PB-18`)

| ID | Descrição Resumida | Severidade | Situação Final |
| :--- | :--- | :---: | :---: |
| **PB-01** | Gravação parcial em falha multipart na API | Crítica | **RESOLVIDO** |
| **PB-02** | Acessibilidade (contraste, foco, ARIA) | Alta | **RESOLVIDO** |
| **PB-03** | Responsividade em tablets (768px–1024px) | Alta | **RESOLVIDO** |
| **PB-04** | Hierarquia do dashboard e localização do Módulo 1 | Média | **RESOLVIDO** |
| **PB-05** | Modal de confirmação persistente com protocolo | Média | **RESOLVIDO** |
| **PB-06** | Módulo introdutório concluído indevidamente no 1º login | Média | **RESOLVIDO** |
| **PB-07** | Conquistas server-side e microinterações | Baixa | **RESOLVIDO** |
| **PB-08** | Pré-teste diagnóstico integrado e pareamento | Baixa (Metod.) | **RESOLVIDO** |
| **PB-09** | Pesquisa de usabilidade V2 com N>=8 professores | Média | **PENDENTE** |
| **PB-10** | Persistência remota Turso/BLOB validada pós-restart Render | Alta | **RESOLVIDO** |
| **PB-11** | Ampliação da cobertura de testes e suíte formal | Média | **RESOLVIDO** |
| **PB-12** | Logs estruturados e correlação de falhas | Baixa | **RESOLVIDO** |
| **PB-13** | Correção de caminhos e proteção nos scripts de dossiê | Alta | **RESOLVIDO** |
| **PB-14** | Validação e descarte dos scripts de teste legados/manuais | Baixa | **RESOLVIDO** |
| **PB-15** | Governança de matriz canônica e snapshots históricos | Baixa | **RESOLVIDO** |
| **PB-16** | Versionamento e execução remota do CI (GitHub Actions) | Média | **RESOLVIDO** |
| **PB-17** | Auditoria de segurança de dependências de produção | Alta | **RESOLVIDO** |
| **PB-18** | Governança de repositório e consolidação de commits | Média | **RESOLVIDO** |

---

## 5. Pendências Remanescentes e Próximos Passos

1. **Pesquisa de Campo V2 (`PB-09`) — Única pendência da Matriz:** Recrutar `N >= 8` docentes, aplicar o protocolo em `02_PLANEJAMENTO_E_CRITERIOS/Protocolos_V2/Protocolo_Pesquisa_Usabilidade_V2.md`, coletar o questionário `UEQ-S V2` e consolidar os pares pré/pós-teste para o cálculo inferencial (Teste T de Student).
2. **Validação Humana Complementar:** Inspeção manual com leitor de tela (NVDA/JAWS) e preenchimento das 12 URLs reais de vídeo licenciadas no `db_dump.json` para as aulas.
3. **Governança Local Pendente de Commit:** Consolidar em commit específico os artefatos locais ainda não rastreados (`Docs/API_Documentation.md`, `opencode.json`, `analise/auditoria_implementacao/` e `analise/esteira_implementacao/`) caso o mantenedor decida versioná-los.

*Hash SHA-256 da Matriz Canônica (`analise/matrizes/Matriz_Consolidada_de_Problemas.xlsx`):* `9e866db1da7a9a2498dc4ef0e33e91b88249bade01b2fde811450dac9243214d`
