"""Sprites do Projeto de Natal desenhados como grades de pixels.
Cada letra = uma cor da paleta. As grades são simétricas: escrevemos a metade
esquerda e espelhamos (rows_mirror)."""
from PIL import Image, ImageDraw, ImageFont
import json, sys

PAL = {
    ".": None,
    # contorno e base
    "K": (38, 24, 30),
    # cabelo cacheado castanho-avermelhado
    "H": (124, 62, 38), "h": (84, 38, 26), "L": (182, 106, 60), "l": (218, 150, 92),
    # pele
    "S": (248, 214, 192), "s": (232, 182, 156),
    # olhos, blush, boca
    "E": (66, 38, 28), "e": (255, 255, 255), "B": (240, 128, 128), "M": (206, 84, 78),
    # camisa xadrez verde (flanela)
    "G": (44, 140, 116), "D": (22, 62, 54),
    # cachecol vermelho
    "R": (204, 50, 62), "r": (142, 30, 44),
    # calça e bota
    "P": (52, 50, 66), "N": (110, 70, 48),
    # cachorros
    "X": (40, 37, 44),     # pelo preto
    "x": (72, 68, 80),     # brilho do pelo preto
    "T": (200, 140, 80),   # caramelo
    "t": (232, 186, 130),  # caramelo claro
    "W": (240, 236, 228),  # branco
    "w": (170, 166, 172),  # focinho grisalho
    "O": (20, 18, 22),     # nariz
    "A": (120, 72, 40),    # olho castanho (Doguinho)
    "p": (236, 120, 140),  # língua
    "I": (240, 150, 160),  # parte de dentro da orelha
    "C": (204, 50, 62),    # coleira vermelha
    "c": (44, 140, 116),   # bandana verde
}


def mirror(left_rows):
    out = []
    for r in left_rows:
        out.append(r + r[::-1])
    return out


# ---------------- Protagonista (18x24), de frente ----------------
ELA = mirror([
    ".....KKKK",
    "...KKHLlH",
    "..KHLHHHh",
    ".KHlHHLHh",
    ".KHHLHHSh",
    "KHlHHLSSS",
    "KHHLHSSSS",
    "KHLHSSSSS",
    "KlHHSEeSS",
    "KHLHSEESS",
    "KHHlBBSSS",
    "KlHHSSSSM",
    "KHLHHSSSS",
    "KHHlHKSSS",
    ".KlHLHKKK",
    "KHLHKRRRR",
    "KlHKRRrRR",
    ".KHKGDRRr",
    "..KGDGDGD",
    ".KGGDDGGD",
    ".KSKDGGDD",
    "...KPPPPP",
    "....KPPKK",
    "....KNNK.",
])

# ---------------- Hachi (16x16): pinscher preto e caramelo, olhar de julgamento ----
HACHI = mirror([
    "........",
    "........",
    "..KK....",
    ".KIXK...",
    ".KXXXKKK",
    "..KXXXXX",
    "..KXtXXX",
    "..KXKKXX",
    "..KXTTXX",
    "..KXTTTO",
    "...KTTTT",
    "...KTttt",
    "..KXCCCC",
    "..KXXXTt",
    "..KTTKXX",
    "..KKKKKK",
])

# ---------------- Slinky (20x16): orelhas de morcego enormes ----
SLINKY = mirror([
    "..........",
    "KK........",
    "KIXK......",
    ".KIXXK....",
    "..KIXXKKKK",
    "...KXXXXXX",
    "....KXtXXX",
    "....KXEeXX",
    "....KXEEXX",
    "....KTTTTT",
    ".....KTTTO",
    ".....KTWWW",
    "....KXcccc",
    "....KXXTtt",
    "....KTTKXX",
    "....KKKKKK",
])

# ---------------- Doguinho (20x18): preto, orelha caída, língua de fora ----
DOGUINHO = mirror([
    "..........",
    ".....KKKKK",
    "...KKXxXXX",
    "..KXXXXXXX",
    ".KXXKXXXXX",
    ".KXXKXAeXX",
    ".KXXKXAAXX",
    ".KXXKXXXXX",
    "..KXKXXxxx",
    "..KKKXxxxO",
    ".....KwwKp",
    ".....KXKpp",
    "....KXXXWW",
    "....KXXXXW",
    "...KXXXXXX",
    "...KXXXXXX",
    "...KWWKXXX",
    "...KKKKKKK",
])

SPRITES = {"protagonista": ELA, "hachi": HACHI, "slinky": SLINKY, "doguinho": DOGUINHO}


def to_img(grid):
    h, w = len(grid), len(grid[0])
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for y, row in enumerate(grid):
        assert len(row) == w, (y, len(row), row)
        for x, c in enumerate(row):
            col = PAL[c]
            if col:
                img.putpixel((x, y), col + (255,))
    return img


def sheet(path, scale=10):
    imgs = [(n, to_img(g)) for n, g in SPRITES.items()]
    pad = 24
    W = sum(i.width * scale for _, i in imgs) + pad * (len(imgs) + 1)
    H = max(i.height * scale for _, i in imgs) + pad * 2 + 30
    bg = Image.new("RGBA", (W, H), (236, 242, 247, 255))
    d = ImageDraw.Draw(bg)
    try:
        f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
    except Exception:
        f = None
    x = pad
    for n, im in imgs:
        big = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
        y = H - pad - 30 - big.height
        bg.alpha_composite(big, (x, y))
        d.text((x, H - pad - 22), n.capitalize(), fill=(40, 50, 60), font=f)
        x += big.width + pad
    bg.save(path)


if __name__ == "__main__":
    # Uso: python personagens.py  -> gera os PNG e a prévia nesta pasta
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    sheet(os.path.join(here, "previa_ampliada.png"))
    for n, g in SPRITES.items():
        to_img(g).save(os.path.join(here, f"{n}.png"))
    json.dump({"paleta": {k: (None if v is None else '#%02x%02x%02x' % v) for k, v in PAL.items()},
               "sprites": SPRITES}, open(os.path.join(here, "sprites.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print("ok")
