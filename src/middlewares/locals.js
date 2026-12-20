// Datos disponibles en todas las vistas
const productService = require('../data/productService');
const onlineGameService = require('../data/onlineGameService');
const ads = require('../config/ads');
const sitio = require('../config/sitio');

module.exports = (req, res, next) => {
  // SEO: cada página puede pisar estos valores al hacer res.render(...)
  res.locals.titulo = null;
  res.locals.tituloSeo = null;
  res.locals.descripcionMeta = null;
  res.locals.noindex = false;
  res.locals.jsonLd = null;
  res.locals.ogImage = null;
  res.locals.canonical = sitio.url + (req.path === '/' ? '/' : req.path.replace(/\/+$/, ''));

  res.locals.sitio = sitio;
  res.locals.usuario = req.session.usuario || null;
  res.locals.esAdmin = !!(req.session.usuario && req.session.usuario.rol === 'admin');
  res.locals.rutaActual = req.path;
  res.locals.urlActual = req.originalUrl;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  res.locals.categoriasMenu = productService.CATEGORIAS;
  res.locals.PLATAFORMAS = productService.PLATAFORMAS;
  res.locals.menuOnline = onlineGameService.menu();
  res.locals.coleccionesMenu = onlineGameService.colecciones();
  res.locals.ads = ads;
  res.locals.q = typeof req.query.q === 'string' ? req.query.q : '';
  next();
};
