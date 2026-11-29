const fs = require('fs');
const os = require('os');
const path = require('path');
const fsp = require('fs/promises');

// Registros sintéticos deste arquivo: apenas emails @pb11.test.local e um banco
// SQLite criado em diretório temporário. Nenhuma evidência da pesquisa real é lida.
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pb11-error-paths-'));
process.env.NODE_ENV = 'test';
process.env.DATA_DIR = dataRoot;
process.env.DATABASE_URL = path.join(dataRoot, 'pb11.sqlite');
process.env.JWT_SECRET = 'pb11-error-paths-secret';
delete process.env.REQUIRE_DIAGNOSTIC_PRETEST;
delete process.env.DIAGNOSTIC_QUESTIONS_FILE;
delete process.env.USE_TURSO;
delete process.env.TURSO_DATABASE_URL;
delete process.env.TURSO_AUTH_TOKEN;

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/server');
const db = require('../../src/config/database');
const storage = require('../../src/config/storage');
const userModel = require('../../src/models/userModel');
const progressModel = require('../../src/models/progressModel');
const progressService = require('../../src/services/progressService');
const progressController = require('../../src/controllers/progressController');
const contentService = require('../../src/services/contentService');
const diagnosticService = require('../../src/services/diagnosticService');
const errorHandler = require('../../src/middlewares/errorHandler');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n6sAAAAASUVORK5CYII=', 'base64');
const validDiary = 'A'.repeat(100);

function run(sql, params = []) {
  return new Promise((resolve, reject) => db.run(sql, params, function(error) {
    if (error) reject(error); else resolve({ lastID: this.lastID, changes: this.changes });
  }));
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => db.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows)));
}

async function createUser(email) {
  return userModel.create({
    nome: 'Conta sintética PB-11',
    email,
    senha: 'hash-de-teste',
    nivel_ensino: 'Fundamental I'
  });
}

function authFor(userId) {
  return `Bearer ${jwt.sign({ id: userId, email: `pb11-${userId}@test.local` }, process.env.JWT_SECRET)}`;
}

async function eligibleForCertificate(email) {
  const user = await createUser(email);
  await run(`INSERT INTO diagnosticos
    (usuario_id, tipo, pontuacao, total_questoes, status, data_inicio, data_conclusao, versao_conteudo)
    VALUES (?, 'pre', 10, 10, 'completed', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'pb11-1.0')`, [user.id]);
  await run('UPDATE usuarios SET onboarding_concluido = 1 WHERE id = ?', [user.id]);
  await progressService.finalizarPratica(user.id, 2, validDiary, { buffer: png, mimetype: 'image/png', originalname: 'foto.png' });
  return user;
}

beforeAll(async () => {
  await db.initDatabase();
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (1, 'Introdução', '', '#123456', 1)");
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (2, 'Circuitos', '', '#123456', 2)");
  await run("INSERT INTO aulas (id, modulo_id, titulo, subtitulo, descricao, tipo, ordem) VALUES (1, 1, 'Sem quiz', '', '', 'video', 1)");
  await run("INSERT INTO aulas (id, modulo_id, titulo, subtitulo, descricao, tipo, ordem) VALUES (2, 1, 'Com quiz', '', '', 'video', 2)");
  await run('INSERT INTO quizzes (id, aula_id) VALUES (1, 2)');
  await run("INSERT INTO questoes (id, quiz_id, pergunta, ordem) VALUES (1, 1, 'Pergunta sintética?', 1)");
  await run("INSERT INTO opcoes (id, questoes_id, texto, correta, ordem) VALUES (1, 1, 'Correta', 1, 1)");
  await run("INSERT INTO opcoes (id, questoes_id, texto, correta, ordem) VALUES (2, 1, 'Incorreta', 0, 2)");
  await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (1, 1, 'maker', 'Prática intro')");
  await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (2, 2, 'maker', 'Circuito final')");
});

afterEach(() => jest.restoreAllMocks());

