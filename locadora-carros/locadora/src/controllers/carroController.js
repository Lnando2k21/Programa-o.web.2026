const carroModel = require('../models/carroModel');
const categoriaModel = require('../models/categoriaModel');

const cambiosPermitidos = ['Manual', 'Automático'];
const combustiveisPermitidos = ['Flex', 'Gasolina', 'Diesel', 'Elétrico', 'Híbrido'];

function validar(dados) {
  const erros = [];
  const texto = (valor) => typeof valor === 'string' && valor.trim().length > 0;
  const numero = (valor) => valor !== undefined && valor !== null && valor !== '' && Number.isFinite(Number(valor));

  if (!texto(dados.marca)) erros.push('Informe a marca.');
  if (!texto(dados.modelo)) erros.push('Informe o modelo.');
  if (!texto(dados.placa)) erros.push('Informe a placa.');
  if (!texto(dados.cor)) erros.push('Informe a cor.');
  if (!cambiosPermitidos.includes(dados.cambio)) erros.push('Selecione um câmbio válido.');
  if (!combustiveisPermitidos.includes(dados.combustivel)) erros.push('Selecione um combustível válido.');
  if (!numero(dados.ano) || !Number.isInteger(Number(dados.ano)) || Number(dados.ano) < 1990 || Number(dados.ano) > 2100) erros.push('O ano deve estar entre 1990 e 2100.');
  if (!numero(dados.lugares) || !Number.isInteger(Number(dados.lugares)) || Number(dados.lugares) < 2 || Number(dados.lugares) > 15) erros.push('A quantidade de lugares deve estar entre 2 e 15.');
  if (!numero(dados.quilometragem) || Number(dados.quilometragem) < 0) erros.push('A quilometragem deve ser igual ou maior que zero.');
  if (!numero(dados.valor_diaria) || Number(dados.valor_diaria) <= 0) erros.push('A diária deve ser maior que zero.');
  if (!numero(dados.categoria_id) || !categoriaModel.existe(Number(dados.categoria_id))) erros.push('Selecione uma categoria válida.');

  return erros;
}

function preparar(dados) {
  return {
    marca: dados.marca.trim(),
    modelo: dados.modelo.trim(),
    ano: Number(dados.ano),
    placa: dados.placa.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''),
    cor: dados.cor.trim(),
    cambio: dados.cambio,
    combustivel: dados.combustivel,
    lugares: Number(dados.lugares),
    quilometragem: Math.trunc(Number(dados.quilometragem)),
    valor_diaria: Number(dados.valor_diaria),
    disponivel: dados.disponivel === false || dados.disponivel === 0 || dados.disponivel === '0' ? 0 : 1,
    categoria_id: Number(dados.categoria_id)
  };
}

function validarId(valor, res) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ erro: 'Identificador inválido.' });
    return null;
  }
  return id;
}

function listar(req, res, next) {
  try {
    res.json(carroModel.listar(req.query));
  } catch (erro) {
    next(erro);
  }
}

function detalhar(req, res, next) {
  try {
    const id = validarId(req.params.id, res);
    if (id === null) return;
    const carro = carroModel.buscarPorId(id);
    if (!carro) return res.status(404).json({ erro: 'Veículo não encontrado.' });
    res.json(carro);
  } catch (erro) {
    next(erro);
  }
}

function cadastrar(req, res, next) {
  try {
    const erros = validar(req.body);
    if (erros.length) return res.status(400).json({ erro: erros.join(' ') });
    const carro = carroModel.criar(preparar(req.body));
    res.status(201).json(carro);
  } catch (erro) {
    next(erro);
  }
}

function editar(req, res, next) {
  try {
    const id = validarId(req.params.id, res);
    if (id === null) return;
    const erros = validar(req.body);
    if (erros.length) return res.status(400).json({ erro: erros.join(' ') });
    const carro = carroModel.atualizar(id, preparar(req.body));
    if (!carro) return res.status(404).json({ erro: 'Veículo não encontrado.' });
    res.json(carro);
  } catch (erro) {
    next(erro);
  }
}

function remover(req, res, next) {
  try {
    const id = validarId(req.params.id, res);
    if (id === null) return;
    if (!carroModel.excluir(id)) return res.status(404).json({ erro: 'Veículo não encontrado.' });
    res.json({ mensagem: 'Veículo removido com sucesso.' });
  } catch (erro) {
    next(erro);
  }
}

function relatorio(req, res, next) {
  try {
    res.json(carroModel.resumo());
  } catch (erro) {
    next(erro);
  }
}

module.exports = { listar, detalhar, cadastrar, editar, remover, relatorio };
