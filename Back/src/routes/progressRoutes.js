const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progressController');
const authMiddleware = require('../middlewares/authMiddleware');
const multer = require('multer');
const storageConfig = require('../config/storage');
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: storageConfig.maxUploadBytes, files: 1, fields: 2 }
});

router.use(authMiddleware);

/**
 * @openapi
 * /progress/conquistas:
 *   get:
 *     tags: [Progress]
 *     summary: Lista as conquistas do usuário
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Conquistas desbloqueadas e bloqueadas }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.get('/conquistas', progressController.listarConquistas);

/**
 * @openapi
 * /progress/evidencias/{token}/foto:
 *   get:
 *     tags: [Progress]
 *     summary: Serve a foto de evidência de uma prática
 *     security: []
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       '200':
 *         description: Imagem da evidência
 *         content:
 *           image/jpeg:
 *             schema: { type: string, format: binary }
 *       '401': { description: Token de evidência inválido }
 *       '404': { description: Evidência ou foto não encontrada }
 */
router.get('/evidencias/:token/foto', progressController.getEvidenciaFoto);

/**
 * @openapi
 * /progress/aula/{aulaId}/complete:
 *   post:
 *     tags: [Progress]
 *     summary: Marca uma aula como concluída
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: aulaId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '200': { description: Progresso da aula atualizado }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '403': { description: Aula bloqueada }
 *       '404': { description: Aula não encontrada }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.post('/aula/:aulaId/complete', progressController.completarAula);

/**
 * @openapi
 * /progress/quiz/submit:
 *   post:
 *     tags: [Progress]
 *     summary: Registra a resposta de uma questão de quiz
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [questaoId, opcaoId]
 *             properties:
 *               questaoId: { type: integer }
 *               opcaoId: { type: integer }
 *     responses:
 *       '200': { description: Resposta registrada, com acerto e progresso }
 *       '400': { description: Dados da resposta inválidos }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '403': { description: Quiz bloqueado }
 *       '404': { description: Questão ou opção não encontrada }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.post('/quiz/submit', progressController.submeterQuiz);

/**
 * @openapi
 * /progress/pratica/finish:
 *   post:
 *     tags: [Progress]
 *     summary: Finaliza uma prática, aceitando uma foto de evidência (multipart/form-data)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               foto: { type: string, format: binary }
 *               praticaId: { type: integer }
 *               diarioBordo: { type: string }
 *     responses:
 *       '200': { description: Prática finalizada e evidência registrada }
 *       '400': { description: Upload inválido }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '403': { description: Prática bloqueada }
 *       '413': { description: Arquivo excede o tamanho máximo }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.post('/pratica/finish', (req, res, next) => {
  upload.single('foto')(req, res, (error) => {
    if (error) {
      if (error.code === 'LIMIT_FILE_SIZE') error.status = 413;
      else if (error instanceof multer.MulterError) error.status = 400;
      return next(error);
    }
    next();
  });
}, progressController.finalizarPratica);

/**
 * @openapi
 * /progress/certificado/emitir:
 *   post:
 *     tags: [Progress]
 *     summary: Emite (ou devolve o já existente) certificado de conclusão
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Certificado já emitido }
 *       '201': { description: Certificado emitido }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '403': { description: Requisitos de conclusão não atendidos }
 *       '404': { description: Usuário não encontrado }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.post('/certificado/emitir', progressController.emitirCertificado);

/**
 * @openapi
 * /progress/certificado:
 *   get:
 *     tags: [Progress]
 *     summary: Consulta o certificado do usuário autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Certificado disponível }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '404': { description: Certificado ainda não emitido }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.get('/certificado', progressController.obterCertificado);

module.exports = router;
