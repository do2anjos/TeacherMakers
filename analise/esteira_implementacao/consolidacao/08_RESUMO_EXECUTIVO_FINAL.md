# 08 — Resumo Executivo Final (consolidação da ONDA 7)

**Agente:** A08 (indicadores) · **Data:** 28/11/2026 · **Escopo de escrita:** somente este arquivo.
**Baseline:** `9ff22eb96f0857865df0d4a7d7a46ba0a6942162` (`release/2.0-baseline-de-avaliacao`), worktree com alterações não commitadas.
**Fontes consolidadas (somente leitura):** `AGENTE_08_INDICADORES.md`, `02_MATRIZ_RASTREABILIDADE_ATUALIZADA.md`, `03_DIVERGENCIAS_ATUALIZADAS.md`, `04_FUNCIONALIDADES_PENDENTES_ATUALIZADAS.md`, pareceres `AGENTE_10_CODE_REVIEW_FINAL.md`, `AGENTE_11_VALIDACAO_FINAL.md` (revalidação), `AGENTE_12_CORRECAO_FINAL.md`, `analise/auditoria_implementacao/08_RESUMO_EXECUTIVO.md` (auditoria original, congelada) e logs em `analise/esteira_implementacao/evidencias/`.
**Modo:** nenhum código, teste, configuração, workflow ou documento de `analise/auditoria_implementacao/**` foi alterado; nenhum commit executado; nenhum participante, resposta ou dado de campo foi inventado.

---

## 1. Manchetes

1. **Homologação técnica PARCIAL aprovada; homologação integral/100% reprovada** (parecer final do A11). Nenhum parecer de "concluído" foi emitido.
2. **Evolução técnica real e auditável:** IV rigoroso sobe de **16/41 = 39,0%** (baseline da auditoria recalculado) para **20/41 = 48,8%** — ganho líquido de **+4 requisitos** pela mesma regra (5 promoções a IV descontadas de 1 regressão).
3. **Implementação presente:** IV + INV = **25/41 = 61,0%**. Parciais, incorretos, bloqueados e não documentados **não** entram no numerador.
4. **Qualidade de execução:** **78/78 testes backend** (6/6 suítes) + **10/10 testes frontend** = **88/88, 0 falhas**; cobertura backend **93,65% stmts** (85,57% branches / 97,5% funcs / 95,34% lines) com **8/8 limiares**; `node --check` **12/12**.
5. **SegurançaProduction:** **4/4 P0 fechados** (gabarito, `JWT_SECRET`, Blueprint, XSS em 20 sinks) e **0 vulnerabilidades high/critical** em produção (Back e Front). Persistentes: 19 `moderate` em dev no Back e 12 no Front — risco aceito, fora do escopo dos P0.
6. **Os números históricos não são comparáveis:** `19/41 = 46,3%` da auditoria é uma contagem mista e não reproduzível; `14/18 = 77,8%` da matriz canônica é declaração de estado sobre escopo e critério diferentes. A queda aparente de 77,8% para 48,8% é **artefato de escopo**, não regressão.
7. **Maturidade intermediária com viés técnico:** backend em homologação condicionada; frontend e governança em consolidação; **validação científica em pré-coleta** e **pedagógica com evidência apenas indireta**.
8. **Coleta V2 pendente é o gargalo científico:** N≥8 participantes, UEQ-S V2 e pareamento pré/pós (com Teste T), além de Lighthouse/contraste/leitor de tela e deploy real — nenhuma linha de código substitui participantes.
9. **Decisões de negócio em aberto:** contrato definitivo do gate (REM-05/DEC-03), oráculo/limite de tentativas (DEC-04), meta QH V2 (DEC-06, contraditória), escopo SIDE/DARK (DEC-05), PWA (DEC-08), URLs das 12 aulas (DEC-02) e aceite formal dos riscos de dependências.
10. **A árvore permanece suja** (39 `M` + 4 `??`, nenhum commit) — PB-18 regrediu para NI e depende de decisão humana de versionamento.

---

## 2. Indicadores recalculados (regra do status limitante)