afterAll(async () => {
  await new Promise((resolve) => db.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
});

describe('PB-11: erros de persistência e autorização em progresso', () => {
  test('modelos de progresso rejeitam quando o banco falha, em vez de resolver vazio', async () => {
    const boom = new Error('falha sintética de leitura');
    const allSpy = jest.spyOn(db, 'all').mockImplementation((sql, params, callback) => callback(boom));
    await expect(progressModel.getUserAulasProgress(1)).rejects.toBe(boom);
    await expect(progressModel.getUserPraticasProgress(1)).rejects.toBe(boom);
    await expect(progressModel.getUserModulosProgress(1)).rejects.toBe(boom);
    await expect(progressModel.getQuizAnswersForAula(1, 1)).rejects.toBe(boom);
    allSpy.mockRestore();

    const getSpy = jest.spyOn(db, 'get').mockImplementation((sql, params, callback) => callback(boom));
    await expect(progressModel.findOpcaoById(1)).rejects.toBe(boom);
    await expect(progressModel.findProgressoPratica(1, 1)).rejects.toBe(boom);
    await expect(progressModel.findCertificadoByUser(1)).rejects.toBe(boom);
    getSpy.mockRestore();
  });

  test('consultas do serviço propagam erros de al/get/run do banco', async () => {
    const boom = new Error('falha sintética no executor');
    const allSpy = jest.spyOn(db, 'all').mockImplementation((sql, params, callback) => callback(boom));
    await expect(progressService.listarConquistas(1)).rejects.toBe(boom);
    allSpy.mockRestore();

    const getSpy = jest.spyOn(db, 'get').mockImplementation((sql, params, callback) => callback(boom));
    await expect(progressService.obterCertificado(1)).rejects.toBe(boom);
    getSpy.mockRestore();

    const runSpy = jest.spyOn(db, 'run').mockImplementation((sql, params, callback) => {
      if (callback) callback.call({ lastID: 1, changes: 1 }, boom);
    });
    await expect(progressService.recalcularModulo(1, 1)).rejects.toBe(boom);
    runSpy.mockRestore();
  });

  test('concorrência de emissão de certificado é idempotente para UNIQUE e SQLITE_BUSY', async () => {
    const user = await eligibleForCertificate('race-certificate@pb11.test.local');
    const existente = {
      codigo_validacao: 'TM-PB11-CONCORRENCIA',
      carga_horaria: 40,
      data_emissao: '2026-01-01 00:00:00'
    };
    const conflicts = [
      Object.assign(new Error('UNIQUE constraint failed: certificados.usuario_id'), { code: 'SQLITE_CONSTRAINT_UNIQUE' }),
      Object.assign(new Error('database is locked'), { code: 'SQLITE_BUSY_SNAPSHOT' }),
      Object.assign(new Error(), { code: 'SQLITE_BUSY' }),
      new Error('UNIQUE constraint failed: certificados.codigo_validacao')
    ];

    for (const conflict of conflicts) {
      const findSpy = jest.spyOn(progressModel, 'findCertificadoByUser')
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined)
        .mockResolvedValue(existente);
      const createSpy = jest.spyOn(progressModel, 'createCertificado').mockRejectedValue(conflict);
      try {
        const resultado = await progressService.emitirCertificado(user.id);
        expect(resultado).toMatchObject({ codigo: existente.codigo_validacao, jaEmitido: true });
      } finally {
        findSpy.mockRestore();
        createSpy.mockRestore();
      }
    }

    const findSpy = jest.spyOn(progressModel, 'findCertificadoByUser')
      .mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined);
    const createSpy = jest.spyOn(progressModel, 'createCertificado')
      .mockRejectedValue(new Error('falha real de gravação'));
    try {
      await expect(progressService.emitirCertificado(user.id)).rejects.toThrow('falha real de gravação');
    } finally {
      findSpy.mockRestore();
      createSpy.mockRestore();
    }
    expect(await all('SELECT COUNT(*) AS total FROM certificados WHERE usuario_id = ?', [user.id]))
      .toEqual([{ total: 0 }]);
  });

  test('finalização direta do serviço rejeita imagem inválida e conta removida antes de gravar', async () => {
    const user = await createUser('dados-invalidos@pb11.test.local');
    await expect(progressService.finalizarPratica(user.id, 1, validDiary, {
      buffer: Buffer.from('não sou uma imagem'), mimetype: 'image/png', originalname: 'foto.png'
    })).rejects.toMatchObject({ status: 415 });

    const contaRemovida = 987654;
    await expect(progressService.finalizarPratica(contaRemovida, 1, validDiary, {
      buffer: png, mimetype: 'image/png', originalname: 'foto.png'
    })).rejects.toMatchObject({ status: 401 });

    expect(await all('SELECT * FROM progresso_pratica WHERE usuario_id IN (?, ?)', [user.id, contaRemovida]))
      .toHaveLength(0);
    expect(await all(`SELECT e.* FROM evidencias e
      JOIN progresso_pratica pp ON pp.id = e.progresso_pratica_id
      WHERE pp.usuario_id IN (?, ?)`, [user.id, contaRemovida])).toHaveLength(0);

    const boom = new Error('falha sintética na checagem da conta');
    const originalGet = db.get.bind(db);
    const getSpy = jest.spyOn(db, 'get').mockImplementation((sql, params, callback) => {
      if (sql.includes('SELECT id FROM usuarios')) return callback(boom);
      return originalGet(sql, params, callback);
    });
    try {
      await expect(progressService.finalizarPratica(user.id, 1, validDiary, {
        buffer: png, mimetype: 'image/png', originalname: 'foto.png'
      })).rejects.toBe(boom);
    } finally {
      getSpy.mockRestore();
    }
  });

  test('aula sem quiz é concluída e resposta errada é devolvida sem gravar acerto', async () => {
    const user = await createUser('quiz-estados@pb11.test.local');
    await expect(progressService.completarAula(user.id, 1)).resolves.toMatchObject({
      aulaId: 1, moduloId: 1, status: 'concluido'
    });
    await expect(progressService.submeterRespostaQuiz(user.id, 1, 2)).resolves.toMatchObject({
      acertou: false,
      mensagem: 'Resposta incorreta. Tente novamente.'
    });
    expect(await all('SELECT acertou FROM resposta_quiz WHERE usuario_id = ?', [user.id]))
      .toEqual([{ acertou: 0 }]);
    await expect(progressService.submeterRespostaQuiz(user.id, 1, 1)).resolves.toMatchObject({ acertou: true });
    expect(await all('SELECT acertou FROM resposta_quiz WHERE usuario_id = ?', [user.id]))
      .toEqual([{ acertou: 1 }]);
  });

  test('limpeza de órfãos preserva referências, ignora resíduos não-.part e tolera arquivos travados', async () => {
    const user = await createUser('orfãos@pb11.test.local');
    const saved = await progressService.finalizarPratica(user.id, 1, validDiary, { buffer: png, mimetype: 'image/png', originalname: 'foto.png' });
    const tempPart = path.join(storage.temporaryDir, 'pb11-interrompido.part');
    const tempOther = path.join(storage.temporaryDir, 'pb11-observacao.txt');
    const referenced = path.join(storage.evidenceDir, 'pb11-referenciado.png');
    const orphan = path.join(storage.evidenceDir, 'pb11-orfao.png');
    fs.writeFileSync(tempPart, 'parcial');
    fs.writeFileSync(tempOther, 'não é resíduo de upload');
    fs.writeFileSync(referenced, png);
    fs.writeFileSync(orphan, png);
    const referenciadoUser = await createUser('orfao-referenciado@pb11.test.local');
    const semFotoUser = await createUser('orfao-sem-foto@pb11.test.local');
    const referenciadoProgress = await run('INSERT INTO progresso_pratica (usuario_id, pratica_id, status, etapa_atual) VALUES (?, 1, ?, 100)',
      [referenciadoUser.id, 'concluido']);
    const semFotoProgress = await run('INSERT INTO progresso_pratica (usuario_id, pratica_id, status, etapa_atual) VALUES (?, 1, ?, 100)',
      [semFotoUser.id, 'concluido']);
    await run('INSERT INTO evidencias (progresso_pratica_id, diario_bordo, foto_url) VALUES (?, ?, ?)',
      [referenciadoProgress.lastID, validDiary, '/uploads/evidencias/pb11-referenciado.png']);
    await run('INSERT INTO evidencias (progresso_pratica_id, diario_bordo, foto_url) VALUES (?, ?, NULL)', [semFotoProgress.lastID, validDiary]);

    // Executor padrão (sem argumento) e alias público de compatibilidade.
    const limpos = await progressService.reconciliarArquivosOrfaos();
    expect(limpos.temporarios).toContain('pb11-interrompido.part');
    expect(limpos.evidencias).toContain('pb11-orfao.png');
    expect(fs.existsSync(tempPart)).toBe(false);
    expect(fs.existsSync(referenced)).toBe(true);
    expect(fs.existsSync(orphan)).toBe(false);
    expect(fs.existsSync(tempOther)).toBe(true);
    expect(saved.fotoUrl).toContain('/api/progress/evidencias/');

    const secondPart = path.join(storage.temporaryDir, 'pb11-segundo.part');
    fs.writeFileSync(secondPart, 'parcial');
    const alias = await progressService.reconcileOrphans();
    expect(alias.temporarios).toContain('pb11-segundo.part');
    expect(fs.existsSync(secondPart)).toBe(false);

    // Em sistemas com arquivo travado, a limpeza não pode derrubar a requisição.
    const lockedPart = path.join(storage.temporaryDir, 'pb11-travado.part');
    const lockedEvidence = path.join(storage.evidenceDir, 'pb11-evidencia-travada.png');
    fs.writeFileSync(lockedPart, 'parcial');
    fs.writeFileSync(lockedEvidence, png);
    const removeSpy = jest.spyOn(fsp, 'rm').mockRejectedValue(new Error('arquivo travado'));
    try {
      const tolerado = await progressService.reconciliarArquivosOrfaos(db);
      expect(tolerado.temporarios).toContain('pb11-travado.part');
      expect(tolerado.evidencias).toContain('pb11-evidencia-travada.png');
    } finally {
      removeSpy.mockRestore();
      fs.rmSync(lockedPart, { force: true });
      fs.rmSync(lockedEvidence, { force: true });
    }
  });
});

