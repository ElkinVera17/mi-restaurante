const { Router } = require('express');
const controlador = require('../controllers/pedido.controller');

const router = Router();
router.post('/', controlador.crear);
router.get('/', controlador.listar);
router.patch('/:id/estado', controlador.actualizarEstado);
module.exports = router;