**Metodologia comum:** um único status primário por requisito (o menos concluído), ordem `BL > NI > AI > MS > II > PI > INV > IV`; denominador fixo **U41 = 18 PB + 15 RF + 8 RNF = 41**; critério rigoroso de IV exige código no working tree **mais** teste/evidência que falharia se revertido. Os **31 itens ND** (15 originais + 16 novos) ficam fora do denominador. Parciais (`PI`) e os status `II`, `AI`, `MS`, `BL`, `NI`, `ND` contam como não concluídos.

| Indicador | Baseline recalculado (auditoria, mesma regra) | Estado final (ONDA 7) | Delta |
|---|---:|---:|---|
| **IV — conclusão comprovada (rigoroso)** | **16/41 = 39,0%** | **20/41 = 48,8%** | **+4 requisitos** |
| INV — implementado, não validado | 8/41 = 19,5% | 5/41 = 12,2% | −3 |
| PI — parcialmente implementado | 10/41 = 24,4% | 10/41 = 24,4% | 0 (composição diferente) |
| **IV + INV — implementação presente** | 27/41 = 65,9% | **25/41 = 61,0%** | −2 |
| Não concluídos rígidos (`derivado`) | 9/41 | 6/41 | −3 |
| Testes backend | 62/62 | **78/78** (6/6 suítes) | +16 |
| Testes frontend | nenhum | **10/10** (jsdom) | +10 |
| Cobertura de statements | 92,21% | **93,65%** (85,57 br / 97,5 fn / 95,34 ln) | +1,44 p.p. |
| Arquivos com threshold | 5/8 | **8/8** | +3 |
| P0 fechados | 0/4 (abertos na auditoria) | **4/4** | +4 |
| Vulnerabilidades high/critical em produção | 0 | **0 (Back e Front)** | estável |
| Commit / árvore limpa | PB-18 IV ("limpo") | PB-18 **NI** (39 `M` + 4 `??`) | regressão |

**Composição do +4:** cinco promoções a IV — **PB-17** (0 high), **RF08** (gabarito removido), **RF14** (persistência de datas), **RF15** (certificado idempotente), **RNF04** (JWT com 503 controlado) — descontadas de uma regressão, **PB-18** (IV → NI). RF06 e RF07 subiram para PI, mas **não** entraram no numerador de IV.

**Baselines mantidos distintos:** o `19/41 = 46,3%` aparece apenas como **valor declarado** pela auditoria, nunca como ponto de partida do delta; `20/41` e `16/41` usam a mesma regra e são a única série comparável. O `25/41` é série ampliada paralela e **não substitui** o `20/41`.

---

## 3. Por que `19/41` e `14/18` não são comparáveis diretamente

### 3.1 `19/41 = 46,3%` — valor declarado, não medição reproduzível

O número vem da tabela §5 da auditoria (PB 5 + RF 12 + RNF 2 = 19), mas **não pode ser recomputado a partir das próprias linhas auditadas**:

- **Dupla contagem:** a auditoria deu crédito de IV a RF06 (`AI` no player / `IV` na estrutura), RF07 (`IV` em vídeo+quiz / `NI` no resumo) e RF15 (`AI` no front / `IV` no backend). Com um status limitante por requisito, nenhum dos três é IV.
- **Subcontagem:** PB-14 e PB-18 estão classificados como IV nas linhas da própria auditoria, mas não entraram no "PB 5" da tabela.
- Aplicando a regra do limitante às linhas originais, o total correto é **16** (PB 6 + RF 8 + RNF 2), não 19. É um número de compromisso entre duas regras incompatíveis.

A coincidência numérica entre o "19" antigo e o "20" atual é casual: as **composições** são diferentes (a auditoria contou status duplos; a consolidação conta requisitos com evidência).

### 3.2 `14/18 = 77,8%` — declaração de estado, não conclusão comprovada

Vem da síntese da matriz canônica v2.0 (14 RESOLVIDOS, 3 PARCIAIS, 1 PENDENTE, 1 "NÃO VALIDADO" espúrio — soma 19 com total 18, divergência D-15 não corrigida). Não é comparável a `20/41` por três razões:

