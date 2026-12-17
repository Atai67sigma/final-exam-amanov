# Cyber Security Quiz Arena

A Cyber Security Basics quiz: 8 questions, 20 seconds each, three difficulty levels and a Top 10 leaderboard. HTML, CSS, vanilla JavaScript and Supabase (REST API).

- Student: Atai Amanov
- Project: Quiz Arena
- Design: Minimal Light (white, light blue, dark blue)
- Live application: _add link here_

## Setup
1. Create a project at supabase.com.
2. In SQL Editor, run all of `schema.sql` once. It creates the tables, RLS policies and 8 questions.
3. Copy the Project URL and the anon (or publishable) key from the project's API settings.
4. Paste them into `SUPABASE_URL` and `SUPABASE_ANON_KEY` at the top of `app.js`. Never use the service_role or secret key.
5. Run `python3 -m http.server 8000` in this folder and open http://localhost:8000.
6. Open http://localhost:8000/tests.html to see the 5 tests.

To publish, upload these files to GitHub Pages or another static host, then add the link above.

## Concept map
| Rule | Where |
|---|---|
| 5 / 10 / 15 points | `logic.js`: `POINTS`, `calculatePoints` |
| Answer checking | `logic.js`: `correctIndex`, `checkAnswer` |
| Final score | `logic.js`: `calculateFinalScore` |
| 20-second timer | `logic.js`: `SECONDS`, `secondsLeft`; `app.js`: `tick` |
| Nickname validation | `logic.js`: `validateNickname` |
| One answer per question | `app.js`: `answer` |
| 8 random questions | `app.js`: `startGame` |
| 4 options, valid scores, RLS | `schema.sql` |
| Save score, Top 10 | `app.js`: `saveScore`, `loadLeaderboard` |

## Known limitation
Answers are checked in the browser and anonymous users can insert scores, so a technical user could read answers or submit a fake score. Preventing this needs server-side checking.

## AI log
Prompt 1 (used): "Build my final exam project: Cyber Security Quiz Arena" with the full requirements. The AI created the app, schema, tests and this README.

Prompt 2: _add your next real prompt and what changed_

Prompt 3: _add your next real prompt and what changed_

AI mistake: _describe one mistake you actually find, and how it was fixed_
