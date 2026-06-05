"use strict";

const LEVELS = [
  { id: 1, name: "เริ่มต้น", detail: "บวก/ลบเลข 1 หลัก คำตอบ 0-20", target: 63 },
  { id: 2, name: "ง่าย", detail: "บวก/ลบเลข 2 หลักแบบไม่ซับซ้อน", target: 63 },
  { id: 3, name: "ปานกลาง", detail: "บวก/ลบเลข 2-3 หลัก มีทดและยืม", target: 63 },
  { id: 4, name: "ท้าทาย", detail: "โจทย์เดียวมีตัวเลข 3-5 จำนวน", target: 63 },
  { id: 5, name: "คูณ", detail: "คูณเลข 1-2 หลัก", target: 62 },
  { id: 6, name: "หาร", detail: "หารลงตัว คำตอบเป็นจำนวนเต็ม", target: 62 },
  { id: 7, name: "ผสม", detail: "รวมบวก ลบ คูณ หาร", target: 62 },
  { id: 8, name: "ขั้นสูง", detail: "โจทย์หลายขั้นตอน คำตอบเป็นจำนวนเต็ม", target: 62 }
];

const STORAGE_KEY = "mentalMathPracticeRecords";
const THEME_KEY = "mentalMathPracticeTheme";
const MULTIPLY = "\u00d7";
const DIVIDE = "\u00f7";

const els = {
  setup: document.getElementById("setupScreen"),
  practice: document.getElementById("practiceScreen"),
  pause: document.getElementById("pauseScreen"),
  result: document.getElementById("resultScreen"),
  levelGrid: document.getElementById("levelGrid"),
  questionCount: document.getElementById("questionCount"),
  limitField: document.getElementById("limitField"),
  timeLimit: document.getElementById("timeLimit"),
  soundToggle: document.getElementById("soundToggle"),
  bestPanel: document.getElementById("bestPanel"),
  startButton: document.getElementById("startButton"),
  themeToggle: document.getElementById("themeToggle"),
  questionCounter: document.getElementById("questionCounter"),
  questionTimer: document.getElementById("questionTimer"),
  totalTimer: document.getElementById("totalTimer"),
  remainingBox: document.getElementById("remainingBox"),
  remainingTimer: document.getElementById("remainingTimer"),
  levelBadge: document.getElementById("levelBadge"),
  questionText: document.getElementById("questionText"),
  answerDisplay: document.getElementById("answerDisplay"),
  feedback: document.getElementById("feedback"),
  submitButton: document.getElementById("submitButton"),
  pauseButton: document.getElementById("pauseButton"),
  resumeButton: document.getElementById("resumeButton"),
  quitButton: document.getElementById("quitButton"),
  restartButton: document.getElementById("restartButton"),
  homeButton: document.getElementById("homeButton"),
  scoreCircle: document.getElementById("scoreCircle"),
  summaryGrid: document.getElementById("summaryGrid"),
  mistakeList: document.getElementById("mistakeList"),
  toast: document.getElementById("toast")
};

let bank = [];
let selectedLevel = 1;
let selectedQuestions = [];
let state = null;
let tickId = null;
let audioContext = null;
let toastTimer = null;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choose(items) {
  return items[randomInt(0, items.length - 1)];
}

function makeQuestion(level) {
  if (level === 1) return makeLevelOne();
  if (level === 2) return makeLevelTwo();
  if (level === 3) return makeLevelThree();
  if (level === 4) return makeLevelFour();
  if (level === 5) return makeLevelFive();
  if (level === 6) return makeLevelSix();
  if (level === 7) return makeLevelSeven();
  return makeLevelEight();
}

function makeLevelOne() {
  const op = choose(["+", "-"]);
  if (op === "+") {
    const a = randomInt(0, 9);
    const b = randomInt(0, Math.min(9, 20 - a));
    return pack(`${a} + ${b}`, a + b, 1, "addition");
  }
  const a = randomInt(0, 9);
  const b = randomInt(0, a);
  return pack(`${a} - ${b}`, a - b, 1, "subtraction");
}

