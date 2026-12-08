import { ZOOM, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { estado, salvar } from '../data/estado.js';
import { Mapa } from '../mapa/Mapa.js';
import { CAVERNA, criarHalo, criarLuz } from '../mapa/clima.js';

const T = TEXTOS.caverna;
const L = 288, A = 208;
const LIVRO = { x: 144, y: 138 };

/** Caverna secreta: velas em círculo e o manual do Pritchard no centro. */
export class Caverna extends Mapa {
  trilha = ['academia', 0.34];
  passo = 'pedra';

  constructor() { super('Caverna'); }

  create() {
    this.add.image(0, 0, 'academia-caverna').setOrigin(0).setDepth(-10);
    this.preparar(L, A);
    this.paredes();
    this.velas = [];
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * (Math.PI / 4);
      this.velas.push(this.apoiar('vela', 144 + Math.cos(a) * 84, 130 + Math.sin(a) * 42, { base: [8, 4], quadro: 0 }));
    }
    this.pedestal = this.apoiar('pedestal', LIVRO.x, LIVRO.y, { base: [30, 12] });
    this.luzes.push({ x: 144, y: 204, raio: 70, forca: 1, cor: 0xffe2a8, halo: 24 }, { x: LIVRO.x, y: 118, raio: 64, forca: 0.8, halo: 22 });
    this.escuro = criarLuz(this, L, A, this.luzes, { ambiente: CAVERNA });
    if (this.terminou) this.iluminar(0);

    this.interativo({ ...LIVRO, altura: 46, alcance: 32, aoInteragir: () => this.abrirLivro() });
    this.porta(124, A - 18, 40, 20, 'baixo', () => this.irPara('Academia', 'passagem'));
    this.comecar({ sala: { x: 144, y: A - 24, direcao: 'cima' } }, 'sala', { zoom: Math.round(ZOOM * 1.34), centro: { x: L / 2, y: A / 2 } });
  }

  get terminou() { return estado.fragmentos.includes('academia'); }

  /** O chão da caverna é oval: fecha o resto, fileira por fileira. */
  paredes() {
    for (let y = 0; y < A; y += 6) {
      const dy = (y + 3 - 124) / 68;
      let meio = Math.abs(dy) < 1 ? 120 * Math.sqrt(1 - dy * dy) : 0;
      if (y > 180) meio = Math.max(meio, 16);           // corredor da saída
      if (meio < 8) { this.bloquear(0, y, L, 6); continue; }
      this.bloquear(0, y, 144 - meio, 6);
      this.bloquear(144 + meio, y, L, 6);
    }
  }

  /** Velas acesas e o verso dela na parede. */
  iluminar(ms = 900) {
    this.pedestal.setFrame(1);
    this.velas.forEach((v, i) => {
      v.play({ key: 'vela', startFrame: i % 2 });
      const h = criarHalo(this, v.x, v.y - 14, 34, 0xffb850).setDepth(9100).setAlpha(0);
      this.tweens.add({ targets: h, alpha: 0.75, duration: ms || 1, delay: ms ? i * 110 : 0, onComplete: () => this.tweens.add({ targets: h, alpha: 0.5, duration: 900 + i * 90, yoyo: true, repeat: -1 }) });
    });
    this.tweens.add({ targets: this.escuro, alpha: 0.35, duration: ms || 1 });
    const verso = estado.verso || TEXTOS.final.semVerso;
    const t = texto(this, 144, 40, verso, 9, { color: '#fff0c0', fontStyle: '600', align: 'center', wordWrap: { width: 138 } }).setOrigin(0.5).setDepth(9200).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, duration: ms || 1, delay: ms });
  }

  async abrirLivro() {
    if (this.terminou) { this.falar(T.depois); return; }
    await this.dizer(T.livro);
    const { verso } = await this.jogar('Ritual');
    // Salva já: se ela fechar o jogo agora, o verso e o pedaço estão garantidos.
    estado.verso = verso;
    estado.fragmentos.push('academia');
    salvar();
    await this.voltar();
    this.iluminar();
    await this.esperar(1800);
    this.ui.mostrarFragmento('academia', () => this.guardar());
  }
}
