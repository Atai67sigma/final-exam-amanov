// Game rules and calculations only. No DOM, no network.
const Logic = (() => {
  const POINTS = { easy: 5, medium: 10, hard: 15 };
  const QUESTION_COUNT = 8;
  const SECONDS = 20;

  function calculatePoints(difficulty, isCorrect) {
    if (!Object.hasOwn(POINTS, difficulty)) throw new Error("Unknown difficulty");
    return isCorrect ? POINTS[difficulty] : 0;
  }
  // null means no answer (time ran out)
  function checkAnswer(selected, correct) {
    return selected !== null && selected === correct;
  }
  function calculateFinalScore(difficulty, results) {
    return results.reduce((sum, ok) => sum + calculatePoints(difficulty, ok), 0);
  }
  function secondsLeft(deadline, now) {
    return Math.min(SECONDS, Math.max(0, Math.ceil((deadline - now) / 1000)));
  }
  function validateNickname(raw) {
    const value = String(raw).trim();
    const valid = /^[\p{L}\p{N} _-]{2,20}$/u.test(value);
    return { valid, value, error: valid ? "" : "Use 2–20 letters, numbers, spaces, _ or -." };
  }
  // If correct_answer is a number: 0 means the first option is 0. Set to 1 if your data uses 1–4.
  const ANSWER_BASE = 0;
  // correct_answer may be the option text, a letter A–D or a number. Returns 0–3, or -1 if unknown.
  function correctIndex(answer, options) {
    const text = String(answer ?? "").trim();
    let index = options.findIndex((option) => String(option).trim() === text);
    if (index === -1 && /^[A-D]$/i.test(text)) index = "ABCD".indexOf(text.toUpperCase());
    if (index === -1 && /^\d+$/.test(text)) index = Number(text) - ANSWER_BASE;
    return index >= 0 && index <= 3 ? index : -1;
  }
  function isValidQuestion(q) {
    return typeof q.question === "string" && Array.isArray(q.options) && q.options.length === 4 &&
      correctIndex(q.correct_answer, q.options) !== -1;
  }
  return { correctIndex, isValidQuestion, POINTS, QUESTION_COUNT, SECONDS, calculatePoints, checkAnswer,
           calculateFinalScore, secondsLeft, validateNickname };
})();
