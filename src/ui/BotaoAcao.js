import { CORES, LARGURA, ZOOM, texto } from '../config.js';

/** Botão redondo de interação (canto inferior direito). Acende perto de algo interativo. */
export class BotaoAcao {
  constructor(cena, aoTocar) {
    this.g = cena.add.graphics();
    this.letra = texto(cena, 0, -1, 'A', 24, { fontStyle: '600', color: CORES.tinta }).setOrigin(0.5);
    this.corpo = cena.add.container(424, 208, [this.g, this.letra]).setSize(76, 76).setInteractive();
    this.corpo.on('pointerdown', () => { this.corpo.setScale(0.92); aoTocar(); });
    this.corpo.on('pointerup', () => this.corpo.setScale(1));
    this.corpo.on('pointerout', () => this.corpo.setScale(1));
    // Faixa à direita do desenho também vale como botão.
    cena.input.on('pointerdownoutside', (p) => { if (this.corpo.visible && p.x / ZOOM > LARGURA) aoTocar(); });
    this.acender(false);
  }

  acender(sim) {
    if (this.aceso === sim) return;
    this.aceso = sim;
    this.g.clear();
    this.g.fillStyle(CORES.nTinta, 0.6).fillCircle(0, 2, 28);
    this.g.fillStyle(sim ? CORES.nAmarelo : CORES.nCreme, 1).fillCircle(0, 0, 25);
    this.corpo.setAlpha(sim ? 1 : 0.6);
  }

  mostrar(sim) {
    this.corpo.setVisible(sim).setScale(1);
  }
}
