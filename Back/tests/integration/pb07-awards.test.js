// PB-07 — concessão de conquistas: catálogo, persistência, isolamento,
// idempotência, duplicatas e concorrência. Ambiente isolado (DATA_DIR próprio).
const fs = require('fs');
const os = require('os');
const path = require('path');

const isolatedDataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'teachermakers-pb07-'));
process.env.NODE_ENV = 'test';
process.env.DATA_DIR = isolatedDataRoot;
process.env.DATABASE_URL = path.join(isolatedDataRoot, 'test.sqlite');
process.env.JWT_SECRET = 'pb07-test-only-secret';
delete process.env.REQUIRE_DIAGNOSTIC_PRETEST;

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/server');
const db = require('../../src/config/database');
const userModel = require('../../src/models/userModel');
const { ACHIEVEMENT_CATALOG, normalizeTitle, isSatisfiedBy } = require('../../src/config/achievements');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n6sAAAAASUVORK5CYII=', 'base64');
const validDiary = 'D'.repeat(120);

function run(sql, params = []) {
  return new Promise((resolve, reject) => db.run(sql, params, function(error) {
    if (error) reject(error); else resolve({ lastID: this.lastID, changes: this.changes });
  }));
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => db.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows)));
}

async function createUser(email) {
  return userModel.create({ nome: 'Perfil PB-07', email, senha: 'hash-de-teste', nivel_ensino: 'Fundamental I' });
}

function tokenFor(userId) {
  return jwt.sign({ id: userId, email: `pb07-${userId}@test.local` }, process.env.JWT_SECRET);
}

function finishPractice(userId, praticaId) {
  return request(app).post('/api/progress/pratica/finish')
    .set('Authorization', `Bearer ${tokenFor(userId)}`)
    .field('praticaId', String(praticaId))
    .field('diarioBordo', validDiary)
    .attach('foto', png, { filename: `pb07-${praticaId}.png`, contentType: 'image/png' });
}

function listBadges(userId) {
  return request(app).get('/api/progress/conquistas').set('Authorization', `Bearer ${tokenFor(userId)}`);
}

beforeAll(async () => {
  await db.initDatabase();
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (1, 'Introdução', '', '#123456', 1)");
  await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (101, 1, 'regular', 'Prática de Decomposição: O Desafio dos Subsistemas')");
  await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (102, 1, 'regular', 'Prática de Reconhecimento de Padrões: Caça às Regularidades')");
  await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (103, 1, 'regular', 'Prática de Abstração: Mapa e Modelo Conceitual')");
  await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (104, 1, 'regular', 'Prática de Algoritmos: O Robô Humano Desplugado')");
  await run("INSERT INTO praticas (id, modulo_id, tipo, titulo) VALUES (105, 1, 'maker', 'Prática Maker: Imaginar e Idealizar')");
});

afterAll(async () => {
  await new Promise((resolve) => db.close(resolve));
  fs.rmSync(isolatedDataRoot, { recursive: true, force: true });
});

describe('PB-07 — catálogo e avaliação dos critérios', () => {
  test('o catálogo é congelado, com códigos únicos e critérios reconhecíveis', () => {
    expect(Object.isFrozen(ACHIEVEMENT_CATALOG)).toBe(true);
    const codigos = ACHIEVEMENT_CATALOG.map((badge) => badge.codigo);
    expect(new Set(codigos).size).toBe(codigos.length);
    for (const badge of ACHIEVEMENT_CATALOG) {
      expect(Array.isArray(badge.titulos) || Array.isArray(badge.pilares)).toBe(true);
    }
  });

  test('a avaliação normaliza acentos/caixa antes de aplicar as palavras-chave', () => {
    const decomposicao = ACHIEVEMENT_CATALOG.find((badge) => badge.codigo === 'mestre-decomposicao');
    expect(normalizeTitle('PRÁTICA DE DECOMPOSIÇÃO')).toBe('pratica de decomposicao');
    expect(isSatisfiedBy(decomposicao, ['PRÁTICA DE DECOMPOSIÇÃO'])).toBe(true);
  });

  test('um pilar isolado não concede a conquista dos quatro pilares', () => {
    const badge = ACHIEVEMENT_CATALOG.find((item) => item.codigo === 'pensador-computacional');
    expect(isSatisfiedBy(badge, ['Prática de Decomposição'])).toBe(false);
    expect(isSatisfiedBy(badge, [
      'Prática de Decomposição', 'Reconhecimento de Padrões', 'Abstração', 'Algoritmos'
    ])).toBe(true);
  });
});

