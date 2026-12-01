const fs = require('fs');
const os = require('os');
const path = require('path');

const isolatedDataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pb10-hardening-'));
process.env.NODE_ENV = 'test';
process.env.DATA_DIR = isolatedDataRoot;
process.env.DATABASE_URL = path.join(isolatedDataRoot, 'hardening.sqlite');
process.env.JWT_SECRET = 'pb10-hardening-secret';
delete process.env.USE_TURSO;
delete process.env.TURSO_DATABASE_URL;
delete process.env.TURSO_AUTH_TOKEN;

// O cliente é compartilhado entre os módulos isolados para que nenhum teste
// desta suíte tente conexão de rede: todas as transações são simuladas.
const mockCreateClient = jest.fn();
jest.mock('@libsql/client', () => ({ createClient: mockCreateClient }));

const db = require('../../src/config/database');
const { assertDatabaseConfiguration } = db;

afterAll(() => {
  db.close(() => fs.rmSync(isolatedDataRoot, { recursive: true, force: true }));
});

describe('PB-10: endurecimento da seleção de persistência', () => {
  test('credencial isolada fora de produção não cai em SQLite: exige o par completo', () => {
    expect(() => assertDatabaseConfiguration({
      NODE_ENV: 'staging',
      TURSO_DATABASE_URL: 'libsql://staging.turso.io'
    })).toThrow(/TURSO_AUTH_TOKEN/);

    expect(() => assertDatabaseConfiguration({
      NODE_ENV: 'development',
      TURSO_AUTH_TOKEN: 'token-sem-url'
    })).toThrow(/TURSO_DATABASE_URL/);
  });

  test('credenciais completas fora de produção selecionam Turso sem abrir conexão', () => {
    expect(assertDatabaseConfiguration({
      NODE_ENV: 'staging',
      TURSO_DATABASE_URL: 'https://staging.turso.io',
      TURSO_AUTH_TOKEN: 'token-de-staging'
    })).toBe('turso');
    expect(mockCreateClient).not.toHaveBeenCalled();
  });

  test('espaços em branco não contam como configuração e não ativam modo remoto', () => {
    expect(assertDatabaseConfiguration({
      NODE_ENV: 'test',
      TURSO_DATABASE_URL: '   ',
      TURSO_AUTH_TOKEN: '\t\n'
    })).toBe('sqlite');

    expect(() => assertDatabaseConfiguration({
      NODE_ENV: 'production',
      TURSO_DATABASE_URL: '  ',
      TURSO_AUTH_TOKEN: '   '
    })).toThrow(/TURSO_DATABASE_URL e TURSO_AUTH_TOKEN/);
  });

  test('URL e token são validados pelo valor trimado', () => {
    expect(assertDatabaseConfiguration({
      NODE_ENV: 'production',
      TURSO_DATABASE_URL: '  libsql://pb10.turso.io  ',
      TURSO_AUTH_TOKEN: '  token-valido  '
    })).toBe('turso');
  });

  test('URL malformada ou sem host é recusada antes de qualquer conexão', () => {
    expect(() => assertDatabaseConfiguration({
      NODE_ENV: 'production',
      TURSO_DATABASE_URL: 'nao-e-uma-url',
      TURSO_AUTH_TOKEN: 'token'
    })).toThrow(/TURSO_DATABASE_URL inválida/);

    expect(() => assertDatabaseConfiguration({
      NODE_ENV: 'production',
      TURSO_DATABASE_URL: 'libsql://',
      TURSO_AUTH_TOKEN: 'token'
    })).toThrow(/TURSO_DATABASE_URL com esquema/);
    expect(mockCreateClient).not.toHaveBeenCalled();
  });

  test('esquema remoto inaceitável falha com mensagem clara', () => {
    expect(() => assertDatabaseConfiguration({
      NODE_ENV: 'staging',
      TURSO_DATABASE_URL: 'ftp://pb10.turso.io',
      TURSO_AUTH_TOKEN: 'token'
    })).toThrow(/TURSO_DATABASE_URL com esquema "ftp:"/);
  });

  test('file: é recusado em produção e sem opt-in; aceito apenas com USE_TURSO=true fora de produção', () => {
    const fileConfig = { TURSO_DATABASE_URL: 'file:///tmp/pb10-local.sqlite', TURSO_AUTH_TOKEN: 'token' };

    expect(() => assertDatabaseConfiguration({ ...fileConfig, NODE_ENV: 'production' }))
      .toThrow(/file:.*USE_TURSO=true/);
    expect(() => assertDatabaseConfiguration({ ...fileConfig, NODE_ENV: 'staging' }))
      .toThrow(/file:.*USE_TURSO=true/);
    expect(assertDatabaseConfiguration({ ...fileConfig, NODE_ENV: 'test', USE_TURSO: 'true' }))
      .toBe('turso');
  });

  test('USE_TURSO é normalizado (trim e caixa)', () => {
    expect(assertDatabaseConfiguration({
      NODE_ENV: 'test',
      USE_TURSO: ' TRUE ',
      TURSO_DATABASE_URL: 'libsql://pb10.turso.io',
      TURSO_AUTH_TOKEN: 'token'
    })).toBe('turso');
  });
});

