const { Router } = require('express');
const controlador = require('../controllers/auth.controller');

const router = Router();
router.post('/login', controlador.login);
module.exports = router;
