-- PROPERTEA Initial Database Schema & Row Level Security
-- Independent global residential building, estate, strata, HOA & community management media + jobs platform

create extension if not exists "pgcrypto";

-- 1. Members (linked to Supabase Auth users)
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text not null unique,
  linkedin_url text not null,
  country text not null,
  continent text not null,
  company text not null,
  role_title text not null,
  status text not null default 'approved' check (status in ('approved', 'revoked')),
  access_role text not null default 'member' check (access_role in ('member', 'admin')),
  verification_score int default 0,
  verification_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_members_email on public.members(lower(email));
create index if not exists idx_members_continent on public.members(continent);
create index if not exists idx_members_status on public.members(status);

-- 2. Member Applications
create table if not exists public.member_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  linkedin_url text not null,
  country text not null,
  continent text not null,
  company text not null,
  role_title text not null,
  verification_score int not null default 0,
  verification_rationale text,
  status text not null default 'pending_review' check (status in ('pending_review', 'auto_approved', 'approved', 'rejected')),
  action_token_hash text,
  reviewed_by uuid references public.members(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_applications_status on public.member_applications(status);
create index if not exists idx_applications_email on public.member_applications(lower(email));

-- 3. RSS Feeds
create table if not exists public.rss_feeds (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  feed_url text not null unique,
  site_url text not null,
  continent text not null,
  country text not null default 'Global',
  language text not null default 'en',
  active boolean not null default true,
  last_fetched_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);

create index if not exists idx_rss_feeds_continent on public.rss_feeds(continent);

-- 4. Raw Articles
create table if not exists public.raw_articles (
  id uuid primary key default gen_random_uuid(),
  feed_id uuid not null references public.rss_feeds(id) on delete cascade,
  canonical_url text not null unique,
  title text not null,
  excerpt text,
  author text,
  published_at timestamptz not null default now(),
  continent text not null,
  clustered boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_raw_articles_clustered on public.raw_articles(clustered, published_at desc);

-- 5. Story Clusters (Ground News-style multi-source briefs)
create table if not exists public.story_clusters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  headline text not null,
  executive_summary text not null,
  key_takeaways text[] not null default '{}',
  coverage_angles text,
  continent text not null,
  country_tags text[] not null default '{}',
  topic_tags text[] not null default '{}',
  regional_terms text[] not null default '{}',
  source_count int not null default 1,
  is_lead_story boolean not null default false,
  status text not null default 'published' check (status in ('published', 'hidden')),
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_story_clusters_continent on public.story_clusters(continent, published_at desc);
create index if not exists idx_story_clusters_status on public.story_clusters(status, published_at desc);

-- 6. Story Cluster <-> Raw Articles Join
create table if not exists public.story_cluster_articles (
  cluster_id uuid not null references public.story_clusters(id) on delete cascade,
  article_id uuid not null references public.raw_articles(id) on delete cascade,
  source_name text not null,
  source_region text not null default 'Global',
  original_title text not null,
  article_url text not null,
  published_at timestamptz not null default now(),
  primary key (cluster_id, article_id)
);

-- 7. Free Community Jobs Board
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references public.members(id) on delete set null,
  submitter_email text,
  title text not null,
  company_name text not null,
  city text not null,
  country text not null,
  continent text not null,
  role_category text not null,
  work_mode text not null check (work_mode in ('On-site', 'Hybrid', 'Remote')),
  salary_range text,
  overview text not null,
  responsibilities text,
  requirements text,
  apply_url_or_email text not null,
  status text not null default 'pending_approval' check (status in ('pending_approval', 'live', 'rejected', 'expired')),
  approved_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_jobs_status on public.jobs(status, created_at desc);
create index if not exists idx_jobs_continent on public.jobs(continent);

-- 8. Inquiries (Contact & Advertise)
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  form_type text not null check (form_type in ('contact', 'advertise')),
  name text not null,
  email text not null,
  company text,
  target_region text,
  category text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'resolved')),
  created_at timestamptz not null default now()
);

-- 9. News Tips & RSS Source Submissions
create table if not exists public.source_submissions (
  id uuid primary key default gen_random_uuid(),
  submitter_name text not null,
  email text not null,
  publication_name text not null,
  url text not null,
  continent text not null,
  notes text,
  status text not null default 'new' check (status in ('new', 'added', 'dismissed')),
  created_at timestamptz not null default now()
);

-- 10. Cron Run Audit Log
create table if not exists public.cron_runs (
  id uuid primary key default gen_random_uuid(),
  job_type text not null check (job_type in ('ingest', 'cluster', 'expire_jobs')),
  status text not null check (status in ('success', 'error')),
  items_processed int not null default 0,
  error_log text,
  started_at timestamptz not null default now(),
  finished_at timestamptz not null default now()
);

-- ==========================================
-- Row Level Security (RLS)
-- ==========================================
alter table public.members enable row level security;
alter table public.member_applications enable row level security;
alter table public.rss_feeds enable row level security;
alter table public.raw_articles enable row level security;
alter table public.story_clusters enable row level security;
alter table public.story_cluster_articles enable row level security;
alter table public.jobs enable row level security;
alter table public.inquiries enable row level security;
alter table public.source_submissions enable row level security;
alter table public.cron_runs enable row level security;

-- Helper functions for RLS
create or replace function public.is_approved_member()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.members
    where auth_user_id = auth.uid()
      and status = 'approved'
  );
$$;

create or replace function public.is_admin_member()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.members
    where auth_user_id = auth.uid()
      and status = 'approved'
      and access_role = 'admin'
  );
$$;

-- Members: read own row, admins read/update all
create policy "Members read own profile" on public.members
  for select using (auth_user_id = auth.uid() or public.is_admin_member());

create policy "Admins manage members" on public.members
  for all using (public.is_admin_member());

-- Story Clusters & Sources: approved members read published
create policy "Approved members read published stories" on public.story_clusters
  for select using (status = 'published' and public.is_approved_member());

create policy "Admins manage stories" on public.story_clusters
  for all using (public.is_admin_member());

create policy "Approved members read story sources" on public.story_cluster_articles
  for select using (public.is_approved_member());

create policy "Admins manage story sources" on public.story_cluster_articles
  for all using (public.is_admin_member());

-- Jobs: approved members read live jobs & submit pending jobs
create policy "Approved members read live jobs" on public.jobs
  for select using (status = 'live' and public.is_approved_member());

create policy "Approved members submit jobs" on public.jobs
  for insert with check (public.is_approved_member());

create policy "Admins manage jobs" on public.jobs
  for all using (public.is_admin_member());

-- Admin-only tables (public inserts go through verified server API routes with service role)
create policy "Admins manage applications" on public.member_applications
  for all using (public.is_admin_member());

create policy "Admins manage feeds" on public.rss_feeds
  for all using (public.is_admin_member());

create policy "Admins manage raw articles" on public.raw_articles
  for all using (public.is_admin_member());

create policy "Admins manage inquiries" on public.inquiries
  for all using (public.is_admin_member());

create policy "Admins manage source submissions" on public.source_submissions
  for all using (public.is_admin_member());

create policy "Admins read cron runs" on public.cron_runs
  for select using (public.is_admin_member());
