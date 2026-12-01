const fs = require('fs');
const os = require('os');
const path = require('path');

// Registros SINTÉTicos desta suíte: emails @pb08.test.local e bancos de questões
// gravados em diretório temporário. Nenhum dado de participante da pesquisa real
// é lido, escrito ou usado como fixture.
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pb08-diagnostic-integrity-'));
process.env.NODE_ENV = 'test';
process.env.DATA_DIR = dataRoot;
process.env.DATABASE_URL = path.join(dataRoot, 'pb08.sqlite');
process.env.JWT_SECRET = 'pb08-diagnostic-secret';
delete process.env.DIAGNOSTIC_QUESTIONS_FILE;
delete process.env.DIAGNOSTIC_ALLOW_DRAFT_CONTENT;
delete process.env.REQUIRE_DIAGNOSTIC_PRETEST;

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/server');
const db = require('../../src/config/database');
const userModel = require('../../src/models/userModel');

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

function bank(version, marker) {
  return {
    metadata: { status: 'approved', version, title: 'Synthetic PB-08 fixture' },
    questions: Array.from({ length: 10 }, (_, index) => ({
      id: `q${index + 1}`,
      prompt: `Synthetic ${marker} question ${index + 1}`,
      options: ['A', 'B', 'C', 'D'].map((id) => ({ id, label: `${marker} option ${id}` })),
      correctOptionId: 'A'
    }))
  };
}

function writeBank(name, content) {
  const filename = path.join(dataRoot, name);
  fs.writeFileSync(filename, JSON.stringify(content), 'utf8');
  return filename;
}

function allAnswers(marker = 'v1', optionId = 'A') {
  return bank('1.0', marker).questions.map((question) => ({ questionId: question.id, optionId }));
}

async function createUser(localPart) {
  return userModel.create({
    nome: 'Synthetic PB-08',
    email: `${localPart}@pb08.test.local`,
    senha: 'hash-de-teste',
    nivel_ensino: 'Fundamental I'
  });
}

function tokenFor(userId) {
  return jwt.sign({ id: userId, email: `pb08-${userId}@pb08.test.local` }, process.env.JWT_SECRET);
}

function authFor(userId) {
  return `Bearer ${tokenFor(userId)}`;
}

