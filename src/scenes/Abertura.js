import { efeito, musica } from '../audio/som.js';
import { LARGURA, ALTURA, ZOOM, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { MAPA_VILA } from '../data/mapaVila.js';
import { NOITE, Neve } from '../mapa/clima.js';
import { Vila } from './Vila.js';

const PASSO = 58;        // velocidade do cara de capuz (pixels por segundo)
const CENTRO_X = 372;

/** Cutscene: noite nevada, o cara de capuz deixa o bilhete na porta e some na neve. */
export class Abertura extends Vila {
  constructor() { super('Abertura'); }

  create() {
    this.montar(NOITE);
    this.nevasca = new Neve(this, 120);
    this.cameras.main.setZoom(ZOOM).setBounds(0, 0, this.larg, this.alt).centerOn(CENTRO_X, this.alt).fadeIn(1400, 10, 12, 30);
    const v = { x: CENTRO_X - LARGURA / 2, y: this.alt - ALTURA };

    // Faixas de cinema e aviso de pular.
    for (const y of [v.y, v.y + ALTURA - 20]) this.add.rectangle(v.x, y, LARGURA, 20, 0x0a0c1e).setOrigin(0).setDepth(9900);
    const pular = texto(this, v.x + LARGURA - 12, v.y + ALTURA - 10, TEXTOS.abertura.pular, 12).setOrigin(1, 0.5).setDepth(9901).setAlpha(0);
    this.tweens.add({ targets: pular, alpha: 0.8, delay: 1500, duration: 600 });
    this.time.delayedCall(900, () => {
      this.input.once('pointerdown', () => this.terminar());
      this.input.once('pointerdownoutside', () => this.terminar());
      this.input.keyboard.once('keydown-SPACE', () => this.terminar());
    });

    this.capuz = this.add.sprite(290, 206, 'capuz').setOrigin(0.5, 1);
    this.sombraDele = this.add.ellipse(290, 205, 12, 5, 0x1c1e3a, 0.4).setDepth(-5);
    this.pegada = 0;
    musica('vila', { volume: 0.14 });
    efeito('vento');
    this.encenar();
  }

  async encenar() {
    const { x, y } = MAPA_VILA.casaDela;
    const porta = { x: x + 40, y: y + 64 };
    await this.esperar(600);
    await this.andar(312, 260, 'baixo');
    await this.andar(312, 396, 'baixo');
    await this.andar(porta.x, 396, 'direita');
    await this.andar(porta.x, porta.y, 'cima');
    await this.esperar(700);
    const [papel, brilho] = this.desenharBilhete();
    efeito('acerto');
    papel.setScale(0.2);
    brilho.setScale(0.1);
    this.tweens.add({ targets: papel, scale: 1, duration: 450, ease: 'Back.out' });
    this.tweens.add({ targets: brilho, scale: 0.6, duration: 700 });
    await this.esperar(1300);
    await this.andar(porta.x, 396, 'baixo');
    await this.esperar(350);
    this.tweens.add({ targets: [this.capuz, this.sombraDele], alpha: 0, duration: 1700, delay: 200 });
    await this.andar(312, 396, 'esquerda');
    await this.esperar(900);
    this.terminar();
  }

  esperar(ms) { return new Promise((ok) => { this.time.delayedCall(ms, ok); }); }

  andar(x, y, direcao) {
    const c = this.capuz;
    c.play(`capuz-anda-${direcao}`, true);
    const duration = (Phaser.Math.Distance.Between(c.x, c.y, x, y) / PASSO) * 1000;
    return new Promise((ok) => {
      this.tweens.add({ targets: c, x, y, duration, onComplete: () => { c.play(`capuz-parada-${direcao}`); ok(); } });
    });
  }

  terminar() {
    if (this.saindo) return;
    this.saindo = true;
    this.cameras.main.fadeOut(900, 10, 12, 30);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Casa', { entrada: 'acordar' }));
  }

  update(tempo, delta) {
    this.neve.update(tempo, delta);
    this.nevasca.update(tempo, delta);
    const c = this.capuz;
    c.setDepth(c.y);
    this.sombraDele.setPosition(c.x, c.y - 1);
    // Pegadas que somem devagar.
    const passo = Math.floor((c.x + c.y) / 7);
    if (passo !== this.pegada) {
      this.pegada = passo;
      const p = this.add.ellipse(c.x + (passo % 2 ? 3 : -3), c.y - 1, 3, 2, 0x3a3a50, 0.45).setAlpha(c.alpha).setDepth(-6);
      this.tweens.add({ targets: p, alpha: 0, delay: 2500, duration: 2500, onComplete: () => p.destroy() });
    }
  }
}
