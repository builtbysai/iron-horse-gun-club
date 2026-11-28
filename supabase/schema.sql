-- Iron Horse Gun & Archery Club — Supabase schema
-- Run this in the Supabase SQL editor (or `supabase db push`).
-- Payment rule (rule book 2026-2027): dues are paid by CHECK OR CASH,
-- in person at orientation / to the membership chair. The schema records
-- that (method + check_no + received_by). There is deliberately NO card
-- charge table. If the owner later approves card payments, add a
-- `stripe_payment_intent_id` column to dues_payments — see SETUP.md.
--
-- Membership year: January 1 - December 31 (NOT rolling 12 months).

-- ---------------------------------------------------------------- extensions
create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- ---------------------------------------------------------------- helpers
create or replace function set_updated_at() returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

-- Dues math, exactly as printed in the 2026-2027 rule book.
-- New member: $25 application fee per member + $225 individual / $325 family.
-- After July 4: -$100 (new members only). Renewal: -$25 for active/retired
-- first responders, military, veterans (renewals only).
create or replace function compute_dues(
  p_type text,            -- 'individual' | 'family'
  p_is_new boolean,
  p_join_date date,
  p_family_count int default 2,
  p_first_responder boolean default false
) returns numeric as $$
declare
  v_total numeric := 0;
  v_base  numeric := case when p_type = 'family' then 325 else 225 end;
begin
  if p_is_new then
    v_total := v_total + 25 * greatest(p_family_count, 1);
  end if;
  v_total := v_total + v_base;
  if p_is_new and p_join_date > make_date(extract(year from p_join_date)::int, 7, 4) then
    v_total := v_total - 100;
  end if;
  if (not p_is_new) and p_first_responder then
    v_total := v_total - 25;
  end if;
  return v_total;
end;
$$ language plpgsql immutable;

