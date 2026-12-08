// Os gestos da filmagem. Cada função recebe a cena (c), espera o gesto terminar e devolve uma Promise.
import { efeito } from '../audio/som.js';
import { LARGURA, ALTURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';

const T = TEXTOS.filmagem;
const { Clamp, Linear } = Phaser.Math;

/** Bater a claquete: puxar o braço para baixo, com vontade. */
export async function baterClaquete(c) {
  c.avisar(T.claquete);
  const X = LARGURA / 2, Y = 170, E = 1.8;
  const base = c.add.image(X, 420, 'claquete_base').setScale(E).setDepth(10);
  await c.mover(base, { y: Y, duration: 400, ease: 'Back.out' });
  const t = (x, y, frase, tam) => texto(c, X + x, Y + y, frase, tam, { fontStyle: '600' }).setOrigin(0.5).setDepth(11);
  const letras = [t(0, -22, `${T.direcao}: ${TEXTOS.jogo.nomeDela}`, 19), t(0, 14, T.filme, 16), t(-52, 50, T.cena, 15), t(52, 50, T.tomada, 15)];
  // o braço gira na dobradiça, no canto esquerdo da placa
  const braco = c.add.image(X - 58 * E, Y - 26 * E, 'claquete_braco').setScale(E).setOrigin(0.02, 0.95).setDepth(12).setAngle(-34);
  const seta = c.add.triangle(X + 96, Y - 96, 0, 0, 26, 0, 13, 20, 0xffe27a).setDepth(13);
  c.tweens.add({ targets: seta, y: '+=26', duration: 450, yoyo: true, repeat: -1 });

  await new Promise((ok) => {
    let preso = false, forca = 0;
    const soltar = c.ouvir({
      descer: () => { preso = true; },
      mover: (p) => {
        if (!preso || !p.apertado) return;
        forca = Math.max(p.dy, forca * 0.7);
        braco.angle = Clamp(braco.angle + p.dy * 0.5, -34, 0);
        if (braco.angle >= 0) {
          if (forca > 2.5) { soltar(); parar(); ok(); } else { preso = false; c.tropecar(T.maisForte); }
        }
      },
      subir: () => { preso = false; },
    });
    const parar = c.aCadaQuadro(() => { if (!preso) braco.angle = Linear(braco.angle, -34, 0.15); });
  });
  seta.destroy();
  efeito('claquete');
  c.cameras.main.shake(220, 0.012);
  c.cameras.main.flash(160, 255, 255, 255);
  const acao = texto(c, X, Y, T.acao, 54, { fontStyle: '600', color: '#ffd75e', stroke: '#3a3a50', strokeThickness: 10 }).setOrigin(0.5).setDepth(30).setScale(0.3);
  await c.mover(acao, { scale: 1.1, duration: 280, ease: 'Back.out' });
  await c.esperar(600);
  [base, braco, acao, ...letras].forEach((o) => o.destroy());
}

/** Filmar: manter a estrela dentro do quadro da câmera. De vez em quando o Doguinho entra na frente. */
export async function filmar(c, imagem) {
  c.avisar(T.filmar);
  const cena = c.add.image(LARGURA / 2, ALTURA / 2, imagem).setDepth(2);
  const zoom = 600 / cena.width;
  cena.setScale(zoom);
  const estrela = c.add.star(240, 140, 5, 9, 20, 0xffd75e).setStrokeStyle(3, 0x7a4a3a).setDepth(12);
  c.tweens.add({ targets: estrela, angle: 360, duration: 4000, repeat: -1 });
  const mira = c.add.graphics().setDepth(14);
  const rec = texto(c, 0, 0, T.rec, 13, { fontStyle: '600', color: '#ff6a5c' }).setDepth(15);
  const barra = c.criarBarra();
  const Q = { x: 240, y: 150, l: 72, a: 50 };          // centro e meia largura/altura do quadro
  const invasoes = [0.22, 0.5, 0.78];
  let gravado = 0, tempo = 0, cao = null;

  const invadir = () => {
    c.avisar(T.doguinho);
    efeito('latido');
    const s = c.add.sprite(LARGURA / 2 + Phaser.Math.Between(-90, 90), ALTURA + 110, 'doguinho').setOrigin(0.5, 1).setScale(8).setDepth(20).play('doguinho');
    cao = { s, toques: 0 };
    c.tweens.add({ targets: s, y: ALTURA + 8, duration: 420, ease: 'Back.out' });
  };
  const espantar = () => {
    const { s } = cao;
    cao.toques += 1;
    c.tweens.add({ targets: s, y: s.y - 14, duration: 90, yoyo: true });
    if (cao.toques < 3) return;
    cao = null;
    c.avisar(T.filmar);
    s.setFlipX(true);
    c.tweens.add({ targets: s, x: LARGURA + 120, y: ALTURA + 30, duration: 650, delay: 100, ease: 'Quad.in', onComplete: () => s.destroy() });
  };

  await new Promise((ok) => {
    const soltar = c.ouvir({
      descer: (p) => { if (cao && Math.abs(p.x - cao.s.x) < 95 && p.y > 110) espantar(); },
      mover: (p) => {
        if (!p.apertado) return;                       // o quadro anda junto com o dedo, sem ficar embaixo dele
        Q.x = Clamp(Q.x + p.dx * 1.25, Q.l, LARGURA - Q.l);
        Q.y = Clamp(Q.y + p.dy * 1.25, 60 + Q.a, ALTURA - Q.a);
      },
    });
    const parar = c.aCadaQuadro((delta) => {
      if (!cao) tempo += (delta / 1000) * Linear(0.75, 1.35, gravado);
      estrela.setPosition(240 + 150 * Math.sin(tempo * 0.95) + 22 * Math.sin(tempo * 2.7), 158 + 56 * Math.sin(tempo * 1.4 + 1));
      cena.setPosition(LARGURA / 2 - (estrela.x - 240) * 0.18, ALTURA / 2 - (estrela.y - 150) * 0.18);
      const dentro = Math.abs(estrela.x - Q.x) < Q.l - 12 && Math.abs(estrela.y - Q.y) < Q.a - 12;
      const gravando = dentro && !cao;
      gravado = Clamp(gravado + (gravando ? delta / 8500 : cao ? 0 : -delta / 22000), 0, 1);
      barra.mostrar(gravado);
      desenharMira(mira, Q, gravando);
      rec.setPosition(Q.x - Q.l + 8, Q.y - Q.a + 5).setVisible(gravando && Math.floor(c.time.now / 400) % 2 === 0);
      if (invasoes.length && gravado > invasoes[0] && !cao) { invasoes.shift(); invadir(); }
      if (gravado >= 1) { soltar(); parar(); ok(); }
    });
  });
  c.cameras.main.flash(200, 255, 255, 255);
  c.avisar(T.corta);
  efeito('acerto');
  [estrela, mira, rec, barra].forEach((o) => o.destroy());
  await c.mover(cena, { scale: (LARGURA / cena.width) * 1.02, x: LARGURA / 2, y: ALTURA / 2, duration: 700, ease: 'Quad.out' });
  await c.esperar(500);
  cena.destroy();
}

function desenharMira(g, { x, y, l, a }, gravando) {
  g.clear().fillStyle(0x14121c, 0.55);
  g.fillRect(0, 0, LARGURA, y - a).fillRect(0, y + a, LARGURA, ALTURA - y - a);
  g.fillRect(0, y - a, x - l, a * 2).fillRect(x + l, y - a, LARGURA - x - l, a * 2);
  g.lineStyle(4, gravando ? 0x62d84e : 0xffffff);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      g.lineBetween(x + sx * l, y + sy * a, x + sx * (l - 20), y + sy * a);
      g.lineBetween(x + sx * l, y + sy * a, x + sx * l, y + sy * (a - 20));
    }
  }
}

