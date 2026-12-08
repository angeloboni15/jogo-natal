import { musica } from '../audio/som.js';
import { LARGURA, ALTURA, CORES, cameraFixa, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { estado, temSave, recomecar } from '../data/estado.js';
import { criarBotao } from '../ui/Botao.js';
import { criarBotaoSom } from '../ui/BotaoSom.js';
import { oferecerInstalacao } from '../ui/Instalar.js';
import { ehCelular, entrarTelaCheia } from '../ui/TelaCheia.js';
import { PECAS, registrarPecas, desenharChao, enfeitarCasa } from '../mapa/cenario.js';
import { COR_DAS_LUZES, criarLuz, Neve } from '../mapa/clima.js';

const HORIZONTE = 176;

export class Titulo extends Phaser.Scene {
  constructor() { super('Titulo'); }

  create() {
    cameraFixa(this);
    this.saindo = false;
    this.montarFundo();
    this.neve = new Neve(this, 110);

    const estilo = { fontStyle: '600', stroke: CORES.tinta, strokeThickness: 6 };
    texto(this, LARGURA / 2, 34, TEXTOS.jogo.tituloLinha1, 30, estilo).setOrigin(0.5).setDepth(9700);
    texto(this, LARGURA / 2, 68, TEXTOS.jogo.tituloLinha2, 46, { ...estilo, color: '#ffd75e', strokeThickness: 8 }).setOrigin(0.5).setDepth(9701);

    musica('vila', { volume: 0.5 });
    if (temSave()) this.menuComSave();
    else this.menuNovo();
    criarBotaoSom(this, LARGURA - 24, 22).setDepth(9900);
    oferecerInstalacao(this);
    this.cameras.main.fadeIn(400, 35, 38, 74);
  }

  montarFundo() {
    registrarPecas(this);
    const ceu = this.add.graphics().setDepth(-20);
    [0x2d3166, 0x3a3f7a, 0x4b518f, 0x6067a6, 0x7a80ba].forEach((c, i) => ceu.fillStyle(c).fillRect(0, i * 36, LARGURA, 37));
    for (let i = 0; i < 40; i++) this.add.rectangle((i * 97) % LARGURA, (i * 53) % 120, 1, 1, 0xffffff, 0.8).setDepth(-19);
    desenharChao(this, 'chao-titulo', Array(7).fill('.'.repeat(30))).setPosition(0, HORIZONTE);
    for (let i = -1; i < 16; i++) this.add.image(i * 31, HORIZONTE + 8 - (i % 2 ? 0 : 5), 'vila', `arvore${1 + ((i + 4) * 3) % 4}`).setOrigin(0, 1).setDepth(0);

    const luzes = [];
    for (const [nome, x, y] of [['casaVermelha', 34, 138], ['casaAzul', 366, 138]]) {
      this.add.image(x, y, 'vila', nome).setOrigin(0).setDepth(y + PECAS[nome].a);
      enfeitarCasa(this, nome, x, y);
      luzes.push({ x: x + 40, y: y + 44, raio: 84, forca: 0.9, halo: 28 });
    }
    for (const x of [142, 338]) {
      this.add.image(x, 206, 'poste').setOrigin(0.5, 1).setDepth(206);
      luzes.push({ x, y: 175, raio: 66, forca: 0.95, halo: 24 });
    }
    this.add.sprite(LARGURA / 2, 208, 'arvore').setOrigin(0.5, 1).setDepth(208).play('arvore');
    luzes.push({ x: LARGURA / 2, y: 166, raio: 105, forca: 1, halo: 48 });
    this.add.sprite(168, 226, 'hachi').setOrigin(0.5, 1).setDepth(226).play('hachi');   // os outros dois são surpresa de cada mundo
    for (const [x, y] of [[20, 226], [128, 222], [352, 222], [458, 226]]) {
      this.add.sprite(x, y, 'pinheirinho').setOrigin(0.5, 1).setDepth(y).play('pinheirinho');
      luzes.push({ x, y: y - 18, raio: 40, forca: 0.7, cor: COR_DAS_LUZES[(x + y) % 4], halo: 20 });
    }
    this.add.image(194, 227, 'ela', 0).setOrigin(0.5, 1).setDepth(227);
    [[216, 0], [264, 2]].forEach(([x, q]) => this.add.image(x, 212, 'presentes', q).setOrigin(0.5, 1).setDepth(212));
    criarLuz(this, LARGURA, ALTURA, luzes);
  }

  grupo(...itens) {
    this.itens?.forEach((i) => i.destroy());
    this.itens = itens.map((i) => i.setDepth(9800));
  }

  menuNovo() {
    const t = texto(this, LARGURA / 2, 248, TEXTOS.titulo.tocar, 20, { fontStyle: '600', stroke: CORES.tinta, strokeThickness: 5 }).setOrigin(0.5);
    this.tweens.add({ targets: t, alpha: 0.35, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const area = this.add.zone(0, 0, LARGURA, ALTURA).setOrigin(0).setInteractive({ useHandCursor: true });
    area.on('pointerup', () => this.comecar());
    this.grupo(area, t);
  }

  menuComSave() {
    this.grupo(
      criarBotao(this, LARGURA / 2 - 80, 247, TEXTOS.titulo.continuar, () => this.comecar()),
      criarBotao(this, LARGURA / 2 + 80, 247, TEXTOS.titulo.recomecar, () => this.confirmar()),
    );
  }

  confirmar() {
    this.grupo(
      this.add.rectangle(0, 0, LARGURA, ALTURA, 0x23264a, 0.75).setOrigin(0).setInteractive(),
      texto(this, LARGURA / 2, 120, TEXTOS.titulo.confirmar, 18, { fontStyle: '600' }).setOrigin(0.5),
      criarBotao(this, LARGURA / 2 - 60, 165, TEXTOS.titulo.sim, () => { recomecar(); this.comecar(); }, { largura: 90 }),
      criarBotao(this, LARGURA / 2 + 60, 165, TEXTOS.titulo.nao, () => this.menuComSave(), { largura: 90 }),
    );
  }

  comecar() {
    if (this.saindo) return;
    this.saindo = true;
    if (ehCelular()) entrarTelaCheia();
    const destino = temSave() ? estado.cena : 'Abertura';
    if (!temSave()) recomecar();
    this.cameras.main.fadeOut(350, 35, 38, 74);
    // O {} limpa a entrada da visita anterior; sem ele, "Continuar" não volta ao ponto salvo.
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(destino, {}));
  }

  update(tempo, delta) { this.neve.update(tempo, delta); }
}
