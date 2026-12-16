-- The Greek Leak: initial schema.
-- Access model: the web app connects with a server-only role that owns these
-- tables. Row-level security is enabled on every table with NO policies for
-- Supabase's public roles (anon, authenticated), so the public API key can read
-- or write nothing. All writes go through the SQL functions at the bottom.

create extension if not exists pgcrypto;

-- ---------- reference data ----------
create table schools (
  id          bigint generated always as identity primary key,
  slug        text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  name        text not null,
  short_name  text not null,
  city        text not null,
  state       char(2) not null,
  popular     boolean not null default false,
  active      boolean not null default true,
  last_activity_at timestamptz,
  created_at  timestamptz not null default now()
);

create table categories (
  id    smallint generated always as identity primary key,
  slug  text not null unique check (slug ~ '^[a-z0-9-]{1,40}$'),
  name  text not null,
  sort_order smallint not null default 0
);

create type org_kind as enum ('fraternity', 'sorority');

create table organizations (
  id         bigint generated always as identity primary key,
  school_id  bigint not null references schools(id) on delete cascade,
  kind       org_kind not null,
  name       text not null,
  chapter    text,
  verified   boolean not null default false,  -- only verified orgs are shown publicly
  active     boolean not null default true,
  upvotes    integer not null default 0 check (upvotes >= 0),
  downvotes  integer not null default 0 check (downvotes >= 0),
  created_at timestamptz not null default now(),
  unique (school_id, kind, name)
);
create index organizations_school_kind on organizations (school_id, kind) where active;

-- ---------- anonymous sessions ----------
-- id is the random value inside the signed cookie. No personal data.
create table anon_sessions (
  id               uuid primary key,
  created_at       timestamptz not null default now(),
  last_seen_at     timestamptz not null default now(),
  restricted_until timestamptz,             -- set by moderators for abuse
  restriction_note text
);
create index anon_sessions_last_seen on anon_sessions (last_seen_at);

-- ---------- content ----------
create table posts (
  id            bigint generated always as identity primary key,
  school_id     bigint not null references schools(id) on delete cascade,
  category_id   smallint references categories(id) on delete set null,
  session_id    uuid references anon_sessions(id) on delete set null,
  title         text not null check (char_length(title) between 5 and 150),
  body          text not null check (char_length(body) between 1 and 5000),
  content_hash  bytea not null,
  upvotes       integer not null default 0 check (upvotes >= 0),
  downvotes     integer not null default 0 check (downvotes >= 0),
  score         integer generated always as (upvotes - downvotes) stored,
  comment_count integer not null default 0 check (comment_count >= 0),
  status        text not null default 'visible' check (status in ('visible', 'removed')),
  locked        boolean not null default false,
  is_fixture    boolean not null default false,  -- dev/test sample content only
  created_at    timestamptz not null default now(),
  search        tsvector generated always as (
                  setweight(to_tsvector('english', title), 'A') || setweight(to_tsvector('english', body), 'B')
                ) stored
);
create index posts_school_latest on posts (school_id, created_at desc, id desc) where status = 'visible';
create index posts_school_top    on posts (school_id, score desc, created_at desc) where status = 'visible';
create index posts_search        on posts using gin (search);
create index posts_dupe          on posts (content_hash, created_at desc);
create index posts_session       on posts (session_id, created_at desc);

create table comments (
  id          bigint generated always as identity primary key,
  post_id     bigint not null references posts(id) on delete cascade,
  parent_id   bigint references comments(id) on delete cascade,
  session_id  uuid references anon_sessions(id) on delete set null,
  body        text not null check (char_length(body) between 1 and 2000),
  content_hash bytea not null,
  depth       smallint not null default 0 check (depth between 0 and 50),
  upvotes     integer not null default 0 check (upvotes >= 0),
  downvotes   integer not null default 0 check (downvotes >= 0),
  score       integer generated always as (upvotes - downvotes) stored,
  status      text not null default 'visible' check (status in ('visible', 'removed')),
  is_fixture  boolean not null default false,
  created_at  timestamptz not null default now()
);
create index comments_post    on comments (post_id, created_at);
create index comments_dupe    on comments (session_id, content_hash, created_at desc);

