// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// INTEROPERABILITY: the ONLY file that talks to the external Banana API
// (REST over HTTPS, JSON). Docs: https://marcconrad.com/uob/banana/doc.php
// ADVANCED: keeps a small buffer of pre-fetched puzzles so players never wait.
const BANANA_URL = 'https://marcconrad.com/uob/banana/api.php';
const TARGET_BUFFER = 3;
const buffer = [];
let filling = false;

async function fetchOne() {
  let lastErr;
  for (let attempt = 1; attempt <= 2; attempt++) {          // 1 retry
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000); // give up after 5s
    try {
      const res = await fetch(BANANA_URL, { signal: controller.signal });
      if (!res.ok) throw new Error('Banana API status ' + res.status);
      const data = await res.json();
      const solution = Number(data.solution);
      if (!data.question || !Number.isInteger(solution)) throw new Error('Unexpected Banana API response');
      // force https so the image isn't blocked as "mixed content" on a secure site
      return { imageUrl: String(data.question).replace(/^http:/, 'https:'), solution };
    } catch (err) {
      lastErr = err;
    } finally {
      clearTimeout(timer);
    }
  }
  console.error('Banana API error:', lastErr.message);
  const e = new Error('Puzzle service unavailable, please try again');
  e.status = 502;
  throw e;
}

async function refill() {
  if (filling) return;
  filling = true;
  try {
    const need = TARGET_BUFFER - buffer.length;
    const results = await Promise.allSettled(Array.from({ length: need }, fetchOne));
    results.forEach((r) => { if (r.status === 'fulfilled') buffer.push(r.value); });
  } finally {
    filling = false;
  }
}

async function fetchPuzzle() {
  const cached = buffer.shift();
  refill();                       // top the buffer up in the background
  return cached || fetchOne();    // buffer empty? fetch live
}

module.exports = { fetchPuzzle, warmUp: refill };
