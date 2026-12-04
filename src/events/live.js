// EVENT-DRIVEN (advanced): Server-Sent Events push live updates to every open browser.
// Stores all active client connections so the server can send real-time updates
// to multiple connected browsers without requiring them to refresh the page.
const clients = new Set();

// Sends a named event and its associated data to all currently connected clients.
// The data is converted into JSON before being sent using the SSE format.
function broadcast(event, data) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(msg);
}

// Establishes a Server-Sent Events connection with a browser client.
// Sets the required HTTP headers, registers the client, and sends an initial
// online-client count. Removes the client when its connection is closed.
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

// Sends periodic heartbeat messages to keep idle SSE connections alive
// through proxies and prevent them from being closed due to inactivity.
// unref() allows the Node.js process to exit if this timer is the only
// remaining active event-loop handle.
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 25000).unref();

// Exports the connection handler and broadcast function so other server
// modules can establish SSE connections and send real-time updates.
module.exports = { addClient, broadcast };