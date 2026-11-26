const mysql = require('mysql2/promise');

const host = process.env.DB_HOST || 'localhost';
const useSsl = process.env.DB_SSL === 'true' || host.includes('tidbcloud.com');

const pool = mysql.createPool({
  host,
  port:     Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME     || 'geoquiz',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  ssl:      useSsl ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
});

module.exports = pool;
