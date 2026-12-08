import { efeito, musica } from '../audio/som.js';
import { ZOOM, CORES, texto } from '../config.js';
import { estado, salvar } from '../data/estado.js';
import { PECAS } from './cenario.js';

const VELOCIDADE = 72;
const ALCANCE = 26;        // distância para interagir

/**
 * Base de todos os lugares do jogo: ela andando, colisão, conversas, portas e salvamento.
 * Cada mapa desenha o cenário em create() e depois chama comecar().
 */
export class Mapa extends Phaser.Scene {
  trilha = ['vila', 0.5];                       // música e volume do lugar
  passo = 'neve';                               // som dos passos

  init(dados) {
    this.entrada = dados?.entrada || null;      // por onde ela chegou (se veio de outro mapa)
    this.tiles = 'vila';                        // tileset do mundo
    this.interativos = [];
    this.portas = [];
    this.luzes = [];
    this.saindo = false;
    this.emCena = false;                        // true durante uma ceninha: ela não anda nem interage
    this.andandoSozinha = false;                // anda sem o joystick, dentro de uma ceninha
    this.alturaFixa = null;                     // profundidade forçada dela (em cima de um móvel, por exemplo)
    this.copas = [];                            // árvores grandes que ficam transparentes com ela atrás
    this.neve = null;
    this.ui = null;
  }

  tocarTrilha() { const [nome, volume] = this.trilha; musica(nome, { volume }); }

  /** Prepara o espaço do mapa, em pixels. */
  preparar(larg, alt) {
    this.larg = larg;
    this.alt = alt;
    this.physics.world.setBounds(0, 0, larg, alt);
    this.solidos = this.physics.add.staticGroup();
  }

  bloquear(x, y, l, a) {
    const z = this.add.zone(x + l / 2, y + a / 2, l, a);
    this.physics.add.existing(z, true);
    this.solidos.add(z);
  }

  /** Peça do Serene Village. x,y = canto superior esquerdo. Quem está mais embaixo na tela fica na frente. */
  colocar(nome, x, y) {
    const { base: [bx, by, bl, ba] } = PECAS[nome];
    const img = this.add.image(x, y, this.tiles, nome).setOrigin(0).setDepth(y + by + ba);
    this.bloquear(x + bx, y + by, bl, ba);
    return img;
  }

  /** Enfeite, morador ou móvel apoiado em x,y (centro da base). base = [largura, altura] que bloqueia. */
  apoiar(textura, x, y, { base, quadro, anima } = {}) {
    const s = this.add.sprite(x, y, textura, quadro).setOrigin(0.5, 1).setDepth(y);
    if (anima) s.play({ key: textura, startFrame: Math.round(x + y) % 2 });
    if (base) this.bloquear(x - base[0] / 2, y - base[1], base[0], base[1]);
    return s;
  }

  /**
   * Algo com que dá para interagir.
   * aoInteragir: função própria, ou conversa: { nome, falas } (ou função que devolve isso). depois(resposta): roda no fim da conversa.
   * perguntar: termina com [Sim] [Não]. altura: onde fica o "!". alvo: objeto que se mexe.
   * ativo: função que diz se ele está valendo agora.
   */
  interativo({ x, y, altura = 26, alcance = ALCANCE, ...resto }) {
    this.interativos.push({ x, y, altura, alcance, ...resto });
  }

  /** Área que dispara algo quando ela anda para dentro, na direção indicada. */
  porta(x, y, l, a, direcao, aoEntrar) {
    this.portas.push({ area: new Phaser.Geom.Rectangle(x, y, l, a), direcao, aoEntrar });
  }

