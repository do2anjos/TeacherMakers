const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const isolatedDataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pb10-config-'));
process.env.NODE_ENV = 'test';
process.env.DATA_DIR = isolatedDataRoot;
process.env.DATABASE_URL = path.join(isolatedDataRoot, 'config.sqlite');
process.env.JWT_SECRET = 'pb10-config-secret';
delete process.env.USE_TURSO;
delete process.env.TURSO_DATABASE_URL;
delete process.env.TURSO_AUTH_TOKEN;

const { assertDatabaseConfiguration } = require('../../src/config/database');

const backRoot = path.resolve(__dirname, '../..');

afterAll(() => {
  const db = require('../../src/config/database');
  db.close(() => fs.rmSync(isolatedDataRoot, { recursive: true, force: true }));
});

function boot(env) {
  const childEnv = { ...process.env };
  delete childEnv.TURSO_DATABASE_URL;
  delete childEnv.TURSO_AUTH_TOKEN;
  delete childEnv.USE_TURSO;
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined || value === null) delete childEnv[key];
    else childEnv[key] = String(value);
  }
  const script = "const config = require('./src/config/database'); console.log('MODE=' + config.databaseMode + ' TURSO=' + config.isTurso);";
  return spawnSync(process.execPath, ['-e', script], {
    cwd: backRoot,
    env: childEnv,
    encoding: 'utf8',
    timeout: 30000
  });
}

describe('PB-10: seleção de persistência e fail-fast de configuração', () => {
  test('produção sem credenciais Turso falha com mensagem explícita (sem fallback para SQLite local)', () => {
    expect(() => assertDatabaseConfiguration({
      NODE_ENV: 'production',
      DATABASE_URL: path.join(isolatedDataRoot, 'local.sqlite')
    })).toThrow(/TURSO_DATABASE_URL e TURSO_AUTH_TOKEN/);
  });

  test('produção com apenas a URL ainda falha pelo token ausente', () => {
    expect(() => assertDatabaseConfiguration({
      NODE_ENV: 'production',
      TURSO_DATABASE_URL: 'libsql://pb10-fake.turso.io'
    })).toThrow(/TURSO_AUTH_TOKEN/);
  });

  test('USE_TURSO=true também exige token completo fora de produção', () => {
    expect(() => assertDatabaseConfiguration({
      NODE_ENV: 'test',
      USE_TURSO: 'true',
      TURSO_DATABASE_URL: 'libsql://pb10-fake.turso.io',
      TURSO_AUTH_TOKEN: ''
    })).toThrow(/TURSO_AUTH_TOKEN/);
  });

  test('configuração remota completa seleciona Turso; dev/test sem TURSO permanece em SQLite', () => {
    expect(assertDatabaseConfiguration({
      NODE_ENV: 'production',
      TURSO_DATABASE_URL: 'libsql://pb10-fake.turso.io',
      TURSO_AUTH_TOKEN: 'fake-token'
    })).toBe('turso');
    expect(assertDatabaseConfiguration({ NODE_ENV: 'test' })).toBe('sqlite');
    expect(assertDatabaseConfiguration({ NODE_ENV: 'development', DATABASE_URL: 'database.sqlite' })).toBe('sqlite');
  });

  test('boot em subprocesso: produção sem TURSO aborta antes de criar qualquer banco local', () => {
    const forbiddenDatabase = path.join(isolatedDataRoot, 'producao-sem-turso.sqlite');
    const result = boot({ NODE_ENV: 'production', DATA_DIR: isolatedDataRoot, DATABASE_URL: forbiddenDatabase });

    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/PB-10/);
    expect(result.stderr).toMatch(/TURSO_DATABASE_URL/);
    expect(result.stderr).toMatch(/TURSO_AUTH_TOKEN/);
    expect(result.stdout).not.toMatch(/MODE=/);
    expect(fs.existsSync(forbiddenDatabase)).toBe(false);
  });

  test('boot em subprocesso: produção com TURSO configurado seleciona modo remoto', () => {
    const result = boot({
      NODE_ENV: 'production',
      TURSO_DATABASE_URL: 'libsql://pb10-fake.turso.io',
      TURSO_AUTH_TOKEN: 'fake-token'
    });

    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/MODE=turso TURSO=true/);
  });

  test('boot em subprocesso: desenvolvimento continua em SQLite local', () => {
    const result = boot({ NODE_ENV: 'development' });

    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/MODE=sqlite TURSO=false/);
  });
});
