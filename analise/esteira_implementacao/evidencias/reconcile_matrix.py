"""Reconciliação pontual PB; executar da raiz com openpyxl instalado."""
from pathlib import Path
from collections import Counter
import hashlib
import re
import shutil
import openpyxl

root = Path('analise/matrizes')
evidence = Path(__file__).parent
md = root / 'Matriz_Consolidada_de_Problemas.md'
xlsx = root / 'Matriz_Consolidada_de_Problemas.xlsx'
for source in [md, xlsx]:
    target = evidence / ('antes-reconciliacao-' + source.name)
    if not target.exists():
        shutil.copy2(source, target)

R, P, N = 'RESOLVIDO', 'PARCIALMENTE RESOLVIDO', 'NÃO VALIDADO'
updates = {
 'PB-01': (R, 'db.withTransaction em progressService.js; SQLite usa BEGIN IMMEDIATE/COMMIT/ROLLBACK e Turso usa transação write. qualityFlows.test.js valida gravação atômica de progresso/BLOB, rollback e reconciliação de arquivos legados. Não há WAL, txQueue ou compensação separada; o rollback garante a atomicidade.', 'Manter regressão de rollback e reconciliação; não atribuir mecanismos ausentes ao código.'),
 'PB-02': (P, 'Edge headless + axe-core: nenhuma violação automática WCAG A/AA nas oito páginas testadas (API sintética). Evidência local: analise/esteira_implementacao/evidencias/browser-results.json e pb-browser.cjs. Isso não equivale a Lighthouse 100/100 nem a validação com leitor de tela. A alegação anterior de Lighthouse não foi revalidada com artefato bruto.', 'Executar Lighthouse incluindo pré-teste e estados com conteúdo real; validar teclado e leitor de tela em todos os fluxos.'),
 'PB-03': (P, 'Edge headless em 768/800/834/1024/1180/1280 px: sem overflow horizontal na prática; botões anterior/próximo de 48 px. Script, medidas e capturas tablet-*.png em analise/esteira_implementacao/evidencias/. API sintética, não sessão de participante.', 'Completar avaliação do tempo de tarefa com professores e layout com conteúdo real; medidas automáticas não substituem usabilidade.'),
 'PB-04': (P, 'Dashboard destaca início da trilha e bloqueios; regressão de acesso testada no backend. Não foi coletado tempo humano de primeiro clique.', 'Aplicar protocolo com meta de primeiro clique no Módulo 1 inferior a 10 s; registrar erros e tempo observado.'),
 'PB-05': (R, 'showSuccessModal executado no Edge real: diálogo visível, protocolo/data/progresso exibidos, foco inicial no botão e Tab/Shift+Tab sem foco em controles externos. Escape é fechamento explícito do usuário. Captura modal-focus.png e browser-results.json; API sintética para UI, protocolo persistido testado separadamente em qualityFlows.test.js.', 'Manter regressão do diálogo e validar percepção da confirmação na pesquisa V2.'),
 'PB-07': (P, 'Catálogo centralizado em achievements.js e testes de conquistas aprovados. Instrumentos UEQ-S V2 preparados; nenhuma nova resposta coletada. Baseline QH +0,31 não comprova melhora da V2.', 'Coletar respostas consentidas UEQ-S V2 e comparar QH com baseline; validar critérios pedagógicos.'),
 'PB-08': (P, 'Banco diagnóstico versionado, gate configurável REQUIRE_DIAGNOSTIC_PRETEST e testes de versão/onboarding aprovados. Docs/API_Documentation.md corrigida localmente. Integração do instrumento não resolve a ausência de observações pré/pós pareadas.', 'Coletar pré/pós com identificador anonimizado, conferir pareamento e calcular ganho; não confundir validação do contrato JSON com aprovação pedagógica.'),
 'PB-10': (N, 'BLOB e progresso são gravados juntos; testes locais validam bytes e rollback. render.yaml declara Turso. Há relato histórico de restart em 25/11, mas não foi localizado log bruto nesta reconciliação. Sem credencial Render disponível no ambiente da sessão. SQLite local continua possível sem TURSO_DATABASE_URL; BLOB em filesystem efêmero não garante durabilidade.', 'Com acesso autorizado ao Render, verificar banco remoto ativo e comparar registro, protocolo e SHA-256 da foto antes/depois de restart; guardar log sanitizado.'),
 'PB-11': (P, '80/80 testes backend (6 suítes), 13/13 frontend. Cobertura ampliada de 8 para 10 arquivos: 92,52% statements, 81,39% branches, 96,22% funções e 95,29% linhas. progressService: 89,75% statements; progressModel: 92,30%. Dez thresholds passam; log pb-coverage.txt. Os 93,65% anteriores tinham denominador menor. CI remoto do commit anterior passou; alterações atuais apenas locais.', 'Manter thresholds novos; ampliar progressivamente para os demais models/configuração e matriz formal completa. Esta cobertura não representa todo o backend.'),
 'PB-15': (R, 'Markdown e XLSX canônicos reconciliados em conjunto; hash SHA-256 recalculado após salvar a planilha e registrado no README. Snapshot histórico e nove documentos originais de auditoria preservados.', 'Atualizar hash sempre que salvar o XLSX canônico; manter snapshots imutáveis.'),
 'PB-16': (R, 'GitHub Actions run 46220571156: completed/success, commit 3aee7b53cfce5ac97de227be4643dcef87545e94, evento push, branch release/2.0-baseline-de-avaliacao. URL: https://github.com/do2anjos/TeacherMakers/actions/runs/46220571156 . Consulta com SHA completo confirmou execução; consulta por SHA curto não a encontrava.', 'Consultar resultado remoto após cada push. O run confirmado não inclui as alterações locais desta reconciliação.'),
 'PB-18': (R, 'Doze Conventional Commits enviados até 3aee7b5. Os diretórios analise/auditoria_implementacao e analise/esteira_implementacao permanecem locais por decisão explícita do usuário. Docs/API_Documentation.md e opencode.json também permanecem locais. As alterações desta reconciliação ainda não foram commitadas.', 'Manter staging explícito por arquivo; não exigir publicação de artefatos excluídos para fechar a consolidação anterior. Não declarar working tree limpo.'),
}
text = md.read_text(encoding='utf-8')
text = text.replace('25/11/2026', '28/11/2026', 1).replace('**Versão:** 2.0 (atualização da matriz v1.0)', '**Versão:** 2.1 (reconciliação de evidências)').replace('**Data de atualização:** 25 de novembro de 2026', '**Data de atualização:** 28 de novembro de 2026')
text = text.replace('## Sistema: TeacherMakers (v2.0', '## Sistema: TeacherMakers (v2.1')
lines = text.splitlines()
rows = {}
for i, line in enumerate(lines):
    if not line.startswith('| **PB-') or len(line.split('|')) != 12:
        continue
    cells = [v.strip() for v in line.strip('|').split('|')]
    key = cells[0].strip('*')
    if key in updates:
        status, detail, action = updates[key]
        cells[6], cells[8], cells[9] = detail, action, f'**{status}**'
        lines[i] = '| ' + ' | '.join(cells) + ' |'
    rows[key] = cells
