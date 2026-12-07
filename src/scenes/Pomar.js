import { TEXTOS } from '../data/textos.js';
import { estado, salvar } from '../data/estado.js';
import { MAPA_POMAR as P } from '../data/mapaPomar.js';
import { Mapa } from '../mapa/Mapa.js';
import { TILE, registrarPecas, desenharChao } from '../mapa/cenario.js';
import { DOURADO, COR_DAS_LUZES, criarHalo, criarLuz, Neve } from '../mapa/clima.js';

const ITENS = Object.keys(TEXTOS.pomar.itens);

/** Mundo do Maracujá: juntar 4 ingredientes, cozinhar o pedido e ganhar um pedaço da chave. */
export class Pomar extends Mapa {
  constructor() { super('Pomar'); }

  create() {
    this.tiles = 'pomar';
    registrarPecas(this, this.tiles);
    desenharChao(this, 'chao-Pomar', P.chao, this.tiles);
    this.preparar(P.larg, P.alt);
    this.montarMata();
    this.montarLagos();
    this.montarLugares();
    this.montarPersonagens();
    this.montarItens();
    criarLuz(this, this.larg, this.alt, this.luzes, { ambiente: DOURADO });
    this.neve = new Neve(this, 46, { cores: [0xfff6b0, 0xffe14d, 0xffffff, 0x5a3a2e], ritmo: 0.45 });     // pólen e sementinhas
    this.soltarAbelhas();

    this.porta(this.larg - 14, 150, 14, 68, 'direita', () => this.irPara('Vila', 'oeste'));
    this.comecar({ leste: { x: this.larg - 28, y: 186, direcao: 'esquerda' } }, 'leste');
  }

  get terminou() { return estado.fragmentos.includes('maracuja'); }

  arvore(nome, x, y, { frutas = true, luz = false } = {}) {
    const a = this.colocar(nome, x, y);
    if (frutas) this.add.image(x, y, 'frutas').setOrigin(0).setDepth(a.depth + 0.1);
    if (luz) this.add.sprite(x, y, 'luzes_arvore').setOrigin(0).setDepth(a.depth + 0.2).play({ key: 'luzes_arvore', startFrame: (x >> 4) & 1 });
  }

  montarMata() {
    const { larg, alt } = this;
    let n = 0;
    const planta = (x, y) => { this.arvore(`arvore${1 + ((n * 7) % 4)}`, x, y, { frutas: n % 2 === 0, luz: n % 3 === 1 }); n += 1; };
    for (let c = 0; c < 32; c += 2) {
      planta(c * TILE, -26);
      planta(c * TILE, 19 * TILE + 10 + (c % 4 ? 0 : 4));
    }
    for (let l = 1; l < 19; l += 2) {
      planta(-16, l * TILE - 10);
      if (l < 7 || l > 12) planta(31 * TILE, l * TILE - 10);
    }
    P.arvores.forEach(([nome, x, y], i) => this.arvore(nome, x, y, { luz: i % 4 === 0 }));

    // Barreira invisível nas bordas, menos na saída do leste.
    this.bloquear(0, alt - 20, larg, 20);
    this.bloquear(0, 0, larg, 22);
    this.bloquear(0, 0, 12, alt);
    this.bloquear(larg - 12, 0, 12, 156);
    this.bloquear(larg - 12, 214, 12, alt - 214);
  }

  montarLagos() {
    P.chao.forEach((linha, y) => {
      for (const { 0: trecho, index } of linha.matchAll(/~+/g)) this.bloquear(index * TILE + 2, y * TILE + 2, trecho.length * TILE - 4, TILE - 2);
    });
  }

  montarLugares() {
    const { gigante, forno, barraca, mesa, fonte } = P;
    this.apoiar('gigante', gigante.x, gigante.y, { base: [100, 40] }).play('gigante');
    this.luzes.push({ x: gigante.x, y: gigante.y - 40, raio: 90, forca: 0.5, halo: 50 });
    this.interativo({ x: gigante.x, y: 150, altura: 70, conversa: TEXTOS.pomar.gigante });

    this.apoiar('forno', forno.x, forno.y, { base: [52, 18] }).play('forno');
    this.luzes.push({ x: forno.x, y: forno.y - 18, raio: 60, forca: 1, cor: 0xffc070, halo: 28 });
    this.time.addEvent({ delay: 700, loop: true, callback: () => this.fumaca(forno.x + 2, forno.y - 56) });

    this.apoiar('barraca_trufas', barraca.x, barraca.y, { base: [46, 14] });
    this.apoiar('mesa_piquenique', mesa.x, mesa.y, { base: [58, 32] });
    this.apoiar('fonte', fonte.x, fonte.y, { base: [50, 18] }).play('fonte');

    P.retorcidas.forEach(([x, y]) => this.copas.push(this.apoiar('retorcida', x, y, { base: [24, 8] })));
    P.geiseres.forEach(([x, y], i) => {
      this.apoiar('geiser', x, y, { base: [26, 9] }).play({ key: 'geiser', startFrame: i % 3 });
    });
    P.flores.forEach(([x, y]) => this.add.image(x, y, 'flor').setDepth(-4));      // dá para pisar
    P.arbustos.forEach(([x, y]) => this.apoiar('arbusto', x, y, { base: [22, 7] }));

    this.colocar('placaDireita', 456, 208);
    this.interativo({ x: 464, y: 222, altura: 22, conversa: TEXTOS.pomar.placa });
  }

