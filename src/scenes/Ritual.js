import { efeito } from '../audio/som.js';
import { LARGURA, ALTURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { acenderVelas, rasgarPaginas } from '../academia/gestos.js';
import { MiniJogo } from '../minijogo/MiniJogo.js';
import { pedirTexto } from '../ui/CaixaDeTexto.js';

const T = TEXTOS.ritual;

/** Na caverna: rasgar o manual, acender as velas e escrever o próprio verso. Devolve { verso } (ou null, se ela pular). */
export class Ritual extends MiniJogo {
  constructor() { super('Ritual'); }

  create() {
    const g = this.add.graphics();
    for (let y = 0; y < 18; y++) {                      // parede de pedra
      for (let x = 0; x < 25; x++) {
        const k = (x * 13 + y * 29 + x * y) % 7;
        g.fillStyle([0x2c2438, 0x332a40, 0x2c2438, 0x3d3249, 0x30273c, 0x2c2438, 0x372d45][k]).fillRect(x * 20 - (y % 2) * 10, y * 15, 19, 14);
      }
    }
    g.fillStyle(0x1c1626).fillRect(0, ALTURA - 34, LARGURA, 34);
    this.preparar('academia', 0.38);
    this.celebrar();
  }

  async celebrar() {
    await rasgarPaginas(this);
    const { poema } = await acenderVelas(this);
    await this.esperar(1800);
    this.avisar(T.pergunta);
    this.tweens.add({ targets: poema, alpha: 0.28, duration: 500 });
    const verso = await pedirTexto(this, { max: 120, guardar: T.guardar, pular: T.pular, dica: T.dica });
    if (verso) await this.gravar(verso, poema);
    this.sair({ verso });
  }

  /** O verso dela toma o lugar do poema, letra por letra. */
  async gravar(verso, poema) {
    this.faixa.clear();
    this.aviso.setText('');
    await this.mover(poema, { alpha: 0, duration: 500 });
    const t = texto(this, LARGURA / 2, 112, '', 24, { fontStyle: '600', color: '#ffe27a', align: 'center', lineSpacing: 4, wordWrap: { width: 400 } }).setOrigin(0.5).setDepth(30);
    const linhas = t.getWrappedText(verso).map((l) => l.trim()).join('\n');
    const letras = Array.from(linhas);                  // emoji conta como uma letra só
    for (let i = 1; i <= letras.length; i++) {
      t.setText(letras.slice(0, i).join(''));
      if (i % 3 === 1) efeito('fala');
      await this.esperar(45);
    }
    efeito('chave');
    this.cameras.main.flash(400, 255, 220, 140);
    await this.esperar(2600);
  }
}
