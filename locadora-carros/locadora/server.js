const path = require('path');
const express = require('express');
const cors = require('cors');
const carroRoutes = require('./src/routes/carroRoutes');
const categoriaRoutes = require('./src/routes/categoriaRoutes');
const carroController = require('./src/controllers/carroController');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'online' });
});

app.get('/api/relatorios/resumo', carroController.relatorio);
app.use('/api/carros', carroRoutes);
app.use('/api/categorias', categoriaRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ erro: 'Rota da API não encontrada.' });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor disponível em http://localhost:${PORT}`);
});
