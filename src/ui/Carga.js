import { CORES, LARGURA, ALTURA, cameraFixa } from '../config.js';

/** Barrinha de carregamento. Chamar no começo do preload() da cena. */
export function mostrarCarga(cena) {
  cameraFixa(cena);
  const barra = cena.add.graphics();
  cena.load.on('progress', (p) => {
    barra.clear();
    barra.lineStyle(2, CORES.nCreme).strokeRoundedRect(LARGURA / 2 - 72, ALTURA / 2 - 7, 144, 14, 5);
    barra.fillStyle(CORES.nVermelho).fillRect(LARGURA / 2 - 68, ALTURA / 2 - 3, 136 * p, 6);
  });
  cena.load.once('complete', () => barra.destroy());
}