async function withEnv(values, action) {
  const keys = Object.keys(values);
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  for (const [key, value] of Object.entries(values)) {
    if (value === null) delete process.env[key];
    else process.env[key] = value;
  }
  try { return await action(); }
  finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

beforeAll(async () => {
  await db.initDatabase();
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (1, 'Introdução', '', '#123456', 1)");
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (2, 'Circuitos', '', '#123456', 2)");
  await run("INSERT INTO aulas (id, modulo_id, titulo, subtitulo, descricao, tipo, ordem) VALUES (1, 1, 'Intro', '', '', 'video', 1)");
  await run("INSERT INTO aulas (id, modulo_id, titulo, subtitulo, descricao, tipo, ordem) VALUES (2, 2, 'Circuitos', '', '', 'video', 1)");
});

afterAll(async () => {
  await new Promise((resolve) => db.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
});

describe('PB-08 — integridade e versionamento do diagnóstico', () => {
  test('GET não devolve questões de versão divergente da tentativa já persistida (corrida de leitura)', async () => {
    const user = await createUser('version-race');
    const bankV1 = writeBank('pb08-race-v1.json', bank('1.0', 'V1'));
    writeBank('pb08-race-v2.json', bank('2.0', 'V2'));
    const attempt = await run(
      "INSERT INTO diagnosticos (usuario_id, tipo, pontuacao, total_questoes, status, data_inicio, versao_conteudo) VALUES (?, 'pre', NULL, 10, 'in_progress', CURRENT_TIMESTAMP, '2.0')",
      [user.id]
    );

    // Simula uma leitura obsoleta: outra requisição gravou a tentativa v2 entre
    // o SELECT inicial e o INSERT OR IGNORE desta requisição v1.
    const originalGet = db.get.bind(db);
    let staleOnce = true;
    const staleRead = jest.spyOn(db, 'get').mockImplementation((sql, params, callback) => {
      if (staleOnce && sql.includes('FROM diagnosticos') && sql.includes("tipo = 'pre'")) {
        staleOnce = false;
        return callback(null, undefined);
      }
      return originalGet(sql, params, callback);
    });

    try {
      const response = await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankV1 }, () =>
        request(app).get('/api/diagnostic').set('Authorization', authFor(user.id)));
      expect(response.status).toBe(409);
      expect(response.body.code).toBe('DIAGNOSTIC_CONTENT_VERSION_MISMATCH');
      expect(response.body.dados).toBeUndefined();
      expect(response.text).not.toContain('V1');
      expect(response.text).not.toContain('V2');
    } finally {
      staleRead.mockRestore();
    }

    expect(await get('SELECT versao_conteudo, status FROM diagnosticos WHERE id = ?', [attempt.lastID]))
      .toMatchObject({ versao_conteudo: '2.0', status: 'in_progress' });
  });

  test('respostas parciais são persistidas, não concluem a tentativa e são retomadas no GET', async () => {
    const user = await createUser('resume');
    const bankPath = writeBank('pb08-resume.json', bank('1.0', 'RESUME'));
    const other = await createUser('resume neighbor');

    await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, async () => {
      const first = await request(app).get('/api/diagnostic').set('Authorization', authFor(user.id));
      expect(first.status).toBe(200);

      const partial = await request(app).put('/api/diagnostic/answers').set('Authorization', authFor(user.id))
        .send({ answers: [{ questionId: 'q1', optionId: 'B' }, { questionId: 'q4', optionId: 'C' }] });
      expect(partial.status).toBe(200);
      expect(partial.body.dados.status).toBe('in_progress');
      expect(partial.body.dados.answers).toEqual({ q1: 'B', q4: 'C' });

      const resumed = await request(app).get('/api/diagnostic').set('Authorization', authFor(user.id));
      expect(resumed.status).toBe(200);
      expect(resumed.body.dados.attemptId).toBe(first.body.dados.attemptId);
      expect(resumed.body.dados.status).toBe('in_progress');
      expect(resumed.body.dados.answers).toEqual({ q1: 'B', q4: 'C' });
      expect(resumed.body.dados.questions).toHaveLength(10);
      expect(resumed.body.dados.questions.every((question) => question.correctOptionId === undefined)).toBe(true);

      const finished = await request(app).post('/api/diagnostic/submit').set('Authorization', authFor(user.id))
        .send({ answers: allAnswers('RESUME') });
      expect(finished.status).toBe(201);
      expect(finished.body.dados.status).toBe('completed');

      const review = await request(app).get('/api/diagnostic').set('Authorization', authFor(user.id));
      expect(review.body.dados.answers.q1).toBe('A');
      expect(review.body.dados.answers.q4).toBe('A');
    });

    const persisted = await get(
      "SELECT d.status, d.pontuacao, d.versao_conteudo, (SELECT count(*) FROM respostas_diagnostico r WHERE r.diagnostico_id = d.id) AS answers FROM diagnosticos d WHERE d.usuario_id = ? AND d.tipo = 'pre'",
      [user.id]
    );
    expect(persisted).toMatchObject({ status: 'completed', versao_conteudo: '1.0', answers: 10 });
    expect(await all('SELECT * FROM respostas_diagnostico WHERE diagnostico_id IN (SELECT id FROM diagnosticos WHERE usuario_id = ?)', [other.id])).toHaveLength(0);
  });

  test('salvamento parcial rejeita dados inválidos, versão divergente e tentativa concluída sem alterar o histórico', async () => {
    const user = await createUser('partial invalid');
    const bankV1 = writeBank('pb08-partial-v1.json', bank('1.0', 'P1'));
    const bankV2 = writeBank('pb08-partial-v2.json', bank('2.0', 'P2'));
    const auth = authFor(user.id);

    await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankV1 }, async () => {
      const invalidOption = await request(app).put('/api/diagnostic/answers').set('Authorization', auth)
        .send({ answers: [{ questionId: 'q1', optionId: 'Z' }] });
      expect(invalidOption.status).toBe(422);

      const unknownQuestion = await request(app).put('/api/diagnostic/answers').set('Authorization', auth)
        .send({ answers: [{ questionId: 'unknown', optionId: 'A' }] });
      expect(unknownQuestion.status).toBe(422);

      const duplicated = await request(app).put('/api/diagnostic/answers').set('Authorization', auth)
        .send({ answers: [{ questionId: 'q1', optionId: 'A' }, { questionId: 'q1', optionId: 'B' }] });
      expect(duplicated.status).toBe(422);

      const tooMany = await request(app).put('/api/diagnostic/answers').set('Authorization', auth)
        .send({ answers: allAnswers('P1').concat([{ questionId: 'q1', optionId: 'A' }]) });
      expect(tooMany.status).toBe(422);

      const good = await request(app).put('/api/diagnostic/answers').set('Authorization', auth)
        .send({ answers: [{ questionId: 'q2', optionId: 'D' }] });
      expect(good.status).toBe(200);
      expect(await get("SELECT resposta FROM respostas_diagnostico WHERE diagnostico_id = (SELECT id FROM diagnosticos WHERE usuario_id = ?) AND questao_codigo = 'q2'", [user.id]))
        .toMatchObject({ resposta: 'D' });
    });

    await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankV2 }, async () => {
      const mismatch = await request(app).put('/api/diagnostic/answers').set('Authorization', auth)
        .send({ answers: [{ questionId: 'q1', optionId: 'A' }] });
      expect(mismatch.status).toBe(409);
      expect(mismatch.body.code).toBe('DIAGNOSTIC_CONTENT_VERSION_MISMATCH');
    });

    await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankV1 }, async () => {
      const submitted = await request(app).post('/api/diagnostic/submit').set('Authorization', auth).send({ answers: allAnswers('P1') });
      expect(submitted.status).toBe(201);
      const afterCompletion = await request(app).put('/api/diagnostic/answers').set('Authorization', auth)
        .send({ answers: [{ questionId: 'q1', optionId: 'B' }] });
      expect(afterCompletion.status).toBe(409);
      expect(afterCompletion.body.code).toBe('DIAGNOSTIC_ALREADY_COMPLETED');
    });

    expect(await get("SELECT status, versao_conteudo FROM diagnosticos WHERE usuario_id = ? AND tipo = 'pre'", [user.id]))
      .toMatchObject({ status: 'completed', versao_conteudo: '1.0' });
    // A submissão final prevalece sobre o rascunho: nenhuma resposta parcial
    // sobrevive ao fechamento da tentativa.
    expect(await get("SELECT resposta FROM respostas_diagnostico WHERE diagnostico_id = (SELECT id FROM diagnosticos WHERE usuario_id = ?) AND questao_codigo = 'q2'", [user.id]))
      .toMatchObject({ resposta: 'A' });
  });

  test('consulta por tipo preserva tentativa concluída com banco ausente e recusa versão divergente', async () => {
    const user = await createUser('review resilient');
    const bankV1 = writeBank('pb08-review-v1.json', bank('1.0', 'R1'));
    const bankV2 = writeBank('pb08-review-v2.json', bank('2.0', 'R2'));
    const auth = authFor(user.id);

    await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankV1 }, async () => {
      const submitted = await request(app).post('/api/diagnostic/submit').set('Authorization', auth).send({ answers: allAnswers('R1', 'B') });
      expect(submitted.status).toBe(201);
      expect(submitted.body.dados.pontuacao).toBe(0);
    });

    await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: path.join(dataRoot, 'pb08-review-absent.json') }, async () => {
      const review = await request(app).get('/api/diagnostic/attempt/pre').set('Authorization', auth);
      expect(review.status).toBe(200);
      expect(review.body.dados.status).toBe('completed');
      expect(review.body.dados.versaoConteudo).toBe('1.0');
      expect(review.body.dados.questions).toEqual([]);
      expect(review.body.dados.bancoIndisponivel).toBe(true);
      expect(Object.values(review.body.dados.answers)).toEqual(Array(10).fill('B'));
    });

    await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankV2 }, async () => {
      const mismatch = await request(app).get('/api/diagnostic/attempt/pre').set('Authorization', auth);
      expect(mismatch.status).toBe(409);
      expect(mismatch.body.code).toBe('DIAGNOSTIC_CONTENT_VERSION_MISMATCH');
      expect(mismatch.text).not.toContain('R1');
      expect(mismatch.text).not.toContain('R2');
    });

    const persisted = await get("SELECT status, versao_conteudo, pontuacao FROM diagnosticos WHERE usuario_id = ? AND tipo = 'pre'", [user.id]);
    expect(persisted).toMatchObject({ status: 'completed', versao_conteudo: '1.0', pontuacao: 0 });
    expect(await all('SELECT questao_codigo, resposta FROM respostas_diagnostico WHERE diagnostico_id = (SELECT id FROM diagnosticos WHERE usuario_id = ?)', [user.id]))
      .toHaveLength(10);
  });

  test('consulta de tentativa por tipo é isolada por usuário, não expõe gabarito e não inventa pós-teste', async () => {
    const user = await createUser('attempt owner');
    const other = await createUser('attempt neighbor');
    const bankPath = writeBank('pb08-attempt.json', bank('1.0', 'ATTEMPT'));
    const auth = authFor(user.id);

    await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, async () => {
      const started = await request(app).get('/api/diagnostic').set('Authorization', auth);
      expect(started.status).toBe(200);
      await request(app).put('/api/diagnostic/answers').set('Authorization', auth)
        .send({ answers: [{ questionId: 'q3', optionId: 'B' }] });

      const pre = await request(app).get('/api/diagnostic/attempt/pre').set('Authorization', auth);
      expect(pre.status).toBe(200);
      expect(pre.body.dados.attemptId).toBe(started.body.dados.attemptId);
      expect(pre.body.dados.answers).toEqual({ q3: 'B' });
      expect(pre.body.dados.questions).toHaveLength(10);
      expect(pre.body.dados.questions.every((question) => !Object.hasOwn(question, 'correctOptionId'))).toBe(true);

      const pos = await request(app).get('/api/diagnostic/attempt/pos').set('Authorization', auth);
      expect(pos.status).toBe(404);
      expect(pos.body.code).toBe('DIAGNOSTIC_ATTEMPT_NOT_FOUND');

      const invalid = await request(app).get('/api/diagnostic/attempt/final').set('Authorization', auth);
      expect(invalid.status).toBe(400);

      const unauthenticated = await request(app).get('/api/diagnostic/attempt/pre');
      expect(unauthenticated.status).toBe(401);
    });

    // Registro sintético de pós-teste: nunca gravar em arquivo de pesquisa real.
    await run(
      "INSERT INTO diagnosticos (usuario_id, tipo, pontuacao, total_questoes, status, data_inicio, data_conclusao, versao_conteudo) VALUES (?, 'pos', 8, 10, 'completed', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, '1.0')",
      [user.id]
    );
    await run("INSERT INTO respostas_diagnostico (diagnostico_id, questao_codigo, resposta, correta) VALUES ((SELECT id FROM diagnosticos WHERE usuario_id = ? AND tipo = 'pos'), 'q3', 'C', 0)", [user.id]);

    await withEnv({ DIAGNOSTIC_QUESTIONS_FILE: bankPath }, async () => {
      const pos = await request(app).get('/api/diagnostic/attempt/pos').set('Authorization', auth);
      expect(pos.status).toBe(200);
      expect(pos.body.dados.status).toBe('completed');
      expect(pos.body.dados.pontuacao).toBe(8);
      expect(pos.body.dados.answers).toEqual({ q3: 'C' });
      expect(pos.body.dados.questions.every((question) => !Object.hasOwn(question, 'correctOptionId'))).toBe(true);

      const neighbor = await request(app).get('/api/diagnostic/attempt/pos').set('Authorization', authFor(other.id));
      expect(neighbor.status).toBe(404);

      const pairing = await request(app).get('/api/diagnostic/pareamento').set('Authorization', auth);
      expect(pairing.status).toBe(200);
      expect(pairing.body.dados.pre.status).toBe('in_progress');
      expect(pairing.body.dados.pos.status).toBe('completed');
      expect(pairing.body.dados.pos.pontuacao).toBe(8);
      expect(pairing.body.dados.pareado).toBe(true);
      expect(pairing.body.dados.pos.attemptId).not.toBe(pairing.body.dados.pre.attemptId);

      const neighborPairing = await request(app).get('/api/diagnostic/pareamento').set('Authorization', authFor(other.id));
      expect(neighborPairing.body.dados.pre).toBeNull();
      expect(neighborPairing.body.dados.pos).toBeNull();
      expect(neighborPairing.body.dados.pareado).toBe(false);
    });
  });
});

