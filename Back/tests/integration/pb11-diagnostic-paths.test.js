const fs = require('fs');
const os = require('os');
const path = require('path');

// Banco e banco de questões exclusivamente sintéticos (@pb11.test.local).
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pb11-diagnostic-paths-'));
process.env.NODE_ENV = 'test';
process.env.DATA_DIR = dataRoot;
process.env.DATABASE_URL = path.join(dataRoot, 'pb11-diagnostic.sqlite');
process.env.JWT_SECRET = 'pb11-diagnostic-secret';
delete process.env.REQUIRE_DIAGNOSTIC_PRETEST;
delete process.env.DIAGNOSTIC_QUESTIONS_FILE;
delete process.env.DIAGNOSTIC_ALLOW_DRAFT_CONTENT;

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/server');
const db = require('../../src/config/database');
const userModel = require('../../src/models/userModel');
const diagnosticModel = require('../../src/models/diagnosticModel');
const diagnosticService = require('../../src/services/diagnosticService');
const progressService = require('../../src/services/progressService');

function run(sql, params = []) {
  return new Promise((resolve, reject) => db.run(sql, params, function(error) {
    if (error) reject(error); else resolve({ lastID: this.lastID, changes: this.changes });
  }));
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => db.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows)));
}

function bank(status = 'approved', version = 'pb11-1.0') {
  return {
    metadata: { status, version, title: 'Synthetic PB-11 fixture' },
    questions: Array.from({ length: 10 }, (_, index) => ({
      id: `q${index + 1}`,
      prompt: `Synthetic PB-11 question ${index + 1}`,
      options: ['A', 'B', 'C', 'D'].map((id) => ({ id, label: `Option ${id}` })),
      correctOptionId: 'A'
    }))
  };
}

function writeBank(name, content) {
  const filename = path.join(dataRoot, name);
  fs.writeFileSync(filename, JSON.stringify(content), 'utf8');
  return filename;
}

function answers(optionId = 'A', count = 10) {
  return bank().questions.slice(0, count).map((question) => ({ questionId: question.id, optionId }));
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
  return `Bearer ${jwt.sign({ id: userId, email: `pb11-${userId}@pb11.test.local` }, process.env.JWT_SECRET)}`;
}

