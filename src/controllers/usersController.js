const { validationResult } = require('express-validator');
const userService = require('../data/userService');
const { iniciarSesion, destinoSeguro } = require('../helpers/sesion');

// Convierte los errores de express-validator en { campo: mensaje }
const errores = (req) => {
  const r = validationResult(req);
  return r.isEmpty() ? null : r.mapped();
};

const usersController = {
  login: (req, res) => {
    res.render('users/login', { titulo: 'Iniciar sesión', old: {}, errors: {}, volver: destinoSeguro(req.query.volver) });
  },

  processLogin: async (req, res) => {
    const volver = destinoSeguro(req.body.volver);
    const errs = errores(req);
    const old = { email: req.body.email };
    if (errs) return res.status(422).render('users/login', { titulo: 'Iniciar sesión', old, errors: errs, volver });

    const usuario = await userService.verificar(req.body.email, req.body.password);
    if (!usuario) {
      return res.status(401).render('users/login', {
        titulo: 'Iniciar sesión', old, volver,
        errors: { general: { msg: 'El email o la contraseña no son correctos.' } },
      });
    }
    iniciarSesion(req, res, userService.publico(usuario), { recordar: req.body.recordar === '1', volver });
  },

  register: (req, res) => {
    res.render('users/register', { titulo: 'Crear cuenta', old: {}, errors: {}, volver: destinoSeguro(req.query.volver) });
  },

  processRegister: async (req, res) => {
    const volver = destinoSeguro(req.body.volver);
    const errs = errores(req);
    const old = { nombre: req.body.nombre, email: req.body.email };
    if (errs) return res.status(422).render('users/register', { titulo: 'Crear cuenta', old, errors: errs, volver });

    const usuario = await userService.crear({ nombre: req.body.nombre, email: req.body.email, password: req.body.password });
    iniciarSesion(req, res, userService.publico(usuario), { volver, mensaje: `¡Bienvenido a GoodGame, ${usuario.nombre}! Tu cuenta ya está creada.` });
  },

  logout: (req, res) => {
    req.session.destroy(() => {
      res.clearCookie('goodgame.sid');
      res.redirect('/');
    });
  },

  account: (req, res) => {
    const u = userService.publico(userService.buscarPorId(req.session.usuario.id));
    res.render('users/account', { titulo: 'Mi cuenta', cuenta: u, errors: {}, erroresClave: {}, old: u });
  },

  updateProfile: (req, res) => {
    const errs = errores(req);
    const cuenta = userService.publico(userService.buscarPorId(req.session.usuario.id));
    if (errs) return res.status(422).render('users/account', { titulo: 'Mi cuenta', cuenta, errors: errs, erroresClave: {}, old: req.body });
    const actualizado = userService.actualizar(cuenta.id, { nombre: req.body.nombre.trim() });
    req.session.usuario = userService.publico(actualizado);
    req.session.flash = { tipo: 'ok', texto: 'Guardamos tus datos.' };
    res.redirect('/users/cuenta');
  },

  updatePassword: async (req, res) => {
    const cuenta = userService.publico(userService.buscarPorId(req.session.usuario.id));
    let errs = errores(req);
    if (!errs && !(await userService.verificar(cuenta.email, req.body.actual))) {
      errs = { actual: { msg: 'La contraseña actual no es correcta' } };
    }
    if (errs) return res.status(422).render('users/account', { titulo: 'Mi cuenta', cuenta, errors: {}, erroresClave: errs, old: cuenta });
    await userService.cambiarPassword(cuenta.id, req.body.nueva);
    req.session.flash = { tipo: 'ok', texto: 'Cambiaste tu contraseña.' };
    res.redirect('/users/cuenta');
  },
};

module.exports = usersController;
