// Jogo como aplicativo: botão de instalar, funcionamento sem internet e atualização.
import { LARGURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { criarBotao } from './Botao.js';
import { ehCelular } from './TelaCheia.js';

export const instalado = () => ['fullscreen', 'standalone'].some((m) => window.matchMedia(`(display-mode: ${m})`).matches);

/** Liga o modo sem internet. No computador de teste fica desligado, para a prévia mostrar sempre a versão nova. */
export async function ligarOffline(estaNoTitulo) {
  const teste = location.hostname === 'localhost' && !location.search.includes('offline');
  if (!('serviceWorker' in navigator) || teste) return;
  try {
    const tinha = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      // Chegou versão nova: só recarrega na tela de título, nunca no meio do jogo.
      if (tinha && estaNoTitulo()) location.reload();
    });
    await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    const r = await navigator.serviceWorker.ready;
    setTimeout(() => r.active?.postMessage('guardar-tudo'), 6000);
  } catch { /* navegador sem suporte: o jogo segue normal, só precisa de internet */ }
}

/** Na tela de título: botão "Instalar jogo" ou, se o navegador não oferecer, a instrução. */
export function oferecerInstalacao(cena) {
  if (instalado()) return;
  let peca = null;
  const mostrarBotao = () => {
    if (!window.pedidoDeInstalacao || !cena.scene.isActive()) return;
    peca?.destroy();
    peca = criarBotao(cena, 78, 22, TEXTOS.titulo.instalar, async () => {
      const pedido = window.pedidoDeInstalacao;
      window.pedidoDeInstalacao = null;
      peca.destroy();
      peca = null;
      await pedido.prompt();
    }, { largura: 124, altura: 24, tamanho: 14 }).setDepth(9900);
  };
  window.addEventListener('pode-instalar', mostrarBotao);
  cena.events.once('shutdown', () => window.removeEventListener('pode-instalar', mostrarBotao));
  mostrarBotao();
  cena.time.delayedCall(5000, () => {
    if (peca || !ehCelular() || window.pedidoDeInstalacao) return;
    peca = texto(cena, 12, 12, TEXTOS.titulo.comoInstalar, 12, { stroke: '#3a3a50', strokeThickness: 4, wordWrap: { width: LARGURA * 0.36 } }).setDepth(9900);
  });
}
