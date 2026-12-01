# Resumo Executivo — Auditoria de Implementação TeacherMakers

**Data:** 28/11/2026
**Branch/HEAD auditados:** `release/2.0-baseline-de-avaliacao` @ `9ff22eb`
**Público-alvo:** coordenação do projeto, avaliadores de qualidade, patrocinadores da pesquisa
**Base:** 4 matrizes, 12 documentos de auditoria, código integral Back/Front, CI, scripts, 62 testes executados.

---

## 1. Indicadores consolidados

### 1.1 Universo auditado

| Indicador | Valor | Critério de cálculo |
|---|---:|---|
| Requisitos originais identificados | **41** | 18 PB + 15 RF + 8 RNF |
| Requisitos auditados individualmente | **41/41 (100%)** | Todos classificados em `02_MATRIZ_RASTREABILIDADE.md` |
| Funcionalidades não documentadas descobertas | **15** | ND-01…ND-15 em `05_FUNCIONALIDADES_NAO_DOCUMENTADAS.md` |
| Matrizes lidas integralmente | **4/4** | README, Consolidada .md, Consolidada .xlsx (4 abas), Avaliação .xlsx |
| Arquivos de código analisados | **Back/src integral + Front/public integral** | Leitura direta |
| Cobertura da auditoria sobre o repositório | **100% do escopo definido** | Exceto DOCX/PDF/PPTX renderizados (limitação declarada) |

### 1.2 Situação declarada (matriz canônica v2.0)

| Status declarado | Qtd | % declarado |
|---|---:|---:|
| RESOLVIDO | 14 | 77,8% |
| PARCIALMENTE RESOLVIDO | 3 | 16,7% |
| PENDENTE | 1 | 5,6% |
| NÃO VALIDADO | 1 (espúrio) | — |
| **Total coerente** | **18** | **100%** |

> A síntese em Markdown soma 19 (14+3+1+1); o painel da planilha está correto com 18. Ver divergência D-15.

### 1.3 Situação real (auditoria)

| Status real | Qtd (dos 41 originais) | % real |
|---|---:|---:|
| IMPLEMENTADO E VALIDADO | 19 | 46,3% |
| IMPLEMENTADO — NÃO VALIDADO | 8 | 19,5% |
| PARCIALMENTE IMPLEMENTADO | 10 | 24,4% |
| NÃO IMPLEMENTADO | 1 | 2,4% |
| IMPLEMENTADO INCORRETAMENTE | 9 | 22,0%* |
| APENAS INTERFACE | 4 | 9,8%* |
| MOCK OU SIMULAÇÃO | 1 | 2,4%* |
| NÃO DOCUMENTADO | 1 | 2,4%* |
| BLOQUEADO | 1 | 2,4% |
| OBSOLETO | 0 | 0% |

\* Categorias sobrepostas na tabela por requisito (um requisito pode ter backend `IV` e front `AI`); a soma percentual não é 100% porque a contagem principal considera o status consolidado por requisito. **Percentual de conclusão comprovada (critério rigoroso): 19/41 = 46,3%.** **Percentual com implementação presente (IV+INV): 27/41 = 65,9%.**

### 1.4 Qualidade de execução verificada

| Métrica | Valor |
|---|---|
| Testes executados | 62/62 aprovados (6 suítes) |
| Cobertura de statements (8 arquivos instrumentados) | 92,21% |
| Cobertura de lines | 94,19% |
| Arquivos com threshold configurado | 5 de 8 |
| CI do commit `d1471e5` | success (API GitHub) |
| Vulnerabilidades high/critical em produção | 0 (`npm audit --omit=dev`) |
| Vulnerabilidades moderate em dev | 19 (risco aceito: downgrade major exigido) |

---

## 2. Conclusões principais

### 2.1 O que está realmente implementado e funcional
O **núcleo backend** está funcional, coerente e testado: autenticação JWT, conteúdo sequencial com gate, progresso (aula/quiz/prática/certificado), evidência como BLOB no banco, diagnóstico versionado com tentativa única, catálogo de 4 conquistas, logs estruturados e CI verde. Há evidência de execução (62 testes) e de código para cada um desses subsistemas.

