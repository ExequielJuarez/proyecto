// Solo para usuarios con sesión iniciada: si no, al login y después vuelve a donde estaba
module.exports = (req, res, next) => {
  if (req.session.usuario) return next();
  req.session.flash = { tipo: 'info', texto: 'Iniciá sesión para continuar.' };
  res.redirect('/users/login?volver=' + encodeURIComponent(req.originalUrl));
};
