const { body } = require('express-validator');
const userService = require('../data/userService');

const passwordSegura = (campo) =>
  body(campo)
    .isLength({ min: 8 }).withMessage('La contraseña necesita al menos 8 caracteres').bail()
    .matches(/[A-Za-z]/).withMessage('La contraseña necesita al menos una letra').bail()
    .matches(/\d/).withMessage('La contraseña necesita al menos un número');

module.exports = {
  login: [
    body('email').trim().toLowerCase().isEmail().withMessage('Ingresá un email válido'),
    body('password').notEmpty().withMessage('Ingresá tu contraseña'),
  ],

  registro: [
    body('nombre').trim().isLength({ min: 2, max: 30 }).withMessage('Ingresá un nombre de usuario (2 a 30 letras)'),
    body('email').trim().toLowerCase().isEmail().withMessage('Ingresá un email válido').bail()
      .custom((email) => {
        if (userService.buscarPorEmail(email)) throw new Error('Ya existe una cuenta con este email');
        return true;
      }),
    passwordSegura('password'),
    body('confirmar').custom((v, { req }) => v === req.body.password).withMessage('Las contraseñas no coinciden'),
    body('terminos').equals('1').withMessage('Tenés que aceptar los términos de uso'),
  ],

  perfil: [
    body('nombre').trim().isLength({ min: 2, max: 30 }).withMessage('Ingresá un nombre de usuario (2 a 30 letras)'),
  ],

  clave: [
    body('actual').notEmpty().withMessage('Ingresá tu contraseña actual'),
    passwordSegura('nueva'),
    body('confirmar').custom((v, { req }) => v === req.body.nueva).withMessage('Las contraseñas no coinciden'),
  ],
};
