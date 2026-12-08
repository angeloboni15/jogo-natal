// Caixa para ela escrever, com o teclado do celular. Fica por cima do jogo, em HTML.

/** Devolve o texto escrito, ou null se ela pular. */
export function pedirTexto(cena, { max, guardar, pular, dica }) {
  const caixa = document.createElement('div');
  caixa.className = 'caixa-de-texto';
  const campo = document.createElement('textarea');
  campo.maxLength = max;
  campo.rows = 2;
  campo.placeholder = dica;
  campo.setAttribute('enterkeyhint', 'done');
  campo.setAttribute('aria-label', dica);
  const conta = document.createElement('span');
  const botao = (rotulo) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = rotulo; return b; };
  const bPular = botao(pular), bGuardar = botao(guardar);
  const linha = document.createElement('div');
  linha.append(conta, bPular, bGuardar);
  caixa.append(campo, linha);

  // O jogo não pode "roubar" os toques e as teclas enquanto ela escreve.
  for (const e of ['touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'keydown', 'keyup']) {
    caixa.addEventListener(e, (ev) => ev.stopPropagation());
  }
  cena.input.keyboard.disableGlobalCapture();
  document.getElementById('jogo').append(caixa);

  return new Promise((ok) => {
    const fim = (valor) => {
      cena.events.off('shutdown', cancelar);
      cena.input?.keyboard?.enableGlobalCapture();
      caixa.remove();
      ok(valor);
    };
    const cancelar = () => fim(null);
    const limpo = () => campo.value.replace(/\s+/g, ' ').trim();
    const atualizar = () => { conta.textContent = `${campo.value.length}/${max}`; bGuardar.disabled = !limpo(); };
    campo.addEventListener('input', atualizar);
    campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); campo.blur(); } });
    bGuardar.addEventListener('click', () => { if (limpo()) fim(limpo()); });
    bPular.addEventListener('click', () => fim(null));
    cena.events.once('shutdown', cancelar);
    atualizar();
  });
}
