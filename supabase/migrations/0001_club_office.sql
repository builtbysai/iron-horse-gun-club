-- Iron Horse club office: minimal contact and status records.
-- Proposal for evaluation only. Never applied to a hosted project.
-- Holds no ID numbers, ID images, payment amounts, gate codes or badge numbers.

create extension if not exists pgcrypto;

-- Who may do what. Granted by the chair or by a database admin, never by the user themselves.
create table public.staff_roles (
  user_id uuid not null,
  role text not null check (role in ('chair','secretary','board','treasurer')),
  granted_by uuid,
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create or replace function public.has_role(r text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff_roles where user_id = auth.uid() and role = r)
$$;
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff_roles where user_id = auth.uid())
$$;

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text,
  email_key text generated always as (lower(btrim(email))) stored,
  email_status text not null default 'ok' check (email_status in ('ok','bounced','none')),
  channel text not null default 'email' check (channel in ('email','paper','both')),
  optional_updates boolean not null default true,
  member_status text not null default 'pending' check (member_status in ('pending','active','lapsed')),
  mailing_address text,
  updated_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid references public.contacts(id),
  email_key text not null,
  status text not null default 'received'
    check (status in ('received','checking','board_review','approved','active','declined','withdrawn')),
  -- "seen" flags only. The documents themselves stay offline.
  application_signed_seen boolean not null default false,
  waiver_signed_seen boolean not null default false,
  nra_proof_seen boolean not null default false,
  firearms_id_seen boolean not null default false,
  gov_id_seen boolean not null default false,
  decision text check (decision in ('approved','declined')),
  orientation_date date,
  originals_verified boolean not null default false,
  payment_recorded boolean not null default false,
  received_at timestamptz not null default now(),
  -- Rules the office demo flags as contradictions, enforced here.
  constraint board_needs_paperwork check (status not in ('board_review','approved','active') or
    (application_signed_seen and waiver_signed_seen and nra_proof_seen and firearms_id_seen and gov_id_seen)),
  constraint approved_needs_decision check (status not in ('approved','active') or decision = 'approved'),
  constraint active_needs_orientation check (status <> 'active' or (orientation_date is not null and originals_verified and payment_recorded)),
  constraint declined_matches check ((status = 'declined') = (decision is not distinct from 'declined') or status in ('withdrawn'))
);
-- One open application per address.
create unique index one_open_application on public.applications (email_key)
  where status not in ('active','declined','withdrawn');

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  source text not null
);
create table public.list_members (
  list_id uuid references public.lists(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete cascade,
  primary key (list_id, contact_id)
);

create table public.bulletins (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('required','optional')),
  subject text not null,
  body text not null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
-- One row per bulletin per address. The unique key is what makes a retry safe.
create table public.bulletin_recipients (
  bulletin_id uuid references public.bulletins(id) on delete cascade,
  email_key text not null,
  status text not null default 'queued' check (status in ('queued','sending','delivered','deferred','bounced')),
  attempts int not null default 0,
  last_result text,
  primary key (bulletin_id, email_key)
);

-- Append-only history.
create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  table_name text not null,
  row_key text,
  action text not null,
  detail jsonb
);
create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_log(actor, table_name, row_key, action, detail)
  values (auth.uid(), tg_table_name,
          coalesce((to_jsonb(new)->>'id'), (to_jsonb(old)->>'id'), (to_jsonb(new)->>'email_key')),
          tg_op,
          case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end
            - 'mailing_address' - 'body');
  return coalesce(new, old);
end $$;
create or replace function public.block_change() returns trigger language plpgsql as $$
begin raise exception 'audit_log is append-only'; end $$;
create trigger audit_log_no_update before update or delete on public.audit_log
  for each row execute function public.block_change();

