// Requer playwright-core e @axe-core/playwright via NODE_PATH; usa Edge instalado.
// API sintética: valida UI real, não integração de produção ou pesquisa humana.
const { chromium } = require('playwright-core');
const { AxeBuilder } = require('@axe-core/playwright');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const root = path.resolve('Front/public');
const output = __dirname;
const server = http.createServer((req, res) => {
  const file = path.join(root, new URL(req.url, 'http://localhost').pathname);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end();
    res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' })[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const results = { browser: browser.version(), api: 'synthetic fixtures', accessibility: [], tablets: [] };
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('tm_token', 'fixture');
      localStorage.setItem('tm_user', JSON.stringify({ nome: 'Conta Sintética', onboarding_concluido: true }));
    });
    await page.route('**/api/**', route => {
      const url = route.request().url();
      let dados = [];
      if (url.includes('/praticas/')) dados = { id: 1, titulo: 'Prática de validação', modulo_titulo: 'Introdução', etapas: [{ titulo: 'Montagem', texto_instrucao: 'Monte a atividade.' }] };
      if (url.includes('/aulas/')) dados = { id: 1, titulo: 'Aula de validação', modulo_titulo: 'Introdução', descricao: 'Conteúdo sintético' };
      return route.fulfill({ json: { sucesso: true, dados } });
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const file of ['index.html', 'Login.html', 'Cadastro.html', 'home.html', 'aula.html?id=1', 'praticas.html?id=1', 'certificado.html', '404.html']) {
      await page.goto(`${base}/${file}`, { waitUntil: 'networkidle' });
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      results.accessibility.push({ page: file, violations: axe.violations, incomplete: axe.incomplete });
    }
    await page.goto(`${base}/praticas.html?id=1`, { waitUntil: 'networkidle' });
    await page.locator('#btn-next').click();
    await page.locator('#diario-bordo').waitFor({ state: 'visible' });
    for (const width of [768, 800, 834, 1024, 1180, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const measure = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
        diary: (() => { const r = document.getElementById('diario-bordo').getBoundingClientRect(); return { left: r.left, right: r.right, height: r.height }; })(),
        buttons: ['btn-next', 'btn-prev'].map(id => ({ id, height: document.getElementById(id).getBoundingClientRect().height })) }));
      results.tablets.push(measure);
      await page.screenshot({ path: path.join(output, `tablet-${width}.png`), fullPage: true });
      assert.ok(measure.scrollWidth <= width, `horizontal overflow ${width}`);
      assert.ok(measure.diary.left >= 0 && measure.diary.right <= width && measure.diary.height >= 100);
      assert.ok(measure.buttons.every(b => b.height >= 48), `touch target ${width}`);
    }
    await page.evaluate(() => showSuccessModal({ protocolo: 'TM-E-FIXTURE', dataEnvio: '2026-11-28T12:00:00Z', progressoModulo: { percentual: 100 } }, document.getElementById('btn-next')));
    assert.ok(await page.locator('dialog[open]').isVisible());
    assert.ok(await page.evaluate(() => document.querySelector('dialog').contains(document.activeElement)));
    for (const key of ['Tab', 'Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);
      // Chromium pode focar o viewport entre ciclos; nenhum controle externo pode receber foco.
      assert.ok(await page.evaluate(() => document.activeElement === document.body || document.querySelector('dialog').contains(document.activeElement)));
    }
    await page.screenshot({ path: path.join(output, 'modal-focus.png') });
    results.modal = { visible: true, protocol: await page.locator('dialog').innerText(), keyboardContained: true };
    await page.keyboard.press('Escape');
    results.modal.openAfterEscape = await page.locator('dialog[open]').count();
    fs.writeFileSync(path.join(output, 'browser-results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify({ violations: results.accessibility.map(a => [a.page, a.violations.map(v => v.id)]), tablets: results.tablets, modal: results.modal }, null, 2));
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
