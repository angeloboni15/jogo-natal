import { efeito } from '../audio/som.js';
import { CORES, LARGURA, ALTURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { estado } from '../data/estado.js';
import { criarHalo } from '../mapa/clima.js';

// Qual parte da chave cada mundo entrega (argola, haste, dentes).
export const PARTES = { maracuja: 0, cinema: 1, academia: 2 };
const X = LARGURA / 2, Y = 128;

/** Tela de "ganhou um pedaço da chave": o pedaço novo desce e se encaixa no lugar dele. */
export class Premio {
  constructor(cena) {
    this.cena = cena;
    this.aberto = false;
  }

  abrir(id, aoTerminar) {
    const c = this.cena;
    this.aberto = true;
    this.pronto = false;
    this.aoTerminar = aoTerminar;
    const fundo = c.add.rectangle(0, 0, LARGURA, ALTURA, 0x23264a, 0.82).setOrigin(0).setInteractive();
    fundo.on('pointerdown', () => this.fechar());
    const brilho = criarHalo(c, X, Y, 130, 0xffd75e).setAlpha(0);
    c.tweens.add({ targets: brilho, alpha: 0.9, duration: 900, yoyo: true, repeat: -1, hold: 200 });

    const pecas = Object.entries(PARTES).map(([dono, quadro]) => {
      const tem = estado.fragmentos.includes(dono);
      const p = c.add.image(X, Y, 'chave', quadro).setScale(3);
      if (!tem) p.setTintFill(0x3f4478);              // os que faltam aparecem só como sombra
      if (dono === id) {
        p.setY(Y - 170).setAngle(-25);
        c.tweens.add({ targets: p, y: Y, angle: 0, duration: 1000, ease: 'Bounce.out' });
        c.time.delayedCall(380, () => efeito('chave'));
      }
      return p;
    });
    const n = Math.max(1, Math.min(3, estado.fragmentos.length));
    const titulo = texto(c, X, 48, TEXTOS.chave.ganhou[n - 1], 28, { fontStyle: '600', color: '#ffd75e', stroke: CORES.tinta, strokeThickness: 6 })
      .setOrigin(0.5).setScale(0);
    c.tweens.add({ targets: titulo, scale: 1, delay: 700, duration: 350, ease: 'Back.out' });
    const seguir = texto(c, X, 228, TEXTOS.chave.continuar, 16).setOrigin(0.5).setAlpha(0);
    c.time.delayedCall(1400, () => { this.pronto = true; seguir.setAlpha(1); });
    this.corpo = c.add.container(0, 0, [fundo, brilho, ...pecas, titulo, seguir]).setDepth(80);
  }

  fechar() {
    if (!this.aberto || !this.pronto) return;
    this.aberto = false;
    this.cena.tweens.killTweensOf(this.corpo.list);
    this.corpo.destroy();
    this.aoTerminar?.();
  }
}
