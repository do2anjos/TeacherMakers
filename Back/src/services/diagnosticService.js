const fs = require('fs');
const path = require('path');
const db = require('../config/database');
const logger = require('../config/logger');
const userModel = require('../models/userModel');
const diagnosticModel = require('../models/diagnosticModel');

const backendRoot = path.resolve(__dirname, '../..');
const optionIds = ['A', 'B', 'C', 'D'];
let lastConfigurationLogSignature = null;

function logConfigurationState(level, state, details = {}) {
  const record = {
    environment: process.env.NODE_ENV || 'development',
    configuredFile: Boolean(process.env.DIAGNOSTIC_QUESTIONS_FILE),
    draftAuthorizationEnabled: process.env.DIAGNOSTIC_ALLOW_DRAFT_CONTENT === 'true',
    state,
    ...details
  };
  const signature = JSON.stringify(record);
  if (signature === lastConfigurationLogSignature) return;
  lastConfigurationLogSignature = signature;
  logger[level]('diagnostic_content_configuration', record);
}

function configurationError(code, message) {
  const error = new Error(message);
  error.status = 503;
  error.code = code;
  return error;
}

function validateQuestionBank(content) {
  if (!content || typeof content !== 'object' || Array.isArray(content) ||
      !content.metadata || typeof content.metadata !== 'object' ||
      !['approved', 'draft'].includes(content.metadata.status) ||
      typeof content.metadata.version !== 'string' || !content.metadata.version.trim() ||
      !Array.isArray(content.questions) || content.questions.length !== 10) {
    throw configurationError('DIAGNOSTIC_CONTENT_INVALID', 'O banco do pré-teste precisa declarar status, versão e exatamente dez questões.');
  }

  const questionIds = new Set();
  const prompts = new Set();
  for (const question of content.questions) {
    const normalizedPrompt = typeof question.prompt === 'string' ? question.prompt.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR') : '';
    if (!question.id || typeof question.id !== 'string' || questionIds.has(question.id) || !normalizedPrompt || prompts.has(normalizedPrompt) ||
        !Array.isArray(question.options) || question.options.length !== 4) {
      throw configurationError('DIAGNOSTIC_CONTENT_INVALID', 'O banco do pré-teste contém enunciados, identificadores ou alternativas inválidos.');
    }

    const ids = question.options.map((option) => option?.id);
    if (new Set(ids).size !== 4 || optionIds.some((id) => !ids.includes(id)) ||
        question.options.some((option) => typeof option.label !== 'string' || !option.label.trim()) ||
        typeof question.correctOptionId !== 'string' || ids.filter((id) => id === question.correctOptionId).length !== 1) {
      throw configurationError('DIAGNOSTIC_CONTENT_INVALID', 'Cada questão deve conter as alternativas A, B, C e D e uma única resposta correta válida.');
    }
    questionIds.add(question.id);
    prompts.add(normalizedPrompt);
  }

  return content;
}

