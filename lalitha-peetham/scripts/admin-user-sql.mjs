// Prints SQL that creates (or resets) an admin user for the Lalitha Peetham D1 database.
// Usage: node scripts/admin-user-sql.mjs <username> <password> ["Display Name"]
// Then:  npx wrangler d1 execute lalitha-peetham --remote --command "<printed SQL>"
import { pbkdf2Sync, randomBytes } from 'node:crypto';

const [username, password, name = 'Administrator'] = process.argv.slice(2);
if (!username || !password || password.length < 10) {
  console.error('Usage: node scripts/admin-user-sql.mjs <username> <password (min 10 chars)> ["Display Name"]');
  process.exit(1);
}
const iterations = 100000;
const salt = randomBytes(16).toString('hex');
const hash = pbkdf2Sync(password, Buffer.from(salt, 'hex'), iterations, 32, 'sha256').toString('hex');
const q = s => `'${String(s).replace(/'/g, "''")}'`;
console.log(
  `INSERT INTO admin_users (username, name, password_hash, password_salt, iterations) VALUES (${q(username.toLowerCase())}, ${q(name)}, ${q(hash)}, ${q(salt)}, ${iterations}) ` +
  `ON CONFLICT(username) DO UPDATE SET name = excluded.name, password_hash = excluded.password_hash, password_salt = excluded.password_salt, iterations = excluded.iterations;`,
);
