// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// EVENT-DRIVEN (advanced): Server-Sent Events push live updates to every open browser.
const clients = new Set();

function broadcast(event, data) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(msg);
}

function addClient(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.write('retry: 5000\n\n');
  clients.add(res);
  broadcast('online', { count: clients.size });
  req.on('close', () => {
    clients.delete(res);
    broadcast('online', { count: clients.size });
  });
}

// keep idle connections alive through proxies
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 25000).unref();

module.exports = { addClient, broadcast };
