const authService = require('../services/authService');
const usuarioService = require('../services/usuarioService');
const matchService = require('../services/matchService');

async function criar(req, res, next) {
  try {
    const usuario = await authService.cadastrarUsuario(req.body);
    res.status(201).json(usuario);
  } catch (err) {
    next(err);
  }
}

async function atualizar(req, res, next) {
  try {
    const usuario = await usuarioService.atualizarUsuario(
      req.params.id,
      req.body,
      req.conta.perfilId
    );
    res.json(usuario);
  } catch (err) {
    next(err);
  }
}

async function sugestoes(req, res, next) {
  try {
    res.json(await matchService.sugerirPets(req.conta.perfilId));
  } catch (err) {
    next(err);
  }
}

module.exports = { criar, atualizar, sugestoes };
