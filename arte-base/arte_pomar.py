"""Arte da Etapa 3 (Mundo do Maracujá) e os três pedaços da chave.

Uso:  python arte-base/arte_pomar.py
Saída: assets/tiles/maracuja/, assets/pomar/, assets/itens/ e os sprites pizzaiolo e trufeira.
Clima: tudo amarelo e feito de maracujá (referência enviada pelo Angelo): chão de casca, caminho de
sementes, rio de suco, árvores douradas e flores de maracujá.
"""
import math

from PIL import Image

import gerar_arte as g
from gerar_arte import K, cor, contorna, folha_s

VERDE = [cor(c) for c in ("#455c5b", "#4e8a5c", "#5dae52")]
PEDRA = [cor(c) for c in ("#7d6961", "#a5907b", "#d0be9c", "#e8dcc0")]
AGUA = [cor(c) for c in ("#4280dd", "#50a7e8", "#8fdcff", "#ffffff")]
CASCA = [cor(c) for c in ("#c98a2c", "#f2b22b", "#f8d239", "#fff0a0")]     # maracujá amarelo
CHOCO = [cor(c) for c in ("#4a2a24", "#6b3b2c", "#8e5a41")]
MASSA = [cor(c) for c in ("#c78c59", "#e0b870", "#f1ce8e", "#fbe6bc")]


def nova(l, a):
    im = Image.new("RGBA", (l, a))
    return im, im.load()


def disco(px, cx, cy, rx, ry, tons, larg, alt, sombra=True):
    """Elipse sombreada: luz em cima à esquerda. tons = escuro, médio, claro."""
    for y in range(alt):
        for x in range(larg):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            if dx * dx + dy * dy <= 1:
                t = (dx + dy) * 0.7 if sombra else 0
                px[x, y] = tons[0] if t > 0.45 else (tons[2] if t < -0.4 else tons[1])


# ------------------------------------------------------------------ pessoas
g.TOPOS["cozinheiro"] = [
    "...KKKK.KKKK....", "..KWWWWKWWWWK...", ".KWWWWWWWWWWwK..", ".KWWWWWWWWWWwK..", "..KWWWWWWWWwK...", "..KwWwWwWwWwKK..",
    "kKKWWWWWWWWWWKKK",
]


def pessoas():
    base = {"1": "#ffffff", "2": "#d8d0e0", "4": "#e63f38", "5": "#ba2d2f", "6": "#565972", "7": "#46465e",
            "8": "#555157", "9": "#555157", "0": "#46434f"}
    folha_s("pizzaiolo", g.pessoa("cozinheiro", base, bigode=True))
    folha_s("trufeira", g.pessoa("curto", {
        "1": "#f8d239", "2": "#d99a2b", "4": "#9c5fb5", "5": "#74408c", "6": "#74408c", "7": "#8e5a41",
        "8": "#6c4a44", "9": "#523733", "0": "#3f2a2a", "S": "#b5775a", "s": "#96593f", "B": "#b85a4c"}, longo=True))


# ------------------------------------------------------------------ tiles: tudo vira maracujá
OURO = [cor(c) for c in ("#7a5c1c", "#b08a20", "#d9b02a", "#f2d23c", "#ffec8a")]
OLIVA = [cor(c) for c in ("#4a5a24", "#6f8428", "#9aad32", "#c9cf45", "#eef08a")]
SEMENTE = [cor(c) for c in ("#33242a", "#4a343a", "#7d6058")]
SUCO = [cor(c) for c in ("#e0861c", "#f8a832", "#ffc84a", "#fff0a8")]
TRONCO = [cor(c) for c in ("#8a5a1e", "#b98226", "#dba736", "#f4ce62")]


def casca(x, y):
    """Textura enrugada de casca, que se repete a cada 16 pixels."""
    t = 2 * math.pi / 16
    v = math.sin(t * 2 * x + 1.9 * math.sin(t * y)) * math.sin(t * 3 * y + 1.6 * math.sin(t * 2 * x))
    return cor("#fbdc5c") if v > 0.72 else (cor("#e6b22c") if v < -0.7 else cor("#f3c738"))


def sementes(x, y):
    """Caminho calçado de sementes redondinhas, com uma ou outra dourada."""
    x, y = x % 16, y % 16
    fila = y // 4
    x = (x + fila % 2 * 2) % 16
    col, dx, dy = x // 4, x % 4, y % 4
    if dy == 3 or (dy in (0, 2) and dx in (0, 3)):
        return cor("#8a5c1a")
    tons = [cor("#c98a2c"), cor("#f2b22b"), cor("#fff0a0")] if (fila * 5 + col * 3) % 16 in (4, 9) else SEMENTE
    return tons[2] if dy == 0 and dx == 1 else (tons[0] if dy == 2 or dx == 3 else tons[1])