describe('PB-08 — gate obrigatório no backend e desligado', () => {
  test('com REQUIRE_DIAGNOSTIC_PRETEST=true, rotas diretas e onboarding exigem pré-teste concluído', async () => {
    const user = await createUser('gate on');
    const bankPath = writeBank('pb08-gate.json', bank('1.0', 'GATE'));
    const auth = authFor(user.id);

    await withEnv({ REQUIRE_DIAGNOSTIC_PRETEST: 'true', DIAGNOSTIC_QUESTIONS_FILE: bankPath }, async () => {
      const lessons = await request(app).get('/api/content/modulos/2/aulas').set('Authorization', auth);
      expect(lessons.status).toBe(403);
      expect(lessons.body.code).toBe('DIAGNOSTIC_REQUIRED');

      const onboarding = await request(app).patch('/api/auth/onboarding').set('Authorization', auth).send({});
      expect(onboarding.status).toBe(403);
      expect(onboarding.body.code).toBe('DIAGNOSTIC_REQUIRED');

      const submitted = await request(app).post('/api/diagnostic/submit').set('Authorization', auth).send({ answers: allAnswers('GATE') });
      expect(submitted.status).toBe(201);

      const onboardingAfter = await request(app).patch('/api/auth/onboarding').set('Authorization', auth).send({});
      expect(onboardingAfter.status).toBe(200);
      const lessonsAfter = await request(app).get('/api/content/modulos/2/aulas').set('Authorization', auth);
      expect(lessonsAfter.status).toBe(200);
    });
  });

  test('com gate desligado, onboarding e conteúdo não exigem diagnóstico', async () => {
    const user = await createUser('gate off');
    await withEnv({ REQUIRE_DIAGNOSTIC_PRETEST: 'false' }, async () => {
      const onboarding = await request(app).patch('/api/auth/onboarding').set('Authorization', authFor(user.id)).send({});
      expect(onboarding.status).toBe(200);
      const lessons = await request(app).get('/api/content/modulos/2/aulas').set('Authorization', authFor(user.id));
      expect(lessons.status).toBe(200);
      expect(await all("SELECT * FROM diagnosticos WHERE usuario_id = ? AND tipo = 'pre'", [user.id])).toHaveLength(0);
    });

    const absentUser = await createUser('gate absent');
    await withEnv({ REQUIRE_DIAGNOSTIC_PRETEST: null }, async () => {
      const onboarding = await request(app).patch('/api/auth/onboarding').set('Authorization', authFor(absentUser.id)).send({});
      expect(onboarding.status).toBe(200);
    });
  });
});
