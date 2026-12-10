const jwt = require('jsonwebtoken');
const { ErroDeAutenticacao, ErroDeAutorizacao } = require('../utils/errors');

function autenticar(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) throw new ErroDeAutenticacao('Não autenticado.');
    req.conta = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    next(new ErroDeAutenticacao('Não autenticado.'));
  }
}

// Para rotas públicas que mostram algo a mais quando há login (ex.: requisitos avaliados para o
// tutor). Token ausente ou inválido segue como anônimo, sem erro.
function autenticarOpcional(req, res, next) {
  const token = req.cookies?.token;
  if (token) {
    try {
      req.conta = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      req.conta = undefined;
    }
  }
  next();
}

function autorizarTipo(...tipos) {
  return (req, res, next) => {
    if (!tipos.includes(req.conta?.tipo)) {
      return next(new ErroDeAutorizacao('Acesso não permitido para este tipo de conta.'));
    }
    next();
  };
}

module.exports = { autenticar, autenticarOpcional, autorizarTipo };
