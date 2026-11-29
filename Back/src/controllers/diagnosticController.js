const diagnosticService = require('../services/diagnosticService');
const responseHelper = require('../utils/responseHelper');

const diagnosticController = {
  get: async (req, res, next) => {
    try { return responseHelper.sucesso(res, await diagnosticService.getForUser(req.user.id)); }
    catch (error) { next(error); }
  },
  submit: async (req, res, next) => {
    try { return responseHelper.sucesso(res, await diagnosticService.submit(req.user.id, req.body?.answers), 201, 'Pré-teste registrado.'); }
    catch (error) { next(error); }
  },
  saveAnswers: async (req, res, next) => {
    try { return responseHelper.sucesso(res, await diagnosticService.saveAnswers(req.user.id, req.body?.answers), 200, 'Respostas parciais salvas.'); }
    catch (error) { next(error); }
  },
  getAttempt: async (req, res, next) => {
    try { return responseHelper.sucesso(res, await diagnosticService.getAttemptForUser(req.user.id, req.params.tipo)); }
    catch (error) { next(error); }
  },
  getPair: async (req, res, next) => {
    try { return responseHelper.sucesso(res, await diagnosticService.getPairForUser(req.user.id)); }
    catch (error) { next(error); }
  }
};

module.exports = diagnosticController;
