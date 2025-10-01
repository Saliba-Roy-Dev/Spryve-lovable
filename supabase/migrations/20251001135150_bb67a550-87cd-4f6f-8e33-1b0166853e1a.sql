-- Create sponsors table
create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text,
  logo_url text,
  kind text not null default 'sponsor', -- sponsor | program | partner
  priority int not null default 100,
  is_active boolean not null default true,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create trigger function for updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin 
  new.updated_at = now(); 
  return new; 
end;
$$;

-- Create trigger
drop trigger if exists trg_sponsors_updated on public.sponsors;
create trigger trg_sponsors_updated
before update on public.sponsors
for each row execute function public.set_updated_at();

-- Enable RLS
alter table public.sponsors enable row level security;

-- Public can view active sponsors
drop policy if exists "sponsors public select" on public.sponsors;
create policy "sponsors public select" on public.sponsors
for select using (is_active = true);

-- Authenticated users can manage sponsors
drop policy if exists "sponsors authed write" on public.sponsors;
create policy "sponsors authed write" on public.sponsors
for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Create index for performance
create index if not exists idx_sponsors_active_priority
on public.sponsors (is_active, priority, name);

-- Seed data
insert into public.sponsors (name, url, kind, priority) values
  ('Y Combinator','https://www.ycombinator.com','program',10),
  ('500 Global','https://500.co','program',20),
  ('Antler','https://www.antler.co','program',30),
  ('Startup World Cup','https://startupworldcup.io','program',40),
  ('Dubai Future Accelerators','https://www.dubaifuture.ae','program',50),
  ('Endeavor','https://endeavor.org','partner',60),
  ('Techstars','https://www.techstars.com','program',70),
  ('Plug and Play','https://www.plugandplaytechcenter.com','program',80),
  ('Flat6Labs','https://www.flat6labs.com','program',90)
on conflict do nothing;