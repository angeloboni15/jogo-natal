import { TEXTOS } from '../data/textos.js';
import { LARGURA } from '../config.js';
import { criarBotao } from './Botao.js';

/** Botões [Sim] [Não] ao lado do balão de fala. */
export class Escolha {
  constructor(cena) { this.cena = cena; }

  abrir(emCima, aoEscolher) {
    const y = emCima ? 122 : 150;
    const escolher = (sim) => () => { this.fechar(); aoEscolher(sim); };
    this.botoes = [
      criarBotao(this.cena, LARGURA - 168, y, TEXTOS.titulo.sim, escolher(true), { largura: 84 }),
      criarBotao(this.cena, LARGURA - 68, y, TEXTOS.titulo.nao, escolher(false), { largura: 84 }),
    ];
    this.botoes.forEach((b) => b.setDepth(60));
  }

  get aberta() { return Boolean(this.botoes); }

  fechar() {
    this.botoes?.forEach((b) => b.destroy());
    this.botoes = null;
  }
}
