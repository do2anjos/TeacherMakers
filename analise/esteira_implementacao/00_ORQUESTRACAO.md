# 00 — Orquestração da Esteira Multiagentes — TeacherMakers

**Data:** 28/11/2026 · **Orquestrador:** AGENTE 00 (Staff/Principal + Arquiteto)
**Branch:** `release/2.0-baseline-de-avaliacao` · **Commit base:** `9ff22eb`

## 1. Estado inicial preservado

- `git status --porcelain` no início: **21 arquivos modificados + 2 entradas não rastreadas** (`analise/auditoria_implementacao/`, `opencode.json`). A auditoria anterior afirmava working tree limpo; essa afirmação está **invalidada para o estado atual**.
- As 21 alterações são trabalho prévio de implementação parcial (P0/P1). Foram **preservadas integralmente**; nenhuma foi descartada, revertida ou commitada.
- Os nove arquivos de `analise/auditoria_implementacao/` foram lidos integralmente e **permanecem congelados** como evidência histórica.
- Nenhum `commit`, `push`, `reset`, `checkout` destrutivo ou publicação remota foi executado.

## 2. Equipe instanciada (12 agentes reais)

| ID | Especialidade | Documento/escopo | Entrada da onda 1 |
|---|---|---|---|
| 00 | Arquitetura e coordenação | esteira inteira | relatórios 01–11 |
| 01 | Diagnóstico de sistemas | `01_DIAGNOSTICO_GERAL.md` | `AGENTE_01_DIAGNOSTICO.md` |
| 02 | Engenharia de requisitos | `02_MATRIZ_RASTREABILIDADE.md` | `AGENTE_02_RASTREABILIDADE.md` |
| 03 | Segurança/backend | `03_DIVERGENCIAS_IMPLEMENTACAO.md` | `AGENTE_03_DIVERGENCIAS.md` |
| 04 | Full stack | `04_FUNCIONALIDADES_PENDENTES.md` | `AGENTE_04_IMPLEMENTACAO.md` |
| 05 | Engenharia reversa/doc | `05_FUNCIONALIDADES_NAO_DOCUMENTADAS.md` | `AGENTE_05_NAO_DOCUMENTADAS.md` |
| 06 | QA/DevOps | `06_EVIDENCIAS_TECNICAS.md` | `AGENTE_06_EVIDENCIAS.md` |
| 07 | Planejamento | `07_PLANO_IMPLEMENTACAO.md` | `AGENTE_07_PLANEJAMENTO.md` |
| 08 | Métricas/governança | `08_RESUMO_EXECUTIVO.md` | `AGENTE_08_INDICADORES.md` |
| 09 | QA/homologação | `09_CHECKLIST_VALIDACAO.md` | `AGENTE_09_CHECKLIST.md` |
| 10 | Revisão independente | diff completo | `AGENTE_10_CODE_REVIEW.md` |
| 11 | Validação final | versão integrada | a designar na ONDA 6 |

Todos os agentes possuem ID único, especialidade, escopo delimitado, permissões (leitura de todo o repo; escrita restrita ao seu relatório), critérios de conclusão e entregável próprio. As ondas 1 e 2 foram executadas com agentes reais da ferramenta, não simulações textuais.

## 3. Baseline medido (ONDA 0)

| Métrica | Auditoria anterior | Medido agora |
|---|---:|---:|
| Testes aprovados | 62 | **63** (6 suítes) |
| Cobertura statements | 92,21% | **92,09%** (443/481) |
| Cobertura branches | 82,22% | **82,48%** |
| Cobertura lines | 94,19% | **94,05%** |
| Arquivos com threshold | 5/8 | **8/8** |
| `npm audit --omit=dev --audit-level=high` (raiz/Back/Front) | 0 | **0/0/0** |
| `node --check` no front | não medido | **11/11 OK** |

O aumento de 1 teste e a alteração de cobertura vêm do trabalho prévio (não de alteração desta esteira).

## 4. Síntese da ONDA 1 (revisão paralela)

- **F-01..F-20 (diagnóstico):** 7 resolvidos pelo trabalho prévio, 3 parciais, 10 confirmados, 0 invalidados. 8 novos problemas.
- **D-01..D-40 (divergências):** 5 resolvidas, 7 parciais, 28 confirmadas, 0 invalidadas.
- **P-01..P-24 (pendências):** 5 implementadas, 10 parciais, 5 não implementadas, 4 bloqueadas/humanas.
- **NDs:** 15 originais confirmados; 16–31 adicionados pelas alterações prévias (a numeração divergiu entre agentes; será consolidada na ONDA 7 sem duplicação artificial).
- **Requisitos (critério de um status limitante por requisito):** 20/41 = **48,8%** comprovadamente concluídos; IV+INV = 25/41 = 61,0%. O número 19/41 da auditoria não é reproduzível com uma regra única.
- **AGENTE 10 (revisão independente): REPROVADO** — 1 CRÍTICO (elegibilidade do certificado), 2 ALTO (XSS em `certificado.js`, regressão do `<h1>` da aula), 10 MÉDIO, 3 BAIXO.

## 5. Decisões do orquestrador (sem alteração de escopo pedagógico)

1. **Preservar** o trabalho prévio; corrigir suas causas-raiz em vez de revertê-lo.
2. **DEC-05 (escopo da sidebar):** global nas páginas autenticadas (`home`, `aula`, `praticas`, `certificado`, `introducao`, `pre-teste`); páginas de autenticação/landing (`index`, `Login`, `Cadastro`, `404`) ficam sem sidebar. Contrato do cabeçalho: `hydrateHeaderUser` só altera texto que começa com "Olá" ou marcado `data-greeting`.
3. **DEC-01 (etapa resumo):** manter client-only por enquanto (sem migration nova), documentando RF07 como registro local — evita alteração de escopo sem autorização.
4. **DEC-04 (oráculo do gabarito):** manter feedback formativo imediato (`acertou`) e registrar o risco; limitar tentativas exigiria decisão pedagógica.
5. **DEC-03 (WEBP):** manter aceitação atual e corrigir a documentação do requisito na consolidação; não rejeitar uploads já válidos.
6. **DEC-07 (código do certificado):** endurecer com randomização criptográfica mantendo idempotência (risco de previsibilidade sem custo relevante).
7. **DEC-08 (PWA):** implementar service worker e referências de ícones apenas se houver assets reais; sem gerar ícones fictícios.
8. **DEC-06 (meta QH V2):** manter as duas metas declaradas com horizontes distintos e registrar a contradição como pendência humana.

## 6. Controle de concorrência

- Um único agente escritor por arquivo em cada onda (matriz no `02_MAPA_DEPENDENCIAS.md`).
- Ondas 2–4 distribuem A03 (auth/XSS/API), A04 (progresso/sidebar/HTML), A06 (testes/CI) em arquivos disjuntos.
- Integração e testes após cada onda; revisão pelo AGENTE 10 ao final.
- Nenhuma alteração em `analise/auditoria_implementacao/**`.

## 7. Protocolo de execução por tarefa

Todo item segue: identificar → ler doc → investigar código → reproduzir → confirmar/invalidar → causa-raiz → critérios → planejar → implementar → testar → revisar (A10) → corrigir → retestar → homologar (A09/A11) → documentar → evidenciar → encerrar. Falha em validação retorna ao responsável.
