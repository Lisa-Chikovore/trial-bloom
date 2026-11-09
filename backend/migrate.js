const fs = require('node:fs'),
  path = require('node:path');

const { config } = require('./config'),
  { poolFor } = require('./db');

async function migrate(pool) {
  const source = fs.readFileSync(
    path.join(__dirname, 'schema.sql'),
    'utf8'
  );

  for (const sql of source.split(';').map(s => s.trim()).filter(Boolean)) {
    await pool.query(sql);
  }
}

if (require.main === module) {
  const pool = poolFor(config());

  migrate(pool)
    .then(() => console.log('MySQL schema ready.'))
    .catch(e => {
      console.error('Migration failed:', e.code || e.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

module.exports = { migrate };