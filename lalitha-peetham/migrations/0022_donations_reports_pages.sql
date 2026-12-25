-- Donations and Reports become pages that can be granted per user (Admin → Users & access).
-- Keep today's access: whoever had Counter could open Donations; admins could open Reports.
UPDATE admin_users SET permissions = json_insert(permissions, '$[#]', 'donations')
WHERE permissions IS NOT NULL AND json_valid(permissions)
  AND EXISTS (SELECT 1 FROM json_each(admin_users.permissions) WHERE value = 'counter')
  AND NOT EXISTS (SELECT 1 FROM json_each(admin_users.permissions) WHERE value = 'donations');

UPDATE admin_users SET permissions = json_insert(permissions, '$[#]', 'reports')
WHERE role = 'admin' AND permissions IS NOT NULL AND json_valid(permissions)
  AND NOT EXISTS (SELECT 1 FROM json_each(admin_users.permissions) WHERE value = 'reports');
