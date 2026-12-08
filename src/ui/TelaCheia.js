// Tela cheia + paisagem travada, e o aviso "Gira o celular".
export const ehCelular = () => navigator.maxTouchPoints > 0 && window.matchMedia('(pointer: coarse)').matches;
export const emTelaCheia = () => Boolean(document.fullscreenElement) || window.matchMedia('(display-mode: fullscreen)').matches;

/** Precisa ser chamada dentro de um toque (regra dos navegadores). */
export async function entrarTelaCheia() {
  const alvo = document.getElementById('jogo');
  try {
    if (!emTelaCheia()) await alvo.requestFullscreen({ navigationUI: 'hide' });
    await screen.orientation.lock('landscape');
  } catch { /* aparelho sem suporte: o jogo segue normal */ }
}

export function vigiarOrientacao(mensagem) {
  const aviso = document.getElementById('girar');
  aviso.querySelector('span').textContent = mensagem;
  const conferir = () => {
    const emPe = window.innerHeight > window.innerWidth;
    aviso.classList.toggle('visivel', emPe && ehCelular());
  };
  window.addEventListener('resize', conferir);
  conferir();
}
