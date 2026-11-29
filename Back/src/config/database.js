require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { createClient } = require('@libsql/client');
const path = require('path');
const fs = require('fs');
const logger = require('./logger');
const storage = require('./storage');

// PB-10: em produção (ou quando USE_TURSO=true é pedido explicitamente) a
// persistência remota é obrigatória. Sem URL/token, cair para um arquivo
// SQLite local é um fallback silencioso: em renderers efêmeros os dados e os
// BLOBs de evidência desaparecem no próximo restart. Falha explícita no boot.
// Credenciais Turso presentes fora de produção também selecionam o modo remoto:
// staging com configuração parcial não pode cair silenciosamente em SQLite.
const REMOTE_URL_SCHEMES = new Set(['libsql:', 'http:', 'https:']);

function assertDatabaseConfiguration(env = process.env) {
  const source = env || {};
  const production = source.NODE_ENV === 'production';
  const explicitlyRemote = String(source.USE_TURSO || '').trim().toLowerCase() === 'true';
  const url = String(source.TURSO_DATABASE_URL || '').trim();
  const token = String(source.TURSO_AUTH_TOKEN || '').trim();
  const hasUrl = url.length > 0;
  const hasToken = token.length > 0;

  if (!production && !explicitlyRemote && !hasUrl && !hasToken) return 'sqlite';

  const missing = [];
  if (!hasUrl) missing.push('TURSO_DATABASE_URL');
  if (!hasToken) missing.push('TURSO_AUTH_TOKEN');

  const reasons = [];
  if (production) reasons.push('NODE_ENV=production');
  if (explicitlyRemote) reasons.push('USE_TURSO=true');
  if (!production && !explicitlyRemote) reasons.push('credenciais Turso detectadas fora de produção');
  const reason = reasons.join(' + ');

  if (missing.length > 0) {
    const message = `[PB-10] Persistência remota obrigatória (${reason}), mas ${missing.join(' e ')} não foi configurado. ` +
      'Fallback silencioso para SQLite local bloqueado para evitar perda de dados e evidências em filesystem efêmero.';
    logger.error('CRITICAL: database persistence misconfiguration', { reason, missing });
    throw new Error(message);
  }

  // Validação sintática apenas: nenhuma conexão é aberta aqui. O cliente
  // libsql conecta sob demanda, quando a primeira consulta é executada.
  let parsed;
  try {
    parsed = new URL(url);
  } catch (_) {
    const message = '[PB-10] TURSO_DATABASE_URL inválida: informe uma URL absoluta com esquema ' +
      'libsql:, http: ou https: (file: somente com USE_TURSO=true fora de produção).';
    logger.error('CRITICAL: invalid TURSO_DATABASE_URL', { reason });
    throw new Error(message);
  }
  const scheme = parsed.protocol.toLowerCase();
  // file: é um arquivo local: nunca aceito em produção, apenas opt-in explícito.
  const fileAllowed = scheme === 'file:' && explicitlyRemote && !production;
  const validScheme = (REMOTE_URL_SCHEMES.has(scheme) && Boolean(parsed.hostname)) ||
    (fileAllowed && Boolean(parsed.pathname));
  if (!validScheme) {
    const detail = scheme === 'file:'
      ? ' file: aponta para arquivo local e pode perder dados em filesystem efêmero; use-o apenas com USE_TURSO=true fora de produção'
      : '';
    const message = `[PB-10] TURSO_DATABASE_URL com esquema "${scheme}" não é aceita. ` +
      `Esquemas remotos aceitos: libsql:, http:, https:.${detail}`;
    logger.error('CRITICAL: unsupported TURSO_DATABASE_URL scheme', { reason, scheme });
    throw new Error(message);
  }
  return 'turso';
}

const databaseMode = assertDatabaseConfiguration();
const isTurso = databaseMode === 'turso';
let db;

