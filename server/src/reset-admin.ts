/**
 * Direct-database admin password reset (Supabase Auth / GoTrue compatible).
 *
 * Supabase's built-in auth mailer is capped at a few messages per hour, so
 * "forgot password" can fail with `email rate limit exceeded`. With a database
 * connection string the hash can be written straight into `auth.users` — no
 * email, no service-role key, no dashboard clicking.
 *
 * This module is pure logic plus an injected `query` function, so it can be
 * unit tested without a live database. The CLI wrapper lives in
 * `scripts/reset-admin-db.ts` (`npm run admin:reset:db`).
 *
 * What it does:
 *   1. Sets `encrypted_password` to a bcrypt hash (cost 10 — GoTrue's format).
 *   2. Confirms the address if unconfirmed (login is rejected otherwise).
 *   3. Clears any auth ban (`banned_until`).
 *   4. Creates the user plus its `auth.identities` row when missing.
 */
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';

/** Minimal query surface (`prisma.$queryRawUnsafe` fits this shape). */
export type Query = (sql: string, params: unknown[]) => Promise<any>;

export interface ResetOptions {
  email: string;
  password: string;
  query: Query;
}

export interface ResetResult {
  created: boolean;
  email: string;
  id: string;
}

export async function resetAdminPassword({ email, password, query }: ResetOptions): Promise<ResetResult> {
  const normalised = email.trim().toLowerCase();
  if (!normalised) throw new Error('ADMIN_EMAIL must be set to the admin email to reset');
  if (password.length < 8) throw new Error('ADMIN_PASSWORD must be at least 8 characters');

  const hash = await bcrypt.hash(password, 10);

  const rows: Array<{ id: string; email: string }> = await query(
    'select id, email from auth.users where lower(email) = lower($1) limit 1',
    [normalised],
  );

  if (rows.length) {
    const id = rows[0].id;
    await query(
      `update auth.users
          set encrypted_password = $1,
              email_confirmed_at = coalesce(email_confirmed_at, now()),
              banned_until = null,
              updated_at = now()
        where id = $2`,
      [hash, id],
    );
    return { created: false, email: normalised, id };
  }

  const id = randomUUID();
  await query(
    `insert into auth.users
       (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change)
     values
       ('00000000-0000-0000-0000-000000000000', $1, 'authenticated', 'authenticated', $2, $3, now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        '{"name":"Jallah Lawuobah"}'::jsonb, now(), now(),
        '', '', '', '')`,
    [id, normalised, hash],
  );
  // GoTrue also reads the identity row; without it some versions fail the
  // sign-in with "Database error querying schema".
  await query(
    `insert into auth.identities
       (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
     values
       ($1, $1, $2, $3::jsonb, 'email', now(), now(), now())`,
    [id, normalised, JSON.stringify({ sub: id, email: normalised, email_verified: true, phone_verified: false })],
  );
  return { created: true, email: normalised, id };
}
