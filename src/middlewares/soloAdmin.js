// Solo administradores. El rol se vuelve a leer del archivo en cada pedido:
// si a alguien le sacan el permiso, deja de entrar en el acto.
const userService = require('../data/userService');

module.exports = (req, res, next) => {
  const sesion = req.session.usuario;
  if (!sesion) return res.redirect('/users/login?volver=' + encodeURIComponent(req.originalUrl));
  const actual = userService.buscarPorId(sesion.id);
  if (!actual || actual.rol !== 'admin') {
    if (!actual) delete req.session.usuario;
    else req.session.usuario = userService.publico(actual);
    return res.status(404).render('pages/404');
  }
  next();
};
