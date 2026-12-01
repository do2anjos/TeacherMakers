# AGENTE 08 — Indicadores e Maturidade (painel comparativo final)

**Data:** 28/11/2026 · **Modo:** somente leitura de código/documentos; nenhum arquivo original alterado; nenhum commit.
**Raiz:** `C:\Users\Matheus Pinheiro\OneDrive - Am Tech\Área de Trabalho\TeacherMakers`
**HEAD de referência:** `9ff22eb` · **Estado observado:** 21 arquivos `M` + entradas `??` (vide §0.2).
**Documentos de origem obrigatórios lidos integralmente:** `analise/auditoria_implementacao/08_RESUMO_EXECUTIVO.md`, `analise/auditoria_implementacao/02_MATRIZ_RASTREABILIDADE.md`, `analise/esteira_implementacao/agentes/AGENTE_02_RASTREABILIDADE.md`.
**Fontes de apoio consultadas:** `09_CHECKLIST_VALIDACAO.md`, `05_FUNCIONALIDADES_NAO_DOCUMENTADAS.md`, `01_DIAGNOSTICO_GERAL.md`, `analise/matrizes/Matriz_Consolidada_de_Problemas.md`, `analise/evidencias/Caderno_de_Evidencias_de_Qualidade.md` e relatórios dos agentes 01, 03, 04 e 05 desta esteira.

---

## 0. Escopo, medição própria e limitações

### 0.1 Comandos executados nesta sessão (saída real)

| Comando | Resultado |
|---|---|
| `git status --short` + `git rev-parse --short HEAD` + `git diff --stat` | HEAD `9ff22eb`; **21 arquivos ` M`**; `?? analise/auditoria_implementacao/`, `?? analise/esteira_implementacao/`, `?? opencode.json`; **494 inserções / 94 remoções** |
| `npx jest --runInBand --coverage --coverageDirectory=<temp>/tm-coverage-agent08 --coverageReporters=text-summary` (em `Back/`) | **6 suítes / 63 testes aprovados**; Statements **92,09% (443/481)**; Branches 82,48% (226/274); Functions 97,43% (76/78); Lines **94,05% (411/437)** |
| `npm audit --omit=dev --audit-level=high` (em `Back/`) | **`found 0 vulnerabilities`** |
| Leitura de `Back/jest.config.js:9-27` | 8 arquivos instrumentados; **8 blocos `coverageThreshold`** (antes 5) |
| Leitura de `.github/workflows/backend-tests.yml:1-34` | `npm ci` + `test:coverage` + `npm audit --omit=dev --audit-level=high` + `node --check` no front |

