const authService = require('../services/authService');
const { opcoesCookie, limparCookieDeSessao } = require('../utils/sessao');

async function login(req, res, next) {
  try {
    const { email, senha } = req.body;
    const { token, conta, perfil } = await authService.login(email, senha);
    res.cookie('token', token, opcoesCookie());
    res.json({ conta, perfil });
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  limparCookieDeSessao(res);
  res.status(204).end();
}

async function me(req, res, next) {
  try {
    const perfil = await authService.buscarPerfilAtual(req.conta.contaId, req.conta.tipo);
    res.json({ conta: { id: req.conta.contaId, tipo: req.conta.tipo }, perfil });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout, me };
