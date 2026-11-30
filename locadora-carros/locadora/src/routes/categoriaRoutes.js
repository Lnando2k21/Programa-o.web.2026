const express = require('express');
const controller = require('../controllers/categoriaController');

const router = express.Router();

router.get('/', controller.listar);

module.exports = router;
