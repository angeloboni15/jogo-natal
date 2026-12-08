import { efeito } from '../audio/som.js';
import { CORES, LARGURA, ALTURA, texto } from '../config.js';
import { Escolha } from './Escolha.js';

const CAIXA = { x: 20, y: 184, l: LARGURA - 40, a: 74 };
const LINHAS = 3;
const MS_POR_LETRA = 24;

/** Balão de fala: o texto aparece letra por letra; tocar completa a frase ou avança. */
export class Dialogo {
  constructor(cena) {
    this.cena = cena;
    this.aberto = false;
    this.escolha = new Escolha(cena);
    const g = cena.add.graphics();
    g.fillStyle(CORES.nTinta).fillRoundedRect(CAIXA.x - 3, CAIXA.y - 3, CAIXA.l + 6, CAIXA.a + 8, 8);
    g.fillStyle(CORES.nMadeira).fillRoundedRect(CAIXA.x, CAIXA.y, CAIXA.l, CAIXA.a, 6);
    g.fillStyle(CORES.nCreme).fillRoundedRect(CAIXA.x + 3, CAIXA.y + 3, CAIXA.l - 6, CAIXA.a - 6, 4);
    this.placa = cena.add.graphics();
    this.nome = texto(cena, CAIXA.x + 22, CAIXA.y - 5, '', 14, { fontStyle: '600' }).setOrigin(0, 0.5);
    this.fala = texto(cena, CAIXA.x + 16, CAIXA.y + 13, '', 15, {
      color: CORES.tinta, lineSpacing: 1, wordWrap: { width: CAIXA.l - 46 },
    });
    this.seta = cena.add.triangle(CAIXA.x + CAIXA.l - 18, CAIXA.y + CAIXA.a - 18, 0, 0, 10, 0, 5, 6, 0xba2d2f);
    cena.tweens.add({ targets: this.seta, y: '+=3', duration: 400, yoyo: true, repeat: -1 });
    // Tocar em qualquer lugar avança (inclusive no balão).
    this.area = cena.add.zone(0, 0, LARGURA, ALTURA).setOrigin(0).setInteractive();
    this.area.on('pointerdown', () => this.avancar());
    this.corpo = cena.add.container(0, 0, [this.area, g, this.placa, this.nome, this.fala, this.seta]).setDepth(50).setVisible(false);
  }

  /**
   * emCima: mostra o balão no alto da tela, para não cobrir quem está embaixo.
   * perguntar: no fim mostra [Sim] [Não], e aoTerminar recebe true ou false.
   */
  abrir({ nome, falas }, aoTerminar, { emCima = false, perguntar = false } = {}) {
    this.emCima = emCima;
    this.perguntar = perguntar;
    this.corpo.y = emCima ? 24 - CAIXA.y : 0;
    this.area.y = -this.corpo.y;
    this.aoTerminar = aoTerminar;
    this.paginas = [];
    for (const f of falas) {
      const linhas = this.fala.getWrappedText(f);
      for (let i = 0; i < linhas.length; i += LINHAS) this.paginas.push(linhas.slice(i, i + LINHAS).join('\n'));
    }
    this.nome.setText(nome || '');
    this.placa.clear();
    if (nome) {
      const l = this.nome.width + 20;
      this.placa.fillStyle(CORES.nTinta).fillRoundedRect(CAIXA.x + 10, CAIXA.y - 17, l + 4, 24, 6);
      this.placa.fillStyle(0xba2d2f).fillRoundedRect(CAIXA.x + 12, CAIXA.y - 15, l, 20, 4);
    }
    this.aberto = true;
    this.corpo.setVisible(true);
    this.mostrarPagina(0);
  }

  mostrarPagina(n) {
    this.pagina = n;
    this.letras = 0;
    this.fala.setText('');
    this.seta.setVisible(false);
    this.relogio?.remove();
    this.relogio = this.cena.time.addEvent({
      delay: MS_POR_LETRA, loop: true,
      callback: () => {
        this.letras += 1;
        if (this.letras % 3 === 1) efeito('fala');
        this.fala.setText(this.paginas[n].slice(0, this.letras));
        if (this.letras >= this.paginas[n].length) this.completar();
      },
    });
  }

  completar() {
    this.relogio?.remove();
    this.relogio = null;
    this.fala.setText(this.paginas[this.pagina]);
    const ultima = this.pagina + 1 === this.paginas.length;
    this.seta.setVisible(!(ultima && this.perguntar));
    if (ultima && this.perguntar) this.escolha.abrir(this.emCima, (sim) => this.fechar(sim));
  }

  avancar() {
    if (!this.aberto || this.escolha.aberta) return;
    if (this.relogio) this.completar();
    else if (this.pagina + 1 < this.paginas.length) this.mostrarPagina(this.pagina + 1);
    else this.fechar();
  }

  fechar(resposta) {
    this.aberto = false;
    this.corpo.setVisible(false);
    this.aoTerminar?.(resposta);
  }
}