function loadQuestionBank() {
  const configuredFile = process.env.DIAGNOSTIC_QUESTIONS_FILE;
  if (!configuredFile || !configuredFile.trim()) {
    logConfigurationState('warn', 'not_configured', { code: 'DIAGNOSTIC_CONTENT_NOT_CONFIGURED' });
    throw configurationError('DIAGNOSTIC_CONTENT_NOT_CONFIGURED', 'O pré-teste está indisponível porque o banco de questões não foi configurado.');
  }

  const filename = path.isAbsolute(configuredFile)
    ? path.normalize(configuredFile)
    : path.resolve(backendRoot, configuredFile);
  if (path.extname(filename).toLowerCase() !== '.json') {
    throw configurationError('DIAGNOSTIC_CONTENT_INVALID', 'O arquivo configurado para o pré-teste precisa estar no formato JSON.');
  }

  let raw;
  try {
    fs.accessSync(filename, fs.constants.R_OK);
    raw = fs.readFileSync(filename, 'utf8');
  } catch (cause) {
    const code = cause.code === 'ENOENT' ? 'DIAGNOSTIC_CONTENT_FILE_NOT_FOUND' : 'DIAGNOSTIC_CONTENT_UNREADABLE';
    logConfigurationState('warn', 'file_unavailable', { code });
    const message = cause.code === 'ENOENT'
      ? 'O arquivo configurado para o pré-teste não foi encontrado.'
      : 'O arquivo configurado para o pré-teste não pode ser lido.';
    throw configurationError(code, message);
  }

  let content;
  try {
    content = JSON.parse(raw);
  } catch (_) {
    logConfigurationState('warn', 'invalid_json', { code: 'DIAGNOSTIC_CONTENT_JSON_INVALID' });
    throw configurationError('DIAGNOSTIC_CONTENT_JSON_INVALID', 'O arquivo configurado para o pré-teste contém JSON inválido.');
  }
  try {
    content = validateQuestionBank(content);
  } catch (error) {
    logConfigurationState('warn', 'invalid_contract', { code: error.code || 'DIAGNOSTIC_CONTENT_INVALID' });
    throw error;
  }

  if (content.metadata.status === 'draft') {
    if (process.env.NODE_ENV === 'production') {
      logConfigurationState('error', 'draft_blocked_in_production', {
        code: 'DIAGNOSTIC_DRAFT_BLOCKED_IN_PRODUCTION', version: content.metadata.version
      });
      throw configurationError('DIAGNOSTIC_DRAFT_BLOCKED_IN_PRODUCTION', 'O conteúdo diagnóstico em rascunho está bloqueado em produção.');
    }
    if (process.env.NODE_ENV !== 'development' || process.env.DIAGNOSTIC_ALLOW_DRAFT_CONTENT !== 'true') {
      logConfigurationState('warn', 'draft_not_authorized', { version: content.metadata.version });
      throw configurationError('DIAGNOSTIC_DRAFT_NOT_AUTHORIZED', 'O banco de questões está em rascunho e requer autorização explícita em ambiente de desenvolvimento.');
    }
  }

  logConfigurationState(content.metadata.status === 'draft' ? 'warn' : 'info', 'loaded', {
    contentStatus: content.metadata.status,
    version: content.metadata.version,
    questionCount: content.questions.length
  });
  return content;
}

function versionMismatch() {
  const error = new Error('A tentativa foi iniciada com outra versão do pré-teste. Contate a equipe responsável para preservar as respostas.');
  error.status = 409;
  error.code = 'DIAGNOSTIC_CONTENT_VERSION_MISMATCH';
  return error;
}

async function requireActiveUserId(userId) {
  const normalizedId = Number(userId);
  if (!Number.isSafeInteger(normalizedId) || normalizedId <= 0 || !(await userModel.findById(normalizedId))) {
    const error = new Error('Sess\u00e3o inv\u00e1lida. Fa\u00e7a login novamente.');
    error.status = 401;
    error.code = 'DIAGNOSTIC_USER_INVALID';
    throw error;
  }
  return normalizedId;
}

function assertAttemptBelongsToUser(attempt, userId) {
  if (!attempt || !Number.isSafeInteger(Number(attempt.id)) || Number(attempt.usuario_id) !== userId ||
      !['in_progress', 'completed'].includes(attempt.status)) {
    const error = new Error('N\u00e3o foi poss\u00edvel recuperar a tentativa diagn\u00f3stica deste perfil.');
    error.status = 500;
    error.code = 'DIAGNOSTIC_ATTEMPT_INCONSISTENT';
    throw error;
  }
  return attempt;
}

// Erros de configuração do banco de questões são conhecidos e não devem bloquear
// a revisão de uma tentativa já concluída (REM-09). A divergência de versão NÃO
// é configuração: é conflito de estado (409) e precisa chegar ao cliente, senão
// questões da versão nova seriam exibidas junto com respostas da versão antiga.
function isKnownConfigurationError(error) {
  const code = error && error.code;
  if (code === 'DIAGNOSTIC_CONTENT_VERSION_MISMATCH') return false;
  return typeof code === 'string' &&
    (code.startsWith('DIAGNOSTIC_CONTENT_') || code.startsWith('DIAGNOSTIC_DRAFT_'));
}

function validationError(message) {
  const error = new Error(message);
  error.status = 422;
  return error;
}

