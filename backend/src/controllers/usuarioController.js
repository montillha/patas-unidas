const authService = require('../services/authService');
const usuarioService = require('../services/usuarioService');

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

module.exports = { criar, atualizar };
