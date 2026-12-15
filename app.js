// Musiksymbol-Quiz: show + speak a term, pick the matching symbol out of five.

const NUM_CHOICES = 5;
const NEXT_DELAY_MS = 1600;
const CONFETTI = ["🎉", "🎊", "✨", "🎵", "🎶", "⭐"];

const els = {
  start: document.getElementById("start"),
  startBtn: document.getElementById("start-btn"),
  quiz: document.getElementById("quiz"),
  term: document.getElementById("term"),
  speakBtn: document.getElementById("speak-btn"),
  choices: document.getElementById("choices"),
  score: document.getElementById("score"),
  confetti: document.getElementById("confetti"),
};

let symbols = [];
let current = null;
let score = 0;
let lastId = null;
let audioCtx = null;
let germanVoice = null;

// ---------- helpers ----------

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Four wrong answers: up to two from the same category (harder), the rest random.
function pickDistractors(target) {
  const others = symbols.filter((s) => s.id !== target.id);
  const sameCat = shuffle(others.filter((s) => s.categories.some((c) => target.categories.includes(c))));
  const chosen = sameCat.slice(0, 2);
  for (const s of shuffle(others)) {
    if (chosen.length >= NUM_CHOICES - 1) break;
    if (!chosen.includes(s)) chosen.push(s);
  }
  return chosen;
}

// ---------- speech ----------

function loadVoice() {
  const voices = speechSynthesis.getVoices();
  germanVoice = voices.find((v) => v.lang === "de-DE") || voices.find((v) => v.lang.startsWith("de")) || null;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE";
  if (germanVoice) u.voice = germanVoice;
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

// ---------- sound ----------

// A quick rising major arpeggio (C–E–G–C), synthesized so no audio file is needed.
function playHappySound() {
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
  const now = audioCtx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const t = now + i * 0.08;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.32);
  });
}

// ---------- confetti ----------

function rainConfetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 40; i++) {
    const span = document.createElement("span");
    span.textContent = pick(CONFETTI);
    span.style.left = `${Math.random() * 100}vw`;
    span.style.fontSize = `${1.2 + Math.random() * 1.6}rem`;
    span.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
    span.style.animationDelay = `${Math.random() * 0.4}s`;
    span.style.setProperty("--spin", `${Math.random() * 720 - 360}deg`);
    span.addEventListener("animationend", () => span.remove());
    els.confetti.appendChild(span);
  }
}

// ---------- quiz ----------

function renderChoice(symbol) {
  const btn = document.createElement("button");
  btn.className = "choice";
  btn.dataset.id = symbol.id;
  btn.setAttribute("aria-label", `Symbol ${els.choices.children.length + 1}`);

  const img = document.createElement("img");
  img.src = pick(symbol.images).file;
  img.alt = ""; // alt text would give the answer away
  img.addEventListener("error", () => {
    img.replaceWith(Object.assign(document.createElement("span"), {
      className: "missing",
      textContent: "Bild fehlt – scripts/fetch_images.py ausführen",
    }));
  });
  btn.appendChild(img);
  btn.addEventListener("click", () => choose(btn, symbol));
  return btn;
}

function nextRound() {
  let target;
  do { target = pick(symbols); } while (symbols.length > 1 && target.id === lastId);
  lastId = target.id;
  current = target;

  els.term.textContent = target.term;
  els.choices.replaceChildren();
  for (const s of shuffle([target, ...pickDistractors(target)])) {
    els.choices.appendChild(renderChoice(s));
  }
  speak(target.term);
}

function choose(btn, symbol) {
  if (symbol.id === current.id) {
    btn.classList.add("correct");
    els.choices.querySelectorAll(".choice").forEach((b) => (b.disabled = true));
    score += 1;
    els.score.textContent = score;
    els.score.parentElement.classList.remove("bump");
    void els.score.offsetWidth; // restart the animation
    els.score.parentElement.classList.add("bump");
    playHappySound();
    rainConfetti();
    setTimeout(nextRound, NEXT_DELAY_MS);
  } else {
    btn.classList.add("wrong");
    btn.disabled = true;
  }
}

// ---------- start ----------

async function init() {
  if ("speechSynthesis" in window) {
    loadVoice();
    speechSynthesis.addEventListener("voiceschanged", loadVoice);
  } else {
    els.speakBtn.hidden = true;
  }

  try {
    const res = await fetch("data/symbols.json");
    symbols = (await res.json()).symbols;
  } catch (err) {
    els.start.querySelector("p").textContent =
      "Die Daten konnten nicht geladen werden. Starte die App über einen lokalen Server (siehe README).";
    els.startBtn.hidden = true;
    return;
  }

  // Speech and audio need a user gesture before browsers allow them, hence the start button.
  els.startBtn.addEventListener("click", () => {
    els.start.hidden = true;
    els.quiz.hidden = false;
    nextRound();
  });
  els.speakBtn.addEventListener("click", () => speak(current.term));
}

init();