function makeLevelTwo() {
  const op = choose(["+", "-"]);
  if (op === "+") {
    const a = randomInt(10, 79);
    const onesLimit = 9 - (a % 10);
    const b = randomInt(10, 10 * randomInt(1, 8) + onesLimit);
    return pack(`${a} + ${b}`, a + b, 2, "addition");
  }
  const aTens = randomInt(3, 9);
  const bTens = randomInt(1, aTens - 1);
  const aOnes = randomInt(2, 9);
  const bOnes = randomInt(0, aOnes);
  const a = aTens * 10 + aOnes;
  const b = bTens * 10 + bOnes;
  return pack(`${a} - ${b}`, a - b, 2, "subtraction");
}

function makeLevelThree() {
  const op = choose(["+", "-"]);
  if (op === "+") {
    const a = randomInt(80, 699);
    const b = randomInt(40, 599);
    return pack(`${a} + ${b}`, a + b, 3, "addition");
  }
  const a = randomInt(150, 999);
  const b = randomInt(50, a - 10);
  return pack(`${a} - ${b}`, a - b, 3, "subtraction");
}

function makeLevelFour() {
  const count = randomInt(3, 5);
  let total = randomInt(30, 90);
  const parts = [String(total)];
  for (let i = 1; i < count; i += 1) {
    const op = total < 20 ? "+" : choose(["+", "-"]);
    const value = randomInt(8, 75);
    parts.push(op, String(value));
    total = op === "+" ? total + value : total - value;
  }
  return pack(parts.join(" "), total, 4, "mixed");
}

function makeLevelFive() {
  const a = choose([randomInt(2, 12), randomInt(13, 25)]);
  const b = a > 12 ? randomInt(2, 9) : randomInt(2, 12);
  return pack(`${a} ${MULTIPLY} ${b}`, a * b, 5, "multiplication");
}

function makeLevelSix() {
  const divisor = randomInt(2, 12);
  const answer = randomInt(2, 18);
  const dividend = divisor * answer;
  return pack(`${dividend} ${DIVIDE} ${divisor}`, answer, 6, "division");
}

function makeLevelSeven() {
  const templates = [
    () => {
      const a = randomInt(8, 60);
      const b = randomInt(2, 9);
      const c = randomInt(2, 9);
      return pack(`${a} + ${b} ${MULTIPLY} ${c}`, a + b * c, 7, "mixed");
    },
    () => {
      const b = randomInt(2, 12);
      const ans = randomInt(2, 12);
      const a = randomInt(50, 160);
      return pack(`${a} - ${b * ans} ${DIVIDE} ${b}`, a - ans, 7, "mixed");
    },
    () => {
      const a = randomInt(2, 12);
      const b = randomInt(2, 10);
      const c = randomInt(5, 40);
      return pack(`${a} ${MULTIPLY} ${b} + ${c}`, a * b + c, 7, "mixed");
    }
  ];
  return choose(templates)();
}

function makeLevelEight() {
  const templates = [
    () => {
      const b = randomInt(6, 14);
      const c = randomInt(4, 12);
      const divisor = randomInt(2, 12);
      const divAnswer = randomInt(3, 18);
      const base = randomInt(180, 420);
      return pack(`${base} - ${b} ${MULTIPLY} ${c} + ${divisor * divAnswer} ${DIVIDE} ${divisor}`, base - b * c + divAnswer, 8, "advanced");
    },
    () => {
      const a = randomInt(20, 80);
      const b = randomInt(3, 9);
      const c = randomInt(120, 360);
      const d = randomInt(20, 90);
      return pack(`${a} ${MULTIPLY} ${b} - ${c} + ${d}`, a * b - c + d, 8, "advanced");
    },
    () => {
      const divisor = randomInt(4, 12);
      const divAnswer = randomInt(15, 40);
      const a = randomInt(100, 300);
      const b = randomInt(8, 25);
      const c = randomInt(3, 9);
      return pack(`${a} + ${divisor * divAnswer} ${DIVIDE} ${divisor} - ${b} ${MULTIPLY} ${c}`, a + divAnswer - b * c, 8, "advanced");
    }
  ];
  return choose(templates)();
}

function pack(question, answer, level, type) {
  return { id: `${level}-${question}`, question, answer, level, type };
}

function buildBank() {
  const all = [];
  LEVELS.forEach((level) => {
    const seen = new Set();
    let guard = 0;
    while (seen.size < level.target && guard < 10000) {
      const item = makeQuestion(level.id);
      guard += 1;
      if (!seen.has(item.question)) {
        seen.add(item.question);
        all.push(item);
      }
    }
  });
  return all;
}

