const authService = require('../services/authService');
const userModel = require('../models/userModel');
const diagnosticService = require('../services/diagnosticService');
const responseHelper = require('../utils/responseHelper');

const authController = {
  register: async (req, res, next) => {
    try {
      const dadosUsuario = req.body;

      if (!dadosUsuario.nome || !dadosUsuario.email || !dadosUsuario.senha || !dadosUsuario.nivel_ensino) {
        const erro = new Error('Todos os campos são obrigatórios.');
        erro.status = 400;
        throw erro;
      }

      const user = await authService.register(dadosUsuario);
      return responseHelper.sucesso(res, user, 201, 'Usuário criado com sucesso!');
    } catch (erro) {
      next(erro);
    }
  },

  login: async (req, res, next) => {
    try {
      const { email, senha } = req.body;

      if (!email || !senha) {
        const erro = new Error('E-mail e senha são obrigatórios.');
        erro.status = 400;
        throw erro;
      }

      const resultado = await authService.login(email, senha);
      return responseHelper.sucesso(res, resultado, 200, 'Login realizado com sucesso!');
    } catch (erro) {
      // O handler central mascara mensagens 5xx por segurança; esta é controlada e segura para o cliente.
      if (erro.status === 503) {
        return responseHelper.erro(res, erro.message, 503);
      }
      next(erro);
    }
  },

  completeOnboarding: async (req, res, next) => {
    try {
      const userId = req.user.id;

      // Preserva o contrato atual: quem já concluiu (ou não existe) recebe 404
      // antes de qualquer exigência de diagnóstico.
      const usuario = await userModel.findById(userId);
      if (!usuario || !!usuario.onboarding_concluido) {
        const erro = new Error('Usuário não encontrado ou onboarding já concluído.');
        erro.status = 404;
        throw erro;
      }

      // Gate server-side: o front pode ser contornado por uma chamada direta à API.
      // Mesma regra de contentService.pretesteGateAtivo() (fonte única de decisão):
      // somente 'true' liga o gate; ausente/vazio mantém o padrão de conteúdo liberado.
      // Os dois contratos precisam coincidir para não liberar módulos e bloquear o onboarding.
      const gatePretesteObrigatorio = process.env.REQUIRE_DIAGNOSTIC_PRETEST === 'true';
      // isPretesteConcluido consulta apenas a tabela de tentativas — não carrega o banco de questões.
      if (gatePretesteObrigatorio && !(await diagnosticService.isPretesteConcluido(userId))) {
        const erro = new Error('Conclua o pré-teste diagnóstico antes de finalizar a introdução.');
        erro.status = 403;
        erro.code = 'DIAGNOSTIC_REQUIRED';
        throw erro;
      }

      const sucesso = await userModel.completeOnboarding(userId);
      if (!sucesso) {
        const erro = new Error('Usuário não encontrado ou onboarding já concluído.');
        erro.status = 404;
        throw erro;
      }
      return responseHelper.sucesso(res, null, 200, 'Onboarding concluído com sucesso!');
    } catch (erro) {
      next(erro);
    }
  }
};

module.exports = authController;
