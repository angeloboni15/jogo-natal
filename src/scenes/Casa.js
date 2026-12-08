import { ZOOM } from '../config.js';
import { estado, salvar } from '../data/estado.js';
import { LINKS, TEXTOS } from '../data/textos.js';
import { Mapa } from '../mapa/Mapa.js';
import { varal } from '../mapa/cenario.js';
import { COR_DAS_LUZES, DENTRO_DE_CASA, criarHalo, criarLuz } from '../mapa/clima.js';

const T = 16, COL = 12, LIN = 9;          // sala de 12x9 quadradinhos
const X0 = 16, Y0 = 16;                   // margem em volta da sala
const LARG = COL * T, ALT = LIN * T;

// Recortes do Modern Interiors: x, y, largura, altura
const MOVEIS = {
  janela: [68, 390, 40, 28], estante: [160, 1093, 33, 34], lareira: [64, 1088, 32, 39], sofa: [112, 1157, 32, 27], almofada: [200, 1185, 15, 14],
  mesa: [116, 215, 40, 23], tapete: [113, 243, 62, 42], capacho: [180, 286, 25, 19], comoda: [52, 884, 26, 23], abajur: [208, 856, 16, 32],
  planta: [166, 711, 21, 33], quadro: [1, 1129, 15, 17],
};

/** Interior da casa dela. */
export class Casa extends Mapa {
  trilha = ['vila', 0.26];
  passo = 'madeira';

  constructor() { super('Casa'); }

  create() {
    const moveis = this.textures.get('moveis');
    for (const [nome, [x, y, l, a]] of Object.entries(MOVEIS)) if (!moveis.has(nome)) moveis.add(nome, 0, x, y, l, a);
    this.desenharSala();
    this.preparar(LARG + X0 * 2, ALT + Y0 * 2);
    this.paredes();
    this.mobiliar();
    criarLuz(this, this.larg, this.alt, this.luzes, { ambiente: DENTRO_DE_CASA });
    this.porta(X0 + LARG / 2 - 14, Y0 + ALT - 8, 28, 16, 'baixo', () => this.irPara('Vila', 'casa'));
    this.comecar({
      acordar: { x: X0 + 48, y: Y0 + 66, direcao: 'baixo' },
      porta: { x: X0 + LARG / 2, y: Y0 + ALT - 10, direcao: 'cima' },
    }, 'porta', { zoom: Math.round(ZOOM * 1.5), centro: { x: X0 + LARG / 2 - 14, y: Y0 + ALT / 2 } });
  }

  /** Com os três pedaços, a mesa da sala abre o final. Depois, deixa rever a carta. */
  usarMesa() {
    const T = TEXTOS.casa;
    const abrir = async () => {
      await this.jogar('Final');
      estado.marcos.final = true;
      this.brilhoDaMesa?.destroy();
      salvar();
      this.voltar();
    };
    if (estado.marcos.final) this.falar(T.mesaDeNovo, (sim) => { if (sim) abrir(); }, true);
    else if (estado.fragmentos.length >= 3) this.falar(T.mesaPronta, abrir);
    else this.falar(T.mesa);
  }

  desenharSala() {
    const chave = 'chao-Casa';
    if (this.textures.exists(chave)) this.textures.remove(chave);
    const tela = this.textures.createCanvas(chave, LARG + X0 * 2, ALT + Y0 * 2);
    const c = tela.context;
    const fonte = this.textures.get('paredes').getSourceImage();
    const poe = (id, x, y) => c.drawImage(fonte, (id % 17) * T, Math.floor(id / 17) * T, T, T, X0 + x * T, Y0 + y * T, T, T);
    const ret = (cor, x, y, l, a) => { c.fillStyle = cor; c.fillRect(x, y, l, a); };
    const meio = X0 + LARG / 2;
    ret('#3a3a50', X0 - 8, Y0 - 8, LARG + 16, ALT + 16);
    ret('#f8f4f0', X0 - 7, Y0 - 7, LARG + 14, ALT + 14);
    ret('#3a3a50', X0 - 1, Y0 - 1, LARG + 2, ALT + 2);
    for (let x = 0; x < COL; x++) {
      poe(120, x, 0);
      poe(137, x, 1);
      for (let y = 2; y < LIN; y++) poe(y === 2 ? (x ? 233 : 232) : (x ? 250 : 249), x, y);
    }
    // vão da porta, com a claridade da neve entrando
    ret('#3a3a50', meio - 15, Y0 + ALT, 30, 8);
    ret('#dfe8f8', meio - 14, Y0 + ALT, 28, 8);
    tela.refresh();
    this.add.image(0, 0, chave).setOrigin(0).setDepth(-10);
  }

