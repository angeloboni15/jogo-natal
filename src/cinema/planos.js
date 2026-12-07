// Quais imagens cada teaser usa e como a câmera passeia por elas.
import { TEXTOS } from '../data/textos.js';

// Carregam quando ela chega ao estúdio. As de desfecho (fim-...) só carregam quando o filme é escolhido.
const BASE = [
  'clima-romance', 'clima-suspense', 'clima-bastidores',
  'virada-ceia', 'virada-carta', 'virada-cachorros', 'virada-cachorros-rua',
  'final-direcao',
];

// Cada posição da câmera é [u, v, zoom]: u e v vão de 0 a 1 na imagem; zoom 1 mostra a largura toda.
// Um plano vai de uma posição até a outra enquanto a frase aparece.
const ABERTO = [[0.5, 0.45, 1.02], [0.5, 0.55, 1.14]];
const ELE = [[0.76, 0.42, 1.6], [0.79, 0.38, 1.85]];
const ELA = [[0.28, 0.45, 1.6], [0.25, 0.4, 1.85]];
const VULTO = [[0.5, 0.7, 1.5], [0.32, 0.66, 2.1]];
const CORRERIA = [[0.18, 0.4, 1.8], [0.46, 0.55, 1.7]];

const VIRADA = {
  ceia: ['virada-ceia', ABERTO],
  carta: ['virada-carta', [[0.5, 0.5, 1.1], [0.5, 0.52, 1.7]]],
  cachorros: ['virada-cachorros', ABERTO],
  rua: ['virada-cachorros-rua', [[0.5, 0.15, 1.35], [0.53, 0.62, 1.55]]],      // desce do poste até os três
};

// Cinco planos por filme: dois de abertura, a virada e dois de desfecho, sempre revelando algo no último.
const FILMES = {
  romance: {
    ceia: [ELE, ELA, VIRADA.ceia,
      ['fim-romance-ceia', [[0.5, 0.1, 1.25], [0.48, 0.6, 1.15]]],             // da mesa posta para baixo dela
      ['fim-romance-ceia', [[0.51, 0.88, 2.1], [0.48, 0.55, 1.6]]]],           // da fatia para os dois
    carta: [ABERTO, ELE, VIRADA.carta,
      ['fim-romance-carta', [[0.32, 0.4, 1.9], [0.3, 0.5, 1.6]]],
      ['fim-romance-carta', [[0.32, 0.45, 1.6], [0.76, 0.54, 1.22]]]],          // dela para a mão suja de tinta dele
    cachorros: [ABERTO, [[0.26, 0.42, 1.7], [0.78, 0.4, 1.7]], VIRADA.rua,
      ['fim-romance-cachorros', [[0.22, 0.85, 1.9], [0.74, 0.75, 1.7]]],
      ['fim-romance-cachorros', [[0.48, 0.62, 1.9], [0.47, 0.42, 1.25]]]],     // do nó para os dois rindo
  },
  suspense: {
    ceia: [ABERTO, VULTO, VIRADA.ceia,
      ['fim-suspense-ceia', [[0.54, 0.95, 2], [0.2, 0.62, 1.8]]],              // segue os farelos
      ['fim-suspense-ceia', [[0.5, 0.45, 1.05], [0.56, 0.53, 2.1]]]],
    carta: [VULTO, [[0.4, 0.75, 1.9], [0.62, 0.6, 1.6]], VIRADA.carta,
      ['fim-suspense-carta', [[0.6, 0.4, 1.1], [0.4, 0.5, 1.6]]],
      ['fim-suspense-carta', [[0.38, 0.5, 1.6], [0.155, 0.6, 3.1]]]],          // dela para quem está atrás da árvore
    cachorros: [VULTO, [[0.2, 0.5, 1.6], [0.75, 0.5, 1.5]], VIRADA.rua,
      ['fim-suspense-cachorros', [[0.28, 0.2, 1.6], [0.52, 0.48, 1.6]]],
      ['fim-suspense-cachorros', [[0.46, 0.75, 2.6], [0.52, 0.5, 2]]]],        // dos petiscos para o suspeito
  },
  bastidores: {
    ceia: [ABERTO, CORRERIA, VIRADA.ceia,
      ['fim-bastidores-ceia', ABERTO],
      ['fim-bastidores-ceia', [[0.5, 0.45, 1.3], [0.52, 0.47, 2.8]]]],         // fecha no roteiro dentro do panetone
    carta: [CORRERIA, ABERTO, VIRADA.carta,
      ['fim-bastidores-carta', [[0.57, 0.66, 2.8], [0.5, 0.42, 2]]],           // da carta caindo para ela
      ['fim-bastidores-carta', [[0.5, 0.42, 2], [0.5, 0.55, 1.02]]]],          // abre e mostra a equipe inteira
    cachorros: [ABERTO, CORRERIA, VIRADA.cachorros,
      ['virada-cachorros', [[0.28, 0.45, 1.8], [0.75, 0.65, 1.7]]],
      ['fim-bastidores-cachorros', [[0.5, 0.7, 1.9], [0.5, 0.5, 1.02]]]],
  },
};

/** O filme inteiro, plano por plano, já com as falas. */
export function montarFilme(clima, virada) {
  const roteiro = TEXTOS.trailer.roteiros[clima][virada];
  const planos = FILMES[clima][virada].map((p, i) => {
    const [nome, camera] = typeof p[0] === 'string' ? p : [`clima-${clima}`, p];     // sem nome: imagem do clima
    return { imagem: `tr-${nome}`, camera, fala: roteiro.falas[i] };
  });
  return { clima, ...roteiro, planos };
}

/** Imagem que representa a virada, para os cartazes e a montagem. */
export const imagemDaVirada = (clima, virada) => montarFilme(clima, virada).planos[2].imagem;
export const imagemDoFim = (clima, virada) => montarFilme(clima, virada).planos[4].imagem;

/** Põe na fila de carregamento as imagens que ainda não estão na memória. Devolve quantas faltavam. */
export function pedirImagens(cena, chaves = BASE.map((n) => `tr-${n}`)) {
  const faltam = [...new Set(chaves)].filter((k) => !cena.textures.exists(k));
  for (const k of faltam) {
    // Ilustração não é pixel do jogo: suaviza ao mudar de tamanho.
    cena.load.once(`filecomplete-image-${k}`, () => cena.textures.get(k).setFilter(Phaser.Textures.FilterMode.LINEAR));
    cena.load.image(k, `assets/trailer/jogo/${k.slice(3)}.jpg`);
  }
  return faltam.length;
}

/** Carrega na hora, no meio de uma cena, e espera terminar. */
export function carregarImagens(cena, chaves) {
  if (!pedirImagens(cena, chaves)) return Promise.resolve();
  return new Promise((ok) => { cena.load.once('complete', ok); cena.load.start(); });
}