  /** entradas: { nome: { x, y, direcao } }. "padrao" é usada quando não há outra. */
  comecar(entradas, padrao, { zoom = ZOOM, centro = null } = {}) {
    const continua = !this.entrada && estado.cena === this.scene.key && Number.isFinite(estado.x) && Number.isFinite(estado.y);
    let p = continua ? { x: estado.x, y: estado.y, direcao: estado.direcao } : entradas[this.entrada] || entradas[padrao];
    const preso = this.solidos.getChildren().some(({ body: b }) => p.x + 4 > b.x && p.x - 4 < b.right && p.y - 1 > b.y && p.y - 5 < b.bottom);
    if (preso) p = entradas[padrao];            // o mapa mudou desde o último save

    this.direcao = p.direcao || 'baixo';
    this.sombra = this.add.ellipse(p.x, p.y, 12, 5, 0x3a3a50, 0.25).setDepth(-5);
    this.ela = this.physics.add.sprite(p.x, p.y, 'ela').setOrigin(0.5, 1).setCollideWorldBounds(true);
    this.ela.body.setSize(10, 6).setOffset(3, 18);
    this.ela.play(`ela-parada-${this.direcao}`);
    this.physics.add.collider(this.ela, this.solidos);

    this.balao = this.add.container(0, 0, [
      this.add.graphics().fillStyle(CORES.nTinta).fillRoundedRect(-7, -8, 14, 16, 4).fillStyle(CORES.nCreme).fillRoundedRect(-6, -7, 12, 14, 3),
      texto(this, 0, 0, '!', 13, { color: CORES.vermelho, fontStyle: '600' }).setOrigin(0.5),
    ]).setDepth(9600).setVisible(false);

    const cam = this.cameras.main.setOrigin(0.5).setZoom(zoom).fadeIn(400, 35, 38, 74);
    if (centro) cam.centerOn(centro.x, centro.y);
    else cam.setBounds(0, 0, this.larg, this.alt).startFollow(this.ela, false, 1, 1, 0, 8);

    this.scene.launch('Interface', { mapa: this });
    this.ui = this.scene.get('Interface');
    this.ui.events.on('acao', this.interagir, this);

    // Salvamento automático: a cada 3 segundos e ao sair/minimizar.
    this.time.addEvent({ delay: 3000, loop: true, callback: this.guardar, callbackScope: this });
    const aoEsconder = () => this.guardar();
    document.addEventListener('visibilitychange', aoEsconder);
    window.addEventListener('pagehide', aoEsconder);
    this.events.once('shutdown', () => {
      this.ui.events.off('acao', this.interagir, this);
      document.removeEventListener('visibilitychange', aoEsconder);
      window.removeEventListener('pagehide', aoEsconder);
    });
    this.guardar();
    this.tocarTrilha();
    this.proximoPasso = 0;
  }

  maisPerto() {
    let melhor = null, menor = 1;
    for (const i of this.interativos) {
      if (i.ativo && !i.ativo()) continue;
      const { x, y } = i.alvo || i;
      const d = Phaser.Math.Distance.Between(this.ela.x, this.ela.y, x, y) / i.alcance;
      if (d < menor) { menor = d; melhor = i; }
    }
    return melhor;
  }