def gomo(x, y, cx, cy, rx, ry):
    """Cor da casca de um maracujá grande e redondo: brilho em cima à esquerda, sombra embaixo à direita."""
    d = math.hypot((x - cx + rx * 0.38) / rx, (y - cy + ry * 0.42) / ry)
    tom = 0 if d < 0.34 else 1 if d < 0.82 else 2 if d < 1.12 else 3
    if (x * 7 + y * 11) % 23 == 0:
        tom = min(3, tom + 1)                          # poros da casca
    return cor(("#fff6a8", "#ffe14d", "#f5b92a", "#cf8a1c")[tom])


def tiles_maracuja():
    orig = Image.open(g.caminho("assets", "tiles", "serene-village", "Serene_Village_16x16.png")).convert("RGBA")
    im = orig.copy()
    px = im.load()
    grama = {cor("#76c564"), cor("#7bcb69")}
    terra = {cor(c) for c in ("#d29f51", "#cb9a4e", "#cb8a46", "#cbbd97")}
    troca = {cor(a): cor(b) for a, b in (("#69ad59", "#d09a22"), ("#55b14e", "#d9a827"), ("#8ccb92", "#fbdc5c"), ("#a0d396", "#f3c738"))}
    suco = {cor(a): b for a, b in (("#50a7e8", SUCO[1]), ("#4280dd", SUCO[0]), ("#4582c7", SUCO[0]), ("#4d869b", cor("#c9741a")),
                                   ("#54dbf6", SUCO[2]), ("#bbeee9", SUCO[3]), ("#bb6d33", cor("#b07818")), ("#8e5429", cor("#7a5012")))}
    for y in range(im.height):
        for x in range(im.width):
            c = px[x, y]
            if c in grama:
                px[x, y] = casca(x, y)
            elif y < 176 and c in terra:
                px[x, y] = sementes(x, y)
            elif c in troca:
                px[x, y] = troca[c]
            elif y < 112 and c in suco:
                px[x, y] = suco[c]
                if c == cor("#50a7e8") and (x * 2 + y * 7) % 37 < 3:
                    px[x, y] = SUCO[2]
    contornos = {cor("#3a3a50"), cor("#46465e"), cor("#565972")}
    for n, x0 in enumerate((144, 176, 208, 240)):           # as quatro árvores 32x48
        tons = OLIVA if n == 1 else OURO
        for y in range(192, 240):
            for x in range(x0, x0 + 32):
                r, gg, b, a = orig.getpixel((x, y))
                if not a or (r, gg, b, a) in contornos or (r, gg, b, a) in grama or (r, gg, b, a) in troca:
                    continue
                lum = (r * 3 + gg * 6 + b) / 10
                if r > gg > b and r - b > 45 and y > 224:
                    px[x, y] = TRONCO[min(3, int(lum // 52))]
                else:
                    px[x, y] = tons[0 if lum < 92 else 1 if lum < 112 else 2 if lum < 140 else 3 if lum < 185 else 4]
    im.save(g.caminho("assets", "tiles", "maracuja", "Serene_Village_maracuja_16x16.png"))


# ------------------------------------------------------------------ cenário
def fruta(px, x, y, l=5, a=7):
    """Maracujá inteiro pendurado, com contorno. x,y = canto de cima."""
    dentro = lambda i, j: math.hypot((i - (l - 1) / 2) / (l / 2 + 0.1), (j - (a - 1) / 2) / (a / 2 + 0.1)) <= 1
    for j in range(-1, a + 1):
        for i in range(-1, l + 1):
            if dentro(i, j):
                t = (i / l + j / a)
                px[x + i, y + j] = CASCA[3] if t < 0.45 else (CASCA[2] if t < 1.15 else CASCA[1])
            elif any(dentro(i + u, j + v) for u, v in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                px[x + i, y + j] = cor("#8a5a1e")


def flor(px, cx, cy, r=4):
    """Flor de maracujá: pétalas brancas, franja roxa e miolo verde."""
    for j in range(-r - 1, r + 2):
        for i in range(-r - 1, r + 2):
            d, a = math.hypot(i, j), math.atan2(j, i)
            if d <= r * (0.82 + 0.22 * math.cos(a * 8)) + 0.3:
                c = cor("#ffffff") if d > r * 0.62 else (cor("#74408c") if d > r * 0.36 else cor("#c9cf45"))
                if r * 0.62 < d < r * 0.75:
                    c = cor("#c9a6dc")
                px[cx + i, cy + j] = c


def frutas():
    """Maracujás e flores para pôr por cima das árvores 32x48."""
    im, px = nova(32, 48)
    for x, y in ((5, 19), (12, 25), (21, 17), (24, 27), (15, 11)):
        fruta(px, x, y, 4, 5)
    for x, y in ((19, 27), (9, 15), (26, 21)):
        flor(px, x, y, 2)
    return im


def folhas(px, cx, cy, r, larg, alt):
    for y in range(alt):
        for x in range(larg):
            d = math.hypot(x - cx, (y - cy) * 1.2)
            if d < r + 1.2 * math.sin(math.atan2(y - cy, x - cx) * 7):
                t = (x - cx + y - cy) / r + [0.3, -0.2, 0, -0.35][(x // 2 + y // 2 * 3) % 4]
                px[x, y] = OLIVA[3] if t < -0.75 else (OLIVA[2] if t < 0 else (OLIVA[1] if t < 0.9 else OLIVA[0]))


def retorcida():
    """Árvore antiga de tronco dourado trançado, com maracujás pendurados (76x92)."""
    W, H = 76, 92
    im, px = nova(W, H)
    for bx, by, r in ((20, 18, 12), (38, 12, 13), (56, 18, 12), (12, 28, 9), (64, 29, 9)):
        folhas(px, bx, by, r, W, H)
    meio = lambda y: 38 + 5 * math.sin(y / 13)
    for y in range(22, 90):
        l = 5.5 + (y - 22) / 68 * 4 + max(0, y - 76) * 1.15
        for x in range(W):
            d = x - meio(y)
            if abs(d) <= l and not (y > 84 and int(abs(d)) % 7 > 4):
                faixa = int(d * 0.75 + y * 0.45 + 40) % 5
                px[x, y] = TRONCO[0] if faixa == 0 else (TRONCO[3] if faixa == 2 and d < 2 else (TRONCO[1] if d > l * 0.5 else TRONCO[2]))
    for lado in (-1, 1):                                # galhos
        for i in range(60):
            t = i / 59
            x, y = meio(34) + lado * t * 27, 36 - 12 * math.sin(t * 2.2) + t * 3
            for k in range(-2, 3):
                if abs(k) <= 2.4 - t * 1.6:
                    px[int(x), int(y + k)] = TRONCO[3] if k < 0 else (TRONCO[2] if k == 0 else TRONCO[0])
    im = contorna(im)
    px = im.load()
    for x, y, l, a in ((8, 40, 9, 11), (22, 36, 7, 9), (50, 37, 8, 10), (62, 41, 9, 11)):
        for k in range(5):
            px[x + l // 2, y - k - 1] = OLIVA[1]
        fruta(px, x, y, l, a)
    for y in range(40, 51):                             # um deles aberto
        for x in range(62, 71):
            d = math.hypot((x - 66) / 4.6, (y - 46) / 5.6)
            if d <= 1:
                px[x, y] = CASCA[1] if d > 0.9 else (cor("#fffbe0") if d > 0.68 else SUCO[1])
    for x, y in ((65, 44), (67, 45), (66, 47), (64, 46), (67, 48)):
        px[x, y] = SEMENTE[0]
    for x, y, r in ((16, 14, 5), (58, 12, 5), (36, 7, 4), (31, 84, 4)):
        flor(px, x, y, r)
    return im


def gigante(quadro):
    """Maracujá gigante partido ao meio, com cascata de suco (120x100)."""
    W, H = 120, 100
    metade, px = nova(60, H)
    for y in range(H):                                  # metade esquerda
        for x in range(60):
            d = math.hypot((x - 33) / 31, (y - 52) / 37)
            if d <= 1:
                px[x, y] = gomo(x, y, 33, 52, 31, 37)
    ca, sa = math.cos(-0.5), math.sin(-0.5)
    for y in range(H):                                  # face cortada, inclinada para o centro
        for x in range(60):
            u, v = (x - 43) * ca + (y - 40) * sa, -(x - 43) * sa + (y - 40) * ca
            d = math.hypot(u / 13.5, v / 29)
            if d <= 1:
                px[x, y] = cor("#d9b02a") if d > 0.95 else (cor("#fffbe0") if d > 0.78 else (SUCO[1] if (x * 5 + y * 3) % 7 else SUCO[2]))
            for su, sv in ((-4, -16), (4, -12), (-6, -6), (2, -3), (6, 4), (-4, 5), (1, 11), (-6, 14), (4, 17), (-1, -20)):
                if math.hypot((u - su) / 1.7, (v - sv) / 2.6) <= 1:
                    px[x, y] = SEMENTE[2] if u < su - 0.5 else SEMENTE[0]
    for y in range(8, 18):                              # cabinho
        for x in range(13, 18):
            px[x - (18 - y) // 3 + 4, y + 3] = TRONCO[1] if x < 15 else TRONCO[0]
    im = Image.new("RGBA", (W, H))
    im.alpha_composite(metade, (0, 0))
    im.alpha_composite(metade.transpose(Image.FLIP_LEFT_RIGHT), (60, 0))
    px = im.load()
    for x0, y0, r in ((10, 86, 9), (24, 90, 7), (98, 90, 8), (110, 85, 9)):     # pedras
        for y in range(H):
            for x in range(W):
                if math.hypot(x - x0, (y - y0) * 1.2) <= r:
                    px[x, y] = PEDRA[2] if x - x0 + y - y0 < -r * 0.5 else (PEDRA[1] if x - x0 + y - y0 < r * 0.5 else PEDRA[0])
    for y in range(86, 99):                             # poça
        for x in range(W):
            d = math.hypot((x - 59.5) / 31, (y - 91) / 7)
            if d <= 1:
                px[x, y] = SUCO[3] if d > 0.88 else (SUCO[2] if int(d * 7 - quadro) % 3 == 0 else SUCO[1])
    for y in range(54, 92):                             # cascata
        l = 7 + (y - 54) // 7
        for x in range(60 - l, 60 + l):
            f = (x * 5 + (y - quadro * 4) // 4 * 3) % 12
            px[x, y] = SUCO[3] if f < 2 or x in (60 - l, 59 + l) else (SUCO[2] if f < 7 else SUCO[1])
    im = contorna(im)
    px = im.load()
    for i in range(16):                                 # espuma
        x, y = 46 + (i * 13 + quadro * 5) % 29, 88 + (i * 7 + quadro * 3) % 6
        px[x, y] = cor("#ffffff")
    return im


def geiser(quadro):
    """Poço de suco com jorro (32x48)."""
    im, px = nova(32, 48)
    for y in range(34, 47):
        for x in range(32):
            d = math.hypot((x - 15.5) / 15, (y - 40.5) / 6)
            if d <= 1:
                px[x, y] = cor("#fbdc5c") if d > 0.8 and y < 41 else (cor("#d09a22") if d > 0.8 else (SUCO[2] if int(d * 6 + quadro) % 3 == 0 else SUCO[1]))
    alto = (30, 34, 27)[quadro]
    for k in range(alto):
        y, l = 40 - k, 3.2 - k / alto * 2
        for x in range(32):
            if abs(x - 15.5 + math.sin((k + quadro * 4) / 5)) <= l:
                px[x, y] = SUCO[3] if x < 16 and k % 4 else SUCO[2]
    for i in range(12):
        for lado in (-1, 1):
            x, y = int(15.5 + lado * (2 + i * 0.75)), int(40 - alto + 4 - 6 * math.sin(i / 11 * 2.2) + i * i * 0.16)
            if (i + quadro) % 3 and 0 <= y < 46:
                px[x, y] = SUCO[2]
                px[x, y + 1] = SUCO[1]
    return contorna(im, cor("#a8641a"))


def forno(quadro):
    """Forno a lenha dentro de um maracujá gigante."""
    W, H = 56, 58
    im, px = nova(W, H)
    for y in range(1, 16):                             # cabinho que serve de chaminé
        for x in range(25, 32):
            px[x + (12 - y) // 4, y] = TRONCO[3] if x < 27 else (TRONCO[2] if x < 30 else TRONCO[0])
    for y in range(10, 44):
        for x in range(W):
            if math.hypot((x - 27.5) / 25.5, (y - 34) / 25) <= 1:
                px[x, y] = gomo(x, y, 27.5, 32, 25, 25)
    for y in range(43, 56):                            # base de pedra
        for x in range(2, 54):
            junta = (y - 43) % 6 == 5 or (x + (y - 43) // 6 * 5) % 11 == 0
            px[x, y] = PEDRA[0] if junta else (PEDRA[2] if y < 45 else PEDRA[1])
    im = contorna(im)
    px = im.load()
    for y in range(22, 44):                            # boca: miolo branco da casca e fogo dentro
        for x in range(12, 44):
            d = math.hypot((x - 27.5) / 14, (y - 40) / 17)
            if d <= 1:
                px[x, y] = cor("#d9b02a") if d > 0.94 else (cor("#fffbe0") if d > 0.78 else (cor("#2c1c28") if d > 0.45 else cor("#5e2a26")))
    for i, x in enumerate(range(20, 36)):
        alto = [4, 6, 8, 5, 9, 11, 8, 10, 12, 9, 11, 7, 9, 6, 7, 4][(i + quadro * 3) % 16]
        for k in range(alto):
            px[x, 42 - k] = cor("#fff0a0") if k < alto * 0.35 else (cor("#f8a832") if k < alto * 0.7 else cor("#e6532f"))
    for x in range(18, 38):
        px[x, 43] = CHOCO[1] if x % 5 else CHOCO[2]
    for x, y in ((14, 18), (19, 14), (44, 22)):
        flor(px, x, y, 3)
    return im


def mesa():
    W, H = 52, 36
    im, px = nova(W, H)
    for y in list(range(2, 7)) + list(range(28, 33)):  # bancos
        for x in range(5, 47):
            px[x, y] = cor("#e0b870") if y in (2, 28) else cor("#c78c59")
    for y in range(8, 27):                             # toalha xadrez roxa e branca, para destacar no amarelo
        for x in range(2, 50):
            h, v = (x // 4) % 2, (y // 4) % 2
            px[x, y] = cor(["#ffffff", "#cfa8e0", "#cfa8e0", "#9c5fb5"][h + 2 * v])
            if y > 23:
                px[x, y] = cor(["#d8d0e0", "#74408c"][h])
    im = contorna(im)
    px = im.load()
    for x0 in (8, 36):                                 # meio maracujá de cada lado, como prato
        for y in range(11, 19):
            for x in range(9):
                d = math.hypot((x - 4) / 4.6, (y - 14.5) / 3.8)
                if d <= 1:
                    px[x0 + x, y] = CASCA[1] if d > 0.82 else (cor("#fffbe0") if d > 0.6 else SUCO[1])
        for dx, y in ((3, 14), (5, 15), (4, 13)):
            px[x0 + dx, y] = SEMENTE[0]
    return im


def fonte(quadro):
    """Fonte de água gelada feita de cascas de maracujá."""
    W, H = 56, 52
    im, px = nova(W, H)
    for y in range(26, 51):
        for x in range(W):
            d = math.hypot((x - 27.5) / 26, (y - 37) / 12.5)
            if d <= 1:
                px[x, y] = casca(x, y) if y < 45 else cor("#d09a22")
    for y in range(24, 47):
        for x in range(W):
            d = math.hypot((x - 27.5) / 24, (y - 35) / 9.8)
            if d <= 1:
                px[x, y] = cor("#fffbe0") if d > 0.88 else (AGUA[2] if int(d * 6 + quadro) % 3 == 0 else AGUA[1])
    for y in range(14, 38):
        for x in range(24, 32):
            px[x, y] = TRONCO[3] if x < 27 else (TRONCO[2] if x < 30 else TRONCO[1])
    for y in range(11, 21):
        for x in range(12, 44):
            if math.hypot((x - 27.5) / 14, (y - 13) / 7) <= 1:
                px[x, y] = AGUA[2] if y < 15 and 16 < x < 39 else (cor("#fffbe0") if y < 16 else (CASCA[2] if x < 28 else CASCA[1]))
    im = contorna(im)
    px = im.load()
    for i in range(0, 14):
        for lado in (-1, 1):
            x = int(27.5 + lado * (i * 0.9 + 1))
            y = int(10 - 7 * math.sin(min(1, i / 8) * math.pi * 0.6) + (i / 13) ** 2 * 10)
            if (i + quadro) % 3:
                px[x, y] = AGUA[3]
                px[x, y + 1] = AGUA[2]
        for x in (13, 42):
            if (i + quadro * 2) % 4:
                px[x, 19 + i] = AGUA[3 if i % 2 else 2]
    for i in range(6):
        px[27, 3 + i + quadro], px[28, 4 + i] = AGUA[3], AGUA[2]
    return im


def flor_grande():
    """Flor de maracujá no chão, com folhas (22x22)."""
    im, px = nova(22, 22)
    for x0, y0 in ((4, 17), (17, 17), (3, 6), (18, 7)):
        for dx in range(-3, 4):
            for dy in range(-2, 3):
                if abs(dx) + abs(dy) * 1.3 < 4 and 0 < x0 + dx < 21 and 0 < y0 + dy < 21:
                    px[x0 + dx, y0 + dy] = OLIVA[2] if dy < 0 else OLIVA[1]
    for j in range(-9, 10):
        for i in range(-9, 10):
            d, a = math.hypot(i, j), math.atan2(j, i)
            if d <= 6.6 + 2 * math.cos(a * 10):
                px[11 + i, 11 + j] = cor("#ffffff") if d > 5 else (cor("#b58ad0") if d > 4.2 else (cor("#5d2f7a") if d > 2.3 else OLIVA[3]))
    im = contorna(im)
    px = im.load()
    px[11, 11] = px[10, 11] = OLIVA[1]
    return im


def arbusto():
    im, px = nova(28, 20)
    for cx, cy, r in ((8, 12, 7), (19, 12, 7), (14, 8, 7)):
        folhas(px, cx, cy, r, 28, 19)
    im = contorna(im)
    px = im.load()
    for x, y in ((6, 8), (12, 4), (19, 7), (9, 14), (16, 12), (23, 12)):
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            px[x + dx, y + dy] = CASCA[2]
        px[x, y] = SUCO[0]
    return im


def abelha(quadro):
    return g.grade_cores([[".WW.WW...", ".WWWW....", "..KKKKK..", ".KZKZKZK.", "KOZKZKZKK", ".KZKZKZK.", "..KKKKK.."],
                          [".........", ".........", ".WKKKKK..", "WWZKZKZK.", "KOZKZKZKK", ".KZKZKZK.", "..KKKKK.."]][quadro], {"W": "#ffffff"})


# ------------------------------------------------------------------ itens 16x16
def item_maracuja():
    im, px = nova(16, 16)
    disco(px, 6, 7, 5, 5, CASCA, 16, 16)
    disco(px, 10, 10, 4.6, 4.4, [CASCA[0], CASCA[1], CASCA[2]], 16, 16)
    im = contorna(im)
    px = im.load()
    for y in range(7, 14):
        for x in range(7, 14):
            if math.hypot(x - 10, y - 10) < 3:
                px[x, y] = cor("#f8a832")
    for x, y in ((9, 9), (11, 10), (10, 12), (8, 11), (11, 8)):
        px[x, y] = cor("#3a2430")
    px[5, 1], px[6, 1], px[7, 0] = VERDE[1], VERDE[2], VERDE[2]
    return im


def item_massa():
    im, px = nova(16, 16)
    disco(px, 7.5, 9, 6.6, 5, MASSA[:3], 16, 16)
    im = contorna(im)
    px = im.load()
    for x, y in ((5, 6), (6, 6), (4, 7), (9, 8), (10, 8), (7, 11)):
        px[x, y] = MASSA[3]
    return im


def item_cobertura():
    im, px = nova(16, 16)
    for y in range(7, 14):
        for x in range(2 + (y - 7) // 3, 14 - (y - 7) // 3):
            px[x, y] = cor("#ffffff") if x < 10 else cor("#d8d0e0")
    disco(px, 7.5, 6, 6, 3, CHOCO, 16, 16)
    im = contorna(im)
    px = im.load()
    for x, y in ((5, 5), (6, 4), (7, 5)):
        px[x, y] = cor("#c78c6a")
    for y in (8, 9, 10):
        px[4, y] = CHOCO[1]
    return im


def item_agua():
    im, px = nova(16, 16)
    for y in range(2, 15):
        l = 4 if y < 5 else 5
        for x in range(7 - l, 7 + l):
            px[x, y] = cor("#dff3fc") if y < 6 else (AGUA[2] if x < 8 else AGUA[1])
    for y in range(5, 11):
        px[13, y] = cor("#c6dff0")
    px[12, 5] = px[12, 10] = cor("#c6dff0")
    im = contorna(im)
    px = im.load()
    for x, y in ((5, 7), (6, 7), (5, 8), (9, 9), (10, 9), (9, 10)):
        px[x, y] = cor("#ffffff")
    return im


# ------------------------------------------------------------------ minigame
def pizza(etapa):
    """0 tábua vazia, 1 massa, 2 cobertura, 3 maracujá, 4 assada."""
    W = 80
    im, px = nova(W, 72)
    for y in range(3, 70):
        for x in range(2, 78):
            if math.hypot((x - 39.5) / 37, (y - 37) / 32) <= 1:
                px[x, y] = cor("#734730") if y % 9 == 0 else (cor("#9c6546") if y < 37 else cor("#8e5a41"))
    im = contorna(im)
    px = im.load()

    def camada(rx, ry, tons, dy=0, onda=0.0):
        for y in range(72):
            for x in range(W):
                a = math.atan2(y - 35 - dy, x - 39.5)
                f = 1 + onda * math.sin(a * 9)
                d = math.hypot((x - 39.5) / (rx * f), (y - 35 - dy) / (ry * f))
                if d <= 1:
                    px[x, y] = tons[0] if d > 0.95 else (tons[1] if (x * 3 + y * 5) % 11 < 4 else tons[2])
    if etapa >= 1:
        borda = [MASSA[0], MASSA[1], MASSA[2]] if etapa < 4 else [cor("#8e5a41"), cor("#c78c59"), cor("#dba55e")]
        camada(31, 27, [K] * 3, 1)
        camada(30, 26, borda)
        camada(25, 21, [MASSA[1], MASSA[2], MASSA[3]] if etapa < 4 else [MASSA[0], MASSA[1], MASSA[2]])
    if etapa >= 2:
        camada(24, 20, CHOCO, 0, 0.04)
    if etapa >= 3:
        for i in range(22):
            a, r = i * 2.4, 4 + (i * 7) % 17
            cx, cy = 39.5 + math.cos(a) * r * 1.05, 35 + math.sin(a) * r * 0.86
            for dx in range(-3, 4):
                for dy in range(-3, 4):
                    if dx * dx + dy * dy < 8:
                        px[int(cx + dx), int(cy + dy)] = CASCA[2] if dx + dy < 1 else CASCA[1]
            px[int(cx), int(cy)] = px[int(cx) + 1, int(cy)] = cor("#3a2430")
    if etapa == 4:
        for i in range(9):
            a = i * 0.7
            x, y = int(39.5 + math.cos(a) * 27), int(35 + math.sin(a) * 23)
            for dx, dy in ((0, 0), (1, 0), (0, 1)):
                px[x + dx, y + dy] = cor("#8e5a41")
    return im


def copo(etapa):
    """0 vazio, 1 com água, 2 suco pronto."""
    im, px = nova(36, 56)
    vidro = cor("#e4f2fa")
    for y in range(14, 53):
        l = 13 - (y - 14) // 10
        for x in range(18 - l, 18 + l):
            px[x, y] = vidro
            if etapa and y > 20 and 18 - l < x < 17 + l:
                px[x, y] = (AGUA[2] if x < 20 else AGUA[1]) if etapa == 1 else (CASCA[2] if x < 20 else CASCA[1])
    im = contorna(im)
    px = im.load()
    for y in range(17, 48):
        px[9, y] = cor("#ffffff")
    if etapa == 2:
        for i, (x, y) in enumerate(((14, 28), (21, 33), (17, 41), (23, 24), (12, 36), (20, 46))):
            px[x, y] = px[x, y + 1] = cor("#3a2430")
        for y in range(2, 22):                         # canudo
            x = 24 + (21 - y) // 4
            px[x, y] = px[x + 1, y] = cor("#e63f38") if y // 3 % 2 else cor("#ffffff")
        for y in range(8, 20):                         # rodela na borda
            for x in range(2, 14):
                d = math.hypot(x - 7.5, y - 14)
                if d < 5.6:
                    px[x, y] = K if d > 4.8 else (CASCA[1] if d > 3.6 else cor("#f8a832"))
        for x, y in ((7, 13), (9, 15), (6, 15), (8, 11)):
            px[x, y] = cor("#3a2430")
    return im


def acucar():
    im, px = nova(28, 28)
    for y in range(8, 26):
        for x in range(4, 24):
            px[x, y] = cor("#f1ce8e") if x < 17 else cor("#e0b870")
    for x in range(5, 23):
        for y in range(4 + abs(x - 14) // 3, 9):
            px[x, y] = cor("#ffffff") if (x + y) % 5 else cor("#d8d0e0")
    im = contorna(im)
    px = im.load()
    for x in range(7, 21):
        for y in range(13, 20):
            px[x, y] = cor("#ffffff")
    for x in range(9, 19):
        px[x, 15] = px[x, 17] = cor("#e63f38")
    return im


def rolo():
    im, px = nova(72, 16)
    for y in range(2, 14):
        for x in range(12, 60):
            px[x, y] = cor("#f1ce8e") if y < 5 else (cor("#e0b870") if y < 10 else cor("#c78c59"))
    for y in range(5, 11):
        for x in list(range(2, 12)) + list(range(60, 70)):
            px[x, y] = cor("#c78c59") if y < 8 else cor("#a8704a")
    return contorna(im)


def colher(cheia):
    """Colher de pau, com a ponta em baixo à esquerda."""
    im, px = nova(34, 34)
    for i in range(20):
        for d in range(3):
            px[12 + i, 20 - i + d] = cor("#e0b870") if d == 0 else (cor("#c78c59") if d == 1 else cor("#a8704a"))
    tons = CHOCO if cheia else [cor("#a8704a"), cor("#c78c59"), cor("#e0b870")]
    disco(px, 9, 24, 7, 7, tons, 34, 34)
    return contorna(im)


def maracuja_inteiro():
    im, px = nova(30, 34)
    for y in range(34):
        for x in range(30):
            if math.hypot((x - 14.5) / 13, (y - 18.5) / 14) <= 1:
                px[x, y] = gomo(x, y, 14.5, 18, 13, 14)
    for y in range(1, 6):
        px[15, y] = px[16, y] = OLIVA[1]
    return contorna(im)


def maracuja_meio():
    im, px = nova(28, 28)
    for y in range(28):
        for x in range(28):
            d = math.hypot((x - 13.5) / 12.5, (y - 13.5) / 12.5)
            if d <= 1:
                px[x, y] = CASCA[1] if d > 0.88 else (cor("#fffbe0") if d > 0.7 else (SUCO[1] if (x * 5 + y * 3) % 7 else SUCO[2]))
    for i in range(9):
        a, r = i * 2.4, 2 + (i * 5) % 6
        x, y = int(13.5 + math.cos(a) * r), int(13.5 + math.sin(a) * r)
        px[x, y] = px[x, y + 1] = SEMENTE[0]
    return contorna(im)


# ------------------------------------------------------------------ chave
def chave(parte):
    """Chave dourada 66x28 partida em três: 0 argola, 1 haste, 2 dentes. As partes se encaixam."""
    W, H = 66, 28
    im, px = nova(W, H)
    claro, medio, escuro = cor("#fff0a0"), cor("#f8d239"), cor("#d99a2b")
    for y in range(H):
        for x in range(W):
            d = math.hypot(x - 13.5, y - 13.5)
            argola = 6 < d < 12
            haste = 24 <= x <= 61 and 11 <= y <= 16
            anel = x in (27, 28, 29, 43, 44) and 9 <= y <= 18
            dentes = (48 <= x <= 52 and 16 <= y <= 23) or (56 <= x <= 61 and 16 <= y <= 25)
            if argola or haste or anel or dentes:
                px[x, y] = claro if (y < 13 and haste) or (argola and x + y < 20) else (escuro if y > 15 or (argola and x + y > 34) else medio)
    im = contorna(im, cor("#7a4a3a"))
    corte1 = lambda y: 25 + [0, 1, 2, 1, 0, -1][y // 2 % 6]
    corte2 = lambda y: 45 + [0, -1, 0, 1, 2, 1][y // 2 % 6]
    px = im.load()
    for y in range(H):
        for x in range(W):
            onde = 0 if x < corte1(y) else (1 if x < corte2(y) else 2)
            if onde != parte:
                px[x, y] = (0, 0, 0, 0)
    return im


def salva(pasta, nome, quadros):
    folha_s(nome, quadros, pasta)


if __name__ == "__main__":
    pessoas()
    tiles_maracuja()
    salva("pomar", "frutas", [frutas()])
    salva("pomar", "retorcida", [retorcida()])
    salva("pomar", "gigante", [gigante(0), gigante(1), gigante(2)])
    salva("pomar", "geiser", [geiser(0), geiser(1), geiser(2)])
    salva("pomar", "forno", [forno(0), forno(1), forno(2)])
    salva("pomar", "mesa_piquenique", [mesa()])
    salva("pomar", "fonte", [fonte(0), fonte(1), fonte(2)])
    salva("pomar", "flor", [flor_grande()])
    salva("pomar", "arbusto", [arbusto()])
    salva("pomar", "abelha", [abelha(0), abelha(1)])
    trufa = ([".KKKK.", "KCCcCK", "KCcCCK", "KZCCZK", "KZZZZK", ".KKKK."], {"K": "#3a3a50", "C": "#6b3b2c", "c": "#a8705a", "Z": "#f8d239"})
    salva("pomar", "barraca_trufas", [g.barraca(("#f8d239", "#d99a2b"), ("#9c5fb5", "#74408c"),
                                                [(7, *trufa), (14, *trufa), (28, *trufa), (35, *trufa)], neve=False)])
    for nome, im in (("maracuja", item_maracuja()), ("massa", item_massa()), ("cobertura", item_cobertura()), ("agua", item_agua())):
        salva("itens", nome, [im])
    salva("itens", "pizza", [pizza(i) for i in range(5)])
    salva("itens", "copo", [copo(i) for i in range(3)])
    salva("itens", "acucar", [acucar()])
    salva("itens", "rolo", [rolo()])
    salva("itens", "colher", [colher(False), colher(True)])
    salva("itens", "maracuja_inteiro", [maracuja_inteiro()])
    salva("itens", "maracuja_meio", [maracuja_meio()])
    salva("itens", "chave", [chave(i) for i in range(3)])
    print("Arte do pomar gerada")
