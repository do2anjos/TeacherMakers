'use strict';

// PB-10: verificação LOCAL de restart. Grava uma evidência como BLOB em um
// SQLite isolado (tmp), encerra o processo e, em um NOVO processo, relê o BLOB
// e compara sha256, MIME e progresso. Nenhuma rede/credencial real é usada.

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const backRoot = path.resolve(__dirname, '..');
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pb10-local-restart-'));

process.env.NODE_ENV = 'test';
process.env.DATA_DIR = dataRoot;
process.env.DATABASE_URL = path.join(dataRoot, 'pb10-local.sqlite');
process.env.JWT_SECRET = 'pb10-local-fake-secret';
// Impede que configuração externa transforme este check local em remoto.
for (const key of [
  'USE_TURSO', 'TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN',
  'REQUIRE_DIAGNOSTIC_PRETEST', 'DIAGNOSTIC_QUESTIONS_FILE',
  'UPLOAD_MAX_BYTES', 'PB10_REMOTE_VERIFY', 'PB10_REMOTE_ALLOW_RESTART'
]) delete process.env[key];

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n6sAAAAASUVORK5CYII=', 'base64');
const diary = 'P'.repeat(120);

function removeTmpDir() {
  // No Windows o descritor do SQLite pode levar alguns milissegundos para ser
  // liberado após close(); retries curtos evitam EPERM na limpeza.
  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      fs.rmSync(dataRoot, { recursive: true, force: true });
      return;
    } catch (error) {
      if (error?.code !== 'EPERM' && error?.code !== 'EBUSY') throw error;
      if (attempt === 7) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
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
    "  console.log('PB10_LOCAL_RESTART=' + JSON.stringify({",
    '    sha256: crypto.createHash(\'sha256\').update(buffer).digest(\'hex\'),',
    "    mime: headers['content-type'] || null,",
    '    size: buffer.length,',
    '    progress: progress || null',
    '  }));',
    '}).catch((error) => { console.error(error); process.exitCode = 1; });'
  ].join('\n');
}

async function main() {
  let dbRef = null;
  let closed = false;
  try {
    // O módulo de banco é carregado primeiro: mesmo se outro módulo falhar
    // ao carregar, a conexão aberta precisa ser fechada no finally.
    const db = require('../src/config/database');
    dbRef = db;
    const request = require('supertest');
    const jwt = require('jsonwebtoken');
    const app = require('../src/server');
    const userModel = require('../src/models/userModel');

    const run = (sql, params = []) => new Promise((resolve, reject) => db.run(sql, params, function(error) {
      if (error) reject(error); else resolve({ lastID: this.lastID, changes: this.changes });
    }));
    const get = (sql, params = []) => new Promise((resolve, reject) => db.get(sql, params, (error, row) => error ? reject(error) : resolve(row)));

    await db.initDatabase();
    await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (1, 'Introdução PB-10', '', '#123456', 1)");
    await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (1, 1, 'maker', 'Circuito PB-10')");
    const user = await userModel.create({
      nome: 'PB-10 local synthetic',
      email: `pb10-local-${crypto.randomUUID()}@synthetic.invalid`,
      senha: 'hash-ficticio',
      nivel_ensino: 'Fundamental I'
    });
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET);

    const upload = await request(app).post('/api/progress/pratica/finish')
      .set('Authorization', `Bearer ${token}`)
      .field('praticaId', '1')
      .field('diarioBordo', diary)
      .attach('foto', png, { filename: 'evidencia.png', contentType: 'image/png' });

    if (upload.status !== 201 || !upload.body?.dados?.fotoUrl) {
      throw new Error(`upload local falhou (status=${upload.status})`);
    }
    const data = upload.body.dados;
    const stored = await get('SELECT foto_blob, foto_mime, foto_token FROM evidencias WHERE id = ?', [data.evidenciaId]);
    if (!stored?.foto_token) throw new Error('token de evidência não encontrado após upload');

    const expected = {
      sha256: sha256(png),
      mime: 'image/png',
      size: png.length,
      status: 'concluido',
      etapa_atual: 100
    };

    // "Restart" LOCAL: fecha a conexão e deixa um processo totalmente novo
    // reabrir o mesmo arquivo e reler o BLOB persistido.
    await new Promise((resolve) => db.close(() => resolve()));
    closed = true;

    const result = spawnSync(process.execPath, ['-e', newChildReader(stored.foto_token, user.id, 1)], {
      cwd: backRoot,
      env: { ...process.env },
      encoding: 'utf8',
      timeout: 30000
    });
    if (result.status !== 0) {
      throw new Error(`subprocesso de restart falhou: ${(result.stderr || '').trim().slice(0, 300)}`);
    }
    const line = (result.stdout || '').split(/\r?\n/).find((text) => text.startsWith('PB10_LOCAL_RESTART='));
    if (!line) throw new Error('subprocesso de restart não emitiu PB10_LOCAL_RESTART');
    const observed = JSON.parse(line.slice('PB10_LOCAL_RESTART='.length));

    const failures = [];
    if (observed.sha256 !== expected.sha256) failures.push('sha256 divergente');
    if (!String(observed.mime || '').includes(expected.mime)) failures.push('MIME divergente');
    if (observed.size !== expected.size) failures.push('tamanho divergente');
    if (observed.progress?.status !== expected.status || observed.progress?.etapa_atual !== expected.etapa_atual) {
      failures.push('progresso divergente');
    }

    if (failures.length > 0) {
      console.error('[PB-10][LOCAL] FALHA: ' + failures.join('; '));
      return 1;
    }
    console.log(`[PB-10][LOCAL] OK restart local: sha256=${expected.sha256} mime=${expected.mime} status=${expected.status} etapa_atual=${expected.etapa_atual}`);
    console.log('PB10_LOCAL_OK=1');
    return 0;
  } catch (error) {
    console.error('[PB-10][LOCAL] ERRO: ' + (error?.message || String(error)));
    return 1;
  } finally {
    if (dbRef && !closed) await new Promise((resolve) => dbRef.close(() => resolve()));
    removeTmpDir();
  }
}

main().then((code) => { process.exitCode = code; }).catch((error) => {
  console.error('[PB-10][LOCAL] ERRO FATAL: ' + (error?.message || String(error)));
  process.exitCode = 1;
});
