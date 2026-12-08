// Música de fundo (arquivos de assets/audio/jogo) e efeitos (feitos na hora, por código).
const PASTA = 'assets/audio/jogo/';
const CHAVE_MUDO = 'feliz-natal-mudo';

let mudo = false;
try { mudo = localStorage.getItem(CHAVE_MUDO) === '1'; } catch { /* sem armazenamento */ }

// ---------------------------------------------------------------- música
const enderecos = new Map();       // nome -> endereço do arquivo já baixado
let atual = null;                  // { nome, volume, el }
let pedido = 0;

function baixar(nome) {
  if (!enderecos.has(nome)) {
    const promessa = fetch(`${PASTA}${nome}.aac`)
      .then((r) => { if (!r.ok) throw new Error(`música ${nome}: ${r.status}`); return r.arrayBuffer(); })
      .then((b) => URL.createObjectURL(new Blob([b], { type: 'audio/aac' })));
    promessa.catch(() => enderecos.delete(nome));       // sem internet agora: tenta de novo na próxima
    enderecos.set(nome, promessa);
  }
  return enderecos.get(nome);
}

function esmaecer(m, ate, ms, aoFim) {
  if (!m?.el) return;
  clearInterval(m.relogio);
  const { el } = m, de = el.volume, t0 = performance.now();
  m.relogio = setInterval(() => {
    const p = ms ? Math.min(1, (performance.now() - t0) / ms) : 1;
    el.volume = Math.max(0, Math.min(1, de + (ate - de) * p));
    if (p === 1) { clearInterval(m.relogio); aoFim?.(); }
  }, 40);
}

const encerrar = (m, fade) => esmaecer(m, 0, fade, () => { m.el.pause(); m.el.removeAttribute('src'); });

/** Toca uma faixa em loop. Se ela já está tocando, só ajusta o volume. de: segundo em que começa. */
export async function musica(nome, { volume = 0.5, de = 0, loop = true, fade = 900, reiniciar = false } = {}) {
  if (atual?.nome === nome && !reiniciar) {
    atual.volume = volume;
    esmaecer(atual, volume, fade);
    return;
  }
  const n = ++pedido, velha = atual;
  atual = { nome, volume, el: null };
  encerrar(velha, fade);
  const minha = atual;
  try {
    const endereco = await baixar(nome);
    if (n !== pedido) return;                            // já pediram outra
    const el = new Audio(endereco);
    el.loop = loop;
    el.volume = 0;
    el.muted = mudo;
    if (de) el.currentTime = de;
    minha.el = el;
    if (!document.hidden) await el.play();
  } catch { /* antes do primeiro toque o navegador não deixa tocar: "liberar" tenta de novo */ }
  if (n === pedido) esmaecer(minha, minha.volume, fade);
}

/** Pula para outro ponto da faixa que está tocando (o clímax do teaser, por exemplo). */
export function saltarPara(segundo, opcoes = {}) {
  if (atual) musica(atual.nome, { volume: atual.volume, loop: false, fade: 250, ...opcoes, de: segundo, reiniciar: true });
}

export function silenciar(fade = 600) {
  pedido += 1;
  encerrar(atual, fade);
  atual = null;
}

// ---------------------------------------------------------------- mudo e regras do navegador
export const estaMudo = () => mudo;

export function alternarMudo() {
  mudo = !mudo;
  try { localStorage.setItem(CHAVE_MUDO, mudo ? '1' : '0'); } catch { /* sem armazenamento */ }
  if (atual?.el) atual.el.muted = mudo;
  return mudo;
}

let ctx = null;

/** O som só pode começar depois de um toque. */
function liberar() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  if (atual?.el?.paused && !atual.el.ended && !document.hidden) atual.el.play().catch(() => {});
}
for (const e of ['pointerup', 'touchend', 'keydown']) document.addEventListener(e, liberar, { capture: true, passive: true });

// Minimizou ou abriu outro app: a música para, e volta quando ela voltar.
document.addEventListener('visibilitychange', () => {
  if (!atual?.el) return;
  if (document.hidden) atual.el.pause();
  else if (!atual.el.ended) atual.el.play().catch(() => {});
});

// ---------------------------------------------------------------- efeitos
let chiado = null;

function saida(vol, t, dur, ataque = 0.005) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(ctx.destination);
  return g;
}

