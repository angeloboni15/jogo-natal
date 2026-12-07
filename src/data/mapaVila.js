// Desenho da Vila Central: 40x28 quadradinhos de 16 px (GDD, Mapa 1).
const L = 40, A = 28;
const g = Array.from({ length: A }, () => Array(L).fill('.'));
const pinta = (c, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };
pinta('#', 18, 0, 20, 25);       // caminho norte-sul
pinta('#', 4, 6, 36, 8);         // rua das lojinhas
pinta('#', 0, 12, 39, 14);       // estrada oeste-leste
pinta('#', 12, 10, 26, 16);      // praça
pinta('#', 18, 23, 27, 25);      // frente da casa dela
pinta('#', 32, 14, 34, 19);      // entrada do estacionamento
pinta('#', 30, 19, 36, 22);      // estacionamento
pinta('~', 5, 18, 11, 22);       // lago congelado

// Todas as posições abaixo são em pixels.
export const MAPA_VILA = {
  chao: g.map((l) => l.join('')),
  larg: L * 16,
  alt: A * 16,
  casas: [['casaAzul', 64, 48], ['casaVerde', 176, 48], ['casaVermelha', 368, 48], ['cabanaAzul', 480, 48], ['cabanaVerde', 544, 48]],
  lojas: [['casaVerde', 176, 48, 0], ['casaVermelha', 368, 48, 1]],
  casaDela: { peca: 'casaVermelha', x: 368, y: 304 },
  // árvores com pisca-pisca no meio da vila
  arvores: [['arvore2', 144, 36], ['arvore3', 258, 32], ['arvore4', 446, 32], ['arvore2', 26, 40], ['arvore3', 590, 40],
    ['arvore1', 36, 240], ['arvore4', 208, 290], ['arvore2', 470, 262], ['arvore3', 578, 236], ['arvore2', 236, 346], ['arvore4', 470, 350]],
  pinheirinhos: [[168, 170], [456, 170], [356, 366], [460, 366], [176, 284], [448, 284], [104, 276], [490, 262]],
  postes: [[200, 164], [424, 164], [200, 284], [424, 284], [280, 96], [344, 96], [86, 190], [120, 258], [504, 190], [580, 258], [280, 350], [344, 350]],
  // varais de luzinhas: x, y, pedaços de 16 px, y do poste (para saber quem fica na frente)
  varais: [[200, 137, 14, 164], [200, 257, 14, 284], [280, 69, 4, 96], [280, 323, 4, 350]],
  pecas: [['canteiroAzul', 66, 92], ['canteiroAmarelo', 118, 92], ['canteiroAzul', 178, 92], ['canteiroAmarelo', 230, 92],
    ['canteiroAmarelo', 370, 92], ['canteiroAzul', 422, 92], ['correio', 446, 352], ['cerca', 64, 372], ['cerca', 112, 372], ['cerca', 480, 384], ['cerca', 528, 384],
    ['moitaVermelha', 30, 160], ['moitaBranca', 100, 160], ['moitaAmarela', 530, 160], ['moitaVermelha', 596, 160],
    ['moitaAmarela', 256, 298], ['moitaBranca', 350, 298], ['moitaVermelha', 196, 344], ['pedra', 210, 380], ['pedra', 596, 310]],
  bengalas: [[282, 396], [282, 30], [342, 30], [152, 190], [152, 250], [472, 190], [472, 250]],
  bonecos: [[206, 356], [600, 366]],
  renas: [[70, 404], [112, 404], [498, 412]],
  moradores: [['vovo', 388, 266], ['cantor', 222, 262], ['luzes', 360, 130], ['vizinho', 492, 346]],
};