describe('PB-07 — concessão, persistência e isolamento', () => {
  test('a conquista é concedida no servidor, persistida e devolvida ao cliente', async () => {
    const user = await createUser('concessao@pb07.local');
    const response = await finishPractice(user.id, 101);
    expect(response.status).toBe(201);
    expect(response.body.dados.novasConquistas.map((badge) => badge.code))
      .toEqual(expect.arrayContaining(['mestre-decomposicao']));

    const rows = await all('SELECT usuario_id, codigo, data_conquista FROM conquistas_usuario WHERE usuario_id = ?', [user.id]);
    expect(rows).toHaveLength(1);
    expect(rows[0].codigo).toBe('mestre-decomposicao');
    expect(rows[0].data_conquista).toBeTruthy();

    const list = await listBadges(user.id);
    expect(list.status).toBe(200);
    const conquista = list.body.dados.find((badge) => badge.codigo === 'mestre-decomposicao');
    expect(conquista).toMatchObject({ desbloqueado: true, dataConquista: expect.anything() });
  });

  test('a API devolve exatamente o catálogo, com estado e data por usuário', async () => {
    const user = await createUser('contrato@pb07.local');
    const list = await listBadges(user.id);
    expect(list.status).toBe(200);
    expect(list.body.dados.map((badge) => badge.codigo)).toEqual(ACHIEVEMENT_CATALOG.map((badge) => badge.codigo));
    expect(list.body.dados).toEqual(ACHIEVEMENT_CATALOG.map((badge) => ({
      codigo: badge.codigo,
      nome: badge.nome,
      descricao: badge.descricao,
      desbloqueado: false,
      dataConquista: null
    })));
  });

  test('campos extras enviados pelo cliente não concedem conquistas', async () => {
    const user = await createUser('cliente-nao-concede@pb07.local');
    const response = await request(app).post('/api/progress/pratica/finish')
      .set('Authorization', `Bearer ${tokenFor(user.id)}`)
      .field('praticaId', '101')
      .field('codigo', 'pensador-computacional')
      .field('diarioBordo', validDiary)
      .attach('foto', png, { filename: 'invalida.png', contentType: 'image/png' });
    expect(response.status).toBe(400);
    expect(await all('SELECT * FROM conquistas_usuario WHERE usuario_id = ?', [user.id])).toHaveLength(0);
  });

  test('conquistas de um usuário nunca aparecem para outro usuário', async () => {
    const alpine = await createUser('alpine@pb07.local');
    const outro = await createUser('outro@pb07.local');

    expect((await finishPractice(alpine.id, 101)).status).toBe(201);
    const listOutro = await listBadges(outro.id);
    expect(listOutro.body.dados.every((badge) => badge.desbloqueado === false)).toBe(true);
    expect(await all('SELECT * FROM conquistas_usuario WHERE usuario_id = ?', [outro.id])).toHaveLength(0);

    expect((await finishPractice(outro.id, 102)).status).toBe(201);
    const listAlpine = await listBadges(alpine.id);
    expect(listAlpine.body.dados.find((badge) => badge.codigo === 'cacador-padroes').desbloqueado).toBe(false);
    expect(listAlpine.body.dados.find((badge) => badge.codigo === 'mestre-decomposicao').desbloqueado).toBe(true);
  });
});

describe('PB-07 — idempotência, duplicatas e concorrência', () => {
  test('refazer a mesma prática não duplica a conquista nem a reanuncia', async () => {
    const user = await createUser('idempotente@pb07.local');
    const primeira = await finishPractice(user.id, 101);
    expect(primeira.status).toBe(201);
    const dataPrimeira = (await all('SELECT data_conquista FROM conquistas_usuario WHERE usuario_id = ?', [user.id]))[0].data_conquista;

    const segunda = await finishPractice(user.id, 101);
    expect(segunda.status).toBe(201);
    expect(segunda.body.dados.novasConquistas).toEqual([]);
    const linhas = await all('SELECT codigo, data_conquista FROM conquistas_usuario WHERE usuario_id = ?', [user.id]);
    expect(linhas).toHaveLength(1);
    expect(linhas[0].data_conquista).toEqual(dataPrimeira);
  });

  test('uma prática sem critério no catálogo não concede conquista alguma', async () => {
    const user = await createUser('sem-criterio@pb07.local');
    const response = await finishPractice(user.id, 105);
    expect(response.status).toBe(201);
    expect(response.body.dados.novasConquistas).toEqual([]);
    expect(await all('SELECT * FROM conquistas_usuario WHERE usuario_id = ?', [user.id])).toHaveLength(0);
  });

  test('conquista dos quatro pilares é concedida uma única vez', async () => {
    const user = await createUser('pilares@pb07.local');
    for (const praticaId of [101, 102, 103, 104]) {
      expect((await finishPractice(user.id, praticaId)).status).toBe(201);
    }
    const linhas = await all("SELECT codigo FROM conquistas_usuario WHERE usuario_id = ? AND codigo = 'pensador-computacional'", [user.id]);
    expect(linhas).toHaveLength(1);
    const list = await listBadges(user.id);
    expect(list.body.dados.find((badge) => badge.codigo === 'pensador-computacional').desbloqueado).toBe(true);
  });

  test('envios paralelos da mesma prática não geram duas conquistas', async () => {
    const user = await createUser('concorrente@pb07.local');
    const [primeira, segunda] = await Promise.all([
      finishPractice(user.id, 101),
      finishPractice(user.id, 101)
    ]);
    expect([primeira.status, segunda.status].sort()).toEqual([201, 201]);
    const anuncios = [primeira, segunda].flatMap((response) => response.body.dados.novasConquistas || []);
    expect(anuncios.filter((badge) => badge.code === 'mestre-decomposicao')).toHaveLength(1);
    const linhas = await all("SELECT codigo FROM conquistas_usuario WHERE usuario_id = ? AND codigo = 'mestre-decomposicao'", [user.id]);
    expect(linhas).toHaveLength(1);
  });

  test('a rota de conquistas exige autenticação', async () => {
    const response = await request(app).get('/api/progress/conquistas');
    expect(response.status).toBe(401);
  });
});
