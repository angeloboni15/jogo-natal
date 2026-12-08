import { efeito } from '../audio/som.js';
import { CORES, texto } from '../config.js';

/** Botão de madeira com texto, centralizado em x,y. */
export function criarBotao(cena, x, y, rotulo, aoTocar, { largura = 150, altura = 30, tamanho = 16 } = {}) {
  const g = cena.add.graphics();
  const desenha = (apertado) => {
    g.clear();
    const dy = apertado ? 2 : 0;
    g.fillStyle(CORES.nTinta).fillRoundedRect(-largura / 2 - 2, -altura / 2 - 2, largura + 4, altura + 6, 6);
    g.fillStyle(0x9c5f3c).fillRoundedRect(-largura / 2, -altura / 2 + 2, largura, altura, 4);
    g.fillStyle(CORES.nCreme).fillRoundedRect(-largura / 2, -altura / 2 + dy, largura, altura - 1, 4);
  };
  desenha(false);
  const t = texto(cena, 0, 0, rotulo, tamanho, { color: CORES.tinta, fontStyle: '600' }).setOrigin(0.5);
  const botao = cena.add.container(x, y, [g, t]).setSize(largura + 8, altura + 12).setInteractive({ useHandCursor: true });
  let apertado = false;                      // só vale se o toque começou no próprio botão
  const solta = () => { apertado = false; desenha(false); t.y = 0; };
  botao.on('pointerdown', () => { apertado = true; desenha(true); t.y = 2; });
  botao.on('pointerout', solta);
  botao.on('pointerup', () => { const valeu = apertado; solta(); if (valeu) { efeito('botao'); aoTocar(); } });
  return botao;
}