async function withEnv(values, action) {
  const keys = Object.keys(values);
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  for (const [key, value] of Object.entries(values)) {
    if (value === null || value === undefined) delete process.env[key];
    else process.env[key] = String(value);
  }
  try { return await action(); }
  finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

async function createAttempt(userId, { status = 'in_progress', version = null, tipo = 'pre', score = null }) {
  await run(`INSERT INTO diagnosticos
    (usuario_id, tipo, pontuacao, total_questoes, status, data_inicio, data_conclusao, versao_conteudo)
    VALUES (?, ?, ?, 10, ?, CURRENT_TIMESTAMP, ?, ?)`,
  [userId, tipo, score, status, status === 'completed' ? new Date().toISOString() : null, version]);
}

beforeAll(async () => {
  await db.initDatabase();
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (1, 'Introdução', '', '#123456', 1)");
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (2, 'Circuitos', '', '#123456', 2)");
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (3, 'Projeto sem itens', '', '#123456', 3)");
});

afterEach(() => jest.restoreAllMocks());

afterAll(async () => {
  await new Promise((resolve) => db.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
});

describe('PB-11: inicialização e contrato do banco de questões', () => {
  test('initialize devolve disponibilidade, versão e códigos controlados por configuração', async () => {
    const validPath = writeBank('pb11-initialize-valid.json', bank());
    const draftPath = writeBank('pb11-initialize-draft.json', bank('draft', 'pb11-draft'));
    const invalidJson = path.join(dataRoot, 'pb11-invalid.json');
    fs.writeFileSync(invalidJson, '{ quebrado', 'utf8');
    const wrongExtension = path.join(dataRoot, 'pb11-bank.txt');
    fs.writeFileSync(wrongExtension, JSON.stringify(bank()), 'utf8');

    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: validPath }, () => diagnosticService.initialize()))
      .resolves.toMatchObject({ available: true, status: 'approved', version: 'pb11-1.0', questionCount: 10 });
    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: null }, () => diagnosticService.initialize()))
      .resolves.toEqual({ available: false, code: 'DIAGNOSTIC_CONTENT_NOT_CONFIGURED' });
    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: path.join(dataRoot, 'ausente.json') }, () => diagnosticService.initialize()))
      .resolves.toEqual({ available: false, code: 'DIAGNOSTIC_CONTENT_FILE_NOT_FOUND' });
    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: wrongExtension }, () => diagnosticService.initialize()))
      .resolves.toEqual({ available: false, code: 'DIAGNOSTIC_CONTENT_INVALID' });
    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: invalidJson }, () => diagnosticService.initialize()))
      .resolves.toEqual({ available: false, code: 'DIAGNOSTIC_CONTENT_JSON_INVALID' });
    const directoryNamedJson = path.join(dataRoot, 'diretorio.json');
    fs.mkdirSync(directoryNamedJson, { recursive: true });
    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: directoryNamedJson }, () => diagnosticService.initialize()))
      .resolves.toEqual({ available: false, code: 'DIAGNOSTIC_CONTENT_UNREADABLE' });
    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: draftPath }, () => diagnosticService.initialize()))
      .resolves.toEqual({ available: false, code: 'DIAGNOSTIC_DRAFT_NOT_AUTHORIZED' });
    await expect(withEnv({
      DIAGNOSTIC_QUESTIONS_FILE: draftPath, NODE_ENV: 'development', DIAGNOSTIC_ALLOW_DRAFT_CONTENT: 'true'
    }, () => diagnosticService.initialize()))
      .resolves.toMatchObject({ available: true, status: 'draft', version: 'pb11-draft' });
    await expect(withEnv({
      DIAGNOSTIC_QUESTIONS_FILE: draftPath, NODE_ENV: 'production', DIAGNOSTIC_ALLOW_DRAFT_CONTENT: 'true'
    }, () => diagnosticService.initialize()))
      .resolves.toEqual({ available: false, code: 'DIAGNOSTIC_DRAFT_BLOCKED_IN_PRODUCTION' });
  });

  test('validateQuestionBank recusa metadados, duplicatas e alternativas inconsistentes', () => {
    const invalid = (mutate) => {
      const content = bank();
      mutate(content);
      expect(() => diagnosticService.validateQuestionBank(content))
        .toThrow(expect.objectContaining({ status: 503, code: 'DIAGNOSTIC_CONTENT_INVALID' }));
    };

    expect(() => diagnosticService.validateQuestionBank(null)).toThrow(/status, versão e exatamente dez questões/);
    expect(() => diagnosticService.validateQuestionBank([])).toThrow(/status, versão e exatamente dez questões/);
    invalid((content) => { content.metadata.status = 'review'; });
    invalid((content) => { content.metadata.version = '  '; });
    invalid((content) => { content.questions = content.questions.slice(0, 9); });
    invalid((content) => { content.questions[1].id = content.questions[0].id; });
    invalid((content) => { content.questions[0].prompt = '   '; });
    invalid((content) => { content.questions[0].prompt = 12345; });
    invalid((content) => { content.questions[0].options = content.questions[0].options.slice(0, 3); });
    invalid((content) => { content.questions[0].options[1].id = 'A'; });
    invalid((content) => { content.questions[0].options[1].id = 'Z'; });
    invalid((content) => { content.questions[0].options[0].label = ' '; });
    invalid((content) => { content.questions[0].correctOptionId = 'Z'; });
    invalid((content) => { content.questions[0].correctOptionId = undefined; });
  });

  test('conserva banco válido e devolve o conteúdo sem gabarito na leitura pública', async () => {
    const user = await createUser('contrato-valido@pb11.test.local');
    const bankPath = writeBank('pb11-contract-valid.json', bank('approved', 'pb11-contract'));
    const response = await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, () =>
      request(app).get('/api/diagnostic').set('Authorization', authFor(user.id)));
    expect(response.status).toBe(200);
    expect(response.body.dados.questions).toHaveLength(10);
    expect(response.body.dados.questions.every((question) => question.correctOptionId === undefined)).toBe(true);
    expect(response.body.dados.versaoConteudo).toBe('pb11-contract');
  });
});

