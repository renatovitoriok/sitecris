// Servidor estático mínimo para o site da Dra. Cristiane Lima.
// Uso: node server.js   (porta 3200 por padrão; mude com PORT=xxxx)
// Entrega SOMENTE os arquivos públicos do site (lista abaixo).
// Outros arquivos da pasta (originais, descr.txt, trat.txt, server.js) retornam 404.

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3200;
const HOST = process.env.HOST || '127.0.0.1'; // use HOST=0.0.0.0 para aceitar conexões da rede
const RAIZ = path.join(__dirname, 'public'); // somente esta pasta e publicada

const ARQUIVOS_PUBLICOS = new Set(['index.html', 'style.css', 'script.js', 'robots.txt', 'sitemap.xml']);
const PASTAS_PUBLICAS = ['assets'];

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
};

function publico(rel) {
  if (ARQUIVOS_PUBLICOS.has(rel)) return true;
  return PASTAS_PUBLICAS.some(p => rel.startsWith(p + '/'));
}

const servidor = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  let rel;
  try {
    rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    res.writeHead(400);
    return res.end('Requisição inválida');
  }
  rel = rel === '/' ? 'index.html' : rel.replace(/^\/+/, '');

  const arquivo = path.resolve(RAIZ, rel);
  const dentro = arquivo.startsWith(RAIZ + path.sep);
  const relNormal = path.relative(RAIZ, arquivo).split(path.sep).join('/');

  if (!dentro || !publico(relNormal)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Página não encontrada');
  }

  fs.readFile(arquivo, (erro, dados) => {
    if (erro) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Página não encontrada');
    }
    const ext = path.extname(arquivo).toLowerCase();
    const estatico = relNormal.startsWith('assets/');
    res.writeHead(200, {
      'Content-Type': TIPOS[ext] || 'application/octet-stream',
      'Content-Length': dados.length,
      'Cache-Control': estatico ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN'
    });
    res.end(req.method === 'HEAD' ? undefined : dados);
  });
});

servidor.listen(PORT, HOST, () => {
  console.log(`Site no ar: http://${HOST}:${PORT}  (Ctrl+C para parar)`);
});
