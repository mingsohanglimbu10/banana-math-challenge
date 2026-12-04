// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
import { api } from './api.js';
import { $, initPage, listenLive, MODE_LABEL } from './ui.js';

const msg = $('msg');
const show = (text, ok) => { msg.textContent = text; msg.className = 'msg ' + (ok ? 'good' : 'error'); };

async function main() {
  const user = await initPage('home');

  if (user) {                                  // already logged in: show a welcome card
    const card = $('authCard');
    card.replaceChildren();
    const h = document.createElement('h2'); h.textContent = `Welcome back, ${user.username}! 👋`;
    const p = document.createElement('p'); p.className = 'muted'; p.textContent = 'Ready for another round?';
    const a = document.createElement('a'); a.className = 'btn big'; a.href = '/game.html'; a.textContent = '▶ Play now';
    card.append(h, p, a);
  } else {
    const a = document.createElement('a'); a.className = 'btn big'; a.href = '#authCard'; a.textContent = 'Log in to play';
    $('cta').appendChild(a);
  }

  // tabs
  document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('active', x === b));
    $('loginForm').classList.toggle('hidden', b.dataset.tab !== 'login');
    $('registerForm').classList.toggle('hidden', b.dataset.tab !== 'register');
    msg.textContent = '';
  }));

  // EVENT-DRIVEN: form 'submit' events
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault(); // stop the browser's default page reload
    try {
      await api('/auth/login', 'POST', { username: $('lu').value.trim(), password: $('lp').value });
      location.href = '/game.html';
    } catch (err) { show(err.message, false); }
  });

  $('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = $('ru').value.trim(); const password = $('rp').value;
    try {
      await api('/auth/register', 'POST', { username, email: $('re').value.trim(), password });
      await api('/auth/login', 'POST', { username, password }); // log in straight away
      location.href = '/game.html';
    } catch (err) { show(err.message, false); }
  });

  // EVENT-DRIVEN: live feed from the server (Server-Sent Events)
  const feed = $('feed');
  listenLive({
    online: ({ count }) => { $('online').textContent = count + ' online'; },
    gameover: (g) => {
      if (feed.firstChild && feed.firstChild.classList.contains('muted')) feed.replaceChildren();
      const li = document.createElement('li');
      li.textContent = `🍌 ${g.username} scored ${g.score} (${MODE_LABEL[g.mode]}, ${g.difficulty})`;
      feed.prepend(li);
      while (feed.children.length > 6) feed.lastChild.remove();
    },
  });
}
main();
