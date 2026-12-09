const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function opcoesCookieBase() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };
}

function opcoesCookie() {
  return { ...opcoesCookieBase(), maxAge: COOKIE_MAX_AGE_MS };
}

// Usado no logout e ao excluir a conta.
function limparCookieDeSessao(res) {
  res.clearCookie('token', opcoesCookieBase());
}

module.exports = { opcoesCookie, limparCookieDeSessao };
