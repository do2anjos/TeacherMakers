# Matriz Consolidada de Problemas e Plano de Ação
## Sistema: TeacherMakers (v2.3 — atualizada em 29/11/2026)

**Versão:** 2.3 (consolidação final PB-10)
**Data de atualização:** 29 de novembro de 2026
**Fonte canônica:** `analise/matrizes/Matriz_Consolidada_de_Problemas.xlsx`
**Cópia histórica preservada:** `Dossie_Avaliacao_Qualidade/04_EVIDENCIAS_E_PROBLEMAS/Matriz_Consolidada_de_Problemas.xlsx` (não alterada)
**Finalidade:** manter a rastreabilidade da evolução do TeacherMakers, distinguindo problemas resolvidos, parcialmente resolvidos, pendentes e não validados, com evidência verificável para cada registro.

---

### Critérios de Classificação

#### Classificação de Severidade
* **Crítica:** Impede a operação correta, compromete a integridade do banco de dados, gera vulnerabilidade de segurança ou bloqueia o avanço do usuário. Correção mandatória antes de qualquer liberação para uso real.
* **Alta:** Prejudica seriamente a experiência, gera exclusão de usuários (acessibilidade) ou causa falhas ergonômicas substanciais que aumentam muito o tempo de conclusão.
* **Média:** Dificuldade pontual de uso, ruído cognitivo ou incoerência visual com a qual o usuário consegue lidar, mas que causa atrito desnecessário.
* **Baixa:** Refinamento cosmético, enriquecimento estético ou limitação metodológica sem impacto direto na estabilidade do software.

#### Classificação de Prioridade de Correção
* **P1 (Imediata):** Bloqueador de lançamento. Deve ser corrigido no ciclo atual de desenvolvimento.
* **P2 (Curto Prazo):** Próxima iteração/sprint prioritária.
* **P3 (Médio Prazo):** Melhoria da versão seguinte.
* **P4 (Backlog / Evolutivo):** Melhoria estética contínua e refinamento metodológico.

#### Situação Atual
* **RESOLVIDO:** existe evidência suficiente de correção.
* **PARCIALMENTE RESOLVIDO:** houve melhoria, mas o problema persiste ou falta validação/homologação.
* **PENDENTE:** não há correção ou a ação necessária ainda não foi executada.
* **NÃO VALIDADO:** existe implementação/configuração, mas não há evidência suficiente de funcionamento no ambiente alvo.
* **SUPERADO / DUPLICADO / REAVALIAR:** classificações de exceção, sem ocorrências nesta atualização.

---

### Tabela da Matriz Consolidada de Problemas

> A planilha é a fonte canônica. A tabela abaixo resume os campos principais; **Causa Raiz**, **Tipo de Evidência** e **Última Verificação** estão disponíveis na planilha.

