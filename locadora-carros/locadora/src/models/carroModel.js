const database = require('../config/database');

const camposOrdenacao = ['id', 'marca', 'modelo', 'ano', 'valor_diaria', 'quilometragem'];

const consultaBase = `
  SELECT carros.*, categorias.nome AS categoria
  FROM carros
  INNER JOIN categorias ON categorias.id = carros.categoria_id
`;

function listar(filtros = {}) {
  const where = [];
  const parametros = [];
  const busca = String(filtros.busca || '').trim();

  if (busca) {
    where.push('(carros.marca LIKE ? OR carros.modelo LIKE ? OR carros.placa LIKE ?)');
    const termo = `%${busca}%`;
    parametros.push(termo, termo, termo);
  }

  if (filtros.categoria_id) {
    where.push('carros.categoria_id = ?');
    parametros.push(Number(filtros.categoria_id));
  }

  if (filtros.disponivel === '0' || filtros.disponivel === '1') {
    where.push('carros.disponivel = ?');
    parametros.push(Number(filtros.disponivel));
  }

  const ordenacao = camposOrdenacao.includes(filtros.sort) ? filtros.sort : 'id';
  const direcao = filtros.order === 'desc' ? 'DESC' : 'ASC';
  const pagina = Math.max(1, Number.parseInt(filtros.page, 10) || 1);
  const limite = Math.min(50, Math.max(1, Number.parseInt(filtros.limit, 10) || 12));
  const condicao = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = database.prepare(`SELECT COUNT(*) AS total FROM carros ${where.length ? `WHERE ${where.join(' AND ')}` : ''}`).get(...parametros).total;
  const itens = database.prepare(`${consultaBase} ${condicao} ORDER BY carros.${ordenacao} ${direcao} LIMIT ? OFFSET ?`)
    .all(...parametros, limite, (pagina - 1) * limite);

  return { dados: itens, paginacao: { pagina, limite, total, paginas: Math.ceil(total / limite) } };
}

function buscarPorId(id) {
  return database.prepare(`${consultaBase} WHERE carros.id = ?`).get(id);
}

function criar(carro) {
  const comando = database.prepare(`
    INSERT INTO carros
    (marca, modelo, ano, placa, cor, cambio, combustivel, lugares, quilometragem, valor_diaria, disponivel, categoria_id)
    VALUES
    (@marca, @modelo, @ano, @placa, @cor, @cambio, @combustivel, @lugares, @quilometragem, @valor_diaria, @disponivel, @categoria_id)
  `);
  const resultado = comando.run(carro);
  return buscarPorId(resultado.lastInsertRowid);
}

function atualizar(id, carro) {
  const resultado = database.prepare(`
    UPDATE carros SET
      marca=@marca, modelo=@modelo, ano=@ano, placa=@placa, cor=@cor,
      cambio=@cambio, combustivel=@combustivel, lugares=@lugares,
      quilometragem=@quilometragem, valor_diaria=@valor_diaria,
      disponivel=@disponivel, categoria_id=@categoria_id
    WHERE id=@id
  `).run({ ...carro, id });

  return resultado.changes ? buscarPorId(id) : null;
}

function excluir(id) {
  return database.prepare('DELETE FROM carros WHERE id = ?').run(id).changes > 0;
}

function resumo() {
  const geral = database.prepare(`
    SELECT COUNT(*) AS total,
      COALESCE(SUM(disponivel), 0) AS disponiveis,
      COUNT(*) - COALESCE(SUM(disponivel), 0) AS alugados,
      COALESCE(ROUND(AVG(valor_diaria), 2), 0) AS diaria_media
    FROM carros
  `).get();

  const porCategoria = database.prepare(`
    SELECT categorias.id, categorias.nome, COUNT(carros.id) AS total,
      COALESCE(SUM(carros.disponivel), 0) AS disponiveis,
      COALESCE(ROUND(AVG(carros.valor_diaria), 2), 0) AS diaria_media
    FROM categorias
    LEFT JOIN carros ON carros.categoria_id = categorias.id
    GROUP BY categorias.id
    ORDER BY categorias.nome
  `).all();

  return { ...geral, porCategoria };
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir, resumo };
