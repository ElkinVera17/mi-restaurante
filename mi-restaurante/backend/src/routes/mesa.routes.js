const { Router } = require('express');
const controlador = require('../controllers/mesa.controller');

const router = Router();
router.get('/', controlador.listar);
router.patch('/:id', controlador.actualizar);
module.exports = router;
