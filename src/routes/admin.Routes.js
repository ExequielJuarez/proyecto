const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const soloAdmin = require('../middlewares/soloAdmin');
const subirImagenes = require('../middlewares/subirImagenes');
const validarJuego = require('../validations/juego');

router.use(soloAdmin);

router.get('/', adminController.dashboard);
router.get('/juegos/nuevo', adminController.create);
router.post('/juegos', subirImagenes, validarJuego, adminController.store);
router.get('/juegos/:id/editar', adminController.edit);
router.put('/juegos/:id', subirImagenes, validarJuego, adminController.update);
router.delete('/juegos/:id', adminController.destroy);

module.exports = router;
