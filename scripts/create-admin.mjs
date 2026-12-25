// Creates an admin login. Usage:
//   node scripts/create-admin.mjs --remote you@example.com "Your Name" [super_admin|admin]
// Use --local instead of --remote for a test copy. A strong password is generated
// and shown once; only its salted hash is stored.
import { spawnSync } from 'node:child_process';
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [target, email, name, role = 'super_admin', ...rest] = process.argv.slice(2);
if (!['--remote', '--local'].includes(target) || !/^[^\s@'"]+@[^\s@'"]+\.[^\s@'"]+$/.test(email ?? '') || !name || !['super_admin', 'admin'].includes(role)) {
  console.error('Usage: node scripts/create-admin.mjs --remote|--local EMAIL "NAME" [super_admin|admin]');
  process.exit(1);
}
const password = randomBytes(15).toString('base64url'), salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, 100_000, 32, 'sha256').toString('hex');
const dir = mkdtempSync(join(tmpdir(), 'ssp-admin-')), file = join(dir, 'admin.sql');
let status = 1;
try {
  writeFileSync(file, `INSERT INTO admin_users (email, name, role, password_hash, password_salt, iterations) VALUES ('${email}', '${name.replace(/'/g, "''")}', '${role}', '${hash}', '${salt.toString('hex')}', 100000);`);
  const extra = rest.map(a => `"${a}"`).join(' ');
  const r = spawnSync(`npx wrangler d1 execute siddheswari-peetham ${target} --yes --file "${file}" ${extra}`, { shell: true, encoding: 'utf8' });
  status = r.status ?? 1;
  if (status) console.error(r.stdout, r.stderr);
} finally { rmSync(dir, { recursive: true, force: true }); }
if (!status) console.log(`Created ${role} ${email}\nPassword (shown once, change it after signing in): ${password}`);
process.exit(status);
