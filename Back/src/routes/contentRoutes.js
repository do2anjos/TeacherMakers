const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');
const authMiddleware = require('../middlewares/authMiddleware');

router.use(authMiddleware);

/**
 * @openapi
 * /content/modulos:
 *   get:
 *     tags: [Content]
 *     summary: Lista os módulos com progresso e trilha do usuário
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Módulos do usuário }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.get('/modulos', contentController.getModulos);

/**
 * @openapi
 * /content/modulos/{moduloId}/aulas:
 *   get:
 *     tags: [Content]
 *     summary: Lista as aulas de um módulo
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: moduloId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '200': { description: Aulas do módulo }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '403': { description: Módulo bloqueado ou pré-teste pendente (DIAGNOSTIC_REQUIRED) }
 *       '404': { description: Módulo não encontrado }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.get('/modulos/:moduloId/aulas', contentController.getAulasByModulo);

/**
 * @openapi
 * /content/modulos/{moduloId}/praticas:
 *   get:
 *     tags: [Content]
 *     summary: Lista as práticas de um módulo
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: moduloId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '200': { description: Práticas do módulo }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '403': { description: Módulo bloqueado ou pré-teste pendente (DIAGNOSTIC_REQUIRED) }
 *       '404': { description: Módulo não encontrado }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.get('/modulos/:moduloId/praticas', contentController.getPraticasByModulo);

/**
 * @openapi
 * /content/aulas/{id}:
 *   get:
 *     tags: [Content]
 *     summary: Detalhes de uma aula (sem gabarito das opções)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '200': { description: Detalhes da aula }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '403': { description: Aula bloqueada ou pré-teste pendente (DIAGNOSTIC_REQUIRED) }
 *       '404': { description: Aula não encontrada }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.get('/aulas/:id', contentController.getAulaDetalhes);

/**
 * @openapi
 * /content/praticas/{id}:
 *   get:
 *     tags: [Content]
 *     summary: Detalhes de uma prática e suas etapas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '200': { description: Detalhes da prática }
 *       '401': { description: Token ausente, inválido ou de conta removida }
 *       '403': { description: Prática bloqueada ou pré-teste pendente (DIAGNOSTIC_REQUIRED) }
 *       '404': { description: Prática não encontrada }
 *       '503': { description: Serviço de autenticação indisponível (JWT_SECRET ausente) }
 */
router.get('/praticas/:id', contentController.getPraticaDetalhes);

module.exports = router;
