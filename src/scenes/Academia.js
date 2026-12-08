import { efeito } from '../audio/som.js';
import { LARGURA, ZOOM } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { estado, salvar } from '../data/estado.js';
import { Mapa } from '../mapa/Mapa.js';
import { SALA_DE_AULA, criarHalo, criarLuz } from '../mapa/clima.js';

const T = TEXTOS.academia;
const L = 416, A = 272;
const ZOOM_SALA = Math.round(ZOOM * 1.34);
const MESA = { x: 330, y: 184 };
const SECRETA = { x: 222, y: 96 };
const ALUNOS = [['aluno1', 122, 178], ['aluno2', 246, 178], ['aluno3', 184, 232], ['aluno4', 246, 232]];
const VAZIAS = [[184, 178], [122, 232]];

/** Academia: subir na mesa, enxergar o "Carpe Diem" e abrir a passagem da caverna. */
export class Academia extends Mapa {
  trilha = ['academia', 0.5];
  passo = 'madeira';

  constructor() { super('Academia'); }

  create() {
    this.add.image(0, 0, 'academia-sala').setOrigin(0).setDepth(-10);
    this.preparar(L, A);
    this.paredes();
    this.mobiliar();
    this.montarPessoas();
    this.luzes.push({ x: 104, y: 60, raio: 90, forca: 0.8, cor: 0xe4eeff, halo: 30 }, { x: 272, y: 60, raio: 90, forca: 0.8, cor: 0xe4eeff, halo: 30 });
    this.luzes.push({ x: MESA.x, y: MESA.y - 10, raio: 90, forca: 0.8, halo: 24 }, { x: 8, y: 200, raio: 60, forca: 0.8, cor: 0xe4eeff, halo: 18 });
    criarLuz(this, L, A, this.luzes, { ambiente: SALA_DE_AULA });

    this.porta(0, 170, 14, 60, 'esquerda', () => this.irPara('Vila', 'leste'));
    this.porta(200, 88, 44, 16, 'cima', () => { if (estado.marcos.livro) this.irPara('Caverna', 'sala'); });
    this.comecar({
      oeste: { x: 24, y: 204, direcao: 'direita' },
      passagem: { x: SECRETA.x, y: 112, direcao: 'baixo' },
    }, 'oeste', { zoom: ZOOM_SALA });

    if (estado.fragmentos.includes('academia') && !estado.marcos.capita) this.time.delayedCall(500, () => this.homenagem());
  }

  paredes() {
    this.bloquear(0, 0, L, 92);
    this.bloquear(0, 0, 8, 176);
    this.bloquear(0, 226, 8, A);
    this.bloquear(L - 8, 0, 8, A);
    this.bloquear(0, A - 8, L, 8);
  }

  mobiliar() {
    this.apoiar('estantes', 54, 96, { quadro: 0, base: [58, 6] });
    this.apoiar('estantes', 156, 96, { quadro: 1, base: [58, 6] });
    this.interativo({ x: 156, y: 96, altura: 76, alcance: 24, conversa: T.estante });
    this.interativo({ x: 54, y: 96, altura: 76, alcance: 24, conversa: T.estante });
    this.montarEstanteSecreta();
    this.apoiar('globo', 290, 122, { base: [14, 5] });
    this.interativo({ x: 346, y: 94, altura: 50, alcance: 26, conversa: T.quadro });

    this.mesa = this.apoiar('mesa_professor', MESA.x, MESA.y, { base: [62, 22] });
    this.interativo({
      ...MESA, altura: 52, alcance: 42,
      // Só dá para subir depois de falar com o Professor.
      conversa: () => (estado.marcos.livro ? T.mesaDepois : estado.marcos.professor ? T.mesa : T.mesaAntes),
      perguntar: () => Boolean(estado.marcos.professor && !estado.marcos.livro),
      depois: (sim) => { if (sim && !estado.marcos.livro) this.subirNaMesa(); },
    });
    for (const [x, y] of [...VAZIAS, ...ALUNOS.map(([, x, y]) => [x, y])]) this.apoiar('carteira', x, y, { base: [32, 18] });
  }

  montarEstanteSecreta() {
    const aberta = Boolean(estado.marcos.livro);
    this.secreta = this.add.sprite(SECRETA.x - (aberta ? 62 : 0), SECRETA.y, 'estantes', aberta ? 2 : 1).setOrigin(0.5, 1).setDepth(aberta ? 60 : SECRETA.y);
    this.interativo({ ...SECRETA, altura: 76, alcance: 24, conversa: T.estante, ativo: () => !estado.marcos.livro });
  }

