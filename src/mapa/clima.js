// Neve caindo, entardecer e brilho quente das luzes.

const QUENTE = 0xffe2a8;
export const AMANHECER = [178, 182, 222];
export const NOITE = [84, 92, 150];
export const DOURADO = [255, 238, 200];
export const ESTUDIO = [184, 158, 160];
export const SALA_DE_AULA = [196, 180, 176];
export const CAVERNA = [92, 80, 116];
export const DENTRO_DE_CASA = [196, 178, 178];
export const COR_DAS_LUZES = [0xff8a70, 0xffdc70, 0x8ad8ff, 0xffa8d4];   // vermelha, amarela, azul, rosa
const DEGRAUS = 12;       // o brilho cai em degraus, para combinar com o pixel art

/**
 * Escurece o cenário e "abre" círculos de luz.
 * luzes: [{ x, y, raio, forca, cor, halo }]
 */
export function criarLuz(cena, largura, altura, luzes, { ambiente = AMANHECER, profundidade = 9000 } = {}) {
  const peso = new Float32Array(largura * altura);
  const soma = new Float32Array(largura * altura * 3);
  for (const { x, y, raio, forca = 1, cor = QUENTE } of luzes) {
    const rgb = [cor >> 16, (cor >> 8) & 255, cor & 255];
    for (let j = Math.max(0, Math.floor(y - raio)); j < Math.min(altura, y + raio); j++) {
      for (let i = Math.max(0, Math.floor(x - raio)); i < Math.min(largura, x + raio); i++) {
        const d = Math.hypot(i - x, (j - y) * 1.25) / raio;
        if (d >= 1) continue;
        const f = (1 - d) * (1 - d * 0.4) * forca, n = j * largura + i;
        peso[n] += f;
        for (let k = 0; k < 3; k++) soma[n * 3 + k] += f * rgb[k];
      }
    }
  }
  const chave = `luz-${cena.scene.key}`;
  if (cena.textures.exists(chave)) cena.textures.remove(chave);
  const tela = cena.textures.createCanvas(chave, largura, altura);
  const img = tela.context.createImageData(largura, altura);
  for (let n = 0; n < peso.length; n++) {
    const c = Math.round(Math.min(1, peso[n]) * DEGRAUS) / DEGRAUS;
    for (let k = 0; k < 3; k++) img.data[n * 4 + k] = ambiente[k] + (c ? (soma[n * 3 + k] / peso[n] - ambiente[k]) * c : 0);
    img.data[n * 4 + 3] = 255;
  }
  tela.context.putImageData(img, 0, 0);
  tela.refresh();
  const sombra = cena.add.image(0, 0, chave).setOrigin(0).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(profundidade);

  // Halo que pulsa de leve em cima de cada luz.
  for (const { x, y, raio, cor = 0xffbe5c, halo = raio * 0.5 } of luzes) {
    const h = criarHalo(cena, x, y, halo, cor).setDepth(profundidade + 1).setAlpha(0.28);
    cena.tweens.add({
      targets: h, alpha: 0.46, duration: Phaser.Math.Between(900, 1700), delay: Phaser.Math.Between(0, 900),
      yoyo: true, repeat: -1, ease: 'Sine.inOut',
    });
  }
  return sombra;
}

/** Bolinha de brilho suave, na cor pedida. */
export function criarHalo(cena, x, y, raio, cor = 0xffbe5c) {
  if (!cena.textures.exists('halo')) {
    const t = cena.textures.createCanvas('halo', 64, 64);
    const img = t.context.createImageData(64, 64);
    for (let j = 0; j < 64; j++) {
      for (let i = 0; i < 64; i++) {
        const d = Math.min(1, Math.hypot(i - 31.5, j - 31.5) / 32);
        img.data.set([255, 255, 255, Math.round((1 - d) ** 2 * 10) * 25], (j * 64 + i) * 4);
      }
    }
    t.context.putImageData(img, 0, 0);
    t.refresh();
  }
  return cena.add.image(x, y, 'halo').setTint(cor).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(raio * 2, raio * 2);
}

/** Flocos que dão a volta na área visível da câmera, então a neve nunca acaba. Com outras cores, vira pólen. */
export class Neve {
  constructor(cena, quantidade = 90, { cores = [0xffffff], ritmo = 1 } = {}) {
    this.cena = cena;
    this.flocos = Array.from({ length: quantidade }, (_, n) => {
      const perto = Math.random();
      const lado = perto > 0.75 ? 2 : 1;
      return {
        forma: cena.add.rectangle(0, 0, lado, lado, cores[n % cores.length], 0.55 + perto * 0.45).setDepth(9500),
        x: Math.random() * 500, y: Math.random() * 290,
        queda: (14 + perto * 22) * ritmo, balanco: Math.random() * 6.28,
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
