const express = require('express');
const controller = require('../controllers/carroController');

const router = express.Router();

router.get('/', controller.listar);
router.get('/:id', controller.detalhar);
router.post('/', controller.cadastrar);
router.put('/:id', controller.editar);
router.delete('/:id', controller.remover);

module.exports = router;
