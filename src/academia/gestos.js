// Os gestos da Academia. Cada função recebe a cena (c), espera o gesto terminar e devolve uma Promise.
import { efeito } from '../audio/som.js';
import { FONTE, LARGURA, ALTURA, texto } from '../config.js';
import { TEXTOS } from '../data/textos.js';
import { criarHalo } from '../mapa/clima.js';

const { Distance, Linear, Between } = Phaser.Math;

// ---------------------------------------------------------------- olhar de outro ângulo
const LIVROS = ['#9c3a3e', '#3f6f8c', '#4f7a52', '#b5854a', '#6b4a7a', '#c9b48a', '#7a3a52', '#35506b'];

/** Estante cheia, desenhada na hora. Devolve a posição de cada livro. */
function desenharEstante(c) {
  if (c.textures.exists('muitos-livros')) c.textures.remove('muitos-livros');
  const t = c.textures.createCanvas('muitos-livros', LARGURA, ALTURA), g = t.context;
  const ret = (cor, x, y, l, a) => { g.fillStyle = cor; g.fillRect(x, y, l, a); };
  const livros = [];
  ret('#3f2624', 0, 0, LARGURA, ALTURA);
  for (let f = 0; f < 5; f++) {
    const base = 64 + f * 50;
    for (let x = 2; x < LARGURA - 6;) {
      const l = Between(9, 17), a = Between(30, 41), cor = LIVROS[Between(0, 7)];
      ret('#241614', x, base - a - 1, l + 1, a + 1);
      ret(cor, x, base - a, l, a);
      ret('rgba(255,255,255,.22)', x + 1, base - a, 2, a);
      ret('rgba(0,0,0,.28)', x + l - 2, base - a, 2, a);
      ret('#e8c88a', x, base - a + 5, l, 2);
      ret('#e8c88a', x, base - 8, l, 2);
      livros.push({ x: x + l / 2, y: base - a / 2 - 1, f });
      x += l + 1;
    }
    ret('#9a6446', 0, base, LARGURA, 6);
    ret('#5c382e', 0, base + 6, LARGURA, 3);
  }
  t.refresh();
  c.add.image(0, 0, 'muitos-livros').setOrigin(0);
  return livros;
}

/** Tudo escuro, menos um círculo dourado que segue o dedo. Nele aparecem as letras de "Carpe Diem". */
export async function acharLetras(c) {
  const T = TEXTOS.perspectiva;
  const livros = desenharEstante(c).filter((l) => l.f > 0 && l.x > 26 && l.x < LARGURA - 26);
  const palavra = [...T.palavra.replace(' ', '')];
  // Sorteia um livro para cada letra, sem deixar duas coladas.
  const lugares = [];
  for (const letra of palavra) {
    const livres = livros.filter((l) => lugares.every((o) => Distance.Between(o.x, o.y, l.x, l.y) > 62));
    const l = Phaser.Utils.Array.GetRandom(livres.length ? livres : livros);
    lugares.push({ ...l, letra, n: lugares.length });
  }
  for (const l of lugares) {
    l.t = texto(c, l.x, l.y, l.letra, 20, { fontStyle: '600', color: '#fff3b0', stroke: '#a8641a', strokeThickness: 5 }).setOrigin(0.5).setDepth(5).setAlpha(0);
  }

  // Escuridão com um furo no meio, do dobro do tamanho da tela.
  if (!c.textures.exists('furo')) {
    const t = c.textures.createCanvas('furo', LARGURA, ALTURA), g = t.context;
    const luz = g.createRadialGradient(LARGURA / 2, ALTURA / 2, 14, LARGURA / 2, ALTURA / 2, 34);
    luz.addColorStop(0, 'rgba(255,214,110,.16)');
    luz.addColorStop(0.6, 'rgba(60,34,20,.35)');
    luz.addColorStop(1, 'rgba(16,12,24,.94)');
    g.fillStyle = luz;
    g.fillRect(0, 0, LARGURA, ALTURA);
    t.refresh();
    t.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }
  const escuro = c.add.image(LARGURA / 2, 150, 'furo').setScale(2.1).setDepth(10);

  // Casinhas da palavra, no alto.
  const casas = palavra.map((_, i) => ({ x: 132 + i * 24 + (i > 4 ? 22 : 0), y: 58 }));
  const g = c.add.graphics().setDepth(20).fillStyle(0x3a3a50, 0.9).fillRoundedRect(112, 43, 256, 30, 8);
  casas.forEach(({ x, y }) => g.fillStyle(0xfff6dc, 0.25).fillRect(x - 9, y + 8, 18, 3));

  const foco = { x: LARGURA / 2, y: 150 };
  let achadas = 0, semAchar = 0;
  await new Promise((ok) => {
    const soltar = c.ouvir({
      descer: (p) => { foco.x = p.x; foco.y = p.y; },
      mover: (p) => { foco.x = p.x; foco.y = p.y; },
    });
    const parar = c.aCadaQuadro((delta) => {
      escuro.x = Linear(escuro.x, foco.x, 0.3);
      escuro.y = Linear(escuro.y, foco.y, 0.3);
      semAchar += delta;
      for (const l of lugares) {
        if (l.achada) continue;
        const d = Distance.Between(escuro.x, escuro.y, l.x, l.y);
        l.t.setAlpha(Math.max(0, 1 - d / 58));
        l.olhando = d < 30 ? (l.olhando || 0) + delta : 0;
        l.t.setScale(1 + Math.min(0.5, l.olhando / 700));
        if (l.olhando < 420) continue;
        l.achada = true;                                // olhou um instante: a letra voa para a palavra
        achadas += 1;
        semAchar = 0;
        efeito('pegar');
        const { x, y } = casas[l.n];
        c.tweens.add({ targets: l.t.setDepth(25).setAlpha(1), x, y, scale: 1, duration: 450, ease: 'Quad.inOut' });
      }
      // Demorou? Uma faísca mostra o caminho.
      if (semAchar > 7000) {
        semAchar = 4500;
        const l = lugares.find((o) => !o.achada);
        if (l) {
          const h = criarHalo(c, l.x, l.y, 26, 0xffe27a).setDepth(12).setAlpha(0);
          c.tweens.add({ targets: h, alpha: 1, duration: 350, yoyo: true, onComplete: () => h.destroy() });
        }
      }
      if (achadas === palavra.length) { soltar(); parar(); ok(); }
    });
  });
  await c.esperar(700);
  efeito('chave');
  c.cameras.main.flash(300, 255, 226, 140);
  await c.mover(escuro, { alpha: 0, duration: 500 });
  lugares.forEach((l) => l.t.destroy());
  g.destroy();
}

