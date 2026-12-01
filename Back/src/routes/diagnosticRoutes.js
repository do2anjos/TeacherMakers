const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const diagnosticController = require('../controllers/diagnosticController');

const router = express.Router();
router.use(authMiddleware);

/**
 * @openapi
 * /diagnostic/answers:
 *   put:
 *     tags: [Diagnostic]
 *     summary: Salva respostas parciais sem concluir a tentativa (interrupção/retomada)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Tentativa in_progress com as respostas já gravadas }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '409': { description: Tentativa concluída ou versão divergente }
 *       '422': { description: Respostas vazias, duplicadas ou fora do banco apresentado }
 *       '503': { description: Banco de questões indisponível }
 */
router.put('/answers', diagnosticController.saveAnswers);

/**
 * @openapi
 * /diagnostic/attempt/{tipo}:
 *   get:
 *     tags: [Diagnostic]
 *     summary: Consulta somente leitura de tentativa pre ou pos do usuário autenticado
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tipo
 *         required: true
 *         schema: { type: string, enum: [pre, pos] }
 *     responses:
 *       '200': { description: Tentativa com questões e respostas, sem gabarito }
 *       '400': { description: Tipo inválido }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '404': { description: Nenhuma tentativa deste tipo para a conta }
 *       '409': { description: Versão do conteúdo diferente da tentativa }
 */
router.get('/attempt/:tipo', diagnosticController.getAttempt);

/**
 * @openapi
 * /diagnostic/pareamento:
 *   get:
 *     tags: [Diagnostic]
 *     summary: Pareamento técnico das tentativas pre e pos da conta autenticada
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Resumo das tentativas pre/pos (nulas quando inexistentes) }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 */
router.get('/pareamento', diagnosticController.getPair);

/**
 * @openapi
 * /diagnostic/:
 *   get:
 *     tags: [Diagnostic]
 *     summary: Obtém a tentativa diagnóstica (ou um rascunho com as questões aprovadas)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Tentativa atual, com questões e respostas quando aplicável }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '409': { description: Versão do conteúdo diferente da tentativa iniciada }
 *       '503':
 *         description: Pré-teste indisponível por configuração (códigos DIAGNOSTIC_CONTENT_* / DIAGNOSTIC_DRAFT_*)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 sucesso: { type: boolean }
 *                 erro: { type: string }
 *                 code: { type: string, example: DIAGNOSTIC_CONTENT_NOT_CONFIGURED }
 */
router.get('/', diagnosticController.get);

/**
 * @openapi
 * /diagnostic/submit:
 *   post:
 *     tags: [Diagnostic]
 *     summary: Registra as 10 respostas do pré-teste diagnóstico
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [respostas]
 *             properties:
 *               respostas:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [questionId, optionId]
 *                   properties:
 *                     questionId: { type: integer }
 *                     optionId: { type: integer }
 *     responses:
 *       '201': { description: Diagnóstico registrado com pontuação e perfil }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '409': { description: Tentativa já concluída ou versão divergente }
 *       '422': { description: Respostas incompletas ou inconsistentes }
 *       '503': { description: Pré-teste indisponível por configuração (DIAGNOSTIC_CONTENT_*) }
 */
router.post('/submit', diagnosticController.submit);

module.exports = router;
