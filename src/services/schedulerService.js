const cron = require('node-cron');
require('dotenv').config();

const { fetchFilteredNews } = require('./newsService');
const { sendWhatsappMessage, buildNewsMessage } = require('./whatsappService');
const { registerSentNews, logSend } = require('../models/sentNewsModel');
const { listUsers } = require('../models/userModel');

const CRON_SCHEDULE = process.env.CRON_SCHEDULE || '0 8,20 * * *'; // a cada 12h por padrao
const MAX_NEWS_PER_CYCLE = Number(process.env.MAX_NEWS_PER_CYCLE) || 5;

/**
 * Roda um ciclo completo: busca noticias novas que batem com as
 * palavras-chave, envia para todos os usuarios ativos e registra
 * tudo no banco para nao repetir no proximo ciclo.
 */
async function runCycle() {
  console.log(`[scheduler] Iniciando ciclo de envio - ${new Date().toISOString()}`);

  const news = await fetchFilteredNews(MAX_NEWS_PER_CYCLE);
  if (news.length === 0) {
    console.log('[scheduler] Nenhuma noticia nova encontrada neste ciclo.');
    return;
  }

  const users = await listUsers({ onlyActive: true });
  if (users.length === 0) {
    console.log('[scheduler] Nenhum usuario ativo cadastrado.');
    return;
  }

  const message = buildNewsMessage(news);

  // Registra as noticias como enviadas antes de disparar, pra evitar
  // reenvio duplicado caso o processo caia no meio do envio.
  const savedNews = [];
  for (const item of news) {
    const saved = await registerSentNews({
      link: item.link,
      title: item.title,
      sourceName: item.sourceName,
      keyword: item.keyword
    });
    savedNews.push(saved);
  }

  for (const user of users) {
    try {
      await sendWhatsappMessage(user.PhoneNumber, message);
      for (const saved of savedNews) {
        await logSend({ userId: user.Id, sentNewsId: saved.Id, status: 'sent' });
      }
      console.log(`[scheduler] Enviado para ${user.PhoneNumber}`);
    } catch (err) {
      console.error(`[scheduler] Falha ao enviar para ${user.PhoneNumber}:`, err.message);
      for (const saved of savedNews) {
        await logSend({
          userId: user.Id,
          sentNewsId: saved.Id,
          status: 'failed',
          errorMessage: err.message
        });
      }
    }
  }

  console.log('[scheduler] Ciclo concluido.');
}

function startScheduler() {
  console.log(`[scheduler] Agendador configurado com a expressao cron: "${CRON_SCHEDULE}"`);
  cron.schedule(CRON_SCHEDULE, () => {
    runCycle().catch((err) => console.error('[scheduler] Erro no ciclo:', err));
  });
}

module.exports = { startScheduler, runCycle };