describe('PB-10: rollback de transação Turso sem mascarar a causa original', () => {
  const saved = {
    NODE_ENV: process.env.NODE_ENV,
    USE_TURSO: process.env.USE_TURSO,
    TURSO_DATABASE_URL: process.env.TURSO_DATABASE_URL,
    TURSO_AUTH_TOKEN: process.env.TURSO_AUTH_TOKEN,
    DATABASE_URL: process.env.DATABASE_URL
  };
  const url = '  libsql://pb10-mock.turso.io  ';
  const token = 'pb10-token-super-secreto';

  afterEach(() => {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  function loadTursoDb({ commit, rollback } = {}) {
    process.env.NODE_ENV = 'test';
    process.env.USE_TURSO = 'true';
    process.env.TURSO_DATABASE_URL = url;
    process.env.TURSO_AUTH_TOKEN = token;
    process.env.DATABASE_URL = ':memory:';

    const transaction = {
      execute: jest.fn().mockResolvedValue({ rows: [], rowsAffected: 0, lastInsertRowid: 1n }),
      commit: jest.fn().mockImplementation(commit || (async () => {})),
      rollback: jest.fn().mockImplementation(rollback || (async () => {}))
    };
    mockCreateClient.mockReturnValue({
      transaction: jest.fn().mockResolvedValue(transaction),
      execute: jest.fn(),
      batch: jest.fn()
    });

    let tursoDb;
    let tursoLogger;
    jest.isolateModules(() => {
      tursoLogger = require('../../src/config/logger');
      jest.spyOn(tursoLogger, 'error').mockImplementation(() => {});
      tursoDb = require('../../src/config/database');
    });
    return { tursoDb, transaction, errorSpy: tursoLogger.error };
  }

  test('rollback que falha com TRANSACTION_CLOSED não substitui o erro original', async () => {
    const rollbackError = new Error(`TRANSACTION_CLOSED em ${url} token=${token}`);
    rollbackError.code = 'TRANSACTION_CLOSED';
    const { tursoDb, transaction, errorSpy } = loadTursoDb({
      rollback: () => Promise.reject(rollbackError)
    });
    const originalError = new Error('falha de negócio ao gravar evidência');
    const work = jest.fn(async () => { throw originalError; });

    await expect(tursoDb.withTransaction(work)).rejects.toBe(originalError);
    expect(work).toHaveBeenCalledTimes(1);
    expect(transaction.rollback).toHaveBeenCalledTimes(1);
    expect(transaction.commit).not.toHaveBeenCalled();

    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Falha ao reverter transação Turso'),
      expect.objectContaining({ code: 'TRANSACTION_CLOSED' })
    );
    const logMeta = errorSpy.mock.calls.find((call) => String(call[0]).includes('reverter transação'))[1];
    expect(JSON.stringify(logMeta)).not.toContain(token);
    expect(JSON.stringify(logMeta)).not.toContain('libsql://');
  });

  test('rollback bem-sucedido preserva o erro original sem registrar falha', async () => {
    const { tursoDb, transaction, errorSpy } = loadTursoDb();
    const originalError = new Error('falha de validação na transação');

    await expect(tursoDb.withTransaction(async () => { throw originalError; })).rejects.toBe(originalError);
    expect(transaction.rollback).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  test('falha no commit com rollback também falho preserva o erro do commit', async () => {
    const commitError = new Error('commit recusado pelo servidor remoto');
    const { tursoDb, transaction, errorSpy } = loadTursoDb({
      commit: () => Promise.reject(commitError),
      rollback: () => Promise.reject(new Error('TRANSACTION_CLOSED'))
    });

    await expect(tursoDb.withTransaction(async () => 'valor')).rejects.toBe(commitError);
    expect(transaction.rollback).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  test('caminho feliz faz commit e não aciona rollback', async () => {
    const { tursoDb, transaction, errorSpy } = loadTursoDb();

    await expect(tursoDb.withTransaction(async (tx) => {
      await tx.run('SELECT 1');
      return 'resultado';
    })).resolves.toBe('resultado');
    expect(transaction.commit).toHaveBeenCalledTimes(1);
    expect(transaction.rollback).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  test('cliente remoto recebe URL e token trimados sem abrir conexão', () => {
    loadTursoDb();
    expect(mockCreateClient).toHaveBeenCalledWith({
      url: 'libsql://pb10-mock.turso.io',
      authToken: token
    });
  });
});
