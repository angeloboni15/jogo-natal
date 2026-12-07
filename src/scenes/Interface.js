import { cameraFixa, LARGURA } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { Joystick } from '../ui/Joystick.js';
import { BotaoAcao } from '../ui/BotaoAcao.js';
import { Dialogo } from '../ui/Dialogo.js';
import { criarBotao } from '../ui/Botao.js';
import { ehCelular, emTelaCheia, entrarTelaCheia } from '../ui/TelaCheia.js';

/** Tudo que fica por cima do mapa: joystick, botão de ação, diálogo e menu. */
export class Interface extends Phaser.Scene {
  constructor() { super('Interface'); }

  init({ mapa }) { this.mapa = mapa; }

  create() {
    cameraFixa(this);
    this.joystick = new Joystick(this);
    this.acao = new BotaoAcao(this, () => this.events.emit('acao'));
    this.menu = criarBotao(this, LARGURA - 36, 20, TEXTOS.avisos.menu, () => this.mapa.sair(), { largura: 52, altura: 22, tamanho: 13 });
    this.cheia = criarBotao(this, LARGURA - 112, 20, TEXTOS.avisos.telaCheia, entrarTelaCheia, { largura: 80, altura: 22, tamanho: 13 });
    this.dialogo = new Dialogo(this);

    // Teclado, para testar no computador: setas ou WASD + espaço.
    this.teclas = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D');
    for (const t of ['SPACE', 'ENTER', 'E']) {
      this.input.keyboard.on(`keydown-${t}`, (e) => {
        if (e.repeat) return;
        if (this.dialogo.aberto) this.dialogo.avancar();
        else this.events.emit('acao');
      });
    }
  }

  /** Direção pedida pelo joystick ou pelo teclado (vetor de tamanho 0 a 1). */
  direcao() {
    if (this.dialogo.aberto) return Phaser.Math.Vector2.ZERO;
    const t = this.teclas;
    const v = new Phaser.Math.Vector2(
      (t.RIGHT.isDown || t.D.isDown) - (t.LEFT.isDown || t.A.isDown),
      (t.DOWN.isDown || t.S.isDown) - (t.UP.isDown || t.W.isDown),
    );
    return v.lengthSq() ? v.normalize() : this.joystick.direcao;
  }

  falar(conversa, aoTerminar, emCima) {
    this.controles(false);
    this.dialogo.abrir(conversa, () => { this.controles(true); aoTerminar?.(); }, emCima);
  }

  controles(sim) {
    this.joystick.mostrar(sim);
    this.acao.mostrar(sim);
    this.menu.setVisible(sim);
  }

  update() {
    this.cheia.setVisible(!this.dialogo.aberto && ehCelular() && !emTelaCheia());
  }
}
