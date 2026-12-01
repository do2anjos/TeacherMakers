# 10 — Comparativo ANTES × DEPOIS (consolidação final da ONDA 7)

**Agente:** A08 (indicadores) · **Data:** 28/11/2026 · **Escopo de escrita:** somente este arquivo.
**Raiz:** `C:\Users\Matheus Pinheiro\OneDrive - Am Tech\Área de Trabalho\TeacherMakers`
**Baseline congelado:** `9ff22eb` · **Estado final:** worktree com 39 ` M` + 4 `??`, sem commit (A11 §1.6).
**Fontes obrigatórias lidas:** os 9 relatórios de `analise/auditoria_implementacao/` (02 e 08 integralmente), `agentes/AGENTE_08_INDICADORES.md`, `consolidacao/02_MATRIZ_RASTREABILIDADE_ATUALIZADA.md`, `consolidacao/03_DIVERGENCIAS_ATUALIZADAS.md`, `consolidacao/04_FUNCIONALIDADES_PENDENTES_ATUALIZADAS.md`, `consolidacao/05_FUNCIONALIDADES_DOCUMENTADAS.md`, pareceres A10/A11 (revalidação final) e A12.
**Regra geral:** "ANTES" = valor **declarado** pela auditoria de 28/11, reproduzido mesmo quando não reproduzível; "DEPOIS" = medição/estado final da esteira, sem número estimado. Onde não há dado: `não medido` ou `sem artefato`.

---

## 1. Tabela comparativa obrigatória — 16 indicadores