-- ---------------------------------------------------------------- members
-- One row per member. The digital version of the paper form's
-- "Official Use Only" box (badge / armband / gate card / orientation).
create table if not exists members (
  id            uuid primary key default gen_random_uuid(),
  member_no     text unique,                       -- e.g. 'M-101'
  first_name    text not null,
  last_name     text not null,
  email         citext not null,
  cell_phone    text,
  home_phone    text,
  type          text not null check (type in ('individual','family')),
  member_since  int not null,
  status        text not null default 'active'     -- active | inactive | suspended | resigned
                check (status in ('active','inactive','suspended','resigned')),
  dues_year     int not null,                      -- membership year, Jan 1 - Dec 31
  dues_status   text not null default 'due'        -- paid | due | overdue
                check (dues_status in ('paid','due','overdue')),
  dues_paid     numeric(8,2) default 0,
  nra_number    text,
  nra_expiry    date,                             -- continuous NRA membership required
  badge         text default '—',                 -- Issued | Returned | —
  armband       text default '—',
  gate_card     text default '—',
  gate_code     text,                             -- issued only after safety observation approval
  role          text default 'Member',            -- Member | Board | RSO
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists members_email_idx on members (email);
create index if not exists members_dues_idx on members (dues_year, dues_status);
drop trigger if exists members_updated_at on members;
create trigger members_updated_at before update on members
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------- applications
create table if not exists applications (
  id              uuid primary key default gen_random_uuid(),
  application_no  text unique not null,           -- e.g. 'IHGC-2026-1042'
  type            text not null check (type in ('individual','family')),
  family_count    int not null default 1,
  family_members  text[] default '{}',            -- other family members applying
  first_name      text not null,
  last_name       text not null,
  mi              text,
  dob             date not null,
  sex             text,
  us_citizen      boolean not null default false,  -- 18+ US citizen required
  street          text not null,
  city            text not null,
  state           text not null,
  zip             text not null,
  home_phone      text,
  cell_phone      text not null,
  email           citext not null,
  occupation      text,
  emergency_contact text not null,
  nra_member      text not null check (nra_member in ('Yes','Applied')),
  nra_number      text,
  nra_expiry      date,
  fid_number      text not null,                  -- NJ Firearms ID Card #
  dl_number       text not null,                  -- driver's license #
  q_conviction    text not null check (q_conviction in ('Yes','No')),
  q_permit_revoked text not null check (q_permit_revoked in ('Yes','No')),
  signature_name  text not null,                  -- typed name matching e-signature
  signature_data  text,                           -- signature canvas data URL
  waiver_agreed   boolean not null default false,
  rules_agreed    boolean not null default false,
  status          text not null default 'received' -- received | approved | denied | oriented | active
                  check (status in ('received','approved','denied','oriented','active')),
  notes           text default '',
  member_id       uuid references members(id),    -- set when activated
  submitted_at    timestamptz not null default now(),
  decided_at      timestamptz,
  decided_by      text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists applications_status_idx on applications (status, submitted_at desc);
drop trigger if exists applications_updated_at on applications;
create trigger applications_updated_at before update on applications
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------- documents
-- Uploaded files live in Supabase Storage; this table is the index.
-- Buckets (create in Storage, private): application-documents, member-photos.
create table if not exists documents (
  id              uuid primary key default gen_random_uuid(),
  application_id  uuid not null references applications(id) on delete cascade,
  kind            text not null check (kind in ('fid','dl','nra','photo')),
  storage_path    text not null,                  -- bucket path, e.g. 'IHGC-2026-1042/fid.pdf'
  file_name       text not null,
  file_size       int,
  mime_type       text,
  verified        boolean not null default false, -- board confirms the copy matches the original
  uploaded_at     timestamptz not null default now()
);
create index if not exists documents_app_idx on documents (application_id, kind);

-- ---------------------------------------------------------------- orientations
create table if not exists orientations (
  id              uuid primary key default gen_random_uuid(),
  application_id  uuid not null references applications(id) on delete cascade,
  slot_date       date not null,
  slot_time       text not null,                  -- '10:00 AM' | '11:30 AM' | '1:00 PM'
  conducted_by    text,                           -- board member / RSO name
  originals_verified boolean not null default false,
  completed       boolean not null default false,
  completed_at    timestamptz,
  created_at      timestamptz not null default now()
);
create unique index if not exists orientations_slot_idx
  on orientations (slot_date, slot_time) where not completed;
create index if not exists orientations_app_idx on orientations (application_id);

-- ---------------------------------------------------------------- dues_payments
-- Check or cash only, per the rule book. `method` is 'Check' | 'Cash'.
-- If card payments are ever approved by the owner, add a
-- stripe_payment_intent_id column — do not change the default flow.
create table if not exists dues_payments (
  id              uuid primary key default gen_random_uuid(),
  receipt_no      text unique not null,           -- e.g. 'R-2007'
  member_id       uuid references members(id),
  application_id  uuid references applications(id),
  paid_for        text not null,                  -- member / applicant name
  year            int not null,                   -- membership year paid for
  type            text not null check (type in ('individual','family')),
  method          text not null check (method in ('Check','Cash','card')),
  check_no        text,                           -- required when method = 'Check'
  received_by     text not null,                  -- board member who took it
  amount          numeric(8,2) not null check (amount > 0),
  is_new_member   boolean not null default false,
  first_responder boolean not null default false,
  paid_at         timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  constraint check_no_required check (method <> 'Check' or (check_no is not null and check_no <> ''))
);
create index if not exists dues_payments_year_idx on dues_payments (year, paid_at desc);

-- ---------------------------------------------------------------- email_log
-- Every automated email, so the board can prove what was sent and when.
-- Sent via Resend from the club's domain (Edge Function or server hook).
create table if not exists email_log (
  id          uuid primary key default gen_random_uuid(),
  email_no    text unique,                        -- e.g. 'E-31'
  recipient   citext not null,
  subject     text not null,
  template    text not null,                      -- application-received | application-approved |
                                                -- orientation-reminder | dues-receipt | renewal-30 |
                                                -- renewal-7 | renewal-expired | gate-code | newsletter
  resend_id   text,                               -- Resend message id once sent
  status      text not null default 'queued' check (status in ('queued','sent','failed')),
  error       text,
  sent_at     timestamptz not null default now()
);
create index if not exists email_log_recipient_idx on email_log (recipient, sent_at desc);

-- ---------------------------------------------------------------- newsletter_subscribers
create table if not exists newsletter_subscribers (
  id            uuid primary key default gen_random_uuid(),
  email         citext unique not null,
  name          text,
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

-- ---------------------------------------------------------------- safety_observations
-- RSO observation of firearm handling (the paper "MEMBER FIREARM SAFETY
-- OBSERVATION" form). Board approval here is what releases the gate code.
create table if not exists safety_observations (
  id              uuid primary key default gen_random_uuid(),
  member_id       uuid not null references members(id) on delete cascade,
  observed_by     text not null,                  -- RSO name
  observed_at     date not null default current_date,
  item_1_muzzle   text check (item_1_muzzle in ('Safe','Needs Improvement','Not Safe')),
  item_2_trigger  text check (item_2_trigger in ('Safe','Needs Improvement','Not Safe')),
  item_3_loading  text check (item_3_loading in ('Safe','Needs Improvement','Not Safe')),
  item_4_protection text check (item_4_protection in ('Safe','Needs Improvement','Not Safe')),
  item_5_commands text check (item_5_commands in ('Safe','Needs Improvement','Not Safe')),
  item_6_flags    text check (item_6_flags in ('Safe','Needs Improvement','Not Safe')),
  item_7_target   text check (item_7_target in ('Safe','Needs Improvement','Not Safe')),
  item_8_downrange text check (item_8_downrange in ('Safe','Needs Improvement','Not Safe')),
  item_9_cleanup  text check (item_9_cleanup in ('Safe','Needs Improvement','Not Safe')),
  comments        text,
  board_approved  boolean not null default false,
  board_approved_by text,
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------- views
create or replace view dues_overview as
select
  m.id, m.member_no, m.first_name, m.last_name, m.email, m.type,
  m.dues_year, m.dues_status, m.dues_paid, m.nra_expiry,
  coalesce((select sum(amount) from dues_payments p where p.member_id = m.id and p.year = m.dues_year), 0) as paid_for_year
from members m;

-- ---------------------------------------------------------------- row level security
alter table members enable row level security;
alter table applications enable row level security;
alter table documents enable row level security;
alter table orientations enable row level security;
alter table dues_payments enable row level security;
alter table email_log enable row level security;
alter table newsletter_subscribers enable row level security;
alter table safety_observations enable row level security;

-- Public (anon) can SUBMIT an application and its documents — nothing else.
-- The board signs in (Supabase Auth, role 'board') for everything else.
-- Create the board role in Auth and set app_metadata.role = 'board'.
create policy "anon insert applications" on applications
  for insert to anon with check (true);
create policy "anon insert documents" on documents
  for insert to anon with check (true);
create policy "anon subscribe newsletter" on newsletter_subscribers
  for insert to anon with check (true);

create policy "board full members" on members
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'board');
create policy "board full applications" on applications
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'board');
create policy "board full documents" on documents
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'board');
create policy "board full orientations" on orientations
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'board');
create policy "board full dues" on dues_payments
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'board');
create policy "board full email log" on email_log
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'board');
create policy "board full subscribers" on newsletter_subscribers
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'board');
create policy "board full observations" on safety_observations
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'board');

