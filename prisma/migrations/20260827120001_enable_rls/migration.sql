-- Enable Row Level Security on tables in the public schema.
--
-- The application accesses Postgres exclusively through Prisma as the
-- `postgres` role (DATABASE_URL), which bypasses RLS. PostgREST (the
-- `anon` / `authenticated` roles) is never used by this app — all reads and
-- writes go through the Express API. Enabling RLS therefore does not change
-- app behaviour, but it stops Supabase's linter from flagging the tables as
-- "RLS Disabled in Public" (CRITICAL) and prevents any accidental exposure
-- of CMS content or migration history via the PostgREST API.
--
-- No policies are created: with RLS enabled and no policies, the `anon` and
-- `authenticated` roles are denied all access by default, while `postgres`
-- (and `service_role`, which bypasses RLS) continue to work normally.

ALTER TABLE public."CmsDocument" ENABLE ROW LEVEL SECURITY;

-- `_prisma_migrations` is created by Prisma itself during `prisma migrate`.
-- Guard it so the migration is idempotent even if Prisma has not run yet.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = '_prisma_migrations'
  ) THEN
    EXECUTE 'ALTER TABLE public."_prisma_migrations" ENABLE ROW LEVEL SECURITY';
  END IF;
END $$;