| Indicador | Antes | Depois | Variação | Evidência |
|---|---:|---:|---:|---|
| Requisitos identificados | 41 | 41 | 0 | `analise/auditoria_implementacao/08_RESUMO_EXECUTIVO.md:16` (18 PB + 15 RF + 8 RNF); `analise/esteira_implementacao/consolidacao/02_MATRIZ_RASTREABILIDADE_ATUALIZADA.md:98-108` (41 no denominador) |
| Requisitos comprovadamente concluídos | 19 | 20 | +1 na série declarada; **+4** na série recalculada (16→20) | `analise/auditoria_implementacao/08_RESUMO_EXECUTIVO.md:39,50`; `analise/auditoria_implementacao/02_MATRIZ_RASTREABILIDADE.md:89-105`; `consolidacao/02_MATRIZ_RASTREABILIDADE_ATUALIZADA.md:98-116`; `agentes/AGENTE_02_RASTREABILIDADE.md:144,190` |
| Conclusão funcional | 46,3% | 48,8% | +2,5 p.p. (série declarada); **+9,8 p.p.** na mesma regra (39,0%→48,8%) | `08_RESUMO_EXECUTIVO.md:39,50`; `agentes/AGENTE_08_INDICADORES.md:81,116,151,188`; `consolidacao/02_...:113-116` |
| Testes aprovados | 62 | 88 (78 Back + 10 Front) | +26 | `08_RESUMO_EXECUTIVO.md:56`; `agentes/AGENTE_11_VALIDACAO_FINAL.md:19,59,122`; comandos `cd Back; $env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'; npm test -- --silent` e `npm test --prefix Front`; `evidencias/VALIDACAO_FINAL.txt` |
| Cobertura de statements | 92,21% | 93,65% | +1,44 p.p. | `08_RESUMO_EXECUTIVO.md:57`; `AGENTE_11_VALIDACAO_FINAL.md:26-51` (`npm run test:coverage`, 8 arquivos, 8/8 limiares); `evidencias/VALIDACAO_FINAL.txt:21-38` |
| Divergências identificadas | 40 | 40 | 0 | `analise/auditoria_implementacao/03_DIVERGENCIAS_IMPLEMENTACAO.md:13-80` (D-01…D-40); `consolidacao/03_DIVERGENCIAS_ATUALIZADAS.md:21-74` |
| Divergências resolvidas | não medido | 12 | não comparável (a auditoria não classificou D-01…D-40 como resolvidas) | `consolidacao/03_...:66-76` (D-01, D-02, D-04, D-05, D-07, D-28, D-29, D-32, D-33, D-34, D-37, D-38); snapshot intermediário da ONDA 1 em `agentes/AGENTE_03_DIVERGENCIAS.md:63` |
| Divergências remanescentes | não medido | 22 permanecem (+6 parciais) | não comparável | `consolidacao/03_...:66-76` (22 PERMANECE, 6 PARCIAL, 0 INVALIDADA); §4 do mesmo arquivo lista as que só fecham com intervenção humana |
| Problemas P0 | 4 | 0 em aberto (4/4 fechados) | −4 | `08_RESUMO_EXECUTIVO.md:84`; `auditoria_implementacao/04_FUNCIONALIDADES_PENDENTES.md:11-14`; `AGENTE_11_VALIDACAO_FINAL.md:107-114,126`; `consolidacao/03_...:80-114` |
| Entregas P1 de interface pendentes | 6 | 4 (parciais P-05, P-06, P-08, P-09; 2 concluídas: P-07, P-10) | −2 | `08_RESUMO_EXECUTIVO.md:84`; `auditoria_implementacao/04_...:15-20`; `consolidacao/04_FUNCIONALIDADES_PENDENTES_ATUALIZADAS.md:40-45,65-73` |
| Coletas de campo P1 pendentes | 3 | 3 (bloqueadas: P-13, P-14, P-15) | 0 | `auditoria_implementacao/04_...:23-25,63`; `consolidacao/04_...:48-50,70,109-111` |
| Itens P2/P3 pendentes | 11 | 7 (4 concluídos: P-17, P-18, P-21, P-24) | −4 | `auditoria_implementacao/04_...:21-22,26-34`; `consolidacao/04_...:46-59,65-73` |
| Funcionalidades não documentadas | 15 | 39 (inventário único) | +24 líquidos (14 IDs originais retidos + 25 novos; ND-15 fundida em ND-04) | `08_RESUMO_EXECUTIVO.md:18`; `auditoria_implementacao/05_FUNCIONALIDADES_NAO_DOCUMENTADAS.md:12-28`; `consolidacao/05_FUNCIONALIDADES_DOCUMENTADAS.md:98,197-202`; contagens pré-consolidação 15/8/18/31 em `AGENTE_08_INDICADORES.md:153-163` |
| Regressões identificadas | não medido | 10 (REG-01…REG-10) + 1 de governança (PB-18 IV→NI) | não comparável (sem baseline declarado) | `agentes/AGENTE_03_DIVERGENCIAS.md:139-150`; `agentes/AGENTE_09_CHECKLIST.md:167-194`; `consolidacao/03_...:117-131`; `consolidacao/02_...:53` |
| Testes ponta a ponta | sem artefato | sem artefato (E2E em navegador/TC-23 não executado) | não comparável | `auditoria_implementacao/03_...:17` (E2E exigido para P-07); `agentes/AGENTE_06_EVIDENCIAS.md:84,106-108` (TC-23 "NÃO"); `AGENTE_11_VALIDACAO_FINAL.md:130-136`; `consolidacao/04_...:51` (P-16 BLOQUEADO) |
| Requisitos bloqueados | 1 | 1 (PB-09 = BL) | 0 | `auditoria_implementacao/02_...:22,99` (BL = 1); `consolidacao/02_...:44,107`; em universo distinto, 4 pendências P-13…P-16 permanecem BLOQUEADAS (`consolidacao/04_...:48-51,70`) |

**Leitura da tabela:** os três primeiros indicadores usam o **denominador U41**; os quatro P0 e as pendências P-xx usam o inventário `auditoria_implementacao/04_...`; as divergências usam o universo D-01…D-40; os NDs ficam **fora** de todos os denominadores de requisitos. Nenhuma linha mistura universos.

---

## 2. Notas obrigatórias de interpretação

