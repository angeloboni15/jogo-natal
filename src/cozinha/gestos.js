// Os gestos da cozinha. Cada função recebe a cena (c), espera ela terminar o gesto e devolve uma Promise.
import { efeito } from '../audio/som.js';
import { CORES, LARGURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { criarHalo } from '../mapa/clima.js';
import { criarBotao } from '../ui/Botao.js';

const T = TEXTOS.cozinha;
const { Linear, Clamp, Distance } = Phaser.Math;
const L = 80, A = 72;                          // tamanho do desenho da pizza
const MEIO = { x: 39.5, y: 35 };               // centro da massa dentro do desenho

/** Abrir a massa: o rolo estica na direção em que anda, e a massa volta um pouquinho quando ela para. */
export async function abrirMassa(c) {
  await c.focarPizza();
  c.avisar(T.abrir);
  const { x, y, scale } = c.pizza;
  const guia = c.add.graphics().setDepth(12).lineStyle(2, 0xffffff, 0.9);
  for (let i = 0; i < 32; i += 2) {
    const p = (k) => [x + Math.cos((k / 32) * Math.PI * 2) * 31 * scale, y - 2 + Math.sin((k / 32) * Math.PI * 2) * 27 * scale];
    guia.lineBetween(...p(i), ...p(i + 1));
  }
  const massa = c.add.image(x, y, 'so-massa').setDepth(11);
  const rolo = c.add.image(x, y + 4, 'item-rolo').setScale(2).setDepth(13).setAlpha(0.9);
  const barra = c.criarBarra();
  let larg = 0, alt = 0, dica = '';

  await new Promise((ok) => {
    const soltar = c.ouvir({
      mover: (p) => {
        if (!p.apertado || Distance.Between(p.x, p.y, x, y) > 135) return;
        larg = Math.min(1, larg + Math.abs(p.dx) / 560);
        alt = Math.min(1, alt + Math.abs(p.dy) / 440);
        rolo.setPosition(p.x, p.y).setAngle(Math.abs(p.dx) > Math.abs(p.dy) ? 90 : 0);
      },
    });
    const parar = c.aCadaQuadro((delta) => {
      if (larg < 1) larg = Math.max(0, larg - delta * 0.00005);
      if (alt < 1) alt = Math.max(0, alt - delta * 0.00005);
      massa.setScale(scale * (0.42 + 0.58 * larg), scale * (0.42 + 0.58 * alt));
      barra.mostrar((larg + alt) / 2);
      const nova = larg > 0.85 && alt < 0.6 ? T.abrirAltura : alt > 0.85 && larg < 0.6 ? T.abrirLados : '';
      if (nova && nova !== dica) { dica = nova; c.avisar(nova); }
      if (larg === 1 && alt === 1) { soltar(); parar(); ok(); }
    });
  });
  c.desenharPizza(1);
  [guia, massa, rolo, barra].forEach((o) => o.destroy());
  await c.comemorar();
}

/** Espalhar a cobertura: pinta a massa por onde a colher passa. A colher esvazia e precisa voltar ao pote. */
export async function espalhar(c) {
  await c.focarPizza();
  c.avisar(T.molhar);
  const { x, y, scale } = c.pizza;
  const pote = { x: 424, y: 176 };
  const brilho = criarHalo(c, pote.x, pote.y, 56, 0xffffff).setDepth(12);
  const desenhoPote = c.add.image(pote.x, pote.y, 'item-cobertura').setScale(4.5).setDepth(13);
  const colher = c.add.sprite(360, 120, 'colher', 0).setScale(2).setOrigin(0.27, 0.72).setDepth(15);
  const barra = c.criarBarra();
  const pontos = c.diferenca(1, 2);            // pixels da massa que viram cobertura
  const total = pontos.length;
  let pintados = 0, carga = 0;

  const passar = (px, py) => {
    const nx = (px - x) / scale + L / 2, ny = (py - y) / scale + A / 2;
    for (const p of pontos) {
      if (p.feito || carga <= 0 || (p.x - nx) ** 2 + (p.y - ny) ** 2 > 40) continue;
      p.feito = true;
      pintados += 1;
      carga -= 1 / (total * 0.36);
      c.pintarPixel(p);
    }
  };
  await new Promise((ok) => {
    const mexe = (p) => {
      colher.setPosition(p.x, p.y);
      if (!p.apertado) return;
      if (Distance.Between(p.x, p.y, pote.x, pote.y) < 46) {
        if (carga < 0.9) { carga = 1; colher.setFrame(1); brilho.setVisible(false); c.avisar(T.espalhar); c.pular(desenhoPote); }
        return;
      }
      if (carga <= 0) return;
      const n = Math.max(1, Math.ceil(Math.hypot(p.dx, p.dy) / 8));      // preenche o caminho, mesmo com o dedo rápido
      for (let i = 1; i <= n; i++) passar(p.x - p.dx * (1 - i / n), p.y - p.dy * (1 - i / n));
      if (carga <= 0) { colher.setFrame(0); brilho.setVisible(true); if (pintados < total * 0.93) c.avisar(T.acabou); }
      c.pizzaViva.refresh();
      barra.mostrar(pintados / (total * 0.93));
      if (pintados >= total * 0.93) { soltar(); ok(); }
    };
    const soltar = c.ouvir({ descer: mexe, mover: mexe });
  });
  c.desenharPizza(2);
  [brilho, desenhoPote, colher, barra].forEach((o) => o.destroy());
  await c.comemorar();
}

/** Cortar os maracujás no ar, deslizando o dedo. Acertar a abelha conta como tropeço. */
export async function cortar(c) {
  c.avisar(T.cortar);
  await c.mover(c.pizza, { y: 420, duration: 350, ease: 'Quad.in' });
  const META = 6, G = 360;
  const barra = c.criarBarra();
  const rastro = c.add.graphics().setDepth(30);
  let cortados = 0, lancados = 0, relogio = 300, pontos = [];
  const voando = [];

  const lancar = () => {
    lancados += 1;
    const abelha = lancados % 4 === 3;
    const x = Phaser.Math.Between(120, 360);
    const s = abelha ? c.add.sprite(x, 300, 'abelha').setScale(4).play('abelha') : c.add.image(x, 300, 'item-maracuja_inteiro').setScale(1.7);
    voando.push({ s: s.setDepth(20), abelha, vx: (240 - x) * 0.25 + Phaser.Math.Between(-25, 25), vy: -Phaser.Math.Between(330, 385), giro: Phaser.Math.Between(-120, 120) });
  };
  const acertar = (v) => {
    voando.splice(voando.indexOf(v), 1);
    if (v.abelha) {
      c.tropecar(T.abelha);
      c.tweens.add({ targets: v.s, y: -40, x: v.s.x + 120, duration: 500, onComplete: () => v.s.destroy() });
      return;
    }
    cortados += 1;
    efeito('fatia');
    barra.mostrar(cortados / META);
    for (const lado of [-1, 1]) {
      const m = c.add.image(v.s.x, v.s.y, 'item-maracuja_meio').setScale(1.6).setDepth(21);
      c.tweens.add({ targets: m, x: m.x + lado * 46, angle: lado * 140, duration: 750 });
      c.tweens.add({ targets: m, y: 320, duration: 750, ease: 'Quad.in', onComplete: () => m.destroy() });
    }
    for (let i = 0; i < 9; i++) {
      const g = c.add.circle(v.s.x, v.s.y, 3, i % 3 ? 0xf8a832 : 0x33242a).setDepth(22);
      c.tweens.add({ targets: g, x: g.x + Phaser.Math.Between(-55, 55), y: g.y + Phaser.Math.Between(-45, 45), alpha: 0, duration: 450, onComplete: () => g.destroy() });
    }
    v.s.destroy();
  };
  await new Promise((ok) => {
    const soltar = c.ouvir({
      descer: (p) => { pontos = [{ x: p.x, y: p.y, t: 160 }]; },
      mover: (p) => {
        if (!p.apertado) return;
        pontos.push({ x: p.x, y: p.y, t: 160 });
        if (Math.hypot(p.dx, p.dy) < 3) return;
        const linha = new Phaser.Geom.Line(p.x - p.dx, p.y - p.dy, p.x, p.y);
        for (const v of [...voando]) if (Phaser.Geom.Intersects.LineToCircle(linha, new Phaser.Geom.Circle(v.s.x, v.s.y, v.abelha ? 13 : 27))) acertar(v);
      },
    });
    const parar = c.aCadaQuadro((delta) => {
      const dt = Math.min(delta, 50) / 1000;
      relogio -= delta;
      if (relogio <= 0 && cortados < META) { lancar(); relogio = Phaser.Math.Between(650, 1000); }
      for (const v of [...voando]) {
        v.vy += G * dt;
        v.s.x += v.vx * dt;
        v.s.y += v.vy * dt;
        if (!v.abelha) v.s.angle += v.giro * dt;
        if (v.s.y > 320) { v.s.destroy(); voando.splice(voando.indexOf(v), 1); }
      }
      pontos = pontos.filter((p) => (p.t -= delta) > 0);
      rastro.clear();
      for (let i = 1; i < pontos.length; i++) {
        rastro.lineStyle(1 + (i / pontos.length) * 4, 0xffffff, 0.85).lineBetween(pontos[i - 1].x, pontos[i - 1].y, pontos[i].x, pontos[i].y);
      }
      if (cortados >= META) { soltar(); parar(); ok(); }
    });
  });
  voando.forEach((v) => v.s.destroy());
  await c.esperar(500);
  [barra, rastro].forEach((o) => o.destroy());
}

/** Colocar os pedaços: um círculo de cada vez, que encolhe até sumir. */
export async function distribuir(c) {
  await c.focarPizza();
  c.avisar(T.distribuir);
  const { x, y, scale } = c.pizza;
  const lugares = [];
  for (let i = 0; i < 6; i++) lugares.push({ x: Math.cos(i * 1.047) * 16, y: Math.sin(i * 1.047) * 13 });
  for (let i = 0; i < 3; i++) lugares.push({ x: Math.cos(i * 2.094 + 0.5) * 6, y: Math.sin(i * 2.094 + 0.5) * 5 });
  const fila = Phaser.Utils.Array.Shuffle(lugares);
  const total = fila.length;
  const barra = c.criarBarra();
  const anel = c.add.graphics().setDepth(16);
  let feitos = 0;

  while (fila.length) {
    const p = fila.shift();
    const px = x + (MEIO.x - L / 2 + p.x) * scale, py = y + (MEIO.y - A / 2 + p.y) * scale;
    const acertou = await new Promise((ok) => {
      const DURA = Linear(1700, 1150, feitos / total);          // vai ficando mais rápido
      let resta = DURA;
      const fim = (r) => { soltar(); parar(); ok(r); };
      const soltar = c.ouvir({ descer: (d) => { if (Distance.Between(d.x, d.y, px, py) < 24) fim(true); } });
      const parar = c.aCadaQuadro((delta) => {
        resta -= delta;
        const r = 10 + 16 * Math.max(0, resta / DURA);
        anel.clear().fillStyle(0xffffff, 0.35).fillCircle(px, py, 10).lineStyle(3, resta < DURA * 0.3 ? 0xfc5c46 : 0xffffff).strokeCircle(px, py, r);
        if (resta <= 0) fim(false);
      });
    });
    anel.clear();
    if (acertou) {
      feitos += 1;
      c.porMaracuja(MEIO.x + p.x, MEIO.y + p.y);
      barra.mostrar(feitos / total);
    } else {
      fila.push(p);
      c.tropecar(T.escapou);
    }
    await c.esperar(90);
  }
  [barra, anel].forEach((o) => o.destroy());
  await c.comemorar();
}

/** Forno: o ponteiro sobe de "crua" até "queimou", e ela tira na hora certa. */
export async function assar(c) {
  c.avisar(T.forno);
  const X = LARGURA / 2;
  const forno = c.add.sprite(X, 420, 'forno').setScale(3).setDepth(5).play('forno');
  c.mover(c.pizza, { x: X, y: 182, scale: 0.6, duration: 600 });
  await c.mover(forno, { y: 146, duration: 600, ease: 'Quad.out' });

  // Termômetro
  const med = { x: 372, y: 66, l: 20, a: 150 }, INI = 0.6, FIM = 0.78;
  const alt = (v) => med.y + med.a * (1 - v);
  const g = c.add.graphics().setDepth(20);
  g.fillStyle(CORES.nTinta).fillRoundedRect(med.x - 3, med.y - 3, med.l + 6, med.a + 6, 5);
  g.fillStyle(0xfbe6bc).fillRect(med.x, alt(INI), med.l, med.a * INI);
  g.fillStyle(0xf2a52b).fillRect(med.x, alt(FIM), med.l, med.a * (FIM - INI));
  g.fillStyle(0x5a3a2e).fillRect(med.x, med.y, med.l, med.a * (1 - FIM));
  const rotulo = (v, t) => texto(c, med.x + 30, alt(v), t, 13, { fontStyle: '600', color: CORES.tinta }).setOrigin(0, 0.5).setDepth(20);
  const rotulos = [rotulo(0.3, T.crua), rotulo(0.69, T.ponto), rotulo(0.9, T.queimada)];
  const seta = c.add.triangle(med.x - 10, alt(0), 0, 0, 14, 7, 0, 14, 0xe63f38).setDepth(21);

  await new Promise((ok) => {
    let v = 0, parado = false;
    const pinta = () => {
      const claro = Clamp(v / INI, 0, 1), escuro = Clamp((v - FIM) / (1 - FIM), 0, 1);
      const cor = (a, b, d) => Math.round(Linear(Linear(a, b, claro), d, escuro));
      c.pizza.setTint((cor(255, 246, 110) << 16) | (cor(255, 214, 80) << 8) | cor(255, 160, 66));
      seta.y = alt(v);
    };
    const passou = async () => {
      parado = true;
      c.tropecar(T.tarde);
      for (let i = 0; i < 6; i++) c.soltarVapor(0x55505c);
      await c.esperar(1300);
      v = 0;
      parado = false;
      c.avisar(T.forno);
    };
    const botao = criarBotao(c, X, 246, T.tirar, async () => {
      if (parado) return;
      if (v > FIM) { passou(); return; }
      if (v < INI) {
        parado = true;
        c.tropecar(T.cedo);
        await c.esperar(900);
        parado = false;
        return;
      }
      parado = true;
      parar();
      botao.destroy();
      ok();
    }, { largura: 170, altura: 34 }).setDepth(22);
    const parar = c.aCadaQuadro((delta) => {
      if (!parado) v = Math.min(1, v + delta / 5600);
      pinta();
      if (v >= 1 && !parado) passou();
    });
  });
  [g, seta, ...rotulos].forEach((o) => o.destroy());
  c.pizza.setTint(0xf6d6a0);
  c.mover(forno, { y: 420, duration: 500, ease: 'Quad.in' }).then(() => forno.destroy());
  await c.mover(c.pizza, { scale: 2, y: 140, duration: 500, ease: 'Back.out' });
  c.avisar(T.pronta);
  efeito('acerto');
  c.vapor = c.time.addEvent({ delay: 260, loop: true, callback: () => c.soltarVapor() });
  await c.esperar(1300);
}

// ---------------------------------------------------------------- suco
const COPO = { x: 318, y: 146, escala: 2.5 };
const FUNDO = 52, BORDA = 19;                  // linhas do desenho do copo: fundo e boca

/** Redesenha o copo com o líquido até "nivel" (0 a 1), na cor entre água (0) e suco (1). */
function desenharCopo(c, nivel, mistura) {
  const t = c.copoVivo, ctx = t.context;
  ctx.clearRect(0, 0, 36, 56);
  ctx.drawImage(c.textures.get('copo').getSourceImage(), 0, 0, 36, 56, 0, 0, 36, 56);
  const tom = (a, b) => `rgb(${a.map((v, i) => Math.round(Linear(v, b[i], mistura))).join(',')})`;
  const claro = tom([143, 220, 255], [248, 210, 57]), medio = tom([80, 167, 232], [242, 178, 43]);
  const topo = Math.round(Linear(FUNDO, BORDA, nivel));
  for (let y = FUNDO; y > topo; y--) {
    const l = 13 - Math.floor((y - 14) / 10);
    ctx.fillStyle = claro;
    ctx.fillRect(19 - l, y, 20 - (19 - l), 1);
    ctx.fillStyle = medio;
    ctx.fillRect(20, y, 17 + l - 20, 1);
  }
  ctx.fillStyle = '#33242a';
  [[14, 30], [21, 35], [17, 43], [22, 27], [13, 38], [20, 47]].slice(0, Math.floor(mistura * 6.9)).forEach(([x, y]) => ctx.fillRect(x, y, 1, 2));
  t.refresh();
}

/** Segurar para despejar a água e soltar dentro da faixa. */
export async function encher(c) {
  c.avisar(T.encher);
  await c.mover(c.pizza, { x: 130, y: 164, scale: 1.5, duration: 450, ease: 'Quad.inOut' });
  if (c.textures.exists('copo-vivo')) c.textures.remove('copo-vivo');
  c.copoVivo = c.textures.createCanvas('copo-vivo', 36, 56);
  desenharCopo(c, 0, 0);
  c.copo = c.add.image(COPO.x, COPO.y, 'copo-vivo').setScale(COPO.escala).setDepth(10);
  const jarra = c.add.image(COPO.x + 62, 84, 'item-agua').setScale(3.5).setDepth(16);
  const MIN = 0.68, MAX = 0.83;
  const yDe = (n) => COPO.y + (Linear(FUNDO, BORDA, n) - 28) * COPO.escala;
  const faixa = c.add.graphics().setDepth(14);
  faixa.fillStyle(0x62d84e, 0.35).fillRect(COPO.x - 40, yDe(MAX), 80, yDe(MIN) - yDe(MAX));
  faixa.lineStyle(2, 0x3aa04a).lineBetween(COPO.x - 46, yDe(MAX), COPO.x + 46, yDe(MAX)).lineBetween(COPO.x - 46, yDe(MIN), COPO.x + 46, yDe(MIN));
  const jato = c.add.graphics().setDepth(13);
  c.nivel = 0;

  await new Promise((ok) => {
    let caindo = false, parado = false;
    const derramou = async () => {
      parado = true;
      caindo = false;
      c.tropecar(T.transbordou);
      await c.esperar(900);
      c.nivel = 0;
      parado = false;
    };
    const soltar = c.ouvir({
      descer: () => { if (!parado) caindo = true; },
      subir: () => {
        if (!caindo) return;
        caindo = false;
        if (c.nivel > MAX) derramou();
        else if (c.nivel >= MIN) { soltar(); parar(); ok(); } else c.avisar(T.maisAgua);
      },
    });
    const parar = c.aCadaQuadro((delta) => {
      jarra.angle = Linear(jarra.angle, caindo ? -65 : 0, 0.25);
      jato.clear();
      if (caindo) {
        c.nivel = Math.min(1, c.nivel + delta / 2900);
        jato.fillStyle(0x8fdcff).fillRect(COPO.x + 16, 92, 6, yDe(c.nivel) - 92);
        if (c.nivel >= 1) derramou();
      }
      desenharCopo(c, c.nivel, 0);
    });
  });
  faixa.destroy();
  jato.destroy();
  await c.mover(jarra, { alpha: 0, x: jarra.x + 60, duration: 300 });
  jarra.destroy();
}

/** Mexer em círculos até a água virar suco. */
export async function mexer(c) {
  const fruta = c.add.image(COPO.x, -30, 'item-maracuja_meio').setScale(1.6).setDepth(9);
  await c.mover(fruta, { y: COPO.y - 30, angle: 200, duration: 450, ease: 'Quad.in' });
  fruta.destroy();
  c.pular(c.copo);
  c.avisar(T.mexer);
  const barra = c.criarBarra();
  const guia = c.add.graphics().setDepth(17);
  const colher = c.add.sprite(COPO.x, COPO.y - 30, 'colher', 0).setScale(2).setOrigin(0.27, 0.72).setDepth(9);
  let giro = 0, antes = null, volta = 0;
  const META = Math.PI * 2 * 6;

  await new Promise((ok) => {
    const soltar = c.ouvir({
      descer: () => { antes = null; },
      mover: (p) => {
        if (!p.apertado) return;
        const dx = p.x - COPO.x, dy = p.y - COPO.y;
        if (Math.hypot(dx, dy) < 14) { antes = null; return; }
        const a = Math.atan2(dy, dx);
        if (antes !== null) giro += Math.min(1.2, Math.abs(Phaser.Math.Angle.Wrap(a - antes)));
        antes = a;
        colher.setPosition(COPO.x + Math.cos(a) * 14, COPO.y - 26 + Math.sin(a) * 6);
      },
    });
    const parar = c.aCadaQuadro((delta) => {
      volta += delta / 420;
      guia.clear().lineStyle(4, 0xffffff, 0.8).beginPath().arc(COPO.x, COPO.y, 82, volta, volta + 4.2).strokePath();
      guia.fillStyle(0xffffff).fillCircle(COPO.x + Math.cos(volta + 4.2) * 82, COPO.y + Math.sin(volta + 4.2) * 82, 6);
      const pronto = Math.min(1, giro / META);
      desenharCopo(c, c.nivel, pronto);
      barra.mostrar(pronto);
      if (pronto >= 1) { soltar(); parar(); ok(); }
    });
  });
  [barra, guia, colher].forEach((o) => o.destroy());
  c.copo.setTexture('copo', 2);
  efeito('acerto');
  c.pular(c.copo);
  await c.esperar(500);
}
