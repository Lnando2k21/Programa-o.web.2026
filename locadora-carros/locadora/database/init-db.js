const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const databasePath = path.join(__dirname, 'locadora.db');
const scriptSql = fs.readFileSync(path.join(__dirname, 'banco.sql'), 'utf8');
const database = new Database(databasePath);

try {
  database.exec(scriptSql);
  const totalCarros = database.prepare('SELECT COUNT(*) AS total FROM carros').get().total;
  const totalCategorias = database.prepare('SELECT COUNT(*) AS total FROM categorias').get().total;
  process.stdout.write(`Banco inicializado com ${totalCategorias} categorias e ${totalCarros} veículos.\n`);
} finally {
  database.close();
}
