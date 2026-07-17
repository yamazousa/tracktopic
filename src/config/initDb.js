/**
 * Executa o schema.sql contra o SQL Server configurado no .env
 * Uso: npm run init-db
 */
const fs = require('fs');
const path = require('path');
const sql = require('mssql');
require('dotenv').config();

async function run() {
  const scriptPath = path.join(__dirname, '..', '..', 'sql', 'schema.sql');
  const script = fs.readFileSync(scriptPath, 'utf8');

  // mssql nao entende "GO" como o sqlcmd entende, entao dividimos o script por ele
  const batches = script
    .split(/^\s*GO\s*$/gim)
    .map((b) => b.trim())
    .filter(Boolean);

  const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    port: Number(process.env.DB_PORT) || 1433,
    database: 'master', // conecta na master primeiro pra poder criar o banco "tracktopic"
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true'
    }
  };

  console.log(`[init-db] Conectando em ${config.server}:${config.port} ...`);
  const pool = await sql.connect(config);

  for (const batch of batches) {
    try {
      await pool.request().batch(batch);
    } catch (err) {
      console.error('[init-db] Erro executando bloco do script:', err.message);
      throw err;
    }
  }

  console.log('[init-db] Schema aplicado com sucesso.');
  await pool.close();
  process.exit(0);
}

run().catch((err) => {
  console.error('[init-db] Falhou:', err);
  process.exit(1);
});
