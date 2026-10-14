const { Pool } = require('pg');
require('dotenv').config();

const isCloudRun = Boolean(process.env.K_SERVICE);

const pool = new Pool({
    user: process.env.DB_USER,
    host: isCloudRun
        ? '/cloudsql/nexoria-project-511405:us-east1:nexoria-db'
        : process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: isCloudRun ? 5432 : Number(process.env.DB_PORT || 5432),
    ssl: isCloudRun
        ? false
        : { rejectUnauthorized: false }
});

module.exports = pool;