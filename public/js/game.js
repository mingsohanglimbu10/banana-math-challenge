// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// EVENT-DRIVEN GUI: DOM events (click, keydown), a timer, and the event bus.
import { api } from './api.js';
import { bus } from './eventBus.js';
import { $, initPage, toast, sound, MODE_LABEL } from './ui.js';

let state = null;        // current game data from the server
let mode = 'classic';
let difficulty = 'easy';
let timerId = null;
let deadline = 0;        // when the clock hits zero (browser time)
let totalMs = 1;         // length of the bar
let busy = false;        // stops double submissions
let ending = false;

function setMsg(text, cls = '') { $('msg').textContent = text; $('msg').className = 'msg ' + cls; }

function updateHud() {
  $('score').textContent = state.score;
  $('streak').textContent = state.streak;
  $('lives').textContent = state.lives;
  $('hints').textContent = state.hintsLeft;
  $('hintBtn').disabled = state.hintsLeft <= 0 || busy;
  $('livesChip').classList.toggle('hidden', state.mode !== 'classic');
}

// ---------- timer ----------
function runTimer() {
  clearInterval(timerId);
  if (state.mode === 'practice') { $('timer').textContent = '∞'; $('bar').style.width = '100%'; return; }
  timerId = setInterval(() => {
    const left = Math.max(0, deadline - Date.now());
    bus.emit('timer:tick', left);
    if (left === 0) { clearInterval(timerId); bus.emit('timer:expired'); }
  }, 100);
}

function startPuzzleTimer() {           // Classic: a fresh clock for every puzzle
  totalMs = state.timeLimit * 1000;
  deadline = Date.now() + totalMs;
  runTimer();
}

function syncTimeAttackClock() {        // Time Attack: server tells us the time left
  deadline = Date.now() + state.remainingMs;
}

// ---------- rounds ----------
function showRound(round) {
  state.round = round;
  $('puzzle').src = round.imageUrl;
  $('puzzleBox').className = 'puzzle';
  document.querySelectorAll('.key').forEach((k) => k.classList.remove('dim'));
  busy = false;
  updateHud();
  if (state.mode === 'classic') startPuzzleTimer();
}

async function sendAnswer(guess) {
  if (busy || !state) return;
  busy = true;
  const timedOut = guess === null;
  if (state.mode === 'classic') clearInterval(timerId);
  updateHud();
  try {
    const res = await api(`/games/${state.gameId}/${timedOut ? 'timeout' : 'answer'}`, 'POST',
      { roundId: state.round.roundId, guess });
    Object.assign(state, res, { round: state.round });
    if (state.mode === 'timeattack') syncTimeAttackClock();
    updateHud();
    bus.emit('answer:result', { res, timedOut });
    handleAchievements(res);
    if (res.gameOver) bus.emit('game:over', res);
    else setTimeout(() => showRound(res.round), 750);
  } catch (err) {
    toast(err.message, 'bad');
    busy = false;
    updateHud();
    if (state && state.mode === 'classic' && !timedOut) runTimer();   // resume the clock
  }
}

function handleAchievements(res) {
  (res.newAchievements || []).forEach((a) => bus.emit('achievement:unlocked', a));
}

async function requestHint() {
  if (!state || busy || state.hintsLeft <= 0) return;
  try {
    const res = await api(`/games/${state.gameId}/hint`, 'POST', { roundId: state.round.roundId });
    state.hintsLeft = res.hintsLeft;
    updateHud();
    bus.emit('hint:used', res.options);
  } catch (err) { toast(err.message, 'bad'); }
}

async function finishGame() {
  if (!state || ending) return;
  ending = true;
  clearInterval(timerId);
  try {
    const res = await api(`/games/${state.gameId}/finish`, 'POST', {});
    handleAchievements(res);
    bus.emit('game:over', res);
  } catch (err) { toast(err.message, 'bad'); }
  ending = false;
}

