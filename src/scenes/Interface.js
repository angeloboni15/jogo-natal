import { CORES, cameraFixa, LARGURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { objetivoAtual } from '../data/objetivo.js';
import { Joystick } from '../ui/Joystick.js';
import { BotaoAcao } from '../ui/BotaoAcao.js';
import { Dialogo } from '../ui/Dialogo.js';
import { Premio } from '../ui/Premio.js';
import { criarBotao } from '../ui/Botao.js';
import { criarBotaoSom } from '../ui/BotaoSom.js';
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
    this.som = criarBotaoSom(this, LARGURA - 84, 20);
    this.cheia = criarBotao(this, LARGURA - 148, 20, TEXTOS.avisos.telaCheia, entrarTelaCheia, { largura: 80, altura: 22, tamanho: 13 });
    this.placa = this.add.graphics();
    this.objetivo = texto(this, 18, 20, '', 13, { fontStyle: '600' }).setOrigin(0, 0.5);
    this.mostrado = null;
    this.dialogo = new Dialogo(this);
    this.premio = new Premio(this);

    // Teclado, para testar no computador: setas ou WASD + espaço.
    this.teclas = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D');
    for (const t of ['SPACE', 'ENTER', 'E']) {
      this.input.keyboard.on(`keydown-${t}`, (e) => {
        if (e.repeat) return;
        if (this.premio.aberto) this.premio.fechar();
        else if (this.dialogo.aberto) this.dialogo.avancar();
        else this.events.emit('acao');
      });
    }
  }

  /** Tem conversa ou prêmio na tela? */
  get ocupada() { return this.dialogo.aberto || this.premio.aberto; }

  /** Direção pedida pelo joystick ou pelo teclado (vetor de tamanho 0 a 1). */
  direcao() {
    if (this.ocupada) return Phaser.Math.Vector2.ZERO;
    const t = this.teclas;
    const v = new Phaser.Math.Vector2(
      (t.RIGHT.isDown || t.D.isDown) - (t.LEFT.isDown || t.A.isDown),
      (t.DOWN.isDown || t.S.isDown) - (t.UP.isDown || t.W.isDown),
    );
    return v.lengthSq() ? v.normalize() : this.joystick.direcao;
  }

  falar(conversa, aoTerminar, opcoes) {
    this.controles(false);
    this.dialogo.abrir(conversa, (r) => { this.controles(true); aoTerminar?.(r); }, opcoes);
  }

  /** Mostra o pedaço da chave que ela acabou de ganhar. */
  mostrarFragmento(id, aoTerminar) {
    this.controles(false);
    this.premio.abrir(id, () => { this.controles(true); aoTerminar?.(); });
  }

  controles(sim) {
    this.joystick.mostrar(sim);
    this.acao.mostrar(sim);
    this.menu.setVisible(sim);
    this.som.setVisible(sim);
    this.objetivo.setVisible(sim);
    this.placa.setVisible(sim);
  }

  /** Atualiza a plaquinha de objetivo; pisca quando muda. */
  atualizarObjetivo() {
    const novo = objetivoAtual(this.mapa.scene.key);
    if (novo === this.mostrado) return;
    const mudou = this.mostrado !== null;
    this.mostrado = novo;
    this.objetivo.setText(novo);
    this.placa.clear().fillStyle(CORES.nTinta, 0.8).fillRoundedRect(8, 9, this.objetivo.width + 20, 22, 6);
    if (mudou) this.tweens.add({ targets: [this.placa, this.objetivo], alpha: { from: 0.2, to: 1 }, duration: 260, repeat: 2 });
  }

  update() {
    this.atualizarObjetivo();
    this.cheia.setVisible(!this.ocupada && ehCelular() && !emTelaCheia());
  }
}
