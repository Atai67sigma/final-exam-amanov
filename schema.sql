-- Only for a NEW database. Do not run on your existing one.
-- Run once in Supabase: SQL Editor > New query > Run.
create table public.questions (
  id bigint generated always as identity primary key,
  topic text not null unique,
  question text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  correct_answer smallint not null check (correct_answer between 0 and 3),
  created_at timestamptz not null default now()
);
create table public.scores (
  id bigint generated always as identity primary key,
  nickname text not null check (char_length(btrim(nickname)) between 2 and 20),
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  correct_answers smallint not null check (correct_answers between 0 and 8),
  total_questions smallint not null check (total_questions = 8),
  score smallint not null,
  created_at timestamptz not null default now(),
  check (score = correct_answers * case difficulty when 'easy' then 5 when 'medium' then 10 else 15 end)
);
alter table public.questions enable row level security;
alter table public.scores enable row level security;
create policy "public read questions" on public.questions for select to anon using (true);
create policy "public read scores" on public.scores for select to anon using (true);
create policy "public add scores" on public.scores for insert to anon with check (true);
grant select on public.questions to anon;
grant select, insert on public.scores to anon;

insert into public.questions (topic, question, options, correct_answer) values
('Phishing', 'An email says your account closes today unless you click a link. What should you do?',
 '["Click the link quickly","Check through the official website or app","Reply with your password","Forward it to friends"]', 1),
('Strong passwords', 'Which is the strongest password practice?',
 '["Your birth date","One complex password everywhere","A long, unique passphrase for each account","password123"]', 2),
('Two-factor authentication', 'What does two-factor authentication add?',
 '["A second kind of proof of identity","A second username","Faster internet","A longer email address"]', 0),
('Malware', 'What is malware?',
 '["Broken hardware","A browser setting","A slow network","Software designed to cause harm"]', 3),
('Firewalls', 'What does a firewall do?',
 '["Cools the processor","Filters network traffic by rules","Creates passwords","Backs up files"]', 1),
('HTTPS', 'What does HTTPS tell you about a connection?',
 '["The site is certainly honest","The site has no malware","Data is encrypted in transit","You are anonymous"]', 2),
('Social engineering', 'A caller claiming to be IT support asks for your login code. What is best?',
 '["Refuse and contact IT through a known channel","Read the code aloud","Send it by text","Share only your password"]', 0),
('Safe browsing', 'Where is the safest place to download software?',
 '["A pop-up ad","A link in a random comment","An unknown file-sharing site","The official vendor site or app store"]', 3);
