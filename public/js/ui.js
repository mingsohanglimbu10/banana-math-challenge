// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// Shared UI helpers: navigation, theme, sound, toasts, live updates.
import { api } from './api.js';

export const $ = (id) => document.getElementById(id);

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage blocked: ignore */ } },
};

export function toast(message, type = 'info') {
  let box = $('toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = message;               // textContent: never injects HTML
  box.appendChild(t);
  setTimeout(() => t.classList.add('out'), 3200);
  setTimeout(() => t.remove(), 3700);
}

// ---- sound effects (Web Audio, no files needed) ----
let audio = null;
const NOTES = {
  good: [[660, .08], [880, .12]], bad: [[220, .2]], hint: [[520, .08]],
  over: [[440, .12], [330, .12], [220, .25]], ach: [[660, .08], [880, .08], [1100, .16]],
};
export const sound = {
  enabled: store.get('sound') !== 'off',
  toggle() { this.enabled = !this.enabled; store.set('sound', this.enabled ? 'on' : 'off'); return this.enabled; },
  play(kind) {
    if (!this.enabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio = audio || new AC();
      let t = audio.currentTime;
      for (const [freq, dur] of NOTES[kind] || []) {
        const o = audio.createOscillator(); const g = audio.createGain();
        o.type = kind === 'bad' ? 'sawtooth' : 'sine';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(audio.destination);
        o.start(t); o.stop(t + dur);
        t += dur;
      }
    } catch { /* audio not available: ignore */ }
  },
};

function applyTheme() {
  const saved = store.get('theme');
  const dark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = saved || (dark ? 'dark' : 'light');
}

function addBackground() {
  const bg = document.createElement('div');
  bg.className = 'bg';
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    s.textContent = '🍌';
    s.style.left = Math.random() * 100 + '%';
    s.style.fontSize = 18 + Math.random() * 30 + 'px';
    s.style.animationDuration = 14 + Math.random() * 18 + 's';
    s.style.animationDelay = -Math.random() * 25 + 's';
    bg.appendChild(s);
  }
  document.body.prepend(bg);
}

function renderNav(active, user) {
  const nav = $('nav');
  nav.className = 'nav';
  nav.innerHTML = `
    <a class="brand" href="/index.html">🍌 Banana Math</a>
    <nav class="links">
      <a href="/index.html" data-p="home">Home</a>
      <a href="/game.html" data-p="play">Play</a>
      <a href="/leaderboard.html" data-p="board">Leaderboard</a>
      <a href="/profile.html" data-p="profile">Profile</a>
    </nav>
    <div class="tools">
      <button class="icon" id="themeBtn" title="Dark / light mode">🌓</button>
      <button class="icon" id="soundBtn" title="Sound on / off"></button>
      <span class="who" id="navUser"></span>
      <button class="ghost" id="navAction"></button>
    </div>`;
  nav.querySelector(`[data-p="${active}"]`)?.classList.add('active');
  $('soundBtn').textContent = sound.enabled ? '🔊' : '🔇';
  $('themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('theme', next);
  });
  $('soundBtn').addEventListener('click', () => { $('soundBtn').textContent = sound.toggle() ? '🔊' : '🔇'; });
  const action = $('navAction');
  if (user) {
    $('navUser').textContent = '👤 ' + user.username;
    action.textContent = 'Log out';
    action.addEventListener('click', async () => { await api('/auth/logout', 'POST'); location.href = '/index.html'; });
  } else {
    action.textContent = 'Log in';
    action.addEventListener('click', () => { location.href = '/index.html'; });
  }
}

// Call at the top of every page. Returns the logged-in user (or null).
export async function initPage(active, { requireLogin = false } = {}) {
  applyTheme();
  addBackground();
  let user = null;
  try { user = (await api('/auth/me')).user; } catch { /* not logged in */ }
  if (requireLogin && !user) { location.href = '/index.html'; return null; }
  renderNav(active, user);
  return user;
}

// EVENT-DRIVEN: subscribe to live server events (Server-Sent Events)
export function listenLive(handlers) {
  if (!window.EventSource) return null;
  const es = new EventSource('/api/live');
  for (const [name, fn] of Object.entries(handlers)) {
    es.addEventListener(name, (e) => { try { fn(JSON.parse(e.data)); } catch { /* ignore bad data */ } });
  }
  return es;
}

export const MODE_LABEL = { classic: 'Classic', timeattack: 'Time Attack', practice: 'Practice' };
