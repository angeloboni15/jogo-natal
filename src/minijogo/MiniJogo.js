import { efeito, musica } from '../audio/som.js';
import { CORES, LARGURA, ZOOM, cameraFixa, texto } from '../config.js';
import { criarBotaoSom } from '../ui/BotaoSom.js';
import { Dialogo } from '../ui/Dialogo.js';

/** Base dos minigames: faixa de aviso, barra de progresso, dedo, tropeços e o caminho de volta para o mapa. */
export class MiniJogo extends Phaser.Scene {
  init(dados) {
    this.aoTerminar = dados.aoTerminar;
    this.tropecos = 0;
  }

  /** Chamar no create(), depois de desenhar o fundo. */
  preparar(trilha, volume = 0.45) {
    if (trilha) musica(trilha, { volume });
    criarBotaoSom(this, LARGURA - 22, 22).setDepth(45);
    this.faixa = this.add.graphics().setDepth(40);
    this.aviso = texto(this, LARGURA / 2, 24, '', 18, { fontStyle: '600' }).setOrigin(0.5).setDepth(41);
    this.dialogo = new Dialogo(this);
    this.input.keyboard.on('keydown-SPACE', () => this.dialogo.avancar());
    cameraFixa(this);
    this.cameras.main.fadeIn(350, 35, 38, 74);
  }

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
    efeito('erro');
    this.avisar(frase, false);
    this.time.delayedCall(1400, () => { if (this.aviso.text === frase) this.avisar(this.instrucao); });
    this.cameras.main.shake(140, 0.004);
  }

  esperar(ms) { return new Promise((ok) => { this.time.delayedCall(ms, ok); }); }

  mover(alvo, para) { return new Promise((ok) => { this.tweens.add({ targets: alvo, ...para, onComplete: ok }); }); }

  pular(alvo) { this.tweens.add({ targets: alvo, scaleY: alvo.scaleY * 1.08, duration: 110, yoyo: true }); }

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

  /** Escurece, fecha o minigame e devolve o resultado para o mapa. */
  sair(resultado) {
    this.cameras.main.fadeOut(350, 35, 38, 74);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop();
      this.aoTerminar(resultado);
    });
  }
}
