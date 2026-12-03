const { Router } = require('express');
const controlador = require('../controllers/menu.controller');

const router = Router();
router.get('/', controlador.listar);
router.post('/', controlador.crear);
router.patch('/:id/stock', controlador.actualizarStock);
module.exports = router;
