'use strict';

// PB-10: verificação REMOTA fail-closed. Nada é executado sem dupla confirmação
// explícita (flag de linha de comando + variável de ambiente), fora de CI, com
// target/staging e host allowlistados. Nenhum valor de segredo é impresso.
// O restart no Render só é cogitado com uma TERCEIRA confirmação explícita.

const crypto = require('crypto');
const path = require('path');
const { spawnSync } = require('child_process');

const backRoot = path.resolve(__dirname, '..');
const env = process.env;

const CI_KEYS = new Set([
  'CI', 'CONTINUOUS_INTEGRATION', 'JENKINS', 'JENKINS_URL', 'TF_BUILD',
  'BUILD_NUMBER', 'TEAMCITY_VERSION', 'BUILDKITE', 'CIRCLECI', 'TRAVIS',
  'BITBUCKET_BUILD_NUMBER', 'CODEBUILD_BUILD_ID', 'GITHUB_ACTIONS', 'GITLAB_CI'
]);

function ciBlockers(source) {
  const found = new Set();
  for (const key of Object.keys(source)) {
    if (/^GITHUB_/i.test(key)) found.add('GITHUB_*');
    else if (CI_KEYS.has(key)) found.add(key);
  }
  return [...found];
}

function present(name) {
  return Object.prototype.hasOwnProperty.call(env, name) && String(env[name] || '').trim().length > 0;
}

function fail(reason) {
  console.error(`[PB-10][REMOTE] BLOQUEADO: ${reason}`);
  return 1;
}

function allowlist(name) {
  return String(env[name] || '').split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
}

function remoteHost() {
  const raw = String(env.TURSO_DATABASE_URL || '');
  let parsed;
  try {
    parsed = new URL(raw);
  } catch (_) {
    return { error: 'TURSO_DATABASE_URL inválida' };
  }
  if (!['libsql:', 'https:'].includes(parsed.protocol)) {
    return { error: 'protocolo de TURSO_DATABASE_URL não allowlistado' };
  }
  if (!parsed.hostname) return { error: 'host ausente em TURSO_DATABASE_URL' };
  return { hostname: parsed.hostname.toLowerCase() };
}

function newChildReader(token, userId, praticaId) {
  return [
    "const crypto = require('crypto');",
    "const db = require('./src/config/database');",
    "const controller = require('./src/controllers/progressController');",
    'function get(sql, params) { return new Promise((resolve, reject) => db.get(sql, params, (error, row) => error ? reject(error) : resolve(row))); }',
    'db.initDatabase().then(async () => {',
    '  const token = ' + JSON.stringify(token) + ';',
    '  const headers = {};',
    '  let bytes;',
    '  const res = { set: (key, value) => { headers[String(key).toLowerCase()] = value; }, send: (payload) => { bytes = payload; } };',
    '  await new Promise((resolve, reject) => {',
    '    Promise.resolve(controller.getEvidenciaFoto({ params: { token }, user: { id: ' + JSON.stringify(userId) + ' } }, res, (error) => error ? reject(error) : resolve())).then(resolve, reject);',
    '  });',
    '  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes || []);',
    '  const progress = await get(',
    '    \'SELECT status, etapa_atual FROM progresso_pratica WHERE usuario_id = ? AND pratica_id = ?\',',
    '    [' + JSON.stringify(userId) + ', ' + JSON.stringify(praticaId) + ']',
    '  );',
    "  console.log('PB10_REMOTE_RESTART=' + JSON.stringify({",
    '    sha256: crypto.createHash(\'sha256\').update(buffer).digest(\'hex\'),',
    "    mime: headers['content-type'] || null,",
    '    size: buffer.length,',
    '    progress: progress || null',
    '  }));',
    '}).catch((error) => { console.error(error); process.exitCode = 1; });'
  ].join('\n');
}