1. **Os valores "Antes" são os declarados pela auditoria.** Foram reproduzidos literalmente (`41`, `19`, `46,3%`, `62`, `92,21%`, `40`, `4`, `6`, `3`, `11`, `15`, `1`), mesmo quando a medição original não é reproduzível. Onde a auditoria não declarou número (divergências resolvidas/remanescentes, regressões, E2E), a célula registra `não medido` / `sem artefato`; nenhum valor foi inventado.

2. **Por que 19/41 não é reproduzível — e o que mede o 20/41.** O `19` vem da tabela §5 da auditoria (`PB 5 + RF 12 + RNF 2`, `02_MATRIZ_RASTREABILIDADE.md:89-103`), mas as próprias linhas individuais não geram esse total por uma regra única: a auditoria **subcontou PB** (PB-14 e PB-18 são IV nas linhas, mas não entram no "PB 5") e **contou duplamente RF** (RF06 `AI/IV`, RF07 `IV/NI`, RF15 `AI/IV`). Com **um único status primário por requisito — o limitante** (`BL > NI > AI > MS > II > PI > INV > IV`), o baseline recalculado é **16/41 = 39,0%**, não 19/41. O **20/41 = 48,8%** final aplica **exatamente a mesma regra rigorosa** (código + teste/artefato real) ao estado final: cinco promoções a IV (PB-17, RF08, RF14, RF15, RNF04) menos uma regressão (PB-18, IV→NI) = **ganho líquido de +4 requisitos**. A coincidência numérica "19 → 20" **não** significa um avanço de apenas 1 na mesma série (`AGENTE_08_INDICADORES.md:105-122,151`; `consolidacao/02_...:113-124`).

3. **14/18 não é comparável com 19/41 nem com 20/41 sem normalização.** `14/18 = 77,8%` mede apenas o universo **U18** (PB-01…PB-18) e registra **status declarado** na matriz canônica v2.0 — categoria que inclui itens classificados pela auditoria como `II`/`INV`/`PI`. `19/41` e `20/41` medem o universo **U41** (18 PB + 15 RF + 8 RNF) com critério de **conclusão comprovada (IV)**. São naturezas e denominadores diferentes: a queda aparente de 77,8% para 48,8% é **artefato de escopo**, não regressão de 29 pontos (`AGENTE_08_INDICADORES.md:133-151`; `consolidacao/02_...:126-132`).

4. **Divergências: ausência de baseline classificado.** O documento congelado `auditoria_implementacao/03_...` inventaria 40 divergências, mas não as classifica como resolvidas/remanescentes. Por isso as células "Antes" das linhas 7 e 8 são `não medido`. O snapshot intermediário da ONDA 1 (5 RESOLVIDAS / 7 PARCIAIS / 28 CONFIRMADAS, `AGENTE_03_DIVERGENCIAS.md:63`) é contexto histórico, **não** baseline declarado pela auditoria. O estado final é 12 / 6 / 22 (`consolidacao/03_...:66-76`), com 0 INVALIDADAS.

5. **Regressões.** A auditoria original não quantificou regressões introduzidas pela esteira (PB-18 estava declarado como RESOLVIDO). A esteira identificou REG-01…REG-10 (`AGENTE_03:139-148`; `AGENTE_09:169-194`): núcleo de REG-01, REG-02 (absorvida), REG-03, REG-05, REG-06, REG-07, REG-08, REG-09 e REG-10 (fail-open de escape) estão fechados/absorvidos; **REG-04** permanece como ressalva BAIXA (`/uploads` efêmero) e REG-01 conserva a ressalva transitiva B2 (`aula.js:73-76`). A regressão de governança PB-18 (IV→NI, 43 entradas na árvore) não foi restabelecida (`consolidacao/02_...:53`).

