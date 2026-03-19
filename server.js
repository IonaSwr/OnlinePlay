const http = require('http');
const fs = require('fs');
const WebSocket = require('ws');

const users = {};
let id = 0;

const server = http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type': 'text/html'});
  res.end(fs.readFileSync('./index.html'));
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  const userId = id++;
  users[userId] = { x: Math.random() * 800, y: Math.random() * 600, id: userId };
  
  ws.send(JSON.stringify({ type: 'init', id: userId, users }));
  wss.clients.forEach(c => c.send(JSON.stringify({ type: 'join', user: users[userId] })));
  
  ws.on('message', (msg) => {
    const data = JSON.parse(msg);
    if (users[data.id]) {
      users[data.id].x = data.x;
      users[data.id].y = data.y;
      wss.clients.forEach(c => c.send(JSON.stringify({ type: 'move', user: users[data.id] })));
    }
  });
  
  ws.on('close', () => {
    delete users[userId];
    wss.clients.forEach(c => c.send(JSON.stringify({ type: 'leave', id: userId })));
  });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
