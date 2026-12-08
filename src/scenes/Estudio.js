import { TEXTOS } from '../data/textos.js';
import { estado, salvar } from '../data/estado.js';
import { Mapa } from '../mapa/Mapa.js';
import { pedirImagens } from '../cinema/planos.js';
import { varal } from '../mapa/cenario.js';
import { COR_DAS_LUZES, ESTUDIO, criarLuz } from '../mapa/clima.js';
import { mostrarCarga } from '../ui/Carga.js';

const T = TEXTOS.estudio;
const L = 512, A = 320;
const PORTA = { x: 256, larg: 36 };
const CADEIRA = { x: 262, y: 240 };

/** Mundo do Cinema: dirigir o teaser do filme de Natal e ganhar um pedaço da chave. */
export class Estudio extends Mapa {
  trilha = ['estudio', 0.5];
  passo = 'madeira';

  constructor() { super('Estudio'); }

  /** As ilustrações do trailer são grandes, então só carregam quando ela chega aqui. */
  preload() {
    if (pedirImagens(this)) mostrarCarga(this);
  }

  create() {
    this.add.image(0, 0, 'estudio-fundo').setOrigin(0).setDepth(-10);
    this.preparar(L, A);
    this.paredes();
    this.montarPalco();
    this.montarEquipamentos();
    this.montarEquipe();
    criarLuz(this, L, A, this.luzes, { ambiente: ESTUDIO });

    this.porta(PORTA.x - PORTA.larg / 2, A - 14, PORTA.larg, 16, 'baixo', () => this.irPara('Vila', 'norte'));
    this.comecar({ sul: { x: PORTA.x, y: A - 20, direcao: 'cima' } }, 'sul');
  }

  get terminou() { return estado.fragmentos.includes('cinema'); }

  paredes() {
    this.bloquear(0, 0, L, 72);
    this.bloquear(160, 60, 192, 36);                    // telão pintado
    this.bloquear(0, 0, 9, A);
    this.bloquear(L - 9, 0, 9, A);
    this.bloquear(0, A - 10, PORTA.x - PORTA.larg / 2 - 2, 10);
    this.bloquear(PORTA.x + PORTA.larg / 2 + 2, A - 10, L, 10);
    // luzinhas na parede, dos dois lados do telão
    for (const [x, n] of [[12, 7], [388, 7]]) {
      varal(this, x, 3, n, 2);
      for (let i = 0; i < n; i += 2) this.luzes.push({ x: x + 14 + i * 16, y: 10, raio: 30, forca: 0.6, cor: COR_DAS_LUZES[(i / 2) % 4], halo: 12 });
    }
  }

