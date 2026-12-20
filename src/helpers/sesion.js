const RECORDAR_MS = 30 * 24 * 60 * 60 * 1000;

// Solo se vuelve a rutas internas (evita redirecciones a otros sitios)
function destinoSeguro(url) {
  return typeof url === 'string' && url.startsWith('/') && !url.startsWith('//') && !url.includes('\\') && !/[\r\n]/.test(url) ? url : '/';
}

// Crea una sesión nueva (evita fijación de sesión) con el usuario adentro
function iniciarSesion(req, res, usuario, { recordar = false, volver = '/', mensaje } = {}) {
  req.session.regenerate((err) => {
    if (err) {
      req.session.flash = { tipo: 'error', texto: 'No pudimos iniciar sesión, probá de nuevo.' };
      return res.redirect('/users/login');
    }
    req.session.usuario = usuario;
    if (recordar) req.session.cookie.maxAge = RECORDAR_MS;
    req.session.flash = { tipo: 'ok', texto: mensaje || `¡Hola, ${usuario.nombre}! Iniciaste sesión.` };
    req.session.save(() => res.redirect(destinoSeguro(volver)));
  });
}

module.exports = { destinoSeguro, iniciarSesion };
