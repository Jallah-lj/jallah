/**
 * CLI: reset (or create) the admin login directly in Postgres.
 *
 * Use this when the "Forgot password" email cannot be sent — Supabase's
 * built-in mailer is limited to a few auth emails per hour, and the dashboard
 * round-trip is easy to get stuck in. It writes a GoTrue-compatible bcrypt
 * hash straight into `auth.users`, so no email and no service-role key are
 * needed; only a database connection string.
 *
 * Usage:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='NewPassword123!' \
 *   DIRECT_URL='postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres' \
 *     npm run admin:reset:db
 *
 * Find DIRECT_URL in Supabase → Project Settings → Database → Connection
 * string → "Session pooler" (port 5432). The transaction pooler (6543) also
 * works for a single short-lived statement batch.
 *
 * The logic lives in server/src/reset-admin.ts and is unit tested there.
 */
import { PrismaClient } from '@prisma/client';
import { resetAdminPassword } from '../server/src/reset-admin.ts';

async function main() {
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL || '';
  if (!connectionString) {
    console.error('! Set DIRECT_URL (session pooler, port 5432) or DATABASE_URL');
    process.exit(1);
  }

  // Prisma reads DATABASE_URL; point it at the direct connection for this run.
  process.env.DATABASE_URL = connectionString;
  const prisma = new PrismaClient({ log: [] });
  try {
    const result = await resetAdminPassword({
      email: process.env.ADMIN_EMAIL || '',
      password: process.env.ADMIN_PASSWORD || '',
      query: (sql, params) => prisma.$queryRawUnsafe(sql, ...params),
    });
    if (result.created) {
      console.log(`✓ Created Supabase Auth administrator ${result.email} (${result.id}). Sign in at /login.`);
    } else {
      console.log(`✓ Password reset for ${result.email} (${result.id}). Sign in at /login with the new password.`);
      console.log('  Existing sessions stay valid until they expire — revoke them in Supabase → Authentication → Users → Sign out user.');
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(e => { console.error('Reset failed:', e?.message || e); process.exit(1); });
