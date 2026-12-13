const { Pool, types } = require('pg');
require('dotenv').config();

// Keep DATE columns as 'YYYY-MM-DD' strings so time zones cannot shift the day
types.setTypeParser(1082, (value) => value);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

module.exports = pool;
