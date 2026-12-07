import { CORES, LARGURA, ZOOM, cameraFixa, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { criarHalo } from '../mapa/clima.js';
import { criarBotao } from '../ui/Botao.js';
import { Dialogo } from '../ui/Dialogo.js';
import { abrirMassa, assar, cortar, distribuir, encher, espalhar, mexer } from '../cozinha/gestos.js';

const T = TEXTOS.cozinha;
const ORDEM = ['massa', 'cobertura', 'maracuja'];
const NA_MESA = ['cobertura', 'maracuja', 'massa'];       // ordem em que aparecem, embaralhada de propósito
const L = 80, A = 72;

/** Minigame do Pizzaiolo: monta a pizza, assa e faz o suco (sem açúcar). Cada passo é um gesto em cozinha/gestos.js. */
export class Cozinha extends Phaser.Scene {
  constructor() { super('Cozinha'); }

  init({ aoTerminar }) {
    this.aoTerminar = aoTerminar;
    this.tropecos = 0;
    this.feitos = [];
  }

  create() {
    cameraFixa(this);
    this.desenharFundo();
    this.prepararPizza();
    this.faixa = this.add.graphics().setDepth(40);
    this.aviso = texto(this, LARGURA / 2, 24, '', 18, { fontStyle: '600' }).setOrigin(0.5).setDepth(41);
    this.dialogo = new Dialogo(this);
    this.input.keyboard.on('keydown-SPACE', () => this.dialogo.avancar());
    this.cameras.main.fadeIn(350, 35, 38, 74);
    this.cozinhar();
  }

  async cozinhar() {
    await this.escolher('massa');
    await abrirMassa(this);
    await this.escolher('cobertura');
    await espalhar(this);
    await this.escolher('maracuja');
    await cortar(this);
    await distribuir(this);
    await assar(this);
    await encher(this);
    await mexer(this);
    await this.perguntarAcucar();
    await this.terminar();
  }

  desenharFundo() {
    const f = this.add.graphics();
    for (let y = 0; y < 5; y++) {                       // azulejos
      for (let x = 0; x < 20; x++) f.fillStyle((x + y) % 2 ? 0xffe9a6 : 0xfff6d8).fillRect(x * 24, y * 24, 24, 24);
    }
    f.fillStyle(0xd9a827).fillRect(0, 96, LARGURA, 4);
    for (let y = 0; y < 7; y++) f.fillStyle(y % 2 ? 0xc78c59 : 0xd49a63).fillRect(0, 100 + y * 26, LARGURA, 26);   // bancada
    f.fillStyle(0xa8704a);
    for (let y = 0; y < 7; y++) f.fillRect(0, 100 + y * 26, LARGURA, 1);
    f.fillStyle(0xf1ce8e).fillRect(0, 100, LARGURA, 5);
    this.add.sprite(44, 124, 'pizzaiolo').setOrigin(0.5, 1).setScale(3).setCrop(0, 0, 16, 18).play('pizzaiolo');
  }

  // ---------------------------------------------------------------- a pizza, pintada pixel a pixel
  prepararPizza() {
    for (const k of ['pizza-viva', 'so-massa']) if (this.textures.exists(k)) this.textures.remove(k);
    this.pizzaViva = this.textures.createCanvas('pizza-viva', L, A);
    const massa = this.textures.createCanvas('so-massa', L, A);
    for (const { x, y, cor } of this.diferenca(0, 1)) { massa.context.fillStyle = cor; massa.context.fillRect(x, y, 1, 1); }
    massa.refresh();
    this.desenharPizza(0);
    this.pizza = this.add.image(240, 128, 'pizza-viva').setScale(2).setDepth(10);
  }

  /** Mostra um dos desenhos prontos: 0 tábua, 1 massa, 2 cobertura. */
  desenharPizza(n) {
    const ctx = this.pizzaViva.context;
    ctx.clearRect(0, 0, L, A);
    ctx.drawImage(this.textures.get('pizza').getSourceImage(), n * L, 0, L, A, 0, 0, L, A);
    this.pizzaViva.refresh();
  }

  /** Pixels que mudam do desenho a para o b, com a cor nova. */
  diferenca(a, b) {
    const t = document.createElement('canvas');
    t.width = L * 2;
    t.height = A;
    const ctx = t.getContext('2d', { willReadFrequently: true });
    const fonte = this.textures.get('pizza').getSourceImage();
    ctx.drawImage(fonte, a * L, 0, L, A, 0, 0, L, A);
    ctx.drawImage(fonte, b * L, 0, L, A, L, 0, L, A);
    const d = ctx.getImageData(0, 0, L * 2, A).data, out = [];
    for (let y = 0; y < A; y++) {
      for (let x = 0; x < L; x++) {
        const i = (y * L * 2 + x) * 4, j = i + L * 4;
        if (d[i] !== d[j] || d[i + 1] !== d[j + 1] || d[i + 2] !== d[j + 2]) out.push({ x, y, cor: `rgb(${d[j]},${d[j + 1]},${d[j + 2]})` });
      }
    }
    return out;
  }

  pintarPixel({ x, y, cor }) {
    this.pizzaViva.context.fillStyle = cor;
    this.pizzaViva.context.fillRect(x, y, 1, 1);
  }

  /** Uma colherada de polpa, com sementes. */
  porMaracuja(cx, cy) {
    const ctx = this.pizzaViva.context, x0 = Math.round(cx), y0 = Math.round(cy);
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        const d = Math.hypot(x, y);
        if (d > 4.3) continue;
        ctx.fillStyle = d > 3.5 ? '#d08a1e' : x + y < -2 ? '#fff0a0' : x + y < 2 ? '#f8d239' : '#f2b22b';
        ctx.fillRect(x0 + x, y0 + y, 1, 1);
      }
    }
    ctx.fillStyle = '#33242a';
    for (const [x, y] of [[-1, -1], [1, 1], [2, -1], [-2, 1]]) ctx.fillRect(x0 + x, y0 + y, 1, 1);
    this.pizzaViva.refresh();
  }

  // ---------------------------------------------------------------- ajudantes dos gestos
  avisar(frase, instrucao = true) {
    if (instrucao) this.instrucao = frase;
    this.aviso.setText(frase);
    const l = this.aviso.width + 36;
    this.faixa.clear().fillStyle(CORES.nTinta, 0.88).fillRoundedRect((LARGURA - l) / 2, 8, l, 32, 8);
    this.tweens.killTweensOf(this.aviso);
    this.aviso.setScale(0.85);
    this.tweens.add({ targets: this.aviso, scale: 1, duration: 200, ease: 'Back.out' });
  }

  /** Errou um gesto: avisa, balança a tela e segue o jogo. Logo depois, a instrução volta. */
  tropecar(frase) {
    this.tropecos += 1;
    this.avisar(frase, false);
    this.time.delayedCall(1400, () => { if (this.aviso.text === frase) this.avisar(this.instrucao); });
    this.cameras.main.shake(140, 0.004);
  }

  esperar(ms) { return new Promise((ok) => { this.time.delayedCall(ms, ok); }); }

  mover(alvo, para) { return new Promise((ok) => { this.tweens.add({ targets: alvo, ...para, onComplete: ok }); }); }

  pular(alvo) { this.tweens.add({ targets: alvo, scaleY: alvo.scaleY * 1.08, duration: 110, yoyo: true }); }

  focarPizza() { return this.mover(this.pizza, { x: 220, y: 156, scale: 2.4, duration: 350, ease: 'Quad.out' }); }

  async comemorar() {
    const h = criarHalo(this, this.pizza.x, this.pizza.y, 130, 0xffe27a).setDepth(9).setAlpha(0);
    this.tweens.add({ targets: h, alpha: 1, duration: 260, yoyo: true, onComplete: () => h.destroy() });
    await this.mover(this.pizza, { scale: this.pizza.scale * 1.07, duration: 140, yoyo: true });
    await this.esperar(250);
  }

  soltarVapor(cor = 0xffffff) {
    const v = this.add.circle(this.pizza.x + Phaser.Math.Between(-36, 36), this.pizza.y - 10, 4, cor, 0.55).setDepth(12);
    this.tweens.add({ targets: v, y: v.y - 50, scale: 2, alpha: 0, duration: 1300, onComplete: () => v.destroy() });
  }

  /** Barrinha de progresso, embaixo do aviso. */
  criarBarra() {
    const g = this.add.graphics().setDepth(40);
    const mostrar = (v) => {
      g.clear().fillStyle(CORES.nTinta).fillRoundedRect(158, 44, 164, 12, 5);
      g.fillStyle(0xfff6dc).fillRect(161, 47, 158, 6);
      g.fillStyle(0x62d84e).fillRect(161, 47, 158 * Phaser.Math.Clamp(v, 0, 1), 6);
    };
    mostrar(0);
    return { mostrar, destroy: () => g.destroy() };
  }

  /** Ouve o dedo (ou o mouse), já nas medidas da tela do jogo. Devolve a função que para de ouvir. */
  ouvir({ descer, mover, subir }) {
    let dedo = null, ux = 0, uy = 0;
    const dados = (p, apertado) => {
      const x = p.x / ZOOM, y = p.y / ZOOM;
      const d = { x, y, dx: x - ux, dy: y - uy, apertado };
      ux = x;
      uy = y;
      return d;
    };
    const aoDescer = (p) => {
      if (dedo !== null) return;
      dedo = p.id;
      ux = p.x / ZOOM;
      uy = p.y / ZOOM;
      descer?.(dados(p, true));
    };
    const aoMover = (p) => { if (dedo === null || p.id === dedo) mover?.(dados(p, dedo !== null)); };
    const aoSubir = (p) => { if (p.id === dedo) { dedo = null; subir?.(dados(p, false)); } };
    const i = this.input;
    i.on('pointerdown', aoDescer).on('pointerdownoutside', aoDescer).on('pointermove', aoMover).on('pointerup', aoSubir).on('pointerupoutside', aoSubir);
    return () => {
      i.off('pointerdown', aoDescer).off('pointerdownoutside', aoDescer).off('pointermove', aoMover).off('pointerup', aoSubir).off('pointerupoutside', aoSubir);
    };
  }

  /** Roda a função em todo quadro, com o tempo que passou. Devolve a função que para. */
  aCadaQuadro(fn) {
    const f = (_, delta) => fn(delta);
    this.events.on('update', f);
    return () => this.events.off('update', f);
  }

  // ---------------------------------------------------------------- escolher o próximo ingrediente
  async escolher(certa) {
    this.avisar(T.proximo[this.feitos.length]);
    await this.mover(this.pizza, { x: 240, y: 128, scale: 2, duration: 300 });
    const cartas = {};
    await new Promise((ok) => {
      let livre = true;
      NA_MESA.forEach((id, i) => {
        const carta = this.criarCarta(id, 116 + i * 124);
        cartas[id] = carta;
        if (this.feitos.includes(id)) { carta.setAlpha(0.3); return; }
        carta.setInteractive({ useHandCursor: true }).on('pointerdown', async () => {
          if (!livre) return;
          livre = false;
          if (id === certa) { ok(); return; }
          this.tropecar(T.erros[certa]);                // balança e volta para o lugar
          const { x } = carta;
          await this.mover(carta, { x: x + 7, duration: 55, yoyo: true, repeat: 3 });
          carta.x = x;
          livre = true;
        });
      });
    });
    const { x, y } = cartas[certa];
    Object.values(cartas).forEach((c) => c.destroy());
    const voa = this.add.image(x, y - 8, `item-${certa}`).setScale(2).setDepth(30);
    await this.mover(voa, { x: this.pizza.x, y: this.pizza.y, scale: 4, duration: 350, ease: 'Quad.out' });
    voa.destroy();
    this.feitos.push(certa);
  }

  criarCarta(id, x) {
    const fundo = this.add.graphics();
    fundo.fillStyle(CORES.nTinta).fillRoundedRect(-54, -29, 108, 60, 8);
    fundo.fillStyle(CORES.nCreme).fillRoundedRect(-52, -27, 104, 54, 6);
    const item = this.add.image(0, -8, `item-${id}`).setScale(2);
    const nome = texto(this, 0, 17, T[id], 13, { color: CORES.tinta, fontStyle: '600' }).setOrigin(0.5);
    return this.add.container(x, 236, [fundo, item, nome]).setSize(112, 64).setDepth(20);
  }

  // ---------------------------------------------------------------- a pegadinha do açúcar e o fim
  async perguntarAcucar() {
    for (;;) {
      this.avisar(T.pergunta);
      const comAcucar = await new Promise((ok) => {
        const botoes = [
          criarBotao(this, 138, 244, T.comAcucar, () => responder(true), { largura: 176, altura: 34 }),
          criarBotao(this, 342, 244, T.semAcucar, () => responder(false), { largura: 176, altura: 34 }),
        ];
        botoes.forEach((b) => b.setDepth(20));
        const responder = (r) => { botoes.forEach((b) => b.destroy()); ok(r); };
      });
      if (!comAcucar) return;
      this.tropecos += 1;
      const a = this.add.image(LARGURA + 40, 60, 'item-acucar').setScale(2).setDepth(15);
      await this.mover(a, { x: this.copo.x + 50, y: 76, duration: 420, ease: 'Quad.out' });
      await this.mover(a, { angle: -25, duration: 200 });
      await new Promise((ok) => { this.dialogo.abrir(T.reclama, ok); });
      await this.mover(a, { x: LARGURA + 60, angle: 0, duration: 350 });
      a.destroy();
    }
  }

  async terminar() {
    this.avisar(T.notas[this.tropecos <= 1 ? 0 : this.tropecos <= 5 ? 1 : 2]);
    for (const alvo of [this.pizza, this.copo]) {
      const h = criarHalo(this, alvo.x, alvo.y, 90, 0xffe27a).setDepth(9).setAlpha(0);
      this.tweens.add({ targets: h, alpha: 1, duration: 500, yoyo: true, repeat: 1 });
      this.tweens.add({ targets: alvo, y: alvo.y - 10, duration: 220, yoyo: true, repeat: 2, ease: 'Quad.out' });
    }
    await this.esperar(2200);
    this.cameras.main.fadeOut(350, 35, 38, 74);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop();
      this.aoTerminar();
    });
  }
}
