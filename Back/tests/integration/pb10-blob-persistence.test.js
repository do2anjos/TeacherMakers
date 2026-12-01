const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const isolatedDataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pb10-blob-'));
process.env.NODE_ENV = 'test';
process.env.DATA_DIR = isolatedDataRoot;
process.env.DATABASE_URL = path.join(isolatedDataRoot, 'pb10.sqlite');
process.env.JWT_SECRET = 'pb10-blob-secret';
delete process.env.USE_TURSO;
delete process.env.TURSO_DATABASE_URL;
delete process.env.TURSO_AUTH_TOKEN;

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/server');
const db = require('../../src/config/database');
const storage = require('../../src/config/storage');
const progressService = require('../../src/services/progressService');
const userModel = require('../../src/models/userModel');

const backRoot = path.resolve(__dirname, '../..');
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n6sAAAAASUVORK5CYII=', 'base64');
const diary = 'P'.repeat(120);
let dbClosed = false;
let uploaded;

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');

function run(sql, params = []) {
  return new Promise((resolve, reject) => db.run(sql, params, function(error) {
    if (error) reject(error); else resolve({ lastID: this.lastID, changes: this.changes });
  }));
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => db.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows)));
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => db.get(sql, params, (error, row) => error ? reject(error) : resolve(row)));
}

function tokenFor(userId) {
  return jwt.sign({ id: userId, email: `pb10-${userId}@test.local` }, process.env.JWT_SECRET);
}

async function createUser(email) {
  return userModel.create({ nome: 'PB-10', email, senha: 'hash-de-teste', nivel_ensino: 'Fundamental I' });
}

beforeAll(async () => {
  await db.initDatabase();
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (1, 'Introdução', '', '#123456', 1)");
  await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (1, 1, 'maker', 'Circuito básico')");
});

afterAll(() => {
  if (!dbClosed) db.close(() => fs.rmSync(isolatedDataRoot, { recursive: true, force: true }));
  else fs.rmSync(isolatedDataRoot, { recursive: true, force: true });
});

