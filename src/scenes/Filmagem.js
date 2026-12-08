import { efeito } from '../audio/som.js';
import { CORES, LARGURA, ALTURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { baterClaquete, filmar, montar } from '../cinema/gestos.js';
import { carregarImagens, imagemDaVirada, imagemDoFim } from '../cinema/planos.js';
import { MiniJogo } from '../minijogo/MiniJogo.js';

const T = TEXTOS.filmagem;
const { clima: CLIMAS, roteiros: ROTEIROS } = TEXTOS.trailer;

/** Dirigir o teaser: escolher o clima, bater a claquete, filmar, escolher a virada e montar. Devolve { clima, virada }. */
export class Filmagem extends MiniJogo {
  constructor() { super('Filmagem'); }

  /** curta: ela já dirigiu um teaser, então só escolhe e assiste. */
  init(dados) {
    super.init(dados);
    this.curta = Boolean(dados.curta);
  }

  create() {
    this.desenharFundo();
    this.preparar('estudio');
    this.dirigir();
  }

  async dirigir() {
    const clima = await this.escolher(T.escolhaClima, Object.entries(CLIMAS).map(([id, nome]) => ({ id, nome, imagem: `tr-clima-${id}` })));
    if (!this.curta) {
      await baterClaquete(this);
      await filmar(this, `tr-clima-${clima}`);
    }
    // As reviravoltas mudam conforme o clima: cada par conta uma história própria.
    const virada = await this.escolher(T.escolhaVirada, Object.entries(ROTEIROS[clima]).map(([id, r]) => ({ id, nome: r.pitch, imagem: imagemDaVirada(clima, id) })));
    await carregarImagens(this, [imagemDoFim(clima, virada)]);
    if (!this.curta) await montar(this, [`tr-clima-${clima}`, imagemDaVirada(clima, virada), imagemDoFim(clima, virada)]);
    await this.revelarTitulo(ROTEIROS[clima][virada].titulo);
    this.avisar(T.pronto);
    await this.esperar(1200);
    this.sair({ clima, virada });
  }

  /** Cortina vermelha e luz de palco. */
  desenharFundo() {
    const f = this.add.graphics();
    for (let x = 0; x < LARGURA; x += 24) {
      f.fillStyle(0x6e1f2c).fillRect(x, 0, 24, ALTURA).fillStyle(0x8e2a38).fillRect(x + 4, 0, 10, ALTURA).fillStyle(0xa63646).fillRect(x + 6, 0, 3, ALTURA);
    }
    f.fillStyle(0x83493a).fillRect(0, ALTURA - 34, LARGURA, 34).fillStyle(0x9c5e48).fillRect(0, ALTURA - 34, LARGURA, 4);
    f.fillStyle(0xfff0c0, 0.12).fillTriangle(60, 0, 80, ALTURA, 340, ALTURA).fillTriangle(420, 0, 140, ALTURA, 400, ALTURA);
  }

  async revelarTitulo(titulo) {
    this.avisar(T.cartaz);
    await this.esperar(900);
    const nome = texto(this, LARGURA / 2, 146, titulo, 44, { fontStyle: '600', color: '#ffd75e', stroke: '#3a3a50', strokeThickness: 9 }).setOrigin(0.5).setDepth(30).setScale(0.2);
    efeito('impacto');
    this.cameras.main.flash(160, 255, 255, 255);
    await this.mover(nome, { scale: 1, duration: 380, ease: 'Back.out' });
    await this.esperar(1500);
    nome.destroy();
  }

  /** Três cartazes lado a lado. opcoes: [{ id, nome, imagem }]. Devolve o id tocado. */
  async escolher(pergunta, opcoes) {
    this.avisar(pergunta);
    const cartazes = [];
    const opcao = await new Promise((ok) => {
      let livre = true;
      opcoes.forEach(({ id, nome, imagem }, i) => {
        const x = 84 + i * 156;
        const fundo = this.add.graphics();
        fundo.fillStyle(CORES.nTinta).fillRoundedRect(-74, -62, 148, 128, 8).fillStyle(CORES.nCreme).fillRoundedRect(-72, -60, 144, 122, 6);
        const foto = this.add.image(0, -18, imagem).setDisplaySize(136, 76);
        const titulo = texto(this, 0, 41, nome, 15, { color: CORES.tinta, fontStyle: '600', align: 'center', wordWrap: { width: 138 } }).setOrigin(0.5);
        const c = this.add.container(x, 420, [fundo, foto, titulo]).setSize(148, 128).setDepth(20).setInteractive({ useHandCursor: true });
        this.tweens.add({ targets: c, y: 154, duration: 380, delay: i * 90, ease: 'Back.out' });
        c.on('pointerup', () => { if (livre) { livre = false; ok({ id, c }); } });
        cartazes.push(c);
      });
    });
    cartazes.filter((c) => c !== opcao.c).forEach((c) => this.tweens.add({ targets: c, y: 420, duration: 260 }));
    this.children.bringToTop(opcao.c);
    await this.mover(opcao.c, { x: LARGURA / 2, scale: 1.25, duration: 320, ease: 'Back.out' });
    await this.esperar(450);
    cartazes.forEach((c) => c.destroy());
    return opcao.id;
  }
}
