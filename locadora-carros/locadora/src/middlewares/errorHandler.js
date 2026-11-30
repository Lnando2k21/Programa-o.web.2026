function errorHandler(erro, req, res, next) {
  if (erro.code === 'SQLITE_CONSTRAINT_UNIQUE' || String(erro.message).includes('UNIQUE constraint failed')) {
    return res.status(409).json({ erro: 'Já existe um veículo cadastrado com essa placa.' });
  }

  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'O conteúdo enviado não contém um JSON válido.' });
  }

  console.error(erro);
  res.status(500).json({ erro: 'Ocorreu um erro interno. Tente novamente.' });
}

module.exports = errorHandler;
