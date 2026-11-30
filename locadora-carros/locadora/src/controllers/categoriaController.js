const categoriaModel = require('../models/categoriaModel');

function listar(req, res, next) {
  try {
    res.json(categoriaModel.listar());
  } catch (erro) {
    next(erro);
  }
}

module.exports = { listar };
