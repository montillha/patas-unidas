const adocaoService = require('../services/adocaoService');

async function solicitar(req, res, next) {
  try {
    const adocao = await adocaoService.solicitar(req.conta.perfilId, req.body);
    res.status(201).json(adocao);
  } catch (err) {
    next(err);
  }
}

async function listar(req, res, next) {
  try {
    const adocoes = await adocaoService.listar(req.conta, {
      petId: req.query.pet_id,
      status: req.query.status,
    });
    res.json(adocoes);
  } catch (err) {
    next(err);
  }
}

async function decidir(req, res, next) {
  try {
    const adocao = await adocaoService.decidir(req.params.id, req.body?.status, req.conta.perfilId);
    res.json(adocao);
  } catch (err) {
    next(err);
  }
}

async function cancelar(req, res, next) {
  try {
    await adocaoService.cancelar(req.params.id, req.conta.perfilId);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { solicitar, listar, decidir, cancelar };
