-- Players
create table players (
  id uuid primary key references auth.users(id) on delete cascade,
  callsign text not null unique,
  joined_at timestamptz not null default now()
);
alter table players enable row level security;
create policy "Players can read all profiles" on players for select using (true);
create policy "Players can update own profile" on players for update using (auth.uid() = id);
create policy "Players can insert own profile" on players for insert with check (auth.uid() = id);

-- Game state (single row, the current run)
create table game_state (
  id int primary key default 1 check (id = 1),
  phase text not null default 'boarding',   -- boarding | en_route | arrived | ended
  started_at timestamptz,
  destination text,
  arrival_at timestamptz,
  narrative text
);
alter table game_state enable row level security;
create policy "Anyone can read game state" on game_state for select using (true);

-- Alerts
create table alerts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  severity text not null default 'warning',   -- warning | critical
  resolved boolean not null default false,
  resolved_by uuid references players(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
alter table alerts enable row level security;
create policy "Anyone can read alerts" on alerts for select using (true);
create policy "Players can resolve alerts" on alerts for update using (auth.uid() is not null);

-- Votes
create table votes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  closes_at timestamptz not null,
  closed boolean not null default false,
  outcome_option_id uuid,
  created_at timestamptz not null default now()
);
alter table votes enable row level security;
create policy "Anyone can read votes" on votes for select using (true);

-- Vote options
create table vote_options (
  id uuid primary key default gen_random_uuid(),
  vote_id uuid not null references votes(id) on delete cascade,
  label text not null,
  sort_order int not null default 0
);
alter table vote_options enable row level security;
create policy "Anyone can read vote options" on vote_options for select using (true);

-- Vote responses (one per player per vote)
create table vote_responses (
  vote_id uuid not null references votes(id) on delete cascade,
  player_id uuid not null references players(id) on delete cascade,
  option_id uuid not null references vote_options(id) on delete cascade,
  cast_at timestamptz not null default now(),
  primary key (vote_id, player_id)
);
alter table vote_responses enable row level security;
create policy "Anyone can read vote responses" on vote_responses for select using (true);
create policy "Players can cast own vote" on vote_responses for insert with check (auth.uid() = player_id);
create policy "Players can change own vote" on vote_responses for update using (auth.uid() = player_id);

-- Seed initial game state
insert into game_state (id, phase, narrative)
values (1, 'boarding', 'The caravan is preparing to depart. Crew is boarding.');

-- pg_cron: close expired votes automatically (runs every minute)
-- Requires pg_cron extension enabled in Supabase dashboard
-- select cron.schedule('close-expired-votes', '* * * * *', $$
--   update votes set closed = true
--   where closed = false and closes_at < now();
-- $$);
