// Servidor simples só para a prévia no computador:  node ferramentas/servidor.mjs
// Tenta de novo quando o OneDrive está segurando um arquivo (o http-server comum cai nesse caso).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORTA = Number(process.env.PORT) || 8123;
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.aac': 'audio/aac',
};

async function ler(arquivo, tentativas = 20) {
  try {
    return await readFile(arquivo);
  } catch (e) {
    if (!['EBUSY', 'EPERM', 'EACCES'].includes(e.code) || tentativas <= 0) throw e;
    await new Promise((r) => setTimeout(r, 100));
    return ler(arquivo, tentativas - 1);
  }
}

createServer(async (req, res) => {
  try {
    let caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (caminho.endsWith('/')) caminho += 'index.html';
    const arquivo = join(RAIZ, caminho);
    if (!arquivo.startsWith(RAIZ + sep)) throw new Error('fora da pasta');
    const dados = await ler(arquivo);
    res.writeHead(200, { 'Content-Type': TIPOS[extname(arquivo)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(dados);
  } catch {
    res.writeHead(404).end('Não encontrado');
  }
}).listen(PORTA, 'localhost', () => console.log(`Jogo em http://localhost:${PORTA}`));
