const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const onlineController = require('../controllers/onlineController');
const sitio = require('../config/sitio');

// ---- Juegos online (lo principal del sitio) ----
router.get('/', onlineController.home);
router.get('/juegos-online', onlineController.index);
router.get('/jugar/:slug', onlineController.play);
router.get('/sitemap.xml', onlineController.sitemap);
router.get('/robots.txt', onlineController.robots);

// Direcciones viejas → nuevas (301: los buscadores pasan el posicionamiento a la nueva)
router.get('/online', (req, res) => res.redirect(301, req.query.q ? '/juegos-online?q=' + encodeURIComponent(req.query.q) : '/juegos-online'));
router.get('/online/:slug', (req, res) => res.redirect(301, '/jugar/' + encodeURIComponent(req.params.slug)));

router.get('/ayuda', (req, res) => res.render('pages/ayuda', { titulo: 'Ayuda' }));
router.get('/terminos', (req, res) => res.render('pages/terminos', { titulo: 'Términos de uso' }));

// ---- Descargas (ocultas mientras DESCARGAS_ACTIVAS no sea true; el admin las sigue viendo) ----
const soloSiDescargas = (req, res, next) => {
  if (sitio.descargasActivas || res.locals.esAdmin) return next();
  res.status(404).render('pages/404', { noindex: true });
};
router.get('/descargas', soloSiDescargas, productController.index);
router.get('/juegos', soloSiDescargas, productController.list);
router.get('/juegos/:plataforma(windows|android)', soloSiDescargas, productController.list);
router.use('/product', soloSiDescargas, require('./products.Routes'));

router.use('/users', require('./users.Routes'));
router.use('/admin', require('./admin.Routes'));

// ---- Colecciones: /juegos-de-futbol, /juegos-de-armas, etc. (va al final) ----
router.get('/:coleccion([a-z0-9-]+)', onlineController.coleccion);

module.exports = router;