1. **Escopo:** mede somente os 18 problemas; `20/41` mede 18 PB + 15 RF + 8 RNF.
2. **Critério:** "RESOLVIDO" é declaração de estado da matriz, não medição de IV com código + teste. Inclui PB-01, PB-08, PB-10, PB-11, PB-16 e PB-17, que a auditoria classificou como `II`/`INV`.
3. **Evolução divergente:** PB-18 está declarado RESOLVIDO na matriz, mas o estado final da árvore é `NI`.

**Leitura obrigatória:** a aparente queda "77,8% → 48,8%" é um **artefato de escopo e natureza**, não uma regressão de 29 pontos. O que se afirma com evidência é **39,0% → 48,8% (mesma regra), +4 requisitos**. Nenhum percentual sobre U18 é comparado com percentual sobre U41 sem normalização explícita.

---

## 4. Maturidade técnica × validação científica × validação pedagógica

> **Classificação global: INTERMEDIÁRIA, com viés técnico.** Homologação técnica parcial é plausível; a frente científica não avançou nesta esteira.

### 4.1 Prontidão técnica — intermediária-alta, homologação condicionada
- **Backend — alta:** núcleo transacional (auth, gate, progresso, BLOB, diagnóstico versionado, certificado idempotente, logs com correlação); 78/78 testes, 93,65% stmts, 8/8 limiares, 0 high em produção.
- **Segurança — média:** 4/4 P0 fechados e 20 sinks `innerHTML` remapeados com escape fail-closed, mas token órfão reavaliado (REM-08) resolvido e riscos aceitos em dev; deploy no Render não validado.
- **Frontend — baixa-média:** cascas corrigidas (sidebar em 3/9 páginas, `html.dark`, quiz com teclado, certificado com API, player seguro), porém sem cobertura visual real; robustez em jsdom não equivale a navegador/leitor de tela.
- **Governança/rastreabilidade — baixa:** PB-18 = NI, hash da canônica divergente (`DE0E9AD7…` declarado vs `C343BA82…` real), síntese 19 × 18, contagens históricas 31/55/60/62/78, IDs ND sobrepostos, `03_CONTROLE_EXECUCAO.md` desatualizado.

**Veredito técnico (A11):** **aprovado para homologação técnica parcial; reprovado para homologação integral/100%.** Condicionantes: commits temáticos, contradição documental do gate e reconciliação documental.

### 4.2 Validação científica — baixa / pré-coleta
- Nenhuma sessão V2: PB-09 permanece `BL` (N≥8, gravações com consentimento, SEQ, >90% conclusão, <5 min, 1º clique <10 s — todos sem dado).
- UEQ-S V2 tem kit pronto, mas **zero respostas**; a meta QH > +0,80 (PB-07) não pode ser avaliada e convive com a meta histórica +0,31 (DEC-06 contraditória).
- Pareamento pré/pós (PB-08) e Teste T ausentes; o único pós-teste registrado tem **N=1** (nota 9,0/10).
- TC-14…TC-23 seguem "Planejado para V2". Nenhuma linha de código substitui participantes.

### 4.3 Validação pedagógica — parcial / evidência indireta
- **A favor:** sequência com gate implementada e testada; catálogo de 4 conquistas validado contra o conteúdo real; banco de questões aprovado (v1.0) e versionado; etapa "resumo" existe na interface.
- **Contra:** eficácia apoiada em **1 participante**; etapa "resumo" sem persistência server-side (RF07 = PI, DEC-01 client-only); **0/12 aulas com `url_video`** (RF06 = PI — player existe, mas nunca é exercitado no conteúdo real); denominadores incorretos removidos, mas com ressalva de degradação visual quando a API falha.
- **Classificação:** em consolidação — há estrutura verificável no código, sem comprovação de ganho de aprendizagem.

**Consequência:** nenhum ganho de usabilidade, acessibilidade ou aprendizagem pode ser atribuído às correções atuais sem nova coleta. Os dados empíricos existentes são de v1.0/v1, anteriores ao working tree atual.