function tom(f0, f1, dur, vol, { tipo = 'triangle', em = 0 } = {}) {
  const t = ctx.currentTime + em, o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  o.connect(saida(vol, t, dur));
  o.start(t);
  o.stop(t + dur + 0.02);
}

function ruido(dur, vol, { f = 2000, f2 = f, q = 0.8, filtro = 'bandpass', em = 0, ataque } = {}) {
  if (!chiado) {
    chiado = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = chiado.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + em, n = ctx.createBufferSource(), b = ctx.createBiquadFilter();
  n.buffer = chiado;
  n.loop = true;
  b.type = filtro;
  b.Q.value = q;
  b.frequency.setValueAtTime(f, t);
  b.frequency.exponentialRampToValueAtTime(f2, t + dur);
  n.connect(b).connect(saida(vol, t, dur, ataque));
  n.start(t, Math.random());
  n.stop(t + dur + 0.02);
}

const acorde = (notas, passo, dur, vol, tipo) => notas.forEach((f, i) => tom(f, f, dur, vol, { em: i * passo, tipo }));

const EFEITOS = {
  neve: () => ruido(0.11, 0.05, { f: 2600, f2: 1400, q: 0.6 }),
  grama: () => ruido(0.08, 0.035, { f: 1500, f2: 900 }),
  madeira: () => { tom(150, 90, 0.07, 0.07); ruido(0.04, 0.02, { f: 900 }); },
  pedra: () => { ruido(0.07, 0.04, { f: 700, f2: 400 }); tom(120, 80, 0.06, 0.04); },
  fala: () => tom(520, 470, 0.03, 0.018, { tipo: 'square' }),
  botao: () => tom(420, 640, 0.07, 0.07),
  porta: () => { ruido(0.25, 0.05, { f: 500, f2: 250 }); tom(180, 110, 0.2, 0.06, { em: 0.12 }); },
  pegar: () => acorde([660, 880, 1320], 0.07, 0.18, 0.09),
  acerto: () => acorde([523, 659, 784, 1047], 0.07, 0.25, 0.08),
  erro: () => acorde([280, 210], 0.11, 0.18, 0.08, 'sawtooth'),
  susto: () => acorde([700, 1050], 0.06, 0.2, 0.1, 'square'),
  claquete: () => { ruido(0.09, 0.6, { f: 1800, q: 0.5 }); tom(320, 120, 0.09, 0.3, { tipo: 'square' }); },
  corte: () => { ruido(0.06, 0.16, { f: 5200, f2: 2600 }); ruido(0.05, 0.12, { f: 3800, em: 0.06 }); },
  fatia: () => { ruido(0.14, 0.16, { f: 900, f2: 4200 }); ruido(0.16, 0.12, { f: 600, f2: 300, em: 0.07 }); },
  rasgo: () => { for (let i = 0; i < 7; i++) ruido(0.07, 0.2, { f: 2400 + (i % 3) * 900, q: 0.5, em: i * 0.045 }); },
  papel: () => ruido(0.16, 0.06, { f: 3600, f2: 2200 }),
  chama: () => { ruido(0.4, 0.12, { f: 900, f2: 2400, ataque: 0.06 }); tom(880, 1320, 0.5, 0.04, { em: 0.08 }); },
  latido: () => { for (const em of [0, 0.2]) { tom(430, 190, 0.11, 0.2, { tipo: 'sawtooth', em }); ruido(0.08, 0.08, { f: 1100, em }); } },
  bip: () => tom(1000, 1000, 0.12, 0.08, { tipo: 'sine' }),
  projetor: () => { for (let i = 0; i < 16; i++) ruido(0.02, 0.05, { f: 2200, em: i * 0.055 }); },
  impacto: () => { tom(110, 38, 0.9, 0.4, { tipo: 'sine' }); ruido(0.5, 0.16, { f: 400, f2: 120 }); },
  chave: () => acorde([523, 659, 784, 1047, 1319, 1568], 0.09, 0.7, 0.08),
  vento: () => { for (let i = 0; i < 5; i++) ruido(4.5, 0.06, { f: 320 + (i % 2) * 140, f2: 460 - (i % 2) * 120, q: 1.6, em: i * 2.8, ataque: 1.6 }); },
};

export function efeito(nome) {
  if (mudo || !ctx || ctx.state !== 'running') return;
  EFEITOS[nome]?.();
}
