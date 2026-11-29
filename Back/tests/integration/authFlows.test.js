const fs = require('fs');
const os = require('os');
const path = require('path');

const isolatedDataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'teachermakers-auth-'));
process.env.NODE_ENV = 'test';
process.env.DATA_DIR = isolatedDataRoot;
process.env.DATABASE_URL = path.join(isolatedDataRoot, 'test.sqlite');
process.env.JWT_SECRET = 'test-only-secret';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const app = require('../../src/server');
const authController = require('../../src/controllers/authController');
const userModel = require('../../src/models/userModel');
const db = require('../../src/config/database');

// O database.js carrega o .env; isolar o gate do pre-teste nos testes.
delete process.env.REQUIRE_DIAGNOSTIC_PRETEST;

const validUser = {
  nome: 'Professora Sintética',
  email: 'sintetica@test.local',
  senha: 'senha-segura-123',
  nivel_ensino: 'Fundamental I'
};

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

// Fixtures locais: criam um usuário comum da mesma forma que a aplicação e, quando
// necessário, registram uma tentativa de pré-teste já concluída.
async function registrarUsuario(email) {
  const cadastro = await request(app).post('/api/auth/register').send({ ...validUser, email });
  expect(cadastro.status).toBe(201);
  const login = await request(app).post('/api/auth/login').send({ email, senha: validUser.senha });
  expect(login.status).toBe(200);
  return { id: cadastro.body.dados.id, token: login.body.dados.token };
}

async function marcarPretesteConcluido(userId) {
  await run(`INSERT INTO diagnosticos
    (usuario_id, tipo, pontuacao, total_questoes, status, data_inicio, data_conclusao, versao_conteudo)
    VALUES (?, 'pre', 8, 10, 'completed', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'test-1.0')`, [userId]);
}

beforeAll(async () => {
  await db.initDatabase();
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (1, 'Introdução', '', '#123456', 1)");
  await run("INSERT INTO modulos (id, titulo, descricao, cor, ordem) VALUES (2, 'Circuitos', '', '#123456', 2)");
});

afterAll(async () => {
  await new Promise((resolve) => db.close(resolve));
  fs.rmSync(isolatedDataRoot, { recursive: true, force: true });
});

