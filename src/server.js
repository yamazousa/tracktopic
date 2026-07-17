const express = require('express');
const cors = require('cors');
require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
const { startScheduler } = require('./services/schedulerService');

const app = express();

// Parse múltiplas origens do .env (separadas por vírgula)
const allowedOrigins = process.env.FRONTEND_ORIGIN 
  ? process.env.FRONTEND_ORIGIN.split(',').map(o => o.trim())
  : ['*'];

app.use(
  cors({
    origin: allowedOrigins
  })
);
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'tracktopic', time: new Date().toISOString() });
});

app.use('/api/users', userRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Rota nao encontrada.' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[server] Erro nao tratado:', err);
  res.status(500).json({ error: 'Erro interno no servidor.' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[server] TrackTopic backend rodando na porta ${PORT}`);
  startScheduler();
});
