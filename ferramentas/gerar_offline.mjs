// Gera o sw.js, que deixa o jogo funcionar sem internet.
// Rodar sempre antes de enviar para o GitHub:  node ferramentas/gerar_offline.mjs
// Com --conferir, só diz se o sw.js está em dia (e termina com erro se não estiver).
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const lista = execFileSync('git', ['-c', 'core.quotepath=off', 'ls-files', '-co', '--exclude-standard'], { cwd: RAIZ, encoding: 'utf8' }).split('\n');
const entra = (f) => f === 'index.html' || f === 'manifest.webmanifest' || f === 'lib/phaser.min.js'
  || /^src\/.+\.js$/.test(f) || (/^assets\/.+\.(png|jpg|aac|woff)$/.test(f) && !f.startsWith('assets/tiles/serene-village/'));

const arquivos = {};
for (const f of lista.filter(entra).sort()) arquivos[f] = createHash('sha1').update(readFileSync(RAIZ + f)).digest('hex');
const versao = createHash('sha1').update(JSON.stringify(arquivos)).digest('hex').slice(0, 8);

const codigo = `// GERADO por ferramentas/gerar_offline.mjs. Não editar à mão.
const VERSAO = '${versao}';
const CACHE = 'feliz-natal-rayh';
const ARQUIVOS = ${JSON.stringify(arquivos, null, 1)};
const pesado = (f) => /\\.(aac|jpg)$/.test(f);                // músicas e ilustrações: guardadas depois, aos poucos
const chave = (f) => new URL(\`\${f}?v=\${ARQUIVOS[f]}\`, self.registration.scope).href;

/** Baixa um arquivo e só guarda se ele for exatamente o desta versão. */
async function guardar(cache, f) {
  const r = await fetch(new URL(f, self.registration.scope), { cache: 'no-cache' });
  if (!r.ok) throw new Error(f);
  const soma = new Uint8Array(await crypto.subtle.digest('SHA-1', await r.clone().arrayBuffer()));
  const certo = Array.from(soma, (b) => b.toString(16).padStart(2, '0')).join('') === ARQUIVOS[f];
  if (certo) await cache.put(chave(f), r.clone());
  return { r, certo };
}

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const faltam = [];
  for (const f of Object.keys(ARQUIVOS)) if (!pesado(f) && !(await cache.match(chave(f)))) faltam.push(f);
  while (faltam.length) {
    const feitos = await Promise.all(faltam.splice(0, 8).map((f) => guardar(cache, f)));
    if (feitos.some((x) => !x.certo)) throw new Error('o site ainda está atualizando');       // tenta de novo na próxima visita
  }
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), valem = new Set(Object.keys(ARQUIVOS).map(chave));
  for (const p of await cache.keys()) if (!valem.has(p.url)) await cache.delete(p);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const f = decodeURIComponent(url.href.slice(self.registration.scope.length).replace(/[?#].*$/, '')) || 'index.html';
  if (!Object.hasOwn(ARQUIVOS, f)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(chave(f))) || (await guardar(cache, f)).r;
  })());
});

// A página avisa quando é uma boa hora para guardar o resto (músicas e ilustrações).
self.addEventListener('message', (e) => {
  if (e.data !== 'guardar-tudo') return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const f of Object.keys(ARQUIVOS)) {
      if (pesado(f) && !(await cache.match(chave(f)))) await guardar(cache, f).catch(() => {});
    }
  })());
});
`;

const destino = RAIZ + 'sw.js';
if (process.argv.includes('--conferir')) {
  let atual = '';
  try { atual = readFileSync(destino, 'utf8'); } catch { /* ainda não existe */ }
  if (atual !== codigo) { console.error('sw.js desatualizado: rode node ferramentas/gerar_offline.mjs'); process.exit(1); }
  console.log(`sw.js em dia (versão ${versao})`);
} else {
  writeFileSync(destino, codigo);
  console.log(`sw.js gerado: ${Object.keys(arquivos).length} arquivos, versão ${versao}`);
}
