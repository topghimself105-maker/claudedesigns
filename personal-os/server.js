// Personal OS: lokale server voor het dashboard.
// - Serveert de pagina (public/), de lettertypen en xterm uit node_modules.
// - /api/data geeft data/pipeline.json en data/trades.json terug (zelf te bewerken).
// - /pty is een websocket naar een echte terminal op deze computer (Shell, Claude Code of Codex).
// Veiligheid: luistert alleen op 127.0.0.1 en accepteert websockets alleen van de eigen pagina (Origin-check),
// zodat een andere website in je browser geen terminal op je computer kan openen.
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');
const pty = require('@homebridge/node-pty-prebuilt-multiarch');

const PORT = Number(process.env.PORT || 4369);
const HOST = '127.0.0.1';
const ORIGINS = new Set([`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`]);
const WORKDIR = process.env.OS_WORKDIR || os.homedir();

const app = express();
const mod = p => path.join(__dirname, 'node_modules', p);
app.use(express.static(path.join(__dirname, 'public')));
app.use('/vendor/xterm', express.static(mod('@xterm/xterm')));
app.use('/vendor/xterm-fit', express.static(mod('@xterm/addon-fit')));
app.use('/vendor/inter', express.static(mod('@fontsource/inter')));
app.use('/vendor/mono', express.static(mod('@fontsource/jetbrains-mono')));

app.get('/api/data', (req, res) => {
  const read = f => {
    try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'data', f), 'utf8')); }
    catch (e) { return { error: `${f}: ${e.message}` }; }
  };
  res.json({ pipeline: read('pipeline.json'), trades: read('trades.json') });
});

// Achtergrond vervangen: sleep een afbeelding op het bureaublad; die wordt hier als public/wallpaper.jpg opgeslagen.
app.post('/api/wallpaper', express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '40mb' }), (req, res) => {
  if (!ORIGINS.has(req.headers.origin)) return res.status(403).end();
  if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Geen afbeelding ontvangen' });
  const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[req.headers['content-type']];
  const dir = path.join(__dirname, 'public');
  for (const e of ['jpg', 'png', 'webp']) { try { fs.unlinkSync(path.join(dir, `wallpaper.${e}`)); } catch (err) { /* not there */ } }
  fs.writeFileSync(path.join(dir, `wallpaper.${ext}`), req.body);
  res.json({ ok: true, file: `wallpaper.${ext}` });
});
app.get('/api/wallpaper', (req, res) => {
  const f = ['jpg', 'png', 'webp'].find(e => fs.existsSync(path.join(__dirname, 'public', `wallpaper.${e}`)));
  res.json({ file: f ? `wallpaper.${f}` : null });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname !== '/pty' || !ORIGINS.has(req.headers.origin)) {
    socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, url));
});

wss.on('connection', (ws, url) => {
  const kind = url.searchParams.get('cmd'); // shell | claude | codex
  const isWin = process.platform === 'win32';
  const shell = isWin ? 'powershell.exe' : (process.env.SHELL || 'bash');
  const cols = Number(url.searchParams.get('cols')) || 100;
  const rows = Number(url.searchParams.get('rows')) || 30;
  const term = pty.spawn(shell, [], {
    name: 'xterm-256color', cols, rows, cwd: WORKDIR,
    env: { ...process.env, TERM: 'xterm-256color', COLORTERM: 'truecolor' },
  });
  // Start Claude Code or Codex inside the shell, so the session stays open when the tool exits.
  if (kind === 'claude' || kind === 'codex') setTimeout(() => term.write(`${kind}\r`), 400);

  term.onData(d => { if (ws.readyState === 1) ws.send(d); });
  term.onExit(() => { if (ws.readyState === 1) ws.close(); });
  ws.on('message', raw => {
    const msg = raw.toString();
    if (msg.startsWith('\u0000resize:')) {
      const [c, r] = msg.slice(8).split('x').map(Number);
      if (c > 0 && r > 0) term.resize(c, r);
    } else {
      term.write(msg);
    }
  });
  ws.on('close', () => { try { term.kill(); } catch (e) { /* already gone */ } });
});

server.listen(PORT, HOST, () => {
  console.log(`Personal OS draait op http://localhost:${PORT}`);
  console.log(`Terminals starten in: ${WORKDIR}`);
});
