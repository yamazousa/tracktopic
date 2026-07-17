/**
 * Fontes de noticia verificadas (RSS). Adicione/remova conforme a
 * necessidade. Todas sao veiculos de imprensa estabelecidos, o que
 * reduz o risco de circular noticia falsa ou nao apurada.
 */
module.exports = [
  { name: 'G1', url: 'https://g1.globo.com/rss/g1/' },
  { name: 'Agência Brasil', url: 'https://agenciabrasil.ebc.com.br/rss.xml' },
  { name: 'Folha de S.Paulo', url: 'https://feeds.folha.uol.com.br/emcimadahora/rss091.xml' },
  { name: 'UOL Notícias', url: 'https://rss.uol.com.br/feed/noticias.xml' },
  { name: 'CNN Brasil', url: 'https://www.cnnbrasil.com.br/feed/' }
];
