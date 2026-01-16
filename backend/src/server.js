const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Carrega variáveis de ambiente
dotenv.config();

// Importa rotas
const epubRoutes = require('./routes/epubRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Configuração de CORS mais explícita
const corsOptions = {
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400
};

// Middlewares
app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Middleware de logging para debug
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Rotas
app.use('/api/epub', epubRoutes);

// Rota de teste
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend do Tradutor de EPUB está rodando!' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Middleware de erro
app.use((err, req, res, next) => {
  console.error('[ERRO]', err.stack || err.message);
  res.status(err.status || 500).json({
    error: 'Algo deu errado!',
    message: err.message,
    code: err.code || 'UNKNOWN_ERROR'
  });
});

// Inicia o servidor
app.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`URL: http://localhost:${PORT}`);
  console.log(`Ambiente: ${process.env.NODE_ENV || 'development'}`);
  console.log(`CORS habilitado para: http://localhost:3000`);
  console.log(`${'='.repeat(50)}\n`);
});

module.exports = app;
