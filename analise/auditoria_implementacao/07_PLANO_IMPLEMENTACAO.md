# Plano Técnico Priorizado — TeacherMakers

**Data:** 28/11/2026 · **Origem:** auditoria de implementação (HEAD `9ff22eb`)
**Regra:** nenhuma atividade abaixo foi executada nesta auditoria. Este é um plano diagnóstico.

---

## 1. Prioridades e critérios

| Prioridade | Definição | Itens |
|---|---|---|
| **P0 — Crítica** | Compromete segurança, integridade de dados ou funcionamento essencial | P-01, P-02, P-03, P-04 |
| **P1 — Alta** | Impede funcionalidades fundamentais ou depende de campo | P-05 a P-10, P-13 a P-15 |
| **P2 — Média** | Compromete qualidade, rastreabilidade ou secundárias | P-11, P-12, P-16 a P-20, P-24 |
| **P3 — Baixa** | Refinamentos não bloqueantes | P-21 a P-23 |

---

## 2. Fase 1 — Segurança e configuração (P0)

### 2.1 P-01 — Remover vazamento de gabarito do quiz de aula
**O que existe:** quiz funcional com persistência de `acertou`.
**O que falta:** projeção explícita das colunas `id, texto, ordem` na leitura de aluno.
**Arquivos:** `Back/src/models/contentModel.js:66-73`, `Back/src/services/contentService.js:180-195`.
**Regras:** `correta` permanece disponível somente ao avaliador interno; nenhuma rota `GET /api/content/**` pode devolvê-la.
**Teste:** alterar `contentFlows.test.js:169-171` para `expect(option).not.toHaveProperty('correta')`.
**Critério:** nenhuma resposta de API de conteúdo contém a chave `correta`.
**Complexidade:** Baixa · **Risco:** Alto (fraude) · **Prazo sugerido:** imediato.

### 2.2 P-02 — Corrigir middleware de autenticação
**O que existe:** JWT assinado e verificado.
**O que falta:** import de `logger`; mover log para dentro do `try`; validar `JWT_SECRET` no startup; revalidar existência do usuário.
**Arquivos:** `Back/src/middlewares/authMiddleware.js:1-22`, `Back/src/server.js:1-30`.
**Regras:** sem segredo → 503 com mensagem controlada; token de usuário inexistente → 401; nunca `ReferenceError`.
**Teste:** suíte com `delete process.env.JWT_SECRET` e com token de ID removido.
**Critério:** nenhum request autenticado gera 500 por configuração ou usuário órfão.
**Complexidade:** Baixa · **Risco:** Alto · **Prazo:** imediato.

### 2.3 P-03 — Declarar `DIAGNOSTIC_QUESTIONS_FILE` no Blueprint
**O que existe:** JSON aprovado v1.0 em `Back/docs/diagnostic-questions.json`; env var adicionada manualmente no Render em sessão anterior.
**O que falta:** linha no `render.yaml` apontando para o arquivo.
**Arquivos:** `render.yaml:13-31`.
**Regras:** qualquer deploy pelo Blueprint deve deixar `/api/diagnostic` com 200.
**Teste:** inicializar backend sem `.env`, apenas com as env vars do Blueprint, e chamar `/api/diagnostic`.
**Critério:** gate ativo e pré-teste respondendo após deploy limpo.
**Complexidade:** Baixa · **Risco:** Alto (trava produto) · **Prazo:** imediato.

### 2.4 P-04 — Sanitizar sinks de `innerHTML`
**O que existe:** renderização funcional no front.
**O que falta:** trocar por `textContent` ou criar elemento por `document.createTextNode`.
**Arquivos:** `Front/public/script/pre-teste.js:99-107`, `dashboard.js:213-227,576-597,403`, `aula.js:90,185-192`.
**Regras:** nenhum dado vindo da API interpolado em HTML.
**Teste:** fixture com `<img src=x onerror=...>` em `prompt`, `nome`, `pergunta`.
**Critério:** interruptor renderizado como texto, não executado.
**Complexidade:** Média · **Risco:** Alto (XSS) · **Prazo:** imediato.

---

## 3. Fase 2 — Cascas visuais e integração front-back (P1)

