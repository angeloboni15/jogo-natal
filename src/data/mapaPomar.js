// Desenho do Mundo do Maracujá: 32x22 quadradinhos de 16 px (GDD, Mapa 2).
const L = 32, A = 22;
const g = Array.from({ length: A }, () => Array(L).fill('.'));
const pinta = (c, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };
pinta('#', 5, 10, 31, 12);       // estrada de sementes, até a saída do leste
pinta('#', 5, 6, 7, 10);         // barraquinha de trufas
pinta('#', 22, 6, 24, 10);       // pomar
pinta('#', 14, 12, 16, 17);      // caminho da fonte
pinta('#', 12, 16, 18, 19);      // largo da fonte
pinta('~', 10, 6, 15, 8);        // lago de suco, debaixo da cascata
pinta('~', 23, 15, 28, 18);      // lago de suco do sul

// Todas as posições abaixo são em pixels.
export const MAPA_POMAR = {
  chao: g.map((l) => l.join('')),
  larg: L * 16,
  alt: A * 16,
  gigante: { x: 208, y: 106 },
  forno: { x: 300, y: 156 },
  pizzaiolo: { x: 338, y: 168 },
  barraca: { x: 104, y: 98 },
  slinky: { x: 64, y: 112 },
  mesa: { x: 100, y: 246 },
  fonte: { x: 248, y: 302 },
  // árvore brilhante: canto superior esquerdo
  brilhante: ['arvore1', 360, 50],
  // pomar e árvores soltas: nome, x, y
  arvores: [['arvore3', 322, 26], ['arvore2', 400, 20], ['arvore1', 440, 34], ['arvore4', 410, 70], ['arvore2', 316, 72],
    ['arvore4', 132, 22], ['arvore2', 40, 34], ['arvore1', 16, 240], ['arvore3', 146, 270], ['arvore2', 56, 286], ['arvore1', 462, 268]],
  retorcidas: [[34, 218], [474, 152], [352, 336]],
  geiseres: [[176, 236], [290, 226], [436, 238]],
  flores: [[30, 246], [148, 148], [270, 120], [336, 118], [206, 226], [200, 340], [306, 330], [500, 250], [60, 152], [420, 144], [140, 326]],
  arbustos: [[268, 146], [420, 320], [110, 320], [350, 232], [488, 322], [196, 154]],
  itens: {
    maracuja: { x: 376, y: 84, alvo: { x: 376, y: 100 }, alcance: 24 },
    massa: { x: 100, y: 226, alvo: { x: 100, y: 236 }, alcance: 44 },
    cobertura: { x: 148, y: 116, alvo: { x: 148, y: 118 }, alcance: 22 },
    agua: { x: 222, y: 290, alvo: { x: 248, y: 304 }, alcance: 38 },
  },
};
