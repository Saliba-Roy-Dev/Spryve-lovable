-- Create cookie preferences table
create table if not exists public.cookie_prefs (
  user_id uuid primary key references auth.users(id) on delete cascade,
  analytics boolean not null default false,
  marketing boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Enable RLS
alter table public.cookie_prefs enable row level security;

-- RLS Policies
create policy "Users can read own cookie_prefs"
  on public.cookie_prefs for select
  using (auth.uid() = user_id);

create policy "Users can insert own cookie_prefs"
  on public.cookie_prefs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own cookie_prefs"
  on public.cookie_prefs for update
  using (auth.uid() = user_id);

-- Trigger for updated_at
create trigger update_cookie_prefs_updated_at
  before update on public.cookie_prefs
  for each row
  execute function public.update_updated_at_column();