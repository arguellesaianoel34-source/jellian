-- ============================================================================
--  Jelian Portfolio — Supabase schema + Row-Level Security
--  Run this in: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================================
--  Security model:
--   * Anyone (anon) may SUBMIT a review or a contact message.
--   * Anyone may READ only APPROVED reviews, and all site content.
--   * Only an AUTHENTICATED admin (you, signed in via Supabase Auth) may read
--     everything, approve/hide/delete reviews, read/delete messages, and edit
--     site content.
--   * IMPORTANT: Disable "Allow new users to sign up" in Supabase Dashboard →
--     Authentication → Providers → Email so strangers cannot self-register.
-- ============================================================================

-- ---------- Reviews ----------
create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  name       text not null default 'Anonymous' check (char_length(name) <= 100),
  rating     smallint not null check (rating between 1 and 5),
  comment    text not null check (char_length(comment) <= 400),
  approved   boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Contact messages ----------
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) <= 120),
  email      text not null check (char_length(email) <= 254),
  message    text not null check (char_length(message) <= 2000),
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Editable site content (key/value JSON) ----------
create table if not exists public.site_content (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- Chat support conversation logs ----------
create table if not exists public.chat_logs (
  id              uuid primary key default gen_random_uuid(),
  session_id      text not null check (char_length(session_id) <= 80),
  visitor_message text not null check (char_length(visitor_message) <= 500),
  bot_reply       text not null check (char_length(bot_reply) <= 2000),
  matched_rule    text,
  -- Visitor device & location info
  ip_address      text,
  city            text,
  region          text,
  country         text,
  timezone        text,
  device_type     text,   -- 'Mobile' | 'Tablet' | 'Desktop'
  browser         text,
  os              text,
  screen_size     text,
  created_at      timestamptz not null default now()
);

-- ============================================================================
--  Enable Row-Level Security
-- ============================================================================
alter table public.reviews       enable row level security;
alter table public.messages      enable row level security;
alter table public.site_content  enable row level security;
alter table public.chat_logs     enable row level security;

-- ---------- Reviews policies ----------
-- Public can read only approved reviews.
drop policy if exists "reviews public read approved" on public.reviews;
create policy "reviews public read approved"
  on public.reviews for select
  using (approved = true);

-- Public can submit a review (always created unapproved — default false).
drop policy if exists "reviews public insert" on public.reviews;
create policy "reviews public insert"
  on public.reviews for insert
  with check (approved = false);

-- Admin (any authenticated user) can read everything.
drop policy if exists "reviews admin read" on public.reviews;
create policy "reviews admin read"
  on public.reviews for select
  to authenticated
  using (true);

-- Admin can update (approve/hide) and delete.
drop policy if exists "reviews admin update" on public.reviews;
create policy "reviews admin update"
  on public.reviews for update
  to authenticated
  using (true) with check (true);

drop policy if exists "reviews admin delete" on public.reviews;
create policy "reviews admin delete"
  on public.reviews for delete
  to authenticated
  using (true);

-- ---------- Messages policies ----------
-- Public can submit a contact message (always starts unread).
drop policy if exists "messages public insert" on public.messages;
create policy "messages public insert"
  on public.messages for insert
  with check (read = false);

-- Only admin can read / update / delete messages.
drop policy if exists "messages admin read" on public.messages;
create policy "messages admin read"
  on public.messages for select
  to authenticated
  using (true);

drop policy if exists "messages admin update" on public.messages;
create policy "messages admin update"
  on public.messages for update
  to authenticated
  using (true) with check (true);

drop policy if exists "messages admin delete" on public.messages;
create policy "messages admin delete"
  on public.messages for delete
  to authenticated
  using (true);

-- ---------- Site content policies ----------
-- Public can read all content.
drop policy if exists "content public read" on public.site_content;
create policy "content public read"
  on public.site_content for select
  using (true);

-- Only admin can insert / update / delete content.
drop policy if exists "content admin write" on public.site_content;
create policy "content admin write"
  on public.site_content for all
  to authenticated
  using (true) with check (true);

-- ---------- Chat logs policies ----------
-- Public visitors can log chat turns; only admin can read or delete them.
drop policy if exists "chat_logs public insert" on public.chat_logs;
create policy "chat_logs public insert"
  on public.chat_logs for insert
  with check (true);

drop policy if exists "chat_logs admin read" on public.chat_logs;
create policy "chat_logs admin read"
  on public.chat_logs for select
  to authenticated
  using (true);

drop policy if exists "chat_logs admin delete" on public.chat_logs;
create policy "chat_logs admin delete"
  on public.chat_logs for delete
  to authenticated
  using (true);

-- Allow visitors to fetch admin replies for their own session_id only
create or replace function public.get_admin_replies(p_session_id text)
returns table (id uuid, bot_reply text, created_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select id, bot_reply, created_at
  from public.chat_logs
  where session_id = p_session_id
    and matched_rule = 'admin_reply'
  order by created_at asc;
$$;

grant execute on function public.get_admin_replies(text) to anon, authenticated;

-- Enable Supabase Realtime for live updates (safe if already enabled)
do $$
begin
  alter publication supabase_realtime add table public.chat_logs;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.reviews;
exception when duplicate_object then null;
end $$;

-- ---------- Consultation Appointments ----------
create table if not exists public.appointments (
  id               uuid primary key default gen_random_uuid(),
  client_name      text not null check (char_length(client_name) <= 120),
  client_email     text not null check (char_length(client_email) <= 254),
  service_interest text not null default 'General VA Support',
  preferred_date   text not null,
  preferred_time   text not null,
  timezone         text not null default 'UTC+8',
  notes            text not null default '' check (char_length(notes) <= 1000),
  status           text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at       timestamptz not null default now()
);

alter table public.appointments enable row level security;

drop policy if exists "appointments public insert" on public.appointments;
create policy "appointments public insert"
  on public.appointments for insert
  with check (status = 'pending');

drop policy if exists "appointments admin all" on public.appointments;
create policy "appointments admin all"
  on public.appointments for all
  to authenticated
  using (true) with check (true);

-- ---------- VA Business Operations: Clients, Tasks, Invoices ----------
create table if not exists public.clients (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  company    text not null default '',
  email      text not null default '',
  rate       text not null default '',
  status     text not null default 'active' check (status in ('active', 'paused', 'completed')),
  notes      text not null default '',
  created_at timestamptz not null default now()
);

alter table public.clients enable row level security;
drop policy if exists "clients admin all" on public.clients;
create policy "clients admin all"
  on public.clients for all
  to authenticated
  using (true) with check (true);

create table if not exists public.va_tasks (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  client_name text not null default '',
  priority    text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_date    text not null default '',
  completed   boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table public.va_tasks enable row level security;
drop policy if exists "va_tasks admin all" on public.va_tasks;
create policy "va_tasks admin all"
  on public.va_tasks for all
  to authenticated
  using (true) with check (true);

create table if not exists public.invoices (
  id             uuid primary key default gen_random_uuid(),
  invoice_number text not null,
  client_name    text not null,
  client_email   text not null default '',
  description    text not null default '',
  amount         numeric not null default 0,
  currency       text not null default 'USD',
  due_date       text not null default '',
  status         text not null default 'draft' check (status in ('draft', 'sent', 'paid')),
  created_at     timestamptz not null default now()
);

alter table public.invoices enable row level security;
drop policy if exists "invoices admin all" on public.invoices;
create policy "invoices admin all"
  on public.invoices for all
  to authenticated
  using (true) with check (true);

-- ---------- Soft Delete (Trash / Recycle Bin) Support ----------
alter table public.reviews      add column if not exists deleted_at timestamptz default null;
alter table public.messages     add column if not exists deleted_at timestamptz default null;
alter table public.chat_logs    add column if not exists deleted_at timestamptz default null;
alter table public.appointments add column if not exists deleted_at timestamptz default null;
alter table public.clients      add column if not exists deleted_at timestamptz default null;
alter table public.va_tasks     add column if not exists deleted_at timestamptz default null;
alter table public.invoices     add column if not exists deleted_at timestamptz default null;

drop policy if exists "reviews public read approved" on public.reviews;
create policy "reviews public read approved"
  on public.reviews for select
  using (approved = true and deleted_at is null);

drop policy if exists "chat_logs admin update" on public.chat_logs;
create policy "chat_logs admin update"
  on public.chat_logs for update
  to authenticated
  using (true) with check (true);

notify pgrst, 'reload schema';

-- ============================================================================
--  Optional: seed a few approved reviews so the section isn't empty
-- ============================================================================
insert into public.reviews (name, rating, comment, approved, created_at) values
  ('Maria S.', 5, 'Jelian is incredibly organized and responsive. She handled our calendar and inbox flawlessly.', true, '2026-05-12T09:00:00Z'),
  ('David R.', 5, 'Great CRM and lead-gen support. Our pipeline has never been cleaner. Highly recommend!', true, '2026-06-03T14:30:00Z'),
  ('Grace T.', 4, 'Reliable and adaptable. Picked up our tools quickly and kept everything running smoothly.', true, '2026-06-21T11:15:00Z')
on conflict do nothing;
