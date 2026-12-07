"""Arte da Etapa 4 (Mundo do Cinema) e versão leve das 7 imagens do trailer.

Uso:  python arte-base/arte_estudio.py
Saída: assets/estudio/, os sprites da equipe e assets/trailer/jogo/
Clima: estúdio de madeira, inspirado na imagem da Rayh na cadeira de direção.
"""
import glob
import math
import os

from PIL import Image

import gerar_arte as g
from gerar_arte import ACESA, K, LUZES, NEVE, VERDES, cor, contorna, folha_s

TORA = [cor(c) for c in ("#4c2a26", "#6b3a2e", "#83493a", "#9c5e48")]
PISO = [cor(c) for c in ("#8a5540", "#a56a4c", "#b07553", "#ba805c")]
FERRO = [cor(c) for c in ("#2c2a3c", "#46465e", "#565972", "#6c6e85")]
PAPELAO = [cor(c) for c in ("#a8764a", "#c99a68", "#e0b888")]
W, H = 512, 320


def nova(l, a):
    im = Image.new("RGBA", (l, a))
    return im, im.load()


def ret(px, x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            px[x, y] = c


# ------------------------------------------------------------------ sala
def fundo():
    im, px = nova(W, H)
    for y in range(H):                                  # piso de tábuas
        for x in range(W):
            fila = y // 12
            emenda = (x + fila * 67) % 150 == 0
            tom = 1 + (fila * 7 + (x + fila * 67) // 150 * 5) % 3
            px[x, y] = PISO[0] if y % 12 == 0 or emenda else PISO[tom]
            if 64 <= y < 72:
                px[x, y] = PISO[0]
    for y in range(64):                                 # parede de toras
        for x in range(W):
            k = y % 11
            px[x, y] = TORA[0] if k == 10 else (TORA[3] if k in (1, 2) else (TORA[2] if k < 6 else TORA[1]))
            if (x * 7 + y // 11 * 53) % 97 < 2 and k in (4, 5, 6):
                px[x, y] = TORA[0]
    for x0 in (0, 124, 376, 500):                       # vigas
        ret(px, x0, 0, x0 + 11, 66, TORA[1])
        ret(px, x0 + 2, 0, x0 + 4, 66, TORA[3])
        ret(px, x0, 0, x0, 66, K)
        ret(px, x0 + 11, 0, x0 + 11, 66, K)
    ret(px, 0, 64, W - 1, 65, K)
    for x0 in (52, 424):                                # janelas com a noite nevada
        ret(px, x0, 12, x0 + 47, 46, K)
        ret(px, x0 + 1, 13, x0 + 46, 45, cor("#b5754d"))
        ret(px, x0 + 4, 16, x0 + 43, 42, cor("#2d3a66"))
        for i in range(26):
            px[x0 + 5 + (i * 17) % 38, 17 + (i * 11) % 24] = NEVE["luz"]
        ret(px, x0 + 4, 38, x0 + 43, 42, NEVE["b"])
        ret(px, x0 + 23, 16, x0 + 24, 42, cor("#b5754d"))
        ret(px, x0 + 4, 28, x0 + 43, 29, cor("#b5754d"))
    # telão pintado do cenário falso
    ret(px, 160, 4, 352, 92, K)
    ret(px, 162, 6, 350, 90, cor("#e0b870"))
    for y in range(9, 88):
        for x in range(165, 348):
            t = (y - 9) / 79
            c = cor("#28315e") if t < 0.3 else (cor("#38447a") if t < 0.55 else cor("#56639c"))
            serra = 52 + 12 * math.sin(x / 19) + 5 * math.sin(x / 7)
            colina = 70 + 6 * math.sin(x / 26 + 1)
            if y > serra:
                c = cor("#7f8fc4") if y > serra + 5 else NEVE["b"]
            if y > colina:
                c = NEVE["a"] if y < colina + 5 else NEVE["sombra"]
            if math.hypot(x - 312, y - 25) < 9:
                c = cor("#fff0c0")
            px[x, y] = c
    for i in range(30):
        px[168 + (i * 41) % 174, 12 + (i * 13) % 34] = cor("#ffffff")
    # neve falsa do palco
    for y in range(82, 160):
        for x in range(130, 384):
            borda = 1 + 0.05 * math.sin(x / 6) + 0.04 * math.sin(x / 2.7 + y / 4)
            d = math.hypot((x - 256) / (118 * borda), (y - 116) / (34 * borda))
            if d <= 1:
                px[x, y] = NEVE["sombra"] if d > 0.93 else (NEVE["b"] if (x * 3 + y * 7) % 13 < 2 else NEVE["a"])
    # tapete da direção
    for y in range(206, 256):
        for x in range(206, 330):
            d = math.hypot((x - 268) / 60, (y - 231) / 23)
            if d <= 1:
                px[x, y] = cor("#f2b22b") if 0.8 < d < 0.88 else (cor("#a83038") if d > 0.95 else cor("#c8404a"))
    # cabos no chão
    for (x0, y0), (x1, y1), curva, c in (((196, 190), (408, 150), 34, FERRO[0]), ((320, 188), (420, 160), 22, FERRO[0]),
                                          ((132, 134), (30, 262), 40, FERRO[1]), ((386, 136), (484, 250), 30, FERRO[0])):
        for i in range(400):
            t = i / 399
            x = x0 + (x1 - x0) * t + 7 * math.sin(t * 13)
            y = y0 + (y1 - y0) * t + curva * math.sin(t * math.pi)
            px[int(x), int(y)] = px[int(x), int(y) + 1] = c
    for x0, y0, c in ((224, 172, "#e63f38"), (288, 172, "#5ec8fc"), (150, 222, "#f8d239"), (380, 226, "#62d84e")):   # marcas de fita
        for i in range(-4, 5):
            for d in (0, 1):
                px[x0 + i + d, y0 + i // 2] = px[x0 + i + d, y0 - i // 2] = cor(c)
    # paredes laterais e de baixo, com o vão da porta
    for y in range(64, H):
        for x in list(range(0, 8)) + list(range(W - 8, W)):
            px[x, y] = K if x in (7, W - 8) else TORA[2 if x % 4 else 1]
    for x in range(W):
        for y in range(H - 10, H):
            if 236 <= x < 276:
                px[x, y] = cor("#dfe8f8") if 238 <= x < 274 else K
            else:
                px[x, y] = K if y == H - 10 else TORA[2 if y % 4 else 1]
    im.save(g.caminho("assets", "estudio", "fundo.png"))


# ------------------------------------------------------------------ equipamentos
def refletor():
    im, px = nova(30, 60)
    for i in range(18):
        for x in (14 - i // 2, 15 + i // 2):
            px[x, 40 + i] = FERRO[2]
    for y in range(20, 56):
        px[14, y], px[15, y] = FERRO[3], FERRO[1]
    ret(px, 4, 4, 25, 21, FERRO[1])
    ret(px, 4, 4, 25, 6, FERRO[3])
    for y in range(6, 21):
        for x in range(6, 24):
            d = math.hypot((x - 14.5) / 8.5, (y - 13) / 7)
            if d <= 1:
                px[x, y] = cor("#fffbe0") if d < 0.5 else (cor("#ffe27a") if d < 0.85 else cor("#f2b22b"))
    for x in (1, 2, 27, 28):                            # abas
        ret(px, x, 3, x, 22, FERRO[2])
    return contorna(im)


def camera(quadro):
    """Câmera de cinema no tripé, apontada para o palco (vista de trás)."""
    im, px = nova(34, 52)
    for i in range(20):
        for x in (16 - i // 2, 17 + i // 2):
            px[x, 30 + i] = FERRO[2]
            px[x + 1, 30 + i] = FERRO[1]
    ret(px, 16, 26, 17, 48, FERRO[3])
    for cx in (9, 22):                                  # rolos de filme
        for y in range(0, 16):
            for x in range(cx - 8, cx + 9):
                d = math.hypot(x - cx, y - 8)
                if d <= 6.6 and 0 <= x < 34:
                    px[x, y + 1] = FERRO[3] if d > 5.2 else (FERRO[0] if d < 1.6 or int(math.atan2(y - 8, x - cx) * 3 + quadro * 1.5) % 3 == 0 else FERRO[2])
    ret(px, 5, 15, 28, 28, FERRO[1])
    ret(px, 5, 15, 28, 17, FERRO[3])
    ret(px, 9, 19, 19, 25, cor("#5ec8fc"))
    ret(px, 10, 22, 18, 25, NEVE["a"])
    ret(px, 22, 19, 25, 21, cor("#fc5c46") if quadro else cor("#7a2c30"))
    ret(px, 22, 23, 25, 25, FERRO[2])
    return contorna(im)


def cadeira():
    """Cadeira de direção, de frente, com uma estrela no encosto."""
    im, px = nova(30, 38)
    pau, pau2 = cor("#e0b870"), cor("#b5754d")
    for x in (4, 5, 24, 25):
        ret(px, x, 3, x, 26, pau if x in (4, 24) else pau2)
    ret(px, 6, 4, 23, 13, FERRO[1])
    ret(px, 6, 4, 23, 5, FERRO[2])
    for dx, dy in ((0, -3), (0, -2), (-1, -1), (0, -1), (1, -1), (-3, 0), (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0), (3, 0), (-1, 1), (0, 1), (1, 1), (-2, 2), (2, 2)):
        px[14 + dx, 9 + dy] = cor("#f8d239")
    ret(px, 2, 17, 27, 19, pau)
    ret(px, 6, 20, 23, 25, FERRO[1])
    ret(px, 6, 20, 23, 21, FERRO[3])
    for i in range(12):
        for d in (0, 1):
            px[5 + int(i * 1.6) + d, 25 + i] = pau2
            px[24 - int(i * 1.6) - d, 25 + i] = pau
    return contorna(im)


def claquete_pe():
    im, px = nova(38, 40)
    for i in range(14):
        px[9 - i // 3, 25 + i] = px[28 + i // 3, 25 + i] = cor("#b5754d")
        px[10 - i // 3, 25 + i] = px[29 + i // 3, 25 + i] = cor("#8e5a41")
    ret(px, 4, 12, 33, 29, FERRO[0])
    for x in range(4, 34):
        for y in range(8, 12):
            px[x, y] = cor("#ffffff") if (x + y) // 4 % 2 else FERRO[0]
        yy = 5 - (x - 4) // 7
        for y in range(yy, yy + 4):
            if y >= 1:
                px[x, y] = cor("#ffffff") if (x - y) // 4 % 2 else FERRO[0]
    for y in (16, 21, 26):
        ret(px, 7, y, 30, y, cor("#d8d0e0"))
    return contorna(im)


def ilha(quadro):
    """Ilha de edição: mesa com dois monitores."""
    im, px = nova(72, 48)
    ret(px, 2, 26, 69, 32, cor("#e0b870"))
    ret(px, 2, 31, 69, 33, cor("#b5754d"))
    for x in (5, 62):
        ret(px, x, 34, x + 4, 45, cor("#8e5a41"))
    ret(px, 20, 34, 50, 43, cor("#a56a4c"))
    im = contorna(im)
    px = im.load()
    for n, x0 in enumerate((6, 38)):
        ret(px, x0 - 1, 2, x0 + 28, 23, K)
        ret(px, x0, 3, x0 + 27, 22, FERRO[1])
        ret(px, x0 + 2, 5, x0 + 25, 20, cor("#28315e") if n == 0 else cor("#2c2a3c"))
        ret(px, x0 + 11, 23, x0 + 16, 26, FERRO[2])
        if n == 0:                                      # cena na tela
            ret(px, x0 + 2, 16, x0 + 25, 20, NEVE["a"])
            for i in range(6):
                px[x0 + 4 + (i * 7 + quadro * 2) % 20, 6 + (i * 3 + quadro * 2) % 9] = cor("#ffffff")
            for i in range(5):
                ret(px, x0 + 14 - i // 2, 9 + i, x0 + 15 + i // 2, 9 + i + 2, VERDES[2])
        else:                                           # linha do tempo
            for l, c in enumerate(("#fc5c46", "#f8d239", "#5ec8fc", "#62d84e")):
                for x in range(22):
                    if (x * 3 + l * 5) % 11 > 2:
                        px[x0 + 3 + x, 7 + l * 3] = px[x0 + 3 + x, 8 + l * 3] = cor(c)
            ret(px, x0 + 6 + quadro * 6, 5, x0 + 6 + quadro * 6, 20, cor("#ffffff"))
    ret(px, 24, 27, 44, 30, FERRO[2])                   # teclado
    for x in range(25, 44, 2):
        px[x, 28] = FERRO[3]
    ret(px, 56, 24, 61, 30, cor("#ffffff"))             # caneca
    ret(px, 57, 25, 60, 25, cor("#6b3b26"))
    return im


def arvore_papelao():
    """Árvore de Natal falsa: recorte de papelão pintado, com escora aparecendo."""
    im, px = nova(60, 84)
    for i in range(34):                                 # escora atrás
        for d in range(3):
            px[42 + i // 3 + d, 46 + i] = PAPELAO[0]
    lados = lambda y: min(25, 4 + ((y - 10) % 21) * 0.75 + (y - 10) // 21 * 4.5)
    for y in range(10, 72):
        l = lados(y)
        for x in range(60):
            d = abs(x - 28)
            if d <= l + 2:
                px[x, y] = PAPELAO[2] if d > l else (VERDES[3] if (x + y * 2) % 17 == 0 else VERDES[2])
    ret(px, 24, 72, 33, 82, PAPELAO[1])
    ret(px, 24, 72, 25, 82, PAPELAO[2])
    im = contorna(im)
    px = im.load()
    for i, (x, y) in enumerate(((28, 20), (22, 28), (34, 36), (24, 42), (38, 48), (18, 50), (30, 56), (42, 64), (15, 66), (26, 66))):
        for dx in range(-2, 3):
            for dy in range(-2, 3):
                if dx * dx + dy * dy < 6:
                    px[x + dx, y + dy] = LUZES[i % 4][0] if dx + dy < 1 else LUZES[i % 4][1]
    for y, l in enumerate(("....Y....", "...YYY...", "YYYYYYYYY", ".YYYYYYY.", "..YYYYY..", ".YY...YY.")):
        for x, c in enumerate(l):
            if c == "Y":
                px[24 + x, 3 + y] = cor("#f8d239")
    return im


def casa_papelao():
    im, px = nova(50, 46)
    for y in range(4, 22):
        l = (y - 4) * 1.35 + 1
        for x in range(50):
            if abs(x - 24.5) <= l:
                px[x, y] = NEVE["a"] if y < 8 or abs(x - 24.5) > l - 4 else cor("#e63f38")
    ret(px, 5, 22, 44, 43, cor("#f1ce8e"))
    for y in range(26, 44, 6):
        ret(px, 5, y, 44, y, cor("#e0b870"))
    ret(px, 20, 29, 29, 43, cor("#8e5a41"))
    for x0 in (9, 34):
        ret(px, x0, 27, x0 + 7, 34, cor("#ffe27a"))
        ret(px, x0 + 3, 27, x0 + 3, 34, cor("#b5754d"))
    ret(px, 42, 20, 44, 43, PAPELAO[1])                 # beirada do papelão
    return contorna(im)


def biscoitos():
    """Três bonecos de biscoito de papelão, figurantes do filme."""
    im, px = nova(48, 30)
    for n, cx in enumerate((8, 24, 40)):
        for y in range(1, 29):
            for x in range(cx - 8, cx + 8):
                cabeca = math.hypot(x - cx, y - 6) < 5
                tronco = abs(x - cx) < 4 and 9 < y < 21
                bracos = 11 < y < 16 and abs(x - cx) < 7.5
                pernas = 19 < y < 28 and 1 <= abs(x - cx + 0.5) < 5
                if cabeca or tronco or bracos or pernas:
                    px[x, y] = cor("#c78c59") if x < cx + 2 else cor("#b5754d")
    im = contorna(im)
    px = im.load()
    for n, cx in enumerate((8, 24, 40)):
        px[cx - 2, 5] = px[cx + 1, 5] = K
        for dx in (-2, -1, 0, 1):
            px[cx + dx, 8] = cor("#ffffff")
        for y in (12, 15, 18):
            px[cx - 1, y] = px[cx, y] = LUZES[(n + y) % 4][0]
        for dx in (-6, -5, 4, 5):
            px[cx + dx, 13] = cor("#ffffff")
    return im


def arara():
    """Arara de figurinos natalinos."""
    im, px = nova(56, 50)
    for x in (3, 52):
        ret(px, x, 4, x + 1, 46, FERRO[3])
    ret(px, 3, 4, 53, 5, FERRO[3])
    roupas = (("#e63f38", "#ba2d2f", "#ffffff"), ("#568d61", "#4e6e61", "#f8d239"), ("#b57bc8", "#8a559e", "#ffffff"), ("#b5754d", "#8e5a41", "#fc5c46"), ("#e8e4f0", "#c6bdd5", "#5ec8fc"))
    for i, (a, b, c) in enumerate(roupas):
        x0 = 6 + i * 9
        for y in range(8, 38):
            l = 4 + (y > 12) + (y > 28)
            for x in range(x0, min(x0 + l + 4, 52)):
                px[x, y] = cor(a) if x < x0 + 5 else cor(b)
        ret(px, x0, 34, min(x0 + 8, 51), 36, cor(c))
        ret(px, x0 + 3, 6, x0 + 4, 8, FERRO[2])
    return contorna(im)


def caixas():
    im, px = nova(44, 42)
    for x0, y0, l, a in ((3, 18, 22, 21), (24, 22, 17, 17), (8, 3, 19, 16)):
        ret(px, x0, y0, x0 + l - 1, y0 + a - 1, PAPELAO[1])
        ret(px, x0, y0, x0 + l - 1, y0 + 4, PAPELAO[2])
        ret(px, x0 + l // 2 - 1, y0, x0 + l // 2 + 1, y0 + a - 1, PAPELAO[0])
        ret(px, x0 + l - 1, y0, x0 + l - 1, y0 + a - 1, K)
        ret(px, x0, y0 + a - 1, x0 + l - 1, y0 + a - 1, K)
    for i, (x, y) in enumerate(((11, 2), (15, 1), (20, 2), (24, 3))):
        ret(px, x, y, x + 2, y + 2, LUZES[i % 4][0])
    return contorna(im)


def lanche():
    im, px = nova(52, 34)
    ret(px, 2, 8, 49, 22, cor("#ffffff"))
    for x in range(2, 50):
        for y in range(18, 23 + (x // 4) % 2):
            px[x, y] = cor("#e63f38") if x // 4 % 2 else cor("#ffffff")
    for x in (5, 43):
        ret(px, x, 24, x + 3, 31, cor("#8e5a41"))
    im = contorna(im)
    px = im.load()
    for x0, d, cores in ((6, *g.CANECA), (14, *g.PANETONE), (24, *g.BISCOITO), (30, *g.BISCOITO), (38, *g.PANETONE)):
        for y, l in enumerate(d):
            for x, c in enumerate(l):
                if c != ".":
                    px[x0 + x, 9 + y] = cor(cores[c])
    return im


# ------------------------------------------------------------------ equipe
g.TOPOS["boina"] = ["................", "......KK........", "...KKK44KKKKK...", "..K4444444444KK.", ".K444444444455K.", "K44555555555555K", "KK999999999990KK"]
g.TOPOS["fone"] = ["................", "....KKKKKKKK....", "...KqqqqqqqqK...", "..Kq88888999qK..", ".Kq8889999999qK.", ".Kq9999999999qK.", "KRR9999999999RRK"]


def equipe():
    preto = {"8": "#6c6e85", "9": "#555157", "0": "#46434f"}
    folha_s("diretor", g.pessoa("boina", {"1": "#565972", "2": "#46465e", "4": "#e63f38", "5": "#ba2d2f", "6": "#8e5a41", "7": "#46465e",
                                          "8": "#bdb4c8", "9": "#a79fb4", "0": "#857d94"}, bigode=True, oculos=True))
    folha_s("cinegrafista", g.pessoa("fone", {"1": "#f2a03d", "2": "#cc7429", "4": "#565972", "5": "#46465e", "6": "#46465e", "7": "#8e5a41", **preto,
                                              "S": "#b5775a", "s": "#96593f", "B": "#b85a4c"}))
    folha_s("editora", g.pessoa("fone", {"1": "#b57bc8", "2": "#8a559e", "4": "#5ec8fc", "5": "#406ac5", "6": "#565972", "7": "#46465e",
                                         "8": "#f2a05a", "9": "#d0743c", "0": "#a5532f"}, longo=True, oculos=True))
    folha_s("figurinista", g.pessoa("coque", {"1": "#ff9ecb", "2": "#d8629a", "4": "#f8d239", "5": "#d99a2b", "6": "#74408c", "7": "#46465e",
                                              "8": "#8d6a4c", "9": "#6f4f43", "0": "#53392f"}))


# ------------------------------------------------------------------ minigame
def claquete_base():
    im, px = nova(120, 84)
    ret(px, 2, 16, 117, 81, FERRO[0])
    ret(px, 4, 18, 115, 79, cor("#38384c"))
    for x in range(2, 118):
        for y in range(2, 16):
            px[x, y] = cor("#ffffff") if (x + y) // 12 % 2 else FERRO[0]
    for y in (38, 58):
        ret(px, 8, y, 111, y, cor("#d8d0e0"))
    ret(px, 59, 59, 59, 76, cor("#d8d0e0"))
    return contorna(im)


def claquete_braco():
    im, px = nova(120, 18)
    for x in range(2, 118):
        for y in range(2, 16):
            px[x, y] = cor("#ffffff") if (x - y) // 12 % 2 else FERRO[0]
    ret(px, 4, 6, 10, 11, cor("#f8d239"))
    return contorna(im)


def tesoura(quadro):
    """Tesoura de ponta para baixo: 0 aberta, 1 fechada."""
    im, px = nova(36, 44)
    ab = 0.3 if quadro == 0 else 0.06
    for lado in (-1, 1):
        for i in range(24):                             # lâminas
            x = 17.5 + lado * (i * ab)
            for d in range(4 - i // 8):
                px[int(x + lado * d * 0.8), 18 + i] = cor("#e8e4f0") if d < 2 else FERRO[3]
        cx = 17.5 - lado * (4 + ab * 16)
        for y in range(2, 18):
            for x in range(36):
                if 3 < math.hypot(x - cx, (y - 9)) < 6.4:
                    px[x, y] = cor("#e63f38") if x < cx else cor("#ba2d2f")
    ret(px, 16, 17, 19, 20, FERRO[2])
    return contorna(im)


def imagens_do_trailer():
    """As ilustrações originais são enormes; o jogo usa uma versão de 1366x762."""
    for f in sorted(glob.glob(os.path.join(g.RAIZ, "assets", "trailer", "*.jpg"))):
        im = Image.open(f).convert("RGB").resize((1366, 762), Image.LANCZOS)
        im.save(g.caminho("assets", "trailer", "jogo", os.path.basename(f)), quality=84, optimize=True, progressive=True)


if __name__ == "__main__":
    fundo()
    for nome, quadros in (("refletor", [refletor()]), ("camera", [camera(0), camera(1)]), ("cadeira", [cadeira()]), ("claquete_pe", [claquete_pe()]),
                          ("ilha", [ilha(0), ilha(1), ilha(2)]), ("arvore_papelao", [arvore_papelao()]), ("casa_papelao", [casa_papelao()]),
                          ("biscoitos", [biscoitos()]), ("arara", [arara()]), ("caixas", [caixas()]), ("lanche", [lanche()]),
                          ("claquete_base", [claquete_base()]), ("claquete_braco", [claquete_braco()]), ("tesoura", [tesoura(0), tesoura(1)])):
        folha_s(nome, quadros, "estudio")
    equipe()
    imagens_do_trailer()
    print("Arte do estúdio gerada")
