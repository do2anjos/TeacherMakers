# Divergências entre Documentação e Implementação — TeacherMakers

**Data:** 28/11/2026 · **HEAD:** `9ff22eb` · **Natureza:** somente leitura.

Este arquivo consigna todas as inconsistências encontradas entre o que as matrizes/documentos afirmam e o que o código, o schema, a configuração e as execuções demonstram. Cada item traz evidência rastreável e nível de confiança.

---

## 1. Divergências de segurança e comportamento (prioridade operacional)

| ID | Documento afirma | Código/ambiente mostra | Evidência | Impacto | Conf |
|---|---|---|---|---|---|
| D-01 | "Gabarito protegido" (`Docs/Alterações/Overview…:22`) | `GET /api/content/aulas/:id` devolve `opcoes[].correta` | `contentModel.js:66-73` (`SELECT *`), `contentService.js:180-195`; teste `contentFlows.test.js:169-171` só checa `texto` | **P0** — fraude no quiz | A |
| D-02 | JWT protege rotas (PB-12/RNF04) | Sem `JWT_SECRET`, `authMiddleware.js:6` lança `ReferenceError` (logger não importado, fora do try) | Verificação empírica em memória: `THROWN=ReferenceError: logger is not defined` | **P0** — 500 em vez de 401 | A |
| D-03 | "Pré-teste não condiciona o onboarding" (`Docs/API_Documentation.md:129-131`) | Gate `REQUIRE_DIAGNOSTIC_PRETEST=true` bloqueia módulos com 403 `DIAGNOSTIC_REQUIRED` | `contentService.js:7,21-27,117-118`; `render.yaml:20-21`; `Back/.env:7`; `contentFlows.test.js:99` | **P1** — doc induz configuração errada | A |
| D-04 | "Pré-teste obrigatório" (`introducao.js:26`) | Botão "Concluir" faz onboarding sem verificar diagnóstico | `introducao.js:57-73` | **P1** — obrigatoriedade apenas visual | A |
| D-05 | "Modo escuro" disponível | Só 3 páginas respondem; `html.dark` vs `body.dark` | `theme.js:1-6`, `style.css:1324-1339`, `sidebar.js:173-184` | **P1** | A |
| D-06 | "Player de vídeo" (RF06) | `<div>` estático; `url_video` vazio em 12/12 | `aula.html:93-97`, `db_dump.json` | **P1** | A |
| D-07 | "Certificado emitível" (RF15) | Página estática; endpoint nunca chamado; 2ª emissão → 500 | `certificado.js:1-29`, `progressModel.js:145-156` | **P1** | A |
| D-08 | Acessibilidade 100/100 (PB-02) | Quiz com radios `display:none`, sem `role=dialog`/focus trap; dois `<h1>` | `aula.js:177-183`, `aula.html:24,70,130-166` | **P1** — contraria a própria matriz | A |

---

## 2. Divergências de evidência e contagem

| ID | Documento afirma | Real verificado | Evidência | Conf |
|---|---|---|---|---|
| D-09 | 11 / 21 / 30 / 31 / 55 / 60 testes em documentos diferentes | **62** declarações `test(` em 6 arquivos; `npm test` = 62/62; `test:coverage` = 92,21% stmts | `npm test` executado nesta auditoria; `jest.config.js:9-24`; contagem estática confere | A |
| D-10 | "Lighthouse 13.6 — 100/100 em 9 páginas" | Nenhum JSON/HTML de relatório no repositório | glob `**/*lighthouse*` → vazio; matriz `…md:43` | M |
| D-11 | "CI success" (PB-16) | Check run do commit `d1471e5` = success via API pública; nenhum log/badge no repo | `api.github.com/repos/do2anjos/TeacherMakers/commits/d1471e5/check-runs` | A (run) / M (artefato) |
| D-12 | "Restart no Render com 68 bytes idênticos" (PB-10) | Código BLOB confirmado; chamada real via API da Render foi executada em sessão anterior, sem log bruto anexado | `progressService.js:135-172`; `migrations/005`; matriz `:51` | A (código) / B (produção) |
| D-13 | "31 testes aprovados" em PB-01/14/16 | 62 testes atuais; além disso `qualityFlows.test.js` tem 13 testes, não 31 | contagem direta | A |
| D-14 | "92,3% de cobertura" (PB-11) | **92,21%** statements, 94,19% lines (conjunto instrumentado de 8 arquivos) | `npm run test:coverage` executado | A |

