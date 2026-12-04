// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
import { api } from './api.js';
import { $, initPage, MODE_LABEL } from './ui.js';

function addRow(tbody, cells) {
  const tr = document.createElement('tr');
  cells.forEach((c) => { const td = document.createElement('td'); td.textContent = c; tr.appendChild(td); });
  tbody.appendChild(tr);
}

function stat(label, value) {
  const d = document.createElement('div'); d.className = 'stat';
  const b = document.createElement('b'); b.textContent = value;
  d.append(b, document.createTextNode(label));
  return d;
}

// Small hand-drawn bar chart on a <canvas> (no chart library needed)
function drawChart(canvas, scores) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const css = getComputedStyle(document.documentElement);
  ctx.clearRect(0, 0, W, H);
  ctx.font = '14px Segoe UI, Arial';
  ctx.textAlign = 'center';
  if (!scores.length) { ctx.fillStyle = css.getPropertyValue('--muted'); ctx.fillText('Play a game to see your scores here', W / 2, H / 2); return; }
  const max = Math.max(...scores, 1);
  const slot = W / scores.length;
  scores.forEach((s, i) => {
    const h = (s / max) * (H - 50);
    ctx.fillStyle = css.getPropertyValue('--primary-d');
    ctx.fillRect(i * slot + slot * 0.15, H - 24 - h, slot * 0.7, h);
    ctx.fillStyle = css.getPropertyValue('--text');
    ctx.fillText(s, i * slot + slot / 2, H - 28 - h);
    ctx.fillText('#' + (i + 1), i * slot + slot / 2, H - 6);
  });
}

async function main() {
  const user = await initPage('profile', { requireLogin: true });
  if (!user) return;
  $('title').textContent = `👤 ${user.username}'s profile`;
  try {
    const s = await api('/users/me/stats');
    const acc = s.answered ? Math.round((s.correct / s.answered) * 100) : 0;
    const stats = $('stats');
    stats.append(
      stat('Games played', s.gamesPlayed), stat('Best score', s.bestScore), stat('Best streak', s.bestStreak),
      stat('Accuracy', acc + '%'), stat('Avg. correct time', s.avgMs ? (s.avgMs / 1000).toFixed(1) + 's' : '-'));
    s.recent.forEach((g) => addRow($('recent'), [MODE_LABEL[g.mode], g.difficulty, g.score, new Date(g.ended_at).toLocaleString()]));
    drawChart($('chart'), s.recent.map((g) => g.score).reverse());   // oldest on the left

    const unlocked = s.achievements.filter((a) => a.unlocked).length;
    $('achCount').textContent = `${unlocked} / ${s.achievements.length}`;
    s.achievements.forEach((a) => {
      const d = document.createElement('div'); d.className = 'ach' + (a.unlocked ? ' on' : '');
      const ic = document.createElement('div'); ic.className = 'ic'; ic.textContent = a.icon;
      const n = document.createElement('b'); n.textContent = a.name;
      const t = document.createElement('div'); t.textContent = a.description;
      d.append(ic, n, t); $('achs').appendChild(d);
    });
  } catch (err) { $('msg').textContent = err.message; $('msg').className = 'msg error'; }

  $('pwForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('/auth/password', 'POST', { currentPassword: $('cp').value, newPassword: $('np').value });
      $('msg').textContent = 'Password updated ✅'; $('msg').className = 'msg good';
      e.target.reset();
    } catch (err) { $('msg').textContent = err.message; $('msg').className = 'msg error'; }
  });
}
main();
