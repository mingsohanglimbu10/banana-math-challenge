// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// INTEROPERABILITY: browser <-> our REST API (JSON over HTTP).
// The httpOnly cookie is sent automatically by the browser.
// X-Requested-With is the CSRF guard header the server requires on POST requests.
export async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}