---

## 5. Riscos remanescentes

| # | Risco | Severidade | Depende de |
|:--:|---|:---:|---|
| 1 | Árvore suja / ausência de commits temáticos (PB-18 = NI) | Alta | Decisão de commit/branch e revisão |
| 2 | Contradição onboarding × pré-teste (`Docs/API_Documentation.md:131`) e gate duplo quando a flag falta (A10-M2) | Alta | Decisão de contrato + redação documental |
| 3 | Deploy limpo no Render, `TURSO_* sync:false`, `JWT_SECRET.generateValue`, restart em produção | Alta | Acesso ao Render e evidência de run |
| 4 | Lighthouse, contraste, responsividade e foco real de teclado (`offsetParent` é `null` em jsdom) | Alta | Navegador/leitor de tela + relatório bruto |
| 5 | Coleta V2 (N≥8, UEQ-S, pareamento, SEQ, TC-14..23) | Alta (científica) | Participantes, consentimento, ferramenta de gravação |
| 6 | XSS/qualidade residual: 19 achados do A10 (0 crítico, 0 alto, 10 médio, 9 baixo) — `isIntroModule` duplicado, globais de escape duplicados, modal não fechado, lacunas de teste | Média | Correção técnica planejada, não bloqueante |
| 7 | `progressService.js`/`progressModel.js` fora da instrumentação; margem estreita em `diagnosticService.js` (87,7%) e `contentService.js` (83,09% branches) | Média | Ajuste de `jest.config.js` e novos testes |
| 8 | 12/12 aulas sem URL de vídeo e "resumo" client-only | Média | Conteúdo humano (URLs licenciadas) e decisão pedagógica |
| 9 | Reconciliação documental (D-09..D-40, F-10..F-14, hash, NDs, contagens) sem baseline de hash dos 9 originais | Alta (governança) | Autorização para editar documentação canônica |
| 10 | CI sem log de check-run remoto; sem lint; 19 `moderate` (Back) e 12 dev (Front) | Média | Acesso ao GitHub Actions e aceitação formal de risco |
| 11 | PWA incompleta e Swagger/scripts com ressalvas menores | Baixa-média | Assets de design e validação em produção |

**Regra:** os itens 1, 3, 4, 5, 9 e 10 **não são entregáveis de código** e devem constar como dependência humana em qualquer marco de homologação.

---

## 6. Separação explícita das três esferas de decisão

### 6.1 ✅ Prontidão técnica parcial — APROVADA
- **O que está aprovado:** 78/78 backend + 10/10 frontend, 93,65% stmts com 8/8 limiares, 0 high/critical em produção, 4/4 P0 fechados, 3/3 correções do A12 fechadas (duas com testes que falhariam se revertidos), `node --check` 12/12, IV 20/41 = 48,8% com regra auditável.
- **O que NÃO está aprovado:** homologação integral/100%, acessibilidade e segurança como "concluídas", deploy real, evidência visual, participantes V2.
- **Natureza:** parecer técnico sobre o working tree, não declaração de prontidão de impacto.

### 6.2 ⏳ Coleta V2 — PENDENTE (nenhum dado inventado)
- **N≥8 participantes** com termo de consentimento, gravações, cronômetro e aplicação do protocolo `Protocolo_Pesquisa_Usabilidade_V2.md` (PB-09, P-13).
- **UEQ-S V2:** aplicação do kit de 8 itens, zero respostas hoje; comparar contra o baseline QH +0,31 e decidir a meta canônica (PB-07, P-14, DEC-06).
- **Pareamento pré/pós** das respostas ao pré-teste existente, cálculo de ganho e Teste T (PB-08, P-15).
- **Complementos:** Lighthouse/contraste/responsividade, leitor de tela e foco real de teclado, TC-14..23, restart em produção e log do CI remoto (P-16, D-10..D-12).
- **Efeito:** somente esta esfera pode elevar validação científica e pedagógica. Nenhuma linha de código a substitui.

