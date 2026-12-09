const router = require('express').Router();
const adocaoController = require('../controllers/adocaoController');
const { autenticar, autorizarTipo } = require('../middlewares/auth');

router.post('/', autenticar, autorizarTipo('usuario'), adocaoController.solicitar);
router.get('/', autenticar, autorizarTipo('usuario', 'ong'), adocaoController.listar);
router.patch('/:id', autenticar, autorizarTipo('ong'), adocaoController.decidir);
router.delete('/:id', autenticar, autorizarTipo('usuario'), adocaoController.cancelar);

module.exports = router;
