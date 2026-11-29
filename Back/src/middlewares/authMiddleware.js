const jwt = require('jsonwebtoken');
const responseHelper = require('../utils/responseHelper');
const logger = require('../config/logger');
// userModel só depende do database — nenhum ciclo com authMiddleware.
const userModel = require('../models/userModel');

const SESSAO_INATIVA = 'Sua sessão não corresponde a uma conta ativa. Faça login novamente.';

async function authMiddleware(req, res, next) {
  // Caminho controlado: sem secret, nenhuma consulta ao banco é feita.
  if (!process.env.JWT_SECRET) {
    logger.error('CRITICAL: JWT_SECRET não está definido no ambiente!');
    return responseHelper.erro(res, 'Serviço de autenticação indisponível. Contate o suporte.', 503);
  }

  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return responseHelper.erro(res, 'Acesso negado. Token não fornecido.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (erro) {
    return responseHelper.erro(res, 'Token inválido ou expirado.', 401);
  }

  // REM-08: assinatura válida não basta — um token de 7 dias não pode continuar
  // operando depois que a conta foi removida do banco.
  let usuario;
  try {
    usuario = await userModel.findById(decoded.id);
  } catch (erro) {
    logger.error('Falha ao validar a conta do token: ' + erro.message);
    return responseHelper.erro(res, 'Serviço de autenticação indisponível. Contate o suporte.', 503);
  }
  if (!usuario) {
    return responseHelper.erro(res, SESSAO_INATIVA, 401);
  }

  req.user = decoded;
  return next();
}

module.exports = authMiddleware;
