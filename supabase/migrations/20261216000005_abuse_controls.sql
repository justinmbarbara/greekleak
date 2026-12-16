-- Phase 3 abuse controls.

-- A session that passed a Turnstile check recently is "verified".
alter table anon_sessions add column verified_at timestamptz;

-- Our own single-use guard for Turnstile tokens (Cloudflare's reuse detection
-- is eventually consistent). Stores only a SHA-256 of the token, kept 1 hour.
create table challenge_tokens (
  token_hash bytea primary key,
  used_at    timestamptz not null default now()
);

-- Returns false if this token hash was already redeemed.
create or replace function claim_challenge_token(p_hash bytea) returns boolean language plpgsql as $$
begin
  insert into challenge_tokens (token_hash) values (p_hash);
  return true;
exception when unique_violation then
  return false;
end $$;

-- Retention job. Run hourly (Supabase pg_cron or a scheduled request).
--  * challenge token hashes: 1 hour
--  * link between content/reports and the session that created them: 30 days
--  * sessions with no votes and no activity: 180 days
create or replace function purge_expired_data() returns void language plpgsql as $$
begin
  delete from challenge_tokens where used_at < now() - interval '1 hour';
  update posts set session_id = null where session_id is not null and created_at < now() - interval '30 days';
  update comments set session_id = null where session_id is not null and created_at < now() - interval '30 days';
  update reports set session_id = null where session_id is not null and created_at < now() - interval '30 days';
  delete from anon_sessions s
   where s.last_seen_at < now() - interval '180 days'
     and not exists (select 1 from post_votes v where v.session_id = s.id)
     and not exists (select 1 from comment_votes v where v.session_id = s.id)
     and not exists (select 1 from org_votes v where v.session_id = s.id);
end $$;

select secure_public_tables();
