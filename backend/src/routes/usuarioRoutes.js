const router = require('express').Router();
const usuarioController = require('../controllers/usuarioController');
const favoritoController = require('../controllers/favoritoController');
const { autenticar, autorizarTipo } = require('../middlewares/auth');

const somenteTutor = [autenticar, autorizarTipo('usuario')];

router.post('/', usuarioController.criar);

// Rotas de "me" antes de "/:id" para não serem capturadas como id.
router.get('/me/sugestoes', ...somenteTutor, usuarioController.sugestoes);
router.get('/me/favoritos', ...somenteTutor, favoritoController.listar);
router.post('/me/favoritos/:petId', ...somenteTutor, favoritoController.adicionar);
router.delete('/me/favoritos/:petId', ...somenteTutor, favoritoController.remover);

router.put('/:id', ...somenteTutor, usuarioController.atualizar);
router.delete('/:id', ...somenteTutor, usuarioController.excluir);

module.exports = router;