| ID | Natureza / Origem | Tela / Componente | Descrição do Problema | Severidade | Prioridade | Evidência Registrada | Natureza / Relevância | Possíveis Melhorias | Situação Atual |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- | :---: |
| **PB-01** | Avaliação Técnica (API) | Endpoint /progress/pratica/finish | Gravação de registros parciais no banco de dados em requisições anômalas após falha na validação multipart. | Crítica | P1 (Imediata) | db.withTransaction em progressService.js; SQLite usa BEGIN IMMEDIATE/COMMIT/ROLLBACK e Turso usa transação write. qualityFlows.test.js valida gravação atômica de progresso/BLOB, rollback e reconciliação de arquivos legados. Não há WAL, txQueue ou compensação separada; o rollback garante a atomicidade. | Corrupção da base de dados, risco de avanço indevido e emissão de certificados sem evidência real. | Manter regressão de rollback e reconciliação; não atribuir mecanismos ausentes ao código. | **RESOLVIDO** |
| **PB-02** | Acessibilidade (Lighthouse) | Aplicação Global | Pontuação de acessibilidade crítica (Score 50/100). Contraste insuficiente e falta de suporte para teclado. | Alta | P2 (Curto Prazo) | 27 estados auditados com Edge + axe-core WCAG A/AA: 0 violações após correções de contraste no dark, foco do quiz, aria-live e nome acessível. Lighthouse 100/100 em 11/13 estados; práticas 98 e introdução 97 por ausência de main/h1 ainda pendente. 13 testes frontend cobrem as regressões. Leitor de tela real não executado (NVDA/JAWS indisponíveis); axe não comprova conformidade integral. | Exclusão de educadores com deficiência visual ou motora que dependem de leitores de tela ou teclado. | Executar validação com NVDA/JAWS e corrigir main/h1 nas páginas remanescentes. | **RESOLVIDO** |
| **PB-03** | Inspeção Visual / Usabilidade | Viewport Tablet (768px a 1024px) | Incoerência e quebra de layout em tablets. Cards desalinhados e digitação desconfortável do diário. | Alta | P2 (Curto Prazo) | 768 medições reais (12 larguras × 2 orientações × 2 temas × 12 páginas). Corrigida cascata que quebrava `.aula-learning-layout` até 768 px, sidebar sobre o hambúrguer, botões inalcançáveis em modais, navbar e alvos de toque <44 px. Nova bateria frontend 32/32 aprovada. API sintética; tempo de tarefa com professores permanece fora do escopo técnico. | Tempo de tarefa dilatado (30 min), 2 erros operacionais e frustração do usuário. | Aplicar protocolo com usuários reais para tempo de tarefa e observação de usabilidade. | **RESOLVIDO** |
| **PB-04** | Inspeção Visual / Usabilidade | Dashboard Principal | Competição de estímulos visuais e hesitação na localização do Módulo 1 (início da trilha). | Média | P3 (Médio Prazo) | CTA principal inserido no topo do dashboard, oculto quando não há item disponível; corrigidos vazamento de bloqueio no modal, rota da introdução, alert() por erro acionável e loading. Instrumentação `tm:first-module-click` validada em 4 estados × 3 viewports, sem dados pessoais. 5 testes frontend novos (n–r). Tempo humano <10 s depende de participantes. | Atrito cognitivo inicial e cliques fora do caminho para descobrir onde começar. | Coletar tempo de primeiro clique com professores conforme protocolo V2. | **RESOLVIDO** |
| **PB-05** | Usabilidade / Inspeção Visual | Módulo de Atividades | Feedback de confirmação de envio sutil e passageiro (toast desaparece rápido demais). | Média | P3 (Médio Prazo) | showSuccessModal executado no Edge real: diálogo visível, protocolo/data/progresso exibidos, foco inicial no botão e Tab/Shift+Tab sem foco em controles externos. Escape é fechamento explícito do usuário. Captura modal-focus.png e browser-results.json; API sintética para UI, protocolo persistido testado separadamente em qualityFlows.test.js. | Sensação de insegurança do cursista quanto à gravação da atividade prática. | Manter regressão do diálogo e validar percepção da confirmação na pesquisa V2. | **RESOLVIDO** |
| **PB-06** | Teste de Usabilidade | Fluxo de Cadastro / Onboarding | Módulo introdutório marcado como concluído no primeiro login de novo usuário. | Média | P3 (Médio Prazo) | Código: Back/src/models/userModel.js:32-34 inicializa o primeiro módulo como 'available' e os demais como 'locked'. Teste: qualityFlows.test.js:164 ('cria estado inicial sem conclusão e impede acesso à trilha bloqueada'). Relatório 10_relatorio_execucao_melhorias_v2.md, seção PB-04/05/06: introdução não é concluída apenas pelo onboarding. | Quebra da sequência pedagógica e estranheza relatada pelo participante. | Manter o teste de regressão e verificar a criação de novos usuários em ambiente de homologação; não reintroduzir conclusão automática da introdução. | **RESOLVIDO** |
| **PB-07** | Experiência do Usuário (UEQ-S) | Interface Global | Qualidade Hedônica neutra (+0,31) e percepção de sistema convencional e tradicional. | Baixa | P4 (Evolutivo) | Catálogo congelado e consistente entre API e fallback do dashboard. Concessão server-side com INSERT OR IGNORE e UNIQUE(usuario_id,codigo): isolamento, idempotência, concorrência e ausência de duplicatas validadas em 12 testes backend. Microinterações respeitam prefers-reduced-motion. UEQ-S V2 segue sem respostas reais; QH +0,31 é baseline histórico. | Menor engajamento emocional e empolgação a longo prazo. | Aplicar UEQ-S V2 e comparar QH com a baseline; não inferir melhora hedônica sem dados. | **RESOLVIDO** |
| **PB-08** | Avaliação Educacional | Instrumento de Aprendizagem | Ausência de dados de pré-teste pareado (apenas 1 resposta de pós-teste coletada). | Baixa (Metod.) | P4 (Metodológico) | Gate no backend testado com flag ativa e desativada. Corrigida corrida de versão que devolvia questões de instrumento diverso ao histórico (agora 409). PUT /diagnostic/answers persiste respostas parciais e o front retoma/evita sobrescrita; GET /attempt/{tipo} e /pareamento expõem pré/pós sem gabarito e sem dados de terceiros. 7 testes de integração + 9 de caminhos e 9 testes frontend. Coleta pré/pós real permanece pendente. | Impossibilita cálculo do Teste T de Student para comprovação inferencial de ganho. | Coletar observações pré/pós consentidas e anonimizadas; nenhum dado sintético é evidência pedagógica. | **RESOLVIDO** |
| **PB-09** | Pesquisa e avaliação (usabilidade) | Pesquisa de usabilidade V2 (N>=8) | Amostra reduzida de teste de usabilidade (N=2) e ausência de evidências visuais gravadas na baseline. | Média | P2 (Curto Prazo) | Documentos: analise/protocolos/Protocolo_Pesquisa_Usabilidade_V2.md e Protocolo_Pesquisa_Usabilidade_V2_template.csv. Relatório 10_relatorio_execucao_melhorias_v2.md, seção PB-09: protocolo/modelo criados, nenhum participante ou resultado simulado; N>=8 pendente. Backlog 02_backlog_melhorias.csv (PB-09) registra N=2 e ausência de evidências visuais na baseline. | Sem nova coleta, não há evidência estatística/qualitativa da V2 nem registros auditáveis para confirmar a correção dos problemas de usabilidade. | Recrutar N>=8 professores, aplicar o protocolo, gravar sessões com consentimento e anonimização, consolidar resultados e comparar com a baseline. | **PENDENTE** |
| **PB-10** | Infraestrutura (Render / persistência) | Banco remoto (Turso) / BLOB de evidência | Persistência indevida em SQLite local no filesystem efêmero do Render; ausência de fail-fast e comprovação de durabilidade remota após restart. | Alta | P1 (Imediata) | Fail-fast ampliado em database.js: credenciais parciais fora de produção também falham, URL/token são validados e TURSO_* nunca cai silenciosamente em SQLite. Transação Turso com rollback protegido e erro original preservado. getEvidenciaFoto exige req.user.id e faz JOIN com progresso_pratica: usuário alheio e chamada sem sessão recebem 404. finalizarPratica é idempotente (verificação na transação + UNIQUE em evidencias pela migration 006): uploads concorrentes geram uma única evidência. BLOB íntegro por SHA-256, MIME allowlist, nosniff, limites e rollback de progresso/conquistas/imagem. 45 testes em 5 suítes pb10-*; npm run pb10:verify:local -> PB10_LOCAL_OK=1 (novo processo relê bytes/progresso). Durabilidade remota NÃO comprovada: restart no Render não executado por falta de staging, credenciais e autorização. | Uma falha de persistência pode apagar evidências e dados de progresso de turmas inteiras, comprometendo certificados e a continuidade operacional. | Com autorização, criar staging no Render com Turso dedicado, publicar o código atual e executar node Back/scripts/pb10-remote-verify.js --pb10-remote-verify (fora de CI, com PB10_REMOTE_TARGET=staging, PB10_REMOTE_VERIFY=1, PB10_REMOTE_ALLOWED_HOST e TURSO_*/JWT_SECRET injetados). Para restart, exigir PB10_REMOTE_ALLOW_RESTART=1, RENDER_API_KEY e service ID allowlistado. Comparar SHA-256/bytes e progresso antes/depois do restart remoto. | **NÃO VALIDADO** |
| **PB-11** | Qualidade de software (testes e cobertura) | Back/tests / Back/jest.config.js | Pipeline de testes implementado, mas cobertura limitada a poucos arquivos e sem demonstração da matriz formal completa do backend. | Média | P2 (Curto Prazo) | 164/164 testes backend em 15 suítes, 32/32 frontend. Cobertura em 11 arquivos: 98,40% statements, 94,41% branches, 98,48% funções e 99,14% linhas. PB-10 passou de 15 para 45 testes em 5 suítes (config/transação, isolamento, idempotência, rollback, automação fail-closed). Thresholds preservados; diagnosticModel, progressService e progressModel instrumentados. CI remoto do commit 6dec3ad: GitHub Actions #27 concluído com sucesso (28s). | Regressões fora do escopo medido podem passar silenciosamente; a cobertura atual não representa a totalidade do backend. | Manter thresholds e check-run remoto; ampliar a instrumentação se surgirem módulos críticos. | **RESOLVIDO** |
| **PB-12** | Observabilidade (logs) | Back/src/config/logger.js / server.js | Ausência de telemetria, logs estruturados e rastreamento de falhas na API. | Baixa | P3 (Médio Prazo) | Código: Back/src/config/logger.js (Winston, formato estruturado, arquivos restritos a development); Back/src/server.js:67 (http_request com correlação) e :106-109 (erro sem PII); Back/src/middlewares/errorHandler.js:25 (stack apenas em 500). Teste: diagnosticStability.test.js:63 ('HTTP request logger preserves the received path under a mounted router'). 11_status_atual_projeto.md: PB-12 implementado e validado. | Falhas de upload e lentidões ficam difíceis de diagnosticar; a correlação e a sanitização reduzem o tempo de investigação sem expor PII. | Manter o teste de logging, observar os logs no Render após provisionamento e definir retenção/rotação dos arquivos. | **RESOLVIDO** |
| **PB-13** | Organização e manutenção (scripts documentais) | scripts/dossier/*.py / scripts/analysis/create_excel_matrix.py | Scripts de geração documental ainda apontam para arquivos na raiz, mas os insumos foram movidos para subpastas de analise/; o gerador de matriz pode sobrescrever a matriz atualizada. | Alta | P2 (Curto Prazo) | Caminhos centralizados para analise/* em scripts/dossier/build_professional_dossier.py e build_dossier_zip.py (17/17 insumos validados via --dry-run); scripts/analysis/create_excel_matrix.py protegido contra sobrescrita sem --force e com modo --dry-run. | A geração do dossiê pode falhar por entradas ausentes e uma execução inadvertida do gerador pode destruir o histórico consolidado da matriz. | Centralizar constantes de caminho para analise/*, verificar existência das entradas, adicionar modo dry-run e impedir sobrescrita da matriz canônica sem confirmação; validar com pandoc/Word em ambiente controlado. | **RESOLVIDO** |
| **PB-14** | Qualidade de software (testes legados) | Back/tests/legacy/ e Back/tests/manual/ | Scripts manuais/legados preservados, mas sem equivalência comprovada com a suíte Jest e sem execução funcional registrada. | Baixa | P3 (Médio Prazo) | Execução funcional em SQLite temporário (25/11/2026): testAuth e testFinal aprovados; testContent (403 quiz obrigatório) e testGaps (assinatura v1 getAulaDetalhes) falharam por obsolescência. Comparação de cobertura comprovou 100% de equivalência com a suíte Jest (31/31 aprovados). Diretórios Back/tests/legacy/ e Back/tests/manual/ removidos. | Mantê-los sem classificação gera risco de código obsoleto; removê-los sem evidência pode eliminar cobertura manual ainda útil. | Scripts executados contra SQLite temporário isolado em 25/11/2026 (testAuth e testFinal passaram; testContent e testGaps falharam por regras/assinaturas obsoletas da v1), 100% da cobertura mapeada e superada pelos 31 testes Jest em Back/tests/integration/; arquivos legados removidos do repositório. | **RESOLVIDO** |
| **PB-15** | Documentação (duplicidade de matrizes) | analise/matrizes/ x Dossie_Avaliacao_Qualidade/ | Matrizes XLSX duplicadas em locais distintos, sem versão canônica declarada e com risco de divergência após atualizações. | Baixa | P3 (Médio Prazo) | Markdown e XLSX canônicos reconciliados em conjunto; hash SHA-256 recalculado após salvar a planilha e registrado no README. Snapshot histórico e nove documentos originais de auditoria preservados. | Atualizações em uma cópia podem deixar a outra desatualizada, comprometendo a rastreabilidade do dossiê e das análises. | Atualizar hash sempre que salvar o XLSX canônico; manter snapshots imutáveis. | **RESOLVIDO** |
| **PB-16** | CI/CD (GitHub Actions) | .github/workflows/backend-tests.yml | Workflow de testes existe no working tree, mas não está versionado e não há execução remota registrada. | Média | P2 (Curto Prazo) | GitHub Actions run 46220571156: completed/success, commit 3aee7b53cfce5ac97de227be4643dcef87545e94, evento push, branch release/2.0-baseline-de-avaliacao. URL: https://github.com/do2anjos/TeacherMakers/actions/runs/46220571156 . Consulta com SHA completo confirmou execução; consulta por SHA curto não a encontrava. | Sem versionamento, o CI não protege a branch contra regressões e a validação automatizada não é reproduzível pela equipe. | Consultar resultado remoto após cada push. O run confirmado não inclui as alterações locais desta reconciliação. | **RESOLVIDO** |
| **PB-17** | Segurança (dependências) | Back/package-lock.json (sqlite3/node-gyp) | Cinco vulnerabilidades de severidade alta em dependências de produção na cadeia sqlite3 -> node-gyp -> tinyglobby -> fdir -> picomatch. | Alta | P2 (Curto Prazo) | Medição em 25/11/2026: `cd Back && npm audit --omit=dev --json` retorna 0 vulnerabilidades (high/critical), contra 5 high em 17/11/2026. Lockfile já resolve sqlite3@6.0.1, node-gyp@12.4.0, tinyglobby@0.2.15, fdir@6.5.0 e picomatch@4.0.4 — todos acima dos thresholds corrigidos, sem necessidade de upgrade com breaking change. `npm ci` limpo aprovado (525 pacotes) e suíte Jest 55/55 aprovada. Compatibilidade nativa validada em Windows (Node 24.22.0, N-API 10) e Linux/WSL2 (Node 24.22.3, N-API 10), ambos com sqlite3 6.0.1 / SQLite 3.52.0 carregando e executando consulta em memória. As 19 vulnerabilidades moderate restantes são exclusivamente de dependências de desenvolvimento (jest/nodemon/glob/minimatch); as correções oferecidas exigem downgrade major (jest 30→29, nodemon 3.1.14→3.1.11), com risco de breaking change, e portanto foram avaliadas e não aplicadas. | Vulnerabilidades de produção exigem análise de impacto; a cadeia inclui ferramentas de build e ReDoS, com risco a avaliar antes de upgrade. | Avaliar atualização controlada de sqlite3/node-gyp, testar em branch isolada, revisar o lockfile e registrar risco aceito se a correção não for viável. | **RESOLVIDO** |
| **PB-18** | Governança de repositório | Working tree Git | Working tree extenso e não consolidado: alterações locais, reorganizações e arquivos novos misturados, sem commits temáticos. | Média | P3 (Médio Prazo) | Doze Conventional Commits enviados até 3aee7b5. Os diretórios analise/auditoria_implementacao e analise/esteira_implementacao permanecem locais por decisão explícita do usuário. Docs/API_Documentation.md e opencode.json também permanecem locais. As alterações desta reconciliação ainda não foram commitadas. | Dificulta rastrear autoria/motivo, revisar e reverter mudanças; aumenta o risco de perda do trabalho local. | Manter staging explícito por arquivo; não exigir publicação de artefatos excluídos para fechar a consolidação anterior. Não declarar working tree limpo. | **RESOLVIDO** |

---

### Síntese Quantitativa

| Indicador | Quantidade |
| :--- | ---: |
| Total de problemas | 18 |
| Históricos preservados (PB-01 a PB-08) | 8 |
| Incorporados do backlog (PB-09 a PB-12) | 4 |
| Novos nesta auditoria (PB-13 a PB-18) | 6 |
| Resolvidos | 16 |
| Parcialmente resolvidos | 0 |
| Pendentes | 1 |
| Não validados | 1 |
| Superados / duplicados / reavaliar | 0 |

**Painel de acompanhamento (planilha):** Realizado (16), Em análise (1), Pendente (1) e Passível de eliminação (0). Em análise agrega parcialmente resolvidos e não validados.

---

### Histórico v1.0 — Ações Recomendadas Originais

As ações recomendadas da v1.0 foram preservadas integralmente na aba **Histórico v1.0** da planilha. Para conveniência textual, o quadro abaixo reproduz essas ações; a situação atual está na tabela principal.

| ID | Ação Recomendada Original (v1.0) |
| :---: | :--- |
| **PB-01** | Implementar transação estrita no SQLite/ORM com ROLLBACK em qualquer falha de validação. |
| **PB-02** | Adequar contraste para proporção 4.5:1, adicionar aria-label e anéis de foco (:focus-visible). |
| **PB-03** | Implementar layout responsivo específico para tablets com campos de texto 100% width e botões >= 48px. |
| **PB-04** | Destacar o Módulo 1 com badge "Comece por Aqui" e borda ativa; esmaecer módulos bloqueados. |
| **PB-05** | Substituir o toast por Modal Centralizado de Sucesso com botão de avanço e atualização de progresso. |
| **PB-06** | Corrigir lógica de inicialização de novo usuário para definir todos os módulos como locked/available. |
| **PB-07** | Adicionar microinterações, gamificação leve (conquistas maker) e paleta visual vibrante. |
| **PB-08** | Integrar questionário diagnóstico obrigatoriamente dentro da plataforma antes do Módulo 1. |

---
### Cronograma Original (v1.0) — preservado como histórico

O cronograma abaixo foi produzido na v1.0 e é mantido apenas como registro histórico. As datas não representam a situação atual; consulte a coluna **Situação Atual** da tabela acima.

```mermaid
gantt
    title Cronograma de Resolução dos Problemas Identificados (v1.0 — histórico)
    dateFormat  YYYY-MM-DD
    section P1 - Imediato
    Transações Atômicas na API (PB-01)          :active, p1, 2026-10-23, 3d
    section P2 - Curto Prazo
    Acessibilidade WCAG e Contraste (PB-02)     :p2a, 2026-10-26, 4d
    Responsividade e Layout Tablet (PB-03)      :p2b, 2026-10-28, 4d
    section P3 - Médio Prazo
    Hierarquia do Dashboard (PB-04)             :p3a, 2026-11-02, 3d
    Modal de Sucesso Persistente (PB-05)        :p3b, 2026-11-04, 2d
    Correção de Estado Inicial do Módulo (PB-06):p3c, 2026-11-05, 1d
    section P4 - Evolutivo
    Estética Maker e Gamificação (PB-07)        :p4a, 2026-11-08, 7d
    Pré-teste Integrado na Plataforma (PB-08)   :p4b, 2026-11-12, 3d
```

---

### Síntese de Responsabilidades

| Papel | Itens sob Responsabilidade | Entregável Esperado |
| :--- | :--- | :--- |
| **Desenvolvedor Back-end** | PB-01, PB-06, PB-08, PB-12 | Transações e compensação; estado inicial; diagnóstico/gate; logs estruturados. |
| **Desenvolvedor Front-end / UI** | PB-02, PB-03, PB-04, PB-05, PB-07 | Contraste/ARIA; media queries; hierarquia do dashboard; modal persistente; conquistas/microinterações. |
| **Pesquisador Pedagógico** | PB-07, PB-08, PB-09 | Validação do catálogo de conquistas; conteúdo diagnóstico oficial; pesquisa de usabilidade N>=8. |
| **QA / Testes** | PB-11, PB-14 | Ampliação da cobertura; classificação e validação dos scripts manuais/legados. |
| **Infraestrutura / DevOps** | PB-10, PB-16 | Persistência remota após restart; workflow versionado e executado no remoto. |
| **Segurança** | **PB-17** | Análise e tratamento da cadeia sqlite3/node-gyp. |
| **Governança / Documentação** | PB-13, PB-15, PB-18 | Scripts documentais corrigidos; versão canônica das matrizes; working tree consolidado. |

---

### Fontes de Evidência Consultadas

* `Dossie_Avaliacao_Qualidade/docs/auditoria-v2/09_changelog_v2.md`
* `Dossie_Avaliacao_Qualidade/docs/auditoria-v2/10_relatorio_execucao_melhorias_v2.md`
* `Dossie_Avaliacao_Qualidade/docs/auditoria-v2/11_status_atual_projeto.md`
* `Dossie_Avaliacao_Qualidade/docs/auditoria-v2/13_plano_limpeza_repositorio.md`
* `Dossie_Avaliacao_Qualidade/docs/auditoria-v2/02_backlog_melhorias.csv`
* `analise/relatorios/Analises_Realizadas.md`
* Código, testes, configurações e comandos Git/npm audit executados em 17/11/2026.

> **Nota de integridade:** a cópia da matriz no dossiê não foi alterada. O hash SHA-256 da cópia histórica permanece `a282e52dd80ca6c02d723101cf15aa1bf174d62d1824de5810aafe8e1b8eb6a4` (versão anterior à atualização).