describe('PB-11: autorização, versionamento e persistência do diagnóstico', () => {
  test('identificadores de sessão inválidos são recusados antes de criar tentativa', async () => {
    for (const userId of ['abc', 0, -1, 999999]) {
      await expect(diagnosticService.getForUser(userId)).rejects.toMatchObject({
        status: 401, code: 'DIAGNOSTIC_USER_INVALID'
      });
      await expect(diagnosticService.saveAnswers(userId, answers('A', 1))).rejects.toMatchObject({ status: 401 });
      await expect(diagnosticService.submit(userId, answers())).rejects.toMatchObject({ status: 401 });
      await expect(diagnosticService.getAttemptForUser(userId, 'pre')).rejects.toMatchObject({ status: 401 });
      await expect(diagnosticService.getPairForUser(userId)).rejects.toMatchObject({ status: 401 });
    }
    expect(await all('SELECT * FROM diagnosticos WHERE usuario_id = 999999')).toHaveLength(0);
  });

  test('submissão não sobrescreve versão divergente nem aceita respostas incompletas', async () => {
    const bankPath = writeBank('pb11-submit-v2.json', bank('approved', 'pb11-v2'));
    const divergente = await createUser('submit-divergente@pb11.test.local');
    await createAttempt(divergente.id, { version: 'pb11-v1' });

    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, () =>
      diagnosticService.submit(divergente.id, answers())))
      .rejects.toMatchObject({ status: 409, code: 'DIAGNOSTIC_CONTENT_VERSION_MISMATCH' });
    expect(await all('SELECT status, versao_conteudo FROM diagnosticos WHERE usuario_id = ?', [divergente.id]))
      .toEqual([{ status: 'in_progress', versao_conteudo: 'pb11-v1' }]);

    const incompleto = await createUser('submit-incompleto@pb11.test.local');
    await createAttempt(incompleto.id, {});
    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, () =>
      diagnosticService.submit(incompleto.id, answers('A', 9))))
      .rejects.toMatchObject({ status: 422 });
    expect(await all('SELECT status FROM diagnosticos WHERE usuario_id = ?', [incompleto.id]))
      .toEqual([{ status: 'in_progress' }]);
    expect(await all('SELECT * FROM respostas_diagnostico WHERE diagnostico_id IN (SELECT id FROM diagnosticos WHERE usuario_id = ?)', [incompleto.id]))
      .toHaveLength(0);

    const foraDoBanco = await createUser('submit-fora-banco@pb11.test.local');
    await createAttempt(foraDoBanco.id, {});
    const respostasInvalidas = answers();
    respostasInvalidas[9] = { questionId: 'q-fora-do-banco', optionId: 'A' };
    await expect(withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, () =>
      diagnosticService.submit(foraDoBanco.id, respostasInvalidas)))
      .rejects.toMatchObject({ status: 422, message: /todas as questões/ });
    expect(await all('SELECT status FROM diagnosticos WHERE usuario_id = ?', [foraDoBanco.id]))
      .toEqual([{ status: 'in_progress' }]);

    const legado = await createUser('submit-legado@pb11.test.local');
    await createAttempt(legado.id, {});
    const concluido = await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, () =>
      diagnosticService.submit(legado.id, answers()));
    expect(concluido).toMatchObject({ status: 'completed', versaoConteudo: 'pb11-v2', pontuacao: 10 });
    expect(await all('SELECT versao_conteudo FROM diagnosticos WHERE usuario_id = ?', [legado.id]))
      .toEqual([{ versao_conteudo: 'pb11-v2' }]);

    const parcial = await createUser('answers-legado@pb11.test.local');
    await createAttempt(parcial.id, {});
    const salvo = await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, () =>
      diagnosticService.saveAnswers(parcial.id, answers('A', 2)));
    expect(salvo).toMatchObject({ status: 'in_progress', versaoConteudo: 'pb11-v2' });
    expect(await all('SELECT versao_conteudo FROM diagnosticos WHERE usuario_id = ?', [parcial.id]))
      .toEqual([{ versao_conteudo: 'pb11-v2' }]);
  });

  test('tentativa legada sem versão e pareamento não expõem gabarito nem inventam pós-teste', async () => {
    const bankPath = writeBank('pb11-legacy-version.json', bank('approved', 'pb11-v3'));
    const user = await createUser('pareamento-legado@pb11.test.local');
    await createAttempt(user.id, {});

    const attempt = await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, () =>
      diagnosticService.getAttemptForUser(user.id, 'pre'));
    expect(attempt).toMatchObject({ status: 'in_progress', versaoConteudo: null, pontuacao: null });
    expect(attempt.questions.every((question) => question.correctOptionId === undefined)).toBe(true);
    await expect(diagnosticService.getAttemptForUser(user.id, undefined))
      .rejects.toMatchObject({ status: 400, code: 'DIAGNOSTIC_INVALID_TYPE' });
    expect(await all('SELECT versao_conteudo FROM diagnosticos WHERE usuario_id = ?', [user.id]))
      .toEqual([{ versao_conteudo: null }]);

    const soPre = await diagnosticService.getPairForUser(user.id);
    expect(soPre).toMatchObject({ pareado: false, pos: null });
    expect(soPre.pre).toMatchObject({ versaoConteudo: null, pontuacao: null });

    await createAttempt(user.id, { tipo: 'pos', status: 'completed', version: 'pb11-v3', score: 7 });
    const pareado = await diagnosticService.getPairForUser(user.id);
    expect(pareado.pareado).toBe(true);
    expect(pareado.pos).toMatchObject({ tipo: 'pos', status: 'completed', versaoConteudo: 'pb11-v3', pontuacao: 7 });
    expect(JSON.stringify(pareado)).not.toContain('correctOptionId');
  });

  test('modelo diagnóstico aceita o executor padrão e propaga falhas de leitura/escrita', async () => {
    const user = await createUser('modelo-direto@pb11.test.local');
    await createAttempt(user.id, {});
    const [attempt] = await all('SELECT id FROM diagnosticos WHERE usuario_id = ?', [user.id]);

    await expect(diagnosticModel.completeAttempt(db, attempt.id, 6)).resolves.toBeDefined();
    expect(await all('SELECT status, pontuacao FROM diagnosticos WHERE id = ?', [attempt.id]))
      .toEqual([{ status: 'completed', pontuacao: 6 }]);
    await expect(diagnosticModel.setVersionIfNull(db, user.id, attempt.id, 'pb11-direto')).resolves.toMatchObject({
      versao_conteudo: 'pb11-direto'
    });

    const boom = new Error('falha sintética no modelo diagnóstico');
    const getSpy = jest.spyOn(db, 'get').mockImplementation((sql, params, callback) => callback(boom));
    await expect(diagnosticModel.findAttempt(user.id, 'pre')).rejects.toBe(boom);
    getSpy.mockRestore();

    const allSpy = jest.spyOn(db, 'all').mockImplementation((sql, params, callback) => callback(boom));
    await expect(diagnosticModel.findAnswers(attempt.id)).rejects.toBe(boom);
    await expect(diagnosticModel.findPair(user.id)).rejects.toBe(boom);
    allSpy.mockRestore();

    const runSpy = jest.spyOn(db, 'run').mockImplementation((sql, params, callback) => {
      if (callback) callback.call({}, boom);
    });
    await expect(diagnosticModel.completeAttempt(db, attempt.id, 9)).rejects.toBe(boom);
    runSpy.mockRestore();

    expect(await all('SELECT pontuacao FROM diagnosticos WHERE id = ?', [attempt.id])).toEqual([{ pontuacao: 6 }]);
  });

  test('isPretesteConcluido propaga erro de leitura do banco em vez de responder falsamente', async () => {
    const boom = new Error('falha sintética ao ler diagnóstico');
    const spy = jest.spyOn(db, 'get').mockImplementation((sql, params, callback) => callback(boom));
    try {
      await expect(diagnosticService.isPretesteConcluido(1)).rejects.toBe(boom);
    } finally {
      spy.mockRestore();
    }
  });
});