-- ---------- votes: one row per (target, session) ----------
create table post_votes (
  post_id    bigint not null references posts(id) on delete cascade,
  session_id uuid not null references anon_sessions(id) on delete cascade,
  value      smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (post_id, session_id)
);
create index post_votes_session on post_votes (session_id, created_at desc);

create table comment_votes (
  comment_id bigint not null references comments(id) on delete cascade,
  session_id uuid not null references anon_sessions(id) on delete cascade,
  value      smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (comment_id, session_id)
);
create index comment_votes_session on comment_votes (session_id, created_at desc);

create table org_votes (
  org_id     bigint not null references organizations(id) on delete cascade,
  session_id uuid not null references anon_sessions(id) on delete cascade,
  value      smallint not null check (value in (-1, 1)),
  excluded   boolean not null default false,  -- set only by automated, documented abuse rules
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (org_id, session_id)
);
create index org_votes_session on org_votes (session_id, created_at desc);

-- ---------- moderation ----------
create table admin_users (
  id          uuid primary key,          -- Supabase Auth user id
  email       text not null unique,
  role        text not null default 'moderator' check (role in ('owner', 'moderator')),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table reports (
  id          bigint generated always as identity primary key,
  target_type text not null check (target_type in ('post', 'comment')),
  post_id     bigint references posts(id) on delete cascade,
  comment_id  bigint references comments(id) on delete cascade,
  session_id  uuid references anon_sessions(id) on delete set null,
  reason      text not null check (reason in ('threat','doxxing','harassment','sexual','defamation','impersonation','illegal','spam')),
  details     text check (char_length(details) <= 500),
  status      text not null default 'open' check (status in ('open', 'actioned', 'dismissed')),
  created_at  timestamptz not null default now(),
  resolved_at timestamptz,
  check ((target_type = 'post' and post_id is not null) or (target_type = 'comment' and comment_id is not null)),
  unique (target_type, post_id, comment_id, session_id)
);
create index reports_open on reports (status, created_at desc);

create table moderation_actions (
  id          bigint generated always as identity primary key,
  admin_id    uuid not null references admin_users(id),
  action      text not null check (action in ('remove','restore','lock','unlock','restrict_session','unrestrict_session','dismiss_report','exclude_votes','org_update','school_update','ad_update')),
  target_type text not null,
  target_id   text not null,
  reason      text,
  created_at  timestamptz not null default now()
);
create index moderation_actions_recent on moderation_actions (created_at desc);

-- ---------- advertising (Phase 4) ----------
create table ad_campaigns (
  id           bigint generated always as identity primary key,
  name         text not null,
  advertiser   text not null,
  kind         text not null check (kind in ('direct', 'network')),
  headline     text check (char_length(headline) <= 90),
  body         text check (char_length(body) <= 200),
  image_url    text,
  destination  text check (destination ~ '^https://'),
  school_id    bigint references schools(id) on delete cascade,   -- null = all schools
  placements   text[] not null default '{}',
  starts_at    timestamptz not null,
  ends_at      timestamptz not null,
  enabled      boolean not null default false,
  created_at   timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table ad_impressions_daily (
  campaign_id bigint not null references ad_campaigns(id) on delete cascade,
  day         date not null,
  placement   text not null,
  impressions integer not null default 0,
  clicks      integer not null default 0,
  primary key (campaign_id, day, placement)
);

create table app_settings (
  key   text primary key,
  value jsonb not null
);
insert into app_settings (key, value) values ('ads', '{"mode": "off"}');

-- ---------- lock everything down ----------
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on public.%I from anon, authenticated', t);
    end if;
  end loop;
end $$;
