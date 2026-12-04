// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
import { api } from './api.js';
import { $, initPage, listenLive, toast, MODE_LABEL } from './ui.js';

const filter = { mode: 'classic', difficulty: 'all', period: 'all' };
let me = null;
const MEDALS = ['🥇', '🥈', '🥉'];

// textContent (not innerHTML) so usernames can never inject HTML/scripts (XSS)
function addRow(tbody, cells, cls) {
  const tr = document.createElement('tr');
  if (cls) tr.className = cls;
  cells.forEach((c) => { const td = document.createElement('td'); td.textContent = c; tr.appendChild(td); });
  tbody.appendChild(tr);
}

async function load() {
  const q = new URLSearchParams(filter).toString();
  try {
    const { leaderboard } = await api('/leaderboard?' + q);
    const body = $('board'); body.replaceChildren();
    if (!leaderboard.length) addRow(body, ['', 'No finished games yet. Be the first!', '', '']);
    leaderboard.forEach((r, i) => addRow(body, [MEDALS[i] || i + 1, r.username, r.best_score, r.games_played],
      me && r.username === me.username ? 'me' : ''));
  } catch (err) { toast(err.message, 'bad'); }
}

function wire(id, key) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    filter[key] = b.dataset.v;
    $(id).querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
    load();
  });
}

async function main() {
  me = await initPage('board');
  wire('fMode', 'mode'); wire('fDiff', 'difficulty'); wire('fPeriod', 'period');
  load();
  // EVENT-DRIVEN: the server pushes an event whenever a game finishes
  listenLive({
    online: ({ count }) => { $('online').textContent = count + ' online'; },
    gameover: (g) => { toast(`🍌 ${g.username} scored ${g.score} (${MODE_LABEL[g.mode]})`); load(); },
  });
}
main();
