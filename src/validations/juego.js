const { body } = require('express-validator');
const { CATEGORIAS, PLATAFORMAS } = require('../data/productService');

module.exports = [
  body('nombre').trim().isLength({ min: 2, max: 80 }).withMessage('Ingresá el nombre del juego'),
  body('descripcion').trim().isLength({ min: 10, max: 3000 }).withMessage('Escribí una descripción (al menos 10 caracteres)'),
  body('categoria').isIn(CATEGORIAS).withMessage('Elegí una categoría'),
  body('plataforma').isIn(Object.keys(PLATAFORMAS)).withMessage('Elegí una plataforma'),
  body('anio').optional({ values: 'falsy' }).isInt({ min: 1970, max: 2100 }).withMessage('Año inválido'),
  body('links').custom((v, { req }) => {
    const urls = [].concat(req.body.linkUrl || []);
    for (const u of urls) {
      if (u && !/^https?:\/\/\S+$/i.test(u.trim())) throw new Error('Los enlaces de descarga tienen que empezar con http:// o https://');
    }
    return true;
  }),
];