  fumaca(x, y) {
    const f = this.add.circle(x, y, 3, 0xffffff, 0.6).setDepth(9050);
    this.tweens.add({ targets: f, x: x + 8, y: y - 26, scale: 2.2, alpha: 0, duration: 2000, onComplete: () => f.destroy() });
  }

  soltarAbelhas() {
    for (let i = 0; i < 7; i++) {
      const b = this.add.sprite(60 + i * 62, 70 + ((i * 83) % 220), 'abelha').setDepth(9100).play({ key: 'abelha', startFrame: i % 2 });
      const voar = () => {
        const x = Phaser.Math.Clamp(b.x + Phaser.Math.Between(-70, 70), 20, this.larg - 20);
        const y = Phaser.Math.Clamp(b.y + Phaser.Math.Between(-45, 45), 30, this.alt - 30);
        b.setFlipX(x > b.x);                           // o desenho olha para a esquerda
        this.tweens.add({ targets: b, x, y, duration: Phaser.Math.Between(1400, 2800), ease: 'Sine.inOut', onComplete: voar });
      };
      voar();
    }
  }

  montarPersonagens() {
    const t = TEXTOS.pomar;
    this.apoiar('trufeira', P.barraca.x, P.barraca.y - 10, { anima: true }).setDepth(P.barraca.y - 1);
    this.interativo({ x: P.barraca.x, y: P.barraca.y, altura: 44, alcance: 28, conversa: t.trufeira });
    this.apoiar('slinky', P.slinky.x, P.slinky.y, { base: [14, 6], anima: true });
    this.interativo({ ...P.slinky, altura: 28, conversa: TEXTOS.cachorros.slinky });
    this.apoiar('pizzaiolo', P.pizzaiolo.x, P.pizzaiolo.y, { base: [12, 5], anima: true });
    this.interativo({ ...P.pizzaiolo, altura: 36, alcance: 30, aoInteragir: () => this.falarComPizzaiolo() });
  }

  falarComPizzaiolo() {
    const t = TEXTOS.pomar;
    if (this.terminou) this.falar(t.depois);
    else if (!estado.marcos.pizza) {
      this.falar(t.pedido, (sim) => {
        if (sim) { estado.marcos.pizza = true; this.mostrarItens(); }
        this.falar(sim ? t.aceitou : t.recusou);
      }, true);
    } else if (estado.itens.length < ITENS.length) {
      const faltam = ITENS.filter((i) => !estado.itens.includes(i)).map((i) => t.itens[i].dica);
      this.falar({ nome: t.falta.nome, falas: [`${t.falta.inicio}${faltam.join(', ')}.`] });
    } else this.falar(t.cozinhar, () => this.cozinhar());
  }

  // ------------------------------------------------------------ ingredientes
  montarItens() {
    this.arvore(...P.brilhante);
    this.sprites = {};
    for (const id of ITENS) {
      const { x, y, alvo, alcance } = P.itens[id];
      const brilho = criarHalo(this, x, y, 24, 0xffffff).setDepth(9150).setAlpha(0.5);
      const item = this.add.image(x, y, `item-${id}`).setDepth(9160);
      this.tweens.add({ targets: item, y: y - 4, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: brilho, alpha: 1, duration: 600, yoyo: true, repeat: -1 });
      this.sprites[id] = [item, brilho];
      this.interativo({ ...alvo, alcance, altura: alvo.y - y + 18, ativo: () => this.disponivel(id), aoInteragir: () => this.pegar(id) });
    }
    this.mostrarItens();
  }

  disponivel(id) { return Boolean(estado.marcos.pizza) && !this.terminou && !estado.itens.includes(id); }

  mostrarItens() {
    for (const id of ITENS) this.sprites[id].forEach((s) => s.setVisible(this.disponivel(id)));
  }

  pegar(id) {
    const t = TEXTOS.pomar;
    estado.itens.push(id);
    const [item] = this.sprites[id];
    const voa = this.add.image(item.x, item.y, `item-${id}`).setDepth(9700);
    this.tweens.add({ targets: voa, x: this.ela.x, y: this.ela.y - 34, duration: 300, ease: 'Quad.out' });
    this.mostrarItens();
    const n = estado.itens.length;
    this.falar({ nome: t.itens[id].nome, falas: [n < ITENS.length ? t.pegou.replace('{n}', n) : t.pegouTudo] }, () => voa.destroy());
  }

  // ------------------------------------------------------------ cozinha e recompensa
  cozinhar() {
    this.guardar();
    this.ela.setVelocity(0, 0);
    this.scene.launch('Cozinha', { aoTerminar: () => this.voltarDaCozinha() });
    this.ui.scene.sleep();
    this.scene.pause();
  }

  voltarDaCozinha() {
    this.ui.scene.wake();
    this.scene.resume();
    // Salva já: se ela fechar o jogo agora, o pedaço continua garantido.
    estado.fragmentos.push('maracuja');
    estado.itens = [];
    salvar();
    this.time.delayedCall(300, () => this.falar(TEXTOS.pomar.fim, () => this.ui.mostrarFragmento('maracuja', () => this.guardar())));
  }
}
