-- ============================================================
--  VANSH — Family Tree Platform
--  Complete schema with RLS policies
-- ============================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";   -- for full-text member search

-- ============================================================
--  ENUMS
-- ============================================================

create type relationship_type as enum ('parent', 'child', 'sibling', 'spouse');
create type invite_status     as enum ('pending', 'accepted', 'expired', 'revoked');
create type family_role       as enum ('owner', 'admin', 'member', 'viewer');
create type media_type        as enum ('photo', 'document');
create type gender_type       as enum ('male', 'female', 'other', 'unknown');

-- ============================================================
--  TABLES
-- ============================================================

-- users (extends Supabase auth.users)
create table public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null unique,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- families
create table public.families (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  description text,
  cover_url   text,
  created_by  uuid not null references public.users(id) on delete restrict,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- family_members (who has access to which family)
create table public.family_members (
  id         uuid primary key default uuid_generate_v4(),
  family_id  uuid not null references public.families(id) on delete cascade,
  user_id    uuid not null references public.users(id)    on delete cascade,
  role       family_role not null default 'member',
  joined_at  timestamptz not null default now(),
  unique (family_id, user_id)
);

-- members (person records inside a family tree)
create table public.members (
  id             uuid primary key default uuid_generate_v4(),
  family_id      uuid not null references public.families(id) on delete cascade,
  first_name     text not null,
  last_name      text,
  nickname       text,
  gender         gender_type not null default 'unknown',
  birth_date     date,
  death_date     date,
  birth_place    text,
  bio            text,
  photo_url      text,
  linked_user_id uuid references public.users(id) on delete set null,
  is_alive       boolean not null default true,
  created_by     uuid references public.users(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  -- full-text search vector
  search_vector  tsvector generated always as (
    to_tsvector('english',
      coalesce(first_name, '') || ' ' ||
      coalesce(last_name,  '') || ' ' ||
      coalesce(nickname,   '') || ' ' ||
      coalesce(bio,        '')
    )
  ) stored
);

-- relationships (edge table — any relation type)
create table public.relationships (
  id           uuid primary key default uuid_generate_v4(),
  family_id    uuid not null references public.families(id) on delete cascade,
  member_a_id  uuid not null references public.members(id) on delete cascade,
  member_b_id  uuid not null references public.members(id) on delete cascade,
  type         relationship_type not null,
  notes        text,
  created_by   uuid references public.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  -- prevent exact duplicate edges
  unique (family_id, member_a_id, member_b_id, type),
  -- prevent self-relationships
  constraint no_self_relation check (member_a_id <> member_b_id)
);

-- media (photos / documents per member)
create table public.media (
  id            uuid primary key default uuid_generate_v4(),
  family_id     uuid not null references public.families(id) on delete cascade,
  member_id     uuid references public.members(id) on delete cascade,
  uploaded_by   uuid references public.users(id) on delete set null,
  storage_path  text not null,
  public_url    text,
  media_type    media_type not null default 'photo',
  caption       text,
  taken_at      date,
  created_at    timestamptz not null default now()
);

-- invites
create table public.invites (
  id          uuid primary key default uuid_generate_v4(),
  family_id   uuid not null references public.families(id) on delete cascade,
  invited_by  uuid not null references public.users(id)   on delete cascade,
  email       text not null,
  token       text not null unique default encode(gen_random_bytes(32), 'hex'),
  role        family_role not null default 'member',
  status      invite_status not null default 'pending',
  expires_at  timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at  timestamptz not null default now()
);

-- ============================================================
--  INDEXES
-- ============================================================

create index idx_family_members_user_id   on public.family_members(user_id);
create index idx_family_members_family_id on public.family_members(family_id);
create index idx_members_family_id        on public.members(family_id);
create index idx_members_search_vector    on public.members using gin(search_vector);
create index idx_members_linked_user      on public.members(linked_user_id) where linked_user_id is not null;
create index idx_relationships_family_id  on public.relationships(family_id);
create index idx_relationships_member_a   on public.relationships(member_a_id);
create index idx_relationships_member_b   on public.relationships(member_b_id);
create index idx_media_member_id          on public.media(member_id);
create index idx_invites_token            on public.invites(token);
create index idx_invites_email            on public.invites(email);

-- ============================================================
--  UPDATED_AT TRIGGER
-- ============================================================

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

create trigger trg_families_updated_at
  before update on public.families
  for each row execute function public.set_updated_at();

create trigger trg_members_updated_at
  before update on public.members
  for each row execute function public.set_updated_at();

-- ============================================================
--  AUTO-CREATE user profile on signup
-- ============================================================

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
--  HELPER: is_family_member(family_id)
-- ============================================================

create or replace function public.is_family_member(p_family_id uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.family_members
    where family_id = p_family_id
      and user_id   = auth.uid()
  );
$$;

create or replace function public.family_role(p_family_id uuid)
returns family_role language sql security definer stable as $$
  select role from public.family_members
  where family_id = p_family_id
    and user_id   = auth.uid()
  limit 1;
$$;

-- ============================================================
--  ROW LEVEL SECURITY
-- ============================================================

alter table public.users           enable row level security;
alter table public.families        enable row level security;
alter table public.family_members  enable row level security;
alter table public.members         enable row level security;
alter table public.relationships   enable row level security;
alter table public.media           enable row level security;
alter table public.invites         enable row level security;

-- USERS
create policy "users: read own"   on public.users for select using (id = auth.uid());
create policy "users: update own" on public.users for update using (id = auth.uid());

-- FAMILIES: members can read; only owner/admin can update
create policy "families: read if member" on public.families
  for select using (public.is_family_member(id));

create policy "families: insert by auth" on public.families
  for insert with check (auth.uid() is not null);

create policy "families: update by owner/admin" on public.families
  for update using (
    public.family_role(id) in ('owner', 'admin')
  );

create policy "families: delete by owner" on public.families
  for delete using (public.family_role(id) = 'owner');

-- FAMILY_MEMBERS
create policy "fm: read if member" on public.family_members
  for select using (public.is_family_member(family_id));

create policy "fm: insert owner can add" on public.family_members
  for insert with check (
    auth.uid() is not null and (
      -- joining via invite (own record)
      user_id = auth.uid()
      -- or owner/admin adding someone
      or public.family_role(family_id) in ('owner', 'admin')
    )
  );

create policy "fm: delete owner/admin or self" on public.family_members
  for delete using (
    user_id = auth.uid()
    or public.family_role(family_id) in ('owner', 'admin')
  );

-- MEMBERS (person records)
create policy "members: read if family member" on public.members
  for select using (public.is_family_member(family_id));

create policy "members: insert by member" on public.members
  for insert with check (public.is_family_member(family_id));

create policy "members: update by member" on public.members
  for update using (public.is_family_member(family_id));

create policy "members: delete by owner/admin" on public.members
  for delete using (public.family_role(family_id) in ('owner', 'admin'));

-- RELATIONSHIPS
create policy "relationships: read if family member" on public.relationships
  for select using (public.is_family_member(family_id));

create policy "relationships: insert by member" on public.relationships
  for insert with check (public.is_family_member(family_id));

create policy "relationships: delete by member" on public.relationships
  for delete using (public.is_family_member(family_id));

-- MEDIA
create policy "media: read if family member" on public.media
  for select using (public.is_family_member(family_id));

create policy "media: insert by member" on public.media
  for insert with check (public.is_family_member(family_id));

create policy "media: delete by uploader or admin" on public.media
  for delete using (
    uploaded_by = auth.uid()
    or public.family_role(family_id) in ('owner', 'admin')
  );

-- INVITES
create policy "invites: read own or admin" on public.invites
  for select using (
    invited_by = auth.uid()
    or public.family_role(family_id) in ('owner', 'admin')
  );

create policy "invites: insert by owner/admin" on public.invites
  for insert with check (
    public.family_role(family_id) in ('owner', 'admin')
  );

create policy "invites: update by admin or invitee" on public.invites
  for update using (
    invited_by = auth.uid()
    or public.family_role(family_id) in ('owner', 'admin')
  );

-- ============================================================
--  STORAGE BUCKETS
-- ============================================================
-- Run in Supabase Dashboard > Storage > New bucket
-- Or via SQL:

insert into storage.buckets (id, name, public)
  values ('member-photos', 'member-photos', true)
  on conflict do nothing;

insert into storage.buckets (id, name, public)
  values ('family-covers', 'family-covers', true)
  on conflict do nothing;

-- Storage RLS: family members can upload to their family's folder
create policy "photos: upload by family member"
  on storage.objects for insert
  with check (
    bucket_id = 'member-photos'
    and auth.uid() is not null
  );

create policy "photos: read public"
  on storage.objects for select
  using (bucket_id = 'member-photos');

create policy "photos: delete by uploader"
  on storage.objects for delete
  using (
    bucket_id = 'member-photos'
    and owner = auth.uid()
  );
