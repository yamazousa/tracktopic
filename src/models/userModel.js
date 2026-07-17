const { sql, getPool } = require('../config/db');

/**
 * Normaliza numero de telefone para o formato E.164 (+55...).
 * Aceita numeros digitados so com DDD+numero (assume Brasil, +55).
 */
function normalizePhone(rawPhone) {
  const digits = String(rawPhone).replace(/\D/g, '');
  if (rawPhone.trim().startsWith('+')) {
    return `+${digits}`;
  }
  if (digits.length === 10 || digits.length === 11) {
    return `+55${digits}`;
  }
  return `+${digits}`;
}

async function createUser({ name, phoneNumber }) {
  const pool = await getPool();
  const normalized = normalizePhone(phoneNumber);

  const result = await pool
    .request()
    .input('Name', sql.NVarChar(120), name || null)
    .input('PhoneNumber', sql.NVarChar(20), normalized)
    .query(`
      IF EXISTS (SELECT 1 FROM dbo.Users WHERE PhoneNumber = @PhoneNumber)
      BEGIN
        UPDATE dbo.Users
        SET Active = 1, Name = COALESCE(@Name, Name), UpdatedAt = SYSUTCDATETIME()
        WHERE PhoneNumber = @PhoneNumber;

        SELECT * FROM dbo.Users WHERE PhoneNumber = @PhoneNumber;
      END
      ELSE
      BEGIN
        INSERT INTO dbo.Users (Name, PhoneNumber)
        OUTPUT INSERTED.*
        VALUES (@Name, @PhoneNumber);
      END
    `);

  return result.recordset[0];
}

async function listUsers({ onlyActive = false } = {}) {
  const pool = await getPool();
  const query = onlyActive
    ? 'SELECT * FROM dbo.Users WHERE Active = 1 ORDER BY CreatedAt DESC'
    : 'SELECT * FROM dbo.Users ORDER BY CreatedAt DESC';
  const result = await pool.request().query(query);
  return result.recordset;
}

async function deactivateUser(phoneNumber) {
  const pool = await getPool();
  const normalized = normalizePhone(phoneNumber);
  await pool
    .request()
    .input('PhoneNumber', sql.NVarChar(20), normalized)
    .query(`
      UPDATE dbo.Users
      SET Active = 0, UpdatedAt = SYSUTCDATETIME()
      WHERE PhoneNumber = @PhoneNumber
    `);
}

module.exports = { createUser, listUsers, deactivateUser, normalizePhone };
