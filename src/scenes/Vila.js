import { texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { estado } from '../data/estado.js';
import { MAPA_VILA as V } from '../data/mapaVila.js';
import { Mapa } from '../mapa/Mapa.js';
import { TILE, PECAS, registrarPecas, desenharChao, varal, enfeitarCasa } from '../mapa/cenario.js';
import { AMANHECER, COR_DAS_LUZES, criarHalo, criarLuz, Neve } from '../mapa/clima.js';

const PRACA = { x: 312, y: 232 };                 // pé da árvore de Natal
const POSTO = { x: 256, y: 232 };                 // onde o Carteiro fica, na praça
const CORRIDA = 150;                              // velocidade dele quando sai correndo
const PORTA = { x: V.casaDela.x + 40, y: V.casaDela.y + 54 };

/** Vila Central: a praça, as lojinhas, a casa dela e os três caminhos. */
export class Vila extends Mapa {
  constructor(chave = 'Vila') { super(chave); }

  create() {
    this.montar(AMANHECER);
    this.bilheteNaPorta();
    this.porta(PORTA.x - 9, PORTA.y - 6, 18, 14, 'cima', () => this.irPara('Casa', 'porta'));
    this.portasDosOutros();
    this.saidas();
    this.comecar({
      casa: { x: PORTA.x, y: PORTA.y + 16, direcao: 'baixo' },
      oeste: { x: 26, y: 220, direcao: 'direita' },
      norte: { x: 312, y: 34, direcao: 'baixo' },
      leste: { x: 614, y: 220, direcao: 'esquerda' },
    }, 'casa');
  }

  /** Todo o cenário. A cena de abertura usa este mesmo mapa, só que de noite. */
  montar(ambiente) {
    registrarPecas(this);
    desenharChao(this, `chao-${this.scene.key}`, V.chao);
    this.preparar(V.larg, V.alt);
    this.montarMata();
    this.montarCasas();
    this.montarLago();
    this.montarPraca();
    this.montarEnfeites();
    criarLuz(this, this.larg, this.alt, this.luzes, { ambiente });
    this.neve = new Neve(this);
    if (ambiente === AMANHECER) this.montarMoradores();      // de madrugada está todo mundo dormindo
  }

  luzColorida(x, y, raio, n, halo = raio * 0.45) {
    this.luzes.push({ x, y, raio, forca: 0.75, cor: COR_DAS_LUZES[n % 4], halo });
  }

  arvoreComLuz(nome, x, y, n) {
    const a = this.colocar(nome, x, y);
    this.add.sprite(x, y, 'luzes_arvore').setOrigin(0).setDepth(a.depth + 0.1).play({ key: 'luzes_arvore', startFrame: n % 2 });
    this.luzColorida(x + 16, y + 24, 34, n, 18);
  }

  montarMata() {
    // Bordas fechadas por árvores, com aberturas nos três caminhos. Uma em cada três tem pisca-pisca.
    let n = 0;
    const planta = (x, y) => {
      const nome = `arvore${1 + ((n * 7) % 4)}`;
      if (n++ % 3 === 0) this.arvoreComLuz(nome, x, y, n);
      else this.colocar(nome, x, y);
    };
    for (let c = 0; c < 40; c += 2) {
      if (c < 16 || c > 20) planta(c * TILE, -26);
      planta(c * TILE, 25 * TILE + 8 + (c % 4 ? 0 : 4));
    }
    for (let l = 1; l < 25; l += 2) {
      if (l > 8 && l < 15) continue;
      planta(-16, l * TILE - 10);
      planta(39 * TILE, l * TILE - 10);
    }
    // Barreira invisível, para ninguém sumir atrás das árvores da borda.
    const { larg, alt } = this;
    this.bloquear(0, alt - 22, larg, 22);
    this.bloquear(0, 0, 284, 22);
    this.bloquear(342, 0, larg - 342, 22);
    for (const x of [0, larg - 12]) { this.bloquear(x, 0, 12, 176); this.bloquear(x, 258, 12, alt - 258); }
  }

  montarCasas() {
    const todas = [...V.casas, [V.casaDela.peca, V.casaDela.x, V.casaDela.y]];
    todas.forEach(([nome, x, y], n) => {
      const larg = PECAS[nome].l;
      this.colocar(nome, x, y);
      enfeitarCasa(this, nome, x, y);
      this.luzes.push({ x: x + larg / 2, y: y + 44, raio: larg, forca: 0.85, halo: 26 });
      this.luzColorida(x + 8, y + 34, 30, n, 14);
      this.luzColorida(x + larg - 8, y + 34, 30, n + 2, 14);
    });
    for (const [nome, x, y, cor] of V.lojas) {
      for (const dx of [14, 66]) this.add.image(x + dx, y + 37, 'toldos', cor).setDepth(y + PECAS[nome].a + 0.3);
    }
  }

  /** Nas casas dos outros ninguém entra: a porta responde tanto ao botão quanto a andar para dentro dela. */
  portasDosOutros() {
    const conversa = TEXTOS.vila.casaAlheia;
    for (const [nome, x, y] of V.casas) {
      const px = x + (PECAS[nome].l === 48 ? 23 : 40), py = y + 54;
      this.interativo({ x: px, y: py + 4, altura: 26, alcance: 18, conversa });
      this.porta(px - 9, py - 6, 18, 14, 'cima', () => this.falar(conversa, () => this.ela.setPosition(this.ela.x, py + 12)));
    }
  }

  montarLago() {
    V.chao.forEach((linha, y) => {
      const ini = linha.indexOf('~');
      if (ini >= 0) this.bloquear(ini * TILE + 2, y * TILE + 2, (linha.lastIndexOf('~') - ini + 1) * TILE - 4, TILE - 2);
    });
  }

  montarPraca() {
    const { x, y } = PRACA;
    this.copas.push(this.apoiar('arvore', x, y, { base: [26, 10], anima: true }));
    this.luzes.push({ x, y: y - 40, raio: 104, forca: 1, halo: 46 }, { x, y: y - 88, raio: 34, forca: 0.8, halo: 18 });
    this.interativo({ x, y, altura: 106, conversa: TEXTOS.vila.arvore });
    [[-27, 1, 0], [-18, 8, 1], [20, 3, 2], [30, 8, 0], [4, 11, 2]].forEach(([dx, dy, quadro]) => {
      this.apoiar('presentes', x + dx, y + dy, { quadro, base: [12, 6] });
    });
    for (const [barraca, bx] of [['barraca_chocolate', 232], ['barraca_doces', 392]]) {
      this.apoiar(barraca, bx, 204, { base: [46, 14] });
      this.luzes.push({ x: bx, y: 182, raio: 50, forca: 0.9, halo: 24 });
    }
    this.apoiar('banco', 412, 258, { base: [26, 7] });
    for (const ay of [134, 302]) {                  // arcos no caminho norte e no sul
      this.add.sprite(x, ay, 'arco').setOrigin(0.5, 1).setDepth(ay).play('arco');
      for (const dx of [-28, 27]) this.bloquear(x + dx - 3, ay - 6, 6, 5);
      [-24, 0, 24].forEach((dx, n) => this.luzColorida(x + dx, ay - (dx ? 28 : 48), 34, n, 16));
    }
  }

  montarEnfeites() {
    V.arvores.forEach(([nome, x, y], n) => this.arvoreComLuz(nome, x, y, n));
    V.pecas.forEach(([nome, x, y]) => this.colocar(nome, x, y));
    V.pinheirinhos.forEach(([x, y], n) => {
      this.apoiar('pinheirinho', x, y, { base: [10, 5], anima: true });
      this.luzColorida(x, y - 18, 36, n, 18);
    });
    V.postes.forEach(([x, y]) => {
      this.apoiar('poste', x, y, { base: [8, 5] });
      this.luzes.push({ x, y: y - 31, raio: 58, forca: 0.9, halo: 22 });
    });
    V.varais.forEach(([x, y, n, base]) => varal(this, x, y, n, base + 0.5));
    V.bengalas.forEach(([x, y]) => this.apoiar('bengala', x, y, { base: [5, 4] }));
    V.renas.forEach(([x, y]) => {
      this.apoiar('rena', x, y, { base: [16, 5], anima: true });
      this.luzes.push({ x, y: y - 12, raio: 34, forca: 0.8, halo: 18 });
    });
    V.bonecos.forEach(([x, y]) => {
      this.apoiar('boneco', x, y, { base: [13, 6] });
      this.interativo({ x, y, altura: 38, conversa: TEXTOS.vila.boneco });
    });
    // Luzinhas de chão coloridas ao longo da estrada e da rua das lojinhas.
    let n = 0;
    const lampada = (x, y) => {
      this.add.image(x, y, 'lampadinhas', n % 4).setOrigin(0.5, 1).setDepth(y);
      this.luzColorida(x, y - 8, 24, n++, 10);
    };
    for (let x = 14; x < 190; x += 28) { lampada(x, 194); lampada(x + 14, 246); }
    for (let x = 452; x < 636; x += 28) { lampada(x, 194); if (x < 490 || x > 550) lampada(x + 14, 246); }
    for (let x = 74; x < 590; x += 34) if (x < 270 || x > 354) lampada(x, 150);

    this.apoiar('hb20', 530, 354, { base: [32, 30] });
    this.interativo({ x: 530, y: 346, altura: 62, alcance: 36, conversa: TEXTOS.vila.hb20 });
  }

  montarMoradores() {
    for (const [quem, x, y] of V.moradores) {
      this.apoiar(quem, x, y, { base: [12, 5], anima: true });
      this.interativo({ x, y, altura: 34, conversa: TEXTOS.moradores[quem] });
    }
    // Vendedores atrás do balcão das barraquinhas.
    for (const [quem, x] of [['chocolate', 232], ['doceiro', 392]]) {
      this.apoiar(quem, x, 194, { anima: true }).setDepth(203);
      this.interativo({ x, y: 204, altura: 44, alcance: 30, conversa: TEXTOS.moradores[quem] });
    }
    // Notinhas musicais saindo do cantor.
    const [, cx, cy] = V.moradores.find(([q]) => q === 'cantor');
    this.time.addEvent({
      delay: 900, loop: true,
      callback: () => {
        const nota = this.add.image(cx + Phaser.Math.Between(-4, 10), cy - 24, 'nota').setDepth(9100);
        this.tweens.add({ targets: nota, y: cy - 46, x: nota.x + 8, alpha: 0, duration: 1600, onComplete: () => nota.destroy() });
      },
    });
    // O menino patinando no lago, de um lado para o outro.
    const menino = this.apoiar('menino', 100, 346, { anima: true });
    this.tweens.add({ targets: menino, x: 172, duration: 3200, yoyo: true, repeat: -1, hold: 500, repeatDelay: 500, ease: 'Sine.inOut' });
    this.interativo({ x: 0, y: 0, alvo: menino, altura: 32, alcance: 44, conversa: TEXTOS.moradores.menino });

    this.carteiro = this.apoiar('carteiro', POSTO.x, POSTO.y, { base: [12, 5], anima: true });
    this.interativo({
      ...POSTO, alvo: this.carteiro, altura: 34,
      conversa: () => {
        const t = TEXTOS.carteiro, n = Math.min(3, estado.fragmentos.length);
        return { nome: t.nome, falas: n === 0 && !estado.marcos.bilhete ? t.antes : [t.nenhum, t.faltam2, t.falta1, t.todos][n] };
      },
      depois: () => { if (estado.marcos.bilhete) estado.marcos.carteiro = true; },
    });

    const hachi = { x: PORTA.x + 34, y: PORTA.y + 30 };
    this.apoiar('hachi', hachi.x, hachi.y, { base: [13, 6], anima: true });
    this.interativo({ ...hachi, altura: 26, conversa: TEXTOS.cachorros.hachi });
  }

  desenharBilhete() {
    const x = PORTA.x - 15, y = PORTA.y - 14;
    const papel = this.add.image(x, y, 'bilhete').setDepth(PORTA.y + 8);
    const brilho = criarHalo(this, x, y, 18, 0xffe9a0).setDepth(9200).setAlpha(0.45);
    this.tweens.add({ targets: brilho, alpha: 0.95, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return [papel, brilho];
  }

  bilheteNaPorta() {
    const [, brilho] = this.desenharBilhete();
    brilho.setVisible(!estado.marcos.bilhete);
    this.interativo({
      x: PORTA.x - 15, y: PORTA.y + 4, altura: 36, alcance: 24, conversa: TEXTOS.bilhete,
      depois: () => { estado.marcos.bilhete = true; brilho.setVisible(false); },
    });
  }

  get missaoPega() { return Boolean(estado.marcos.bilhete && estado.marcos.carteiro) || estado.fragmentos.length > 0; }

  /** Leva o Carteiro por uma lista de pontos. */
  async correr(pontos, velocidade = CORRIDA) {
    const c = this.carteiro;
    for (const { x, y } of pontos) {
      const dist = Phaser.Math.Distance.Between(c.x, c.y, x, y);
      if (dist < 1) continue;
      const dx = x - c.x, dy = y - c.y;
      c.direcao = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'direita' : 'esquerda') : (dy > 0 ? 'baixo' : 'cima');
      c.play({ key: `carteiro_anda-anda-${c.direcao}`, frameRate: 11 }, true);
      await new Promise((ok) => {
        this.tweens.add({ targets: c, x, y, duration: (dist / velocidade) * 1000, onUpdate: () => c.setDepth(c.y), onComplete: ok });
      });
    }
  }

  /**
   * Sem a missão ela não sai da vila: o Carteiro vem correndo e para ela, como um certo professor e a grama alta.
   * rota: pontos entre o posto dele e a saída. volta: para onde ela dá uns passinhos depois.
   */
  async carteiroImpede(rota, volta) {
    this.emCena = true;
    this.ui.controles(false);
    const { ela, carteiro: c } = this;
    const t = TEXTOS.carteiro;
    const vez = this.chamada = (this.chamada || 0) + 1;

    const susto = this.add.container(ela.x, ela.y - 34, [
      this.add.graphics().fillStyle(0x3a3a50).fillRoundedRect(-9, -11, 18, 21, 5).fillStyle(0xfff6dc).fillRoundedRect(-8, -10, 16, 19, 4),
      texto(this, 0, 0, '!', 18, { color: '#ba2d2f', fontStyle: '600' }).setOrigin(0.5),
    ]).setDepth(9700).setScale(0);
    this.tweens.add({ targets: susto, scale: 1, duration: 220, ease: 'Back.out' });

    // Ele entra correndo já perto da borda da tela, para ela não ficar esperando.
    this.tweens.killTweensOf(c);
    const lado = { x: Math.sign(volta.x), y: Math.sign(volta.y) };
    const pontos = [...rota, { x: ela.x + lado.x * 18, y: ela.y + lado.y * 20 }];
    if (Phaser.Math.Distance.Between(c.x, c.y, ela.x, ela.y) > 250) {
      const fim = rota[rota.length - 1];
      const ini = { x: Phaser.Math.Clamp(ela.x + lado.x * 230, 0, this.larg), y: Phaser.Math.Clamp(ela.y + lado.y * 190, 0, this.alt) };
      if (lado.x) ini.y = fim.y; else ini.x = fim.x;
      c.setPosition(ini.x, ini.y);
      pontos.splice(0, rota.length);
    }
    await new Promise((ok) => { this.time.delayedCall(450, ok); });
    await this.correr(pontos);
    const oposta = { esquerda: 'direita', direita: 'esquerda', cima: 'baixo', baixo: 'cima' };
    c.play(`carteiro_anda-parada-${c.direcao}`);
    this.direcao = oposta[c.direcao];
    susto.destroy();

    if (estado.marcos.bilhete) {
      await this.dizer({ nome: t.nome, falas: [t.alcancou, ...t.nenhum] });
      estado.marcos.carteiro = true;
    } else {
      await this.dizer({ nome: t.nome, falas: t.impede });
      // Ela volta uns passinhos para dentro da vila, com ele indo na frente.
      this.ui.controles(false);
      this.direcao = c.direcao = oposta[c.direcao];
      this.correr([{ x: c.x + volta.x, y: c.y + volta.y }], 72);
      this.andandoSozinha = true;
      await new Promise((ok) => { this.tweens.add({ targets: ela, x: ela.x + volta.x, y: ela.y + volta.y, duration: 620, onComplete: ok }); });
      this.andandoSozinha = false;
    }
    this.ui.controles(true);
    this.emCena = false;
    this.guardar();

    await this.correr([...rota].reverse().concat(POSTO), 110);
    if (vez === this.chamada) c.play('carteiro');          // só se ele não foi chamado de novo no caminho
  }

  /** Os três caminhos. Os que ainda não têm mundo só avisam. */
  saidas() {
    const t = TEXTOS.vila;
    const vigiada = (rota, volta, seguir) => () => (this.missaoPega ? seguir() : this.carteiroImpede(rota, volta));
    const OESTE = [[{ x: 200, y: 222 }], { x: 40, y: 0 }];
    const NORTE = [[{ x: 276, y: 222 }, { x: 278, y: 156 }, { x: 312, y: 146 }], { x: 0, y: 36 }];
    const LESTE = [[{ x: 262, y: 250 }, { x: 440, y: 248 }, { x: 470, y: 222 }], { x: -40, y: 0 }];
    const fecha = (conversa, dx, dy) => () => this.falar(conversa, () => this.ela.setPosition(this.ela.x + dx, this.ela.y + dy));
    this.porta(0, 170, 14, 90, 'esquerda', vigiada(...OESTE, () => this.irPara('Pomar', 'leste')));
    this.porta(260, 0, 110, 26, 'cima', vigiada(...NORTE, () => this.irPara('Estudio', 'sul')));
    this.porta(626, 170, 14, 90, 'direita', vigiada(...LESTE, fecha(t.fechadoAcademia, -8, 0)));
    for (const [peca, x, y, conversa] of [['placaEsquerda', 44, 176, t.placaPomar], ['placa', 348, 46, t.placaEstudio], ['placaDireita', 580, 176, t.placaAcademia]]) {
      this.colocar(peca, x, y);
      this.interativo({ x: x + 8, y: y + 14, altura: 22, conversa });
    }
  }
}
