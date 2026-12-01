# Análise Comparativa Final — Evolução v1.0 → v2.0

## 1. Visão Geral da Evolução

Este documento registra a evolução mensurável entre a **Baseline v1.0** (Outubro de 2026) e o **Estado Final da Release 2.0** (30 de Novembro de 2026), integrando os achados das auditorias de código, da esteira de implementação e das execuções de teste verificadas na raiz do repositório.

## 2. Comparativo Técnico e de Qualidade

| Indicador | Baseline v1.0 | Release 2.0 Final | Delta / Resultado |
| :--- | :--- | :--- | :--- |
| **Status da Matriz Consolidada (U18)** | 0/8 resolvidos inicialmente | **17/18 RESOLVIDOS**, 1 PENDENTE (`PB-09`) | +17 problemas fechados |
| **Testes Backend (Jest)** | 0 (4 scripts manuais legados) | **164/164 aprovados** em 15 suítes | +164 testes automatizados |
| **Cobertura Backend (11 arquivos)** | 0% | **98,40% stmts / 94,41% branches / 98,48% funcs / 99,14% lines** | Todos os thresholds superados |
| **Testes Frontend (jsdom)** | 0 | **32/32 aprovados** (0 falhas) | +32 testes automatizados |
| **Acessibilidade Automatizada (`axe-core`)** | Score Lighthouse 50/100 | **0 violações WCAG A/AA** em 27 estados no Edge | Conformidade automatizada A/AA |
| **Responsividade Tablet** | Quebra de grid e alvos < 44px | **768 medições (768–1280px)** sem overflow; botões >= 48px | Layout estabilizado |
| **Segurança de API e XSS** | Vazamento de gabarito, sem fail-fast JWT, sinks `innerHTML` | Projeção explícita sem gabarito, fail-fast `JWT_SECRET`, escape fail-closed em 20 sinks | Vulnerabilidades P0 zeradas |
| **Persistência em Produção** | SQLite local efêmero no Render | Turso remoto + `BLOB` de evidências validado pós-restart (`HTTP 200`, SHA-256 idêntico) | Risco crítico eliminado |
| **Vulnerabilidades Produção (`npm audit --omit=dev`)** | 5 vulnerabilidades high | **0 vulnerabilidades high/critical** (Back e Front) | Cadeia `sqlite3`/`node-gyp` saneada |
| **Scripts Legados (`PB-14`)** | 4 scripts manuais sem CI | Executados em SQLite temporário, equivalência 100% comprovada e **descartados** | Dívida técnica removida |

## 3. Análise por Dimensão (ISO/IEC 25010)

1. **Adequação Funcional e Confiabilidade:** Elevada de *Aprovado com Ressalvas* para **Plenamente Validado** com transações atômicas (`db.withTransaction`), emissão idempotente de certificados, gate configurável de pré-teste e persistência remota Turso comprovada em restart real.
2. **Usabilidade e Acessibilidade:** As causas técnicas dos desvios da v1.0 (competição visual no dashboard, toast fugaz, quebra em tablet, baixo contraste e falta de suporte a teclado no quiz) foram corrigidas no código e validadas via `axe-core` e suíte `jsdom`. A confirmação perceptiva com usuários reais segue vinculada ao `PB-09`.
3. **Segurança:** Todos os 4 bloqueios críticos (`P0`) identificados na auditoria de implementação — vazamento de gabarito, ausência de fail-fast para `JWT_SECRET`, configuração de deploy e XSS em `innerHTML` — foram corrigidos e cobertos por testes de regressão.
4. **Manutenibilidade:** Organização canônica de `analise/`, remoção de testes legados obsoletos (`PB-14`), documentação Swagger (17 paths) e pipeline CI automatizado no GitHub Actions.
