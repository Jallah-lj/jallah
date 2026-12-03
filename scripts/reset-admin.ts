/**
 * Reset the Supabase Auth administrator password (or create the admin if it
 * does not exist yet).
 *
 * Use this when you have forgotten the admin login and the "Forgot password"
 * email flow is unavailable (e.g. email delivery is not configured, or you
 * are locked out of the inbox).
 *
 * Usage:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='NewStrongPassword123!' \
 *     npm run admin:reset
 *
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment
 * (the service-role key is server-only — never expose it to the browser).
 * ADMIN_PASSWORD must be at least 8 characters.
 */
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const email = process.env.ADMIN_EMAIL || '';
const password = process.env.ADMIN_PASSWORD || '';

async function main() {
  if (!SUPABASE_URL || !SERVICE) {
    console.error('! SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
    process.exit(1);
  }
  if (!email) {
    console.error('! ADMIN_EMAIL must be set to the admin email to reset');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('! ADMIN_PASSWORD must be at least 8 characters');
    process.exit(1);
  }

  const admin = createClient(SUPABASE_URL, SERVICE, { auth: { persistSession: false } });
  const { data, error: listError } = await admin.auth.admin.listUsers();
  if (listError) {
    console.error(`! Could not list auth users: ${listError.message}`);
    process.exit(1);
  }

  const existing = (data?.users || []).find(u => u.email?.toLowerCase() === email.toLowerCase());
  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, { password });
    if (error) {
      console.error(`! Could not update password: ${error.message}`);
      process.exit(1);
    }
    console.log(`✓ Password reset for ${email}. Sign in at /login with the new password.`);
  } else {
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name: 'Jallah Lawuobah' },
    });
    if (error) {
      console.error(`! Could not create auth user: ${error.message}`);
      process.exit(1);
    }
    console.log(`✓ Created Supabase Auth administrator ${email}. Sign in at /login.`);
  }
}

main().catch(e => { console.error('Reset failed:', e); process.exit(1); });
