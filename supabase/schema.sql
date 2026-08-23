-- =====================================================================
-- LifeOS — Complete Database Schema (v1.0 MVP)
-- Run this in Supabase Dashboard > SQL Editor (one shot).
-- =====================================================================

-- ---------------------------------------------------------------------
-- TABLE 1: profiles
-- ---------------------------------------------------------------------
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  username text unique,
  avatar_url text,
  age integer,
  occupation text,
  primary_goal text,
  biggest_pain text,
  life_blueprint jsonb,                       -- AI generated blueprint
  onboarding_completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

-- Auto-create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------
-- TABLE 2: goals
-- ---------------------------------------------------------------------
create table if not exists goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  description text,
  category text,                              -- career/finance/health/relationship/learning
  target_date date,
  progress integer default 0,                 -- 0-100
  status text default 'active',               -- active/completed/paused
  ai_breakdown jsonb,
  milestones jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table goals enable row level security;
create policy "Users manage own goals" on goals for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- TABLE 3: habits
-- ---------------------------------------------------------------------
create table if not exists habits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  description text,
  frequency text default 'daily',             -- daily/weekly
  target_count integer default 1,
  streak integer default 0,
  longest_streak integer default 0,
  category text,
  color text default '#6366f1',
  icon text default '⭐',
  is_active boolean default true,
  created_at timestamptz default now()
);
alter table habits enable row level security;
create policy "Users manage own habits" on habits for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- TABLE 4: habit_logs
-- ---------------------------------------------------------------------
create table if not exists habit_logs (
  id uuid default gen_random_uuid() primary key,
  habit_id uuid references habits(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  completed_at date default current_date,
  note text,
  created_at timestamptz default now(),
  unique(habit_id, completed_at)              -- ek din mein ek baar
);
alter table habit_logs enable row level security;
create policy "Users manage own habit logs" on habit_logs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- TABLE 5: daily_checkins
-- ---------------------------------------------------------------------
create table if not exists daily_checkins (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  date date default current_date,
  mood integer,                               -- 1-10
  mood_label text,                            -- amazing/good/okay/bad/terrible
  energy_level integer,                       -- 1-10
  morning_intention text,
  ai_daily_focus text,
  wins text[],
  challenges text[],
  night_reflection text,
  gratitude text[],
  tomorrow_commitment text,
  created_at timestamptz default now(),
  unique(user_id, date)
);
alter table daily_checkins enable row level security;
create policy "Users manage own checkins" on daily_checkins for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- TABLE 6: finances
-- ---------------------------------------------------------------------
create table if not exists finances (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  amount decimal(10,2) not null,
  type text not null,                         -- income/expense
  category text,
  date date default current_date,
  note text,
  created_at timestamptz default now()
);
alter table finances enable row level security;
create policy "Users manage own finances" on finances for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- TABLE 7: decisions
-- ---------------------------------------------------------------------
create table if not exists decisions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  question text not null,
  context text,
  options jsonb,
  ai_analysis jsonb,
  ai_recommendation text,
  user_final_decision text,
  outcome text,
  status text default 'pending',              -- pending/decided/reviewed
  created_at timestamptz default now()
);
alter table decisions enable row level security;
create policy "Users manage own decisions" on decisions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- TABLE 8: ai_conversations
-- ---------------------------------------------------------------------
create table if not exists ai_conversations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  session_type text,                          -- onboarding/daily/decision/general
  messages jsonb,
  summary text,
  insights jsonb,
  created_at timestamptz default now()
);
alter table ai_conversations enable row level security;
create policy "Users manage own conversations" on ai_conversations for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- TABLE 9: patterns (AI generated)
-- ---------------------------------------------------------------------
create table if not exists patterns (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  pattern_type text,                          -- habit/mood/finance/productivity
  title text,
  description text,
  insight text,
  severity text,                              -- positive/warning/critical
  data_points jsonb,
  is_read boolean default false,
  created_at timestamptz default now()
);
alter table patterns enable row level security;
create policy "Users manage own patterns" on patterns for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- INDEXES (performance)
-- ---------------------------------------------------------------------
create index if not exists idx_goals_user        on goals(user_id);
create index if not exists idx_habits_user        on habits(user_id);
create index if not exists idx_habit_logs_user    on habit_logs(user_id);
create index if not exists idx_habit_logs_habit   on habit_logs(habit_id);
create index if not exists idx_checkins_user_date on daily_checkins(user_id, date);
create index if not exists idx_finances_user_date on finances(user_id, date);
create index if not exists idx_decisions_user     on decisions(user_id);
create index if not exists idx_patterns_user      on patterns(user_id);

-- =====================================================================
-- Done. 9 tables, RLS policies, auto-profile trigger, indexes.
-- =====================================================================
