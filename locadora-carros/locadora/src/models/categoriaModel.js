const database = require('../config/database');

function listar() {
  return database.prepare('SELECT id, nome, descricao FROM categorias ORDER BY nome').all();
}

function existe(id) {
  return Boolean(database.prepare('SELECT 1 FROM categorias WHERE id = ?').get(id));
}

module.exports = { listar, existe };