  montarPessoas() {
    this.alunos = ALUNOS.map(([quem, x, y]) => {
      const s = this.apoiar(quem, x, y - 15, { anima: true }).setDepth(y - 1);
      this.interativo({ x, y, altura: 50, alcance: 27, conversa: T[quem] });
      return { s, x, y };
    });
    this.apoiar('professor', 382, 196, { base: [12, 5], anima: true });
    this.interativo({
      x: 382, y: 196, altura: 34,
      conversa: () => (estado.fragmentos.includes('academia') ? T.depois : estado.marcos.livro ? T.achou : T.professor),
      depois: () => { estado.marcos.professor = true; },
    });
  }

  /** Pulinho de um lugar para outro. */
  async saltar(alvo, x, y, altura = 22) {
    const ini = { x: alvo.x, y: alvo.y, p: 0 };
    await new Promise((ok) => {
      this.tweens.add({
        targets: ini, p: 1, duration: 420, onComplete: ok,
        onUpdate: () => alvo.setPosition(ini.x + (x - ini.x) * ini.p, ini.y + (y - ini.y) * ini.p - Math.sin(ini.p * Math.PI) * altura),
      });
    });
    efeito('madeira');
  }

  // ------------------------------------------------------------ olhar de outro ângulo
  async subirNaMesa() {
    this.emCena = true;
    this.ui.controles(false);
    const { ela } = this, cam = this.cameras.main;
    const volta = { x: ela.x, y: ela.y };
    ela.body.enable = false;
    this.alturaFixa = this.mesa.depth + 1;              // em cima da mesa ela fica na frente dela
    this.sombra.setVisible(false);
    await this.saltar(ela, MESA.x - 4, MESA.y - 24);
    this.direcao = 'baixo';

    // A câmera se afasta, e a sala inteira fica dourada.
    cam.stopFollow();
    cam.removeBounds();
    const ouro = this.add.rectangle(L / 2, A / 2, L * 2, A * 2, 0xffc850).setDepth(9300).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    efeito('acerto');
    cam.pan(L / 2, A / 2, 1500, 'Sine.easeInOut');
    cam.zoomTo((LARGURA * ZOOM) / (L + 60), 1500, 'Sine.easeInOut');
    this.tweens.add({ targets: ouro, alpha: 0.16, duration: 1500 });
    await this.esperar(1700);
    await this.dizer(T.deCima);
    this.ui.controles(false);

    await this.jogar('Perspectiva');
    estado.marcos.livro = true;
    salvar();
    await this.voltar();
    this.ui.controles(false);
    await this.abrirPassagem();

    this.tweens.add({ targets: ouro, alpha: 0, duration: 700, onComplete: () => ouro.destroy() });
    await this.saltar(ela, volta.x, volta.y);
    cam.zoomTo(ZOOM_SALA, 800, 'Sine.easeInOut');
    cam.pan(Phaser.Math.Clamp(ela.x, 180, L - 180), Phaser.Math.Clamp(ela.y - 8, 101, A - 101), 800, 'Sine.easeInOut');
    await this.esperar(850);
    cam.setBounds(0, 0, L, A).startFollow(ela, false, 1, 1, 0, 8);
    this.alturaFixa = null;
    this.sombra.setVisible(true);
    ela.body.enable = true;
    ela.body.reset(volta.x, volta.y);
    this.emCena = false;
    this.ui.controles(true);
    this.guardar();
  }

  /** O livro brilha e a estante desliza para o lado. */
  async abrirPassagem() {
    const s = this.secreta.setFrame(2);
    const h = criarHalo(this, s.x + 2, s.y - 28, 46, 0xffe27a).setDepth(9400).setAlpha(0);
    efeito('chave');
    await new Promise((ok) => { this.tweens.add({ targets: h, alpha: 1, duration: 500, yoyo: true, repeat: 1, onComplete: ok }); });
    h.destroy();
    efeito('porta');
    this.cameras.main.shake(700, 0.002);
    s.setDepth(60);
    await new Promise((ok) => { this.tweens.add({ targets: s, x: SECRETA.x - 62, duration: 1100, ease: 'Sine.inOut', onComplete: ok }); });
    await this.esperar(400);
  }

  // ------------------------------------------------------------ "Ó capitã! Minha capitã!"
  async homenagem() {
    this.emCena = true;
    this.ui.controles(false);
    const cam = this.cameras.main;
    cam.stopFollow();
    cam.pan(196, 168, 900, 'Sine.easeInOut');
    await this.esperar(1000);
    for (const [i, { s, x, y }] of this.alunos.entries()) {
      s.setDepth(y + 1);
      await this.saltar(s, x, y - 18, 16);
      if (i === 0) { await this.dizer(T.capita); this.ui.controles(false); }
      await this.esperar(i === 0 ? 300 : 420);
    }
    efeito('acerto');
    await this.esperar(900);
    await this.dizer(estado.fragmentos.length >= 3 ? T.despedida : T.ateLogo);
    estado.marcos.capita = true;
    cam.startFollow(this.ela, false, 0.12, 0.12, 0, 8);
    this.time.delayedCall(900, () => cam.setLerp(1, 1));
    this.emCena = false;
    this.ui.controles(true);
    this.guardar();
  }
}