async function callRenderRestart(serviceId) {
  if (typeof fetch !== 'function') return fail('runtime sem fetch para o restart opcional do Render');
  const response = await fetch(`https://api.render.com/v1/services/${encodeURIComponent(serviceId)}/restarts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RENDER_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: '{}'
  });
  if (!response.ok) return fail(`restart no Render recusado (status=${response.status})`);
  console.log('[PB-10][REMOTE] Restart solicitado ao Render (serviço allowlistado).');
  return 0;
}

async function main() {
  // ---- FASE 1: PORTÕES. Nenhuma biblioteca da aplicação é carregada aqui. ----
  const blockers = ciBlockers(env);
  if (blockers.length > 0) {
    return fail(`ambiente de CI detectado (${blockers.join(', ')}): execução remota proibida.`);
  }
  if (!process.argv.includes('--pb10-remote-verify')) {
    return fail('flag obrigatória --pb10-remote-verify ausente.');
  }
  if (env.PB10_REMOTE_VERIFY !== '1') {
    return fail('PB10_REMOTE_VERIFY deve ser 1.');
  }
  if (env.PB10_REMOTE_TARGET !== 'staging') {
    return fail('PB10_REMOTE_TARGET deve ser staging.');
  }
  const missing = [];
  for (const name of ['PB10_REMOTE_ALLOWED_HOST', 'TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN', 'JWT_SECRET']) {
    if (!present(name)) missing.push(name);
  }
  if (missing.length > 0) return fail(`variáveis obrigatórias ausentes: ${missing.join(', ')}.`);

  const host = remoteHost();
  if (host.error) return fail(host.error + '.');
  const allowedHosts = allowlist('PB10_REMOTE_ALLOWED_HOST');
  if (!allowedHosts.includes(host.hostname)) {
    return fail(`host de TURSO_DATABASE_URL fora da allowlist PB10_REMOTE_ALLOWED_HOST.`);
  }

  const restartRequested = env.PB10_REMOTE_ALLOW_RESTART === '1';
  if (restartRequested) {
    const missingRestart = [];
    for (const name of ['RENDER_API_KEY', 'PB10_RENDER_SERVICE_ID', 'PB10_RENDER_ALLOWED_SERVICE_IDS']) {
      if (!present(name)) missingRestart.push(name);
    }
    if (missingRestart.length > 0) return fail(`restart exige: ${missingRestart.join(', ')}.`);
    if (!allowlist('PB10_RENDER_ALLOWED_SERVICE_IDS').includes(String(env.PB10_RENDER_SERVICE_ID).trim().toLowerCase())) {
      return fail('PB10_RENDER_SERVICE_ID fora da allowlist de serviços.');
    }
  }

  // ---- FASE 2: somente agora a aplicação é carregada, em modo remoto. ----
  const request = require('supertest');
  const jwt = require('jsonwebtoken');
  process.env.NODE_ENV = 'production';
  delete process.env.DATABASE_URL;
  const app = require('../src/server');
  const db = require('../src/config/database');
  const userModel = require('../src/models/userModel');

  const get = (sql, params = []) => new Promise((resolve, reject) => db.get(sql, params, (error, row) => error ? reject(error) : resolve(row)));
  const run = (sql, params = []) => new Promise((resolve, reject) => db.run(sql, params, function(error) {
    if (error) reject(error); else resolve({ lastID: this.lastID, changes: this.changes });
  }));

  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n6sAAAAASUVORK5CYII=', 'base64');
  const diary = 'R'.repeat(120);
  const syntheticEmail = `pb10-remote-${Date.now()}-${crypto.randomUUID()}@synthetic.invalid`;
  let syntheticUserId = null;

  try {
    await db.initDatabase();
    const practice = await get('SELECT id, modulo_id FROM praticas ORDER BY id LIMIT 1');
    if (!practice) return fail('target remoto sem prática disponível para verificação.');

    const user = await userModel.create({
      nome: 'PB-10 remote synthetic',
      email: syntheticEmail,
      senha: 'hash-ficticio',
      nivel_ensino: 'Fundamental I'
    });
    syntheticUserId = user.id;
    const token = jwt.sign({ id: user.id, email: syntheticEmail }, env.JWT_SECRET);

    const upload = await request(app).post('/api/progress/pratica/finish')
      .set('Authorization', `Bearer ${token}`)
      .field('praticaId', String(practice.id))
      .field('diarioBordo', diary)
      .attach('foto', png, { filename: 'evidencia.png', contentType: 'image/png' });
    if (upload.status !== 201 || !upload.body?.dados?.fotoUrl) {
      throw new Error(`upload remoto falhou (status=${upload.status})`);
    }
    const stored = await get('SELECT foto_blob, foto_mime, foto_token FROM evidencias WHERE foto_token = ?', [
      upload.body.dados.fotoUrl.split('/evidencias/')[1].split('/foto')[0]
    ]);
    if (!stored?.foto_token) throw new Error('evidência remota não encontrada após upload');

    const expected = {
      sha256: crypto.createHash('sha256').update(png).digest('hex'),
      mime: 'image/png',
      size: png.length,
      status: 'concluido',
      etapa_atual: 100
    };

    const childEnv = { ...env, NODE_ENV: 'production' };
    delete childEnv.DATABASE_URL;
    const result = spawnSync(process.execPath, ['-e', newChildReader(stored.foto_token, user.id, practice.id)], {
      cwd: backRoot,
      env: childEnv,
      encoding: 'utf8',
      timeout: 60000
    });
    if (result.status !== 0) throw new Error('subprocesso remoto falhou ao reler a evidência');
    const line = (result.stdout || '').split(/\r?\n/).find((text) => text.startsWith('PB10_REMOTE_RESTART='));
    if (!line) throw new Error('subprocesso remoto não emitiu PB10_REMOTE_RESTART');
    const observed = JSON.parse(line.slice('PB10_REMOTE_RESTART='.length));

    const failures = [];
    if (observed.sha256 !== expected.sha256) failures.push('sha256 divergente');
    if (!String(observed.mime || '').includes(expected.mime)) failures.push('MIME divergente');
    if (observed.size !== expected.size) failures.push('tamanho divergente');
    if (observed.progress?.status !== expected.status || observed.progress?.etapa_atual !== expected.etapa_atual) {
      failures.push('progresso divergente');
    }
    if (failures.length > 0) {
      console.error('[PB-10][REMOTE] FALHA: ' + failures.join('; '));
      return 1;
    }
    console.log(`[PB-10][REMOTE] OK: sha256=${expected.sha256} mime=${expected.mime} status=${expected.status} etapa_atual=${expected.etapa_atual}`);
    console.log('PB10_REMOTE_OK=1');

    if (restartRequested) return callRenderRestart(String(env.PB10_RENDER_SERVICE_ID).trim());
    return 0;
  } catch (error) {
    console.error('[PB-10][REMOTE] ERRO: ' + (error?.message || String(error)));
    return 1;
  } finally {
    if (syntheticUserId !== null) {
      try {
        const check = await get('SELECT email FROM usuarios WHERE id = ?', [syntheticUserId]);
        if (check && check.email === syntheticEmail) await run('DELETE FROM usuarios WHERE id = ?', [syntheticUserId]);
      } catch (error) {
        console.error('[PB-10][REMOTE] ERRO no cleanup do usuário sintético: ' + (error?.message || String(error)));
      }
    }
    await new Promise((resolve) => db.close(() => resolve()));
  }
}

main().then((code) => { process.exitCode = code; }).catch((error) => {
  console.error('[PB-10][REMOTE] ERRO FATAL: ' + (error?.message || String(error)));
  process.exitCode = 1;
});