if (isTurso) {
    const client = createClient({
        url: String(process.env.TURSO_DATABASE_URL || '').trim(),
        authToken: String(process.env.TURSO_AUTH_TOKEN || '').trim(),
    });

    
    db = {
        all: (sql, params, callback) => {
            if (typeof params === 'function') { callback = params; params = []; }
            client.execute({ sql, args: params || [] })
                .then(rs => callback(null, rs.rows))
                .catch(err => callback(err));
        },
        get: (sql, params, callback) => {
            if (typeof params === 'function') { callback = params; params = []; }
            client.execute({ sql, args: params || [] })
                .then(rs => callback(null, rs.rows[0]))
                .catch(err => callback(err));
        },
        run: function(sql, params, callback) {
            if (typeof params === 'function') { callback = params; params = []; }
            client.execute({ sql, args: params || [] })
                .then(rs => {
                    if (callback) callback.call({ 
                        lastID: rs.lastInsertRowid ? Number(rs.lastInsertRowid) : null, 
                        changes: rs.rowsAffected 
                    }, null);
                })
                .catch(err => {
                    if (callback) callback(err);
                    else logger.error('Turso Execute Error:', err);
                });
        },
        exec: (sql, callback) => {
            const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
            client.batch(statements, 'write')
                .then(() => { if (callback) callback(null); })
                .catch(err => { if (callback) callback(err); });
        },
        serialize: (callback) => {
            callback();
        },
        close: (callback) => {
            if (callback) callback(null);
        },
        withTransaction: (work) => runTursoTransaction(client, work),
    };
    logger.info('Using Turso (LibSQL) database.');
} else {
    const sqlite3 = require('sqlite3').verbose();
    const dbPath = storage.databasePath;
    if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
            logger.error('Error connecting to the database:', err.message);
        } else {
            logger.info('Connected to the SQLite database.');
            db.run('PRAGMA foreign_keys = ON');
            db.run('PRAGMA busy_timeout = 5000');
        }
    });
    let memoryTransactionQueue = Promise.resolve();
    db.withTransaction = async (work) => {
        await storage.ensureStorage();
        // Um banco ':memory:' não pode ser reaberto em outra conexão: um novo
        // sqlite3.Database(':memory:') estaria vazio, sem o schema criado pelo
        // initDatabase. Nesse caso a transação usa a própria conexão, serializada.
        if (dbPath === ':memory:') {
            const pending = memoryTransactionQueue.then(() => runSqliteTransaction(createSqliteExecutor(db), work));
            memoryTransactionQueue = pending.catch(() => {});
            return pending;
        }
        const connection = new sqlite3.Database(dbPath);
        try {
            return await runSqliteTransaction(createSqliteExecutor(connection), work);
        } finally {
            await new Promise((resolve) => connection.close(() => resolve()));
        }
    };
}

async function runSqliteTransaction(executor, work) {
    await executor.run('PRAGMA foreign_keys = ON');
    await executor.run('PRAGMA busy_timeout = 5000');
    await executor.run('BEGIN IMMEDIATE');
    try {
        const result = await work(executor);
        await executor.run('COMMIT');
        return result;
    } catch (error) {
        try { await executor.run('ROLLBACK'); } catch (_) { /* Preserve the original failure. */ }
        throw error;
    }
}

function createSqliteExecutor(connection) {
    return {
        all: (sql, params = []) => new Promise((resolve, reject) => connection.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows))),
        get: (sql, params = []) => new Promise((resolve, reject) => connection.get(sql, params, (error, row) => error ? reject(error) : resolve(row))),
        run: (sql, params = []) => new Promise((resolve, reject) => connection.run(sql, params, function(error) {
            if (error) reject(error);
            else resolve({ lastID: this.lastID, changes: this.changes });
        }))
    };
}

