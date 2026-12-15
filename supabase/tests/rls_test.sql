-- Role and access tests. Each case prints PASS or FAIL. Synthetic ids only.
\set ON_ERROR_STOP off
\set QUIET on
\pset tuples_only on
\set chair  '11111111-1111-1111-1111-111111111111'
\set sec    '22222222-2222-2222-2222-222222222222'
\set board  '33333333-3333-3333-3333-333333333333'
\set nobody '44444444-4444-4444-4444-444444444444'

-- Seed as table owner (bypasses RLS, like a migration would).
insert into staff_roles(user_id, role) values (:'chair','chair'),(:'sec','secretary'),(:'board','board');
insert into contacts(id, full_name, email, member_status) values
  ('aaaaaaaa-0000-0000-0000-000000000001','Avery Example','avery@example.org','active');
insert into applications(id, email_key) values ('bbbbbbbb-0000-0000-0000-000000000001','jordan.example@example.org');
insert into bulletins(id, kind, subject, body) values ('cccccccc-0000-0000-0000-000000000001','required','Closed Dec 25','Closed.');

create or replace function t_check(name text, ok boolean) returns text language sql as
  $$ select case when ok then 'PASS ' else 'FAIL ' end || name $$;
grant execute on function t_check(text, boolean) to anon, authenticated;
create or replace function t_raises(name text, stmt text) returns text language plpgsql as $$
begin execute stmt; return 'FAIL ' || name || ' (no error)';
exception when others then return 'PASS ' || name || ' [' || sqlstate || ']'; end $$;
grant execute on function t_raises(text, text) to anon, authenticated;
create or replace function t_rows(stmt text) returns bigint language plpgsql as $$
declare n bigint; begin execute stmt; get diagnostics n = row_count; return n; end $$;
grant execute on function t_rows(text) to anon, authenticated;

-- 1 anon sees nothing and can write nothing
set role anon;
select t_raises('anon cannot read contacts', 'select * from contacts');
select t_raises('anon cannot insert application', $$insert into applications(email_key) values ('x@example.org')$$);
reset role;

-- 2 signed-in user with no role sees nothing
set role authenticated; select set_config('request.jwt.claim.sub', :'nobody', false) as _ \gset
select t_check('no-role user sees 0 contacts', (select count(*) from contacts) = 0);
select t_check('no-role user sees 0 applications', (select count(*) from applications) = 0);
select t_raises('no-role user cannot grant self chair', format($$insert into staff_roles(user_id, role) values (%L,'chair')$$, :'nobody'));
select t_check('no-role user update affects 0 rows', t_rows($$update contacts set full_name='X'$$) = 0);

-- 3 secretary: can read contacts, cannot see or move applications
select set_config('request.jwt.claim.sub', :'sec', false) as _ \gset
select t_check('secretary sees contacts', (select count(*) from contacts) = 1);
select t_check('secretary sees 0 applications', (select count(*) from applications) = 0);
select t_check('secretary cannot update applications', t_rows($$update applications set status='checking'$$) = 0);
select t_raises('secretary cannot grant self chair', format($$insert into staff_roles(user_id, role) values (%L,'chair')$$, :'sec'));

-- 4 bulletin recipients: one per address; delivered is final
insert into bulletin_recipients(bulletin_id, email_key) values ('cccccccc-0000-0000-0000-000000000001','avery@example.org');
select t_raises('duplicate recipient insert rejected', $$insert into bulletin_recipients(bulletin_id, email_key) values ('cccccccc-0000-0000-0000-000000000001','avery@example.org')$$);
update bulletin_recipients set status='delivered', attempts=1;
select t_check('delivered row cannot be retried', t_rows($$update bulletin_recipients set status='sending', attempts=attempts+1$$) = 0);
select t_check('still delivered once', (select attempts from bulletin_recipients) = 1);

-- 5 chair: cannot send bulletins, cannot record a decision, cannot grant self
select set_config('request.jwt.claim.sub', :'chair', false) as _ \gset
select t_raises('chair cannot create bulletin', $$insert into bulletins(kind, subject, body) values ('optional','x','y')$$);
select t_raises('chair cannot send to board with paperwork missing', $$update applications set status='board_review'$$);
update applications set status='checking', application_signed_seen=true, waiver_signed_seen=true, nra_proof_seen=true, firearms_id_seen=true, gov_id_seen=true;
update applications set status='board_review';
select t_check('chair moved application to board review', (select status from applications) = 'board_review');
select t_raises('chair cannot record approval', $$update applications set status='approved', decision='approved'$$);
select t_raises('chair cannot grant self another role', format($$insert into staff_roles(user_id, role) values (%L,'secretary')$$, :'chair'));
select t_raises('duplicate open application rejected', $$insert into applications(email_key) values ('jordan.example@example.org')$$);

-- 6 board: records decision only
select set_config('request.jwt.claim.sub', :'board', false) as _ \gset
update applications set status='approved', decision='approved';
select t_check('board recorded approval', (select status from applications) = 'approved');
select t_raises('board cannot mark active without orientation', $$update applications set status='active'$$);
select t_raises('board cannot tick originals verified', $$update applications set originals_verified=true$$);

-- 7 audit log is append-only, even for staff
select t_check('board can read audit history', (select count(*) from audit_log) > 0);
select t_raises('nobody can edit audit log', 'update audit_log set action = $$x$$');
select t_raises('nobody can delete audit log', 'delete from audit_log');
reset role;
select t_raises('even the table owner cannot delete audit rows', 'delete from audit_log');
select t_check('audit captured the board decision', exists (select 1 from audit_log where actor = :'board'::uuid and table_name='applications'));
select t_check('audit omits mailing address', not exists (select 1 from audit_log where detail ? 'mailing_address'));
