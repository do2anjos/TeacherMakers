const fs = require('fs');
const os = require('os');
const path = require('path');

// Registros sintéticos deste arquivo: apenas emails @pb10.test.local e um
// banco SQLite isolado em diretório temporário. Nenhum dado real é lido.
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pb10-evidence-integrity-'));
process.env.NODE_ENV = 'test';
process.env.DATA_DIR = dataRoot;
process.env.DATABASE_URL = path.join(dataRoot, 'pb10-evidence.sqlite');
process.env.JWT_SECRET = 'pb10-evidence-secret';
delete process.env.REQUIRE_DIAGNOSTIC_PRETEST;
delete process.env.USE_TURSO;
delete process.env.TURSO_DATABASE_URL;
delete process.env.TURSO_AUTH_TOKEN;

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/server');
const db = require('../../src/config/database');
const userModel = require('../../src/models/userModel');
const progressService = require('../../src/services/progressService');
const progressController = require('../../src/controllers/progressController');
const logger = require('../../src/config/logger');
const migration = require('../../src/migrations/006_evidencia_idempotente');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n6sAAAAASUVORK5CYII=', 'base64');
const diary = 'P'.repeat(120);
const INDEX_NAME = 'uq_evidencias_progresso_pratica';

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

function getIndex(executor = null) {
  const sql = "SELECT name FROM sqlite_master WHERE type = 'index' AND name = ?";
  if (executor) return executor.get(sql, [INDEX_NAME]);
  return get(sql, [INDEX_NAME]);
}

async function createUser(email) {
  return userModel.create({
    nome: 'Conta sintética PB-10',
    email,
    senha: 'hash-de-teste',
    nivel_ensino: 'Fundamental I'
  });
}

function authFor(userId) {
  return `Bearer ${jwt.sign({ id: userId, email: `pb10-${userId}@test.local` }, process.env.JWT_SECRET)}`;
}

function submit(userId, filename = 'evidencia.png', mime = 'image/png') {
  return request(app).post('/api/progress/pratica/finish')
    .set('Authorization', authFor(userId))
    .field('praticaId', '1').field('diarioBordo', diary)
    .attach('foto', png, { filename, contentType: mime });
}

beforeAll(async () => {
  await db.initDatabase();
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (1, 'Introdução', '', '#123456', 1)");
  await run("INSERT INTO aulas (id, modulo_id, titulo, tipo, ordem) VALUES (1, 1, 'Aula sintética', 'video', 1)");
  await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (1, 1, 'maker', 'Prática sintética')");
});

afterEach(() => jest.restoreAllMocks());

