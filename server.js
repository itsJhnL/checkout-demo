// Tiny demo server: serves the checkout page and a coupon API. No dependencies.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const COUPONS = { SAVE10: 10, WELCOME20: 20 }; // percent off

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/coupon') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const { code } = JSON.parse(body || '{}');
      const pct = COUPONS[String(code || '').trim().toUpperCase()];
      res.writeHead(pct ? 200 : 404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(pct ? { code, percentOff: pct } : { error: 'Invalid coupon code' }));
    });
    return;
  }
  const file = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'text/plain' });
    res.end(data);
  });
}).listen(PORT, () => console.log(`Checkout demo running at http://localhost:${PORT}`));