describe('PB-10: BLOB de evidência, limites, transação e recuperação', () => {
  test('upload grava BLOB íntegro e a recuperação preserva bytes, MIME e protocolo', async () => {
    const user = await createUser('pb10-upload@test.local');
    const response = await request(app).post('/api/progress/pratica/finish')
      .set('Authorization', `Bearer ${tokenFor(user.id)}`)
      .field('praticaId', '1').field('diarioBordo', diary)
      .attach('foto', png, { filename: 'evidencia.png', contentType: 'image/png' });

    expect(response.status).toBe(201);
    const data = response.body.dados;
    expect(data.protocolo).toMatch(/^TM-E-\d+$/);
    expect(data.fotoUrl).toMatch(/^\/api\/progress\/evidencias\/[0-9a-f-]+\/foto$/);

    const stored = await get('SELECT foto_blob, foto_mime, foto_token, diario_bordo FROM evidencias WHERE id = ?', [data.evidenciaId]);
    expect(Buffer.from(stored.foto_blob).equals(png)).toBe(true);
    expect(sha256(Buffer.from(stored.foto_blob))).toBe(sha256(png));
    expect(stored.foto_mime).toBe('image/png');
    expect(stored.diario_bordo).toBe(diary);

    const foto = await request(app).get(data.fotoUrl)
      .set('Authorization', `Bearer ${tokenFor(user.id)}`)
      .buffer(true);
    expect(foto.status).toBe(200);
    expect(Buffer.from(foto.body).equals(png)).toBe(true);
    expect(foto.headers['content-type']).toMatch(/image\/png/);
    expect(foto.headers['cache-control']).toContain('private');

    uploaded = {
      userId: user.id,
      evidenciaId: data.evidenciaId,
      fotoToken: stored.foto_token,
      fotoUrl: data.fotoUrl,
      sha256: sha256(png)
    };
  });

  test('token de evidência inexistente responde 404 sem expor detalhes internos', async () => {
    const user = await createUser('pb10-token@test.local');
    const response = await request(app).get('/api/progress/evidencias/token-inexistente/foto')
      .set('Authorization', `Bearer ${tokenFor(user.id)}`)
      .buffer(true);

    expect(response.status).toBe(404);
    expect(response.body.sucesso).toBe(false);
    expect(response.text).not.toContain('getEvidenciaFoto');
  });

  test('falha ao gravar evidência reverte progresso, conquistas e BLOB na mesma transação', async () => {
    const user = await createUser('pb10-rollback@test.local');
    const originalTransaction = db.withTransaction;
    db.withTransaction = (work) => originalTransaction((tx) => work({
      ...tx,
      run: (sql, params) => sql.includes('INSERT INTO evidencias')
        ? Promise.reject(new Error('Falha injetada no armazenamento da evidência'))
        : tx.run(sql, params)
    }));

    try {
      const response = await request(app).post('/api/progress/pratica/finish')
        .set('Authorization', `Bearer ${tokenFor(user.id)}`)
        .field('praticaId', '1').field('diarioBordo', diary)
        .attach('foto', png, { filename: 'rollback.png', contentType: 'image/png' });

      expect(response.status).toBe(500);
      expect(await all('SELECT * FROM progresso_pratica WHERE usuario_id = ?', [user.id])).toHaveLength(0);
      expect(await all('SELECT e.* FROM evidencias e LEFT JOIN progresso_pratica pp ON pp.id = e.progresso_pratica_id WHERE pp.usuario_id = ?', [user.id])).toHaveLength(0);
      expect(await all('SELECT * FROM conquistas_usuario WHERE usuario_id = ?', [user.id])).toHaveLength(0);
      const sobreviventes = await all('SELECT foto_blob FROM evidencias');
      expect(sobreviventes).toHaveLength(1);
      expect(sobreviventes[0].foto_blob).toBeTruthy();
    } finally {
      db.withTransaction = originalTransaction;
    }
  });

  test('serviço rejeita buffer ausente ou acima do limite sem gravar progresso', async () => {
    const user = await createUser('pb10-limite@test.local');

    await expect(progressService.finalizarPratica(user.id, 1, diary, null)).rejects.toMatchObject({ status: 400 });
    await expect(progressService.finalizarPratica(user.id, 1, diary, {
      buffer: Buffer.alloc(storage.maxUploadBytes + 1),
      mimetype: 'image/png',
      originalname: 'grande.png'
    })).rejects.toMatchObject({ status: 413 });

    expect(await all('SELECT * FROM progresso_pratica WHERE usuario_id = ?', [user.id])).toHaveLength(0);
    expect(await all('SELECT e.* FROM evidencias e LEFT JOIN progresso_pratica pp ON pp.id = e.progresso_pratica_id WHERE pp.usuario_id = ?', [user.id])).toHaveLength(0);
  });

  test('MIME indevido no banco não transforma a foto em conteúdo ativo', async () => {
    await run('UPDATE evidencias SET foto_mime = ? WHERE id = ?', ['text/html', uploaded.evidenciaId]);
    try {
      const foto = await request(app).get(uploaded.fotoUrl)
        .set('Authorization', `Bearer ${tokenFor(uploaded.userId)}`)
        .buffer(true);

      expect(foto.status).toBe(200);
      expect(foto.headers['content-type']).toMatch(/application\/octet-stream/);
      expect(foto.headers['x-content-type-options']).toBe('nosniff');
      expect(Buffer.from(foto.body).equals(png)).toBe(true);
    } finally {
      await run('UPDATE evidencias SET foto_mime = ? WHERE id = ?', ['image/png', uploaded.evidenciaId]);
    }
  });

  test('limite de upload é validado na inicialização do módulo de storage', () => {
    const original = process.env.UPLOAD_MAX_BYTES;
    try {
      process.env.UPLOAD_MAX_BYTES = '2048';
      jest.isolateModules(() => {
        const freshStorage = require('../../src/config/storage');
        expect(freshStorage.maxUploadBytes).toBe(2048);
      });

      process.env.UPLOAD_MAX_BYTES = 'nao-e-inteiro';
      expect(() => jest.isolateModules(() => require('../../src/config/storage'))).toThrow(/UPLOAD_MAX_BYTES/);
    } finally {
      if (original === undefined) delete process.env.UPLOAD_MAX_BYTES;
      else process.env.UPLOAD_MAX_BYTES = original;
    }
  });

  test('transação em DATABASE_URL=:memory: usa a conexão com schema (commit e rollback)', async () => {
    const originalDatabaseUrl = process.env.DATABASE_URL;
    try {
      process.env.DATABASE_URL = ':memory:';
      let memoryDb;
      jest.isolateModules(() => { memoryDb = require('../../src/config/database'); });
      await memoryDb.initDatabase();

      await memoryDb.withTransaction(async (tx) => {
        await tx.run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (99, 'Memoria', '', '#000000', 99)");
      });
      const committed = await new Promise((resolve, reject) => memoryDb.get('SELECT id FROM modulos WHERE id = ?', [99], (error, row) => error ? reject(error) : resolve(row)));
      expect(committed).toMatchObject({ id: 99 });

      await expect(memoryDb.withTransaction(async (tx) => {
        await tx.run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (100, 'Rollback', '', '#000000', 100)");
        throw new Error('falha planejada na transacao');
      })).rejects.toThrow('falha planejada na transacao');
      const rolledBack = await new Promise((resolve, reject) => memoryDb.get('SELECT id FROM modulos WHERE id = ?', [100], (error, row) => error ? reject(error) : resolve(row)));
      expect(rolledBack).toBeUndefined();

      await new Promise((resolve) => memoryDb.close(resolve));
    } finally {
      if (originalDatabaseUrl === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = originalDatabaseUrl;
    }
  });

  test('EVIDÊNCIA LOCAL (não remoto): novo processo relê o mesmo SQLite e devolve os mesmos bytes', async () => {
    expect(uploaded).toBeDefined();
    // Fecha a conexão do processo de teste antes de iniciar um novo processo:
    // isto é um restart LOCAL do módulo/processo, não um restart em produção.
    await new Promise((resolve) => db.close(resolve));
    dbClosed = true;

    const script = `
      const crypto = require('crypto');
      const db = require('./src/config/database');
      const controller = require('./src/controllers/progressController');
      db.initDatabase().then(async () => {
        const token = ${JSON.stringify(uploaded.fotoToken)};
        const userId = ${uploaded.userId};
        const progress = await new Promise((resolve, reject) => db.get(
          'SELECT status, etapa_atual FROM progresso_pratica WHERE usuario_id = ? AND pratica_id = 1',
          [userId], (error, row) => error ? reject(error) : resolve(row)
        ));
        const headers = {};
        let payload;
        const res = {
          set: (key, value) => { headers[key] = value; },
          send: (bytes) => { payload = bytes; }
        };
        await controller.getEvidenciaFoto({ params: { token }, user: { id: userId } }, res, (error) => { throw error; });
        console.log('PB10_RESTART=' + JSON.stringify({
          sha256: crypto.createHash('sha256').update(payload).digest('hex'),
          contentType: headers['Content-Type'],
          size: payload.length,
          progress: progress || null
        }));
      }).catch((error) => { console.error(error); process.exitCode = 1; });
    `;
    const result = spawnSync(process.execPath, ['-e', script], {
      cwd: backRoot,
      env: { ...process.env },
      encoding: 'utf8',
      timeout: 30000
    });

    expect(result.status).toBe(0);
    const linha = result.stdout.split(/\r?\n/).find((texto) => texto.startsWith('PB10_RESTART='));
    expect(linha).toBeDefined();
    const restart = JSON.parse(linha.slice('PB10_RESTART='.length));
    expect(restart.sha256).toBe(uploaded.sha256);
    expect(restart.size).toBe(png.length);
    expect(restart.contentType).toMatch(/image\/png/);
    expect(restart.progress).toMatchObject({ status: 'concluido', etapa_atual: 100 });
  });
});
