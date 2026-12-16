-- Fix: NULL comment_id/post_id made the one-report-per-session rule ineffective.
alter table reports drop constraint reports_target_type_post_id_comment_id_session_id_key;
create unique index reports_one_per_session on reports (target_type, coalesce(post_id, 0), coalesce(comment_id, 0), session_id);
select secure_public_tables();