/** Montagem: o rolo de filme corre e ela corta bem na linha entre uma cena e outra. */
export async function montar(c, imagens) {
  c.avisar(T.montar);
  const META = 6, PASSO = 180, Y = 168, X = LARGURA / 2, FOLGA = 20;
  const barra = c.criarBarra();
  const trilho = c.add.graphics().setDepth(8);
  trilho.fillStyle(0x1c1a26).fillRect(0, Y - 62, LARGURA, 124);
  const furos = c.add.graphics().setDepth(9);
  const quadros = [];
  for (let i = 0; i < 5; i++) {
    const s = c.add.image(0, Y, imagens[i % imagens.length]).setDepth(10);
    s.setDisplaySize(PASSO - 14, 92);
    quadros.push({ s, n: i });
  }
  const linhas = c.add.graphics().setDepth(11);
  const guia = c.add.graphics().setDepth(12).lineStyle(2, 0xffffff, 0.5).lineBetween(X, Y - 66, X, Y + 66);
  const tesoura = c.add.sprite(X, Y - 78, 'tesoura', 0).setScale(1.6).setDepth(14);
  const cortes = new Set();
  let andou = 0, feitos = 0, parado = 0;

  await new Promise((ok) => {
    const soltar = c.ouvir({
      descer: () => {
        if (parado > 0) return;
        const n = Math.round((X + andou) / PASSO);     // linha mais perto da tesoura
        const erro = Math.abs(n * PASSO - andou - X);
        tesoura.setFrame(1);
        c.tweens.add({ targets: tesoura, y: Y - 58, duration: 80, yoyo: true, onComplete: () => tesoura.setFrame(0) });
        if (erro > FOLGA || cortes.has(n)) { c.tropecar(T.foraDaLinha); parado = 250; return; }
        cortes.add(n);
        efeito('corte');
        feitos += 1;
        parado = 160;
        barra.mostrar(feitos / META);
        c.cameras.main.flash(90, 255, 255, 255);
        if (feitos >= META) { soltar(); parar(); ok(); }
      },
    });
    const parar = c.aCadaQuadro((delta) => {
      parado -= delta;
      if (parado <= 0) andou += (delta / 1000) * Linear(115, 190, feitos / META);
      for (const q of quadros) {
        while ((q.n + 1) * PASSO - andou < -20) {      // saiu pela esquerda: volta pela direita com a próxima cena
          q.n += quadros.length;
          q.s.setTexture(imagens[q.n % imagens.length]).setDisplaySize(PASSO - 14, 92);
        }
        q.s.x = (q.n + 0.5) * PASSO - andou;
      }
      furos.clear().fillStyle(0xe8e4f0);
      for (let x = -(andou % 20); x < LARGURA + 20; x += 20) furos.fillRect(x, Y - 58, 10, 7).fillRect(x, Y + 51, 10, 7);
      linhas.clear();
      for (let n = Math.floor(andou / PASSO); n * PASSO - andou < LARGURA + 10; n++) {
        const x = n * PASSO - andou, perto = Math.abs(x - X) < FOLGA;
        if (cortes.has(n)) linhas.fillStyle(0x23264a).fillRect(x - 6, Y - 62, 12, 124);
        else for (let y = Y - 60; y < Y + 60; y += 14) linhas.fillStyle(perto ? 0x62d84e : 0xffd75e).fillRect(x - 2, y, 4, 8);
      }
    });
  });
  await c.esperar(500);
  [barra, trilho, furos, linhas, guia, tesoura, ...quadros.map((q) => q.s)].forEach((o) => o.destroy());
}
