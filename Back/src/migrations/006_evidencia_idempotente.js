const logger = require('../config/logger');

// PB-10: uma prática concluída deve ter no máximo uma evidência. O índice
// UNIQUE impede concorrência, mas nunca é aplicado de forma destrutiva sobre
// dados legados que já contenham duplicatas.
module.exports = {
  version: '006_evidencia_idempotente',

  up: async (db) => {
    const duplicatas = await db.all(`
      SELECT progresso_pratica_id, COUNT(*) AS total
        FROM evidencias
       GROUP BY progresso_pratica_id
      HAVING COUNT(*) > 1
       LIMIT 5
    `, []);

    if (duplicatas.length > 0) {
      logger.warn('[PB-10] Migration 006: índice UNIQUE de evidências não aplicado — ' +
        'existem evidências duplicadas para o mesmo progresso_pratica_id. ' +
        'Os dados legados foram preservados; normalize antes de aplicar o índice.', {
        duplicatas: duplicatas.map((linha) => ({
          progresso_pratica_id: linha.progresso_pratica_id,
          total: linha.total
        }))
      });
      return;
    }

    await db.run('CREATE UNIQUE INDEX IF NOT EXISTS uq_evidencias_progresso_pratica ON evidencias(progresso_pratica_id)');
  }
};