| Item | Arquivos | Regra de conclusão | Complexidade |
|---|---|---|---|
| P-05 Sidebar | `sidebar.js:52-89`, HTMLs, `style.css:859-918` | `<aside.sidebar>` presente em 9 páginas com item ativo correto | Média |
| P-06 Dark mode | `theme.js:1-6`, `style.css:1324-1339` | 9 páginas aplicam tema escuro | Baixa |
| P-07 Gate real no onboarding | `introducao.js:57-73`, `Docs/API_Documentation.md:129-131` | Impossível concluir onboarding sem pré-teste; doc corrigida | Baixa |
| P-08 Persistência de etapas | `aula.js:93-115`, `progressService.js:26-49` | Recarregar preserva vídeo/resumo | Média |
| P-09 Quiz por teclado | `aula.js:177-183`, `aula.html:130-166` | Tab/Enter/Escape operacionais; `role=dialog`, `aria-modal`, focus trap | Média |
| P-10 Certificado na UI | `certificado.js:1-29`, `progressModel.js:145-156` | Emitir/consultar pela UI; 2ª emissão com 409 amigável | Média |

**Dependência:** P-07 depende de P-03. P-08 e P-09 dependem da decisão de P-12.

---

## 4. Fase 3 — Coleta e pesquisa (P1, dependência externa)

| Item | Dependência | Critério |
|---|---|---|
| P-13 PB-09 — N≥8 sessões | Participantes + gravação consentida | N≥8, >90% conclusão, <5 min, primeiro clique <10 s |
| P-14 PB-07 — UEQ-S V2 | P-13 | QH V2 medido e comparado ao baseline +0,31 |
| P-15 PB-08 — pareamento | P-13 | N pareado, ganho calculado, Teste T ou equivalente |

**Nota:** nenhuma implementação de código resolve estes itens. O kit (protocolo, CSV, comparador) já existe em `analise/protocolos/` e `scripts/analysis/compare_ueqs_v2.py`.

---

## 5. Fase 4 — Qualidade, rastreabilidade e limpeza (P2/P3)

| Item | Ação | Critério |
|---|---|---|
| P-11 Player de vídeo | `<video>`/iframe com `url_video`; fallback | Vídeo reproduzível quando houver URL |
| P-12 Etapa resumo | Decidir: implementar etapa separada ou corrigir RF07 no documento | Requisito ≡ implementação |
| P-16 TC-14..23 | Preencher resultados e vincular PBs | 23 TCs com resultado/evidência |
| P-17 Thresholds | Incluir 3 arquivos em `coverageThreshold` | Todos instrumentados com gate |
| P-18 Erros do progressController | Novos testes 404/401/400 | Cobertura com margem >5 p.p. |
| P-19 CI | `npm audit`, lint, teste de front | Pipeline cobre 3 camadas |
| P-20 Reconciliação documental | Corrigir D-09..D-40 | Todas as divergências fechadas |
| P-21 Limpeza | Swagger, scripts, código morto | Spec não vazia; scripts funcionais |
| P-22 Foco | `tabindex="-1"` e retorno de foco | Tab/Shift+Tab consistentes |
| P-23 PWA | Ícones reais + service worker | Lighthouse PWA instalável |
| P-24 Hardcodes | Hidratar identidade/denominadores | Nenhum dado fixo na UI |

---

## 6. Ordem de execução recomendada (grafo de dependências)

```
Fase 1 (paralelo):  P-01 ─┐
                    P-02 ─┼──► baseline de segurança estável
                    P-03 ─┤
                    P-04 ─┘
                             │
                             ▼
Fase 2:  P-05, P-06, P-08, P-09, P-10
                 │
                 ▼
         P-07 (gate real) ──► P-15 (pareamento)
                 │                    │
                 ▼                    ▼
Fase 3:  P-13 (N≥8) ─────────► P-14 (UEQ-S V2)
                 │
                 ▼
Fase 4:  P-16 ──► P-20 ──► P-11, P-12, P-17, P-18, P-19, P-21, P-22, P-23, P-24
```

**Regra de ouro:** não iniciar Fase 3 antes de P-07; não encerrar P-20 antes de P-16; não reclassificar PB-08 como concluído antes de P-15.

---

## 7. Riscos técnicos agregados

| Risco | Itens | Mitigação |
|---|---|---|
| Mudança de contrato de API quebra front | P-01, P-02 | Testes de integração atualizados no mesmo commit |
| Gate trava usuários legados com tentativa antiga | P-03, P-07 | Verificar `versao_conteudo` e migração 002 antes de ativar |
| Participantes não comparecem | P-13..P-15 | Cronograma com folga; instrumentos já prontos |
| Reconciliação documental grande e propensa a erro | P-20 | Usar tabela `D-09..D-40` como checklist fechado por item |
| Regressão de cobertura | P-17, P-18 | Rodar `test:coverage` com as env vars do CI a cada commit |
