-- Write paths. Each runs in one transaction. The app calls only these.

-- Register or refresh an anonymous session. Returns restriction end (null = fine).
create or replace function touch_session(p_session uuid)
returns timestamptz language plpgsql as $$
declare v_until timestamptz;
begin
  insert into anon_sessions (id) values (p_session)
  on conflict (id) do update set last_seen_at = now()
  returning restricted_until into v_until;
  return case when v_until > now() then v_until else null end;
end $$;

-- Atomic vote: up (1), down (-1) or clear (0) on a post, comment or organization.
-- A transaction-scoped advisory lock on (target, session) serializes concurrent
-- clicks from one session, so counters always change by exactly the delta.
create or replace function cast_vote(p_target text, p_id bigint, p_session uuid, p_value smallint)
returns table (value smallint, upvotes integer, downvotes integer)
language plpgsql as $$
declare
  v_old smallint := 0;
  v_du integer;
  v_dd integer;
begin
  if p_value not in (-1, 0, 1) then raise exception 'invalid vote value'; end if;
  if p_target not in ('post', 'comment', 'org') then raise exception 'invalid vote target'; end if;

  perform pg_advisory_xact_lock(hashtextextended(p_target || ':' || p_id || ':' || p_session, 0));

  if p_target = 'post' then
    perform 1 from posts where id = p_id and status = 'visible';
    if not found then raise exception 'not found' using errcode = 'P0002'; end if;
    select v.value into v_old from post_votes v where v.post_id = p_id and v.session_id = p_session;
    if p_value = 0 then delete from post_votes v where v.post_id = p_id and v.session_id = p_session;
    else insert into post_votes as v (post_id, session_id, value) values (p_id, p_session, p_value)
         on conflict (post_id, session_id) do update set value = excluded.value, updated_at = now();
    end if;
  elsif p_target = 'comment' then
    perform 1 from comments where id = p_id and status = 'visible';
    if not found then raise exception 'not found' using errcode = 'P0002'; end if;
    select v.value into v_old from comment_votes v where v.comment_id = p_id and v.session_id = p_session;
    if p_value = 0 then delete from comment_votes v where v.comment_id = p_id and v.session_id = p_session;
    else insert into comment_votes as v (comment_id, session_id, value) values (p_id, p_session, p_value)
         on conflict (comment_id, session_id) do update set value = excluded.value, updated_at = now();
    end if;
  else
    perform 1 from organizations where id = p_id and active and verified;
    if not found then raise exception 'not found' using errcode = 'P0002'; end if;
    select v.value into v_old from org_votes v where v.org_id = p_id and v.session_id = p_session;
    if p_value = 0 then delete from org_votes v where v.org_id = p_id and v.session_id = p_session;
    else insert into org_votes as v (org_id, session_id, value) values (p_id, p_session, p_value)
         on conflict (org_id, session_id) do update set value = excluded.value, updated_at = now();
    end if;
  end if;

  v_old := coalesce(v_old, 0);
  v_du := (case when p_value = 1 then 1 else 0 end) - (case when v_old = 1 then 1 else 0 end);
  v_dd := (case when p_value = -1 then 1 else 0 end) - (case when v_old = -1 then 1 else 0 end);

  if p_target = 'post' then
    return query update posts p set upvotes = p.upvotes + v_du, downvotes = p.downvotes + v_dd
      where p.id = p_id returning p_value, p.upvotes, p.downvotes;
  elsif p_target = 'comment' then
    return query update comments c set upvotes = c.upvotes + v_du, downvotes = c.downvotes + v_dd
      where c.id = p_id returning p_value, c.upvotes, c.downvotes;
  else
    return query update organizations o set upvotes = o.upvotes + v_du, downvotes = o.downvotes + v_dd
      where o.id = p_id returning p_value, o.upvotes, o.downvotes;
  end if;
end $$;

-- Create a post. Rejects exact duplicates from anyone in the same school within 24h.
create or replace function create_post(p_session uuid, p_school_slug text, p_category_slug text, p_title text, p_body text)
returns bigint language plpgsql as $$
declare
  v_school bigint;
  v_cat smallint;
  v_hash bytea := digest(lower(regexp_replace(p_title || E'\n' || p_body, '\s+', ' ', 'g')), 'sha256');
  v_id bigint;
begin
  select id into v_school from schools where slug = p_school_slug and active;
  if v_school is null then raise exception 'school not found' using errcode = 'P0002'; end if;
  if p_category_slug is not null then
    select id into v_cat from categories where slug = p_category_slug;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('post-dupe:' || encode(v_hash, 'hex'), 0));
  if exists (select 1 from posts where content_hash = v_hash and school_id = v_school and created_at > now() - interval '24 hours') then
    raise exception 'duplicate' using errcode = 'P0003';
  end if;
  insert into posts (school_id, category_id, session_id, title, body, content_hash)
  values (v_school, v_cat, p_session, p_title, p_body, v_hash) returning id into v_id;
  update schools set last_activity_at = now() where id = v_school;
  return v_id;
end $$;

-- Create a reply. Checks the post is open and the parent belongs to it.
create or replace function create_comment(p_session uuid, p_post bigint, p_parent bigint, p_body text)
returns bigint language plpgsql as $$
declare
  v_post posts%rowtype;
  v_depth smallint := 0;
  v_hash bytea := digest(lower(regexp_replace(p_body, '\s+', ' ', 'g')), 'sha256');
  v_id bigint;
begin
  select * into v_post from posts where id = p_post for update;
  if not found or v_post.status <> 'visible' then raise exception 'not found' using errcode = 'P0002'; end if;
  if v_post.locked then raise exception 'locked' using errcode = 'P0004'; end if;
  if p_parent is not null then
    select depth + 1 into v_depth from comments where id = p_parent and post_id = p_post and status = 'visible';
    if not found then raise exception 'parent not found' using errcode = 'P0002'; end if;
  end if;
  if exists (select 1 from comments where session_id = p_session and content_hash = v_hash and created_at > now() - interval '24 hours') then
    raise exception 'duplicate' using errcode = 'P0003';
  end if;
  insert into comments (post_id, parent_id, session_id, body, content_hash, depth)
  values (p_post, p_parent, p_session, p_body, v_hash, least(v_depth, 50)) returning id into v_id;
  update posts set comment_count = comment_count + 1 where id = p_post;
  update schools set last_activity_at = now() where id = v_post.school_id;
  return v_id;
end $$;

-- Report content. One report per session per target; repeats are ignored.
create or replace function create_report(p_session uuid, p_type text, p_id bigint, p_reason text, p_details text)
returns void language plpgsql as $$
begin
  if p_type = 'post' then
    perform 1 from posts where id = p_id;
    if not found then raise exception 'not found' using errcode = 'P0002'; end if;
    insert into reports (target_type, post_id, session_id, reason, details)
    values ('post', p_id, p_session, p_reason, nullif(p_details, '')) on conflict do nothing;
  else
    perform 1 from comments where id = p_id;
    if not found then raise exception 'not found' using errcode = 'P0002'; end if;
    insert into reports (target_type, comment_id, session_id, reason, details)
    values ('comment', p_id, p_session, p_reason, nullif(p_details, '')) on conflict do nothing;
  end if;
end $$;
