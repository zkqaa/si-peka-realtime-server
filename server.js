require('dotenv').config();
const { WebSocketServer } = require('ws');

const HOST = process.env.WS_HOST || '127.0.0.1';
const PORT = process.env.WS_PORT || 3000;

const wss = new WebSocketServer({ host: HOST, port: PORT });

wss.on('connection', (ws) => {
  console.log(`[CONNECT] Client terhubung. Total: ${wss.clients.size}`);
  ws.send(JSON.stringify({ event: 'CONNECTED', message: 'SI-PEKA Realtime Server Ready' }));

  ws.on('message', (msg) => {
    const text = msg.toString();
    console.log(`[MESSAGE] ${text}`);
    if (text.toLowerCase() === 'ping') {
      ws.send(JSON.stringify({ event: 'PONG', timestamp: new Date().toISOString() }));
    }
  });

  ws.on('close', () => {
    console.log(`[DISCONNECT] Client terputus. Total: ${wss.clients.size}`);
  });
});

console.log(`SI-PEKA Realtime Server berjalan di ws://${HOST}:${PORT}`);