  interagir() {
    const i = this.maisPerto();
    if (!i || this.ui.ocupada || this.saindo || this.emCena) return;
    const alvo = i.alvo || i;
    const dx = alvo.x - this.ela.x, dy = alvo.y - this.ela.y;
    this.direcao = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'direita' : 'esquerda') : (dy > 0 ? 'baixo' : 'cima');
    if (i.aoInteragir) { i.aoInteragir(); return; }
    this.falar(typeof i.conversa === 'function' ? i.conversa() : i.conversa, i.depois, typeof i.perguntar === 'function' ? i.perguntar() : i.perguntar);
  }

  falar(conversa, depois, perguntar = false) {
    const v = this.cameras.main.worldView;
    const emCima = (this.ela.y - v.y) / v.height > 0.61;
    this.ui.falar(conversa, (resposta) => { depois?.(resposta); this.guardar(); }, { emCima, perguntar });
  }

  /** Fala que pode ser esperada com await. */
  dizer(conversa) { return new Promise((ok) => { this.falar(conversa, ok); }); }

  esperar(ms) { return new Promise((ok) => { this.time.delayedCall(ms, ok); }); }

  /** Abre um minigame por cima do mapa, que fica pausado. Devolve o resultado dele. Depois, chamar voltar(). */
  jogar(cena, dados = {}) {
    if (!this.scene.isPaused()) {
      this.guardar();
      this.ela.setVelocity(0, 0);
      this.ui.scene.sleep();
      this.scene.pause();
    }
    return new Promise((ok) => { this.scene.launch(cena, { ...dados, aoTerminar: ok }); });
  }

  /** Volta do minigame para o mapa. */
  voltar() {
    this.ui.scene.wake();
    this.scene.resume();
    this.tocarTrilha();
    return this.esperar(300);
  }

  guardar() {
    if (this.saindo) return;
    estado.cena = this.scene.key;
    // No meio de uma ceninha ela pode estar num lugar impossível: aí vale a última posição.
    if (!this.emCena) Object.assign(estado, { x: Math.round(this.ela.x), y: Math.round(this.ela.y), direcao: this.direcao });
    salvar();
  }

  /** Vai para outro mapa, com a tela escurecendo. */
  irPara(cena, entrada) {
    if (this.saindo) return;
    this.guardar();
    this.saindo = true;
    efeito('porta');
    this.ela.setVelocity(0, 0);
    this.cameras.main.fadeOut(300, 35, 38, 74);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop('Interface');
      this.scene.start(cena, { entrada });
    });
  }

  /** Botão Menu: volta para a tela de título. */
  sair() {
    if (this.saindo) return;
    this.guardar();
    this.saindo = true;
    this.scene.stop('Interface');
    this.scene.start('Titulo');
  }

  update(tempo, delta) {
    this.neve?.update(tempo, delta);
    if (!this.ui?.dialogo || this.saindo) return;      // a interface ainda está abrindo, ou já estamos saindo
    const v = this.emCena ? Phaser.Math.Vector2.ZERO : this.ui.direcao();
    this.ela.setVelocity(v.x * VELOCIDADE, v.y * VELOCIDADE);
    const andando = v.x !== 0 || v.y !== 0;
    if (andando) {
      if (Math.abs(v.x) > Math.abs(v.y)) this.direcao = v.x > 0 ? 'direita' : 'esquerda';
      else this.direcao = v.y > 0 ? 'baixo' : 'cima';
    }
    this.ela.play(`ela-${andando || this.andandoSozinha ? 'anda' : 'parada'}-${this.direcao}`, true);
    if ((andando || this.andandoSozinha) && tempo > this.proximoPasso) { efeito(this.passo); this.proximoPasso = tempo + 290; }
    this.ela.setDepth(this.alturaFixa ?? this.ela.y);
    this.sombra.setPosition(this.ela.x, this.ela.y - 1);
    for (const c of this.copas) {
      const atras = this.ela.y < c.y && this.ela.y > c.y - c.height + 6 && Math.abs(this.ela.x - c.x) < c.width / 2;
      c.alpha = Phaser.Math.Linear(c.alpha, atras ? 0.45 : 1, 0.15);
    }

    if (andando) {
      const p = this.portas.find((q) => q.direcao === this.direcao && q.area.contains(this.ela.x, this.ela.y));
      if (p) { this.ela.setVelocity(0, 0); p.aoEntrar(); return; }
    }

    const i = this.ui.ocupada || this.emCena ? null : this.maisPerto();
    this.ui.acao.acender(Boolean(i));
    this.balao.setVisible(Boolean(i));
    if (i) {
      const { x, y } = i.alvo || i;
      this.balao.setPosition(x, Math.max(y - i.altura, this.cameras.main.worldView.y + 12) + Math.sin(tempo / 220) * 1.5);
    }
  }
}
