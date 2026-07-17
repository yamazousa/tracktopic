const { sql, getPool } = require('../config/db');

async function isAlreadySent(newsLink) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('NewsLink', sql.NVarChar(1000), newsLink)
    .query('SELECT 1 FROM dbo.SentNews WHERE NewsLink = @NewsLink');
  return result.recordset.length > 0;
}

async function registerSentNews({ link, title, sourceName, keyword }) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('NewsLink', sql.NVarChar(1000), link)
    .input('NewsTitle', sql.NVarChar(500), title)
    .input('SourceName', sql.NVarChar(150), sourceName || null)
    .input('Keyword', sql.NVarChar(150), keyword || null)
    .query(`
      INSERT INTO dbo.SentNews (NewsLink, NewsTitle, SourceName, Keyword)
      OUTPUT INSERTED.*
      VALUES (@NewsLink, @NewsTitle, @SourceName, @Keyword)
    `);
  return result.recordset[0];
}

async function logSend({ userId, sentNewsId, status, errorMessage }) {
  const pool = await getPool();
  await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('SentNewsId', sql.Int, sentNewsId)
    .input('Status', sql.NVarChar(20), status)
    .input('ErrorMessage', sql.NVarChar(500), errorMessage || null)
    .query(`
      INSERT INTO dbo.SendLog (UserId, SentNewsId, Status, ErrorMessage)
      VALUES (@UserId, @SentNewsId, @Status, @ErrorMessage)
    `);
}

module.exports = { isAlreadySent, registerSentNews, logSend };
