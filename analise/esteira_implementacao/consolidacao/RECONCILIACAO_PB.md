# Reconciliação PB — 28/11/2026

Esta revisão substitui os status do comparativo anterior; os relatórios anteriores permanecem como snapshots. Fonte atual: `analise/matrizes/Matriz_Consolidada_de_Problemas.xlsx` e espelho Markdown, versão 2.1.

- **10 resolvidos:** PB-01, 05, 06, 12, 13, 14, 15, 16, 17, 18.
- **6 parciais:** PB-02, 03, 04, 07, 08, 11.
- **1 pendente:** PB-09.
- **1 não validado:** PB-10.

## Evidência nova

Em `../evidencias/`:

- `pb-coverage.txt`: 80 testes backend, seis suítes; 92,52% statements, dez arquivos e dez thresholds aprovados. Os dois novos testes verificam persistência, atualização, isolamento, rejeição de violações de integridade e bloqueio de conclusão sem quiz. Frontend: `npm test --prefix Front`, 13 aprovados.
- `github-run-46220571156.json`: CI completed/success para SHA completo `3aee7b53cfce5ac97de227be4643dcef87545e94`. O timestamp UTC do GitHub é preservado no JSON. Não abrange os novos testes locais.
- `pb-browser.cjs`, `browser-results.json`: Edge headless, API explicitamente sintética, axe WCAG A/AA em oito páginas sem violações automáticas detectadas. Resultados `incomplete` estão preservados e exigem revisão humana.
- `tablet-*.png`: prática na etapa de diário em seis larguras, sem overflow horizontal, diário com 100 px de altura e botões de 48 px.
- `modal-focus.png`: modal nativo, protocolo/data visíveis, foco inicial no botão, Tab/Shift+Tab sem controles externos focados; Escape fecha por ação explícita.
- `antes-reconciliacao-*`: cópias da matriz anterior para rastreabilidade. Os nove documentos originais de auditoria não foram editados.

## Pendências e critério de fechamento

| PB | Próxima evidência necessária |
| --- | --- |
| 02 | Lighthouse com pré-teste e estados reais; navegação completa e leitor de tela. Axe não comprova conformidade integral. |
| 03–04 | Sessões com professores: tempo de tarefa e primeiro clique <10 s, conforme protocolo existente. |
| 07–09 | Respostas UEQ-S V2, pré/pós pareados e N≥8 sessões consentidas/anonimizadas. Não há participantes novos nesta execução. |
| 10 | Acesso autorizado ao Render: confirmar Turso ativo, registrar hash/bytes da foto e progresso antes/depois de restart. Nenhuma variável de credencial Render estava disponível na sessão; nenhuma operação de produção executada. |
| 11 | Expandir da cobertura dos dez arquivos críticos para a matriz formal completa, incluindo demais models e configuração. Não representar cobertura seletiva como cobertura integral. |

## Governança

Código anterior consolidado em 12 commits e push; PB-18 não exige publicar diretórios excluídos. Alterações desta revisão continuam locais. Não houve commit ou push novo. Staging futuro deve usar arquivos explícitos e respeitar a exclusão de `analise/auditoria_implementacao/` e `analise/esteira_implementacao/`.

Para repetir o browser: instalar `playwright-core` e `@axe-core/playwright` em diretório temporário, apontar `NODE_PATH` para seu `node_modules` e executar `node analise/esteira_implementacao/evidencias/pb-browser.cjs` da raiz. Usa o Edge instalado e servidor local temporário; não acessa banco de produção.
