import { CORES } from '../config.js';
import { alternarMudo, estaMudo } from '../audio/som.js';

/** Alto-falante que liga e desliga o som do jogo. O jogo lembra a escolha. */
export function criarBotaoSom(cena, x, y) {
  const g = cena.add.graphics();
  const desenhar = () => {
    g.clear().fillStyle(CORES.nTinta).fillRoundedRect(-14, -13, 28, 28, 6).fillStyle(CORES.nCreme).fillRoundedRect(-12, -11, 24, 22, 4);
    g.fillStyle(CORES.nTinta).fillRect(-8, -3, 4, 6).fillTriangle(-5, 0, 1, -7, 1, 7);
    if (estaMudo()) g.lineStyle(2, 0xba2d2f).lineBetween(4, -4, 9, 4).lineBetween(9, -4, 4, 4);
    else g.lineStyle(2, CORES.nTinta).beginPath().arc(0, 0, 5, -0.8, 0.8).strokePath().beginPath().arc(0, 0, 9, -0.8, 0.8).strokePath();
  };
  desenhar();
  const botao = cena.add.container(x, y, [g]).setSize(38, 38).setInteractive({ useHandCursor: true });
  botao.on('pointerup', () => { alternarMudo(); desenhar(); });
  return botao;
}