async function runTursoTransaction(client, work) {
    const transaction = await client.transaction('write');
    const executor = createLibsqlExecutor(transaction);
    try {
        const result = await work(executor);
        await transaction.commit();
        return result;
    } catch (error) {
        try {
            await transaction.rollback();
        } catch (rollbackError) {
            // Uma falha no rollback (ex.: TRANSACTION_CLOSED) nunca deve
            // mascarar a causa original. O diagnóstico é registrado sem URLs
            // ou tokens, que não devem aparecer em logs.
            logger.error('[PB-10] Falha ao reverter transação Turso; erro original preservado', describeErrorForLog(rollbackError));
        }
        throw error;
    }
}

function describeErrorForLog(error) {
    const name = error && typeof error.name === 'string' ? error.name : 'Error';
    const code = error && typeof error.code === 'string' ? error.code : undefined;
    let message = error && typeof error.message === 'string' ? error.message : '';
    for (const secret of [process.env.TURSO_AUTH_TOKEN, process.env.TURSO_DATABASE_URL]) {
        const value = String(secret || '').trim();
        if (value) message = message.split(value).join('[REDACTED]');
    }
    message = message.replace(/\b(?:libsql|https?|file):\/\/[^\s"']+/gi, '[REDACTED_URL]');
    return { name, code, message: message.slice(0, 300) };
}

function createLibsqlExecutor(transaction) {
    return {
        all: async (sql, params = []) => (await transaction.execute({ sql, args: params })).rows,
        get: async (sql, params = []) => (await transaction.execute({ sql, args: params })).rows[0],
        run: async (sql, params = []) => {
            const result = await transaction.execute({ sql, args: params });
            return { lastID: result.lastInsertRowid ? Number(result.lastInsertRowid) : null, changes: result.rowsAffected };
        }
    };
}

let dbInitPromise;

function initDatabase() {
    if (dbInitPromise) return dbInitPromise;

    dbInitPromise = storage.ensureStorage().then(() => new Promise((resolve, reject) => {
        const schema = `
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nome TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                senha TEXT NOT NULL,
                nivel_ensino TEXT NOT NULL,
                data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
                onboarding_concluido BOOLEAN DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS modulos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                titulo TEXT NOT NULL,
                descricao TEXT,
                cor TEXT NOT NULL,
                ordem INTEGER UNIQUE NOT NULL
            );

            CREATE TABLE IF NOT EXISTS aulas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                modulo_id INTEGER NOT NULL,
                titulo TEXT NOT NULL,
                subtitulo TEXT,
                descricao TEXT,
                tipo TEXT NOT NULL,
                url_video TEXT,
                duracao_min INTEGER,
                ordem INTEGER NOT NULL,
                FOREIGN KEY (modulo_id) REFERENCES modulos (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS quizzes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                aula_id INTEGER UNIQUE NOT NULL,
                FOREIGN KEY (aula_id) REFERENCES aulas (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS questoes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                quiz_id INTEGER NOT NULL,
                pergunta TEXT NOT NULL,
                ordem INTEGER NOT NULL,
                FOREIGN KEY (quiz_id) REFERENCES quizzes (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS opcoes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                questoes_id INTEGER NOT NULL,
                texto TEXT NOT NULL,
                correta BOOLEAN NOT NULL,
                ordem INTEGER NOT NULL,
                FOREIGN KEY (questoes_id) REFERENCES questoes (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS praticas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                modulo_id INTEGER NOT NULL,
                aula_id INTEGER UNIQUE,
                tipo TEXT NOT NULL,
                titulo TEXT NOT NULL,
                subtitulo TEXT,
                icone TEXT,
                FOREIGN KEY (modulo_id) REFERENCES modulos (id) ON DELETE CASCADE,
                FOREIGN KEY (aula_id) REFERENCES aulas (id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS etapas_pratica (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pratica_id INTEGER NOT NULL,
                titulo TEXT NOT NULL,
                texto_instrucao TEXT NOT NULL,
                instrucao_professor TEXT,
                ordem INTEGER NOT NULL,
                FOREIGN KEY (pratica_id) REFERENCES praticas (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS progresso_modulo (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario_id INTEGER NOT NULL,
                modulo_id INTEGER NOT NULL,
                status TEXT NOT NULL,
                percentual INTEGER DEFAULT 0,
                data_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
                data_conclusao DATETIME,
                UNIQUE(usuario_id, modulo_id),
                FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE,
                FOREIGN KEY (modulo_id) REFERENCES modulos (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS progresso_aula (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario_id INTEGER NOT NULL,
                aula_id INTEGER NOT NULL,
                status TEXT NOT NULL,
                video_assistido BOOLEAN DEFAULT 0,
                data_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
                data_conclusao DATETIME,
                minutos_estudo INTEGER DEFAULT 0,
                UNIQUE(usuario_id, aula_id),
                FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE,
                FOREIGN KEY (aula_id) REFERENCES aulas (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS resposta_quiz (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario_id INTEGER NOT NULL,
                questao_id INTEGER NOT NULL,
                opcao_id INTEGER NOT NULL,
                acertou BOOLEAN NOT NULL,
                tentativas INTEGER DEFAULT 1,
                data_resposta DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(usuario_id, questao_id),
                FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE,
                FOREIGN KEY (questao_id) REFERENCES questoes (id) ON DELETE CASCADE,
                FOREIGN KEY (opcao_id) REFERENCES opcoes (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS progresso_pratica (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario_id INTEGER NOT NULL,
                pratica_id INTEGER NOT NULL,
                status TEXT NOT NULL,
                etapa_atual INTEGER DEFAULT 1,
                data_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
                data_conclusao DATETIME,
                UNIQUE(usuario_id, pratica_id),
                FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE,
                FOREIGN KEY (pratica_id) REFERENCES praticas (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS evidencias (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                progresso_pratica_id INTEGER NOT NULL,
                diario_bordo TEXT,
                foto_url TEXT,
                foto_blob BLOB,
                foto_mime TEXT,
                foto_token TEXT,
                data_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (progresso_pratica_id) REFERENCES progresso_pratica (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS certificados (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario_id INTEGER UNIQUE NOT NULL,
                codigo_validacao TEXT UNIQUE NOT NULL,
                data_emissao DATETIME DEFAULT CURRENT_TIMESTAMP,
                carga_horaria INTEGER NOT NULL,
                FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
            );

        `;

        db.exec(schema, (err) => {
            if (err) {
                logger.error('Failed to initialize database schema:', err);
                reject(err);
            } else {
                runMigrations()
                    .then(() => { logger.info('Database schema initialized.'); resolve(); })
                    .catch(reject);
            }
        });
    }));

    return dbInitPromise;
}

async function runMigrations() {
    await new Promise((resolve, reject) => db.run(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version TEXT PRIMARY KEY,
            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (error) => error ? reject(error) : resolve()));
    const migrationsDirectory = path.resolve(__dirname, '../migrations');
    const migrations = fs.readdirSync(migrationsDirectory).filter((name) => name.endsWith('.js')).sort();
    for (const filename of migrations) {
        const migration = require(path.join(migrationsDirectory, filename));
        const applied = await new Promise((resolve, reject) => db.get('SELECT version FROM schema_migrations WHERE version = ?', [migration.version], (error, row) => error ? reject(error) : resolve(row)));
        if (applied) continue;
        await db.withTransaction(async (tx) => {
            await migration.up(tx);
            await tx.run('INSERT INTO schema_migrations (version) VALUES (?)', [migration.version]);
        });
        logger.info(`Database migration applied: ${migration.version}`);
    }
}

module.exports = db;
module.exports.initDatabase = initDatabase;
module.exports.isTurso = isTurso;
module.exports.databaseMode = databaseMode;
module.exports.assertDatabaseConfiguration = assertDatabaseConfiguration;
module.exports.storage = storage;
