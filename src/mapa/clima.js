// Neve caindo, entardecer e brilho quente das luzes.

const QUENTE = [255, 226, 168];
const FIM_DE_TARDE = [176, 186, 224];
const DEGRAUS = 12;       // o brilho cai em degraus, para combinar com o pixel art

/**
 * Escurece o cenário num tom azulado e "abre" círculos de luz quente.
 * luzes: [{ x, y, raio, forca }]
 */
export function criarLuz(cena, largura, altura, luzes, { ambiente = FIM_DE_TARDE, profundidade = 9000 } = {}) {
  const claridade = new Float32Array(largura * altura);
  for (const { x, y, raio, forca = 1 } of luzes) {
    for (let j = Math.max(0, Math.floor(y - raio)); j < Math.min(altura, y + raio); j++) {
      for (let i = Math.max(0, Math.floor(x - raio)); i < Math.min(largura, x + raio); i++) {
        const d = Math.hypot(i - x, (j - y) * 1.25) / raio;
        if (d < 1) claridade[j * largura + i] += (1 - d) * (1 - d * 0.4) * forca;
      }
    }
  }
  const chave = `luz-${cena.scene.key}`;
  if (cena.textures.exists(chave)) cena.textures.remove(chave);
  const tela = cena.textures.createCanvas(chave, largura, altura);
  const img = tela.context.createImageData(largura, altura);
  for (let n = 0; n < claridade.length; n++) {
    const c = Math.round(Math.min(1, claridade[n]) * DEGRAUS) / DEGRAUS;
    for (let k = 0; k < 3; k++) img.data[n * 4 + k] = ambiente[k] + (QUENTE[k] - ambiente[k]) * c;
    img.data[n * 4 + 3] = 255;
  }
  tela.context.putImageData(img, 0, 0);
  tela.refresh();
  cena.add.image(0, 0, chave).setOrigin(0).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(profundidade);

  // Halo que pulsa de leve em cima de cada luz.
  criarTexturaHalo(cena);
  for (const { x, y, raio, halo = raio * 0.5 } of luzes) {
    const h = cena.add.image(x, y, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(halo * 2, halo * 2)
      .setDepth(profundidade + 1).setAlpha(0.28);
    cena.tweens.add({
      targets: h, alpha: 0.46, duration: Phaser.Math.Between(900, 1700), delay: Phaser.Math.Between(0, 900),
      yoyo: true, repeat: -1, ease: 'Sine.inOut',
    });
  }
}

function criarTexturaHalo(cena) {
  if (cena.textures.exists('halo')) return;
  const t = cena.textures.createCanvas('halo', 64, 64);
  const img = t.context.createImageData(64, 64);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const d = Math.min(1, Math.hypot(x - 31.5, y - 31.5) / 32);
      const n = (y * 64 + x) * 4;
      img.data.set([255, 190, 92, Math.round((1 - d) ** 2 * 10) * 25], n);
    }
  }
  t.context.putImageData(img, 0, 0);
  t.refresh();
}

/** Flocos que dão a volta na área visível da câmera, então a neve nunca acaba. */
export class Neve {
  constructor(cena, quantidade = 90) {
    this.cena = cena;
    this.flocos = Array.from({ length: quantidade }, () => {
      const perto = Math.random();
      const lado = perto > 0.75 ? 2 : 1;
      return {
        forma: cena.add.rectangle(0, 0, lado, lado, 0xffffff, 0.55 + perto * 0.45).setDepth(9500),
        x: Math.random() * 500, y: Math.random() * 290,
        queda: 14 + perto * 22, balanco: Math.random() * 6.28,
      };
    });
  }

  update(tempo, delta) {
    const v = this.cena.cameras.main.worldView;
    const l = v.width + 20, a = v.height + 20;
    for (const f of this.flocos) {
      f.y += f.queda * delta / 1000;
      f.x += (Math.sin(tempo / 1400 + f.balanco) * 7 - 4) * delta / 1000;
      f.forma.setPosition(
        v.x - 10 + Phaser.Math.Wrap(f.x - v.x, 0, l),
        v.y - 10 + Phaser.Math.Wrap(f.y - v.y, 0, a),
      );
    }
  }
}
