const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  user: 'postgres',
  password: 'Nila@123',
  database: 'customer_revenue_management',
  port: 5432,
});

module.exports = pool;
