import { CORES, LARGURA, ALTURA, cameraFixa } from '../config.js';

/** Carrega as imagens, com uma barrinha de progresso, e cria as animações. */
export class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    cameraFixa(this);
    const barra = this.add.graphics();
    this.load.on('progress', (p) => {
      barra.clear();
      barra.lineStyle(2, CORES.nCreme).strokeRoundedRect(LARGURA / 2 - 72, ALTURA / 2 - 7, 144, 14, 5);
      barra.fillStyle(CORES.nVermelho).fillRect(LARGURA / 2 - 68, ALTURA / 2 - 3, 136 * p, 6);
    });

    this.load.image('vila', 'assets/tiles/inverno/Serene_Village_inverno_16x16.png');
    this.load.spritesheet('ela', 'assets/sprites/protagonista.png', { frameWidth: 16, frameHeight: 24 });
    this.load.spritesheet('hachi', 'assets/sprites/hachi.png', { frameWidth: 20, frameHeight: 15 });
    this.load.spritesheet('slinky', 'assets/sprites/slinky.png', { frameWidth: 22, frameHeight: 16 });
    this.load.spritesheet('doguinho', 'assets/sprites/doguinho.png', { frameWidth: 22, frameHeight: 18 });
    this.load.spritesheet('arvore', 'assets/natal/arvore.png', { frameWidth: 64, frameHeight: 96 });
    this.load.spritesheet('luzinhas', 'assets/natal/luzinhas.png', { frameWidth: 16, frameHeight: 9 });
    this.load.spritesheet('presentes', 'assets/natal/presentes.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('guirlanda', 'assets/natal/guirlanda.png');
    this.load.image('poste', 'assets/natal/poste.png');
  }

  create() {
    // Ela: cada linha da imagem é uma direção (parada, passo, passo).
    ['baixo', 'esquerda', 'direita', 'cima'].forEach((dir, linha) => {
      const i = linha * 3;
      this.anims.create({ key: `ela-parada-${dir}`, frames: [{ key: 'ela', frame: i }] });
      this.anims.create({
        key: `ela-anda-${dir}`, frameRate: 7, repeat: -1,
        frames: [i + 1, i, i + 2, i].map((frame) => ({ key: 'ela', frame })),
      });
    });
    ['hachi', 'slinky', 'doguinho', 'arvore', 'luzinhas'].forEach((key) => {
      this.anims.create({ key, frames: this.anims.generateFrameNumbers(key), frameRate: 2, repeat: -1 });
    });
    this.scene.start('Titulo');
  }
}
