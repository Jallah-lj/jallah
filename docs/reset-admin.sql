-- ═══════════════════════════════════════════════════════════════════════════
-- Reset the CMS admin password directly in Supabase's auth schema.
--
-- WHY THIS FILE EXISTS
--   Supabase's built-in auth mailer allows only a few messages per hour, so
--   "Forgot password" can fail with: email rate limit exceeded.
--   "Send password recovery" in the dashboard hits the same limit.
--   This SQL needs neither: it writes a bcrypt hash the same way GoTrue does.
--
-- HOW TO RUN
--   Supabase → SQL Editor → New query → paste this whole file → Run.
--   (A terminal command must NOT be pasted there — the SQL Editor only
--    accepts SQL.)
--
-- AFTER RUNNING
--   Sign in at /login with  lawuobahjallah79@gmail.com  and the password this
--   hash belongs to. To use a different password, generate a new hash and
--   replace the value in steps 1 and 2:
--     node -e "require('bcryptjs').hash('YourNewPassword',10).then(console.log)"
--   GoTrue accepts $2a$ and $2b$ hashes; $2a$ is used here for the widest
--   compatibility across GoTrue versions.
-- ═══════════════════════════════════════════════════════════════════════════

-- 1) Reset the password for the existing admin user
update auth.users
   set encrypted_password = '$2a$10$DK9VT77tqUEliUyPFwQDZeculKo5Ex1IezvTetagJDRPla5BqkWhy',
       email_confirmed_at = coalesce(email_confirmed_at, now()),
       banned_until       = null,
       updated_at         = now()
 where lower(email) = lower('lawuobahjallah79@gmail.com')
returning id, email, email_confirmed_at, banned_until;

-- 2) If step 1 returned 0 rows, the user does not exist: create it
insert into auth.users
  (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
   raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
   confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
       'lawuobahjallah79@gmail.com',
       '$2a$10$DK9VT77tqUEliUyPFwQDZeculKo5Ex1IezvTetagJDRPla5BqkWhy', now(),
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"name":"Jallah Lawuobah"}'::jsonb,
       now(), now(), '', '', '', ''
where not exists (select 1 from auth.users where lower(email) = lower('lawuobahjallah79@gmail.com'));

-- 3) Ensure the identity row exists (GoTrue needs it for email sign-in)
insert into auth.identities
  (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.email,
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true, 'phone_verified', false),
       'email', now(), now(), now()
  from auth.users u
 where lower(u.email) = lower('lawuobahjallah79@gmail.com')
   and not exists (select 1 from auth.identities i where i.user_id = u.id and i.provider = 'email');

-- 4) Confirm the result
select u.id, u.email, u.email_confirmed_at, u.banned_until,
       (u.encrypted_password is not null) as has_password,
       (select count(*) from auth.identities i where i.user_id = u.id) as identities
  from auth.users u
 where lower(u.email) = lower('lawuobahjallah79@gmail.com');