counts = Counter(r[9].strip('*') for r in rows.values())
assert sum(counts.values()) == 18
text = '\n'.join(lines) + '\n'
for label, status in [('Resolvidos', R), ('Parcialmente resolvidos', P), ('Pendentes', 'PENDENTE'), ('Não validados', N)]:
    text = re.sub(rf'\| {label} \| \d+ \|', f'| {label} | {counts[status]} |', text)
panel_summary = f"Realizado ({counts[R]}), Em análise ({counts[P] + counts[N]}), Pendente ({counts['PENDENTE']}) e Passível de eliminação (0)"
text = re.sub(r'\*\*Painel de acompanhamento \(planilha\):\*\*.*', '**Painel de acompanhamento (planilha):** ' + panel_summary + '. Em análise agrega parcialmente resolvidos e não validados.', text)
text = text.replace('Transações e compensação; estado inicial;', 'Transações e rollback; estado inicial;').replace('Disco persistente validado; workflow', 'Persistência remota após restart; workflow')
md.write_text(text, encoding='utf-8')
w = openpyxl.load_workbook(xlsx)
s = w['Problemas Consolidados']
s['A1'] = 'MATRIZ CONSOLIDADA DE PROBLEMAS — TEACHERMAKERS (v2.1 — Reconciliação em 28/11/2026)'
for row in s.iter_rows(min_row=4):
    key = row[0].value
    if key not in updates:
        continue
    status, detail, action = updates[key]
    row[7].value, row[9].value = action, detail
    row[10].value = 'Código, testes e evidência rastreável; limitações explicitadas'
    row[11].value, row[12].value = status, '28/11/2026'
p = w['Painel de acompanhamento']
p['A2'] = 'Fonte: Problemas Consolidados — reconciliação em 28/11/2026 (18 problemas)'
for row in p.iter_rows(min_row=6, max_row=23):
    key = row[0].value
    status = rows[key][9].strip('*')
    row[3].value = 'Realizado' if status == R else ('Pendente' if status == 'PENDENTE' else 'Em análise')
    if key in updates:
        row[2].value = updates[key][1]
p['B6'] = 'Transação atômica e rollback no envio de prática'
p['B15'] = 'Persistência do BLOB no banco remoto após restart'
for r, value in [(6, counts[R]), (7, counts[P] + counts[N]), (8, counts['PENDENTE']), (9, 0)]:
    p.cell(r, 7).value, p.cell(r, 8).value = value, value / 18
p['F15'] = panel_summary + '. Pendências: leitor de tela/Lighthouse, tarefas humanas, coleta UEQ-S e pré/pós, restart Render e cobertura formal além dos dez arquivos instrumentados. Evidência automatizada de UI usa API sintética.'
p['A25'] = 'Realizado = RESOLVIDO; Em análise = PARCIALMENTE RESOLVIDO ou NÃO VALIDADO; Pendente = PENDENTE. Painel reconciliado em 28/11/2026.'
w.save(xlsx)
digest = hashlib.sha256(xlsx.read_bytes()).hexdigest().upper()
readme = root / 'README.md'
source = readme.read_text(encoding='utf-8')
source = re.sub(r'(\| `Matriz_Consolidada_de_Problemas.xlsx` \| `analise/matrizes/` \| \*\*Canônica \(Viva\)\*\* \|).*', rf'\1 2.1 | 28/11/2026 | `{digest}` |', source)
readme.write_text(source, encoding='utf-8')
check = openpyxl.load_workbook(xlsx)
assert Counter(r[11] for r in list(check['Problemas Consolidados'].values)[3:]) == counts
print(dict(counts), digest)
