# AGENTE 06 — Evidências Técnicas e Infraestrutura de Testes

**Data:** 28/11/2026 · **HEAD:** `9ff22eb` (`release/2.0-baseline-de-avaliacao`) · **Working tree:** 21 arquivos modificados não commitados (sessão prévia; `git diff --stat`: 494 inserções / 94 remoções).
**Permissões respeitadas:** escrita restrita a `analise/esteira_implementacao/evidencias/*` e a este relatório. Nenhum código-fonte, teste, matriz ou dado de produção foi alterado. Nenhum commit foi feito.
**Fontes lidas integralmente:** `analise/auditoria_implementacao/06_EVIDENCIAS_TECNICAS.md`; complementarmente `09_CHECKLIST_VALIDACAO.md`, `Dossie_Avaliacao_Qualidade/docs/auditoria-v2/05_matriz_testes.csv`, os 6 arquivos de teste, `jest.config.js`, `database.js`, as 5 migrations, `progressService.js`, `progressController.js`, `progressRoutes.js`, os 3 `package.json`, `backend-tests.yml` e os 11 scripts do front.

---

## 1. Resultado executado — números reproduzidos

Ambiente: Windows (win32), Node **v24.22.0**, npm **11.19.1**. Variáveis exportadas: `NODE_ENV=test`, `JWT_SECRET=ci-test-secret`.

| Comando | Resultado |
|---|---|
| `cd Back; npm test -- --silent` | **6/6 suítes, 63/63 testes**, 0 snapshots, 7,099 s, exit 0 |
| `cd Back; npm run test:coverage` | **6/6 suítes, 63/63 testes**, 7,705 s, exit 0 |
| `npm audit --omit=dev --audit-level=high` (raiz) | `found 0 vulnerabilities`, exit 0 |
| idem em `Back/` | `found 0 vulnerabilities`, exit 0 |
| idem em `Front/` | `found 0 vulnerabilities`, exit 0 |
| `node --check` em `Front/public/script/*.js` | **11/11 OK**, 0 falhas |

Cobertura reproduzida (idêntica ao baseline informado pela sessão):

| Métrica | Valor reproduzido |
|---|---|
| Statements | **92,09%** |
| Branches | **82,48%** |
| Functions | 97,43% |
| Lines | **94,05%** |
| Arquivos instrumentados / com threshold | **8 / 8** (todos atendidos; nenhuma mensagem `does not meet threshold`) |

Conferência estática independente: `test(` por suíte = 5 (achievementsCatalog) + 11 (authFlows) + 16 (contentFlows) + 10 (diagnosticConfig) + 8 (diagnosticStability) + 13 (qualityFlows) = **63**. Coerente com a execução.

**Diferença em relação ao documento 06:** a auditoria anterior registrou 62/62 e 92,21/82,22/94,19 com working tree limpa. O estado atual tem +1 teste em `authFlows.test.js` (10 → 11) e +3 thresholds em `jest.config.js`, o que explica 63/63 e o pequeno deslocamento das porcentagens. Os números acima são os **reproduzidos nesta sessão**.

Logs brutos resumidos (comandos, contagens e tabela de cobertura integral) estão em:
- `analise/esteira_implementacao/evidencias/BASELINE_TESTES.txt`
- `analise/esteira_implementacao/evidencias/AUDITORIA_DEPENDENCIAS.txt` (audits + `node --check`)

**Ruído de execução:** o PowerShell emitiu `NativeCommandError` durante `npm test` porque o Winston escreve logs estruturados no stderr. Não é falha: exit code 0 e resumo 63/63. Em CI (bash) esse ruído não aparece como erro de step.

---

## 2. Auditoria de dependências — escopo e interpretação

`npm audit --omit=dev --audit-level=high` passou nos três diretórios. A política cobre **somente dependências de produção**; `jest`, `nodemon`, `supertest` (Back) e `live-server` (Front) ficam fora. Não há vulnerabilidade high/critical declarada em produção, mas a afirmação "0 vulnerabilidades no projeto" seria mais ampla do que o comando prova. Não foi executado `npm audit` com devDependencies (fora da missão).

---

## 3. Workflow `.github/workflows/backend-tests.yml` — portabilidade e lacunas

Estado atual (working tree, +8 linhas sobre `9ff22eb`):

```yaml
runs-on: ubuntu-latest
defaults.run.working-directory: Back
steps:
  - actions/checkout@v4
  - actions/setup-node@v4 (node-version: 22, cache: npm, cache-dependency-path: Back/package-lock.json)
  - npm ci
  - npm run test:coverage   # env NODE_ENV=test, JWT_SECRET=ci-test-secret
  - npm audit --omit=dev --audit-level=high          # em Back
  - working-directory: . → for file in Front/public/script/*.js; do node --check "$file"; done
```

### 3.1 Portabilidade