### 2.2 O que acreditávamos estar implementado e não está
- **Sidebar global** — CSS e função existem, mas nenhum markup é injetado.
- **Modo escuro universal** — só 3 de 9 páginas respondem.
- **Player de vídeo** — placeholder estático; nenhuma URL preenchida no conteúdo.
- **Certificado acionável** — página sempre "bloqueada"; endpoint backend nunca chamado.
- **Gabarito protegido** — `GET /api/content/aulas/:id` devolve a coluna `correta`.
- **Relatórios Lighthouse e CI anexados** — afirmações documentais sem artefato bruto no repositório.
- **Contagem "55/55 testes"** — o checkout real tem 62.

### 2.3 O que está incompleto
Pesquisa de usabilidade V2 (PB-09), nova medição UEQ-S (PB-07), pareamento pré/pós (PB-08), validações cronometradas (PB-04/05), execução dos casos TC-14..23, rastreabilidade formal (DoD, backlog, inventário) e integração front-back de etapas/foco/teclado.

### 2.4 O que ainda precisa ser desenvolvido
Quatro correções P0 (gabarito, middleware, Blueprint, XSS), seis entregas P1 de front/casca (sidebar, dark mode, gate real, persistência de etapas, teclado no quiz, certificado), três coletas de campo P1 (N≥8, UEQ-S V2, pareamento) e um pacote P2/P3 de qualidade e reconciliação documental.

---

## 3. Maturidade do projeto

| Dimensão | Avaliação | Justificativa |
|---|---|---|
| Funcionalidade backend | **Alta** | Núcleo completo, testado, transacional |
| Funcionalidade frontend | **Média-baixa** | Diversas cascas visuais, estado não persistente, hardcodes |
| Segurança | **Média-baixa** | 2 achados P0 com evidência direta; XSS sinks |
| Acessibilidade | **Média** | Contraste/foco/48px presentes; quiz inacessível; dois h1 |
| Testes | **Alta (backend) / Nula (front)** | 62 testes, 92,21%; nenhum teste de UI |
| Governança documental | **Baixa** | Estados temporais distintos, hash divergente, contagens conflitantes |
| Rastreabilidade | **Baixa-média** | 6 PBs sem TC; DoD e backlog desatualizados |
| Infraestrutura | **Média** | BLOB resolve persistência; Blueprint divergente da config real |
| Pesquisa/avaliação | **Baixa** | Nenhuma coleta V2; conclusões antecipadas na matriz |

**Maturidade global estimada:** **intermediária**, com backend pronto para homologação técnica e frontend/documentação ainda em estágio de consolidação.

---

## 4. Recomendação final ao patrocinador

1. **Não homologar a acessibilidade (PB-02) nem a segurança como "concluídas"** antes de fechar P-01, P-02 e P-09.
2. **Aprovar a coleta V2 (P-13..P-15) como prioridade de pesquisa**, pois é o único caminho para fechar PB-07, PB-08 e PB-09 — e nenhuma linha de código substitui participantes.
3. **Exigir a reconciliação documental (P-20)** antes de emitir qualquer novo dossiê de avaliação, sob pena de propagar dados incorretos.
4. **Tratar o CI como ativo de governança**: adicionar front, lint e `npm audit` ao pipeline antes de ampliar a equipe.

---

## 5. Resposta objetiva à pergunta central

> Considerando tudo o que foi documentado nas matrizes do TeacherMakers, o que está realmente implementado e funcional, o que acreditávamos estar implementado mas não está, o que está incompleto e o que ainda precisa ser desenvolvido para que o sistema atenda integralmente aos requisitos definidos?

**Realmente implementado e funcional:** o backend transacional completo (auth, conteúdo com gate, progresso, prática com evidência BLOB, diagnóstico versionado, conquistas, certificado, logs) e o CI — com 62 testes aprovados e 92,21% de cobertura comprovados nesta auditoria.

**Acreditávamos estar implementado e não está:** sidebar de navegação, modo escuro universal, player de vídeo, certificado utilizável pela interface, gabarito protegido no quiz de aula e evidências brutas de Lighthouse/CI anexadas.

**Incompleto:** pesquisas V2 (PB-07/08/09), validações visuais/cronometradas (PB-04/05), rastreabilidade de TC-14..23 e integrações de front (etapas, foco, teclado, identidade, denominações).

**Ainda precisa ser desenvolvido:** 4 correções P0 de segurança/configuração, 6 entregas P1 de interface, 3 coletas de campo P1 e 11 itens P2/P3 de qualidade e documentação, executados na ordem de dependências do `07_PLANO_IMPLEMENTACAO.md`.

**Estado de maturidade:** intermediário — backend pronto, frontend e documentação em consolidação, avaliação de impacto ainda pendente de dados reais de usuários.
