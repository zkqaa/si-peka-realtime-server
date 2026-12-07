require('dotenv').config();
const { WebSocketServer, WebSocket } = require('ws');

const HOST = process.env.WS_HOST || '127.0.0.1';
const PORT = Number(process.env.WS_PORT || 3000);

const wss = new WebSocketServer({ host: HOST, port: PORT });

wss.on('connection', (ws) => {
  console.log(`[CONNECT] Client terhubung. Total: ${wss.clients.size}`);
  ws.send(JSON.stringify({
    event: 'CONNECTED',
    message: 'SI-PEKA Realtime Server Ready',
    timestamp: new Date().toISOString()
  }));

  ws.on('message', (msg) => {
    const text = msg.toString().trim();
    console.log(`[MESSAGE] ${text}`);

    if (text.toLowerCase() === 'ping') {
      ws.send(JSON.stringify({ event: 'PONG', timestamp: new Date().toISOString() }));
      return;
    }

    try {
      const payload = JSON.parse(text);
      if (payload && typeof payload.event === 'string') {
        if (payload.event.toUpperCase() === 'PING') {
          ws.send(JSON.stringify({ event: 'PONG', timestamp: new Date().toISOString() }));
          return;
        }

        // Teruskan event realtime (mis. PERTANDINGAN_UPDATED, KLASEMEN_UPDATED) ke client lain
        const broadcastMsg = JSON.stringify(payload);
        for (const client of wss.clients) {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(broadcastMsg);
          }
        }
      }
    } catch (_) {
      // Abaikan pesan teks non-JSON selain ping
    }
  });

  ws.on('error', (err) => {
    console.error(`[ERROR] WebSocket client: ${err.message}`);
  });

  ws.on('close', () => {
    console.log(`[DISCONNECT] Client terputus. Total: ${wss.clients.size}`);
  });
});

console.log(`SI-PEKA Realtime Server berjalan di ws://${HOST}:${PORT}`);
