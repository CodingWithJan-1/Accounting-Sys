import { testConnection, pool } from '../config/database.js';

(async () => {
  try {
    await testConnection();
    console.log('✅ MySQL connection OK');
    process.exit(0);
  } catch (err) {
    console.error('❌ MySQL connection FAILED:', err.message || err);
    process.exit(1);
  } finally {
    try { await pool.end(); } catch (_) {}
  }
})();