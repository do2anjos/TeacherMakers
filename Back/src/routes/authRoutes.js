const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Cadastra um novo usuário e seu progresso inicial
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email, senha, nivel_ensino]
 *             properties:
 *               nome: { type: string }
 *               email: { type: string, format: email }
 *               senha: { type: string, format: password }
 *               nivel_ensino: { type: string }
 *     responses:
 *       '201': { description: Usuário criado com sucesso }
 *       '400': { description: Campos obrigatórios ausentes ou e-mail já cadastrado }
 */
router.post('/register', authController.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Autentica o usuário e devolve um JWT
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, senha]
 *             properties:
 *               email: { type: string, format: email }
 *               senha: { type: string, format: password }
 *     responses:
 *       '200': { description: Login realizado; dados.usuario e dados.token }
 *       '400': { description: E-mail e senha obrigatórios }
 *       '401': { description: Credenciais inválidas }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.post('/login', authController.login);

/**
 * @openapi
 * /auth/onboarding:
 *   patch:
 *     tags: [Auth]
 *     summary: Conclui a introdução, exigindo o pré-teste quando o gate estiver ativo
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Onboarding concluído }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '403':
 *         description: Pré-teste diagnóstico pendente (code DIAGNOSTIC_REQUIRED)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 sucesso: { type: boolean }
 *                 erro: { type: string }
 *                 code: { type: string, example: DIAGNOSTIC_REQUIRED }
 *       '404': { description: Usuário não encontrado ou onboarding já concluído }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.patch('/onboarding', authMiddleware, authController.completeOnboarding);

module.exports = router;
