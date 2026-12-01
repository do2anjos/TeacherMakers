const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const backRoot = path.resolve(__dirname, '../..');
const packageJsonPath = path.join(backRoot, 'package.json');
const localScriptPath = path.join(backRoot, 'scripts', 'pb10-local-restart-check.js');
const remoteScriptPath = path.join(backRoot, 'scripts', 'pb10-remote-verify.js');

const BASE_KEYS = [
  'PB10_REMOTE_VERIFY', 'PB10_REMOTE_TARGET', 'PB10_REMOTE_ALLOWED_HOST',
  'TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN', 'JWT_SECRET',
  'PB10_REMOTE_ALLOW_RESTART', 'RENDER_API_KEY', 'PB10_RENDER_SERVICE_ID',
  'PB10_RENDER_ALLOWED_SERVICE_IDS'
];

const VALID_BASE = {
  NODE_ENV: 'test',
  PB10_REMOTE_VERIFY: '1',
  PB10_REMOTE_TARGET: 'staging',
  PB10_REMOTE_ALLOWED_HOST: 'pb10-synthetic.invalid',
  TURSO_DATABASE_URL: 'libsql://pb10-synthetic.invalid',
  TURSO_AUTH_TOKEN: 'fake-token-never-used',
  JWT_SECRET: 'fake-secret-never-used'
};

function childEnv(overrides = {}, remove = []) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^(CI|GITHUB_|JENKINS|TF_BUILD|BUILD_NUMBER)/i.test(key)) delete env[key];
  }
  for (const key of BASE_KEYS) delete env[key];
  Object.assign(env, overrides);
  // Remoções vêm por último: o chamador pode querer suprimir até mesmo um
  // valor presente em VALID_BASE para provar um portão fail-closed.
  for (const key of remove) delete env[key];
  return env;
}

function runNode(scriptPath, { env = {}, args = [], remove = [] } = {}) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: backRoot,
    env: childEnv(env, remove),
    encoding: 'utf8',
    timeout: 60000
  });
}

function runRemote({ env = {}, args = ['--pb10-remote-verify'], remove = [] } = {}) {
  return runNode(remoteScriptPath, { env: { ...VALID_BASE, ...env }, args, remove });
}

