const twilio = require('twilio');
require('dotenv').config();

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
const FROM = process.env.TWILIO_WHATSAPP_FROM; // ex: whatsapp:+14155238886

/**
 * Envia uma mensagem de WhatsApp para um numero E.164 (+5511999999999).
 */
async function sendWhatsappMessage(toPhoneNumber, message) {
  return client.messages.create({
    from: FROM,
    to: `whatsapp:${toPhoneNumber}`,
    body: message
  });
}

function buildNewsMessage(newsItems) {
  const header = '📰 *TrackTopic - Boletim de notícias verificadas*\n';
  const body = newsItems
    .map((n, i) => `${i + 1}. *${n.title}*\n${n.sourceName} • _${n.keyword}_\n${n.link}`)
    .join('\n\n');
  return `${header}\n${body}`;
}

module.exports = { sendWhatsappMessage, buildNewsMessage };
