// Mapinha de teste da Etapa 1: um pedacinho da vila nevada (36x24 quadradinhos de 16 px).
const L = 36, A = 24;
const g = Array.from({ length: A }, () => Array(L).fill('.'));
const pinta = (c, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };
pinta('#', 13, 9, 23, 16);      // praça
pinta('#', 17, 5, 19, 9);       // cabana do norte
pinta('#', 6, 11, 13, 13);      // caminho oeste
pinta('#', 6, 7, 8, 11);
pinta('#', 23, 11, 30, 13);     // caminho leste
pinta('#', 28, 7, 30, 11);
pinta('#', 17, 16, 19, 23);     // caminho sul
pinta('~', 5, 17, 10, 20);      // lago

export const MAPA_TESTE = {
  chao: g.map((l) => l.join('')),
  inicio: { x: 18 * 16 + 8, y: 18 * 16 },
  casas: [['casaVermelha', 5, 4], ['cabanaVerde', 17, 2], ['casaAzul', 27, 4]],
  // peça, coluna, linha
  pecas: [
    ['correio', 11, 8], ['cerca', 1, 8], ['cerca', 24, 8], ['placa', 20, 18],
    ['pedra', 4, 15], ['pedra', 31, 17], ['cerca', 25, 19], ['cerca', 28, 19],
    ['arvore2', 12, 4], ['arvore3', 22, 3], ['arvore1', 13, 18], ['arvore4', 22, 19], ['arvore2', 31, 14], ['arvore3', 1, 12],
  ],
  postes: [[13, 9], [23, 9], [13, 17], [23, 17]],
};
