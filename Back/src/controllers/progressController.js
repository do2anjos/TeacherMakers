const progressService = require('../services/progressService');
const responseHelper = require('../utils/responseHelper');
const { validateImage } = require('../utils/imageValidation');
const db = require('../config/database');

// PB-10: o token da URL é a credencial de leitura (capacidade). O MIME gravado
// nunca deve transformar bytes de evidência em conteúdo ativo (ex.: text/html).
const RESPONSE_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const progressController = {
  getEvidenciaFoto: async (req, res, next) => {
    try {
      // PB-10: o token é uma capacidade de leitura, mas toda leitura exige
      // sessão. O JOIN com progresso_pratica vincula a foto ao dono da
      // evidência. Chamadas diretas sem req.user (ou com id inválido) recebem
      // o mesmo 404 — nenhuma exceção de leitura por token puro.
      const userId = Number(req.user?.id);
      if (!Number.isInteger(userId) || userId <= 0) {
        const erro = new Error('Foto da evidência não encontrada.');
        erro.status = 404;
        throw erro;
      }
      const row = await new Promise((resolve, reject) => {
        db.get(`
          SELECT e.foto_blob, e.foto_mime
            FROM evidencias e
            JOIN progresso_pratica pp ON pp.id = e.progresso_pratica_id
           WHERE e.foto_token = ? AND pp.usuario_id = ?
        `, [req.params.token, userId], (error, data) => error ? reject(error) : resolve(data));
      });
      // O mesmo 404 é usado para ausência de sessão, token inexistente,
      // evidência de outro usuário e BLOB vazio: não há vazamento de existência.
      if (!row || !row.foto_blob) {
        const erro = new Error('Foto da evidência não encontrada.');
        erro.status = 404;
        throw erro;
      }
      let source = row.foto_blob;
      if (source && source.type === 'Buffer' && Array.isArray(source.data)) source = Buffer.from(source.data);
      const bytes = Buffer.isBuffer(source) ? source : Buffer.from(source);
      if (bytes.length === 0) {
        const erro = new Error('Foto da evidência não encontrada.');
        erro.status = 404;
        throw erro;
      }
      const mime = RESPONSE_IMAGE_MIMES.has(row.foto_mime) ? row.foto_mime : 'application/octet-stream';
      res.set('Content-Type', mime);
      res.set('X-Content-Type-Options', 'nosniff');
      res.set('Cache-Control', 'private, max-age=3600');
      return res.send(bytes);
    } catch (erro) {
      next(erro);
    }
  },


  listarConquistas: async (req, res, next) => {
    try {
      const conquistas = await progressService.listarConquistas(req.user.id);
      return responseHelper.sucesso(res, conquistas);
    } catch (erro) { next(erro); }
  },

  completarAula: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { aulaId } = req.params;
      const resultado = await progressService.completarAula(userId, aulaId);
      return responseHelper.sucesso(res, resultado, 200, 'Aula concluída com sucesso!');
    } catch (erro) {
      next(erro);
    }
  },

  submeterQuiz: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { questaoId, opcaoId } = req.body;

      if (!questaoId || !opcaoId) {
        const erro = new Error('ID da questão e da opção são obrigatórios.');
        erro.status = 400;
        throw erro;
      }

      const resultado = await progressService.submeterRespostaQuiz(userId, questaoId, opcaoId);
      return responseHelper.sucesso(res, resultado);
    } catch (erro) {
      next(erro);
    }
  },

  finalizarPratica: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { praticaId, diarioBordo } = req.body;

      if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
        const erro = new Error('Usuário inválido.');
        erro.status = 401;
        throw erro;
      }

      if (!praticaId || !/^\d+$/.test(String(praticaId)) || Number(praticaId) <= 0) {
        const erro = new Error('ID da prática é obrigatório.');
        erro.status = 400;
        throw erro;
      }

      const diarioNormalizado = typeof diarioBordo === 'string' ? diarioBordo.trim() : '';
      if (!diarioNormalizado) {
        const erro = new Error('Diário de Bordo é obrigatório.');
        erro.status = 400;
        throw erro;
      }

      if (Array.from(diarioNormalizado).length < 100) {
        const erro = new Error('O Diário de Bordo deve conter pelo menos 100 caracteres.');
        erro.status = 422;
        throw erro;
      }

      const imageError = validateImage(req.file);
      if (imageError) {
        const erro = new Error(imageError);
        erro.status = req.file ? 415 : 400;
        throw erro;
      }

      const resultado = await progressService.finalizarPratica(userId, Number(praticaId), diarioNormalizado, req.file);
      return responseHelper.sucesso(res, resultado, 201, 'Prática e evidências salvas com sucesso!');
    } catch (erro) {
      next(erro);
    }
  },

  emitirCertificado: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const resultado = await progressService.emitirCertificado(userId);
      const status = resultado.jaEmitido ? 200 : 201;
      const mensagem = resultado.jaEmitido ? 'Certificado já emitido anteriormente.' : 'Certificado gerado com sucesso!';
      return responseHelper.sucesso(res, resultado, status, mensagem);
    } catch (erro) {
      next(erro);
    }
  },

  obterCertificado: async (req, res, next) => {
    try {
      const resultado = await progressService.obterCertificado(req.user.id);
      return responseHelper.sucesso(res, resultado);
    } catch (erro) {
      next(erro);
    }
  }
};

module.exports = progressController;