create trigger a_contacts after insert or update or delete on public.contacts for each row execute function public.audit_row();
create trigger a_applications after insert or update or delete on public.applications for each row execute function public.audit_row();
create trigger a_bulletins after insert or update or delete on public.bulletins for each row execute function public.audit_row();
create trigger a_recipients after insert or update on public.bulletin_recipients for each row execute function public.audit_row();
create trigger a_roles after insert or update or delete on public.staff_roles for each row execute function public.audit_row();

-- Row level security on every table. Nothing for anon.
alter table public.staff_roles enable row level security;
alter table public.contacts enable row level security;
alter table public.applications enable row level security;
alter table public.lists enable row level security;
alter table public.list_members enable row level security;
alter table public.bulletins enable row level security;
alter table public.bulletin_recipients enable row level security;
alter table public.audit_log enable row level security;

revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke update, delete on public.audit_log from authenticated;
revoke insert on public.audit_log from authenticated;

create policy roles_read on public.staff_roles for select to authenticated using (user_id = auth.uid() or has_role('chair'));
create policy roles_chair_grant on public.staff_roles for insert to authenticated with check (has_role('chair') and user_id <> auth.uid());
create policy roles_chair_revoke on public.staff_roles for delete to authenticated using (has_role('chair') and user_id <> auth.uid());

create policy contacts_read on public.contacts for select to authenticated using (is_staff());
create policy contacts_write on public.contacts for insert to authenticated with check (has_role('chair') or has_role('secretary'));
create policy contacts_update on public.contacts for update to authenticated using (has_role('chair') or has_role('secretary'));

create policy apps_read on public.applications for select to authenticated using (has_role('chair') or has_role('board') or has_role('treasurer'));
create policy apps_insert on public.applications for insert to authenticated with check (has_role('chair'));
create policy apps_update on public.applications for update to authenticated using (has_role('chair') or has_role('board'));
-- Board members decide; only the chair moves paperwork and orientation forward.
create or replace function public.guard_application() returns trigger language plpgsql as $$
begin
  if new.decision is distinct from old.decision and not has_role('board') then
    raise exception 'only the board records a decision';
  end if;
  if (new.status, new.application_signed_seen, new.waiver_signed_seen, new.nra_proof_seen, new.firearms_id_seen, new.gov_id_seen,
      new.orientation_date, new.originals_verified)
     is distinct from
     (old.status, old.application_signed_seen, old.waiver_signed_seen, old.nra_proof_seen, old.firearms_id_seen, old.gov_id_seen,
      old.orientation_date, old.originals_verified)
     and not has_role('chair')
     and not (has_role('board') and new.status in ('approved','declined') and old.status = 'board_review') then
    raise exception 'only the membership chair changes paperwork, status or orientation';
  end if;
  if new.payment_recorded is distinct from old.payment_recorded and not (has_role('treasurer') or has_role('chair')) then
    raise exception 'only the treasurer or chair records payment';
  end if;
  return new;
end $$;
create trigger guard_application before update on public.applications for each row execute function public.guard_application();

create policy lists_read on public.lists for select to authenticated using (is_staff());
create policy lists_write on public.lists for all to authenticated using (has_role('secretary') or has_role('chair')) with check (has_role('secretary') or has_role('chair'));
create policy lm_read on public.list_members for select to authenticated using (is_staff());
create policy lm_write on public.list_members for all to authenticated using (has_role('secretary') or has_role('chair')) with check (has_role('secretary') or has_role('chair'));

create policy b_read on public.bulletins for select to authenticated using (is_staff());
create policy b_write on public.bulletins for insert to authenticated with check (has_role('secretary'));
create policy br_read on public.bulletin_recipients for select to authenticated using (is_staff());
create policy br_insert on public.bulletin_recipients for insert to authenticated with check (has_role('secretary'));
-- Delivered and bounced are final: a retry can't flip them back.
create policy br_update on public.bulletin_recipients for update to authenticated
  using (has_role('secretary') and status not in ('delivered','bounced'))
  with check (has_role('secretary'));

create policy audit_read on public.audit_log for select to authenticated using (has_role('chair') or has_role('board'));
