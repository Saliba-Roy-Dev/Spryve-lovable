-- Add payment_links table for mapping Purpl orders to users
create table if not exists public.payment_links (
  order_id text primary key,
  user_id uuid not null,
  plan_key text not null check (plan_key in ('monthly','quarterly','yearly')),
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table public.payment_links enable row level security;

-- Policy: users can view their own payment links
create policy "payment_links_owner_select" on public.payment_links
  for select using (auth.uid() = user_id);

-- Add premium fields to profiles table
alter table public.profiles 
  add column if not exists is_premium boolean not null default false,
  add column if not exists premium_until timestamptz;

-- Index for faster lookups
create index if not exists idx_payment_links_user_id on public.payment_links(user_id);
create index if not exists idx_profiles_is_premium on public.profiles(is_premium) where is_premium = true;