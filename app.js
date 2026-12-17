// UI and Supabase requests. Rules live in logic.js.
// ▼ Paste your Project URL and anon (or publishable) key. Never the service_role key.
const SUPABASE_URL = "https://ngjaaarccprpafzuicig.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_buARMkGZEjhqLCG_qm2xyg_nr9-bGxX";

const $ = (id) => document.getElementById(id);
let game = null;

async function api(path, options = {}) {
  if (SUPABASE_URL.includes("YOUR-PROJECT") || SUPABASE_ANON_KEY.includes("YOUR-ANON")) {
    throw new Error("Supabase is not configured. Add your URL and key in app.js.");
  }
  const headers = { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" };
  // Legacy anon keys are JWTs and also go in Authorization; publishable keys do not.
  if (SUPABASE_ANON_KEY.startsWith("eyJ")) headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  const res = await fetch(`${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/${path}`,
    { ...options, headers: { ...headers, ...options.headers }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase error (${res.status}): ${body}`);
}
  return options.method === "POST" ? null : res.json();
}

function show(screen) {
  for (const id of ["start", "quiz", "result"]) $(id).hidden = id !== screen;
}
function status(id, text, type = "") {
  $(id).textContent = text;
  $(id).className = `status ${type}`;
}

async function startGame(event) {
  event.preventDefault();
  const name = Logic.validateNickname($("nickname").value);
  if (!name.valid) return status("startStatus", name.error, "error");
  $("startButton").disabled = true;
  status("startStatus", "Loading questions…");
  try {
    const all = await api("questions?select=id,question,options,correct_answer");
    if (all.length < Logic.QUESTION_COUNT) {
      throw new Error(all.length ? "The database needs at least 8 questions."
        : "No questions returned. Check the table has rows and a public SELECT policy.");
    }
    if (!all.every(Logic.isValidQuestion)) {
      throw new Error("Each question needs 4 options and a valid correct_answer.");
    }
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    game = { nickname: name.value, difficulty: $("difficulty").value,
      questions: all.slice(0, Logic.QUESTION_COUNT)
        .map((q) => ({ ...q, answerIndex: Logic.correctIndex(q.correct_answer, q.options) })), index: 0, results: [] };
    status("startStatus", "");
    show("quiz");
    showQuestion();
  } catch (error) {
    status("startStatus", error.message, "error");
  }
  $("startButton").disabled = false;
}

function updateScore() {
  $("score").textContent = `Score: ${Logic.calculateFinalScore(game.difficulty, game.results)}`;
}

function showQuestion() {
  const q = game.questions[game.index];
  game.answered = false;
  game.deadline = Date.now() + Logic.SECONDS * 1000;
  $("counter").textContent = `Question ${game.index + 1} of ${Logic.QUESTION_COUNT}`;
  $("progress").value = game.index + 1;
  $("question").textContent = q.question;
  $("options").replaceChildren(...q.options.map((text, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.textContent = text;
    button.onclick = () => answer(i);
    return button;
  }));
  status("feedback", "");
  $("next").hidden = true;
  updateScore();
  tick();
  game.timer = setInterval(tick, 250);
}

function tick() {
  const left = Logic.secondsLeft(game.deadline, Date.now());
  $("timer").textContent = `${left}s`;
  $("timer").classList.toggle("low", left <= 5);
  if (left === 0) answer(null);
}

function answer(selected) {
  if (game.answered) return;
  game.answered = true;
  clearInterval(game.timer);
  if (Logic.secondsLeft(game.deadline, Date.now()) === 0) selected = null;
  const q = game.questions[game.index];
  const correct = Logic.checkAnswer(selected, q.answerIndex);
  game.results.push(correct);
  [...$("options").children].forEach((button, i) => {
    button.disabled = true;
    if (i === q.answerIndex) { button.classList.add("right"); button.textContent += " ✓"; }
    else if (i === selected) { button.classList.add("wrong"); button.textContent += " ✗"; }
  });
  const message = correct ? `Correct! +${Logic.calculatePoints(game.difficulty, true)} points`
    : selected === null ? "Time is up. The correct answer is highlighted."
    : "Incorrect. The correct answer is highlighted.";
  status("feedback", message, correct ? "success" : "error");
  updateScore();
  $("next").textContent = game.index + 1 < Logic.QUESTION_COUNT ? "Next question" : "See result";
  $("next").hidden = false;
}

function next() {
  game.index++;
  if (game.index < Logic.QUESTION_COUNT) return showQuestion();
  const total = Logic.calculateFinalScore(game.difficulty, game.results);
  const count = game.results.filter(Boolean).length;
  $("final").textContent = `${game.nickname}, you scored ${total} points (${count}/8 correct).`;
  game.record = {
  nickname: game.nickname,
  difficulty: game.difficulty,
  correct_answers: count,
  total_questions: 8,
  score: total
};
  show("result");
  saveScore();
}

async function saveScore() {
  const record = game.record;
  $("retry").hidden = true;
  $("again").disabled = true;
  status("saveStatus", "Saving your score…");
  try {
    await api("scores", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(record) });
    status("saveStatus", "Score saved.", "success");
    await loadLeaderboard();
  } catch (error) {
    status("saveStatus", `Score not saved. ${error.message}`, "error");
    $("retry").hidden = false;
  }
  $("again").disabled = false;
}

async function loadLeaderboard() {
  status("boardStatus", "Loading leaderboard…");
  try {
    const rows = await api("scores?select=nickname,difficulty,score&order=score.desc,created_at.asc&limit=10");
    $("board").replaceChildren(...rows.map((row) => {
      const li = document.createElement("li");
      for (const text of [row.nickname, row.difficulty, row.score]) {
        li.appendChild(document.createElement("span")).textContent = text;
      }
      return li;
    }));
    status("boardStatus", rows.length ? "" : "No scores yet. Be the first!");
  } catch (error) {
    status("boardStatus", error.message, "error");
  }
}

$("startForm").addEventListener("submit", startGame);
$("next").addEventListener("click", next);
$("retry").addEventListener("click", saveScore);
$("again").addEventListener("click", () => { show("start"); loadLeaderboard(); });
loadLeaderboard();