describe('PB-10: automação local/remota segura (guards e scripts npm)', () => {
  test('scripts npm expõem os dois verificadores sem alterar test/test:coverage', () => {
    const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    expect(pkg.scripts['pb10:verify:local']).toBe('node scripts/pb10-local-restart-check.js');
    expect(pkg.scripts['pb10:verify:remote']).toBe('node scripts/pb10-remote-verify.js');
    expect(pkg.scripts.test).toBe('jest --runInBand');
    expect(pkg.scripts['test:coverage']).toBe('jest --runInBand --coverage');
    expect(pkg.scripts.test).not.toContain('remote-verify');
    expect(pkg.scripts['test:coverage']).not.toContain('remote-verify');
  });

  test('script local usa tmp isolado, ambiente de teste, novo processo e cleanup em finally', () => {
    const source = fs.readFileSync(localScriptPath, 'utf8');
    for (const marker of [
      'mkdtempSync', "NODE_ENV = 'test'", 'process.env.JWT_SECRET', 'DATABASE_URL',
      'supertest', 'spawnSync', 'sha256', 'finally', 'rmSync', 'PB10_LOCAL_OK=1'
    ]) {
      expect(source).toContain(marker);
    }
  });

  test('script remoto contém todos os portões fail-closed e o restart triplo-guardado', () => {
    const source = fs.readFileSync(remoteScriptPath, 'utf8');
    for (const marker of [
      'ciBlockers', 'GITHUB_', 'TF_BUILD', 'BUILD_NUMBER',
      '--pb10-remote-verify', "PB10_REMOTE_VERIFY !== '1'",
      "PB10_REMOTE_TARGET !== 'staging'", 'PB10_REMOTE_ALLOWED_HOST',
      'TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN', 'JWT_SECRET',
      'PB10_REMOTE_ALLOW_RESTART', 'RENDER_API_KEY', 'PB10_RENDER_SERVICE_ID',
      'PB10_RENDER_ALLOWED_SERVICE_IDS', 'spawnSync', 'PB10_REMOTE_RESTART=',
      // O leitor remoto precisa enviar a sessão do dono: sem isto, o
      // isolamento L1 do controlador devolve 404 e a verificação nunca passa.
      'user: { id: '
    ]) {
      expect(source).toContain(marker);
    }
  });

  test('CI bloqueia o verificador remoto antes de qualquer conexão', () => {
    for (const marker of [{ CI: 'true' }, { GITHUB_ACTIONS: '1' }, { JENKINS_URL: 'http://jenkins.invalid' }, { TF_BUILD: 'True' }, { BUILD_NUMBER: '1' }]) {
      const result = runRemote({ env: marker });
      expect(result.status).toBe(1);
      expect(result.stderr).toMatch(/BLOQUEADO/);
      expect(result.stderr).toMatch(/CI detectado/);
      expect(result.stdout).not.toMatch(/PB10_REMOTE_OK/);
    }
  });

  test('sem a flag --pb10-remote-verify o verificador remoto é recusado', () => {
    const result = runRemote({ args: [] });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/--pb10-remote-verify/);
  });

  test('sem PB10_REMOTE_VERIFY=1 ou com target diferente de staging o verificador é recusado', () => {
    const semFlagEnv = runRemote({ remove: ['PB10_REMOTE_VERIFY'] });
    expect(semFlagEnv.status).toBe(1);
    expect(semFlagEnv.stderr).toMatch(/PB10_REMOTE_VERIFY/);

    const targetErrado = runRemote({ env: { PB10_REMOTE_TARGET: 'production' } });
    expect(targetErrado.status).toBe(1);
    expect(targetErrado.stderr).toMatch(/PB10_REMOTE_TARGET/);
  });

  test('credenciais ausentes são recusadas por nome, sem imprimir valores', () => {
    const result = runRemote({ remove: ['TURSO_AUTH_TOKEN', 'JWT_SECRET'] });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/TURSO_AUTH_TOKEN/);
    expect(result.stderr).toMatch(/JWT_SECRET/);
    expect(result.stderr).not.toMatch(/fake-token-never-used/);
    expect(result.stderr).not.toMatch(/fake-secret-never-used/);
  });

  test('host fora da allowlist é recusado sem imprimir segredos', () => {
    const result = runRemote({ env: { TURSO_DATABASE_URL: 'libsql://db-evil.example.invalid' } });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/allowlist/);
    expect(result.stderr).not.toMatch(/fake-token-never-used/);
    expect(result.stdout).not.toMatch(/PB10_REMOTE_OK/);
  });

  test('restart exige confirmação extra, chave Render e serviço allowlistado', () => {
    const semChave = runRemote({ env: { PB10_REMOTE_ALLOW_RESTART: '1' }, remove: ['RENDER_API_KEY'] });
    expect(semChave.status).toBe(1);
    expect(semChave.stderr).toMatch(/RENDER_API_KEY/);

    const servicoFora = runRemote({
      env: {
        PB10_REMOTE_ALLOW_RESTART: '1',
        RENDER_API_KEY: 'fake-render-key',
        PB10_RENDER_SERVICE_ID: 'srv-malicioso',
        PB10_RENDER_ALLOWED_SERVICE_IDS: 'srv-permitido'
      }
    });
    expect(servicoFora.status).toBe(1);
    expect(servicoFora.stderr).toMatch(/allowlist de serviços/);
    expect(servicoFora.stderr).not.toMatch(/fake-render-key/);
  });

  test('verificação local real: upload, restart em novo processo e comparação sha256/MIME/progresso', () => {
    const result = runNode(localScriptPath);
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/PB10_LOCAL_OK=1/);
    expect(result.stdout).toMatch(/mime=image\/png/);
    expect(result.stdout).toMatch(/status=concluido etapa_atual=100/);
    expect(result.stdout).toMatch(/sha256=[0-9a-f]{64}/);
  });
});