describe('PB-11: gate do pré-teste e recálculo de módulos vazios', () => {
  test('dashboard distingue módulo vazio, pré-requisito e bloqueio explícito por pré-teste', async () => {
    const bankPath = writeBank('pb11-gate.json', bank('approved', 'pb11-gate'));
    const comPreteste = await createUser('gate-concluido@pb11.test.local');
    await run(`INSERT INTO diagnosticos
      (usuario_id, tipo, pontuacao, total_questoes, status, data_inicio, data_conclusao, versao_conteudo)
      VALUES (?, 'pre', 10, 10, 'completed', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'pb11-gate')`, [comPreteste.id]);
    await run('UPDATE usuarios SET onboarding_concluido = 1 WHERE id = ?', [comPreteste.id]);

    const liberado = await withEnv({ REQUIRE_DIAGNOSTIC_PRETEST: 'true', DIAGNOSTIC_QUESTIONS_FILE: bankPath }, () =>
      request(app).get('/api/content/modulos').set('Authorization', authFor(comPreteste.id)));
    expect(liberado.status).toBe(200);
    const [intro, circuitos, vazio] = liberado.body.dados;
    expect(intro).toMatchObject({ isIntro: true, status: 'pendente', totalItens: 0 });
    expect(circuitos).toMatchObject({ acesso: 'available', bloqueadoPorPreteste: false });
    expect(vazio).toMatchObject({ status: 'pendente', percentual: 0, totalItens: 0 });
    await expect(progressService.recalcularModulo(comPreteste.id, 3)).resolves.toBeUndefined();
    expect(await all('SELECT status, percentual FROM progresso_modulo WHERE usuario_id = ? AND modulo_id = 3', [comPreteste.id]))
      .toEqual([{ status: 'pendente', percentual: 0 }]);

    const semPreteste = await createUser('gate-sem-pre@pb11.test.local');
    await run('UPDATE usuarios SET onboarding_concluido = 1 WHERE id = ?', [semPreteste.id]);
    const bloqueado = await withEnv({ REQUIRE_DIAGNOSTIC_PRETEST: 'true', DIAGNOSTIC_QUESTIONS_FILE: bankPath }, () =>
      request(app).get('/api/content/modulos').set('Authorization', authFor(semPreteste.id)));
    expect(bloqueado.status).toBe(200);
    expect(bloqueado.body.dados[1]).toMatchObject({ bloqueadoPorPreteste: true, acesso: 'locked' });
  });
});