// ---------- event bus subscriptions ----------
bus.on('timer:tick', (left) => {
  $('timer').textContent = (left / 1000).toFixed(1) + 's';
  const frac = Math.min(1, left / totalMs);
  $('bar').style.width = frac * 100 + '%';
  $('bar').style.backgroundPosition = (1 - frac) * 100 + '% 0';
});
bus.on('timer:expired', () => { if (!state) return; if (state.mode === 'classic') sendAnswer(null); else finishGame(); });
bus.on('answer:submitted', ({ guess }) => sendAnswer(guess));
bus.on('hint:requested', requestHint);
bus.on('hint:used', (options) => {
  sound.play('hint');
  document.querySelectorAll('.key').forEach((k) => k.classList.toggle('dim', !options.includes(Number(k.dataset.digit))));
});
bus.on('answer:result', ({ res, timedOut }) => {
  $('puzzleBox').className = 'puzzle ' + (res.correct ? 'good' : 'bad');
  sound.play(res.correct ? 'good' : 'bad');
  setMsg(res.correct ? 'Correct! 🍌' : (timedOut ? `Time's up! It was ${res.solution}` : `Not quite, it was ${res.solution}`),
         res.correct ? 'good' : 'error');
});
bus.on('achievement:unlocked', (a) => { sound.play('ach'); toast(`${a.icon} Achievement: ${a.name}`, 'good'); });
bus.on('game:over', (res) => {
  clearInterval(timerId);
  sound.play('over');
  $('play').classList.add('hidden');
  $('result').classList.remove('hidden');
  $('finalScore').textContent = res.score;
  $('finalInfo').textContent = `${MODE_LABEL[res.mode]} · ${res.difficulty} · best streak ${res.bestStreak}`;
  const box = $('newAch'); box.replaceChildren();
  (res.newAchievements || []).forEach((a) => {
    const b = document.createElement('span'); b.className = 'badge'; b.textContent = `${a.icon} ${a.name}`; box.appendChild(b);
  });
  state = null;
  setMsg('');
});

// ---------- DOM events ----------
async function startGame() {
  try {
    setMsg('Loading puzzle...');
    $('start').disabled = true;
    state = await api('/games', 'POST', { mode, difficulty });
    $('setup').classList.add('hidden');
    $('result').classList.add('hidden');
    $('play').classList.remove('hidden');
    totalMs = state.mode === 'timeattack' ? 60000 : 1;
    if (state.mode === 'timeattack') { syncTimeAttackClock(); runTimer(); }
    showRound(state.round);
    setMsg('');
  } catch (err) { setMsg(err.message, 'error'); }
  $('start').disabled = false;
}

function buildKeypad() {
  const pad = $('keypad');
  for (let i = 0; i <= 9; i++) {
    const b = document.createElement('button');
    b.className = 'key'; b.textContent = i; b.dataset.digit = i;
    pad.appendChild(b);
  }
  // Event delegation: ONE listener on the container handles all 10 buttons
  pad.addEventListener('click', (e) => {
    const d = e.target.dataset.digit;
    if (d !== undefined) bus.emit('answer:submitted', { guess: Number(d) });
  });
}

function pickable(containerId, attr, setter) {
  $(containerId).addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    setter(btn.dataset[attr]);
    $(containerId).querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
  });
}

async function init() {
  await initPage('play', { requireLogin: true });
  buildKeypad();
  pickable('modeChoices', 'mode', (v) => { mode = v; });
  pickable('diffChoices', 'diff', (v) => { difficulty = v; });
  $('start').addEventListener('click', startGame);
  $('again').addEventListener('click', () => { $('result').classList.add('hidden'); $('setup').classList.remove('hidden'); setMsg(''); });
  $('hintBtn').addEventListener('click', () => bus.emit('hint:requested'));
  $('quitBtn').addEventListener('click', finishGame);
  document.addEventListener('keydown', (e) => {
    if (!state) return;
    if (/^[0-9]$/.test(e.key)) bus.emit('answer:submitted', { guess: Number(e.key) });
    if (e.key.toLowerCase() === 'h') bus.emit('hint:requested');
  });
}
init();
