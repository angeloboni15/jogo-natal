import { ZOOM, CORES, LARGURA } from '../config.js';

const RAIO = 30;          // até onde o pino vai
const ZONA_MORTA = 6;
const REPOUSO = { x: 58, y: 208 };

/** Joystick que nasce onde o polegar encostar, na metade esquerda da tela. */
export class Joystick {
  constructor(cena) {
    this.direcao = new Phaser.Math.Vector2();
    this.dedo = null;
    this.ativo = true;

    const base = cena.add.graphics();
    base.fillStyle(CORES.nTinta, 0.35).fillCircle(0, 0, RAIO + 8);
    base.lineStyle(2, CORES.nCreme, 0.7).strokeCircle(0, 0, RAIO + 8);
    this.pino = cena.add.graphics();
    this.pino.fillStyle(CORES.nTinta, 0.6).fillCircle(0, 1, 16);
    this.pino.fillStyle(CORES.nCreme, 0.95).fillCircle(0, 0, 14);
    this.corpo = cena.add.container(REPOUSO.x, REPOUSO.y, [base, this.pino]).setAlpha(0.7);

    const encostou = (p, alvos = []) => {
      if (!this.ativo || this.dedo !== null || alvos.length || p.x / ZOOM > LARGURA * 0.45) return;
      this.dedo = p.id;
      this.corpo.setPosition(Math.max(p.x / ZOOM, 10), Phaser.Math.Clamp(p.y / ZOOM, 40, 240)).setAlpha(1);
      this.mover(p);
    };
    cena.input.on('pointerdown', encostou);
    cena.input.on('pointerdownoutside', encostou);   // faixa ao lado do desenho
    cena.input.on('pointermove', (p) => { if (p.id === this.dedo) this.mover(p); });
    const largou = (p) => { if (p.id === this.dedo) this.soltar(); };
    cena.input.on('pointerup', largou);
    cena.input.on('pointerupoutside', largou);
    cena.game.events.on('blur', this.soltar, this);
    cena.events.once('shutdown', () => cena.game.events.off('blur', this.soltar, this));
  }

  mover(p) {
    const v = new Phaser.Math.Vector2(p.x / ZOOM - this.corpo.x, p.y / ZOOM - this.corpo.y);
    const forca = v.length();
    if (forca > RAIO) v.setLength(RAIO);
    this.pino.setPosition(v.x, v.y);
    if (forca < ZONA_MORTA) this.direcao.set(0, 0);
    else this.direcao.copy(v).normalize();
  }

  soltar() {
    this.dedo = null;
    this.direcao.set(0, 0);
    this.pino.setPosition(0, 0);
    this.corpo.setPosition(REPOUSO.x, REPOUSO.y).setAlpha(0.7);
  }

  mostrar(sim) {
    this.ativo = sim;
    if (!sim) this.soltar();
    this.corpo.setVisible(sim);
  }
}