describe('PB-11: leitura segura de evidência e normalização de erros HTTP', () => {
  test('BLOB legado serializado é servido; BLOB vazio e erro de leitura retornam falha controlada', async () => {
    const user = await createUser('foto-legada@pb11.test.local');
    const legacyBytes = Array.from(png);
    const originalGet = db.get.bind(db);
    const getSpy = jest.spyOn(db, 'get').mockImplementation((sql, params, callback) => {
      if (sql.includes('foto_token') && params[0] === 'pb11-legacy-json') {
        return callback(null, { foto_blob: { type: 'Buffer', data: legacyBytes }, foto_mime: 'image/png' });
      }
      if (sql.includes('foto_token') && params[0] === 'pb11-db-error') {
        return callback(new Error('falha interna de leitura'));
      }
      return originalGet(sql, params, callback);
    });

    try {
      const legacy = await request(app).get('/api/progress/evidencias/pb11-legacy-json/foto')
        .set('Authorization', authFor(user.id)).buffer(true);
      expect(legacy.status).toBe(200);
      expect(legacy.headers['content-type']).toMatch(/image\/png/);
      expect(Buffer.from(legacy.body).equals(png)).toBe(true);

      const broken = await request(app).get('/api/progress/evidencias/pb11-db-error/foto')
        .set('Authorization', authFor(user.id));
      expect(broken.status).toBe(500);
      expect(broken.body.erro).toBe('Erro interno do servidor.');
      expect(broken.text).not.toContain('falha interna de leitura');
    } finally {
      getSpy.mockRestore();
    }

    const progress = await run('INSERT INTO progresso_pratica (usuario_id, pratica_id, status, etapa_atual) VALUES (?, 1, ?, 100)',
      [user.id, 'concluido']);
    await run('INSERT INTO evidencias (progresso_pratica_id, diario_bordo, foto_url, foto_blob, foto_mime, foto_token) VALUES (?, ?, ?, ?, ?, ?)',
      [progress.lastID, validDiary, '/api/progress/evidencias/pb11-empty/foto', Buffer.alloc(0), 'image/png', 'pb11-empty']);
    const empty = await request(app).get('/api/progress/evidencias/pb11-empty/foto')
      .set('Authorization', authFor(user.id));
    expect(empty.status).toBe(404);
    expect(empty.body.erro).toMatch(/não encontrada/i);

    const textoUser = await createUser('foto-texto@pb11.test.local');
    const textoProgress = await run('INSERT INTO progresso_pratica (usuario_id, pratica_id, status, etapa_atual) VALUES (?, 1, ?, 100)',
      [textoUser.id, 'concluido']);
    await run('INSERT INTO evidencias (progresso_pratica_id, diario_bordo, foto_url, foto_blob, foto_mime, foto_token) VALUES (?, ?, ?, ?, ?, ?)',
      [textoProgress.lastID, validDiary, '/api/progress/evidencias/pb11-string/foto', 'conteúdo textual legado', 'image/jpeg', 'pb11-string']);
    const textBlob = await request(app).get('/api/progress/evidencias/pb11-string/foto')
      .set('Authorization', authFor(textoUser.id)).buffer(true);
    expect(textBlob.status).toBe(200);
    expect(Buffer.from(textBlob.body).toString()).toBe('conteúdo textual legado');
  });

  test('controladores encaminham falhas de serviço ao middleware sem expor stack', async () => {
    const user = await createUser('erros-http@pb11.test.local');
    const auth = authFor(user.id);
    const failures = [
      {
        method: 'get', url: '/api/progress/conquistas',
        target: progressService, name: 'listarConquistas'
      },
      {
        method: 'get', url: '/api/progress/certificado',
        target: progressService, name: 'obterCertificado'
      },
      {
        method: 'get', url: '/api/content/modulos',
        target: contentService, name: 'getModulosComProgresso'
      },
      {
        method: 'get', url: '/api/diagnostic',
        target: diagnosticService, name: 'getForUser'
      },
      {
        method: 'post', url: '/api/diagnostic/submit',
        target: diagnosticService, name: 'submit'
      },
      {
        method: 'put', url: '/api/diagnostic/answers',
        target: diagnosticService, name: 'saveAnswers'
      },
      {
        method: 'get', url: '/api/diagnostic/attempt/pre',
        target: diagnosticService, name: 'getAttemptForUser'
      },
      {
        method: 'get', url: '/api/diagnostic/pareamento',
        target: diagnosticService, name: 'getPairForUser'
      }
    ];

    for (const failure of failures) {
      const spy = jest.spyOn(failure.target, failure.name)
        .mockRejectedValue(new Error('segredo interno do serviço'));
      try {
        const response = await request(app)[failure.method](failure.url).set('Authorization', auth);
        expect(response.status).toBe(500);
        expect(response.body).toMatchObject({ sucesso: false, erro: 'Erro interno do servidor.' });
        expect(response.text).not.toContain('segredo interno');
        expect(response.text).not.toContain('at errorHandler');
      } finally {
        spy.mockRestore();
      }
    }
  });

  test('errorHandler usa mensagens seguras, não serializa stack e preserva códigos controlados', () => {
    function invoke(error) {
      const captured = { status: null, body: null, requestError: null };
      const res = {
        status(code) { captured.status = code; return this; },
        json(body) { captured.body = body; return this; }
      };
      const req = {};
      errorHandler(error, req, res, () => {});
      captured.requestError = req.requestError;
      return captured;
    }

    const internal = invoke(new Error('detalhe confidencial'));
    expect(internal.status).toBe(500);
    expect(internal.body).toEqual({ sucesso: false, erro: 'Erro interno do servidor.' });
    expect(internal.requestError).toMatchObject({ name: 'Error', message: 'Internal server error' });
    expect(internal.requestError.stack).toBeDefined();

    const withoutMessage = invoke({ status: 422 });
    expect(withoutMessage.body).toEqual({ sucesso: false, erro: 'Solicitação inválida.' });
    expect(withoutMessage.requestError.code).toBeUndefined();
    expect(withoutMessage.requestError.stack).toBeUndefined();

    const controlled = invoke({ status: 503, code: 'DIAGNOSTIC_CONTENT_INVALID', message: '/caminho/privado/pb11.json' });
    expect(controlled.body.code).toBe('DIAGNOSTIC_CONTENT_INVALID');
    expect(controlled.body.erro).toMatch(/banco de questões configurado é inválido/);
    expect(JSON.stringify(controlled.body)).not.toContain('/caminho/privado');
    expect(controlled.requestError.stack).toBeUndefined();
  });

  test('detalhes de aula refletem o progresso persistido e tratam aula sem quiz', async () => {
    const user = await createUser('detalhes-aula@pb11.test.local');
    await progressModel.upsertAulaProgress(user.id, 1, 'em_andamento', true);

    const withoutQuiz = await request(app).get('/api/content/aulas/1').set('Authorization', authFor(user.id));
    expect(withoutQuiz.status).toBe(200);
    expect(withoutQuiz.body.dados).toMatchObject({ status: 'em_andamento', video_assistido: true, quiz: [] });

    const withQuiz = await request(app).get('/api/content/aulas/2').set('Authorization', authFor(user.id));
    expect(withQuiz.status).toBe(200);
    expect(withQuiz.body.dados).toMatchObject({ status: 'pendente', video_assistido: false });
    expect(withQuiz.body.dados.quiz).toHaveLength(1);
    expect(withQuiz.body.dados.quiz[0].opcoes).toHaveLength(2);
    expect(withQuiz.body.dados.quiz[0].opcoes[0].correta).toBeUndefined();
  });

  test('parâmetros inválidos no controller de progresso são barrados antes do serviço', async () => {
    const user = await createUser('controller-guard@pb11.test.local');
    const req = {
      user: { id: 'id-invalido' },
      body: { praticaId: 1, diarioBordo: validDiary },
      file: { buffer: png, mimetype: 'image/png' }
    };
    const captured = {};
    const res = {
      status(code) { captured.status = code; return this; },
      json(body) { captured.body = body; return this; }
    };
    const next = jest.fn();
    await progressController.finalizarPratica(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toMatchObject({ status: 401 });
    expect(captured.status).toBeUndefined();

    const authenticated = await request(app).post('/api/progress/pratica/finish')
      .set('Authorization', authFor(user.id))
      .field('praticaId', '1')
      .field('diarioBordo', validDiary)
      .attach('foto', png, { filename: 'pb11.png', contentType: 'image/png' });
    expect(authenticated.status).toBe(201);
  });
});
