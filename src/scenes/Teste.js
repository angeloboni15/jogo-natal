import { ZOOM, CORES, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { estado, salvar } from '../data/estado.js';
import { MAPA_TESTE } from '../data/mapaTeste.js';
import { TILE, PECAS, registrarPecas, desenharChao, varal, enfeitarCasa } from '../mapa/cenario.js';
import { criarLuz, Neve } from '../mapa/clima.js';

const VELOCIDADE = 72;
const ALCANCE = 26;        // distância para interagir

/** Mapinha de teste da Etapa 1. */
export class Teste extends Phaser.Scene {
  constructor() { super('Teste'); }

  create() {
    registrarPecas(this);
    const chao = desenharChao(this, 'chao-teste', MAPA_TESTE.chao);
    this.larg = chao.width;
    this.alt = chao.height;
    this.physics.world.setBounds(0, 0, this.larg, this.alt);
    this.solidos = this.physics.add.staticGroup();
    this.interativos = [];
    this.luzes = [];

    this.montarLago();
    this.montarVila();
    this.montarCachorros();
    this.criarEla();
    criarLuz(this, this.larg, this.alt, this.luzes);
    this.neve = new Neve(this);

    this.balao = this.add.container(0, 0, [
      this.add.graphics().fillStyle(CORES.nTinta).fillRoundedRect(-7, -8, 14, 16, 4).fillStyle(CORES.nCreme).fillRoundedRect(-6, -7, 12, 14, 3),
      texto(this, 0, 0, '!', 13, { color: CORES.vermelho, fontStyle: '600' }).setOrigin(0.5),
    ]).setDepth(9600).setVisible(false);

    this.cameras.main.setZoom(ZOOM).setBounds(0, 0, this.larg, this.alt).startFollow(this.ela, false, 1, 1, 0, 8).fadeIn(400, 35, 38, 74);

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
  }

  bloquear(x, y, l, a) {
    const z = this.add.zone(x + l / 2, y + a / 2, l, a);
    this.physics.add.existing(z, true);
    this.solidos.add(z);
  }

  /** Coloca uma peça do tileset; quem está mais embaixo na tela é desenhado na frente. */
  colocar(nome, x, y) {
    const { a, base: [bx, by, bl, ba] } = PECAS[nome];
    this.add.image(x, y, 'vila', nome).setOrigin(0).setDepth(y + by + ba);
    this.bloquear(x + bx, y + by, bl, ba);
    return y + a;
  }

  montarLago() {
    MAPA_TESTE.chao.forEach((linha, y) => {
      const ini = linha.indexOf('~');
      if (ini >= 0) this.bloquear(ini * TILE + 2, y * TILE, (linha.lastIndexOf('~') - ini + 1) * TILE - 4, TILE);
    });
  }

  montarVila() {
    // Mata fechando as bordas do mapa (menos a saída do sul, que é só caminho).
    for (let c = 0; c < 36; c += 2) {
      this.colocar(`arvore${1 + (c * 7 % 4)}`, c * TILE, -20);
      if (c < 15 || c > 20) this.colocar(`arvore${1 + (c * 5 % 4)}`, c * TILE, 21 * TILE + 4);
    }
    for (let l = 2; l < 21; l += 2) {
      this.colocar(`arvore${1 + (l * 3 % 4)}`, -14, l * TILE - 12);
      this.colocar(`arvore${1 + (l * 5 % 4)}`, 34 * TILE + 14, l * TILE - 12);
    }

    for (const [nome, c, l] of MAPA_TESTE.casas) {
      const x = c * TILE, y = l * TILE, larg = PECAS[nome].l;
      this.colocar(nome, x, y);
      enfeitarCasa(this, nome, x, y);
      this.luzes.push({ x: x + larg / 2, y: y + 44, raio: larg, forca: 0.85, halo: 26 });
    }
    for (const [nome, c, l] of MAPA_TESTE.pecas) this.colocar(nome, c * TILE, l * TILE);
    const [, pc, pl] = MAPA_TESTE.pecas.find(([n]) => n === 'placa');
    this.interativos.push({ x: pc * TILE + 8, y: pl * TILE + 14, topo: pl * TILE - 8, conversa: TEXTOS.teste.placa });

    // Praça: árvore, presentes, postes e varais de luzinhas.
    const ax = 18 * TILE + 8, ay = 13 * TILE + 8;
    this.add.sprite(ax, ay, 'arvore').setOrigin(0.5, 1).setDepth(ay - 2).play('arvore');
    this.bloquear(ax - 13, ay - 11, 26, 10);
    this.luzes.push({ x: ax, y: ay - 40, raio: 100, forca: 1, halo: 46 }, { x: ax, y: ay - 88, raio: 34, forca: 0.8, halo: 18 });
    this.interativos.push({ x: ax, y: ay, topo: ay - 106, conversa: TEXTOS.teste.arvore });
    [[-27, 1, 0], [-18, 7, 1], [20, 2, 2], [29, 8, 0]].forEach(([dx, dy, q]) => {
      this.add.image(ax + dx, ay + dy, 'presentes', q).setOrigin(0.5, 1).setDepth(ay + dy);
      this.bloquear(ax + dx - 6, ay + dy - 7, 12, 6);
    });
    for (const [c, l] of MAPA_TESTE.postes) {
      const x = c * TILE + 8, y = l * TILE;
      this.add.image(x, y, 'poste').setOrigin(0.5, 1).setDepth(y);
      this.bloquear(x - 4, y - 6, 8, 5);
      this.luzes.push({ x, y: y - 31, raio: 62, forca: 0.95, halo: 22 });
    }
    const [[c1, l1], [c2]] = MAPA_TESTE.postes;
    varal(this, c1 * TILE + 8, l1 * TILE - 27, c2 - c1, l1 * TILE + 0.5);
    varal(this, c1 * TILE + 8, 17 * TILE - 27, c2 - c1, 17 * TILE + 0.5);
  }

  montarCachorros() {
    for (const [nome, c, l] of [['hachi', 10, 10]]) {
      const x = c * TILE + 8, y = l * TILE + 8;
      this.add.sprite(x, y, nome).setOrigin(0.5, 1).setDepth(y).play({ key: nome, startFrame: c % 2 });
      this.bloquear(x - 7, y - 7, 14, 6);
      this.interativos.push({ x, y, topo: y - 26, conversa: TEXTOS.cachorros[nome] });
    }
  }

  criarEla() {
    const salvo = estado.cena === 'Teste' && Number.isFinite(estado.x) && Number.isFinite(estado.y);
    const { x, y } = salvo ? estado : MAPA_TESTE.inicio;
    this.direcao = estado.direcao || 'baixo';
    this.sombra = this.add.ellipse(x, y, 12, 5, 0x3a3a50, 0.25).setDepth(-5);
    this.ela = this.physics.add.sprite(x, y, 'ela').setOrigin(0.5, 1).setCollideWorldBounds(true);
    this.ela.body.setSize(10, 6).setOffset(3, 18);
    this.ela.play(`ela-parada-${this.direcao}`);
    this.physics.add.collider(this.ela, this.solidos);
  }

  maisPerto() {
    let melhor = null, menor = ALCANCE;
    for (const i of this.interativos) {
      const d = Phaser.Math.Distance.Between(this.ela.x, this.ela.y, i.x, i.y);
      if (d < menor) { menor = d; melhor = i; }
    }
    return melhor;
  }

  interagir() {
    const alvo = this.maisPerto();
    if (!alvo || this.ui.dialogo.aberto) return;
    const dx = alvo.x - this.ela.x, dy = alvo.y - this.ela.y;
    this.direcao = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'direita' : 'esquerda') : (dy > 0 ? 'baixo' : 'cima');
    const emCima = this.ela.y - this.cameras.main.worldView.y > 165;
    this.ui.falar(alvo.conversa, () => this.guardar(), emCima);
  }

  guardar() {
    Object.assign(estado, { cena: 'Teste', x: Math.round(this.ela.x), y: Math.round(this.ela.y), direcao: this.direcao });
    salvar();
  }

  sair() {
    this.guardar();
    this.scene.stop('Interface');
    this.scene.start('Titulo');
  }

  update(tempo, delta) {
    this.neve.update(tempo, delta);
    if (!this.ui.dialogo) return;                    // a interface ainda está abrindo
    const v = this.ui.direcao();
    this.ela.setVelocity(v.x * VELOCIDADE, v.y * VELOCIDADE);
    const andando = v.x !== 0 || v.y !== 0;
    if (andando) {
      if (Math.abs(v.x) > Math.abs(v.y)) this.direcao = v.x > 0 ? 'direita' : 'esquerda';
      else this.direcao = v.y > 0 ? 'baixo' : 'cima';
    }
    this.ela.play(`ela-${andando ? 'anda' : 'parada'}-${this.direcao}`, true);
    this.ela.setDepth(this.ela.y);
    this.sombra.setPosition(this.ela.x, this.ela.y - 1);

    const alvo = this.ui.dialogo.aberto ? null : this.maisPerto();
    this.ui.acao.acender(Boolean(alvo));
    this.balao.setVisible(Boolean(alvo));
    if (alvo) this.balao.setPosition(alvo.x, Math.max(alvo.topo, this.cameras.main.worldView.y + 12) + Math.sin(tempo / 220) * 1.5);
  }
}