function getQuestionsForLevel(levelId, count) {
  const pool = bank.filter((item) => item.level === levelId);
  const seen = new Set(pool.map((item) => item.question));
  while (pool.length < count) {
    const item = makeQuestion(levelId);
    if (!seen.has(item.question)) {
      seen.add(item.question);
      pool.push(item);
    }
  }
  return shuffle(pool).slice(0, count).map((item, index) => ({ ...item, sessionId: `${item.id}-${index}` }));
}

function shuffle(items) {
  const output = [...items];
  for (let i = output.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i);
    [output[i], output[j]] = [output[j], output[i]];
  }
  return output;
}

function renderLevels() {
  els.levelGrid.innerHTML = "";
  LEVELS.forEach((level) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `level-card${level.id === selectedLevel ? " active" : ""}`;
    button.setAttribute("role", "radio");
    button.setAttribute("aria-checked", String(level.id === selectedLevel));
    button.dataset.level = String(level.id);
    button.innerHTML = `<strong>ด่าน ${level.id}: ${level.name}</strong><span>${level.detail}</span>`;
    button.addEventListener("click", () => {
      selectedLevel = level.id;
      renderLevels();
      renderBestPanel();
    });
    els.levelGrid.appendChild(button);
  });
}

function getRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveRecord(levelId, percent, totalMs) {
  const records = getRecords();
  const current = records[levelId] || {};
  const isBetterScore = current.bestScore === undefined || percent > current.bestScore;
  const isPerfectOrSameScore = percent >= (current.bestScore || 0);
  const isBetterTime = current.bestTimeMs === undefined || (isPerfectOrSameScore && totalMs < current.bestTimeMs);
  records[levelId] = {
    bestScore: isBetterScore ? percent : current.bestScore,
    bestTimeMs: isBetterTime ? totalMs : current.bestTimeMs
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function renderBestPanel() {
  const record = getRecords()[selectedLevel];
  if (!record) {
    els.bestPanel.innerHTML = "<div>ยังไม่มีสถิติของด่านนี้</div>";
    return;
  }
  els.bestPanel.innerHTML = `
    <div>คะแนนดีที่สุด: ${record.bestScore}%</div>
    <div>เวลาที่ดีที่สุด: ${formatTime(record.bestTimeMs)}</div>
  `;
}

function showScreen(name) {
  [els.setup, els.practice, els.pause, els.result].forEach((screen) => screen.classList.remove("active"));
  els[name].classList.add("active");
}

function startPractice() {
  const count = clamp(Number(els.questionCount.value) || 50, 5, 100);
  els.questionCount.value = String(count);
  const mode = document.querySelector("input[name='timerMode']:checked").value;
  const limitMs = mode === "limited" ? Number(els.timeLimit.value) * 60 * 1000 : null;
  selectedQuestions = getQuestionsForLevel(selectedLevel, count);
  state = {
    mode,
    limitMs,
    index: 0,
    answer: "",
    results: [],
    submitted: false,
    paused: false,
    sessionStartedAt: performance.now(),
    questionStartedAt: performance.now(),
    sessionPausedMs: 0,
    questionPausedMs: 0,
    pauseStartedAt: null
  };
  showScreen("practice");
  els.remainingBox.classList.toggle("hidden", mode !== "limited");
  renderCurrentQuestion();
  startTicker();
}

function renderCurrentQuestion() {
  const item = selectedQuestions[state.index];
  state.answer = "";
  state.submitted = false;
  state.questionStartedAt = performance.now();
  state.questionPausedMs = 0;
  els.questionCounter.textContent = `ข้อ ${state.index + 1} / ${selectedQuestions.length}`;
  els.levelBadge.textContent = `ด่าน ${item.level}: ${LEVELS[item.level - 1].name}`;
  els.questionText.textContent = item.question;
  els.feedback.textContent = "";
  els.feedback.className = "feedback";
  els.submitButton.disabled = false;
  updateAnswerDisplay();
  updateTimers();
}

function updateAnswerDisplay() {
  els.answerDisplay.textContent = state.answer || "0";
  els.answerDisplay.classList.toggle("empty", !state.answer);
}

function handlePadPress(event) {
  const button = event.target.closest("button");
  if (!button || !state || state.paused || !els.practice.classList.contains("active")) return;
  if (button.dataset.key) appendAnswer(button.dataset.key);
  if (button.dataset.action === "clear") clearAnswer();
  if (button.dataset.action === "backspace") backspaceAnswer();
  if (button.dataset.action === "submit") submitAnswer();
}

function appendAnswer(key) {
  if (state.submitted) return;
  if (key === "-" && state.answer.length > 0) return;
  if (key !== "-" && state.answer.length >= 8) return;
  if (key === "0" && state.answer === "0") return;
  state.answer += key;
  updateAnswerDisplay();
}

function clearAnswer() {
  if (state.submitted) return;
  state.answer = "";
  updateAnswerDisplay();
}

function backspaceAnswer() {
  if (state.submitted) return;
  state.answer = state.answer.slice(0, -1);
  updateAnswerDisplay();
}

function submitAnswer() {
  if (!state || state.submitted || state.paused) return;
  if (state.answer.trim() === "" || state.answer === "-") {
    const message = "กรุณาใส่คำตอบก่อนนะ";
    els.feedback.textContent = message;
    els.feedback.className = "feedback wrong";
    showToast("warn", "ยังไม่ได้ใส่คำตอบ", message);
    return;
  }

  state.submitted = true;
  els.submitButton.disabled = true;
  const item = selectedQuestions[state.index];
  const userAnswer = Number(state.answer);
  const correct = userAnswer === item.answer;
  const questionMs = performance.now() - state.questionStartedAt - state.questionPausedMs;

  state.results.push({
    ...item,
    userAnswer,
    correct,
    questionMs
  });

  els.feedback.textContent = correct ? "ถูกต้อง เก่งมาก" : `ยังไม่ถูก เฉลย: ${item.answer}`;
  els.feedback.className = `feedback ${correct ? "correct" : "wrong"}`;
  showToast(
    correct ? "correct" : "wrong",
    correct ? "ถูกต้อง" : "ลองใหม่รอบหน้า",
    correct ? "เก่งมาก ไปข้อต่อไปกันเลย" : `เฉลยคือ ${item.answer}`
  );
  playFeedback(correct);

  window.setTimeout(() => {
    if (!state || state.paused) return;
    if (state.index >= selectedQuestions.length - 1) finishPractice("completed");
    else {
      state.index += 1;
      renderCurrentQuestion();
    }
  }, 760);
}

function startTicker() {
  stopTicker();
  tickId = window.setInterval(updateTimers, 200);
}

function stopTicker() {
  if (tickId) window.clearInterval(tickId);
  tickId = null;
}

function updateTimers() {
  if (!state) return;
  const now = state.paused ? state.pauseStartedAt : performance.now();
  const totalMs = now - state.sessionStartedAt - state.sessionPausedMs;
  const questionMs = now - state.questionStartedAt - state.questionPausedMs;
  els.totalTimer.textContent = formatTime(totalMs);
  els.questionTimer.textContent = formatTime(questionMs);
  if (state.mode === "limited") {
    const remaining = Math.max(0, state.limitMs - totalMs);
    els.remainingTimer.textContent = formatTime(remaining);
    if (remaining <= 0 && !state.paused) finishPractice("time");
  }
}

function pausePractice() {
  if (!state || state.paused) return;
  state.paused = true;
  state.pauseStartedAt = performance.now();
  showScreen("pause");
}

function resumePractice() {
  if (!state || !state.paused) return;
  const pauseMs = performance.now() - state.pauseStartedAt;
  state.sessionPausedMs += pauseMs;
  state.questionPausedMs += pauseMs;
  state.pauseStartedAt = null;
  state.paused = false;
  showScreen("practice");
}

function finishPractice(reason) {
  if (!state) return;
  const totalMs = getTotalElapsed();
  const answered = state.results.length;
  const correct = state.results.filter((item) => item.correct).length;
  const percent = answered === 0 ? 0 : Math.round((correct / answered) * 100);
  const finalState = { ...state, reason, totalMs, correct, answered, percent };
  state = null;
  stopTicker();
  saveRecord(selectedLevel, percent, totalMs);
  renderResults(finalState);
  renderBestPanel();
  showScreen("result");
}

function getTotalElapsed() {
  if (!state) return 0;
  const now = state.paused ? state.pauseStartedAt : performance.now();
  return now - state.sessionStartedAt - state.sessionPausedMs;
}

function renderResults(finalState) {
  const wrong = finalState.results.filter((item) => !item.correct);
  const slowest = finalState.results.reduce((max, item) => !max || item.questionMs > max.questionMs ? item : max, null);
  const average = finalState.answered ? finalState.totalMs / finalState.answered : 0;

  els.scoreCircle.textContent = `${finalState.percent}%`;
  els.summaryGrid.innerHTML = [
    ["จำนวนข้อ", finalState.results.length],
    ["ตอบถูก", finalState.correct],
    ["ตอบผิด", wrong.length],
    ["เวลารวม", formatTime(finalState.totalMs)],
    ["เฉลี่ยต่อข้อ", formatTime(average)],
    ["ข้อที่ใช้เวลานานสุด", slowest ? `${slowest.question} (${formatTime(slowest.questionMs)})` : "-"],
    ["ด่าน", `ด่าน ${selectedLevel}`],
    ["จบเพราะ", finalState.reason === "time" ? "หมดเวลา" : "ทำครบทุกข้อ"]
  ].map(([label, value]) => `<div class="summary-card"><span>${label}</span><strong>${value}</strong></div>`).join("");

  if (wrong.length === 0) {
    els.mistakeList.innerHTML = "<p>รอบนี้ไม่มีข้อที่ตอบผิดเลย</p>";
    return;
  }
  els.mistakeList.innerHTML = wrong.map((item) => `
    <div class="mistake-item">
      <div><strong>${item.question}</strong><br>คำตอบของหนู: ${item.userAnswer}</div>
      <div>เฉลย: <strong>${item.answer}</strong></div>
    </div>
  `).join("");
}

function formatTime(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function showToast(type, title, message) {
  if (!els.toast) return;
  window.clearTimeout(toastTimer);
  const icon = type === "correct" ? "✓" : "!";
  els.toast.className = `toast ${type}`;
  els.toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span>
      <span class="toast-title">${title}</span>
      <span class="toast-message">${message}</span>
    </span>
  `;
  window.requestAnimationFrame(() => els.toast.classList.add("show"));
  toastTimer = window.setTimeout(() => {
    els.toast.classList.remove("show");
  }, 1400);
}

function playFeedback(correct) {
  if (!els.soundToggle.checked) return;
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = correct ? 720 : 220;
    gain.gain.setValueAtTime(0.045, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.18);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.18);
  } catch {
    // บางเบราว์เซอร์อาจปิดเสียงไว้จนกว่าผู้ใช้จะแตะหน้าจอก่อน แอปยังใช้งานได้ตามปกติ
  }
}

function handleKeyboard(event) {
  if (!state || state.paused || !els.practice.classList.contains("active")) return;
  if (/^[0-9]$/.test(event.key)) appendAnswer(event.key);
  if (event.key === "-") appendAnswer("-");
  if (event.key === "Backspace") backspaceAnswer();
  if (event.key === "Escape") clearAnswer();
  if (event.key === "Enter") submitAnswer();
}

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  localStorage.setItem(THEME_KEY, theme);
}

function init() {
  bank = buildBank();
  renderLevels();
  renderBestPanel();
  applyTheme(localStorage.getItem(THEME_KEY) || "light");

  document.querySelectorAll("input[name='timerMode']").forEach((radio) => {
    radio.addEventListener("change", () => {
      els.limitField.classList.toggle("hidden", radio.value !== "limited" || !radio.checked);
    });
  });
  document.querySelector(".keypad").addEventListener("click", handlePadPress);
  document.addEventListener("keydown", handleKeyboard);
  els.startButton.addEventListener("click", startPractice);
  els.pauseButton.addEventListener("click", pausePractice);
  els.resumeButton.addEventListener("click", resumePractice);
  els.quitButton.addEventListener("click", () => finishPractice("ended"));
  els.restartButton.addEventListener("click", startPractice);
  els.homeButton.addEventListener("click", () => showScreen("setup"));
  els.themeToggle.addEventListener("click", () => applyTheme(document.body.classList.contains("dark") ? "light" : "dark"));
}

init();
