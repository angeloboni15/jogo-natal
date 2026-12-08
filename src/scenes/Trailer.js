import { efeito, musica, saltarPara, silenciar } from '../audio/som.js';
import { LARGURA, ALTURA, cameraFixa, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { montarFilme, pedirImagens } from '../cinema/planos.js';
import { criarBotao } from '../ui/Botao.js';

const T = TEXTOS.trailer;
const FAIXA = { cima: 16, baixo: 58 };            // barras de cinema
const JANELA = ALTURA - FAIXA.cima - FAIXA.baixo;
const MEIO = FAIXA.cima + JANELA / 2;
const { Linear, Clamp } = Phaser.Math;

// Cada gênero tem o seu jeito de filmar: ritmo dos planos, das letras e da passagem entre eles.
// inicio e climax: segundos da trilha em que o filme começa e em que entra o título.
const ESTILO = {
  romance: { inicio: 0, climax: 34.2, letra: 38, leitura: 1400, troca: 420, cor: '#ffb3a8', fundo: 0x3a1c2c, neve: 0xffffff, treme: 0 },
  suspense: { inicio: 9, climax: 35, letra: 46, leitura: 1300, troca: 550, cor: '#ffc873', fundo: 0x0c0e1c, neve: 0xaab4d8, treme: 0, escuro: true },
  bastidores: { inicio: 0, climax: 43, letra: 26, leitura: 1400, troca: 130, cor: '#ffe27a', fundo: 0x5c1a26, neve: 0, treme: 1.6 },
};

/** Exibição do teaser: contagem de filme antigo, cinco planos que contam a história, título e direção. */
export class Trailer extends Phaser.Scene {
  constructor() { super('Trailer'); }

  init({ clima, virada, aoTerminar }) {
    this.aoTerminar = aoTerminar;
    this.filme = montarFilme(clima, virada);
    this.estilo = ESTILO[clima];
    this.plano = null;
  }

  preload() { pedirImagens(this, this.filme.planos.map((p) => p.imagem)); }

  create() {
    cameraFixa(this);
    this.add.rectangle(0, 0, LARGURA, ALTURA, 0x0c0a12).setOrigin(0);
    this.barras = this.add.graphics().setDepth(20).fillStyle(0x0c0a12).fillRect(0, 0, LARGURA, FAIXA.cima).fillRect(0, ALTURA - FAIXA.baixo, LARGURA, FAIXA.baixo);
    this.legenda = texto(this, LARGURA / 2, ALTURA - FAIXA.baixo / 2, '', 17, { align: 'center', lineSpacing: 2, wordWrap: { width: 440 } }).setOrigin(0.5).setDepth(21);
    this.pelicula = this.add.graphics().setDepth(15);
    if (this.estilo.escuro) this.sombrear();
    this.criarNeve();
    this.toque = null;
    const tocou = () => this.toque?.();
    this.input.on('pointerdown', tocou).on('pointerdownoutside', tocou);
    this.input.keyboard.on('keydown-SPACE', tocou);
    this.exibir();
  }

  mover(alvo, para) { return new Promise((ok) => { this.tweens.add({ targets: alvo, ...para, onComplete: ok }); }); }

  /** Espera um tempo, ou até ela tocar na tela. */
  pausa(ms) {
    return new Promise((ok) => {
      const fim = () => { relogio.remove(); this.toque = null; ok(); };
      const relogio = this.time.delayedCall(ms, fim);
      this.toque = fim;
    });
  }

  async exibir() {
    silenciar(300);
    await this.contagem();
    musica(`filme-${this.filme.clima}`, { volume: 0.6, de: this.estilo.inicio, loop: false, fade: 300, reiniciar: true });
    await this.cartela(T.apresenta, '', 1500);
    for (const p of this.filme.planos) await this.mostrarPlano(p);
    await this.titulo();
    const ultima = await this.mostrarPlano({ imagem: 'tr-final-direcao', camera: [[0.42, 0.4, 1.7], [0.5, 0.5, 1.04]], fala: T.direcao.replace('{nome}', TEXTOS.jogo.nomeDela) }, true);
    await this.escrever(T.semelhanca);
    await this.pausa(1600);

    this.legenda.setText('');
    const botoes = [
      criarBotao(this, 138, ALTURA - 26, T.deNovo, () => escolher(true), { largura: 176, altura: 32 }),
      criarBotao(this, 342, ALTURA - 26, T.continuar, () => escolher(false), { largura: 176, altura: 32 }),
    ];
    botoes.forEach((b) => b.setDepth(30));
    const escolher = async (repetir) => {
      botoes.forEach((b) => b.destroy());
      await this.mover(ultima, { alpha: 0, duration: 350 });
      ultima.destroy();
      this.plano = null;
      if (repetir) { this.exibir(); return; }
      this.scene.stop();
      this.aoTerminar();
    };
  }

  /** 3, 2, 1 de projetor antigo. */
  async contagem() {
    const g = this.add.graphics().setDepth(12);
    const num = texto(this, LARGURA / 2, MEIO, '', 84, { fontStyle: '600', color: '#3a3430' }).setOrigin(0.5).setDepth(13);
    for (const n of [3, 2, 1]) {
      num.setText(String(n));
      efeito('bip');
      efeito('projetor');
      const giro = { v: 0 };
      await this.mover(giro, {
        v: 1, duration: 560,
        onUpdate: () => {
          g.clear().fillStyle(0xd8ccb0).fillRect(0, FAIXA.cima, LARGURA, JANELA);
          g.fillStyle(0xb8aa8c).slice(LARGURA / 2, MEIO, 320, -Math.PI / 2, -Math.PI / 2 + giro.v * Math.PI * 2).fillPath();
          g.lineStyle(3, 0x3a3430).strokeCircle(LARGURA / 2, MEIO, 66).strokeCircle(LARGURA / 2, MEIO, 78);
          g.lineBetween(0, MEIO, LARGURA, MEIO).lineBetween(LARGURA / 2, FAIXA.cima, LARGURA / 2, ALTURA - FAIXA.baixo);
        },
      });
    }
    g.destroy();
    num.destroy();
  }

  /** Cartela escura com um texto no meio. */
  async cartela(linha1, linha2, ms) {
    const a = texto(this, LARGURA / 2, MEIO + (linha2 ? -14 : 14), linha1, 20, { align: 'center' }).setOrigin(0.5).setDepth(25).setAlpha(0);
    const b = texto(this, LARGURA / 2, MEIO + 18, linha2, 20, { fontStyle: '600', color: this.estilo.cor }).setOrigin(0.5).setDepth(25).setAlpha(0);
    await this.mover([a, b], { alpha: 1, duration: 450 });
    await this.pausa(ms);
    await this.mover([a, b], { alpha: 0, duration: 350 });
    a.destroy();
    b.destroy();
  }

  /** Um plano do filme: a câmera anda pela imagem enquanto a frase aparece. */
  async mostrarPlano({ imagem, camera, fala }, manter = false) {
    const { troca, leitura, letra } = this.estilo;
    const img = this.add.image(LARGURA / 2, MEIO, imagem).setDepth(5).setAlpha(0);
    const [[u, v, zoom], [u2, v2, zoom2]] = camera;
    const cam = { u, v, zoom };
    this.plano = { img, cam };
    this.enquadrar();
    // A câmera chega ao destino junto com o fim da frase, para a surpresa aparecer na hora certa.
    const duration = troca + fala.length * letra * 1.25 + leitura * 0.5;
    this.tweens.add({ targets: cam, u: u2, v: v2, zoom: zoom2, duration, ease: 'Sine.inOut' });
    this.legenda.setText('');
    await this.mover(img, { alpha: 1, duration: troca });
    await this.escrever(fala);
    await this.pausa(leitura);
    if (manter) return img;
    this.legenda.setText('');
    await this.mover(img, { alpha: 0, duration: troca });
    img.destroy();
    this.plano = null;
    return null;
  }

  /** Posiciona a imagem para que o ponto da câmera fique no centro, sem nunca mostrar a beirada. */
  enquadrar() {
    if (!this.plano) return;
    const { img, cam } = this.plano;
    const e = (LARGURA / img.width) * cam.zoom;
    const l = img.width * e, a = img.height * e, { treme } = this.estilo;
    const mx = treme * Math.sin(this.time.now / 90), my = treme * Math.sin(this.time.now / 70 + 2);
    const dx = Clamp((0.5 - cam.u) * l + mx, -(l - LARGURA) / 2, (l - LARGURA) / 2);
    const dy = Clamp((0.5 - cam.v) * a + my, -(a - JANELA) / 2, (a - JANELA) / 2);
    img.setScale(e).setPosition(LARGURA / 2 + dx, MEIO + dy);
  }

  /** Escreve a legenda letra por letra, com uma respirada nos pontos. Um toque completa. */
  escrever(frase) {
    const linhas = this.legenda.getWrappedText(frase).map((l) => l.trim()).join('\n');
    return new Promise((ok) => {
      let i = 0, relogio = null;
      const fim = () => { relogio?.remove(); this.toque = null; this.legenda.setText(linhas); ok(); };
      const proxima = () => {
        i += 1;
        this.legenda.setText(linhas.slice(0, i));
        if (i >= linhas.length) { fim(); return; }
        relogio = this.time.delayedCall(/[.!?]/.test(linhas[i - 1]) && linhas[i] !== '"' ? this.estilo.letra * 9 : this.estilo.letra, proxima);
      };
      this.toque = fim;
      proxima();
    });
  }

  /** Título do filme, tela cheia. */
  async titulo() {
    const { fundo, cor } = this.estilo;
    const tela = this.add.rectangle(0, 0, LARGURA, ALTURA, fundo).setOrigin(0).setDepth(22).setAlpha(0);
    const nome = texto(this, LARGURA / 2, 118, this.filme.titulo, 46, { fontStyle: '600', color: cor, stroke: '#14101c', strokeThickness: 8, align: 'center' }).setOrigin(0.5).setDepth(24).setAlpha(0).setScale(1.5);
    const chamada = texto(this, LARGURA / 2, 172, this.filme.chamada, 18, { align: 'center', wordWrap: { width: 430 } }).setOrigin(0.5).setDepth(24).setAlpha(0);
    const estreia = texto(this, LARGURA / 2, 226, T.estreia, 14, { color: cor }).setOrigin(0.5).setDepth(24).setAlpha(0);
    await this.mover(tela, { alpha: 1, duration: 300 });
    saltarPara(this.estilo.climax);
    efeito('impacto');
    this.cameras.main.flash(180, 255, 240, 210);
    await this.mover(nome, { alpha: 1, scale: 1, duration: 420, ease: 'Back.out' });
    this.cameras.main.shake(160, 0.005);
    await this.pausa(700);
    await this.mover(chamada, { alpha: 1, duration: 500 });
    await this.pausa(1700);
    await this.mover(estreia, { alpha: 1, duration: 400 });
    await this.pausa(1300);
    await this.mover([tela, nome, chamada, estreia], { alpha: 0, duration: 400 });
    [tela, nome, chamada, estreia].forEach((o) => o.destroy());
  }

  /** Cantos escuros, para o suspense. */
  sombrear() {
    const chave = 'vinheta';
    if (!this.textures.exists(chave)) {
      const t = this.textures.createCanvas(chave, 120, 68);
      const grad = t.context.createRadialGradient(60, 34, 14, 60, 34, 68);
      grad.addColorStop(0, 'rgba(6,6,18,0)');
      grad.addColorStop(1, 'rgba(6,6,18,0.92)');
      t.context.fillStyle = grad;
      t.context.fillRect(0, 0, 120, 68);
      t.refresh();
    }
    const s = this.add.image(LARGURA / 2, MEIO, chave).setDisplaySize(LARGURA, JANELA).setDepth(14);
    s.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.tweens.add({ targets: s, alpha: 0.7, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  criarNeve() {
    const { neve } = this.estilo;
    this.flocos = neve ? Array.from({ length: 34 }, (_, i) => ({
      f: this.add.rectangle(0, 0, 1 + (i % 3), 1 + (i % 3), neve, 0.75).setDepth(13), x: (i * 83) % LARGURA, y: (i * 47) % JANELA, v: 16 + (i % 5) * 9,
    })) : [];
  }

  update(tempo, delta) {
    this.enquadrar();
    for (const p of this.flocos) {
      p.y = (p.y + (p.v * delta) / 1000) % JANELA;
      p.f.setPosition(p.x + Math.sin(tempo / 900 + p.x) * 8, FAIXA.cima + p.y).setVisible(Boolean(this.plano));
    }
    // Tremidinha e riscos de película.
    if (Math.floor(tempo / 70) === this.passo) return;
    this.passo = Math.floor(tempo / 70);
    this.pelicula.clear().fillStyle(0x000000, Linear(0, 0.1, Math.random())).fillRect(0, 0, LARGURA, ALTURA);
    for (let i = 0; i < 2; i++) if (Math.random() < 0.3) this.pelicula.fillStyle(0xffffff, 0.2).fillRect(Math.random() * LARGURA, 0, 1, ALTURA);
    for (let i = 0; i < 4; i++) this.pelicula.fillStyle(0xffffff, 0.4).fillRect(Math.random() * LARGURA, Math.random() * ALTURA, 1, 2);
  }
}
