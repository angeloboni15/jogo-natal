// Medidas do jogo. Todas as posições usam a tela de 480x270.
export const LARGURA = 480;
export const ALTURA = 270;

// O desenho é feito já ampliado (2x ou 3x, conforme o celular) para os textos ficarem nítidos.
const ladoMenor = Math.min(window.screen.width, window.screen.height) * (window.devicePixelRatio || 1);
export const ZOOM = Math.max(2, Math.min(3, Math.round(ladoMenor / ALTURA)));

export const FONTE = '"Pixelify Sans", sans-serif';
export const CORES = {
  fundo: '#23264a', creme: '#fff6dc', tinta: '#3a3a50', vermelho: '#ba2d2f',
  nCreme: 0xfff6dc, nTinta: 0x3a3a50, nVermelho: 0xe63f38, nAmarelo: 0xf8d239, nMadeira: 0xb5754d,
};

/** Texto nítido na fonte do jogo. */
export function texto(cena, x, y, conteudo, tamanho = 14, extra = {}) {
  return cena.add.text(x, y, conteudo, {
    fontFamily: FONTE, fontSize: `${tamanho}px`, color: CORES.creme, resolution: ZOOM, ...extra,
  });
}

/** Câmera de telas fixas (título, controles): canto superior esquerdo = 0,0. */
export function cameraFixa(cena) {
  cena.cameras.main.setOrigin(0, 0).setZoom(ZOOM);
}
