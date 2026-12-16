-- Phase 4: administrator auth, moderation functions, ads support.

alter table admin_users
  add column password_hash text,
  add column totp_secret_enc text,          -- AES-256-GCM encrypted base32 secret
  add column totp_last_step bigint not null default 0,  -- blocks code reuse
  add column failed_attempts integer not null default 0,
  add column locked_until timestamptz,
  add column last_login_at timestamptz;
alter table admin_users alter column id set default gen_random_uuid();

create table admin_sessions (
  token_hash  bytea primary key,             -- sha256 of the cookie value
  admin_id    uuid not null references admin_users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  last_seen_at timestamptz not null default now()
);
create index admin_sessions_admin on admin_sessions (admin_id);

-- Posts moderators mark as unsuitable for ads (network policies), without removing them.
alter table posts add column ads_disabled boolean not null default false;

-- Allow logging of the new action types.
alter table moderation_actions drop constraint moderation_actions_action_check;
alter table moderation_actions add constraint moderation_actions_action_check check (action in (
  'remove','restore','lock','unlock','restrict_session','unrestrict_session','dismiss_report','action_report',
  'exclude_votes','include_votes','org_update','school_update','ad_update','ads_disable','ads_enable','login'));

create index comments_status on comments (status) where status <> 'visible';
create index posts_status on posts (status) where status <> 'visible';
create index org_votes_recent on org_votes (org_id, updated_at desc);

-- Remove or restore a post/comment; keeps comment_count right; logs the action.
create or replace function admin_set_status(p_admin uuid, p_type text, p_id bigint, p_status text, p_reason text)
returns void language plpgsql as $$
declare v_old text; v_post bigint;
begin
  if p_status not in ('visible', 'removed') then raise exception 'bad status'; end if;
  if p_type = 'post' then
    select status into v_old from posts where id = p_id for update;
    if not found then raise exception 'not found' using errcode = 'P0002'; end if;
    update posts set status = p_status where id = p_id;
  elsif p_type = 'comment' then
    select status, post_id into v_old, v_post from comments where id = p_id for update;
    if not found then raise exception 'not found' using errcode = 'P0002'; end if;
    update comments set status = p_status where id = p_id;
    if v_old = 'visible' and p_status = 'removed' then update posts set comment_count = greatest(comment_count - 1, 0) where id = v_post;
    elsif v_old = 'removed' and p_status = 'visible' then update posts set comment_count = comment_count + 1 where id = v_post;
    end if;
  else raise exception 'bad type';
  end if;
  insert into moderation_actions (admin_id, action, target_type, target_id, reason)
  values (p_admin, case when p_status = 'removed' then 'remove' else 'restore' end, p_type, p_id::text, p_reason);
end $$;

-- Restrict (or lift) the session that wrote a post/comment, without revealing the session id.
create or replace function admin_restrict_author(p_admin uuid, p_type text, p_id bigint, p_hours integer, p_reason text)
returns boolean language plpgsql as $$
declare v_session uuid;
begin
  if p_type = 'post' then select session_id into v_session from posts where id = p_id;
  else select session_id into v_session from comments where id = p_id; end if;
  if v_session is null then return false; end if;  -- unknown or older than 30 days
  update anon_sessions set restricted_until = case when p_hours > 0 then now() + make_interval(hours => p_hours) else null end,
                           restriction_note = p_reason
   where id = v_session;
  insert into moderation_actions (admin_id, action, target_type, target_id, reason)
  values (p_admin, case when p_hours > 0 then 'restrict_session' else 'unrestrict_session' end, p_type, p_id::text,
          coalesce(p_reason, '') || case when p_hours > 0 then ' (' || p_hours || 'h)' else '' end);
  return true;
end $$;

-- Rule-based exclusion of suspicious ranking votes. Admins can't pick individual
-- votes: this rule excludes every vote on one organization, inside a time window,
-- cast by a session that was never verified by a bot check. Fully logged and reversible.
create or replace function admin_exclude_unverified_org_votes(p_admin uuid, p_org bigint, p_from timestamptz, p_to timestamptz, p_exclude boolean, p_reason text)
returns integer language plpgsql as $$
declare n integer;
begin
  if p_to <= p_from or p_to - p_from > interval '7 days' then raise exception 'window must be positive and at most 7 days'; end if;
  update org_votes v set excluded = p_exclude
    from anon_sessions s
   where v.org_id = p_org and v.session_id = s.id and v.updated_at between p_from and p_to
     and s.verified_at is null and v.excluded <> p_exclude;
  get diagnostics n = row_count;
  insert into moderation_actions (admin_id, action, target_type, target_id, reason)
  values (p_admin, case when p_exclude then 'exclude_votes' else 'include_votes' end, 'org', p_org::text,
          format('%s votes, unverified sessions, %s to %s. %s', n, p_from, p_to, coalesce(p_reason, '')));
  return n;
end $$;

select secure_public_tables();
