import { mostrarCarga } from '../ui/Carga.js';

const MORADORES = ['professor', 'aluno1', 'aluno2', 'aluno3', 'aluno4', 'diretor', 'cinegrafista', 'editora', 'figurinista', 'pizzaiolo', 'trufeira', 'carteiro', 'vovo', 'cantor', 'chocolate', 'doceiro', 'luzes', 'menino', 'vizinho'];

/** Carrega as imagens e cria as animações. */
export class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    mostrarCarga(this);
    this.load.image('vila', 'assets/tiles/inverno/Serene_Village_inverno_16x16.png');
    this.load.spritesheet('ela', 'assets/sprites/protagonista.png', { frameWidth: 16, frameHeight: 24 });
    this.load.spritesheet('hachi', 'assets/sprites/hachi.png', { frameWidth: 20, frameHeight: 15 });
    this.load.spritesheet('slinky', 'assets/sprites/slinky.png', { frameWidth: 22, frameHeight: 16 });
    this.load.spritesheet('doguinho', 'assets/sprites/doguinho.png', { frameWidth: 22, frameHeight: 18 });
    this.load.spritesheet('arvore', 'assets/natal/arvore.png', { frameWidth: 64, frameHeight: 96 });
    this.load.spritesheet('luzinhas', 'assets/natal/luzinhas.png', { frameWidth: 16, frameHeight: 9 });
    this.load.spritesheet('presentes', 'assets/natal/presentes.png', { frameWidth: 16, frameHeight: 16 });
    for (const n of ['guirlanda', 'poste', 'hb20', 'barraca_chocolate', 'barraca_doces', 'bengala', 'boneco', 'banco', 'nota', 'bilhete']) {
      this.load.image(n, `assets/natal/${n}.png`);
    }
    for (const [n, frameWidth, frameHeight] of [['pinheirinho', 24, 38], ['luzes_arvore', 32, 48], ['lampadinhas', 8, 12],
      ['rena', 24, 24], ['arco', 64, 56], ['toldos', 20, 10]]) {
      this.load.spritesheet(n, `assets/natal/${n}.png`, { frameWidth, frameHeight });
    }
    for (const n of [...MORADORES, 'capuz', 'carteiro_anda']) this.load.spritesheet(n, `assets/sprites/${n}.png`, { frameWidth: 16, frameHeight: 24 });
    for (const n of ['cama', 'radio', 'losango']) this.load.image(n, `assets/casa/${n}.png`);
    // Academia e caverna
    this.load.image('academia-sala', 'assets/academia/sala.png');
    this.load.image('academia-caverna', 'assets/academia/caverna.png');
    for (const n of ['mesa_professor', 'carteira', 'globo']) this.load.image(n, `assets/academia/${n}.png`);
    this.load.image('chama-solta', 'assets/academia/chama.png');
    this.load.spritesheet('estantes', 'assets/academia/estantes.png', { frameWidth: 60, frameHeight: 70 });
    this.load.spritesheet('pedestal', 'assets/academia/pedestal.png', { frameWidth: 40, frameHeight: 40 });
    this.load.spritesheet('vela', 'assets/academia/vela.png', { frameWidth: 12, frameHeight: 24 });
    // Mundo do Cinema
    this.load.image('estudio-fundo', 'assets/estudio/fundo.png');
    for (const n of ['refletor', 'cadeira', 'claquete_pe', 'arvore_papelao', 'casa_papelao', 'biscoitos', 'arara', 'caixas', 'lanche', 'claquete_base', 'claquete_braco']) {
      this.load.image(n, `assets/estudio/${n}.png`);
    }
    for (const [n, frameWidth, frameHeight] of [['camera', 34, 52], ['ilha', 72, 48], ['tesoura', 36, 44]]) {
      this.load.spritesheet(n, `assets/estudio/${n}.png`, { frameWidth, frameHeight });
    }
    // Mundo do Maracujá, cozinha e chave
    this.load.image('pomar', 'assets/tiles/maracuja/Serene_Village_maracuja_16x16.png');
    for (const n of ['frutas', 'retorcida', 'mesa_piquenique', 'flor', 'arbusto', 'barraca_trufas']) this.load.image(n, `assets/pomar/${n}.png`);
    for (const [n, frameWidth, frameHeight] of [['gigante', 120, 100], ['geiser', 32, 48], ['forno', 56, 58], ['fonte', 56, 52], ['abelha', 9, 7]]) {
      this.load.spritesheet(n, `assets/pomar/${n}.png`, { frameWidth, frameHeight });
    }
    for (const n of ['maracuja', 'massa', 'cobertura', 'agua', 'acucar', 'rolo', 'maracuja_inteiro', 'maracuja_meio']) this.load.image(`item-${n}`, `assets/itens/${n}.png`);
    for (const [n, frameWidth, frameHeight] of [['colher', 34, 34], ['pizza', 80, 72], ['copo', 36, 56], ['chave', 66, 28]]) {
      this.load.spritesheet(n, `assets/itens/${n}.png`, { frameWidth, frameHeight });
    }
    this.load.image('moveis', 'assets/tiles/modern-interiors/Interiors_free/16x16/Interiors_free_16x16.png');
    this.load.image('paredes', 'assets/tiles/modern-interiors/Interiors_free/16x16/Room_Builder_free_16x16.png');
  }

  create() {
    // Ela, o cara de capuz e o Carteiro: cada linha da imagem é uma direção (parada, passo, passo).
    ['baixo', 'esquerda', 'direita', 'cima'].forEach((dir, linha) => {
      const i = linha * 3;
      for (const quem of ['ela', 'capuz', 'carteiro_anda']) {
        this.anims.create({ key: `${quem}-parada-${dir}`, frames: [{ key: quem, frame: i }] });
        this.anims.create({
          key: `${quem}-anda-${dir}`, frameRate: 7, repeat: -1,
          frames: [i + 1, i, i + 2, i].map((frame) => ({ key: quem, frame })),
        });
      }
    });
    ['hachi', 'slinky', 'doguinho', 'arvore', 'luzinhas', 'pinheirinho', 'luzes_arvore', 'rena', 'arco', ...MORADORES].forEach((key) => {
      this.anims.create({ key, frames: this.anims.generateFrameNumbers(key), frameRate: 2, repeat: -1 });
    });
    for (const [key, frameRate] of [['camera', 2], ['ilha', 2], ['gigante', 7], ['geiser', 6], ['forno', 7], ['fonte', 6], ['abelha', 14]]) {
      this.anims.create({ key, frames: this.anims.generateFrameNumbers(key), frameRate, repeat: -1 });
    }
    this.anims.create({ key: 'vela', frames: this.anims.generateFrameNumbers('vela', { start: 1, end: 2 }), frameRate: 5, repeat: -1 });
    this.scene.start('Titulo');
  }
}
