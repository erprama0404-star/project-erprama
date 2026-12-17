// Server Battle Royale : Project Erprama: menyajikan halaman game dan meneruskan data antar pemain.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');

const page = fs.readFileSync(path.join(__dirname, 'index.html'));
const pageGz = require('zlib').gzipSync(page); // versi terkompres supaya hemat kuota
const server = http.createServer((req, res) => {
  if (req.url.split('?')[0] !== '/') { res.writeHead(404); return res.end('Tidak ditemukan'); }
  const gz = /gzip/.test(req.headers['accept-encoding'] || '');
  const head = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding' };
  if (gz) head['Content-Encoding'] = 'gzip';
  res.writeHead(200, head);
  res.end(gz ? pageGz : page);
});

const rooms = new Map(); // kode ruang -> Map(id -> { ws, presence })
const MAX_IN_ROOM = 20;  // 5 pemain + penonton
const HALL = 'XAULAX01'; // ruang bersama untuk daftar pemain online dan undangan
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8192 });

wss.on('connection', ws => {
  let room = null, code = '', id = null, count = 0;
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  const budget = setInterval(() => { count = 0; }, 1000);
  const others = msg => {
    const s = JSON.stringify(msg);
    for (const [k, c] of room) if (k !== id && c.ws.readyState === 1) c.ws.send(s);
  };

  ws.on('message', raw => {
    if (++count > 80) return; // batasi spam
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (!room) {
      code = String(m.join || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      if (!code) return ws.close();
      room = rooms.get(code) || new Map();
      if (room.size >= (code === HALL ? 300 : MAX_IN_ROOM)) { room = null; return ws.close(); }
      rooms.set(code, room);
      id = crypto.randomBytes(8).toString('hex');
      const peers = [...room].map(([k, c]) => [k, c.presence]);
      room.set(id, { ws, presence: {} });
      ws.send(JSON.stringify({ id, peers }));
      others({ u: id, p: {} });
    } else if (m.p && typeof m.p === 'object' && !Array.isArray(m.p)) {
      const me = room.get(id), next = { ...me.presence, ...m.p };
      for (const k in next) if (next[k] === null) delete next[k];
      if (JSON.stringify(next).length > 6000) return;
      me.presence = next;
      others({ u: id, p: m.p });
    }
  });

  ws.on('close', () => {
    clearInterval(budget);
    if (!room) return;
    room.delete(id);
    others({ l: id });
    if (!room.size) rooms.delete(code);
  });
});

// Buang sambungan yang mati
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
}, 15000);

const port = process.env.PORT || 3000;
server.listen(port, '0.0.0.0', () => console.log('Game berjalan di http://localhost:' + port));
