const router = require('express').Router();
const usuarioController = require('../controllers/usuarioController');
const { autenticar, autorizarTipo } = require('../middlewares/auth');

router.post('/', usuarioController.criar);
router.put('/:id', autenticar, autorizarTipo('usuario'), usuarioController.atualizar);

module.exports = router;
