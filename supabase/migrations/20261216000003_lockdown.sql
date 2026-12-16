-- Re-runnable lockdown: enable RLS on every public table and revoke all
-- privileges from Supabase's public API roles. Call at the end of EVERY
-- future migration that creates a table:  select secure_public_tables();
create or replace function secure_public_tables() returns void language plpgsql as $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on public.%I from anon, authenticated', t);
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke execute on all functions in schema public from anon, authenticated, public;
    alter default privileges in schema public revoke all on tables from anon, authenticated;
    alter default privileges in schema public revoke execute on functions from anon, authenticated, public;
  end if;
end $$;

select secure_public_tables();
