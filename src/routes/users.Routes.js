const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');
const validar = require('../validations/auth');
const soloInvitados = require('../middlewares/soloInvitados');
const soloLogueados = require('../middlewares/soloLogueados');
const limitarIntentos = require('../middlewares/limitarIntentos');

router.get('/login', soloInvitados, usersController.login);
router.post('/login', soloInvitados, limitarIntentos({ nombre: 'login' }), validar.login, usersController.processLogin);

router.get('/register', soloInvitados, usersController.register);
router.post('/register', soloInvitados, limitarIntentos({ nombre: 'registro', max: 15 }), validar.registro, usersController.processRegister);

router.post('/logout', usersController.logout);

router.get('/cuenta', soloLogueados, usersController.account);
router.put('/cuenta', soloLogueados, validar.perfil, usersController.updateProfile);
router.put('/cuenta/clave', soloLogueados, limitarIntentos({ nombre: 'clave' }), validar.clave, usersController.updatePassword);

module.exports = router;
