-- Remove countries column and index from resources table
drop index if exists idx_resources_countries_gin;
alter table public.resources drop column if exists countries;

-- Update RPC functions to only accept industries parameter (no countries)
create or replace function public.get_resources_for_current_user(p_industries text[] default null)
returns setof resources
language sql
security definer
set search_path to 'public'
as $$
  with me as (
    select exists (
      select 1 from public.subscriptions s
      where s.user_id = auth.uid()
        and s.status = 'active'
    ) as is_paid
  )
  select r.*
  from public.resources r
  left join public.resource_visibility rv on rv.resource_id = r.id
  cross join me
  where
    (coalesce(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    or (coalesce(rv.tier, 'free_paid'::tier) = 'paid'::tier and me.is_paid = true))
    and (p_industries is null or r.industries && p_industries)
  order by r.created_at desc;
$$;

create or replace function public.get_all_resources_admin(p_industries text[] default null)
returns table(
  id uuid,
  slug text,
  title text,
  short_desc text,
  logo_url text,
  kind text,
  external_url text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  is_public boolean,
  tags text[],
  description text,
  industry text,
  industries text[],
  tier tier
)
language sql
security definer
set search_path to 'public'
as $$
  select 
    r.id,
    r.slug,
    r.title,
    r.short_desc,
    r.logo_url,
    r.kind,
    r.external_url,
    r.created_at,
    r.updated_at,
    r.is_public,
    r.tags,
    r.description,
    r.industry,
    r.industries,
    coalesce(rv.tier, 'free_paid'::tier) as tier
  from public.resources r
  left join public.resource_visibility rv on rv.resource_id = r.id
  where is_admin(auth.uid())
    and (p_industries is null or r.industries && p_industries)
  order by r.created_at desc;
$$;