6. **Contagens de ND divergentes foram consolidadas, não escolhidas por fiat.** Antes da consolidação circulavam 15 (`08_RESUMO_EXECUTIVO.md:18`), 8 e 1 em acepções distintas (`02_MATRIZ_RASTREABILIDADE.md:89-103`), 18 (A02) e 31 IDs (A05) — `AGENTE_08_INDICADORES.md:153-163`. O inventário final unifica **73 menções de ID em 39 funcionalidades únicas** (ND-01…ND-14 e ND-16…ND-40; ND-15 aposentada e fundida em ND-04): 37 INTENCIONAIS, 1 EXPERIMENTAL (ND-07) e 1 OBSOLETA (ND-11). Nenhuma entra no denominador 41 (`consolidacao/05_...:197-203`).

7. **Parecer final.** A11 emite **APROVADO para homologação TÉCNICA PARCIAL** e **REPROVADO para homologação técnica integral/100%** (`AGENTE_11_VALIDACAO_FINAL.md:151-158`). Dependem de humano: deploy limpo no Render, Lighthouse/contraste/responsividade, leitor de tela e foco real de teclado, participantes V2 com coleta pré/pós pareada e Teste T, e baseline de hash dos nove documentos originais. Nenhum desses itens foi afirmado como verificado.

---

## 3. Segunda tabela — escopo atualizado (U41 + NDs únicos consolidados)

Novas funcionalidades foram descobertas; por isso o denominador de requisitos **não é alterado**, mas o inventário é ampliado de 41 para **80 itens** (41 requisitos originais + 39 NDs únicos). A tabela abaixo mantém os universos separados e marca como `não medido` o que exigiria reclassificar os 39 NDs pela regra de IV — o que o inventário final não faz (usa INTENCIONAL / EXPERIMENTAL / OBSOLETA).

| Indicador (escopo ampliado) | Valor | Base / evidência |
|---|---:|---|
| Requisitos originais + NDs únicos identificados | **80** | 41 (`08_RESUMO_EXECUTIVO.md:16`) + 39 (`consolidacao/05_...:98,199`); nenhum ND entra em U41 |
| Cobertura de reavaliação | 41/41 requisitos + 39/39 NDs inventariados | `consolidacao/02_...:98-108`; `consolidacao/05_...:197-203` |
| IV rigoroso no escopo ampliado (denominador 80) | **não medido** | o inventário de 39 NDs não atribui IV/INV pela regra do status limitante; não há tabela que autorize o cálculo |
| Conclusão funcional no escopo ampliado | **não medido** | idem; a única taxa auditável permanece 20/41 = 48,8% (`consolidacao/02_...:113`) |
| Funcionalidades não documentadas (inventário único) | 39 | 37 INTENCIONAIS, 1 EXPERIMENTAL, 1 OBSOLETA; 73 menções de ID reconciliadas (`consolidacao/05_...:199-201`) |
| Divergências (universo D-01…D-40, fora de U41/U80) | 40 | 12 RESOLVIDAS / 6 PARCIAIS / 22 PERMANECEM (`consolidacao/03_...:66-76`) |
| Requisitos bloqueados em U41 | 1 (PB-09 BL) | `consolidacao/02_...:44,107` |
| Pendências P-xx bloqueadas (inventário separado) | 4 (P-13…P-16) | `consolidacao/04_...:48-51,70` |
| Testes aprovados (verificação do escopo) | 88 (78 Back + 10 Front) | `AGENTE_11_...:19,59,122` |
| Cobertura de statements (verificação do escopo) | 93,65% (8/8 limiares) | `AGENTE_11_...:33,46-51` |
| Veredito de homologação | técnica parcial (não 100%) | `AGENTE_11_...:151-158` |

**Regra de ouro aplicada:** nenhum percentual calculado sobre U18 (14/18) é comparado com percentual sobre U41 (19/41, 16/41, 20/41), e nenhum percentual sobre U41 é recalculado sobre U80 sem uma regra explícita de reclassificação dos NDs. Nenhum número foi estimado para preencher lacuna de evidência.

---

*Emitido por AGENTE 08 — Indicadores, ONDA 7. Nenhum código, configuração, teste, workflow ou documento de `analise/auditoria_implementacao/**` foi alterado; nenhum commit foi executado. Único arquivo escrito: este.*
