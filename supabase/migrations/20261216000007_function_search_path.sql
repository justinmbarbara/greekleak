-- Pin search_path on every app function (Supabase advisor 0011). None are
-- SECURITY DEFINER and only the owner can execute them, so this is hardening,
-- not a fix for an exploitable bug. "extensions" is where Supabase installs
-- pgcrypto (digest); a missing schema in search_path is ignored locally.
do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname in (
       'touch_session','cast_vote','create_post','create_comment','create_report',
       'secure_public_tables','claim_challenge_token','purge_expired_data',
       'admin_set_status','admin_restrict_author','admin_exclude_unverified_org_votes')
  loop
    execute format('alter function %s set search_path = public, extensions, pg_temp', f);
  end loop;
end $$;

select secure_public_tables();