### 6.3 🎯 Decisões de negócio — PENDENTES
| ID | Decisão | Estado |
|---|---|---|
| DEC-02 | URLs reais e licenciadas das 12 aulas | Em aberto — conteúdo humano |
| DEC-03 / REM-05 | Contrato definitivo do gate (somente no front ou também no backend; semântica da flag e correção de `Docs/API_Documentation.md:131`) | Em aberto |
| DEC-04 | Oráculo/limite de tentativas do quiz (feedback `acertou` mantido como formativo) | Decidido: manter e registrar risco |
| DEC-05 | Aceite de escopo SIDE/DARK em autenticação/landing (sidebar revisada para 3/9 páginas) | Em aberto |
| DEC-06 | Meta QH V2: +0,31 × > +0,80 — horizontes distintos, contradição registrada | Em aberto / contraditória |
| DEC-08 | PWA/service worker e ícones 192/512 | Diferido até existirem assets reais |
| — | Aceite formal dos 19 `moderate` (Back) + 12 dev (Front) ou autorização para downgrade major | Em aberto |
| — | Autorização para commitar e editar documentação canônica (PB-18, reconciliação) | Em aberto |

---

## 7. Recomendações ao patrocinador

1. **Homologar apenas a técnica parcial** do backend, registrando explicitamente que não há parecer de 100% e que acessibilidade, segurança e deploy não estão "concluídos". Condicionar a homologação ao plano de ação do A10 (19 ressalvas, nenhuma crítica/alta).
2. **Aprovar a coleta V2 como prioridade de pesquisa** e liberar orçamento para N≥8 participantes, consentimento, gravação, UEQ-S e pareamento pré/pós (Teste T). É o único caminho para fechar PB-07, PB-08 e PB-09; nenhuma linha de código substitui participantes.
3. **Resolver as decisões de negócio antes da próxima iteração**, sobretudo DEC-06 (meta QH contraditória), DEC-03/REM-05 (contrato do gate) e DEC-02 (URLs das aulas). Sem isso, a coleta V2 não terá critério de aceite estável.
4. **Determinar a reconciliação documental (P-20)** antes de emitir qualquer novo dossiê, com autorização explícita para editar matriz, README e documentos — sem alterar `analise/auditoria_implementacao/**`, que permanece congelado como evidência histórica. Atualizar contagens 62/31/92,3% para **78+10 / 93,65%** e corrigir a síntese 19 × 18 e o hash da canônica.
5. **Tratar o CI como ativo de governança:** exigir log de check-run remoto, adicionar lint e registrar exceção de supply-chain do Front; só então ampliar a equipe.
6. **Versionar o worktree** em commits temáticos com revisão, restabelecendo PB-18, e promover a instrumentação de `progressService`/`progressModel` antes de nova rodada de cobertura.
7. **Comunicar os indicadores com rótulos obrigatórios** (`não medido`, `sem artefato`, `não comparável`, `derivado`) para evitar que `19/41`, `14/18` e `20/41` sejam lidos como séries concorrentes.

---

## 8. Frase-síntese

> A esteira entregou uma evolução técnica real e auditável — **IV 20/41 = 48,8%** contra um baseline recalculado de **16/41 = 39,0%**, **88/88 testes**, **93,65% de cobertura**, **4/4 P0 fechados** e **0 vulnerabilidades em produção** — com **homologação técnica parcial aprovada e integral/100% reprovada**. Os números históricos `19/41` e `14/18` não são comparáveis: o primeiro é uma contagem mista não reproduzível e o segundo uma declaração sobre escopo e critério distintos. A maturidade é **intermediária com viés técnico**: **a coleta V2 (N≥8, UEQ-S, pareamento) e as decisões de negócio permanecem pendentes, e nenhum dado de participante foi inventado**.

---

*Emitido por AGENTE 08 — Indicadores, ONDA 7. Este é o único arquivo escrito nesta sessão. Nenhum código, teste, configuração, workflow ou auditoria original foi alterado; nenhum commit ou push foi executado.*