---

## 3. Divergências documentais internas (entre documentos)

| ID | Documento A | Documento B | Conflito | Conf |
|---|---|---|---|---|
| D-15 | Síntese da matriz: 14+3+1+1 = 19 | Painel da planilha: 14+3+1+0 = 18 | "Não validados = 1" órfão; nenhum PB com esse status | A |
| D-16 | `analise/matrizes/README.md:28` hash `DE0E9AD7…`, data 24/11 | Arquivo real `C343BA82…`, cabeçalho 25/11 | Integridade da fonte canônica quebrada | A |
| D-17 | `02_backlog_melhorias.csv`: todos os 12 PBs `Pendente`, prioridades P0–P3 | Matriz v2: 14 RESOLVIDO, prioridades P1–P4 | Backlog de origem nunca sincronizado; sem tabela de conversão de prioridades | A |
| D-18 | `05_matriz_testes.csv`: TC-14..23 "Planejado para V2" | Matriz v2 marca PB-01..08 e 10..12 como resolvidos | Rastreabilidade bidirecional defeito→teste inexistente | A |
| D-19 | `06_criterios_aceite_v2.md`: 12/12 "Conforme Especificado" | `04_relatorio_auditoria_implementacao.md` (16/11): 0/12 concluído | Checklist promoveu status esperado a atual | A |
| D-20 | `01_relatorio_auditoria.md` itens UEQ-S diferentes de `Analises_Realizadas.md` | Mesmas médias (QP +1,19 / QH +0,31 / QG +0,75) | Dados brutos divergentes por item | A |
| D-21 | `11_status_atual_projeto.md`: PB-09 = "migração de uploads" (na verdade PB-10); PB-04/05 "validados" | Matriz v2: PB-09 = pesquisa N≥8; PB-04/05 parciais | Troca de identidade + status | A |
| D-22 | `Overview Release 2.0`: Módulo 0 concluído automaticamente; conquistas via `localStorage` | `userModel.js:22-37` (available/locked); `achievements.js` server-side | Documentação de release desatualizada | A |
| D-23 | `12_inventario_arquivos.md`: 162 arquivos, HEAD `7774c05`, caminhos na raiz | HEAD `9ff22eb`, estrutura `analise/**` | Inventário obsoleto | A |
| D-24 | `README.md` raiz: `Back/tests/manual/` e `legacy/` preservados; script `npm run reset-db` | Diretórios não existem; `Back/package.json` não tem `reset-db` | README de Release 1.0 desatualizado | A |
| D-25 | Matriz de Avaliação 12.7 rotulada "Desempenho" | Pergunta/método/evidência são de acessibilidade/teclado; Relatório Mestre 12.7 trata de performance | Troca de dimensão | A |
| D-26 | Matriz Mestra §11 usa SUS; §12.3 e planilha usam UEQ-S | Instrumentos diferentes para a mesma dimensão | Ambiguidade metodológica | A |
| D-27 | Vários docs com links `file:///` para `Desktop/T.I/…` | Caminhos não existem no workspace | Navegação documental quebrada | A |

---

## 4. Divergências de configuração e infraestrutura