afterAll(async () => {
  await new Promise((resolve) => db.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
});

describe('PB-10: integridade e segurança da evidência', () => {
  test('migration 006 cria índice UNIQUE sem duplicatas e é idempotente', async () => {
    expect(await getIndex()).toMatchObject({ name: INDEX_NAME });

    await db.withTransaction(async (tx) => {
      await tx.run(`DROP INDEX IF EXISTS ${INDEX_NAME}`);
      await migration.up(tx);
    });
    expect(await getIndex()).toMatchObject({ name: INDEX_NAME });
  });

  test('migration 006 não aplica índice destrutivo quando há duplicatas e registra aviso', async () => {
    const user = await createUser('migracao-duplicata@pb10.test.local');
    const saved = await progressService.finalizarPratica(user.id, 1, diary, {
      buffer: png, mimetype: 'image/png', originalname: 'foto.png'
    });
    const progresso = await get('SELECT id FROM progresso_pratica WHERE usuario_id = ? AND pratica_id = 1', [user.id]);

    const warnSpy = jest.spyOn(logger, 'warn').mockImplementation(() => {});
    try {
      await expect(db.withTransaction(async (tx) => {
        await tx.run(`DROP INDEX IF EXISTS ${INDEX_NAME}`);
        await tx.run(`
          INSERT INTO evidencias (progresso_pratica_id, diario_bordo, foto_url, foto_blob, foto_mime, foto_token)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [progresso.id, diary, '/api/progress/evidencias/duplicata/foto', png, 'image/png', 'duplicata']);

        await migration.up(tx);
        expect(await getIndex(tx)).toBeUndefined();
        const linhas = await tx.all('SELECT COUNT(*) AS total FROM evidencias WHERE progresso_pratica_id = ?', [progresso.id]);
        expect(linhas[0].total).toBe(2);
        expect(await tx.get('SELECT foto_blob FROM evidencias WHERE id = ?', [saved.evidenciaId])).toBeTruthy();
        throw new Error('rollback da fixture de duplicatas');
      })).rejects.toThrow('rollback da fixture de duplicatas');

      expect(warnSpy).toHaveBeenCalled();
      expect(String(warnSpy.mock.calls[0][0])).toMatch(/não aplicado/i);
    } finally {
      warnSpy.mockRestore();
    }

    // O rollback da transação restaura o índice e remove a duplicata artificial.
    expect(await getIndex()).toMatchObject({ name: INDEX_NAME });
    const restantes = await all('SELECT id FROM evidencias WHERE progresso_pratica_id = ?', [progresso.id]);
    expect(restantes).toHaveLength(1);
  });

  test('isolamento entre usuários: usuário B recebe 404 e não recebe a foto de A', async () => {
    const userA = await createUser('isolamento-a@pb10.test.local');
    const userB = await createUser('isolamento-b@pb10.test.local');

    const enviado = await submit(userA.id);
    expect(enviado.status).toBe(201);
    const dados = enviado.body.dados;
    const token = (await get('SELECT foto_token FROM evidencias WHERE id = ?', [dados.evidenciaId])).foto_token;

    const consultas = [];
    const originalGet = db.get.bind(db);
    const getSpy = jest.spyOn(db, 'get').mockImplementation((sql, params, callback) => {
      if (typeof params === 'function') { callback = params; params = []; }
      if (String(sql).includes('foto_token')) consultas.push({ sql: String(sql), params });
      return originalGet(sql, params, callback);
    });

    try {
      const negado = await request(app).get(dados.fotoUrl)
        .set('Authorization', authFor(userB.id)).buffer(true);
      expect(negado.status).toBe(404);
      expect(negado.body.sucesso).toBe(false);
      expect(negado.body.erro).toMatch(/não encontrada/i);
      expect(Buffer.from(negado.text).equals(png)).toBe(false);
      expect(negado.text).not.toContain('getEvidenciaFoto');

      const permitido = await request(app).get(dados.fotoUrl)
        .set('Authorization', authFor(userA.id)).buffer(true);
      expect(permitido.status).toBe(200);
      expect(Buffer.from(permitido.body).equals(png)).toBe(true);
    } finally {
      getSpy.mockRestore();
    }

    expect(consultas).toHaveLength(2);
    for (const consulta of consultas) {
      expect(consulta.sql).toContain('foto_token');
      expect(consulta.sql).toContain('JOIN progresso_pratica');
      expect(consulta.params[0]).toBe(token);
    }
    expect(consultas[0].params).toContain(userB.id);
    expect(consultas[1].params).toContain(userA.id);
  });

  test('chamada direta ao controlador sem req.user (ou com id inválido) responde 404', async () => {
    const user = await createUser('direto-sem-sessao@pb10.test.local');
    const enviado = await submit(user.id);
    expect(enviado.status).toBe(201);
    const token = (await get('SELECT foto_token FROM evidencias WHERE id = ?', [enviado.body.dados.evidenciaId])).foto_token;

    const headers = {};
    let payload;
    const res = {
      set: (chave, valor) => { headers[chave] = valor; },
      send: (bytes) => { payload = bytes; }
    };
    const erros = [];

    await progressController.getEvidenciaFoto({ params: { token } }, res, (erro) => erros.push(erro));
    expect(erros).toHaveLength(1);
    expect(erros[0]).toMatchObject({ status: 404 });
    expect(erros[0].message).toMatch(/não encontrada/i);
    expect(payload).toBeUndefined();
    expect(Object.keys(headers)).toHaveLength(0);

    await progressController.getEvidenciaFoto({ params: { token }, user: { id: 'invalido' } }, res, (erro) => erros.push(erro));
    expect(erros).toHaveLength(2);
    expect(erros[1]).toMatchObject({ status: 404 });
    expect(payload).toBeUndefined();

    // Com a sessão do dono, a chamada direta volta a servir os bytes.
    await progressController.getEvidenciaFoto({ params: { token }, user: { id: user.id } }, res, (erro) => erros.push(erro));
    expect(erros).toHaveLength(2);
    expect(Buffer.isBuffer(payload) && payload.equals(png)).toBe(true);
  });

  test('concorrência com Promise.all gera exatamente uma evidência e resposta idempotente', async () => {
    const user = await createUser('concorrencia@pb10.test.local');

    const respostas = await Promise.all([submit(user.id, 'concorrente-1.png'), submit(user.id, 'concorrente-2.png')]);
    expect(respostas.map((resposta) => resposta.status)).toEqual([201, 201]);

    const [primeira, segunda] = respostas.map((resposta) => resposta.body.dados);
    expect(segunda.evidenciaId).toBe(primeira.evidenciaId);
    expect(segunda.protocolo).toBe(primeira.protocolo);
    expect(segunda.fotoUrl).toBe(primeira.fotoUrl);
    expect(segunda.dataEnvio).toBe(primeira.dataEnvio);
    expect(primeira.protocolo).toMatch(/^TM-E-\d+$/);

    const progressos = await all('SELECT id FROM progresso_pratica WHERE usuario_id = ? AND pratica_id = 1', [user.id]);
    expect(progressos).toHaveLength(1);
    const evidencias = await all('SELECT id, foto_blob FROM evidencias WHERE progresso_pratica_id = ? ORDER BY id', [progressos[0].id]);
    expect(evidencias).toHaveLength(1);
    expect(evidencias[0].id).toBe(primeira.evidenciaId);
    expect(Buffer.from(evidencias[0].foto_blob).equals(png)).toBe(true);
  });

  test('MIME inválido e arquivo vazio são rejeitados sem qualquer persistência', async () => {
    const user = await createUser('mime-invalido@pb10.test.local');
    const auth = authFor(user.id);

    const mimeInvalido = await request(app).post('/api/progress/pratica/finish')
      .set('Authorization', auth)
      .field('praticaId', '1').field('diarioBordo', diary)
      .attach('foto', png, { filename: 'foto.png', contentType: 'text/html' });
    expect(mimeInvalido.status).toBe(415);

    const arquivoVazio = await request(app).post('/api/progress/pratica/finish')
      .set('Authorization', auth)
      .field('praticaId', '1').field('diarioBordo', diary)
      .attach('foto', Buffer.alloc(0), { filename: 'vazio.png', contentType: 'image/png' });
    expect(arquivoVazio.status).toBe(415);

    await expect(progressService.finalizarPratica(user.id, 1, diary, {
      buffer: Buffer.alloc(0), mimetype: 'image/png', originalname: 'vazio.png'
    })).rejects.toMatchObject({ status: 415 });

    expect(await all('SELECT * FROM progresso_pratica WHERE usuario_id = ?', [user.id])).toHaveLength(0);
    // userModel.create já inicializa progresso_modulo como pendente/0: nada
    // pode ser alterado por uma submissão rejeitada na validação da imagem.
    expect(await get('SELECT status, percentual, data_conclusao FROM progresso_modulo WHERE usuario_id = ? AND modulo_id = 1', [user.id]))
      .toMatchObject({ status: 'pendente', percentual: 0, data_conclusao: null });
    expect(await all('SELECT e.* FROM evidencias e LEFT JOIN progresso_pratica pp ON pp.id = e.progresso_pratica_id WHERE pp.usuario_id = ?', [user.id])).toHaveLength(0);
  });

  test('falha ao gravar evidência reverte progresso_pratica, progresso_modulo e conquistas', async () => {
    const user = await createUser('rollback-modulo@pb10.test.local');
    // userModel.create inicializa progresso_modulo como pendente/0. Sem o
    // rollback, recalcularModulo deixaria status='concluido' e percentual=100.
    const moduloAntes = await get('SELECT status, percentual, data_conclusao FROM progresso_modulo WHERE usuario_id = ? AND modulo_id = 1', [user.id]);
    expect(moduloAntes).toMatchObject({ status: 'pendente', percentual: 0, data_conclusao: null });
    const originalTransaction = db.withTransaction;
    db.withTransaction = (work) => originalTransaction((tx) => work({
      ...tx,
      run: (sql, params) => sql.includes('INSERT INTO evidencias')
        ? Promise.reject(new Error('Falha injetada no armazenamento da evidência'))
        : tx.run(sql, params)
    }));

    try {
      const response = await submit(user.id, 'rollback.png');
      expect(response.status).toBe(500);

      expect(await all('SELECT * FROM progresso_pratica WHERE usuario_id = ?', [user.id])).toHaveLength(0);
      expect(await get('SELECT status, percentual, data_conclusao FROM progresso_modulo WHERE usuario_id = ? AND modulo_id = 1', [user.id])).toEqual(moduloAntes);
      expect(await all('SELECT * FROM conquistas_usuario WHERE usuario_id = ?', [user.id])).toHaveLength(0);
      expect(await all('SELECT e.* FROM evidencias e LEFT JOIN progresso_pratica pp ON pp.id = e.progresso_pratica_id WHERE pp.usuario_id = ?', [user.id])).toHaveLength(0);
    } finally {
      db.withTransaction = originalTransaction;
    }
  });
});