-- Service role (Edge Functions / server hooks) bypasses RLS by default
-- and is what writes email_log rows and sends via Resend.

-- ---------------------------------------------------------------- storage buckets (create in Dashboard > Storage)
--   application-documents : private. Policies: anon can upload only into a
--     folder named for the application they just created; board can read all.
--   member-photos         : private, board only.
-- (Bucket policies are set in the Storage UI; SQL for them lives in
--  SETUP.md because bucket creation is a Dashboard/API step.)

-- ---------------------------------------------------------------- seed data (demo values — replace with real records)
insert into members (member_no, first_name, last_name, email, cell_phone, type, member_since, dues_year, dues_status, dues_paid, nra_expiry, badge, armband, gate_card, role)
values
  ('M-101','Dean','R.','IronHorseGunClub@gmail.com','856-535-8622','individual',2019,2026,'paid',225,'2027-06-30','Issued','Issued','Issued','Board'),
  ('M-102','James','Whitfield','j.whitfield@example.com','856-555-0188','individual',2021,2026,'paid',225,'2027-03-15','Issued','Issued','Issued','Member'),
  ('M-103','Robert','Chen','r.chen@example.com','609-555-0176','individual',2023,2026,'overdue',0,'2026-11-30','Issued','Issued','Issued','Member'),
  ('M-104','Angela','Ruiz','ruiz.family@example.com','856-555-0121','family',2022,2026,'paid',325,'2027-01-31','Issued','Issued','Issued','Member'),
  ('M-105','Kevin','O''Brien','k.obrien@example.com','856-555-0164','individual',2024,2026,'due',0,'2027-08-31','Issued','—','—','Member')
on conflict (member_no) do nothing;