describe('PB-11 — authController / authService', () => {
  describe('POST /api/auth/register', () => {
    test('rejeita cadastro com campos obrigatórios ausentes (400)', async () => {
      const response = await request(app).post('/api/auth/register').send({ nome: 'Incompleto' });
      expect(response.status).toBe(400);
      expect(response.body.sucesso).toBe(false);
      expect(response.body.erro).toMatch(/obrigatórios/);
      expect(await all('SELECT * FROM usuarios')).toHaveLength(0);
    });

    test('cadastra usuário com senha hashes e progresso inicial dos módulos (201)', async () => {
      const response = await request(app).post('/api/auth/register').send(validUser);
      expect(response.status).toBe(201);
      expect(response.body.sucesso).toBe(true);
      expect(response.body.mensagem).toBe('Usuário criado com sucesso!');
      expect(response.body.dados.email).toBe(validUser.email);
      expect(response.body.dados.senha).toBeUndefined();

      const saved = await get('SELECT * FROM usuarios WHERE email = ?', [validUser.email]);
      expect(saved).toBeDefined();
      expect(saved.senha).not.toBe(validUser.senha);
      expect(await bcrypt.compare(validUser.senha, saved.senha)).toBe(true);

      const progress = await all('SELECT modulo_id, status, estado_acesso FROM progresso_modulo WHERE usuario_id = ? ORDER BY modulo_id', [saved.id]);
      expect(progress).toEqual([
        { modulo_id: 1, status: 'pendente', estado_acesso: 'available' },
        { modulo_id: 2, status: 'pendente', estado_acesso: 'locked' }
      ]);
    });

    test('rejeita e-mail duplicado (400) sem criar segundo registro', async () => {
      const response = await request(app).post('/api/auth/register').send({ ...validUser, nome: 'Duplicado' });
      expect(response.status).toBe(400);
      expect(response.body.erro).toMatch(/já cadastrado/);
      expect(await all('SELECT * FROM usuarios WHERE email = ?', [validUser.email])).toHaveLength(1);
    });
  });

  describe('POST /api/auth/login', () => {
    test('rejeita login sem e-mail ou senha (400)', async () => {
      const response = await request(app).post('/api/auth/login').send({ email: validUser.email });
      expect(response.status).toBe(400);
      expect(response.body.erro).toMatch(/obrigatórios/);
    });

    test('rejeita e-mail inexistente (401)', async () => {
      const response = await request(app).post('/api/auth/login').send({ email: 'ausente@test.local', senha: 'qualquer' });
      expect(response.status).toBe(401);
      expect(response.body.erro).toMatch(/inválidos/);
    });

    test('rejeita senha incorreta (401)', async () => {
      const response = await request(app).post('/api/auth/login').send({ email: validUser.email, senha: 'errada' });
      expect(response.status).toBe(401);
    });

    test('autentica com sucesso e devolve JWT válido sem expor a senha (200)', async () => {
      const response = await request(app).post('/api/auth/login').send({ email: validUser.email, senha: validUser.senha });
      expect(response.status).toBe(200);
      expect(response.body.sucesso).toBe(true);
      expect(response.body.mensagem).toBe('Login realizado com sucesso!');
      expect(response.body.dados.usuario.email).toBe(validUser.email);
      expect(response.body.dados.usuario.senha).toBeUndefined();
      expect(response.body.dados.token).toEqual(expect.any(String));

      const decoded = jwt.verify(response.body.dados.token, process.env.JWT_SECRET);
      expect(decoded.email).toBe(validUser.email);
      expect(decoded.id).toBe(response.body.dados.usuario.id);
    });

    test('sem JWT_SECRET responde 503 controlado em vez de erro cru do jsonwebtoken', async () => {
      const original = process.env.JWT_SECRET;
      delete process.env.JWT_SECRET;
      try {
        const response = await request(app).post('/api/auth/login').send({ email: validUser.email, senha: validUser.senha });
        expect(response.status).toBe(503);
        expect(response.body.sucesso).toBe(false);
        expect(response.body.erro).toMatch(/autenticação indisponível/i);
      } finally {
        process.env.JWT_SECRET = original;
      }
    });
  });

  describe('PATCH /api/auth/onboarding', () => {
    test('exige autenticação (401)', async () => {
      const response = await request(app).patch('/api/auth/onboarding');
      expect(response.status).toBe(401);
    });

    test('bloqueia sem diagnóstico com 403 e code DIAGNOSTIC_REQUIRED', async () => {
      // O gate só é exigido com 'true' (mesma regra de contentService.pretesteGateAtivo).
      const original = process.env.REQUIRE_DIAGNOSTIC_PRETEST;
      process.env.REQUIRE_DIAGNOSTIC_PRETEST = 'true';
      try {
        const user = await registrarUsuario('onboarding-sem-pre-teste@test.local');

        const response = await request(app).patch('/api/auth/onboarding')
          .set('Authorization', `Bearer ${user.token}`);
        expect(response.status).toBe(403);
        expect(response.body.sucesso).toBe(false);
        expect(response.body.erro).toMatch(/pré-teste diagnóstico/);
        // Ressalva A10: o errorHandler serializa `code` para o cliente discriminar.
        expect(response.body.code).toBe('DIAGNOSTIC_REQUIRED');

        // O erro lançado pelo controller mantém o mesmo code contratual.
        const erro = await new Promise((resolve) => {
          authController.completeOnboarding({ user: { id: user.id } }, {}, resolve);
        });
        expect(erro).toMatchObject({ status: 403, code: 'DIAGNOSTIC_REQUIRED' });
      } finally {
        if (original === undefined) delete process.env.REQUIRE_DIAGNOSTIC_PRETEST;
        else process.env.REQUIRE_DIAGNOSTIC_PRETEST = original;
      }
    });

    test('com REQUIRE_DIAGNOSTIC_PRETEST=false conclui sem diagnóstico (200)', async () => {
      const user = await registrarUsuario('onboarding-gate-desligado@test.local');
      const original = process.env.REQUIRE_DIAGNOSTIC_PRETEST;
      process.env.REQUIRE_DIAGNOSTIC_PRETEST = 'false';
      try {
        const response = await request(app).patch('/api/auth/onboarding')
          .set('Authorization', `Bearer ${user.token}`);
        expect(response.status).toBe(200);
        expect(response.body.sucesso).toBe(true);

        const saved = await get('SELECT onboarding_concluido FROM usuarios WHERE id = ?', [user.id]);
        expect(saved.onboarding_concluido).toBe(1);
      } finally {
        if (original === undefined) delete process.env.REQUIRE_DIAGNOSTIC_PRETEST;
        else process.env.REQUIRE_DIAGNOSTIC_PRETEST = original;
      }
    });

    test('conclui o onboarding com pré-teste concluído e persiste a flag (200)', async () => {
      const usuario = await get('SELECT id FROM usuarios WHERE email = ?', [validUser.email]);
      await marcarPretesteConcluido(usuario.id);

      const login = await request(app).post('/api/auth/login').send({ email: validUser.email, senha: validUser.senha });
      const response = await request(app).patch('/api/auth/onboarding')
        .set('Authorization', `Bearer ${login.body.dados.token}`);
      expect(response.status).toBe(200);
      expect(response.body.sucesso).toBe(true);

      const saved = await get('SELECT onboarding_concluido FROM usuarios WHERE email = ?', [validUser.email]);
      expect(saved.onboarding_concluido).toBe(1);
    });

    test('rejeita onboarding repetido (404) sem exigir diagnóstico novamente', async () => {
      const login = await request(app).post('/api/auth/login').send({ email: validUser.email, senha: validUser.senha });
      const response = await request(app).patch('/api/auth/onboarding')
        .set('Authorization', `Bearer ${login.body.dados.token}`);
      expect(response.status).toBe(404);
      expect(response.body.erro).toMatch(/onboarding já concluído/);
    });

    test('mantém 404 se outra requisição concluir o onboarding na janela de corrida', async () => {
      const user = await registrarUsuario('onboarding-corrida@test.local');
      await marcarPretesteConcluido(user.id);
      const spy = jest.spyOn(userModel, 'completeOnboarding').mockResolvedValue(false);
      try {
        const response = await request(app).patch('/api/auth/onboarding')
          .set('Authorization', `Bearer ${user.token}`);
        expect(response.status).toBe(404);
      } finally {
        spy.mockRestore();
      }
    });
  });

  describe('GET /health', () => {
    test('mantém 200 e expõe a disponibilidade de autenticação', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.autenticacaoDisponivel).toBe(Boolean(process.env.JWT_SECRET));
    });
  });

  describe('authMiddleware — configuração e token órfão', () => {
    test('sem JWT_SECRET responde 503 controlado em vez de 500 (P0)', async () => {
      const original = process.env.JWT_SECRET;
      const login = await request(app).post('/api/auth/login').send({ email: validUser.email, senha: validUser.senha });
      const token = login.body.dados.token;
      delete process.env.JWT_SECRET;
      try {
        const response = await request(app).get('/api/content/modulos').set('Authorization', `Bearer ${token}`);
        expect(response.status).toBe(503);
        expect(response.body.sucesso).toBe(false);
        expect(response.body.erro).toMatch(/autenticação indisponível/i);
      } finally {
        process.env.JWT_SECRET = original;
      }
    });

    test('token de usuário removido do banco é rejeitado com 401 (REM-08)', async () => {
      const user = await registrarUsuario('token-orfao@test.local');
      const original = await get('SELECT * FROM usuarios WHERE id = ?', [user.id]);
      const progresso = await all(
        'SELECT modulo_id, status, percentual FROM progresso_modulo WHERE usuario_id = ?',
        [user.id]
      );

      await run('DELETE FROM usuarios WHERE id = ?', [user.id]);
      try {
        const response = await request(app).get('/api/content/modulos')
          .set('Authorization', `Bearer ${user.token}`);
        expect(response.status).toBe(401);
        expect(response.body.sucesso).toBe(false);
        expect(response.body.erro).toBe('Sua sessão não corresponde a uma conta ativa. Faça login novamente.');
      } finally {
        // Restaura o usuário e seu progresso para não afetar os demais testes.
        await run(`INSERT INTO usuarios
          (id, nome, email, senha, nivel_ensino, data_cadastro, onboarding_concluido)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [original.id, original.nome, original.email, original.senha,
          original.nivel_ensino, original.data_cadastro, original.onboarding_concluido]);
        for (const item of progresso) {
          await run(`INSERT INTO progresso_modulo
            (usuario_id, modulo_id, status, percentual) VALUES (?, ?, ?, ?)`,
          [original.id, item.modulo_id, item.status, item.percentual]);
        }
      }
    });
  });

  describe('Swagger — configuração e anotações @openapi', () => {
    test('gera especificação com paths documentados (D-34 / REM-18)', () => {
      const { specs } = require('../../src/config/swagger');
      expect(Object.keys(specs.paths).length).toBeGreaterThan(0);
      expect(specs.paths).toHaveProperty('/auth/register.post');
      expect(specs.paths).toHaveProperty('/auth/login.post');
      expect(specs.paths).toHaveProperty('/auth/onboarding.patch');
      expect(specs.paths).toHaveProperty('/progress/quiz/submit.post');
      expect(specs.paths).toHaveProperty('/progress/certificado.get');
      expect(specs.paths).toHaveProperty('/diagnostic/.get');
    });
  });
});
