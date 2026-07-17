const Parser = require('rss-parser');
const rssSources = require('../config/rssSources');
const keywords = require('../config/keywords');
const { isAlreadySent } = require('../models/sentNewsModel');

const parser = new Parser({ timeout: 10000 });

function removeAccents(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function matchKeyword(text) {
  const normalizedText = removeAccents(text || '');
  return keywords.find((kw) => normalizedText.includes(removeAccents(kw)));
}

/**
 * Percorre todas as fontes RSS configuradas, filtra os itens que batem
 * com alguma palavra-chave e que ainda nao foram enviados antes.
 * Retorna no maximo `limit` noticias novas.
 */
async function fetchFilteredNews(limit = 5) {
  const matches = [];

  for (const source of rssSources) {
    try {
      const feed = await parser.parseURL(source.url);

      for (const item of feed.items) {
        const haystack = `${item.title || ''} ${item.contentSnippet || ''}`;
        const keyword = matchKeyword(haystack);
        if (!keyword) continue;

        const link = item.link;
        if (!link) continue;

        const alreadySent = await isAlreadySent(link);
        if (alreadySent) continue;

        matches.push({
          title: item.title,
          link,
          sourceName: source.name,
          keyword
        });

        if (matches.length >= limit) break;
      }
    } catch (err) {
      console.error(`[news] Falha ao ler feed de ${source.name}:`, err.message);
    }

    if (matches.length >= limit) break;
  }

  return matches;
}

module.exports = { fetchFilteredNews };
