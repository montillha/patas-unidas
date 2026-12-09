const router = require('express').Router();
const ongRoutes = require('./ongRoutes');
const usuarioRoutes = require('./usuarioRoutes');
const authRoutes = require('./authRoutes');
const localizacaoRoutes = require('./localizacaoRoutes');
const petRoutes = require('./petRoutes');
const adocaoRoutes = require('./adocaoRoutes');

router.use('/ongs', ongRoutes);
router.use('/pets', petRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/adocoes', adocaoRoutes);
router.use('/auth', authRoutes);
router.use('/estados', localizacaoRoutes);

module.exports = router;