// partial=true: 1..N respostas salvas sem fechar a tentativa (interrupção/retomada).
// partial=false: as 10 questões devem ser respondidas antes da conclusão.
function validateAnswers(submittedAnswers, questions, partial = false) {
  const tamanhoValido = Array.isArray(submittedAnswers) && (partial
    ? submittedAnswers.length >= 1 && submittedAnswers.length <= questions.length
    : submittedAnswers.length === questions.length);
  if (!tamanhoValido) {
    throw validationError(partial
      ? 'Informe ao menos uma resposta válida do pré-teste.'
      : 'Responda às 10 questões antes de concluir o pré-teste.');
  }

  const answerMap = new Map();
  for (const answer of submittedAnswers) {
    if (!answer?.questionId || !answer?.optionId || answerMap.has(answer.questionId)) {
      throw validationError('As respostas do pré-teste são inválidas ou duplicadas.');
    }
    answerMap.set(answer.questionId, answer.optionId);
  }
  if (!partial && questions.some((question) => !answerMap.has(question.id))) {
    throw validationError('É necessário responder a todas as questões.');
  }

  const questionsById = new Map(questions.map((question) => [question.id, question]));
  for (const [questionId, optionId] of answerMap) {
    const question = questionsById.get(questionId);
    if (!question || !question.options.some((option) => option.id === optionId)) {
      throw validationError('Uma ou mais alternativas não pertencem às questões apresentadas.');
    }
  }
  return answerMap;
}

function alreadyCompletedError() {
  const error = new Error('O pré-teste deste perfil já foi concluído.');
  error.status = 409;
  error.code = 'DIAGNOSTIC_ALREADY_COMPLETED';
  return error;
}

function attemptNotFoundError() {
  const error = new Error('Nenhuma tentativa diagnóstica foi registrada para este perfil.');
  error.status = 404;
  error.code = 'DIAGNOSTIC_ATTEMPT_NOT_FOUND';
  return error;
}

function invalidAttemptTypeError() {
  const error = new Error('Tipo de tentativa diagnóstica inválido. Use pre ou pos.');
  error.status = 400;
  error.code = 'DIAGNOSTIC_INVALID_TYPE';
  return error;
}

function montarRespostaDiagnostico(attempt, bank, answers, bancoIndisponivel = false) {
  const resposta = {
    attemptId: attempt.id,
    status: attempt.status,
    versaoConteudo: attempt.versao_conteudo || null,
    pontuacao: attempt.status === 'completed' ? attempt.pontuacao : null,
    totalQuestoes: 10,
    answers: Object.fromEntries(answers.map((answer) => [answer.questao_codigo, answer.resposta])),
    // As questões são devolvidas também após a conclusão para permitir a consulta das respostas.
    // Nunca expomos correctOptionId: o pré-teste é instrumento de percepção, não avaliativo.
    questions: bank ? bank.questions.map(({ id, prompt, options }) => ({ id, prompt, options })) : []
  };
  if (bancoIndisponivel) resposta.bancoIndisponivel = true;
  return resposta;
}