  montarPalco() {
    this.apoiar('arvore_papelao', 200, 130, { base: [34, 6] });
    this.apoiar('casa_papelao', 318, 122, { base: [44, 6] });
    this.apoiar('biscoitos', 260, 114, { base: [44, 5] });
    this.interativo({ x: 200, y: 130, altura: 92, conversa: T.arvore });
    this.apoiar('doguinho', 256, 150, { base: [17, 6], anima: true });
    this.interativo({ x: 256, y: 150, altura: 28, conversa: TEXTOS.cachorros.doguinho });

    // Refletores com o facho de luz apontado para o palco.
    for (const [x, lado] of [[134, 1], [378, -1]]) {
      const y = 156;
      this.apoiar('refletor', x, y, { base: [16, 6] });
      const facho = this.add.graphics().setDepth(9050).setBlendMode(Phaser.BlendModes.ADD);
      facho.fillStyle(0xffe2a0, 0.13).fillTriangle(x + lado * 8, y - 47, 256 - lado * 10, 100, 256 + lado * 50, 158);
      this.tweens.add({ targets: facho, alpha: 0.65, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.luzes.push({ x, y: y - 46, raio: 46, forca: 1, halo: 20 });
    }
    this.luzes.push({ x: 256, y: 122, raio: 150, forca: 1, halo: 10 });
  }

  montarEquipamentos() {
    for (const x of [196, 314]) this.apoiar('camera', x, 204, { base: [22, 6] }).play('camera');
    this.apoiar('ilha', 440, 126, { base: [68, 18] }).play('ilha');
    this.luzes.push({ x: 440, y: 92, raio: 54, forca: 0.9, cor: 0xb8dcff, halo: 24 });
    this.apoiar('arara', 64, 122, { base: [52, 8] });
    this.apoiar('claquete_pe', 60, 206, { base: [30, 6] });
    this.interativo({ x: 60, y: 206, altura: 46, conversa: T.claquete });
    this.apoiar('lanche', 122, 280, { base: [48, 12] });
    this.interativo({ x: 122, y: 280, altura: 38, alcance: 32, conversa: T.lanche });
    this.apoiar('caixas', 38, 298, { base: [40, 14] });
    this.apoiar('caixas', 472, 298, { base: [40, 14] });
    this.apoiar('pinheirinho', 420, 292, { base: [10, 5], anima: true });
    this.luzes.push({ x: 420, y: 274, raio: 52, forca: 0.8, cor: COR_DAS_LUZES[1], halo: 22 }, { x: 122, y: 262, raio: 60, forca: 0.6, halo: 20 });
    this.luzes.push({ x: CADEIRA.x, y: CADEIRA.y - 16, raio: 74, forca: 0.9, halo: 26 }, { x: PORTA.x, y: A - 4, raio: 56, forca: 0.8, cor: 0xdfe8f8, halo: 20 });

    this.apoiar('cadeira', CADEIRA.x, CADEIRA.y, { base: [26, 8] });
    this.interativo({ ...CADEIRA, altura: 46, alcance: 25, aoInteragir: () => this.usarCadeira() });
  }

  montarEquipe() {
    for (const [quem, x, y] of [['cinegrafista', 344, 208], ['figurinista', 108, 132]]) {
      this.apoiar(quem, x, y, { base: [12, 5], anima: true });
      this.interativo({ x, y, altura: 34, conversa: T[quem] });
    }
    this.apoiar('editora', 440, 152, { base: [12, 5], anima: true });
    this.interativo({ x: 440, y: 152, altura: 34, aoInteragir: () => this.falarComEditora() });
    this.apoiar('diretor', 306, 246, { base: [12, 5], anima: true });
    this.interativo({ x: 306, y: 246, altura: 34, aoInteragir: () => this.falarComDiretor() });
  }

  // ------------------------------------------------------------ missão
  falarComDiretor() {
    if (this.terminou) this.falar(T.depois);
    else if (estado.marcos.direcao) this.falar(T.aceitou);
    else {
      this.falar(T.pedido, (sim) => {
        if (sim) estado.marcos.direcao = true;
        this.falar(sim ? T.aceitou : T.recusou);
      }, true);
    }
  }

  falarComEditora() {
    if (estado.trailer.clima) this.falar(T.rever, async (sim) => { if (sim) { await this.jogar('Trailer', estado.trailer); this.voltar(); } }, true);
    else this.falar(T.editora);
  }

  usarCadeira() {
    if (!estado.marcos.direcao) this.falar(T.cadeira);
    else if (this.terminou) this.falar(T.outro, (sim) => { if (sim) this.dirigir(); }, true);
    else this.dirigir();
  }

  async dirigir() {
    const { clima, virada } = await this.jogar('Filmagem', { curta: this.terminou });
    estado.trailer = { clima, virada };
    salvar();
    await this.jogar('Trailer', estado.trailer);
    const primeira = !this.terminou;
    if (primeira) { estado.fragmentos.push('cinema'); salvar(); }
    await this.voltar();
    if (!primeira) { this.falar(T.depois); return; }
    await this.dizer(T.fim);
    this.ui.mostrarFragmento('cinema', () => this.guardar());
  }
}
