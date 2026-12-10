const favoritoService = require('../services/favoritoService');

async function listar(req, res, next) {
  try {
    res.json(await favoritoService.listarFavoritos(req.conta.perfilId));
  } catch (err) {
    next(err);
  }
}

async function adicionar(req, res, next) {
  try {
    await favoritoService.favoritar(req.conta.perfilId, req.params.petId);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

async function remover(req, res, next) {
  try {
    await favoritoService.desfavoritar(req.conta.perfilId, req.params.petId);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { listar, adicionar, remover };