| ID | Declaração | Real | Evidência | Conf |
|---|---|---|---|---|
| D-28 | `render.yaml` é o Blueprint do serviço | `DIAGNOSTIC_QUESTIONS_FILE` ausente em `render.yaml:13-31`, mas exigido pelo código e adicionado manualmente no Render via API | `diagnosticService.js:63-68`; sessão anterior com API do Render | A |
| D-29 | `render.yaml` declara disco `/data` de 1 GB | PB-10 diz que o disco "não foi necessário" (solução BLOB) | `render.yaml:6-10`; matriz `:51` | A |
| D-30 | `.env.example` documenta a configuração | Só 3 chaves (JWT_SECRET, NODE_ENV, PORT); `.env` real tem 7 | `.env.example:1-11`, `Back/.env` (nomes apenas) | A |
| D-31 | CI valida o backend | Sem lint, sem `npm audit`, sem teste de front (`Front/package.json:test` falha sempre) | `.github/workflows/backend-tests.yml:1-26` | A |
| D-32 | `updateSummaries.js` atualiza resumos | SQL atualiza coluna `resumo` inexistente em `aulas` | `updateSummaries.js:115`, `database.js:151-162` | A |
| D-33 | `migrateUploads.js` lida com evidências | URLs BLOB `/api/progress/...` classificadas como "missing" | `migrateUploads.js:21` | A |
| D-34 | Swagger documenta a API | `specs.paths = {}` — nenhuma anotação `@openapi` nas rotas | `swagger.js:32`, verificação em memória | A |

---

## 5. Divergências de front-end com origem em documentação

| ID | Documento afirma | Real | Evidência | Conf |
|---|---|---|---|---|
| D-35 | Catálogo de conquistas validado e centralizado | Backend centralizado, mas `dashboard.js:71-74` mantém fallback com 4 badges e descrições antigas | `achievements.js:5-30` vs `dashboard.js:71-74` | A |
| D-36 | "0 de 4 desbloqueadas" correto | HTML fixa `de 14` aulas / `de 16` práticas; `renderStats` corrige só aulas/práticas, módulos permanece "de 4" | `home.html:79,91`; `dashboard.js:233-300` | A |
| D-37 | Identidade do usuário hidratada | "Matheus"/"M" fixos em 6 páginas; depende de JS | `home.html:27,34-36`, `aula.html:31,33`, `certificado.html:34,36` | A |
| D-38 | "Iniciar pré-teste (obrigatório)" | Link não bloqueia conclusão; `?view=result` é parâmetro inerte | `introducao.js:24-28,57-73`; `pre-teste.js` não lê URLSearchParams | A |
| D-39 | PWA instalável | Mesmo PNG 1024 declarado como 192 e 512; sem service worker | `manifest.json:10-20` | A |
| D-40 | Modal de sucesso com "Continuar no Módulo" | Backend constrói `continuarNoModulo: true` mas descarta o campo ao mapear `proximoPasso` | `progressService.js:162-175`, `praticas.js:247-249` | A |

---

## 6. Itens marcados como RESOLVIDO que merecem reavaliação

| ID | Motivo | Sugestão (não aplicada) |
|---|---|---|
| PB-08 | O próprio registro admite que falta pareamento — o problema original | Reclassificar como PARCIALMENTE RESOLVIDO |
| PB-10 | Evidência de restart em produção sem artefato bruto; Blueprint ainda pede disco | Manter INV com ressalva; anexar log de deploy/restart |
| PB-11 | Contagens defasadas e `diagnosticService.js` sem threshold | Atualizar evidência para 62 testes / 92,21% |
| PB-02 | Sem relatório Lighthouse anexado e dois `<h1>` pendentes | Reclassificar como PARCIALMENTE IMPLEMENTADO até anexar relatório |
| PB-15 | Hash da canônica divergente | Atualizar README com hash real `C343BA82…` |
| PB-16 | CI success confirmado, mas referência a 31 testes | Atualizar evidência para 62 testes |

---

## 7. Limitações

- Lighthouse, leitor de tela, contraste calculado e navegação por teclado **não foram reexecutados** nesta auditoria (somente leitura de código).
- Logs brutos do Render e do GitHub Actions **não estão anexados ao repositório**; onde a conclusão depende deles, o nível de confiança é Médio/Baixo.
- DOCX/PDF/PPTX do dossiê **não foram abertos**; a análise cobriu `.md`/`.csv`.
- Nenhuma conclusão foi inferida apenas da ausência de evidência sem a devida ressalva.
