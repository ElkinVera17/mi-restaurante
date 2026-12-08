const { Router } = require('express');
const controlador = require('../controllers/gerente.controller');

const router = Router();
router.get('/resumen', controlador.resumen);
module.exports = router;