A cobertura foi direcionada para `C:\Users\Matheus Pinheiro\AppData\Local\Temp\opencode\`, fora do repositório. Nenhum artefato de cobertura foi gravado no working tree.

### 0.2 Diferença observada em relação ao AGENTE 02

O AGENTE 02 registrou **2 entradas não rastreadas**; nesta sessão há **3** — a pasta `analise/esteira_implementacao/` foi criada pelos trabalhos da própria esteira. A contagem de **21 arquivos modificados** permanece idêntica. Esse acréscimo é uma entrada de relatório, não uma alteração de código, mas reforça a conclusão de que a governança de repositório (PB-18) continua sem consolidação.

### 0.3 Limitações declaradas

Não foram executados navegador real, leitor de tela, Lighthouse, deploy no Render, nem abertos dossiês DOCX/PDF/PPTX renderizados. Onde uma medição depende desses meios, o painel registra **"não medido"** ou **"sem artefato"** — nunca um número estimado. Declarações de outros agentes são aceitas como **evidência documental**, não como medição executada por este agente; quando usadas, estão identificadas pelo autor.

---

## 1. Metodologia explícita e reproduzível

### 1.1 Universos de contagem (três, nunca misturados)

| Universo | Definição | Tamanho | Uso |
|---|---|---:|---|
| **U41** | Requisitos originais: 18 PB + 15 RF + 8 RNF | **41** | Denominador de toda taxa de conclusão de requisitos |
| **U18** | Problemas consolidados (PB-01…PB-18), conforme a matriz canônica v2.0 | **18** | Único denominador válido para "14/18" |
| **U_ND** | Funcionalidades implementadas e não documentadas nas matrizes | **15 / 8 / 18 / 31** (conforme a fonte — §2.5) | **Fora** de U41 e U18; inventário paralelo, sem taxa própria |

**Regra de ouro:** nenhum percentual deste relatório é calculado sobre U_ND, e nenhum percentual sobre U18 é comparado com percentual sobre U41 sem a normalização do §1.6.

### 1.2 Status primário — regra do status limitante

Quando a auditoria atribuiu mais de um status ao mesmo requisito (ex.: `II + INV`, `AI (front) / IV (backend)`, `IV (vídeo) / NI (resumo)`), adota-se **um único status primário: o menos concluído (limitante)**. Ordem de precedência, do mais limitante ao menos:

`BL > NI > AI > MS > II > PI > INV > IV`

A anotação de confiança (`A`, `M`, `B`) não é status e não entra na precedência (ex.: PB-10 `INV` / `B` → primário `INV`).

Exemplos aplicados: PB-01 `II + INV` → `II`; PB-08 `II + IV` → `II`; RF06 `AI / IV` → `AI` no baseline e `PI` no estado atual; RF07 `IV / NI` → `NI` no baseline e `PI` no atual; RF15 `AI / IV` → `AI` no baseline e `IV` no atual.

### 1.3 O que conta como concluído, parcial e não concluído

| Categoria | Definição operacional |
|---|---|
| **Concluído (IV)** | Código presente no working tree **e** teste Jest que falharia se a correção fosse revertida **ou** evidência direta de comando/configuração executada nesta sessão. Declaração documental isolada não basta. |
| **Implementado, não validado (INV)** | Implementação completa presente, mas sem teste/artefato que a comprove no estado atual, ou dependente de ambiente externo. Conta como **não concluído** na taxa rigorosa. |
| **Parcial (PI)** | Parte do requisito implementada e parte ausente ou sem persistência oficial. Conta como **não concluído** na taxa rigorosa. |
| **Não concluído (rígido)** | `NI`, `II`, `AI`, `MS`, `BL` e `ND` quando `ND` é o status do requisito original (RNF08). `II` = implementado incorretamente; `AI` = apenas casca de interface. |

### 1.4 IV × INV — distinção que altera o percentual

- **IV** exige execução verificável. É o único status que entra no numerador da "conclusão comprovada".
- **INV** é implementação real, mas **não validada**; entra apenas na taxa ampliada "implementação presente" (IV + INV).
- Por isso coexistem duas taxas legítimas e **não substituíveis**: rigorosa e ampliada. Apresentar só uma delas como "percentual de conclusão" é fonte das divergências analisadas no §2.

### 1.5 Tratamento dos NDs — duas acepções distintas

1. **ND como status de requisito original:** RNF08 (`ND / não verificável`) **entra** em U41 e conta como não concluído rígido.
2. **ND como funcionalidade descoberta (inventário ND-01…):** **não entra** em nenhum denominador de requisito. É reportada em inventário separado, com as contagens conflitantes preservadas e sem consolidação artificial (§2.5).

**Nunca** somar "4 ND" da coluna ND da tabela §5 da auditoria ao numerador de IV de U41 — aquela coluna mistura acepção 1 e 2.

### 1.6 Regras de comparação ANTES × DEPOIS

1. **Mesma unidade, mesma regra nos dois lados.** A comparação de evolução usa a regra de status primário (§1.2) aplicada ao baseline e ao estado atual: **16/41 = 39,0% → 20/41 = 48,8%**. O valor `19/41 = 46,3%` da auditoria é exibido como **valor declarado**, não como baseline do delta.
2. **14/18 nunca é comparado diretamente com 19/41, 20/41 ou 25/41.** São séries de naturezas diferentes (§2.4).
3. **Rótulos obrigatórios quando falta evidência:**
   - `não medido` — nenhuma execução/coleta registrada nesta esteira;
   - `sem artefato` — artefato esperado (log, JSON, screenshot, check run) ausente do repositório;
   - `não comparável` — escopo, regra ou denominador diferente;
   - `derivado` — número calculado a partir de tabelas existentes, com a conta explicitada, não declarado pela fonte.
4. **Nenhum número é arredondado para favorecer a narrativa.** Percentuais usam uma casa decimal, como nas fontes.

### 1.7 Procedimento reproduzível (para regenerar o painel)

1. `git rev-parse --short HEAD` e `git status --short` → fixar o estado observado.
2. `npx jest --runInBand --coverage --coverageDirectory=<temp>` em `Back/` → testes e cobertura.
3. `npm audit --omit=dev --audit-level=high` em `Back/` → vulnerabilidades de produção.
4. Ler `Back/jest.config.js` → número de arquivos instrumentados e de thresholds.
5. Para cada um dos 41 requisitos, extrair o status real da auditoria e o status atual do AGENTE 02; aplicar §1.2 para obter **um** status primário por lado.
6. Contar IV, INV, PI e não-concluídos rígidos em cada lado; calcular as taxas sobre 41.
7. Catalogar NDs à parte, preservando as contagens divergentes de cada fonte (§2.5).
8. Preencher as células sem evidência com os rótulos de §1.6, sem estimativa.

---

## 2. Diagnóstico das inconsistências de denominador e contagem

### 2.1 Por que a auditoria escreveu 19/41?

A auditoria afirma em `02_MATRIZ_RASTREABILIDADE.md:103` e `08_RESUMO_EXECUTIVO.md:39`: **19/41 = 46,3%**, oriundo da linha IV da tabela §5: **PB 5 + RF 12 + RNF 2 = 19**. Esse resultado **não é reproduzível por nenhuma regra única** a partir das linhas individuais:

| Bloco | Contagem declarada na §5 | Linhas com status primário `IV` | Linhas que contêm ao menos um rótulo `IV` | Diagnóstico |
|---|:---:|:---:|:---:|---|
| PB (18) | 5 | **6** (PB-06, 12, 13, 14, 15, 18) | 7 (inclui PB-08 `II + IV`) | **Subcontagem** de pelo menos 1 |
| RF (15) | 12 | **8** (RF01, 02, 04, 05, 09, 10, 12, 13) | 11 (+ RF06, RF07, RF15 com IV parcial) | **Sobrecontagem** (contou IV parcial como IV) |
| RNF (8) | 2 | **2** (RNF01, RNF03) | 2 | Correto |
| **Total** | **19** | **16** | **20** | O "19" é um número de compromisso entre duas regras incompatíveis |

O recálculo do AGENTE 02 com status primário (`AGENTE_02_RASTREABILIDADE.md:144`) dá **16/41 = 39,0%** no baseline — exatamente a coluna "status primário IV" acima. Portanto:

- **19/41** = contagem mista (PB subcontado, RF com dupla contagem), **não auditável linha a linha**;
- **16/41** = baseline coerente com a regra do limitante;
- **20/41** = estado atual, mesma regra, com 5 promoções a IV e 1 regressão.

A coincidência entre o "19" antigo e o "20" atual não significa "quase o mesmo estado": as composições são diferentes (o 20 inclui RF08/RF14/RF15/RNF04/PB-17 e exclui PB-18).

### 2.2 Por que 46,3%?

`19 ÷ 41 = 0,4634… → 46,3%`. O denominador **41 exclui os NDs** — a própria auditoria contabiliza **49** itens ao todo (41 requisitos + 8 NDs na tabela §5). Além disso, a tabela §1.3 do resumo apresenta categorias **sobrepostas** (`II` 9, `AI` 4, `MS` 1, `ND` 1 marcadas com `*`), cuja soma percentual ultrapassa 100%. Assim, o mesmo documento contém:

- uma distribuição sobreposta (§1.3), onde `19` é apenas a linha IV;
- uma tabela não sobreposta (§5), onde `19` é a soma PB+RF+RNF;
- um total de 49 itens auditados, do qual os 8 NDs não entram no percentual.

**Conclusão:** `46,3%` é aritmeticamente correto como `19/41`, mas o **numerador** é inconsistente (§2.1). É um valor declarado, não uma medição reproduzível.

### 2.3 Por que 14/18?

`14/18 = 77,8%` vem da **síntese quantitativa da matriz canônica** (`Matriz_Consolidada_de_Problemas.md:65-77`): 14 RESOLVIDOS, 3 PARCIALMENTE RESOLVIDOS, 1 PENDENTE, 1 NÃO VALIDADO, 0 SUPERADOS. Ocorrem duas inconsistências:

1. **Soma 19 com total 18:** 14+3+1+1 = 19, mas "Total de problemas" = 18. A planilha `Painel de acompanhamento` usa 14+3+1+0 = 18; a linha "Não validados = 1" é **espúria** (divergência D-15 da auditoria; F-10 confirmado pelo AGENTE 01:83).
2. **Declaração ≠ medição:** dos 14 PB marcados RESOLVIDO, a auditoria classificou como IV puro apenas **6** (PB-06, PB-12, PB-13, PB-14, PB-15, PB-18). Os outros 8 incluem PB-01 (`II+INV`), PB-08 (`II`), PB-10 (`INV`), PB-11 (`INV`), PB-16 (`INV`), PB-17 (`INV`), PB-02 (`PI`) e PB-03 (`PI`). Logo, "14/18" mede **status declarado**, não implementação validada.

### 2.4 Por que 14/18, 19/41 e 20/41 não são comparáveis entre si

| Número | Universo | O que mede | Regra | Natureza |
|---|---|---|---|---|
| **14/18 = 77,8%** | U18 (só PB) | Status **declarado** na matriz v2.0 | Matriz canônica (inclui INV/II como "RESOLVIDO") | Afirmação documental |
| **19/41 = 46,3%** | U41 (PB+RF+RNF) | Suposta conclusão comprovada da auditoria | Contagem mista, não reproduzível (§2.1) | Valor declarado irregular |
| **16/41 = 39,0%** | U41 | Baseline recalculado com status primário | IV rigoroso + evidência | Baseline comparável |
| **20/41 = 48,8%** | U41 | Estado atual do working tree | **Mesma regra do 16/41** | Medição atual comparável |
| **27/41 = 65,9%** / **25/41 = 61,0%** | U41 | Implementação presente (IV+INV) | Regra ampliada | Série paralela, não substitui a rigorosa |

**Interpretação obrigatória:** a queda aparente de "77,8% → 48,8%" é um **artefato de escopo e de natureza**, não uma regressão de 29 pontos. O que se pode afirmar com evidência é: **39,0% → 48,8% (mesma regra), ganho líquido de 4 requisitos**, dos quais 5 promoções a IV (PB-17, RF08, RF14, RF15, RNF04) descontadas de 1 regressão (PB-18).

### 2.5 Contagem de NDs — quatro números, nenhuma reconciliação

| Fonte | Valor | Composição |
|---|---:|---|
| `08_RESUMO_EXECUTIVO.md:18` | **15** | ND-01…ND-15 ("descobertas") |
| `02_MATRIZ_RASTREABILIDADE.md:89-102` | **8** na tabela §5 / **1** na §1.3 | Coluna ND conta só ND-01…ND-08; a §1.3 conta RNF08 como `ND` (acepção diferente) |
| `05_FUNCIONALIDADES_NAO_DOCUMENTADAS.md` | **15** | Inventário ND-01…ND-15 |
| `AGENTE_02_RASTREABILIDADE.md:88-118` | **18** | 8 originais + 10 novos (renomeados ND-09…ND-18 — **colide** com os IDs originais ND-09…ND-15) |
| `AGENTE_05_NAO_DOCUMENTADAS.md:37-56` | **31 IDs** | 15 originais + 16 novos (ND-16…ND-31); ND-15 classificada como **duplicata** de ND-04 e ND-11 como **obsoleta em produção** |

**Não há consenso de inventário.** Para o painel, registra-se a divergência; não se escolhe um número "oficial" por fiat. O fato estável é: **todos os itens ND ficam fora do denominador 41**. Há ainda a sobreposição de IDs entre agentes (ND-16…ND-18 significam coisas diferentes no AGENTE 02 e no AGENTE 05), o que exige consolidação documental antes de qualquer inventário final.

### 2.6 Outras inconsistências que afetam indicadores

| Indicador | Declarações conflitantes | Situação atual |
|---|---|---|
| Testes | 31 (matriz PB-01/PB-16), 55 (PB-10/PB-11), 60 (`analise/protocolos/README.md`), 62 (auditoria) | **63/63** executados nesta sessão; F-14 "confirmado (agravado)" pelo AGENTE 01 |
| Cobertura stmts | 92,3% (matriz PB-11), 92,21% (auditoria) | **92,09%**; não é regressão funcional — é recálculo com 63 testes e 8 arquivos instrumentados |
| Acessibilidade Lighthouse | 50/100 (baseline no Caderno), "100/100 em 9 páginas" (matriz PB-02), "sem relatório anexo" (auditoria) | **sem artefato**; nenhum relatório bruto no repositório e dois `<h1>` em `aula.html:24,70` |
| CI | "check run `d1471e5` success" (auditoria); "31 testes" na evidência da matriz | Workflow ampliado; **sem log/check run anexado** neste working tree |
| Hash da canônica | `DE0E9AD7…` no `analise/matrizes/README.md:28` | Real `C343BA82…`; data 24/11 no README vs 25/11 no arquivo — inalterado |
| Working tree | PB-18 marcado RESOLVIDO ("limpo", HEAD `f908a06`) | 21 `M` + 3 `??`, HEAD `9ff22eb` — **regressão confirmada** |

---

## 3. Painel comparativo final — 16 indicadores (ANTES × DEPOIS)

**Leitura:** "ANTES" = valor declarado pela auditoria de 28/11 no commit `9ff22eb`; "DEPOIS" = medição no working tree atual, executada nesta sessão ou, quando indicado, revalidação do AGENTE 02. A coluna "Interpretação" aplica §1.6.

| # | Indicador | Universo | ANTES (declarado pela auditoria) | DEPOIS (estado medido) | Interpretação / delta | Evidência |
|:--:|---|---|---|---|---|---|
| **1** | Requisitos originais identificados | U41 | **41** (18 PB + 15 RF + 8 RNF) | **41** (catálogo inalterado) | Estável; nenhum requisito adicionado ou removido | `08_RESUMO_EXECUTIVO.md:16`; `AGENTE_02:124-136` |
| **2** | Requisitos auditados/reavaliados individualmente | U41 | **41/41 (100%)** | **41/41 (100%)** (reavalidos um a um pelo AGENTE 02) | Estável; cobertura de reavaliação mantida | `08_RESUMO_EXECUTIVO.md:17`; `AGENTE_02:24-82` |
| **3** | Funcionalidades não documentadas (NDs) | U_ND | **15** no resumo; **8** na tabela §5; **1** na §1.3 (acepção distinta) | **18** (AGENTE 02) / **31 IDs** (AGENTE 05), com IDs sobrepostos e 1 duplicata + 1 obsoleta | **Não comparável** — divergência de inventário não reconciliada (§2.5); fora do denominador 41 | `05_FUNCIONALIDADES_NAO_DOCUMENTADAS.md:12-28`; `AGENTE_02:88-118`; `AGENTE_05:13-56` |
| **4** | Situação declarada: RESOLVIDO (escopo PB) | U18 | **14/18 = 77,8%** | **14/18** (matriz v2.0 não foi alterada; sem nova contagem declarada) | Inalterado como declaração; **não comparável** com taxas sobre U41 (§2.3/§2.4) | `Matriz_Consolidada_de_Problemas.md:71`; `AGENTE_01:83` |
| **5** | IV — conclusão comprovada (critério rigoroso) | U41 | **19/41 = 46,3%** (contagem mista) | **20/41 = 48,8%** (status limitante) | **+1 requisito na série declarada**; porém, com a **mesma regra nos dois lados**, 16/41 → 20/41 = **+4** (§2.1) | `08_RESUMO_EXECUTIVO.md:39,50`; `AGENTE_02:141,144,190` |
| **6** | INV — implementado, não validado | U41 | **8/41 = 19,5%** | **5/41 = 12,2%** | **−3 requisitos**; parte migrada para IV (PB-17), parte reclassificada | `08_RESUMO_EXECUTIVO.md:40`; `AGENTE_02:127,143` |
| **7** | PI — parcialmente implementado | U41 | **10/41 = 24,4%** | **10/41 = 24,4%** | **0 na contagem**, mas composição diferente: RF06 e RF07 viraram PI; RF14 saiu de PI; PB-01/PB-02/PB-03 seguem PI | `08_RESUMO_EXECUTIVO.md:41`; `AGENTE_02:128` |
| **8** | IV + INV — implementação presente | U41 | **27/41 = 65,9%** | **25/41 = 61,0%** | **−2 requisitos / −4,9 p.p.**; série ampliada, não substitui a rigorosa | `08_RESUMO_EXECUTIVO.md:50`; `AGENTE_02:142` |
| **9** | Requisitos não concluídos (sem IV/INV/PI) — `derivado` | U41 | **9/41** (NI 0 + II 5 + AI 2 + ND 1 + BL 1) | **6/41** (NI 1 + II 3 + AI 0 + ND 1 + BL 1) | **−3 requisitos**; números derivados das tabelas de status primário (§1.3), **não declarados** pela auditoria | `AGENTE_02:124-136`; baseline reconstruído em §2.1 |
| **10** | Testes aprovados | Execução | **62/62** (6 suítes) | **63/63** (6 suítes) | **+1 teste**; baseline refeito nesta sessão | `08_RESUMO_EXECUTIVO.md:56`; execução §0.1 |
| **11** | Cobertura de statements | Execução | **92,21%** | **92,09% (443/481)** | **−0,12 p.p.**; recálculo com 8 arquivos instrumentados e 63 testes, não perda de funcionalidade | `08_RESUMO_EXECUTIVO.md:57`; execução §0.1 |
| **12** | Cobertura de lines | Execução | **94,19%** | **94,05% (411/437)** | **−0,14 p.p.**; mesma ressalva do indicador 11 | `08_RESUMO_EXECUTIVO.md:58`; execução §0.1 |
| **13** | Arquivos instrumentados com threshold configurado | Config | **5 de 8** | **8 de 8** (`jest.config.js:19-27`) | **+3 thresholds**; diagnosticService, diagnosticController e errorHandler passaram a ter gate próprio | `08_RESUMO_EXECUTIVO.md:59`; leitura direta §0.1 |
| **14** | Vulnerabilidades high/critical em produção | Segurança | **0** (`npm audit --omit=dev`, sessão anterior) | **0** (`npm audit --omit=dev --audit-level=high`, executado agora) | Estável; PB-17 promovido de INV a IV por medição direta + gate no CI | `08_RESUMO_EXECUTIVO.md:61`; `AGENTE_02:44`; execução §0.1 |
| **15** | Vulnerabilidades moderate em dev | Segurança | **19** (risco aceito: downgrade major) | **19** (risco aceito, fora do escopo de PB-17) | Estável; **depende de decisão humana** de aceitar ou aplicar downgrade | `08_RESUMO_EXECUTIVO.md:62`; `AGENTE_02:183` |
| **16** | CI — execução remota registrada | Governança | **check run `d1471e5` = success** (via API GitHub), **sem log bruto no repo** | Workflow ampliado (`npm audit` + `node --check`), mas **sem artefato** de execução remota neste working tree | **Não comparável**: config evoluiu, evidência não; PB-16 permanece INV | `08_RESUMO_EXECUTIVO.md:60`; `AGENTE_02:43`; leitura do workflow §0.1 |

**Síntese do painel (16 indicadores):** melhoraram **5** (5, 6, 9, 10, 13); permaneceram estáveis com nova medição **4** (1, 2, 14, 15 — este último depende de decisão humana); pioraram ou perderam evidência **2** (8, 16); tiveram variação marginal **2** (11, 12); são não comparáveis ou divergentes **2** (3, 4); mantiveram a contagem, mas mudaram de composição **1** (7). Total: 5+4+2+2+2+1 = 16.

---

## 4. Indicadores sem evidência — campos obrigatoriamente em branco

Estes valores **não foram inventados**. Quando uma nova rodada de medição ocorrer, as células devem ser preenchidas com artefato anexado.

| Indicador / critério | Valor declarado na fonte | Estado atual | Motivo do rótulo |
|---|---|---|---|
| Matrizes lidas integralmente | **4/4** (`08_RESUMO_EXECUTIVO.md:19`) | **não medido** nesta esteira | Não há registro de releitura integral das 4 matrizes pelos agentes; apenas a matriz canônica e o README foram conferidos |
| Cobertura da auditoria sobre o repositório | **100% do escopo definido** (exceto DOCX/PDF/PPTX) | **sem artefato** / não medido | Limitação declarada permanece; nenhum inventário novo de cobertura de escopo foi produzido |
| Lighthouse ≥ 90 / contraste ≥ 4,5:1 | "100/100 em 9 páginas" na matriz; 50/100 no baseline | **sem artefato** | Nenhum relatório bruto no repositório; PB-02 permanece PI |
| Tempo de tarefa < 5 min (PB-03) e 1º clique < 10 s (PB-04) | Declarado em validações históricas | **não medido** | Nenhuma cronometragem pós-V2 anexada |
| Retenção de foco no modal (PB-05) | Declarada | **sem artefato** | Sem captura/evidência visual no working tree |
| Carregamento ≤ 3 s / FCP / LCP pós-V2 (RNF06) | FCP 0,5 s / LCP 2,0 s (baseline TC-08) | **não medido** | Nenhuma medição pós-V2 |
| Restart real em produção (PB-10) | Narrativa com API do Render | **sem artefato** | Nenhum log bruto de restart no repositório |
| Casos TC-14…TC-23 | "Planejado para V2" | **não executado** / dependente de campo | Ver `09_CHECKLIST_VALIDACAO.md:99-112` e `AGENTE_04:33` |
| Log de execução remota do CI (PB-16) | check run citado | **sem artefato** | Nenhum log/check run anexado nesta esteira |
| Testes de frontend / comportamento DOM | Nenhum | **sem artefato** | CI roda apenas `node --check` (sintaxe), não testes de UI |

---

## 5. Painel complementar — validação científica e pedagógica

Estes indicadores **não entram no painel de 16** (que mede prontidão técnica), mas são exigidos para separar prontidão de validação. Valores ANTES provêm do `Caderno_de_Evidencias_de_Qualidade.md` e de planilhas históricas; nenhum novo participante ou nova resposta foi inventado.

| Dimensão | Instrumento | Amostra declarada (ANTES) | Indicador declarado (ANTES) | DEPOIS (estado atual) |
|---|---|---|---|---|
| Qualidade funcional | Testes caixa-preta / API | **2 avaliadores** | 100% de bloqueio em submissões anômalas (400/403) | Código atual preserva os gates; **sem nova coleta com participantes** |
| Learnability | Questionário de 1º acesso | **3 professores** (AC23, p01, DK29) | 100% autonomia, 100% acerto da finalidade | **não medido** (nenhuma reaplicação V2) |
| Usabilidade da tarefa crítica | Ficha de observação | **2 professores** (desktop/tablet) | 100% conclusão; tempo médio 15 min 35 s; 2 erros de toque | **não medido** (PB-09 BL: N≥8, gravações, SEQ e <5 min sem coleta) |
| Experiência (UEQ-S v1) | Escala UEQ-S, 8 itens | **9 educadores** | QP **+1,19** (DP 0,99); QH **+0,31** (DP 1,55); QG **+0,75** (DP 1,17) | **não medido**: nenhuma resposta V2; meta QH > +0,80 (PB-07) sem evidência |
| Aprendizagem | Pós-teste teórico-maker | **1 participante** | Nota **9,0/10** (90%) | **não medido**: pré/pós pareado (PB-08) ausente; Teste T não calculável |
| Desempenho | Lighthouse mobile | **1 auditoria** | Performance 84/100; FCP 0,5 s; LCP 2,0 s; TBT 50 ms; CLS 0,04 | **sem artefato** pós-V2 (RNF06 PI) |
| Acessibilidade | Lighthouse / WCAG | **1 auditoria** | Score **50/100** (reprovado) | **sem artefato**; melhorias de teclado no quiz, mas sem relatório e com dois `<h1>` |

**Leitura científica:** a base empírica existente é de **v1.0/v1** (amostras pequenas, uma delas N=1) e foi produzida **antes** das alterações do working tree. Nenhum indicador de impacto foi recalculado na V2. Portanto, **nenhum ganho de usabilidade, acessibilidade ou aprendizagem pode ser atribuído às correções atuais** sem nova coleta.

---

## 6. Prontidão técnica × validação científica × validação pedagógica

### 6.1 Prontidão TÉCNICA — **intermediária-alta, com homologação técnica condicionada**

| Subdimensão | Classificação | Justificativa com evidência |
|---|---|---|
| Backend funcional | **Alta** | 20/41 IV no universo completo; núcleo transacional (auth, gate, progresso, BLOB, diagnóstico versionado, certificado idempotente, logs com correlação); 63/63 testes e 92,09% stmts |
| Segurança de código e dependências | **Média** | 0 high/critical em produção e 503 controlado sem `JWT_SECRET` (IV), mas XSS residual em `praticas.js`/`certificado.js` (N-03/B-01/B-02), token órfão válido (B-11) e 19 moderates em dev aceitos |
| Frontend | **Baixa-média** | Cascas corrigidas (sidebar em 3/9 páginas, `html.dark`, quiz com teclado, certificado com API), porém **sem nenhum teste de UI**, com regressão N-01 (cabeçalho da aula) e N-02 (elegibilidade do certificado) |
| Infraestrutura/Blueprint | **Média-alta no declarado, média no executado** | `render.yaml` sem disco e com `DIAGNOSTIC_QUESTIONS_FILE`; persistência BLOB validada localmente; sem log de restart real e dependência oculta de Turso (N-08) |
| Governança/rastreabilidade | **Baixa** | PB-18 regrediu para NI (21 `M` + 3 `??`); hash da canônica divergente; síntese 19 vs 18; contagens de testes 31/55/60/62/63; 10 novos IDs ND com numeração colidente |
| CI/qualidade automatizada | **Média** | 8/8 thresholds e `npm audit`/`node --check` no workflow; sem lint, sem testes de front e sem log remoto anexado |

**Veredito técnico:** o backend está pronto para **homologação técnica condicionada** (depende de commits temáticos, resolução da contradição onboarding/pré-teste e dos XSS residuais). **Não** está pronto para liberação irrestrita nem para "concluído" em acessibilidade ou segurança.

### 6.2 Validação CIENTÍFICA — **baixa / pré-coleta**

- Nenhuma sessão V2 coletada: PB-09 permanece **BL** (N≥8, gravações com consentimento, SEQ, tempo <5 min e 1º clique <10 s — todos sem dado).
- UEQ-S V2 tem kit pronto (ND-07/ND-14 do inventário), mas **zero respostas**; a meta QH > +0,80 não pode ser avaliada.
- Pareamento pré/pós (PB-08) e Teste T ausentes; o único pós-teste registrado tem N=1.
- TC-14…TC-23 seguem em "Planejado para V2".
- **Nenhuma linha de código substitui participantes** — a elevação desta dimensão depende exclusivamente de coleta de campo.

### 6.3 Validação PEDAGÓGICA — **parcial / evidência indireta**

- **Pontos a favor:** sequência didática com gate implementada e testada; catálogo de 4 conquistas validado contra o conteúdo real (`achievementsCatalog.test.js`, 5 testes); banco de questões do diagnóstico aprovado (v1.0) e versionado; etapa de resumo existe na interface.
- **Pontos contra:** eficácia de aprendizagem apoiada em **1 participante**; etapa "resumo" sem persistência server-side (RF07 = PI); **0/12 aulas com `url_video`** (RF06 = PI) — o player existe no código, mas nunca é exercitado no conteúdo real; denominadores hardcoded ("de 14"/"de 16") em `home.html:79,91` ainda informam dados incorretos ao aluno.
- **Classificação:** **em consolidação** — há estrutura pedagógica verificável no código, mas não há comprovação de ganho de aprendizagem nem experiência de mídia complete.

### 6.4 Maturidade global

> **Classificação: INTERMEDIÁRIA, com viés técnico.** Backend em nível de homologação condicionada; frontend e governança em consolidação; validação científica em estágio de pré-coleta e validação pedagógica com evidência apenas indireta.

**Justificativa:** a classificação "intermediária" do `08_RESUMO_EXECUTIVO.md:102` permanece válida, mas precisa de três qualificadores que o resumo original não explicitou:
1. o avanço real medido é **+4 requisitos na mesma regra (39,0% → 48,8%)**, não "46,3% → 48,8%";
2. a frente que mais evoluiu (segurança/configuração/cobertura) é também a que tem **melhor evidência executável** — o que torna a maturidade desigual entre camadas;
3. a frente científica **não avançou** — nenhum participante, nenhuma resposta, nenhum artefato novo —, de modo que o rótulo "intermediária" **não pode** ser lido como "pronta para avaliação de impacto".

---

## 7. Riscos remanescentes e intervenção humana

| # | Risco | Severidade | Evidência | O que depende de humano |
|:--:|---|:---:|---|---|
| 1 | Working tree sujo / ausência de commits temáticos (PB-18 = NI) | Alta | 21 `M` + 3 `??`, HEAD `9ff22eb` | **Decisão de commit/branch e revisão**; nenhum agente deve commitar sem autorização |
| 2 | Contradição onboarding × pré-teste (RF03/ND-15/F-04/B-09) | Alta | `introducao.js:71-75` exige `completed`; `qualityFlows.test.js:331-335` e `Docs/API_Documentation.md:131` afirmam o contrário | **Decisão de contrato** (gate só no front ou também no backend) + teste ponta a ponta |
| 3 | Divergência front/back na elegibilidade do certificado (N-02) | Alta | `certificado.js:101-108` vs `progressService.js:201-204`; teste depende de `UPDATE` manual | **Decisão de produto** sobre o módulo introdutório + correção e teste sem UPDATE |
| 4 | XSS residual em práticas e certificado (N-03, B-01, B-02) | Alta | `praticas.js:114-121`; `certificado.js:50,57,75` | Decisão sobre texto rico vs escape; depois, correção técnica |
| 5 | Token de usuário removido continua válido (B-11) | Média-alta | `authMiddleware.js:18-21` sem `findById` | Decisão de política (blacklist/tokenVersion) e custo por request |
| 6 | Conteúdo sem vídeo: 0/12 aulas com `url_video` (RF06, P-11) | Média | `db_dump.json`; `aula.js:92-108` | **URLs reais das 12 aulas** — conteúdo humano, não código |
| 7 | Coleta V2: N≥8, gravações, SEQ, UEQ-S, pareamento (PB-07/08/09) | Alta (científica) | Protocolos em `analise/protocolos/`; nenhuma resposta | **Participantes, consentimento, ferramenta de gravação, aplicação do protocolo** — nenhuma linha de código resolve |
| 8 | Evidências de Lighthouse/visual/contraste/tempo ausentes | Média | PB-02/03, RNF05/06; matriz diz "100/100", repo não tem relatório | **Execução de ferramenta por operador** e anexação do artefato bruto |
| 9 | Reconciliação documental (D-09..D-40, F-10..F-14, hash, NDs, contagens) | Alta (governança) | Nenhum dos documentos oficiais foi alterado | **Autorização para editar** a matriz, o README e os 12 documentos; decisão sobre qual inventário ND prevalece |
| 10 | CI sem execução remota anexada; sem lint e sem testes de front | Média | Workflow ampliado; `Front/package.json:8` com `npm test` quebrado | **Escolha de stack de testes/lint** e acesso ao GitHub Actions para anexar log |
| 11 | Swagger vazio, PWA incompleta, scripts utilitários quebrados (F-16/F-20/F-17) | Baixa-média | `swagger.js:32`; `manifest.json:10-20`; `updateSummaries.js:115` | Correção técnica + **ativos de design** (ícones 192/512) |
| 12 | 19 vulnerabilidades moderate em dev | Baixa (risco aceito) | `package-lock.json`; decisão registrada na matriz PB-17 | **Aceitação formal do risco** ou autorização para downgrade major |
| 13 | Dependência oculta de Turso no Blueprint (N-08) | Média | `render.yaml:24-27` (`sync: false`); `database.js:71-75` cai para SQLite local | **Preenchimento de env vars no deploy** e validação em produção |
| 14 | Concorrência na emissão de certificado (REG-05/B-13) | Baixa | `progressService.js:185-216` (check-then-insert) | Decisão sobre UNIQUE/transação; testes de concorrência |

**Regra para a esteira:** itens 1, 7, 8, 9, 10 e 12 **não são entregáveis de código**. Devem constar explicitamente como dependência humana em qualquer marco de homologação.

---

## 8. Resumo final para o solicitante

### 8.1 Indicadores que mudaram (com evidência)

| Indicador | ANTES | DEPOIS |
|---|---|---|
| IV rigoroso (mesma regra) | 16/41 = 39,0% (baseline recalculado) | **20/41 = 48,8%** |
| IV conforme declarado pela auditoria | 19/41 = 46,3% | 20/41 = 48,8% |
| INV | 8/41 = 19,5% | **5/41 = 12,2%** |
| Não concluídos rígidos (`derivado`) | 9/41 | **6/41** |
| IV+INV (implementação presente) | 27/41 = 65,9% | **25/41 = 61,0%** |
| Testes aprovados | 62/62 | **63/63** |
| Arquivos com threshold | 5/8 | **8/8** |
| Vulnerabilidades high em produção | 0 (sessão anterior) | **0 (executado agora)** |
| Requisitos com mudança de status | — | **8** (PB-17 ↑, PB-18 ↓, RF06 ↑, RF07 ↑, RF08 ↑, RF14 ↑, RF15 ↑, RNF04 ↑) |

### 8.2 Indicadores que permanecem sem evidência (não inventados)

- **Matrizes lidas integralmente (4/4)** e **cobertura da auditoria (100%)** — não medidos nesta esteira.
- **14/18 = 77,8%** — persiste apenas como declaração da matriz v2.0, com a síntese espúria 19 vs 18 não corrigida.
- **CI remoto** — ampliado no código, mas sem log/check run anexado.
- **Lighthouse, contraste, tempo de tarefa, retenção de foco, carregamento pós-V2, restart em produção** — sem artefato.
- **Todos os indicadores científicos/pedagógicos da V2** (N≥8, QH UEQ-S, pareamento, Teste T, TC-14..23) — não medidos.
- **Contagem de NDs** — 15 / 8 / 18 / 31 conforme a fonte, sem reconciliação e com IDs sobrepostos.

### 8.3 Frase-síntese

> A evolução técnica é real e auditável (**+4 requisitos na mesma regra, 63/63 testes, 8/8 thresholds, 0 high em produção**), mas o painel declarado pela auditoria (**19/41 = 46,3%**) não é reproduzível e o **14/18** mede coisa diferente. A maturidade é **intermediária com viés técnico**: homologação técnica condicionada é plausível; **validação científica e pedagógica da V2 ainda não começou** e depende de participantes, artefatos e decisões humanas.

---

## 9. Arquivos alterados por este agente

**Apenas:** `analise/esteira_implementacao/agentes/AGENTE_08_INDICADORES.md` (este relatório).

Nenhum código-fonte, matriz, documento original, workflow ou configuração foi modificado. Nenhum commit ou push foi realizado. A cobertura gerada na §0.1 foi direcionada para `C:\Users\Matheus Pinheiro\AppData\Local\Temp\opencode\tm-coverage-agent08`, fora do repositório.
