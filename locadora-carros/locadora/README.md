# DriveNow — Sistema de gerenciamento de frota

## Integrantes
- Anderson Nunes da Silva — 2021006458
- Luiz Fernando Andrade Avelino — 2019007627

## Tema
Sistema web para gerenciamento da frota de uma locadora de veículos. O sistema permite cadastrar, consultar, editar e excluir veículos, controlar a disponibilidade e consultar indicadores agrupados por categoria.

## Tecnologias
- HTML5, CSS3 e JavaScript puro no front-end.
- Node.js e Express no servidor HTTP.
- SQLite como banco de dados relacional.
- better-sqlite3 para executar consultas SQL parametrizadas.
- CORS para permitir requisições entre origens durante o desenvolvimento.

## Organização do projeto

O servidor segue o padrão MVC (Model-View-Controller), mantendo separadas as responsabilidades de acesso aos dados, regras de negócio, tratamento das requisições e interface.

```text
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
```

### Responsabilidade de cada camada

- **Model:** executa as consultas e operações no SQLite. Não recebe nem formata diretamente requisições HTTP.
- **View:** é formada pelos arquivos HTML, CSS e JavaScript em `public`. A interface obtém os dados exclusivamente pela API própria, usando `fetch`.
- **Controller:** valida os dados recebidos, aplica as regras da aplicação, chama os Models e define as respostas HTTP em JSON.
- **Routes:** associa os caminhos e métodos HTTP aos Controllers.
- **Config:** abre a conexão com o banco e habilita as chaves estrangeiras.
- **Middleware:** centraliza o tratamento de erros para que uma requisição inválida não encerre o servidor.

## Banco de dados

Foi escolhido o SQLite porque os dados da locadora possuem estrutura definida e relações claras. O banco relacional permite representar a relação entre categorias e veículos por meio de chave estrangeira, além de aplicar restrições de integridade diretamente no banco. O SQLite é armazenado em arquivo e não exige a instalação de um serviço de banco separado, o que simplifica a execução local e a avaliação do projeto.

O banco possui duas tabelas:

### categorias
- `id`: identificador primário.
- `nome`: nome único da categoria.
- `descricao`: descrição da categoria.

### carros
- `id`: identificador primário.
- `marca` e `modelo`: identificação do veículo.
- `ano`: ano de fabricação.
- `placa`: identificação única do veículo.
- `cor`: cor do veículo.
- `cambio`: tipo de câmbio.
- `combustivel`: tipo de combustível.
- `lugares`: quantidade de ocupantes.
- `quilometragem`: quilometragem registrada.
- `valor_diaria`: preço da diária.
- `disponivel`: indica se o veículo está disponível para locação.
- `categoria_id`: chave estrangeira para `categorias`.
- `criado_em`: data de inclusão do registro.

O script `database/banco.sql` cria as tabelas, os índices e insere seis categorias e doze veículos iniciais. Há restrições para impedir placas duplicadas, valores inválidos e referências a categorias inexistentes.

**Limitações:** SQLite atende bem a uma aplicação local ou de pequeno porte. Em cenários com muitos usuários realizando gravações simultâneas, um banco servidor como PostgreSQL ou MySQL pode ser mais adequado.

## Requisitos para execução

- Versão v22.23.5
- npm, instalado junto com o Node.js.
- Navegador atualizado.

## Como instalar e executar

Abra o terminal na pasta raiz do projeto e execute:

```bash
npm install
npm run db:init
npm start
```

Depois, acesse:

```text
http://localhost:3000
```

O comando `npm run db:init` cria ou recria as tabelas e insere os dados iniciais. **Atenção:** executar esse comando novamente apaga os dados atuais e restaura os registros de demonstração.

Para iniciar em modo de desenvolvimento, com reinicialização automática do servidor nas versões compatíveis do Node.js, use:

```bash
npm run dev
```

Não é necessário abrir o HTML diretamente pelo sistema de arquivos. A página é servida pelo Express.

## Rotas da API

Todas as respostas da API são em JSON.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/health` | Verifica se o servidor está ativo |
| GET | `/api/carros` | Lista os veículos |
| GET | `/api/carros/:id` | Consulta um veículo pelo identificador |
| POST | `/api/carros` | Cadastra um veículo |
| PUT | `/api/carros/:id` | Atualiza um veículo |
| DELETE | `/api/carros/:id` | Exclui um veículo |
| GET | `/api/categorias` | Lista as categorias |
| GET | `/api/relatorios/resumo` | Retorna indicadores e totais por categoria |

### Parâmetros da listagem

A rota `GET /api/carros` aceita os seguintes parâmetros:

| Parâmetro | Exemplo | Finalidade |
|---|---|---|
| `busca` | `?busca=Toyota` | Pesquisa por marca, modelo ou placa |
| `categoria_id` | `?categoria_id=2` | Filtra pela categoria |
| `disponivel` | `?disponivel=1` | Filtra disponíveis (`1`) ou alugados (`0`) |
| `sort` | `?sort=valor_diaria` | Campo de ordenação |
| `order` | `?order=desc` | Direção (`asc` ou `desc`) |
| `page` | `?page=2` | Número da página |
| `limit` | `?limit=9` | Quantidade de registros por página, limitada a 50 |

Exemplo:

```text
GET /api/carros?busca=Toyota&disponivel=1&sort=valor_diaria&order=asc&page=1&limit=9
```

A resposta da listagem possui os campos `dados` e `paginacao`.

### Exemplo de cadastro

Envie um corpo JSON para `POST /api/carros`:

```json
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
```

Os campos obrigatórios são validados no Controller e também protegidos por restrições no banco. O sistema rejeita dados incompletos ou inválidos, placa duplicada e identificador inexistente. Os erros são enviados com códigos HTTP adequados e uma mensagem no campo `erro`.

## Funcionalidades da interface

- Listagem dos veículos cadastrados no banco.
- Cadastro, edição e exclusão de veículos.
- Consulta de detalhes antes da edição.
- Busca por marca, modelo ou placa.
- Filtros por categoria e disponibilidade.
- Ordenação por diferentes campos.
- Paginação da listagem.
- Indicadores gerais da frota.
- Relatório agrupado por categoria.
- Mensagens de sucesso e erro.
- Confirmação de exclusão por janela de diálogo.
- Atualização da interface após as operações, sem recarregar a página.

## Itens extras do enunciado

O projeto contempla os itens adicionais descritos na proposta:
- Busca e filtros com parâmetros enviados ao servidor.
- Rota de consulta individual com tela de edição baseada no registro consultado.
- Paginação e ordenação realizadas na consulta ao banco.
- Segunda tabela relacionada por chave estrangeira.
- Relatório com agregação e `GROUP BY` executados no SQLite.

## Uso de ferramentas de apoio
- Criação dos diretorios no modelo mvc
- Povomento do banco de dados