const diagnosticService = {
  initialize: async () => {
    try {
      const bank = loadQuestionBank();
      return { available: true, status: bank.metadata.status, version: bank.metadata.version, questionCount: bank.questions.length };
    } catch (error) {
      if (error.code === 'DIAGNOSTIC_CONTENT_NOT_CONFIGURED' || error.code === 'DIAGNOSTIC_CONTENT_FILE_NOT_FOUND' ||
          error.code === 'DIAGNOSTIC_CONTENT_UNREADABLE' || error.code === 'DIAGNOSTIC_CONTENT_JSON_INVALID' ||
          error.code === 'DIAGNOSTIC_CONTENT_INVALID' || error.code === 'DIAGNOSTIC_DRAFT_NOT_AUTHORIZED' ||
          error.code === 'DIAGNOSTIC_DRAFT_BLOCKED_IN_PRODUCTION') {
        return { available: false, code: error.code };
      }
      throw error;
    }
  },

  getForUser: async (userId) => {
    userId = await requireActiveUserId(userId);
    // REM-09: a tentativa é consultada ANTES do banco de questões. Quem já concluiu
    // não pode ser bloqueado por uma configuração inválida/ausente do pré-teste.
    let attempt = await diagnosticModel.findAttempt(userId, 'pre');

    if (attempt && attempt.status === 'completed') {
      let bank = null;
      let bancoIndisponivel = false;
      try {
        bank = loadQuestionBank();
        // A checagem de versão é preservada quando o banco está disponível.
        if (attempt.versao_conteudo && attempt.versao_conteudo !== bank.metadata.version) {
          throw versionMismatch();
        }
      } catch (error) {
        if (!isKnownConfigurationError(error)) throw error;
        // O aluno já concluiu: mantemos a revisão disponível, sem inventar questões.
        // Aviso controlado, sem path/stack (o problema é de configuração do servidor).
        logger.warn('diagnostic_review_bank_unavailable', { attemptId: attempt.id, code: error.code });
        bancoIndisponivel = true;
      }
      attempt = assertAttemptBelongsToUser(attempt, userId);
      const answers = await diagnosticModel.findAnswers(attempt.id);
      return montarRespostaDiagnostico(attempt, bank, answers, bancoIndisponivel);
    }

    // Sem tentativa ou com tentativa in_progress o banco continua sendo necessário
    // para criar/atualizar a tentativa: a indisponibilidade segue como 503 legível.
    const bank = loadQuestionBank();
    if (!attempt) {
      attempt = await db.withTransaction((tx) => diagnosticModel.ensureAttempt(tx, userId, 'pre', bank.metadata.version));
    } else if (!attempt.versao_conteudo && attempt.status === 'in_progress') {
      attempt = await db.withTransaction((tx) => diagnosticModel.setVersionIfNull(tx, userId, attempt.id, bank.metadata.version));
    }
    attempt = assertAttemptBelongsToUser(attempt, userId);
    // INSERT OR IGNORE pode ter encontrado uma linha criada por outra requisição
    // (troca de versão durante o deploy). Nunca entregue questões de um banco
    // diferente do registrado na tentativa: isso misturaria instrumento e histórico.
    if (attempt.versao_conteudo && attempt.versao_conteudo !== bank.metadata.version) {
      throw versionMismatch();
    }

    const answers = await diagnosticModel.findAnswers(attempt.id);
    return montarRespostaDiagnostico(attempt, bank, answers);
  },

  submit: async (userId, submittedAnswers) => {
    userId = await requireActiveUserId(userId);
    const bank = loadQuestionBank();
    const questions = bank.questions;
    const answerMap = validateAnswers(submittedAnswers, questions, false);

    return db.withTransaction(async (tx) => {
      const attempt = assertAttemptBelongsToUser(
        await diagnosticModel.ensureAttempt(tx, userId, 'pre', bank.metadata.version), userId
      );
      if (attempt.status === 'completed') throw alreadyCompletedError();
      if (attempt.versao_conteudo && attempt.versao_conteudo !== bank.metadata.version) throw versionMismatch();
      if (!attempt.versao_conteudo) {
        await diagnosticModel.setVersionIfNull(tx, userId, attempt.id, bank.metadata.version);
      }
      let score = 0;
      const answers = [];
      for (const question of questions) {
        const selected = answerMap.get(question.id);
        const correct = selected === question.correctOptionId;
        score += correct ? 1 : 0;
        answers.push({ questao_codigo: question.id, resposta: selected, correta: correct ? 1 : 0 });
      }
      await diagnosticModel.upsertAnswers(tx, attempt.id, answers);
      await diagnosticModel.completeAttempt(tx, attempt.id, score);
      return { attemptId: attempt.id, versaoConteudo: bank.metadata.version, pontuacao: score, totalQuestoes: 10, percentual: score * 10, status: 'completed' };
    });
  },

  // Interrupção/retomada: grava respostas parciais sem calcular nota nem fechar a
  // tentativa. O GET seguinte devolve essas respostas ao mesmo usuário autenticado.
  saveAnswers: async (userId, submittedAnswers) => {
    userId = await requireActiveUserId(userId);
    const bank = loadQuestionBank();
    const answerMap = validateAnswers(submittedAnswers, bank.questions, true);

    return db.withTransaction(async (tx) => {
      let attempt = assertAttemptBelongsToUser(
        await diagnosticModel.ensureAttempt(tx, userId, 'pre', bank.metadata.version), userId
      );
      if (attempt.status === 'completed') throw alreadyCompletedError();
      if (attempt.versao_conteudo && attempt.versao_conteudo !== bank.metadata.version) throw versionMismatch();
      if (!attempt.versao_conteudo) {
        // A linha devolvida pelo modelo já contém a versão gravada: usá-la evita
        // responder versaoConteudo: null para uma tentativa recém-versionada.
        attempt = assertAttemptBelongsToUser(
          await diagnosticModel.setVersionIfNull(tx, userId, attempt.id, bank.metadata.version), userId
        );
      }
      const questionsById = new Map(bank.questions.map((question) => [question.id, question]));
      const answers = [...answerMap].map(([questao_codigo, resposta]) => ({
        questao_codigo,
        resposta,
        correta: resposta === questionsById.get(questao_codigo).correctOptionId ? 1 : 0
      }));
      await diagnosticModel.upsertAnswers(tx, attempt.id, answers);
      return montarRespostaDiagnostico(attempt, bank, await diagnosticModel.findAnswers(attempt.id, tx));
    });
  },

  // Consulta somente leitura de uma tentativa por tipo ('pre'/'pos'). Não cria
  // tentativa, não expõe gabarito e nunca inventa pós-teste inexistente.
  getAttemptForUser: async (userId, tipo) => {
    userId = await requireActiveUserId(userId);
    const normalizedTipo = typeof tipo === 'string' ? tipo.toLowerCase() : '';
    if (!['pre', 'pos'].includes(normalizedTipo)) throw invalidAttemptTypeError();
    const attempt = await diagnosticModel.findAttempt(userId, normalizedTipo);
    if (!attempt) throw attemptNotFoundError();

    let bank = null;
    let bancoIndisponivel = false;
    try {
      bank = loadQuestionBank();
      if (attempt.versao_conteudo && attempt.versao_conteudo !== bank.metadata.version) throw versionMismatch();
    } catch (error) {
      if (!isKnownConfigurationError(error)) throw error;
      logger.warn('diagnostic_attempt_bank_unavailable', { attemptId: attempt.id, tipo: normalizedTipo, code: error.code });
      bancoIndisponivel = true;
    }

    assertAttemptBelongsToUser(attempt, userId);
    return montarRespostaDiagnostico(attempt, bank, await diagnosticModel.findAnswers(attempt.id), bancoIndisponivel);
  },

  // Pareamento técnico: as duas tentativas da MESMA conta, sem expor e-mail ou
  // dados de outras contas. 'pareado' indica presença das duas linhas, não juízo
  // sobre a qualidade/colheita científica dos dados.
  getPairForUser: async (userId) => {
    userId = await requireActiveUserId(userId);
    const pair = await diagnosticModel.findPair(userId);
    const summarize = (attempt) => attempt ? {
      attemptId: attempt.id,
      tipo: attempt.tipo,
      status: attempt.status,
      versaoConteudo: attempt.versao_conteudo || null,
      pontuacao: attempt.status === 'completed' ? attempt.pontuacao : null,
      dataInicio: attempt.data_inicio || null,
      dataConclusao: attempt.data_conclusao || null
    } : null;
    const pre = summarize(pair.pre);
    const pos = summarize(pair.pos);
    return { pre, pos, pareado: Boolean(pre && pos) };
  }
};

function queryGet(executor, sql, params) {
  return new Promise((resolve, reject) => executor.get(sql, params, (error, row) => error ? reject(error) : resolve(row)));
}

function queryAll(executor, sql, params) {
  return new Promise((resolve, reject) => executor.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows)));
}

async function isPretesteConcluido(userId) {
    const attempt = await queryGet(db, "SELECT status FROM diagnosticos WHERE usuario_id = ? AND tipo = 'pre'", [userId]);
    return attempt?.status === 'completed';
}

module.exports = diagnosticService;
module.exports.loadQuestionBank = loadQuestionBank;
module.exports.validateQuestionBank = validateQuestionBank;
module.exports.isPretesteConcluido = isPretesteConcluido;
