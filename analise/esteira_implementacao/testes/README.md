# Inventário de testes da esteira

Os testes executáveis não foram duplicados neste diretório — eles permanecem nas suítes canônicas do repositório, para evitar divergência de fonte. Este arquivo apenas localiza e descreve o que foi executado na esteira.

## Backend (`Back/tests/integration/`)

| Arquivo | Testes | Foco |
|---|---:|---|
| `authFlows.test.js` | 18 | cadastro/login, 503 sem `JWT_SECRET`, token órfão 401, gate do onboarding, `code` no erro, Swagger |
| `contentFlows.test.js` | 16 | módulos com gate, 403, projeção sem `correta`, práticas |
| `qualityFlows.test.js` | 19 | prática transacional, BLOB, conquistas, certificado (emissão/consulta/2ª/paralelas), erros do controller |
| `diagnosticConfig.test.js` | 10 | contrato do banco de questões, versão, configuração |
| `diagnosticStability.test.js` | 10 | estabilidade, mensagens seguras, REM-09, 409 de versão |
| `achievementsCatalog.test.js` | 5 | catálogo de 4 emblemas |

**Total: 78 testes, 6 suítes.** Comando: `cd Back; $env:NODE_ENV='test'; $env:JWT_SECRET='ci-test-secret'; npm test -- --silent` e `npm run test:coverage`.

## Frontend (`Front/tests/dom.test.js`)

13 testes (`node:test` + jsdom) carregando os scripts reais de `Front/public/script/` com DOM real: escape anti-XSS (`a–d`, `i–j`), preservação do `<h1>` da aula, hidratação de identidade, player com allowlist de URL, `?panel=conquistas`, emissão de certificado, hambúrguer da sidebar (`k`: abertura/fechamento, ícone 3 barras → X, `aria-expanded`, Escape), overlay sem tinta cinza (`l`) e sidebar com exatamente Jornada, Conquistas e Certificado (`m`). Stubs limitados a infraestrutura (`fetch`, `URL`, `localStorage`, `alert`), nunca a regras de negócio.

Comando: `npm test --prefix Front`.

## Evidências consolidadas

`../evidencias/BASELINE_TESTES.txt`, `ONDA2_TESTES.txt`, `ONDA3_TESTES.txt`, `ONDA3_CORRECAO.txt`, `CORRECAO_FINAL.txt`, `VALIDACAO_FINAL.txt`, `BLUEPRINT_CHECK.txt`, `SCRIPTS_DRYRUN.txt`, `AUDITORIA_DEPENDENCIAS.txt`.

## Não executado (sem artefato)

Lighthouse, contraste calculado, leitor de tela, teclado em navegador real, deploy/cold restart no Render, check-run remoto do novo workflow e sessões de participantes V2. Não há dados inventados para estes itens.
