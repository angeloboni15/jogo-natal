// Peças do cenário recortadas do Serene Village (versão de inverno) e o desenho do chão.
export const TILE = 16;
const COLUNAS = 19;        // colunas da imagem do tileset

// x, y, largura e altura na imagem; "base" = área que bloqueia a passagem [x, y, larg, alt].
const casa = (dy) => ({ x: 160, y: 336 + dy, l: 80, a: 60, base: [4, 30, 72, 24] });
const cabana = (dy) => ({ x: 160, y: 400 + dy, l: 48, a: 60, base: [6, 32, 36, 22] });
const arvore = (x) => ({ x, y: 192, l: 32, a: 48, base: [9, 38, 14, 8] });
export const PECAS = {
  casaVermelha: casa(0), casaVerde: casa(128), casaAzul: casa(256),
  cabanaVermelha: cabana(0), cabanaVerde: cabana(128), cabanaAzul: cabana(256),
  arvore1: arvore(144), arvore2: arvore(176), arvore3: arvore(208), arvore4: arvore(240),
  placa: { x: 128, y: 208, l: 16, a: 16, base: [3, 9, 10, 6] },
  placaDireita: { x: 128, y: 224, l: 16, a: 16, base: [3, 9, 10, 6] },
  placaEsquerda: { x: 128, y: 240, l: 16, a: 16, base: [3, 9, 10, 6] },
  moitaVermelha: { x: 32, y: 192, l: 16, a: 16, base: [2, 8, 12, 6] },
  moitaAmarela: { x: 64, y: 192, l: 16, a: 16, base: [2, 8, 12, 6] },
  moitaBranca: { x: 80, y: 192, l: 16, a: 16, base: [2, 8, 12, 6] },
  canteiroAzul: { x: 68, y: 304, l: 25, a: 16, base: [1, 8, 23, 6] },
  canteiroAmarelo: { x: 100, y: 304, l: 25, a: 16, base: [1, 8, 23, 6] },
  correio: { x: 112, y: 256, l: 16, a: 16, base: [4, 9, 8, 6] },
  cerca: { x: 64, y: 240, l: 48, a: 16, base: [0, 7, 48, 7] },
  pedra: { x: 32, y: 240, l: 16, a: 16, base: [2, 6, 12, 8] },
};

export function registrarPecas(cena, tiles = 'vila') {
  const t = cena.textures.get(tiles);
  for (const [nome, p] of Object.entries(PECAS)) if (!t.has(nome)) t.add(nome, 0, p.x, p.y, p.l, p.a);
}

/**
 * Desenha o chão inteiro numa imagem só. "mapa" é uma lista de linhas de texto:
 *   .  neve     #  caminho de terra     ~  lago
 * (caminhos e lagos precisam ter pelo menos 2 quadradinhos de largura)
 */
export function desenharChao(cena, chave, mapa, tiles = 'vila') {
  const alt = mapa.length, larg = mapa[0].length;
  if (cena.textures.exists(chave)) cena.textures.remove(chave);
  const tela = cena.textures.createCanvas(chave, larg * TILE, alt * TILE);
  const ctx = tela.context;
  const fonte = cena.textures.get(tiles).getSourceImage();
  const poe = (id, x, y, sx = 0, sy = 0, l = TILE, a = TILE) => ctx.drawImage(
    fonte, (id % COLUNAS) * TILE + sx, Math.floor(id / COLUNAS) * TILE + sy, l, a, x * TILE + sx, y * TILE + sy, l, a);
  const igual = (x, y, c) => (x < 0 || y < 0 || x >= larg || y >= alt ? c === mapa[Phaser.Math.Clamp(y, 0, alt - 1)][Phaser.Math.Clamp(x, 0, larg - 1)] : mapa[y][x] === c);

  for (let y = 0; y < alt; y++) {
    for (let x = 0; x < larg; x++) {
      poe(4, x, y);
      const c = mapa[y][x];
      if (c === '.') continue;
      const cima = igual(x, y - 1, c), baixo = igual(x, y + 1, c), esq = igual(x - 1, y, c), dir = igual(x + 1, y, c);
      if (c === '~') {
        poe(11 + (esq ? (dir ? 1 : 2) : 0) + COLUNAS * (cima ? (baixo ? 1 : 2) : 0), x, y);
        continue;
      }
      const par = (x + y) % 2;
      if (!cima && !esq) poe(43, x, y);
      else if (!cima && !dir) poe(41, x, y);
      else if (!baixo && !esq) poe(24, x, y);
      else if (!baixo && !dir) poe(22, x, y);
      else if (!cima) poe(64 + par, x, y);
      else if (!baixo) poe(26 + par, x, y);
      else if (!esq) poe(47, x, y);
      else if (!dir) poe(44, x, y);
      else if (!igual(x - 1, y - 1, c)) poe(66, x, y);
      else if (!igual(x + 1, y - 1, c)) poe(63, x, y);
      else if (!igual(x - 1, y + 1, c)) poe(28, x, y);
      else if (!igual(x + 1, y + 1, c)) poe(25, x, y);
      else {                                   // terra pura, montada com os 4 cantos lisos
        poe(25, x, y, 0, 0, 8, 8); poe(28, x, y, 8, 0, 8, 8);
        poe(63, x, y, 0, 8, 8, 8); poe(66, x, y, 8, 8, 8, 8);
      }
    }
  }
  tela.refresh();
  return cena.add.image(0, 0, chave).setOrigin(0).setDepth(-10);
}

/** Varal de luzinhas com n pedaços de 16 px. */
export function varal(cena, x, y, n, profundidade) {
  for (let i = 0; i < n; i++) {
    cena.add.sprite(x + i * TILE, y, 'luzinhas').setOrigin(0).setDepth(profundidade).play('luzinhas');
  }
}

/** Enfeita uma casa: luzinhas no beiral e guirlanda na porta. x,y = canto superior esquerdo. */
export function enfeitarCasa(cena, peca, x, y) {
  const { l, a } = PECAS[peca];
  if (l === 48) varal(cena, x + 8, y + 30, 2, y + a + 0.1);      // cabana, mais estreita
  else varal(cena, x, y + 30, l / TILE, y + a + 0.1);
  cena.add.image(x + (l === 48 ? 23 : 40), y + 42, 'guirlanda').setScale(0.75).setDepth(y + a + 0.2);
}