// ---------------------------------------------------------------- rasgar o manual
const PAG = { l: 300, a: 188 };

function desenharPagina(c, n) {
  const T = TEXTOS.ritual.paginas[n], chave = `pagina-${n}`, E = 3;
  if (c.textures.exists(chave)) c.textures.remove(chave);
  const t = c.textures.createCanvas(chave, PAG.l * E, PAG.a * E), g = t.context;
  g.scale(E, E);
  g.fillStyle = '#fff6dc';
  g.fillRect(0, 0, PAG.l, PAG.a);
  g.fillStyle = '#efe0b8';
  g.fillRect(0, 0, 10, PAG.a);
  g.fillStyle = '#3a3a50';
  g.textAlign = 'center';
  const escrever = (frase, x, y, tam, peso = 400) => { g.font = `${peso} ${tam}px ${FONTE}`; g.fillText(frase, x, y); };
  escrever(T.titulo, PAG.l / 2, 24, 14, 600);
  if (T.sub) escrever(T.sub, PAG.l / 2, 40, 11);
  if (n === 0) {                                        // o gráfico ridículo
    g.strokeStyle = '#3a3a50';
    g.lineWidth = 2;
    g.strokeRect(92, 58, 0.1, 96);
    g.strokeRect(92, 154, 130, 0.1);
    g.fillStyle = 'rgba(186,45,47,.25)';
    g.fillRect(93, 84, 96, 70);
    g.fillStyle = '#ba2d2f';
    escrever(T.area, 141, 124, 13, 600);
    g.fillStyle = '#3a3a50';
    escrever(T.eixoX, 158, 170, 12);
    g.save();
    g.translate(82, 108);
    g.rotate(-Math.PI / 2);
    escrever(T.eixoY, 0, 0, 12);
    g.restore();
  } else {
    g.textAlign = 'left';
    T.linhas.forEach((l, i) => escrever(l, 30, 64 + i * 24, 14));
  }
  t.refresh();
  return chave;
}

/** Puxar a página até ela rasgar. Três vezes. */
export async function rasgarPaginas(c) {
  const T = TEXTOS.ritual;
  const X = LARGURA / 2, Y = 160;
  const capa = c.add.rectangle(X, Y + 4, PAG.l + 26, PAG.a + 18, 0x7a2c3a).setStrokeStyle(3, 0x3a3a50).setDepth(1);
  const total = T.paginas.length;
  for (let n = 0; n < total; n++) {
    c.avisar(T.avisos[n]);
    const chave = desenharPagina(c, n);
    const proxima = n + 1 < total ? c.add.image(X, Y, desenharPagina(c, n + 1)).setScale(1 / 3).setDepth(2) : null;
    // A página é feita de uma tirinha, que fica, e do pedaço que sai na mão dela.
    const corte = 22 * 3;
    const tira = c.add.image(X, Y, chave).setScale(1 / 3).setDepth(4).setCrop(0, 0, corte, PAG.a * 3);
    const folha = c.add.image(X, Y, chave).setScale(1 / 3).setDepth(5).setCrop(corte, 0, PAG.l * 3 - corte, PAG.a * 3);
    efeito('papel');
    await new Promise((ok) => {
      let ini = null, ouviu = 0;
      const soltar = c.ouvir({
        descer: (p) => { if (Math.abs(p.x - X) < PAG.l / 2 + 20) ini = { x: p.x, y: p.y }; },
        mover: (p) => {
          if (!ini || !p.apertado) return;
          const dx = p.x - ini.x, dy = p.y - ini.y, forca = Math.hypot(dx, dy);
          folha.setPosition(X + dx * 0.22, Y + dy * 0.22).setAngle(dx * 0.03);
          if (forca > 26 + ouviu * 24) { ouviu += 1; efeito('papel'); }
          if (forca < 88) return;
          soltar();
          efeito('rasgo');
          c.cameras.main.shake(180, 0.008);
          c.tweens.add({ targets: folha, x: X + dx * 2.6, y: Y + dy * 2.2 + 120, angle: dx > 0 ? 70 : -70, alpha: 0.2, duration: 700, ease: 'Quad.in', onComplete: () => folha.destroy() });
          espalharPapel(c, X, Y, 12);
          ok();
        },
        subir: () => { ini = null; ouviu = 0; c.tweens.add({ targets: folha, x: X, y: Y, angle: 0, duration: 160 }); },
      });
    });
    await c.esperar(650);
    tira.destroy();
    proxima?.destroy();
  }
  c.avisar(T.livre);
  efeito('acerto');
  for (let i = 0; i < 4; i++) c.time.delayedCall(i * 160, () => espalharPapel(c, X + Between(-100, 100), Y + 40, 14));
  await c.mover(capa, { alpha: 0, duration: 900 });
  capa.destroy();
  await c.esperar(700);
}

