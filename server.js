const { WebSocketServer, WebSocket } = require('ws');
const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Horus Voice API is running!\n');
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    ws.close(1011, 'API Key missing');
    return;
  }

  const geminiUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`;
  const geminiWs = new WebSocket(geminiUrl);

  geminiWs.on('open', () => {
    geminiWs.send(JSON.stringify({
      setup: {
        model: "models/gemini-2.5-flash-native-audio-latest",
        generationConfig: { responseModalities: ["AUDIO", "TEXT"] },
        systemInstruction: { parts: [{ text: "You are Horus, the Hurghada Go AI travel assistant." }] }
      }
    }));
  });

  geminiWs.on('message', (data) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(data.toString());
  });

  ws.on('message', (message) => {
    if (geminiWs.readyState === WebSocket.OPEN) geminiWs.send(message.toString());
  });

  geminiWs.on('close', () => ws.close());
  ws.on('close', () => geminiWs.close());
});

const PORT = process.env.PORT || 10000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
