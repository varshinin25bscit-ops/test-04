-- Readora Supabase Database Schema
-- Run this script in your Supabase project's SQL Editor to enable cloud sync.

-- 1. User Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  bio text not null default '',
  preferred_level text not null default 'Intermediate' check (preferred_level in ('Beginner', 'Intermediate', 'Advanced')),
  avatar_color text not null default 'indigo',
  bonus_points integer not null default 0,
  daily_goal_minutes integer not null default 20,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Reading Passages (curated & custom admin/user passages)
create table if not exists public.passages (
  id text primary key,
  owner_id uuid references auth.users(id) on delete set null,
  title text not null,
  subtitle text not null default '',
  author text not null default 'Readora Editorial',
  category text not null,
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  cefr text not null default 'B2',
  estimated_minutes integer not null default 5,
  paragraphs jsonb not null default '[]'::jsonb,
  vocabulary jsonb not null default '[]'::jsonb,
  questions jsonb not null default '[]'::jsonb,
  key_takeaways jsonb not null default '[]'::jsonb,
  summary_rubric jsonb not null default '[]'::jsonb,
  model_summary text not null default '',
  is_custom boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Passage Progress
create table if not exists public.passage_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  passage_id text not null,
  status text not null default 'in_progress' check (status in ('new', 'in_progress', 'mastered')),
  time_spent_seconds integer not null default 0,
  reading_completed boolean not null default false,
  wpm integer,
  last_read_at timestamptz not null default now(),
  primary key (user_id, passage_id)
);

-- 4. Quiz Results / Attempts
create table if not exists public.quiz_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  passage_id text not null,
  answers jsonb not null default '{}'::jsonb,
  submitted boolean not null default false,
  score integer not null default 0,
  total integer not null default 0,
  completed_at timestamptz,
  primary key (user_id, passage_id)
);

-- 5. Bookmarks & Favourites
create table if not exists public.saved_passages (
  user_id uuid not null references auth.users(id) on delete cascade,
  passage_id text not null,
  is_bookmarked boolean not null default false,
  is_favorite boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, passage_id)
);

-- 6. Daily Reading Activity & Streaks
create table if not exists public.daily_activity (
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  minutes_read numeric(8,2) not null default 0,
  questions_answered integer not null default 0,
  questions_correct integer not null default 0,
  words_reviewed integer not null default 0,
  primary key (user_id, activity_date)
);

-- 7. Learning Milestones (Admin configurable)
create table if not exists public.learning_milestones (
  id text primary key,
  owner_id uuid references auth.users(id) on delete set null,
  title text not null,
  description text not null,
  metric text not null,
  target integer not null default 1,
  points_reward integer not null default 50,
  created_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.passages enable row level security;
alter table public.passage_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.saved_passages enable row level security;
alter table public.daily_activity enable row level security;
alter table public.learning_milestones enable row level security;

-- Policies
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Anyone can read public passages" on public.passages
  for select using (is_custom = false or auth.uid() = owner_id);
create policy "Users manage own custom passages" on public.passages
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Users manage own progress" on public.passage_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own quiz attempts" on public.quiz_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own saved passages" on public.saved_passages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own daily activity" on public.daily_activity
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Anyone can read public milestones" on public.learning_milestones
  for select using (owner_id is null or auth.uid() = owner_id);
create policy "Users manage own milestones" on public.learning_milestones
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
