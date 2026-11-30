const API = '/api';
const elemento = (id) => document.getElementById(id);
const campos = ['marca', 'modelo', 'ano', 'placa', 'cor', 'categoria_id', 'cambio', 'combustivel', 'lugares', 'quilometragem', 'valor_diaria'];
let temporizadorBusca;
let paginaAtual = 1;
let carroSelecionado = null;

const moeda = (valor) => Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const escapar = (valor) => String(valor ?? '').replace(/[&<>"']/g, (caractere) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[caractere]));

function notificar(mensagem, tipo = 'sucesso') {
  const aviso = elemento('toast');
  aviso.textContent = mensagem;
  aviso.className = `toast ${tipo}`;
  aviso.hidden = false;
  window.clearTimeout(notificar.temporizador);
  notificar.temporizador = window.setTimeout(() => {
    aviso.hidden = true;
  }, 3500);
}

async function requisicao(caminho, opcoes = {}) {
  const resposta = await fetch(`${API}${caminho}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...(opcoes.headers || {})
    }
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível concluir a operação.');
  return dados;
}

async function carregarCategorias() {
  const categorias = await requisicao('/categorias');
  const opcoes = categorias.map((categoria) =>
    `<option value="${categoria.id}">${escapar(categoria.nome)}</option>`
  ).join('');

  elemento('f-categoria').insertAdjacentHTML('beforeend', opcoes);
  elemento('categoria_id').innerHTML = opcoes;
}

async function carregarResumo() {
  const resumo = await requisicao('/relatorios/resumo');
  const categoriaPrincipal = resumo.porCategoria
    .slice()
    .sort((a, b) => b.total - a.total)[0];

  elemento('stats').innerHTML = `
    <article class="stat"><span>Veículos cadastrados</span><strong>${resumo.total}</strong></article>
    <article class="stat"><span>Disponíveis</span><strong>${resumo.disponiveis}</strong></article>
    <article class="stat"><span>Alugados</span><strong>${resumo.alugados}</strong></article>
    <article class="stat"><span>Valor médio da diária</span><strong>${moeda(resumo.diaria_media)}</strong></article>
    <article class="stat"><span>Categoria com mais veículos</span><strong>${categoriaPrincipal && categoriaPrincipal.total ? escapar(categoriaPrincipal.nome) : 'Não disponível'}</strong></article>
  `;

  elemento('relatorio-categorias').innerHTML = resumo.porCategoria.map((categoria) => `
    <tr>
      <td>${escapar(categoria.nome)}</td>
      <td>${categoria.total}</td>
      <td>${categoria.disponiveis}</td>
      <td>${moeda(categoria.diaria_media)}</td>
    </tr>
  `).join('');
}

function montarCartao(carro) {
  return `
    <article class="carro">
      <div class="carro-top">
        <div>
          <h3>${escapar(carro.marca)} ${escapar(carro.modelo)}</h3>
          <small>${escapar(carro.placa)} · ${carro.ano} · ${escapar(carro.cor)}</small>
        </div>
        <span class="categoria-veiculo">${escapar(carro.categoria)}</span>
      </div>
      <div class="tags">
        <span class="tag">${escapar(carro.cambio)}</span>
        <span class="tag">${escapar(carro.combustivel)}</span>
        <span class="tag">${carro.lugares} lugares</span>
        <span class="tag">${Number(carro.quilometragem).toLocaleString('pt-BR')} km</span>
      </div>
      <div class="rodape">
        <div class="preco">${moeda(carro.valor_diaria)}<small> / diária</small></div>
        <span class="badge ${carro.disponivel ? 'ok' : 'no'}">${carro.disponivel ? 'Disponível' : 'Alugado'}</span>
      </div>
      <div class="acoes cartao-acoes">
        <button class="btn" type="button" data-acao="editar" data-id="${carro.id}">Editar</button>
        <button class="btn perigo" type="button" data-acao="excluir" data-id="${carro.id}">Excluir</button>
      </div>
    </article>
  `;
}

function atualizarPaginacao(paginacao) {
  elemento('pagina-atual').textContent = `Página ${paginacao.pagina} de ${Math.max(1, paginacao.paginas)}`;
  elemento('total-registros').textContent = `${paginacao.total} veículo(s)`;
  elemento('pagina-anterior').disabled = paginacao.pagina <= 1;
  elemento('proxima-pagina').disabled = paginacao.pagina >= paginacao.paginas;
}

async function carregarCarros() {
  const [sort, order] = elemento('f-ordem').value.split('|');
  const parametros = new URLSearchParams({ sort, order, page: String(paginaAtual), limit: '9' });
  const busca = elemento('busca').value.trim();

  if (busca) parametros.set('busca', busca);
  if (elemento('f-categoria').value) parametros.set('categoria_id', elemento('f-categoria').value);
  if (elemento('f-status').value) parametros.set('disponivel', elemento('f-status').value);

  const resultado = await requisicao(`/carros?${parametros.toString()}`);
  elemento('lista').innerHTML = resultado.dados.length
    ? resultado.dados.map(montarCartao).join('')
    : '<p class="vazio">Nenhum veículo foi encontrado para os filtros informados.</p>';

  atualizarPaginacao(resultado.paginacao);
}

async function atualizarTela() {
  try {
    await Promise.all([carregarCarros(), carregarResumo()]);
  } catch (erro) {
    notificar(erro.message, 'erro');
  }
}

function abrirFormulario(carro = null) {
  elemento('form-carro').reset();
  elemento('erro-form').hidden = true;
  elemento('id').value = carro ? carro.id : '';
  elemento('titulo-form').textContent = carro
    ? `Editar ${carro.marca} ${carro.modelo}`
    : 'Cadastrar veículo';

  if (carro) {
    campos.forEach((campo) => {
      elemento(campo).value = carro[campo];
    });
    elemento('disponivel').checked = Boolean(carro.disponivel);
  } else {
    elemento('lugares').value = 5;
    elemento('quilometragem').value = 0;
    elemento('disponivel').checked = true;
  }

  elemento('modal').showModal();
}

async function editarCarro(id) {
  try {
    const carro = await requisicao(`/carros/${id}`);
    abrirFormulario(carro);
  } catch (erro) {
    notificar(erro.message, 'erro');
  }
}

function confirmarExclusao(id) {
  carroSelecionado = id;
  elemento('confirmacao').showModal();
}

elemento('form-carro').addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const id = elemento('id').value;
  const dados = { disponivel: elemento('disponivel').checked };

  campos.forEach((campo) => {
    dados[campo] = elemento(campo).value;
  });

  try {
    await requisicao(id ? `/carros/${id}` : '/carros', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(dados)
    });

    elemento('modal').close();
    notificar(id ? 'Cadastro atualizado.' : 'Veículo cadastrado.');
    paginaAtual = 1;
    await atualizarTela();
  } catch (erro) {
    elemento('erro-form').textContent = erro.message;
    elemento('erro-form').hidden = false;
  }
});

elemento('lista').addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-acao]');
  if (!botao) return;

  const id = Number(botao.dataset.id);
  if (botao.dataset.acao === 'editar') editarCarro(id);
  if (botao.dataset.acao === 'excluir') confirmarExclusao(id);
});

elemento('confirmar-exclusao').addEventListener('click', async () => {
  if (!carroSelecionado) return;

  try {
    await requisicao(`/carros/${carroSelecionado}`, { method: 'DELETE' });
    elemento('confirmacao').close();
    carroSelecionado = null;
    notificar('Veículo removido.');
    if (paginaAtual > 1 && elemento('lista').children.length === 1) paginaAtual -= 1;
    await atualizarTela();
  } catch (erro) {
    elemento('confirmacao').close();
    notificar(erro.message, 'erro');
  }
});

elemento('btn-novo').addEventListener('click', () => abrirFormulario());
elemento('btn-cancelar').addEventListener('click', () => elemento('modal').close());
elemento('btn-cancelar-secundario').addEventListener('click', () => elemento('modal').close());
elemento('cancelar-exclusao').addEventListener('click', () => {
  carroSelecionado = null;
  elemento('confirmacao').close();
});

['f-categoria', 'f-status', 'f-ordem'].forEach((id) => {
  elemento(id).addEventListener('change', () => {
    paginaAtual = 1;
    atualizarTela();
  });
});

elemento('busca').addEventListener('input', () => {
  window.clearTimeout(temporizadorBusca);
  temporizadorBusca = window.setTimeout(() => {
    paginaAtual = 1;
    atualizarTela();
  }, 350);
});

elemento('pagina-anterior').addEventListener('click', () => {
  if (paginaAtual > 1) {
    paginaAtual -= 1;
    atualizarTela();
  }
});

elemento('proxima-pagina').addEventListener('click', () => {
  paginaAtual += 1;
  atualizarTela();
});

async function iniciar() {
  try {
    await carregarCategorias();
    await atualizarTela();
  } catch (erro) {
    notificar(`Não foi possível iniciar o sistema: ${erro.message}`, 'erro');
  }
}

iniciar();