| Item | Avaliação |
|---|---|
| `working-directory: Back` (job-level) | Correto: `npm ci`, testes e audit rodam em `Back`. |
| `working-directory: .` no step do front | Correto: em GitHub Actions é relativo a `$GITHUB_WORKSPACE`, i.e. raiz; o glob `Front/public/script/*.js` resolve. |
| Shell do loop `for ... in ...; do ...; done` | **Funciona apenas porque o default em `ubuntu-latest` é `bash -e`.** Não é portável: em `windows-latest` o shell padrão é `pwsh` e a sintaxe quebra. Correção mínima: `shell: bash` explícito no step — ou, melhor, eliminar o loop duplicado chamando `npm test --prefix Front` (ver §5). |
| Node 22 no CI vs Node 24 local | Sem `engines` em nenhum `package.json` e sem `.nvmrc`. O CI é a autoridade, mas develop local pode divergir (native `sqlite3 6.0.1` é sensível a versão de Node). Recomenda-se declarar `engines.node` no Back. |
| `cache-dependency-path: Back/package-lock.json` | Correto; apenas Back instala dependências no CI. |
| `npm ci` | Correto e reproduzível (lockfile versionado). |
| `LF → CRLF` (warning do git no Windows) | Não afeta o CI em Ubuntu; os testes usam `path.join`, sem paths literais com `\`. |

### 3.2 Lacunas reais

1. **Lint:** inexistente. Não há ESLint (config nem dependência) em nenhum pacote. Nenhum step de lint no CI.
2. **Front:** nenhum teste executável (o script é placeholder quebrado — §5); o CI só faz `node --check`, que é parse, não comportamento/DOM.
3. **Audit:** apenas Back. Raiz e Front foram auditados nesta sessão (0/0), mas **não** estão no CI — qualquer regressão futura nesses lockfiles passaria despercebida.
4. **Testes de integração:** os 6 suítes do Back **são** integration-style (Supertest + SQLite isolado em `os.tmpdir()`) e rodam no CI via `test:coverage`. O que falta são os TCs de interface/infraestrutura (TC-15..TC-20, TC-22/23) — nenhum step de Playwright/Lighthouse/cold-restart existe.
5. **E2E do certificado no front:** a rota é testada no Back, mas a tela `certificado.js` não tem teste automatizado (mesmo problema do item 2).
6. **DevDependencies:** `--omit=dev` deixa ferramentas de teste fora da auditoria; aceitável como política, mas deve ser declarado explicitamente.

**Estado do CI:** verde no último check conhecido (`d1471e5 = success`, via API GitHub, conforme doc 06) e o comando que o CI executa foi reproduzido localmente com exit 0. O workflow **modificado** ainda não foi commitado/pushed, portanto o check verde corresponde ao workflow anterior; as novas etapas (audit + syntax check) foram validadas localmente, não em GitHub Actions.

---

## 4. TC-14 … TC-23 — o que é executável hoje e o que depende de humano/navegador

Fonte: `Dossie_Avaliacao_Qualidade/docs/auditoria-v2/05_matriz_testes.csv:15-24`. Todos os 10 continuam com `Status = Planejado para V2` e `Resultado_Obtido = Aguardando...`. **Nenhum foi marcado como executado por mim** — a matriz está fora da minha permissão de escrita e a execução formal depende de registro de evidência.

| TC | Objetivo (resumo) | Executei / executável automaticamente hoje? | Base real de código ou bloqueio |
|---|---|---|---|
| **TC-14** | Rollback atômico + zero órfãos após queda de socket no multipart | **PARCIAL — backend automatizável; queda de socket NÃO.** Suíte rodou; parte mensurável coberta. | `qualityFlows.test.js:149-171` injeta falha em `INSERT INTO evidencias` e confirma 0 registros em `progresso_pratica` e nenhum BLOB órfão; `:173-198` valida reconciliação de `.part` e arquivo sem banco; `server.js:119-121` roda reconciliação no startup. Falta: abortar um request multipart em voo (stream/socket) — não existe teste nem helper para isso. |
| **TC-15** | Lighthouse ≥90, contraste 4.5:1, foco visível via Tab | **NÃO.** Sem Lighthouse/Chrome no repositório; sem artefato. | Doc 06 registra 50/100 em V1 e alegação documental de 100/100 sem log. Navegação por teclado exigiria DOM/navegador (não há Playwright/jsdom). |
| **TC-16** | Viewports 768×1024 e 800×1280, alvos ≥48px, tarefa <5 min | **NÃO.** Requer navegador + cronometragem com participante. | Suíte é Node/Supertest, sem renderização. Nenhum teste de media query. |
| **TC-17** | 1º clique <10 s no Módulo 1 (novos usuários) | **NÃO.** Depende de participantes e instrumentação de evento. | Sem analytics/telemetria de clique no código; apenas inspeção estática do badge "Comece por Aqui". |
| **TC-18** | Modal de sucesso centralizado com protocolo e retenção de foco | **PARCIAL — protocolo sim; foco não.** | Protocolo `TM-E-<id>` persistido é validado em `qualityFlows.test.js:132`. Retenção de foco é comportamento de DOM; doc 06 (F-19) aponta ausência de restauração de foco — não há teste. |
| **TC-19** | Novo perfil sem conclusão indevida (`user_progress`) | **SIM — integralmente automatizável e JÁ executado nesta sessão.** | `qualityFlows.test.js:200-208` (módulo 1 `available`, 2 `locked`; trilha bloqueada 403) e `:273-286` (cadastro preserves `['available','locked']`); `contentFlows.test.js:71-78`. Falta apenas registrar o resultado na matriz. |
| **TC-20** | Preservação após cold restart no Render (`/data`, `/uploads`) | **NÃO.** Depende de infraestrutura Render + reinício real. | Localmente a arquitetura migrou para BLOB no banco (`progressService.js:135-156`; `render.yaml` sem disco), o que reduz o risco, mas não há teste de reabertura de banco nem de restart. |
| **TC-21** | 100% testes aprovados + cobertura ≥80% nos controladores centrais | **SIM — critério mensurável reproduzido agora.** | 63/63, 92,09% stmts gerais, **91,55% stmts em `controllers`**, todos os 8 thresholds atendidos. Não preenchi a matriz (fora do escopo de escrita). |
| **TC-22** | Pré/pós pareado e cálculo de ganho | **NÃO.** Requer dados de participantes pré e pós. | Schema `diagnosticos` aceita `tipo` (default `'pre'`; migration 004 permite `'pos'`), mas não há fluxo de cálculo de ganho nem fixtures pareadas. `compare_ueqs_v2.py` existe para UEQ-S, não para pré/pós. |
| **TC-23** | N≥8 sessões E2E, jornada completa, zero P0/P1 | **NÃO.** Depende de participantes reais e homologação em staging. | Nenhuma sessão V2 coletada; docs de protocolo V2 são templates. |

**Resumo da pergunta:** executáveis automaticamente com o que existe hoje = **TC-19 e TC-21** (e a parte backend do **TC-14** e o protocolo do **TC-18**). Dependem de **navegador** = TC-15, TC-16, TC-18 (foco), TC-20 (infra), TC-23 (E2E). Dependem de **participantes** = TC-17, TC-22, TC-23. Não inventei execução: nenhum Lighthouse, Playwright, Render restart ou sessão de usuário foi realizado.

---

## 5. `Front/package.json` — script de teste quebrado e correção mínima

```json
"test": "echo \"Error: no test specified\" && exit 1"
```

É o placeholder padrão do `npm init`. Qualquer chamada (`npm test` em `Front`, `npm test --prefix Front`, um futuro step de CI, ferramenta de release) **falha deterministicamente com exit 1** — não é "ausência de testes", é um script que existe para falhar. É um risco real de integração: basta alguém adicionar `npm test` na raiz/CI para o pipeline quebrar sem relação com o código.

**Correção mínima tecnicamente justificada (sem mocks):** o Front não tem runner de testes, nem `jsdom`, nem Playwright — só `live-server` em devDependencies. A única verificação executável, determinística e multiplataforma hoje é o *parse* dos scripts, que é exatamente o que o CI já faz. Portanto o script deve passar a fazer isso, em vez de falhar:

```json
"test": "node -e \"const fs=require('fs'),cp=require('child_process');for(const f of fs.readdirSync('public/script').filter(x=>x.endsWith('.js'))){cp.execFileSync(process.execPath,['--check','public/script/'+f],{stdio:'inherit'})};console.log('11 scripts OK')\""
```

Alternativa mais simples, porém com os 11 nomes fixos: encadear `node --check public/script/api.js && node --check public/script/aula.js && …`. A versão com `node -e` é preferível porque (a) descobre os arquivos automaticamente, (b) não depende de shell (funciona em `cmd`, `powershell`, `bash`) e (c) não adiciona dependência nem mock.

Benefício de consistência: com isso, o step do CI pode virar `npm test --prefix Front`, removendo o loop bash duplicado e eliminando o problema de portabilidade da §3.1.

**Limite da correção:** isso **não** cria testes de comportamento de interface. Testes reais de modal/foco/etapas exigem Playwright ou jsdom — mudança estrutural, fora do "mínimo" pedido. Recomenda-se renomear o step do CI de "Frontend syntax check" para refletir que é checagem de sintaxe, não teste.

---

## 6. Persistência — migrations 001-005, schema, BLOB e rota de certificado

### 6.1 O que existe

- **Schema base:** embutido em `Back/src/config/database.js:132-284` (12 tabelas, incluindo `evidencias` com `foto_blob BLOB`, `foto_mime`, `foto_token` e `certificados`). Não há arquivo `src/models/schema.js`.
- **Migrations:** `src/migrations/001…005`, aplicadas por `runMigrations()` (`database.js:301-320`), controladas pela tabela `schema_migrations` e executadas **cada uma dentro de `db.withTransaction`** (atomicidade da própria migração). Todas são idempotentes por construção (`CREATE TABLE IF NOT EXISTS`, `PRAGMA table_info` + `ALTER` condicional; 004 tem early-return em `:13` quando o schema já está reparado).
- **Transação de prática:** `progressService.js:142-178` grava progresso, recálculo, BLOB, conquistas e resposta em uma única transação; teste de rollback com falha injetada em `qualityFlows.test.js:149-171`.
- **BLOB:** `progressService.js:135-156` grava 68 bytes idênticos ao PNG de teste; leitura por `GET /api/progress/evidencias/:token/foto` (`progressController.js:7-24`, rota em `progressRoutes.js:15`) com MIME gravado e `Cache-Control: private, max-age=3600`.
- **Certificado:** `POST /api/progress/certificado/emitir` e `GET /api/progress/certificado` (`progressRoutes.js:28-29`), regra de 100% dos módulos em `progressService.js:201-210`, código `TM-<userId>-<base36>` em `:212`, `CERTIFICATE_HOURS=40`.

### 6.2 Cobertura de teste por item

| Item | Teste de integração existe? | Evidência / lacuna |
|---|---|---|
| **Migration 001** | ❌ dedicado — ✅ implícito | Aplicada no `beforeAll` de todas as suítes via `initDatabase()`; sem teste de `up()` a partir de schema legado (sem `estado_acesso`, sem tabelas de diagnóstico/conquistas) nem de idempotência explícita. |
| **Migration 002** | ❌ dedicado — ✅ implícito | Idem: coluna `versao_conteudo` exercitada por testes de diagnóstico, mas sem teste de `up()` em banco legado. |
| **Migration 003** | ✅ **dedicado** | `diagnosticStability.test.js:238-266` — adiciona colunas legadas, preserva 2 linhas, classifica `completed`/`in_progress`, roda `up()` duas vezes (idempotente). |
| **Migration 004** | ✅ **dedicado** | `diagnosticStability.test.js:268-336` — preserva tentativas e respostas, `PRAGMA foreign_key_check` vazio, permite tentativa `in_progress`, confirma early-return. |
| **Migration 005** | ❌ dedicado — ✅ implícito + funcional | `up()` não é testado diretamente; mas as colunas são exercitadas por `qualityFlows.test.js:134-145` (BLOB de 68 bytes idêntico, MIME `image/png`, `foto_url`, `foto_token`) e `:194-197`. Falta teste de idempotência e de conversão de schema legado sem as 3 colunas. |
| **Schema / relação de FK** | ⚠️ parcial | Integridade referencial é exercitada indiretamente; não há teste de `PRAGMA foreign_key_check` no banco principal após `initDatabase()`. |
| **BLOB + rota da foto** | ✅ | `qualityFlows.test.js:123-147` (201, protocolo, BLOB byte-a-byte, GET 200 com os mesmos bytes) e `:149-171` (rollback sem BLOB órfão). Lacuna: GET com token inexistente (404) não é testado; nem `Content-Type`/`Cache-Control`. |
| **Rota de certificado** | ✅ | `qualityFlows.test.js:220-258`: 400 antes de concluir, 201 na emissão, código `^TM-`, `jaEmitido=false`, `GET` devolve o mesmo código, reemissão 200 com `jaEmitido=true`. **Lacunas:** não valida regex completa `TM-<userId>-<base36>`, nem `cargaHoraria === 40`, nem `dataEmissao` persistida, nem GET antes de qualquer emissão, nem concorrência de emissão dupla. |
| **Cold restart (TC-20)** | ❌ | Nenhum teste de reabertura de conexão/persistência após reinício;Depende de Render para o TC formal. |

**Conclusão:** há teste de integração cobrindo **BLOB e a nova rota de certificado** (no backend). Não há teste de integração dedicado para as migrations **001, 002 e 005**, nem para persistência após restart. As migrations **003 e 004** são as únicas com teste unitário/integrado explícito.

### 6.3 Proposta de testes de integração (proposta apenas — não implementados)

Todos abaixo cabem no padrão atual (`Back/tests/integration/*.test.js` + Supertest + `DATA_DIR`/`DATABASE_URL` isolados em `os.tmpdir()`), sem mocks de rede e sem novas dependências:

1. **`migrations.test.js`**
   - 001: banco `:memory:` com `progresso_modulo` legado sem `estado_acesso` e sem `conquistas_usuario`/`diagnosticos`/`respostas_diagnostico` → `up()` adiciona coluna com default `'bloqueado'`, cria tabelas e índices, preserva linhas; segunda chamada é no-op.
   - 002: legado sem `versao_conteudo` → adiciona coluna, preserva valores; idempotente.
   - 005: `evidencias` legada com `diario_bordo`/`foto_url` mas sem `foto_blob`, `foto_mime`, `foto_token` → `up()` adiciona as 3 colunas, mantém BLOB existente intacto; idempotente.
   - Suíte de smoke: `schema_migrations` com as 5 versões após `initDatabase()` e `PRAGMA foreign_key_check` vazio.
2. **`certificateFlow.test.js`**
   - `GET /certificado` antes de qualquer emissão (contrato de resposta vazia).
   - `expect(codigo).toMatch(new RegExp('^TM-' + userId + '-[0-9A-Z]+$'))`, `cargaHoraria === 40`, `dataEmissao` gravada no banco.
   - Duas emissões concorrentes (`Promise.all`) → mesma chave, sem 500 (UNIQUE `usuario_id`).
   - Reemissão não altera `codigo`, `cargaHoraria` nem `dataEmissao`.
3. **`blobPersistence.test.js`**
   - Gravar prática, **fechar** o handle do SQLite, reabrir o mesmo `DATABASE_URL`, consultar `foto_blob`/`foto_token` e repetir o GET da foto — simula cold restart local sem depender do Render.
   - GET com token inexistente → 404 e corpo sem stack; 401 sem JWT.
4. **TC-14 (complemento):** abortar request multipart em voo via Supertest e verificar 0 linhas em `progresso_pratica`/`evidencias` e 0 resíduos em `.tmp/uploads` — cobre a parte de "queda de socket" que hoje falta.
5. **Fora do escopo Jest (mudança estrutural, não "mínima"):** Playwright para TC-16 (viewports tablet, alvos 48px) e TC-18 (foco do modal), Lighthouse CI para TC-15. Dependem de novas dependências e de execução em ambiente com navegador.

---

## 7. Lacunas consolidadas e recomendações priorizadas

| # | Lacuna | Impacto | Recomendação mínima |
|---|---|---|---|
| L1 | `Front/package.json` `test` falha sempre | Qualquer `npm test` na raiz/front quebra o pipeline | Substituir por syntax-check multiplataforma (§5); CI chama `npm test --prefix Front` |
| L2 | Step do CI sem `shell: bash` | Workflow quebra se mudar para Windows runner | Declarar `shell: bash` ou eliminar o loop (L1) |
| L3 | Audit só no Back | Regressão em root/Front lockfiles passaria | Adicionar 2 steps com `working-directory` raiz/Front (ambos já dão 0 hoje) |
| L4 | Sem lint | Issues de estilo/erros estáticos não bloqueiam | Adicionar ESLint ao Back/Front com step no CI (mudança maior) |
| L5 | Migrations 001/002/005 sem teste dedicado | Regressão de schema legado não detectada | `migrations.test.js` (§6.3) |
| L6 | Rota de certificado com assertions fracas | Não valida carga horária/código completo/concorrência | Ampliar `qualityFlows.test.js:242-257` (§6.3) |
| L7 | TC-14..23 continuam "Planejado" | DoD critério 9 quebrado; rastreabilidade incompleta | Preencher TC-19 e TC-21 com os logs desta sessão; TC-14 parcial; demais dependem de P-13/P-14/P-15 |
| L8 | Sem teste de cold restart | TC-20 narrativo, sem evidência | `blobPersistence.test.js` (local) + execução real no Render |
| L9 | Node 22 (CI) vs 24 (dev), sem `engines` | Divergência de runtime com `sqlite3` nativo | Declarar `engines.node` no Back |

---

## 8. Limitações de evidência

1. Não executei Lighthouse, Playwright, leitor de tela, Render restart nem sessões de usuário — não há dependências/artefatos/participantes, e a missão proíbe inventar execução.
2. O check verde do GitHub (`d1471e5`) é o relatado pela auditoria anterior via API; o workflow **modificado** não foi pushed, então as novas etapas foram validadas apenas localmente.
3. `npm audit --omit=dev` exclui devDependencies; a frase "0 vulnerabilidades" vale para produção apenas.
4. `node --check` cobre sintaxe, não semântica/DOM; 11/11 OK não implica ausência de bugs de interface.
5. A matriz `05_matriz_testes.csv` não foi alterada (fora da permissão); nenhum TC foi marcado como executado por este agente.
6. Os números 63/63 e as porcentagens são do working tree com 21 arquivos modificados; não foram feitos commits.

**Resumo final:** testes **63/63**, cobertura **92,09% stmts / 82,48% branches / 94,05% lines**, **8/8 thresholds**, **3/3 audits limpos**, **11/11 scripts do front com sintaxe válida**. Principais lacunas: script de teste do Front quebrado, CI sem lint/e2e e com loop bash não portável, migrations 001/002/005 e cold restart sem testes dedicados, e TC-14..23 ainda sem execução formal (somente TC-19/TC-21 e parte de TC-14/TC-18 são automatizáveis com o que existe hoje).

---

## IMPLEMENTAÇÃO ONDA 2/3 — Agente 06 (28/11/2026)

Modo implementação, única escritora dos arquivos listados na missão. **Nenhum commit.**
Nenhum arquivo de `Back/src/**` ou `Front/public/script/**` foi alterado.

### Arquivos alterados

| Arquivo | Alteração |
|---|---|
| `Back/tests/integration/qualityFlows.test.js` | REM-05 (correção do contrato de onboarding) + REM-17 (6 testes novos de erro/certificado) |
| `Back/tests/integration/diagnosticStability.test.js` | **Sem alteração** (já cobre estabilidade do diagnóstico; nada a ajustar) |
| `Front/package.json` | `"test": "node --test tests/dom.test.js"` (substituiu o placeholder que falhava) + `jsdom@24.1.3` em devDependencies |
| `Front/package-lock.json` | Atualizado pelo `npm install --save-dev jsdom@^24.1.3` |
| `Front/tests/dom.test.js` | **Novo**: harness jsdom com 4 testes de DOM real |
| `.github/workflows/backend-tests.yml` | `shell: bash` no loop, steps de `npm ci --prefix Front` e `npm test --prefix Front`, cache com ambos os lockfiles |
| `render.yaml` | **Sem alteração** (valor `DIAGNOSTIC_QUESTIONS_FILE` já correto) |
| `analise/esteira_implementacao/evidencias/BLUEPRINT_CHECK.txt` | **Novo**: validação do caminho/status `approved` do banco de questões |
| `analise/esteira_implementacao/evidencias/ONDA2_TESTES.txt` | **Novo**: logs resumidos das validações finais |

### REM-05 — contrato corrigido (teste que institutionalizava o bypass)

O teste antigo `"onboarding remains available without a diagnostic attempt"` esperava 200 sem
tentativa diagnóstica. O gate server-side introduzido pelo A03 (`authController.completeOnboarding`
→ `diagnosticService.isPretesteConcluido`) responde 403 com `DIAGNOSTIC_REQUIRED`; a expectativa
antiga contradizia RF03/P-07. Foi reescrito e complementado:

1. `onboarding exige pré-teste concluído: sem tentativa responde 403 e não conclui`
   — 403, `sucesso: false`, mensagem `/pré-teste diagnóstico/i`, `onboarding_concluido = 0`.
   Se `code` passar a ser serializado, o teste também exige `DIAGNOSTIC_REQUIRED`.
2. `onboarding é concluído quando a tentativa de pré-teste está completed`
   — fixture `INSERT INTO diagnosticos ... status='completed'` (padrão de `authFlows.test.js`) → 200 e `onboarding_concluido = 1`.

Nenhum teste existente foi enfraquecido: só a expectativa contraditória foi corrigida e foi
acrescentada cobertura positiva.

### REM-17 — testes criados (todos em `qualityFlows.test.js`)

1. `foto de evidência com token inexistente responde 404 sem expor detalhes internos`
2. `consulta de certificado sem emissão prévia responde 200 com dados nulo` — confirma
   `responseHelper.sucesso(res, null)` → `{ sucesso: true, mensagem: null, dados: null }`.
3. `praticaId inválido é rejeitado (400/404) sem gravar progresso ou evidência` — `'abc'` → 400,
   `'999'` → 404, zero linhas em `progresso_pratica`/`evidencias` para o usuário.
4. `emite certificado com intro concluída por onboarding, sem UPDATE manual em progresso_modulo`
   — valida REM-06 do A04: intro permanece `pendente/0`, módulo 2 vai a `concluido/100` via
   fluxo HTTP real, e a emissão 201 retorna `TM-<userId>-<12 hex>` com carga 40.
5. `emissões paralelas retornam o mesmo código (201 e 200) sem 500 nem duplicação`
   — `Promise.all` de duas emissões; valida REM-13/14 (idempotência/concorrência).

**Justificativa da remoção do UPDATE manual:** o teste antigo de emissão
(`valida os demais fluxos de progresso...`, linha 244) fazia
`UPDATE progresso_modulo SET status='concluido', percentual=100 WHERE usuario_id=?`
em *todos* os módulos, inclusive a intro. Isso mascarava a regra REM-06, que passou a concluir
a intro por `usuarios.onboarding_concluido`. Mantive esse teste existente intacto (ele continua
válido como cenário legado) e **criei um novo teste sem UPDATE manual** para provar o contrato
correto — assim nenhuma cobertura foi perdida.

### REM-15 — harness jsdom real (sem mocks de funcionalidade)

`npm install --prefix Front --save-dev jsdom` **funcionou** (rede disponível; 7 s).
Versão final: **jsdom@24.1.3** — initially instalou-se 31.0.1, mas essa versão exige
`node ^22.22.2 || ^24.15.0 || >=26`; o CI usa `node-version: 22`, então fixei 24.1.3
(`engines: node >=18`) para não tornar o pipeline dependente de um patch mínimo do Node 22.

`Front/tests/dom.test.js` carrega os quatro scripts de produção (`api.js`, `sidebar.js`,
`praticas.js`, `certificado.js`) com `window.eval` em um `JSDOM` com `runScripts: 'outside-only'`
e DOM real. Stubs exclusivamente de infraestrutura, documentados no arquivo: URL
`http://localhost/praticas.html?id=1`, `localStorage` com token de fixture, `fetch` com
fixtures locais e `alert` que lança erro (qualquer markup executado falha o teste).
Nenhuma regra de negócio foi simulada: as funções reais são chamadas e o DOM resultante é inspecionado.

Testes criados:
1. `a) tmEscapeHtml produz entidades e não executa markup hostil`
2. `b) hydrateHeaderUser preserva o h1 próprio "Sala de Aula"`
3. `c) certificado.js renderiza código hostil como texto, sem <script> injetado`
4. `d) praticas.js com etapa.titulo hostil não cria <img onerror> no DOM`

Nota de implementação: `node --test tests/` não aceita diretório como alvo nesta plataforma
(Node 24 tentou resolver `tests` como módulo); o script usa o equivalente explícito
`node --test tests/dom.test.js`.

### CI — `.github/workflows/backend-tests.yml`

- `shell: bash` explícito no step do loop `for`.
- Novo step `npm ci --prefix Front` (working-directory `.`) para instalar o jsdom.
- Novo step `npm test --prefix Front` (working-directory `.`) executando o harness.
- `cache-dependency-path` passou a listar `Back/package-lock.json` e `Front/package-lock.json`.
- Preservados: `npm ci`, `npm run test:coverage` com `NODE_ENV=test` / `JWT_SECRET=ci-test-secret`,
  `npm audit --omit=dev --audit-level=high` e o `node --check` dos 11 scripts.

### Comandos e resultados reais (28/11/2026)

| Comando | Resultado |
|---|---|
| `npm test -- --silent` (cwd `Back`, `NODE_ENV=test`, `JWT_SECRET=ci-test-secret`) | **6/6 suítes, 73/73 testes**, exit 0, 4,415 s |
| `npm run test:coverage` (cwd `Back`, mesmas env vars) | **6/6, 73/73**, exit 0, 4,789 s; **93,97% stmts / 84,50% branches / 97,43% funcs / 95,81% lines**; **8/8 thresholds** atendidos |
| `npm test --prefix Front` | **4/4 testes jsdom**, exit 0, 497 ms |
| `npm ci --prefix Front` | exit 0 (lockfile consistente) |
| `node --check` em `Front/public/script/*.js` | **11/11 OK**, 0 falhas |
| `npm audit --omit=dev --audit-level=high` (cwd `Back`) | `found 0 vulnerabilities`, exit 0 |

Antes da intervenção a suíte era 67 testes com 1 falha (`qualityFlows.test.js:331`).
Depois: **73 testes, 0 falhas**. Logs completos em
`analise/esteira_implementacao/evidencias/ONDA2_TESTES.txt`.

### Bloqueios e devoluções

- **Nenhum bloqueio de execução**: jsdom instalou, CI local reproduziu (`npm ci --prefix Front`),
  todos os comandos terminaram com exit 0.
- `npm install` do jsdom reportou **12 vulnerabilidades transitivas em devDependencies**
  (5 moderate, 6 high, 1 critical). Não são cobertas por `--omit=dev` e não foram corrigidas
  (fora do escopo da onda). Registrado para o responsável de dependências.
- **Devolução ao responsável do backend (A03, não corrigido por mim):** `authController`
  define `erro.code = 'DIAGNOSTIC_REQUIRED'`, mas `errorHandler` não serializa `code` na
  resposta (apenas status 403 + mensagem) — clients não conseguem discriminar esse erro
  pelo código. O teste foi escrito para o contrato atual e já valida o código se ele passar
  a ser exposto.
- Nenhum bug foi encontrado em `Back/src/**` ou `Front/public/script/**` que exigisse correção
  fora da minha permissão de escrita.
- `render.yaml` não foi modificado: `BLUEPRINT_CHECK.txt` registra que
  `Back/docs/diagnostic-questions.json` existe e tem `metadata.status = approved`
  (`version 1.0`, 10 questões), e que o valor configurado aponta exatamente para esse arquivo.

---

## IMPLEMENTAÇÃO ONDA 3 — Agente 06 (28/11/2026)

Modo implementação, única escritora dos arquivos da missão. **Nenhum commit.**
Nenhum arquivo de `Back/src/services`, controllers, routes, middlewares, `Front/public/**`,
CI ou `qualityFlows.test.js` foi alterado por mim. As mudanças de A03/A04 em paralelo
foram apenas lidas e verificadas pelos testes.

### Arquivos alterados nesta onda

| Arquivo | Alteração |
|---|---|
| `Front/tests/dom.test.js` | +4 testes jsdom (e–h) e harness `criarPagina()` para HTML real das páginas |
| `Front/package.json` | **Sem alteração** (script `node --test tests/dom.test.js` já vigente) |
| `Back/src/utils/updateSummaries.js` | REM-19: SQL passa a usar `descricao` (coluna real); `--dry-run`/`--force` e anti-sobrescrita |
| `Back/src/utils/migrateUploads.js` | REM-19: URLs BLOB `/api/progress/evidencias/:token/foto` reconhecidas como já migradas |
| `Back/tests/integration/diagnosticStability.test.js` | +1 teste REM-09 (deixado falhando — devolução ao A03) |
| `analise/esteira_implementacao/evidencias/SCRIPTS_DRYRUN.txt` | **Novo**: saída dos 3 comandos dry-run contra banco isolado |
| `analise/esteira_implementacao/evidencias/ONDA3_TESTES.txt` | **Novo**: logs completos da validação final + contagem Jest `--json` |
| `analise/esteira_implementacao/agentes/AGENTE_06_EVIDENCIAS.md` | Esta seção |

### Tarefa 1 — Ampliação do harness jsdom (sem mocks de regra)

`criarPagina(html, url, scripts)` carrega o HTML **real** publicado, avalia os scripts de
produção indicados e fornece apenas infraestrutura (localStorage, fetch com fixtures,
`alert` que lança erro). Os `<script inline>` do HTML não são executados
(`runScripts: 'outside-only'`), então o teste chama explicitamente a função de produção.

1. **e)** `certificado.html`: placeholders de nome/avatar devem vir vazios e, após
   `hydrateHeaderUser()` com `{ nome: 'Ana Souza' }`, exibir "Ana Souza"/"A". Nenhum
   "Matheus" no `body`. **Passou** — A04 esvaziou as duas linhas no HTML paralelamente.
2. **f)** `aula.html`: o `<h1 class="dash-greeting-title">Sala de Aula</h1>` sobrevive à
   hidratação e os placeholders vazios são preenchidos. **Passou**.
3. **g)** Player: `url_video: 'javascript:alert(1)'` não cria `<video>`;
   `https://cdn.exemplo.test/a.mp4` cria `<video>` com esse `src`. **Passou** — A04
   implementou `new URL()` + allowlist `http:`/`https:` (REM-22 em `aula.js`).
4. **h)** `?panel=conquistas`: com o fixture do carrossel (2 painéis, setas e indicador),
   o evento `DOMContentLoaded` deve ativar `#panel-achievements` (`aria-hidden=false`,
   primeiro painel `aria-hidden=true`, indicador contendo "Conquistas"). **Passou** após
   A03 implementar `showDashboardPanel('panel-achievements')` via `URLSearchParams`
   (REM-11 em `dashboard.js`). Antes da mudança de A03, este teste falhava exatamente
   na ativação do painel — registro mantido para rastreabilidade.

Nenhuma regra de negócio foi reproduzida nos stubs; as funções reais são chamadas e o
DOM resultante é inspecionado. O harness de fixture de aula válida evita que o listener
de `DOMContentLoaded` de `aula.js` dispare `alert()` após o término do teste.

### Tarefa 2 — REM-19, scripts utilitários

**`updateSummaries.js`**: `database.js:151-162` não possui coluna `resumo` em `aulas`.
O SQL agora grava em `descricao` — a coluna real que a tela de aula usa como fonte do
passo "Resumo" (`aula.js: aula.resumo || aula.descricao`). A leitura prévia de
`titulo, descricao` implementa a segurança anti-sobrescrita: linha já preenchida só é
alterada com `--force`; ausentes são reportadas em `ausentes`. Relatório JSON com
`modo`, `force`, `coluna`, `atualizadas`, `preservadas` e `ausentes`, seguido de
`db.close()` e `process.exit` explícitos.

**Nota importante:** `--dry-run` e `--force` **não existiam** no arquivo original —
foram implementados nesta onda (não apenas preservados), seguindo o padrão
`create_excel_matrix.py:12-27` citado no PB-13.

**`migrateUploads.js`**: nova função `isMigratedBlobUrl()` normaliza a URL com
`new URL(raw, 'http://local.invalid')` e casa
`/^\/api\/progress\/evidencias\/[^/]+\/foto\/?$/`, aceitando também URLs absolutas.
Essas referências entram em `alreadyMigrated`, e não em `missing`. A detecção de
`missing`/`unsafe`/`collisions` e o modo `--apply` permanecem intactos.

**Dry-run executado** (banco SQLite isolado em `evidencias/.tmp-rem19-db`, 7 aulas e
4 evidências de fixture; **nenhuma migração destrutiva aplicada**):

| Comando | Resultado |
|---|---|
| `updateSummaries.js --dry-run` | `atualizadas=[5,7,8,9,10,11]`, `preservadas=[6]`, `ausentes=[]`, exit 0 |
| `updateSummaries.js --dry-run --force` | `atualizadas=[5..11]`, `preservadas=[]`, exit 0 |
| `migrateUploads.js` (dry-run padrão) | `referenced=4`, `alreadyMigrated=2` (BLOB + `/uploads/`), `missing=[3]`, `unsafe=[4]`, exit 2 (contrato do script) |

Saída integral em `SCRIPTS_DRYRUN.txt`. O diretório temporário do banco está dentro de
`evidencias/` e não contém dados de produção.

### Tarefa 3 — REM-09 (devolução)

Novo teste em `diagnosticStability.test.js`: para configurações de banco de questões
**ausente** e **inválido**, um usuário com tentativa `completed` deve receber 200 com o
mesmo `attemptId`, enquanto usuário novo recebe 503 com mensagem legível e nenhuma
tentativa criada.

**Resultado: FALHA (1/1).** `diagnosticService.getForUser` (`diagnosticService.js:172`)
chama `loadQuestionBank()` antes de consultar `diagnosticos`, então o usuário com
tentativa concluída também recebe 503 (`DIAGNOSTIC_CONTENT_FILE_NOT_FOUND`). A correção
exige reordenar a leitura da tentativa em `Back/src/services/diagnosticService.js`,
que é propriedade do **A03** — **não alterei**. O teste permanece como devolução
executável.

### Validação final (logs em `ONDA3_TESTES.txt`)

| Comando | Resultado |
|---|---|
| `npm test --prefix Front` | **8/8 testes**, exit 0 (4 novos) |
| `npm test -- --silent` (Back, `NODE_ENV=test`, `JWT_SECRET=ci-test-secret`) | **6 suítes, 74/75 testes**, exit 1 — única falha: REM-09 (devolução) |
| `npm run test:coverage` (Back, mesmas envs) | **93,17% stmts / 84,48% branches / 97,43% funcs / 94,93% lines**; 8/8 arquivos instrumentados dentro dos limiares; exit 1 apenas pela falha REM-09 |
| `node --check` em `Front/public/script/*.js` + `Front/tests/*.js` | **12/12 OK** |
| `npm audit --omit=dev --audit-level=high` (raiz / Back / Front) | **0 vulnerabilidades** nos três, exit 0 |

O contador exato foi obtido com `npx jest --runInBand --silent --json --outputFile=...`;
a contagem de `--silent` pelo PowerShell não captura o resumo do reporter, por isso o
log inclui essa seção suplementar.

### Devoluções e limitações

1. **A03 — REM-09 (bloqueante funcional, não corrigido por mim):** reordenar
   `getForUser` para não exigir banco de questões quando já existe tentativa
   `completed`. Teste falhando em `diagnosticStability.test.js` com 503/200.
2. **Reordenação de A03/A04 acompanhada:** os testes e/g/h falharam quando da primeira
   execução desta onda e passaram após as mudanças paralelas; não houve ajuste de
   código alheio por mim.
3. `npm audit --omit=dev` cobre somente dependências de produção; as vulnerabilidades
   transitivas de `jsdom` (devDependency do Front, registradas na ONDA 2) continuam fora
   dessa política.
4. Dry-run não é prova de `apply`: nenhuma escrita em banco de produção foi feita.
5. A cobertura reportada inclui o teste REM-09 falhante; os limiares foram atendidos,
   mas a suíte Back não está verde até a devolução ser tratada.