  paredes() {
    this.bloquear(X0 - 8, Y0, LARG + 16, 34);
    this.bloquear(X0 - 8, Y0, 8, ALT + 8);
    this.bloquear(X0 + LARG, Y0, 8, ALT + 8);
    this.bloquear(X0 - 8, Y0 + ALT, LARG + 16, 8);
  }

  /** Móvel com o canto superior esquerdo em x,y (contando da sala). base: altura que bloqueia, a partir de baixo. */
  movel(nome, x, y, { base = 0, textura = 'moveis', fundo } = {}) {
    const img = this.add.image(X0 + x, Y0 + y, textura, textura === 'moveis' ? nome : undefined).setOrigin(0);
    const pe = img.y + img.height;
    img.setDepth(fundo ?? pe);
    if (base) this.bloquear(img.x + 1, pe - base, img.width - 2, base);
    return img;
  }

  conversa(chave, x, y, extra = {}) {
    this.interativo({ x: X0 + x, y: Y0 + y, conversa: TEXTOS.casa[chave], alcance: 24, ...extra });
  }

  mobiliar() {
    this.movel('tapete', 65, 84, { fundo: -7 });
    this.movel('capacho', 84, 124, { fundo: -7 });
    this.movel('janela', 40, 3, { fundo: 1 });
    this.movel('quadro', 154, 8, { fundo: 1 });
    varal(this, X0, Y0 + 1, COL, 2);
    for (let i = 0; i < 8; i++) this.luzes.push({ x: X0 + 12 + i * 24, y: Y0 + 8, raio: 24, forca: 0.6, cor: COR_DAS_LUZES[i % 4], halo: 10 });

    this.movel('cama', 5, 24, { textura: 'cama', base: 34 });
    this.conversa('cama', 20, 60, { altura: 30, alcance: 28 });

    this.movel('estante', 82, 20, { base: 14 });
    this.conversa('estante', 98, 54, { altura: 40, alcance: 18 });

    this.movel('lareira', 118, 14, { base: 12 });
    this.luzes.push({ x: X0 + 134, y: Y0 + 44, raio: 74, forca: 1, cor: 0xffb870, halo: 30 });
    this.conversa('lareira', 134, 54, { altura: 44, alcance: 18 });

    this.apoiar('pinheirinho', X0 + 174, Y0 + 64, { base: [14, 6], anima: true });
    this.luzes.push({ x: X0 + 174, y: Y0 + 46, raio: 48, forca: 0.8, cor: COR_DAS_LUZES[1], halo: 22 });
    this.apoiar('presentes', X0 + 162, Y0 + 70, { quadro: 0, base: [12, 5] });
    this.apoiar('presentes', X0 + 182, Y0 + 72, { quadro: 2, base: [12, 5] });
    this.conversa('arvore', 172, 68, { altura: 44 });

    // Sofá com o lugar do Sheldon marcado: almofada e bilhete.
    const sofa = this.movel('sofa', 80, 62, { base: 14 });
    this.add.image(sofa.x + 8, sofa.y + 13, 'moveis', 'almofada').setDepth(sofa.depth + 0.1).setScale(0.8);
    this.add.image(sofa.x + 18, sofa.y + 15, 'bilhete').setDepth(sofa.depth + 0.1).setScale(0.8);
    this.conversa('sofa', 96, 86, { altura: 34 });

    this.movel('mesa', 76, 99, { base: 12 });
    if (estado.fragmentos.length >= 3 && !estado.marcos.final) {       // a chave está completa: a mesa chama por ela
      const h = criarHalo(this, X0 + 96, Y0 + 106, 52, 0xffd75e).setDepth(9200).setAlpha(0.3);
      this.tweens.add({ targets: h, alpha: 1, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.brilhoDaMesa = h;
    }
    this.conversa('mesa', 96, 120, { altura: 30, alcance: 22, aoInteragir: () => this.usarMesa() });

    const comoda = this.movel('comoda', 4, 78, { base: 13 });
    this.add.image(comoda.x + 13, comoda.y + 8, 'radio').setOrigin(0.5, 1).setDepth(comoda.depth + 0.1);
    this.conversa('radio', 17, 98, {
      altura: 42, perguntar: true,
      depois: (sim) => { if (sim) window.open(LINKS.playlist, '_blank', 'noopener'); },
    });

    this.movel('abajur', 8, 108, { base: 6 });
    this.luzes.push({ x: X0 + 16, y: Y0 + 116, raio: 60, forca: 0.95, halo: 24 });
    const losango = this.add.image(X0 + 16, Y0 + 97, 'losango').setDepth(9100).setScale(0.8);
    this.tweens.add({ targets: losango, y: '-=3', duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    this.movel('planta', 168, 108, { base: 7 });
  }
}
