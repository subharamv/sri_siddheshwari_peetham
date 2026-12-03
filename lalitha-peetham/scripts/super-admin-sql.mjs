// Prints SQL that creates (or resets) a SUPER ADMIN for the Lalitha Peetham D1 database.
// The password is read from the LP_PW environment variable so it never appears in shell history
// or in this repo. Only the salted PBKDF2 hash is written to the database.
//
// PowerShell:
//   $env:LP_PW = '<password>'; node scripts/super-admin-sql.mjs <username> > sa.sql; Remove-Item Env:LP_PW
//   npx wrangler d1 execute lalitha-peetham --remote --file sa.sql
//   Remove-Item sa.sql
import { pbkdf2Sync, randomBytes } from 'node:crypto';

const [username, name = 'Super Admin'] = process.argv.slice(2);
const password = process.env.LP_PW ?? '';
if (!username || !password) {
  console.error('Usage: set LP_PW to the password, then: node scripts/super-admin-sql.mjs <username> ["Display Name"]');
  process.exit(1);
}
const iterations = 100000;
const salt = randomBytes(16).toString('hex');
const hash = pbkdf2Sync(password, Buffer.from(salt, 'hex'), iterations, 32, 'sha256').toString('hex');
const q = s => `'${String(s).replace(/'/g, "''")}'`;
console.log(
  `INSERT INTO admin_users (username, name, password_hash, password_salt, iterations, role, permissions, is_active, created_by) ` +
  `VALUES (${q(username.toLowerCase())}, ${q(name)}, ${q(hash)}, ${q(salt)}, ${iterations}, 'super_admin', NULL, 1, 'setup') ` +
  `ON CONFLICT(username) DO UPDATE SET name = excluded.name, password_hash = excluded.password_hash, password_salt = excluded.password_salt, ` +
  `iterations = excluded.iterations, role = 'super_admin', permissions = NULL, is_active = 1;`,
);
