import { LARGURA, ALTURA, ZOOM, CORES } from './config.js';
import { TEXTOS } from './data/textos.js';
import { carregar } from './data/estado.js';
import { ligarOffline } from './ui/Instalar.js';
import { vigiarOrientacao } from './ui/TelaCheia.js';
import { Boot } from './scenes/Boot.js';
import { Titulo } from './scenes/Titulo.js';
import { Abertura } from './scenes/Abertura.js';
import { Vila } from './scenes/Vila.js';
import { Casa } from './scenes/Casa.js';
import { Pomar } from './scenes/Pomar.js';
import { Cozinha } from './scenes/Cozinha.js';
import { Estudio } from './scenes/Estudio.js';
import { Filmagem } from './scenes/Filmagem.js';
import { Trailer } from './scenes/Trailer.js';
import { Academia } from './scenes/Academia.js';
import { Caverna } from './scenes/Caverna.js';
import { Perspectiva } from './scenes/Perspectiva.js';
import { Ritual } from './scenes/Ritual.js';
import { Final } from './scenes/Final.js';
import { Interface } from './scenes/Interface.js';

carregar();
vigiarOrientacao(TEXTOS.avisos.girar);

// A fonte precisa estar pronta antes do primeiro texto.
await Promise.all([
  document.fonts.load('400 16px "Pixelify Sans"', 'ação'),
  document.fonts.load('600 16px "Pixelify Sans"', 'ação'),
]).catch(() => {});

window.jogo = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'jogo',
  backgroundColor: CORES.fundo,
  width: LARGURA * ZOOM,
  height: ALTURA * ZOOM,
  pixelArt: true,
  roundPixels: false,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, fullscreenTarget: 'jogo' },
  // Ouve a tela inteira, para o joystick funcionar também nas faixas ao lado do desenho.
  input: { activePointers: 3, windowEvents: false, touch: { target: 'jogo' }, mouse: { target: 'jogo' } },
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [Boot, Titulo, Abertura, Vila, Casa, Pomar, Estudio, Academia, Caverna, Interface, Cozinha, Filmagem, Trailer, Perspectiva, Ritual, Final],
});

ligarOffline(() => window.jogo.scene.isActive('Titulo'));

// Ao girar o celular ou entrar em tela cheia, o Phaser às vezes fica com o tamanho antigo.
// Aqui o espaço é medido de novo e o desenho reajustado (a 1ª atualização só acerta os limites).
function reajustar() {
  const { scale, isBooted } = window.jogo;
  if (!isBooted) return;
  scale.getParentBounds();
  scale.refresh();
  scale.refresh();
}
new ResizeObserver(reajustar).observe(document.getElementById('jogo'));
for (const evento of ['resize', 'orientationchange']) window.addEventListener(evento, () => setTimeout(reajustar, 150));
document.addEventListener('fullscreenchange', () => setTimeout(reajustar, 150));
