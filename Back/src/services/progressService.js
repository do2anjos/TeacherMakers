const progressModel = require('../models/progressModel');
const contentModel = require('../models/contentModel');
const userModel = require('../models/userModel');
const contentService = require('./contentService');
const db = require('../config/database');
const storage = require('../config/storage');
const { ACHIEVEMENT_CATALOG, normalizeTitle, isSatisfiedBy } = require('../config/achievements');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const CERTIFICATE_HOURS = 40;

const progressService = {
  listarConquistas: async (userId) => {
    const earned = await queryAll(db, 'SELECT codigo, data_conquista FROM conquistas_usuario WHERE usuario_id = ?', [userId]);
    const earnedByCode = new Map(earned.map((row) => [row.codigo, row.data_conquista]));
    return ACHIEVEMENT_CATALOG.map((badge) => ({
      codigo: badge.codigo,
      nome: badge.nome,
      descricao: badge.descricao,
      desbloqueado: earnedByCode.has(badge.codigo),
      dataConquista: earnedByCode.get(badge.codigo) || null
    }));
  },

  completarAula: async (userId, aulaId) => {
    const aula = await contentModel.findAulaById(aulaId);
    if (!aula) {
      const erro = new Error('Aula não encontrada.');
      erro.status = 404;
      throw erro;
    }
    await contentService.assertModuleAvailable(userId, aula.modulo_id);

    const quizQuestions = await contentModel.findQuizByAulaId(aulaId);
    if (quizQuestions.length) {
      const answers = await progressModel.getQuizAnswersForAula(userId, aulaId);
      if (answers.length !== quizQuestions.length || answers.some((answer) => !answer.acertou)) {
        const erro = new Error('Responda corretamente a todas as questões do quiz antes de concluir a aula.');
        erro.status = 403;
        throw erro;
      }
    }

    await progressModel.upsertAulaProgress(userId, aulaId, 'concluido', true);
    await progressService.recalcularModulo(userId, aula.modulo_id);

    return { aulaId, moduloId: aula.modulo_id, status: 'concluido' };
  },

  recalcularModulo: async (userId, moduloId, executor = db) => {
    const [aulasTotais, praticasTotais, aulasProgresso, praticasProgresso, modulos] = await Promise.all([
      queryAll(executor, 'SELECT id FROM aulas WHERE modulo_id = ?', [moduloId]),
      queryAll(executor, 'SELECT id FROM praticas WHERE modulo_id = ?', [moduloId]),
      queryAll(executor, 'SELECT aula_id, status FROM progresso_aula WHERE usuario_id = ?', [userId]),
      queryAll(executor, 'SELECT pratica_id, status FROM progresso_pratica WHERE usuario_id = ?', [userId]),
      queryAll(executor, 'SELECT id, ordem FROM modulos ORDER BY ordem ASC', [])
    ]);

    const aulasModuloIds = aulasTotais.map(a => a.id);
    const praticasModuloIds = praticasTotais.map(p => p.id);

    const aulasConcluidas = aulasProgresso.filter(p =>
      aulasModuloIds.includes(p.aula_id) && p.status === 'concluido'
    );
    const praticasConcluidas = praticasProgresso.filter(p =>
      praticasModuloIds.includes(p.pratica_id) && p.status === 'concluido'
    );

    const totalItens = aulasTotais.length + praticasTotais.length;
    const totalConcluido = aulasConcluidas.length + praticasConcluidas.length;
    const percentual = totalItens ? Math.round((totalConcluido / totalItens) * 100) : 0;
    const status = percentual === 100 ? 'concluido' : (percentual > 0 ? 'em_andamento' : 'pendente');

    await queryRun(executor, `
      INSERT INTO progresso_modulo (usuario_id, modulo_id, status, percentual, estado_acesso)
      VALUES (?, ?, ?, ?, 'bloqueado')
      ON CONFLICT(usuario_id, modulo_id) DO UPDATE SET
        status = excluded.status,
        percentual = excluded.percentual,
        data_conclusao = CASE WHEN excluded.status = 'concluido' THEN CURRENT_TIMESTAMP ELSE data_conclusao END
    `, [userId, moduloId, status, percentual]);

    let previousComplete = true;
    for (const modulo of modulos) {
      const access = previousComplete ? 'available' : 'locked';
      await queryRun(executor, `
        INSERT INTO progresso_modulo (usuario_id, modulo_id, status, percentual, estado_acesso)
        VALUES (?, ?, 'pendente', 0, ?)
        ON CONFLICT(usuario_id, modulo_id) DO UPDATE SET estado_acesso = excluded.estado_acesso
      `, [userId, modulo.id, access]);
      const row = await queryGet(executor, 'SELECT status, percentual FROM progresso_modulo WHERE usuario_id = ? AND modulo_id = ?', [userId, modulo.id]);
      previousComplete = !!row && row.status === 'concluido' && row.percentual === 100;
    }

  },

  submeterRespostaQuiz: async (userId, questaoId, opcaoId) => {
    const questao = await contentModel.findQuestaoById(questaoId);
    if (!questao) { const erro = new Error('Questão não encontrada.'); erro.status = 404; throw erro; }
    await contentService.assertModuleAvailable(userId, questao.modulo_id);
    const opcao = await progressModel.findOpcaoById(opcaoId);
    if (!opcao || opcao.questoes_id !== parseInt(questaoId)) {
      const erro = new Error('Opção inválida para esta questão.');
      erro.status = 400;
      throw erro;
    }

    const acertou = !!opcao.correta;
    await progressModel.saveRespostaQuiz(userId, questaoId, opcaoId, acertou);

    return {
      acertou,
      mensagem: acertou ? 'Resposta correta!' : 'Resposta incorreta. Tente novamente.'
    };
  },

  finalizarPratica: async (userId, praticaId, diarioBordo, foto) => {
    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
      const erro = new Error('Usuário inválido.'); erro.status = 401; throw erro;
    }
    if (typeof diarioBordo !== 'string' || Array.from(diarioBordo.trim()).length < 100) {
      const erro = new Error('O Diário de Bordo deve conter pelo menos 100 caracteres.'); erro.status = 422; throw erro;
    }
    // Defesa em profundidade: o limite do multer protege a rota HTTP, mas o
    // serviço também pode ser chamado diretamente. Nunca grave um BLOB maior
    // que o limite configurado nem um buffer inválido.
    if (!foto || !Buffer.isBuffer(foto.buffer)) {
      const erro = new Error('É obrigatório anexar uma imagem.'); erro.status = 400; throw erro;
    }
    if (foto.buffer.length > storage.maxUploadBytes) {
      const erro = new Error('A imagem excede o tamanho máximo permitido.'); erro.status = 413; throw erro;
    }
    const { validateImage } = require('../utils/imageValidation');
    const imageError = validateImage(foto);
    if (imageError) { const erro = new Error(imageError); erro.status = 415; throw erro; }

    const practice = await contentModel.findPraticaById(praticaId);
    if (!practice) { const erro = new Error('Prática não encontrada.'); erro.status = 404; throw erro; }
    await contentService.assertModuleAvailable(userId, practice.modulo_id);
    const user = await queryGet(db, 'SELECT id FROM usuarios WHERE id = ?', [userId]);
    if (!user) { const erro = new Error('Usuário não encontrado.'); erro.status = 401; throw erro; }

    // A imagem é gravada como BLOB no banco (Turso/SQLite), sem depender de disco local.
    // Isso elimina a perda de evidências em filesystems efêmeros (ex.: Render free).
    const fotoToken = crypto.randomUUID();
    const fotoMime = foto.mimetype || 'application/octet-stream';
    const fotoBuffer = Buffer.from(foto.buffer);

    try {
      const result = await db.withTransaction(async (tx) => {
        await queryRun(tx, `
          INSERT INTO progresso_pratica (usuario_id, pratica_id, status, etapa_atual)
          VALUES (?, ?, 'concluido', 100)
          ON CONFLICT(usuario_id, pratica_id) DO UPDATE SET
            status = 'concluido', etapa_atual = 100, data_conclusao = CURRENT_TIMESTAMP
        `, [userId, praticaId]);
        await progressService.recalcularModulo(userId, practice.modulo_id, tx);
        const progresso = await queryGet(tx, 'SELECT id FROM progresso_pratica WHERE usuario_id = ? AND pratica_id = ?', [userId, praticaId]);
        if (!progresso) throw new Error('Não foi possível localizar o progresso recém-salvo.');

        const contexto = await buildEvidenceContext(tx, userId, practice);
        // PB-10: leitura + escrita atômicas. Duas submissões concorrentes da
        // mesma prática devem devolver a evidência já persistida, sem gravar
        // um segundo BLOB (o índice UNIQUE de 006 é a última linha de defesa).
        const existente = await findEvidenceByProgress(tx, progresso.id);
        if (existente) return idempotentEvidenceResult(existente, contexto, praticaId, practice);

        const evidence = await queryRun(tx, `
          INSERT INTO evidencias (progresso_pratica_id, diario_bordo, foto_url, foto_blob, foto_mime, foto_token)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [progresso.id, diarioBordo.trim(), `/api/progress/evidencias/${fotoToken}/foto`, fotoBuffer, fotoMime, fotoToken]);
        const saved = await queryGet(tx, 'SELECT data_envio FROM evidencias WHERE id = ?', [evidence.lastID]);
        const newBadges = await awardPracticeAchievements(tx, userId);

        return {
          sucesso: true,
          praticaId,
          moduloId: practice.modulo_id,
          evidenciaId: evidence.lastID,
          protocolo: `TM-E-${evidence.lastID}`,
          fotoUrl: `/api/progress/evidencias/${fotoToken}/foto`,
          dataEnvio: saved?.data_envio || new Date().toISOString(),
          progressoModulo: contexto.progressoModulo,
          proximoPasso: contexto.proximoPasso,
          novasConquistas: newBadges
        };
      });
      return result;
    } catch (error) {
      // Se o índice UNIQUE (ou um conflito de transação concorrente) impedir a
      // inserção, outra requisição já gravou a evidência: devolve a original.
      if (isEvidenceRaceError(error)) {
        const existente = await queryGet(db, `
          SELECT e.id, e.foto_url, e.foto_token, e.data_envio
            FROM evidencias e
            JOIN progresso_pratica pp ON pp.id = e.progresso_pratica_id
           WHERE pp.usuario_id = ? AND pp.pratica_id = ?
           ORDER BY e.id ASC LIMIT 1
        `, [userId, praticaId]);
        if (existente) {
          const contexto = await buildEvidenceContext(db, userId, practice);
          return idempotentEvidenceResult(existente, contexto, praticaId, practice);
        }
      }
      throw error;
    }
  },

  emitirCertificado: async (userId) => {
    // Reemissão não revalida o progresso (comportamento anterior preservado).
    const preexistente = await progressModel.findCertificadoByUser(userId);
    if (preexistente) return certificateResponse(preexistente, true);

    const [modulos, progressoModulos, user] = await Promise.all([
      contentModel.findAllModulos(),
      progressModel.getUserModulosProgress(userId),
      userModel.findById(userId)
    ]);

    const todosConcluidos = modulos.every((modulo) => {
      const progresso = progressoModulos.find((p) => Number(p.modulo_id) === Number(modulo.id));
      // Espelha contentService.js:116 (moduleComplete): o módulo intro é
      // concluído por usuarios.onboarding_concluido, sem linha em progresso_modulo.
      const concluidoPorOnboarding = isIntroModule(modulo) && !!user?.onboarding_concluido;
      const concluidoPorProgresso = !!progresso
        && progresso.status === 'concluido'
        && Number(progresso.percentual) === 100;
      return concluidoPorOnboarding || concluidoPorProgresso;
    });

    if (!todosConcluidos) {
      const erro = new Error('Você precisa concluir todos os módulos antes de emitir o certificado.');
      erro.status = 400;
      throw erro;
    }

    const codigo = `TM-${userId}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    try {
      return await db.withTransaction(async (tx) => {
        // Leitura + inserção atômicas: duas requisições paralelas não geram
        // dois registros (a tabela tem UNIQUE(usuario_id)).
        const existente = await progressModel.findCertificadoByUser(userId, tx);
        if (existente) return certificateResponse(existente, true);

        await progressModel.createCertificado(userId, codigo, CERTIFICATE_HOURS, tx);
        return { codigo, cargaHoraria: CERTIFICATE_HOURS, dataEmissao: new Date(), jaEmitido: false };
      });
    } catch (error) {
      // Violação de UNIQUE(usuario_id) (ou conflito de escrita concorrente)
      // significa que outra requisição emitiu primeiro: devolve o mesmo código.
      if (isCertificateRaceError(error)) {
        const existente = await progressModel.findCertificadoByUser(userId);
        if (existente) return certificateResponse(existente, true);
      }
      throw error;
    }
  },

  obterCertificado: async (userId) => {
    const existente = await progressModel.findCertificadoByUser(userId);
    if (!existente) return null;
    return {
      codigo: existente.codigo_validacao,
      cargaHoraria: existente.carga_horaria,
      dataEmissao: existente.data_emissao
    };
  },

  reconciliarArquivosOrfaos: async (executor = db) => {
    await storage.ensureStorage();
    const limpos = { temporarios: [], evidencias: [] };

    try {
      const tempFiles = await fs.readdir(storage.temporaryDir);
      for (const file of tempFiles) {
        if (file.endsWith('.part')) {
          const filePath = path.join(storage.temporaryDir, file);
          await fs.rm(filePath, { force: true }).catch(() => {});
          limpos.temporarios.push(file);
        }
      }
    } catch (_) {}

    try {
      const evidenceFiles = await fs.readdir(storage.evidenceDir);
      if (evidenceFiles.length > 0) {
        const rows = await queryAll(executor, 'SELECT foto_url FROM evidencias', []);
        const referencedFiles = new Set(
          rows.map((r) => (r.foto_url ? decodeURIComponent(r.foto_url.split('/').pop()) : null)).filter(Boolean)
        );
        for (const file of evidenceFiles) {
          if (!referencedFiles.has(file)) {
            const filePath = path.join(storage.evidenceDir, file);
            await fs.rm(filePath, { force: true }).catch(() => {});
            limpos.evidencias.push(file);
          }
        }
      }
    } catch (_) {}

    return limpos;
  },

  reconcileOrphans: async (executor = db) => {
    return progressService.reconciliarArquivosOrfaos(executor);
  }
};

function queryAll(executor, sql, params) {
  if (executor !== db) return executor.all(sql, params);
  return new Promise((resolve, reject) => executor.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows)));
}

function queryGet(executor, sql, params) {
  if (executor !== db) return executor.get(sql, params);
  return new Promise((resolve, reject) => executor.get(sql, params, (error, row) => error ? reject(error) : resolve(row)));
}

function queryRun(executor, sql, params) {
  if (executor !== db) return executor.run(sql, params);
  return new Promise((resolve, reject) => executor.run(sql, params, function(error) {
    if (error) reject(error); else resolve({ lastID: this.lastID, changes: this.changes });
  }));
}

async function buildEvidenceContext(executor, userId, practice) {
  const moduleProgress = await queryGet(executor, 'SELECT status, percentual FROM progresso_modulo WHERE usuario_id = ? AND modulo_id = ?', [userId, practice.modulo_id]);
  const modules = await queryAll(executor, 'SELECT id, titulo, ordem FROM modulos ORDER BY ordem ASC', []);
  const nextModule = moduleProgress?.status === 'concluido' && Number(moduleProgress.percentual) === 100
    ? modules.find((module) => module.ordem > practice.modulo_ordem) || null
    : { id: practice.modulo_id, titulo: practice.modulo_titulo, continuarNoModulo: true };
  return {
    progressoModulo: moduleProgress || { status: 'em_andamento', percentual: 0 },
    proximoPasso: nextModule ? { moduloId: nextModule.id, titulo: nextModule.titulo } : null
  };
}

function findEvidenceByProgress(executor, progressoId) {
  return queryGet(executor, `
    SELECT id, foto_url, foto_token, data_envio FROM evidencias
     WHERE progresso_pratica_id = ? ORDER BY id ASC LIMIT 1
  `, [progressoId]);
}

function idempotentEvidenceResult(existente, contexto, praticaId, practice) {
  return {
    sucesso: true,
    praticaId,
    moduloId: practice.modulo_id,
    evidenciaId: existente.id,
    protocolo: `TM-E-${existente.id}`,
    fotoUrl: existente.foto_url || (existente.foto_token ? `/api/progress/evidencias/${existente.foto_token}/foto` : null),
    dataEnvio: existente.data_envio || new Date().toISOString(),
    progressoModulo: contexto.progressoModulo,
    proximoPasso: contexto.proximoPasso,
    novasConquistas: []
  };
}

// Reconhece a violação do índice UNIQUE(progresso_pratica_id) e conflitos de
// escrita concorrente (SQLite/libsql), tratados como idempotência, não como 500.
function isEvidenceRaceError(error) {
  if (!error) return false;
  const code = String(error.code || '').toUpperCase();
  const message = String(error.message || '');
  if (code.startsWith('SQLITE_CONSTRAINT') ||
      ['SQLITE_BUSY', 'SQLITE_BUSY_SNAPSHOT', 'SQLITE_LOCKED'].includes(code)) return true;
  return /UNIQUE constraint failed:\s*evidencias\.progresso_pratica_id/i.test(message);
}

async function awardPracticeAchievements(executor, userId) {
  const completed = await executor.all(`
    SELECT p.titulo, p.tipo FROM praticas p
    JOIN progresso_pratica pp ON pp.pratica_id = p.id
    WHERE pp.usuario_id = ? AND pp.status = 'concluido'
  `, [userId]);
  // A prática atual já está marcada como concluída na transação, portanto
  // também faz parte de `completed`.
  const completedTitles = completed.map((item) => `${item.titulo || ''} ${item.tipo || ''}`);
  const candidates = ACHIEVEMENT_CATALOG
    .filter((badge) => isSatisfiedBy(badge, completedTitles))
    .map((badge) => ({ code: badge.codigo, name: badge.nome, description: badge.descricao }));

  const awarded = [];
  for (const badge of candidates) {
    const result = await executor.run('INSERT OR IGNORE INTO conquistas_usuario (usuario_id, codigo) VALUES (?, ?)', [userId, badge.code]);
    if (result.changes > 0) awarded.push(badge);
  }
  return awarded;
}

// Mesma regra de contentService.js:9-11 para identificar o módulo introdutório.
function isIntroModule(modulo) {
  return Number(modulo.id) === 0 || String(modulo.titulo || '').toLowerCase().includes('introdução');
}

function certificateResponse(registro, jaEmitido) {
  return {
    codigo: registro.codigo_validacao,
    cargaHoraria: registro.carga_horaria,
    dataEmissao: registro.data_emissao,
    jaEmitido
  };
}

// Reconhece violação de UNIQUE(usuario_id) e conflitos de transação concorrente
// (SQLite/libsql), que devem ser tratados como idempotência, não como 500.
function isCertificateRaceError(error) {
  if (!error) return false;
  const code = String(error.code || '').toUpperCase();
  const message = String(error.message || '');
  if (code.startsWith('SQLITE_CONSTRAINT') ||
      ['SQLITE_BUSY', 'SQLITE_BUSY_SNAPSHOT', 'SQLITE_LOCKED'].includes(code)) return true;
  return /UNIQUE constraint failed:\s*certificados\.(usuario_id|codigo_validacao)/i.test(message);
}

module.exports = progressService;
