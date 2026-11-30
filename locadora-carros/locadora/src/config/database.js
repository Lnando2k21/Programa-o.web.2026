const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const databasePath = path.join(__dirname, '../../database/locadora.db');

if (!fs.existsSync(databasePath)) {
  throw new Error('Banco de dados não encontrado. Execute npm run db:init antes de iniciar o servidor.');
}

const database = new Database(databasePath);
database.pragma('foreign_keys = ON');
database.pragma('journal_mode = WAL');

module.exports = database;
