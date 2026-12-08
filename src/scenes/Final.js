import { efeito } from '../audio/som.js';
import { CORES, LARGURA, ALTURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { estado } from '../data/estado.js';
import { criarHalo } from '../mapa/clima.js';
import { MiniJogo } from '../minijogo/MiniJogo.js';
import { criarBotao } from '../ui/Botao.js';

const T = TEXTOS.final;
const { Clamp, Distance, Linear } = Phaser.Math;
const MEIO = LARGURA / 2;

// Quando a ilustração de vocês dois estiver em assets/final/jogo/final-nos.jpg, trocar para true.
const TEM_FOTO = false;

/** O desfecho: montar a chave, abrir a carta, o verso dela, vocês e os créditos. */
export class Final extends MiniJogo {
  constructor() { super('Final'); }

  preload() {
    for (const n of ['final-casa', ...(TEM_FOTO ? ['final-nos'] : [])]) {
      if (this.textures.exists(n)) continue;
      this.load.once(`filecomplete-image-${n}`, () => this.textures.get(n).setFilter(Phaser.Textures.FilterMode.LINEAR));
      this.load.image(n, `assets/final/jogo/${n}.jpg`);
    }
    if (!this.textures.exists('cifra')) {
      this.load.once('filecomplete-image-cifra', () => this.textures.get('cifra').setFilter(Phaser.Textures.FilterMode.LINEAR));
      this.load.image('cifra', 'assets/ui/cifra.png');
    }
  }

  create() {
    this.sala = this.add.image(MEIO, ALTURA / 2, 'final-casa');
    this.sala.setScale(LARGURA / this.sala.width);
    const fogo = criarHalo(this, 92, 130, 90, 0xff9a40).setDepth(1).setAlpha(0.35);
    this.tweens.add({ targets: fogo, alpha: 0.6, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.preparar('final', 0.55);
    this.contar();
  }

  async contar() {
    await this.montarChave();
    await this.abrirEnvelope();
    await this.mostrarCarta();
    await this.mostrarVerso();
    await this.mostrarNos();
    await this.creditos();
    this.sair();
  }

  limparAviso() {
    this.faixa.clear();
    this.aviso.setText('');
  }

  /** Espera um botão. Devolve o índice tocado. */
  botoes(lista, y = 250) {
    return new Promise((ok) => {
      const passo = LARGURA / lista.length;
      const bs = lista.map((rotulo, i) => criarBotao(this, passo * (i + 0.5), y, rotulo, () => { bs.forEach((b) => b.destroy()); ok(i); }, { largura: Math.min(200, passo - 24), altura: 28 }).setDepth(60));
    });
  }

  // ---------------------------------------------------------------- 1) a chave
  async montarChave() {
    this.avisar(T.montar);
    const C = { x: MEIO, y: 128 }, E = 3;
    const sombra = [0, 1, 2].map((q) => this.add.image(C.x, C.y, 'chave', q).setScale(E).setTintFill(0xffe9b0).setAlpha(0.3).setDepth(5));
    const centro = [-19.5, 2, 21];                      // meio de cada pedaço dentro do desenho
    const inicio = [[96, 226], [384, 92], [300, 232]];
    const pecas = [0, 1, 2].map((q) => {
      const s = this.add.image(inicio[q][0] - centro[q] * E, inicio[q][1], 'chave', q).setScale(E).setDepth(10);
      this.tweens.add({ targets: s, y: s.y - 5, duration: 800 + q * 130, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      return { s, q };
    });
    let preso = null, certas = 0;
    await new Promise((ok) => {
      const soltar = this.ouvir({
        descer: (p) => {
          preso = pecas.find((k) => !k.certa && Distance.Between(p.x, p.y, k.s.x + centro[k.q] * E, k.s.y) < 46) || null;
          if (preso) { this.tweens.killTweensOf(preso.s); preso.s.setDepth(12); efeito('botao'); }
        },
        mover: (p) => {
          if (!preso || !p.apertado) return;
          preso.s.x += p.dx;
          preso.s.y += p.dy;
          if (Distance.Between(preso.s.x, preso.s.y, C.x, C.y) > 22) return;
          const { s } = preso;
          preso.certa = true;
          preso = null;
          certas += 1;
          efeito('pegar');
          this.tweens.add({ targets: s, x: C.x, y: C.y, duration: 160, ease: 'Back.out' });
          if (certas === 3) { soltar(); ok(); }
        },
        subir: () => { preso = null; },
      });
    });
    await this.esperar(300);
    sombra.forEach((s) => s.destroy());
    this.limparAviso();
    efeito('chave');
    const h = criarHalo(this, C.x, C.y, 150, 0xffe27a).setDepth(9).setAlpha(0);
    this.chave = pecas.map((k) => k.s);
    await this.mover(h, { alpha: 1, duration: 600, yoyo: true });
    h.destroy();
  }

  async abrirEnvelope() {
    // O envelope da ilustração fica em cima da mesa, à direita da chave.
    const env = { x: LARGURA * 0.62, y: ALTURA * 0.87 };
    this.tweens.add({ targets: this.chave, x: env.x, y: env.y - 6, scale: 0.9, angle: 90, duration: 900, ease: 'Sine.inOut' });
    await this.esperar(1000);
    efeito('claquete');
    const h = criarHalo(this, env.x, env.y, 40, 0xfff0c0).setDepth(14).setAlpha(0);
    await this.mover(h, { alpha: 1, displayWidth: 900, displayHeight: 900, duration: 900, ease: 'Quad.in' });
    this.chave.forEach((s) => s.destroy());
    this.clarao = h;
  }

  // ---------------------------------------------------------------- 2) a carta
  async mostrarCarta() {
    const P = { l: 372, t: 12, a: 216 };
    const papel = this.add.graphics().setDepth(20).setAlpha(0);
    papel.fillStyle(0x3a2430, 0.5).fillRoundedRect(MEIO - P.l / 2 + 4, P.t + 5, P.l, P.a, 4);
    papel.fillStyle(0xfff6dc).fillRoundedRect(MEIO - P.l / 2, P.t, P.l, P.a, 4).lineStyle(2, 0xc9b48a).strokeRoundedRect(MEIO - P.l / 2 + 5, P.t + 5, P.l - 10, P.a - 10, 3);
    const carta = texto(this, MEIO - P.l / 2 + 26, P.t + 20, T.carta.join('\n\n'), 16, { color: CORES.tinta, lineSpacing: 4, wordWrap: { width: P.l - 52 } }).setDepth(21).setAlpha(0);
    // Só aparece o que está dentro do papel.
    const janela = this.make.graphics().fillStyle(0xffffff).fillRect(MEIO - P.l / 2, P.t + 12, P.l, P.a - 24);
    carta.setMask(janela.createGeometryMask());
    const seta = this.add.triangle(MEIO, P.t + P.a - 4, 0, 0, 14, 0, 7, 8, 0xba2d2f).setDepth(22).setAlpha(0);
    this.tweens.add({ targets: this.clarao, alpha: 0, duration: 900, onComplete: () => this.clarao.destroy() });
    await this.mover([papel, carta], { alpha: 1, duration: 900 });

    const topo = carta.y, fim = Math.min(topo, P.t + P.a - 24 - carta.height);
    let alvo = topo, parada = 7000;                       // dá tempo de ler o começo antes de rolar
    const soltar = this.ouvir({ mover: (p) => { if (p.apertado) { alvo = Clamp(alvo + p.dy * 1.4, fim, topo); parada = 2500; } } });
    const rodar = (_, __, ___, dy) => { alvo = Clamp(alvo - dy * 0.4, fim, topo); parada = 2500; };
    this.input.on('wheel', rodar);
    const parar = this.aCadaQuadro((delta) => {          // desce sozinha, devagar; com o dedo ela controla
      parada -= delta;
      if (parada <= 0) alvo = Math.max(fim, alvo - delta * 0.0075);
      carta.y = Linear(carta.y, alvo, 0.14);
      seta.setAlpha(alvo > fim + 4 ? 0.5 + 0.5 * Math.sin(this.time.now / 250) : 0);
    });
    while ((await this.botoes([T.verCifra, T.seguir])) === 0) await this.mostrarCifra();
    soltar();
    parar();
    this.input.off('wheel', rodar);
    seta.destroy();
    await this.mover([papel, carta], { alpha: 0, duration: 500 });
    carta.clearMask();
    [papel, carta, janela].forEach((o) => o.destroy());
  }

  async mostrarCifra() {
    const fundo = this.add.rectangle(0, 0, LARGURA, ALTURA, 0x23264a, 0.92).setOrigin(0).setDepth(50).setInteractive();
    const titulo = texto(this, MEIO, 20, T.cifra, 18, { fontStyle: '600', color: '#ffd75e' }).setOrigin(0.5).setDepth(51);
    const img = this.add.image(MEIO, 134, 'cifra').setDepth(51);
    img.setScale(Math.min(440 / img.width, 196 / img.height));
    await this.botoes([T.fechar], 252);
    [fundo, titulo, img].forEach((o) => o.destroy());
  }

  // ---------------------------------------------------------------- 3) o verso dela
  async mostrarVerso() {
    this.noite = this.add.rectangle(0, 0, LARGURA, ALTURA, 0x14121f).setOrigin(0).setDepth(24).setAlpha(0);
    await this.mover(this.noite, { alpha: 0.94, duration: 800 });
    const velas = [-64, 64].map((dx) => this.add.sprite(MEIO + dx, 236, 'vela').setOrigin(0.5, 1).setScale(2.4).setDepth(26).play('vela').setAlpha(0));
    const a = texto(this, MEIO, 62, estado.verso ? T.seuVerso : '', 16, { color: '#c9b48a' }).setOrigin(0.5).setDepth(26).setAlpha(0);
    const b = texto(this, MEIO, 122, estado.verso || T.semVerso, 25, { fontStyle: '600', color: '#ffe27a', align: 'center', lineSpacing: 4, wordWrap: { width: 400 } }).setOrigin(0.5).setDepth(26).setAlpha(0);
    await this.mover([a, ...velas], { alpha: 1, duration: 700 });
    await this.mover(b, { alpha: 1, duration: 1200 });
    await this.tocarParaSeguir(4500);
    await this.mover([a, b, ...velas], { alpha: 0, duration: 700 });
    [a, b, ...velas].forEach((o) => o.destroy());
  }

  /** Espera ela tocar na tela, ou o tempo passar. */
  tocarParaSeguir(ms) {
    return new Promise((ok) => {
      const fim = () => { relogio.remove(); soltar(); ok(); };
      const relogio = this.time.delayedCall(ms, fim);
      const soltar = this.ouvir({ descer: fim });
    });
  }

  // ---------------------------------------------------------------- 4) vocês
  async mostrarNos() {
    const cena = TEM_FOTO ? this.add.image(MEIO, ALTURA / 2, 'final-nos') : this.desenharNos();
    if (TEM_FOTO) cena.setScale(LARGURA / cena.width);
    cena.setDepth(30).setAlpha(0);
    await this.mover(cena, { alpha: 1, duration: 1400 });
    await this.esperar(1800);
    const faixa = this.add.rectangle(0, ALTURA - 58, LARGURA, 58, 0x14121f, 0.82).setOrigin(0).setDepth(31).setAlpha(0);
    const frase = texto(this, MEIO, ALTURA - 29, T.mensagem, 17, { align: 'center', fontStyle: '600', wordWrap: { width: 440 } }).setOrigin(0.5).setDepth(32).setAlpha(0);
    await this.mover([faixa, frase], { alpha: 1, duration: 800 });
    await this.tocarParaSeguir(6500);
    this.noite.setDepth(40).setAlpha(0);
    await this.mover(this.noite, { alpha: 1, duration: 900 });
    [cena, faixa, frase].forEach((o) => o.destroy());
  }

  /** Enquanto a ilustração não chega: os dois, com o capuz dele e os três cachorros, juntos pela primeira vez. */
  desenharNos() {
    const c = this.add.container(0, 0);
    const poe = (o) => { c.add(o); return o; };
    const g = poe(this.add.graphics());
    [0x232756, 0x2d3166, 0x3a3f7a, 0x4b518f].forEach((cor, i) => g.fillStyle(cor).fillRect(0, i * 44, LARGURA, 45));
    for (let i = 0; i < 46; i++) g.fillStyle(0xffffff, 0.8).fillRect((i * 97) % LARGURA, (i * 53) % 140, 1 + (i % 2), 1 + (i % 2));
    g.fillStyle(0xdfe7f6).fillRect(0, 154, LARGURA, 116).fillStyle(0xf1f5fc).fillRect(0, 160, LARGURA, 110);
    const spr = (tex, x, y, e, anima) => { const s = poe(this.add.sprite(x, y, tex).setOrigin(0.5, 1).setScale(e)); if (anima) s.play(anima); return s; };
    for (const x of [36, 120, 360, 446]) { poe(criarHalo(this, x, 138, 60, 0xffc870).setAlpha(0.5)); spr('pinheirinho', x, 176, 2, 'pinheirinho'); }
    poe(criarHalo(this, 240, 120, 150, 0xffd080).setAlpha(0.6));
    spr('arvore', 240, 176, 1.7, 'arvore');
    spr('ela', 210, 200, 3);
    spr('capuz', 262, 200, 3);
    spr('hachi', 140, 206, 2.4, 'hachi');
    spr('slinky', 330, 206, 2.4, 'slinky');
    spr('doguinho', 386, 207, 2.6, 'doguinho');
    return c;
  }

  // ---------------------------------------------------------------- 5) créditos
  async creditos() {
    const grande = texto(this, MEIO, 118, T.feitoPor, 30, { fontStyle: '600', color: '#ffd75e', align: 'center', wordWrap: { width: 440 } }).setOrigin(0.5).setDepth(45).setAlpha(0);
    await this.mover(grande, { alpha: 1, duration: 1200 });
    await this.tocarParaSeguir(4200);
    await this.mover(grande, { y: 34, scale: 0.72, duration: 700, ease: 'Sine.inOut' });
    const lista = texto(this, MEIO, 64, T.creditos.join('\n'), 13, { align: 'center', lineSpacing: 5, wordWrap: { width: 440 } }).setOrigin(0.5, 0).setDepth(45).setAlpha(0);
    await this.mover(lista, { alpha: 1, duration: 800 });
    await this.botoes([T.voltar], 250);
  }
}
