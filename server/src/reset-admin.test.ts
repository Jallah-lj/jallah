import { describe, it, expect, vi } from 'vitest';
import bcrypt from 'bcryptjs';

/**
 * Tests for the direct-database admin reset. The query function is injected, so
 * these run without a Postgres connection while still asserting the exact SQL
 * contract Supabase Auth (GoTrue) depends on.
 */
import { resetAdminPassword } from './reset-admin.ts';

type Call = { sql: string; params: unknown[] };

function fakeQuery(rows: Array<{ id: string; email: string }> = []) {
  const calls: Call[] = [];
  const query = vi.fn(async (sql: string, params: unknown[]) => {
    calls.push({ sql, params });
    if (sql.includes('select id, email from auth.users')) return rows;
    return [];
  });
  return { calls, query };
}

describe('resetAdminPassword', () => {
  it('updates an existing user with a bcrypt hash and clears bans', async () => {
    const { calls, query } = fakeQuery([{ id: 'uuid-1', email: 'lawuobahjallah79@gmail.com' }]);
    const result = await resetAdminPassword({ email: 'LawuobahJallah79@Gmail.com', password: 'Bendu62600', query });

    expect(result).toEqual({ created: false, email: 'lawuobahjallah79@gmail.com', id: 'uuid-1' });

    const lookup = calls[0];
    expect(lookup.sql).toContain('from auth.users');
    expect(lookup.params[0]).toBe('lawuobahjallah79@gmail.com');

    const update = calls.find(c => c.sql.includes('update auth.users'));
    expect(update).toBeTruthy();
    expect(update!.sql).toContain('banned_until = null');
    expect(update!.sql).toContain('coalesce(email_confirmed_at, now())');
    expect(update!.params[1]).toBe('uuid-1');
    expect(await bcrypt.compare('Bendu62600', String(update!.params[0]))).toBe(true);
    expect(calls.some(c => c.sql.includes('insert into auth.users'))).toBe(false);
  });

  it('creates the user and its identity row when the email is unknown', async () => {
    const { calls, query } = fakeQuery();
    const result = await resetAdminPassword({ email: 'new@example.com', password: 'NewPassword123!', query });

    expect(result.created).toBe(true);
    const insert = calls.find(c => c.sql.includes('insert into auth.users'));
    const identity = calls.find(c => c.sql.includes('insert into auth.identities'));

    expect(insert).toBeTruthy();
    expect(identity).toBeTruthy();
    expect(insert!.params[1]).toBe('new@example.com');
    expect(await bcrypt.compare('NewPassword123!', String(insert!.params[2]))).toBe(true);
    expect(insert!.sql).toContain("'authenticated'");
    // identity must reference the same user id
    expect(identity!.params[0]).toBe(insert!.params[0]);
    expect(JSON.parse(String(identity!.params[2]))).toMatchObject({ email: 'new@example.com', email_verified: true });
  });

  it('rejects a password shorter than 8 characters before touching the database', async () => {
    const { query } = fakeQuery();
    await expect(resetAdminPassword({ email: 'a@b.com', password: 'short', query })).rejects.toThrow(/at least 8/);
    expect(query).not.toHaveBeenCalled();
  });

  it('rejects a missing email before touching the database', async () => {
    const { query } = fakeQuery();
    await expect(resetAdminPassword({ email: '   ', password: 'NewPassword123!', query })).rejects.toThrow(/ADMIN_EMAIL/);
    expect(query).not.toHaveBeenCalled();
  });
});
