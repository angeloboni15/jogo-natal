import { LARGURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { acharLetras } from '../academia/gestos.js';
import { MiniJogo } from '../minijogo/MiniJogo.js';

const T = TEXTOS.perspectiva;

/** De cima da mesa: procurar, com uma luz dourada, as letras escondidas nos livros. */
export class Perspectiva extends MiniJogo {
  constructor() { super('Perspectiva'); }

  create() {
    this.preparar('academia', 0.5);
    this.procurar();
  }

  async procurar() {
    this.avisar(T.aviso);
    await acharLetras(this);
    this.faixa.clear();
    this.aviso.setText('');
    const frase = texto(this, LARGURA / 2, 120, T.palavra, 54, { fontStyle: '600', color: '#ffd75e', stroke: '#3a2430', strokeThickness: 11 }).setOrigin(0.5).setDepth(30).setScale(0.4).setAlpha(0);
    await this.mover(frase, { scale: 1, alpha: 1, duration: 500, ease: 'Back.out' });
    const trad = texto(this, LARGURA / 2, 172, T.traducao, 22, { stroke: '#3a2430', strokeThickness: 6 }).setOrigin(0.5).setDepth(30).setAlpha(0);
    await this.mover(trad, { alpha: 1, duration: 600 });
    await this.esperar(1700);
    this.sair();
  }
}
