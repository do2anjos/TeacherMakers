const db = require('../config/database');

// Ponto único de acesso às tabelas diagnósticas. Toda consulta é sempre
// parametrizada por usuario_id (ou por diagnostico_id já validado) para manter
// o isolamento entre contas. O executor pode ser o db (callback) ou uma
// transação (Promise), conforme database.js.
function isCallbackExecutor(executor) {
  return typeof executor.withTransaction === 'function';
}

function get(executor, sql, params) {
  if (!isCallbackExecutor(executor)) return executor.get(sql, params);
  return new Promise((resolve, reject) => executor.get(sql, params, (error, row) => error ? reject(error) : resolve(row)));
}

function all(executor, sql, params) {
  if (!isCallbackExecutor(executor)) return executor.all(sql, params);
  return new Promise((resolve, reject) => executor.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows)));
}

function run(executor, sql, params) {
  if (!isCallbackExecutor(executor)) return executor.run(sql, params);
  return new Promise((resolve, reject) => executor.run(sql, params, function(error) {
    if (error) reject(error); else resolve(this);
  }));
}

const diagnosticModel = {
  findAttempt: (userId, tipo, executor = db) =>
    get(executor, 'SELECT * FROM diagnosticos WHERE usuario_id = ? AND tipo = ?', [userId, tipo]),

  findAnswers: (attemptId, executor = db) =>
    all(executor, 'SELECT questao_codigo, resposta FROM respostas_diagnostico WHERE diagnostico_id = ?', [attemptId]),

  ensureAttempt: async (executor, userId, tipo, versao) => {
    await run(executor, `
      INSERT OR IGNORE INTO diagnosticos
        (usuario_id, tipo, pontuacao, total_questoes, status, data_inicio, versao_conteudo)
      VALUES (?, ?, NULL, 10, 'in_progress', CURRENT_TIMESTAMP, ?)
    `, [userId, tipo, versao]);
    return get(executor, 'SELECT * FROM diagnosticos WHERE usuario_id = ? AND tipo = ?', [userId, tipo]);
  },

  setVersionIfNull: async (executor, userId, attemptId, versao) => {
    await run(executor, 'UPDATE diagnosticos SET versao_conteudo = ? WHERE id = ? AND versao_conteudo IS NULL', [versao, attemptId]);
    return get(executor, 'SELECT * FROM diagnosticos WHERE id = ? AND usuario_id = ?', [attemptId, userId]);
  },

  upsertAnswers: async (executor, attemptId, answers) => {
    for (const answer of answers) {
      await run(executor, `
        INSERT INTO respostas_diagnostico (diagnostico_id, questao_codigo, resposta, correta)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(diagnostico_id, questao_codigo)
          DO UPDATE SET resposta = excluded.resposta, correta = excluded.correta
      `, [attemptId, answer.questao_codigo, answer.resposta, answer.correta]);
    }
  },

  completeAttempt: (executor, attemptId, score) =>
    run(executor, "UPDATE diagnosticos SET pontuacao = ?, status = 'completed', data_conclusao = CURRENT_TIMESTAMP WHERE id = ?", [score, attemptId]),

  findPair: async (userId) => {
    const rows = await all(db, "SELECT * FROM diagnosticos WHERE usuario_id = ? AND tipo IN ('pre', 'pos')", [userId]);
    return {
      pre: rows.find((row) => row.tipo === 'pre') || null,
      pos: rows.find((row) => row.tipo === 'pos') || null
    };
  }
};

module.exports = diagnosticModel;