function espalharPapel(c, x, y, n) {
  for (let i = 0; i < n; i++) {
    const p = c.add.rectangle(x + Between(-70, 70), y + Between(-60, 60), Between(5, 13), Between(4, 10), 0xfff6dc).setStrokeStyle(1, 0xc9b48a).setDepth(8).setAngle(Between(0, 180));
    c.tweens.add({ targets: p, x: p.x + Between(-160, 160), y: p.y - Between(30, 130), angle: Between(-360, 360), duration: 700, ease: 'Quad.out' });
    c.tweens.add({ targets: p, y: ALTURA + 30, alpha: 0.3, delay: 650, duration: Between(900, 1600), ease: 'Sine.in', onComplete: () => p.destroy() });
  }
}

// ---------------------------------------------------------------- acender as velas
/** Levar a chama até cada vela. A cada uma, aparece um pedaço do poema na parede. */
export async function acenderVelas(c) {
  const T = TEXTOS.ritual;
  c.avisar(T.acender);
  const velas = T.poema.map((_, i, { length }) => {
    const u = i / (length - 1);
    return { s: c.add.sprite(52 + u * 376, 236 - Math.sin(u * Math.PI) * 16, 'vela', 0).setOrigin(0.5, 1).setScale(2.2).setDepth(6) };
  });
  // O poema, em linhas; cada pedaço começa invisível.
  const linhas = [[0, 1, 2], [3, 4], [5, 6]];
  const partes = [];
  linhas.forEach((ids, l) => {
    const ts = ids.map((i) => texto(c, 0, 76 + l * 28, T.poema[i], 17, { fontStyle: '600', color: '#ffe9b0' }).setOrigin(0, 0.5).setDepth(7).setAlpha(0));
    let x = (LARGURA - ts.reduce((s, t) => s + t.width, 0) - (ts.length - 1) * 6) / 2;
    ts.forEach((t, k) => { t.x = x; x += t.width + 6; partes[ids[k]] = t; });
  });
  const chama = c.add.sprite(LARGURA / 2, 180, 'chama-solta').setScale(2).setDepth(12);
  const halo = criarHalo(c, LARGURA / 2, 180, 60, 0xffb850).setDepth(11);
  let acesas = 0;

  await new Promise((ok) => {
    const levar = (p) => {
      if (!p.apertado) return;
      chama.setPosition(p.x, p.y - 12);
      for (const v of velas) {
        if (v.acesa || Distance.Between(chama.x, chama.y, v.s.x, v.s.y - 40) > 24) continue;
        v.acesa = true;
        v.s.play('vela');
        criarHalo(c, v.s.x, v.s.y - 38, 62, 0xffb850).setDepth(5).setAlpha(0.85);
        efeito('chama');
        c.tweens.add({ targets: partes[acesas], alpha: 1, duration: 700 });    // na ordem do poema, seja qual for a vela
        acesas += 1;
        if (acesas === velas.length) { soltar(); parar(); ok(); }
      }
    };
    const soltar = c.ouvir({ descer: levar, mover: levar });
    const parar = c.aCadaQuadro(() => { halo.setPosition(chama.x, chama.y); chama.setScale(2, 2 + Math.sin(c.time.now / 70) * 0.18); });
  });
  await c.mover([chama, halo], { alpha: 0, duration: 400 });
  chama.destroy();
  halo.destroy();
  const autor = texto(c, LARGURA / 2, 164, T.autor, 12, { color: '#c9b48a' }).setOrigin(0.5).setDepth(7).setAlpha(0);
  await c.mover(autor, { alpha: 1, duration: 600 });
  return { velas: velas.map((v) => v.s), poema: [...partes, autor] };
}
