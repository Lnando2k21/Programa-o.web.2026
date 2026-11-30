DriveNow — Sistema de gerenciamento de frota
Integrantes
Anderson Nunes da Silva — 2021006458
Luiz Fernando Andrade Avelino — 2019007627
Tema
Sistema web para gerenciamento da frota de uma locadora de veículos. O sistema permite cadastrar, consultar, editar e excluir veículos, controlar a disponibilidade e consultar indicadores agrupados por categoria.

Tecnologias
HTML5, CSS3 e JavaScript puros sem front-end.
Node.js e Express no servidor HTTP.
SQLite como banco de dados relacional.
best-sqlite3 para executar consultas SQL parametrizadas.
CORS para permitir requisições entre origens durante o desenvolvimento.
Organização do projeto
O servidor segue o padrão MVC (Model-View-Controller), mantendo indiferentes as responsabilidades de acesso aos dados, regras de negócio, tratamento das requisições e interface.

locadora/
├── database/
│   ├── banco.sql
│   └── init-db.js
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── index.html
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── carroController.js
│   │   └── categoriaController.js
│   ├── middlewares/
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── carroModel.js
│   │   └── categoriaModel.js
│   └── routes/
│       ├── carroRoutes.js
│       └── categoriaRoutes.js
├── .gitignore
├── package.json
├── README.md
└── server.js
Responsabilidade de cada camada
Modelo: executa as consultas e operações no SQLite. Não recebe nem formato diretamente requisições HTTP.
View: é formado pelos arquivos HTML, CSS e JavaScript em public. A interface obtém os dados exclusivamente pela própria API, usando fetch.
Controlador: valida os dados recebidos, aplica as regras da aplicação, chama os Modelos e define as respostas HTTP em JSON.
Rotas: associa os caminhos e métodos HTTP aos Controllers.
Configuração: abre a conexão com o banco e habilita as chaves estrangeiras.
Middleware: centraliza o tratamento de erros para que uma requisição inválida não encerre o servidor.
Banco de dados
Foi escolhido o SQLite porque os dados da locadora possuem estrutura definida e relações claras. O banco relacional permite representar a relação entre categorias e veículos por meio de chave estrangeira, além de aplicar restrições de integridade diretamente no banco. O SQLite é armazenado em arquivo e não exige a instalação de um serviço de banco separado, o que simplifica a execução local e a avaliação do projeto.

O banco possui duas abas:

categorias
id: identificador primário
nome: nome único da categoria.
descricao: descrição da categoria.
carros
id: identificador primário
marcae modelo: identificação do veículo.
ano: ano de fabricação.
placa: identificação única do veículo.
cor: cor do veículo.
cambio: tipo de câmbio.
combustivel: tipo de combustível.
lugares: quantidade de ocupantes.
quilometragem: quilogramas registrada.
valor_diaria: preço da diária.
disponivel: indica se o veículo está disponível para locação.
categoria_id: chave estrangeira para categorias.
criado_em: dados de inclusão do registro.
O script database/banco.sqlcria as tabelas, os índices e insere seis categorias e doze veículos iniciais. Há restrições para impedir placas duplicadas, valores inválidos e referências a categorias inexistentes.

Limitações: SQLite atende bem a uma aplicação local ou de pequena porta. Em cenários com muitos usuários, trabalhos simultâneos, um banco de servidores como PostgreSQL ou MySQL podem ser mais adequados.

Requisitos para execução
Versão v22.23.5
npm, instalado junto com o Node.js.
Navegador atualizado
Como instalar e executar
Abra o terminal na pasta raiz do projeto e execute:

npm install
npm run db:init
npm start
Depois, acesse:

http://localhost:3000
O npm run db:initcria comando ou recria as tabelas e insere os dados iniciais. Atenção: executar esse comando novamente apaga os dados atuais e restaura os registros de demonstração.

Para iniciar o modo de desenvolvimento, com atualização automática do servidor nas versões compatíveis do Node.js, use:

npm run dev
Não é necessário abrir o HTML diretamente pelo sistema de arquivos. A página é servida pelo Express.

Rotas da API
Todas as respostas da API são em JSON.

Método	Rota	Descrição
OBTER	/api/health	Verifique se o servidor está ativo
OBTER	/api/carros	Lista os veículos
OBTER	/api/carros/:id	Consulte um veículo pelo identificador
POSTAGEM	/api/carros	Cadastro de um veículo
COLOCAR	/api/carros/:id	Atualiza um veículo
EXCLUIR	/api/carros/:id	Exclusivo um veículo
OBTER	/api/categorias	Lista as categorias
OBTER	/api/relatorios/resumo	Indicadores de retorno e totais por categoria
Parâmetros da listagem
A rota GET /api/carrosaceita as seguintes parâmetros:

Parâmetro	Exemplo	Finalidade
busca	?busca=Toyota	Pesquisa por marca, modelo ou placa
categoria_id	?categoria_id=2	Filtrar pela categoria
disponivel	?disponivel=1	Filtrar ofertas ( 1) ou promoções ( 0)
sort	?sort=valor_diaria	Campo de ordenação
order	?order=desc	Direção ( ascou desc)
page	?page=2	Número da página
limit	?limit=9	Quantidade de registros por página, limitada a 50
Exemplo:

GET /api/carros?busca=Toyota&disponivel=1&sort=valor_diaria&order=asc&page=1&limit=9
A resposta da listagem possui os campos dadose paginacao.

Exemplo de cadastro
Envie um corpo JSON para POST /api/carros:

{
  "marca": "Fiat",
  "modelo": "Argo",
  "ano": 2024,
  "placa": "ABC1D23",
  "cor": "Branco",
  "cambio": "Manual",
  "combustivel": "Flex",
  "lugares": 5,
  "quilometragem": 0,
  "valor_diaria": 160,
  "categoria_id": 2,
  "disponivel": true
}
Os campos obrigatórios são validados no Controlador e também protegidos por restrições no banco. O sistema rejeita dados incompletos ou inválidos, placa duplicada e identificador inexistente. Os erros são enviados com códigos HTTP adequados e uma mensagem no campo erro.

Funcionalidades da interface
Listagem dos veículos cadastrados no banco.
Cadastro, edição e exclusão de veículos.
Consulte detalhes antes da edição.
Busca por marca, modelo ou placa.
Filtros por categoria e disponibilidade.
Ordenação por diferentes campos.
Paginação da listagem
feiras da frota.
Relatório agrupado por categoria.
Mensagens de sucesso e erro.
Confirmação de exclusão pela janela de diálogo.
Atualização da interface após as operações, sem recarregar a página.
Itens extras do enunciado
O projeto contempla os itens adicionais descritos na proposta:

Busca e filtros com parâmetros enviados ao servidor.
Rota de consulta individual com tela de edição baseada no registro consultado.
Paginação e ordenação realizadas na consulta ao banco.
Segunda tabela relacionada por chave estrangeira.
Relatório com agregação e GROUP BYexecutados no SQLite.
Uso de ferramentas de zar
Criação de diretórios no modelo mvc
Povomento do banco de dados
