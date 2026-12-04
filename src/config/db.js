// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// MySQL connection pool (INTEROPERABILITY: Node <-> MySQL via mysql2)
const mysql = require('mysql2/promise');

module.exports = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  waitForConnections: true,
  connectionLimit: 10,
});
