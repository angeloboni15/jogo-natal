"""Arte da Etapa 5 (Academia e caverna), tabela da cifra, ícones do app e versão leve das imagens do final.

Uso:  python arte-base/arte_academia.py
Saída: assets/academia/, sprites do Professor e dos alunos, assets/ui/cifra.png, assets/icones/ e assets/final/jogo/
"""
import glob
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

import gerar_arte as g
from gerar_arte import ACESA, K, NEVE, cor, contorna, folha_s

PAU = [cor(c) for c in ("#3f2624", "#5c382e", "#7a4c38", "#9a6446")]
VERDE = [cor(c) for c in ("#22403c", "#2c524a", "#386458")]
LIVROS = [cor(c) for c in ("#9c3a3e", "#3f6f8c", "#4f7a52", "#b5854a", "#6b4a7a", "#c9b48a", "#7a3a52", "#35506b")]
PEDRA = [cor(c) for c in ("#2c2438", "#3d3249", "#51445c", "#6a5a72", "#8a7688")]
L, A = 416, 272


def nova(l, a):
    im = Image.new("RGBA", (l, a))
    return im, im.load()


def ret(px, x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            px[x, y] = c


# ------------------------------------------------------------------ sala
def sala():
    im, px = nova(L, A)
    for y in range(A):                                  # piso de tábuas compridas, de pé
        for x in range(L):
            tabua = x // 13
            emenda = (y + tabua * 59) % 118 == 0
            tom = cor(("#8a5840", "#93604a", "#835239")[(tabua * 7 + (y + tabua * 59) // 118 * 5) % 3])
            px[x, y] = cor("#6b4232") if x % 13 == 0 or emenda else (cor("#9d6a50") if x % 13 == 1 else tom)
    for y in range(88):                                 # parede verde com lambri de madeira
        for x in range(L):
            if y < 50:
                px[x, y] = VERDE[2] if (x // 2 + y // 2) % 9 == 0 else VERDE[1]
            else:
                px[x, y] = PAU[0] if x % 26 in (0, 25) or y in (50, 54, 84) else (PAU[2] if x % 26 in (3, 22) or y in (51, 52, 58, 80) else PAU[1])
    ret(px, 0, 0, L - 1, 3, PAU[0])
    ret(px, 0, 86, L - 1, 88, K)
    for x0 in (90, 258):                                # janelas altas, em arco, com luz de inverno
        for y in range(8, 78):
            for x in range(x0, x0 + 29):
                arco = y >= 22 or math.hypot(x - x0 - 14, y - 22) <= 14.4
                if not arco:
                    continue
                borda = x - x0 in (0, 1, 27, 28) or y > 75 or (y < 22 and math.hypot(x - x0 - 14, y - 22) > 12.3)
                grade = x - x0 == 14 or y in (34, 54)
                px[x, y] = PAU[0] if borda else (PAU[2] if grade else (cor("#cfe0f4") if y < 60 else NEVE["luz"]))
        for i in range(16):
            px[x0 + 4 + (i * 11) % 21, 24 + (i * 17) % 34] = cor("#ffffff")
    for x0 in (90, 258):                                # claridade da janela no chão
        for y in range(90, 170):
            for x in range(x0 - 8 + (y - 90) // 3, x0 + 30 + (y - 90) // 2):
                if x < L:
                    c = px[x, y]
                    px[x, y] = tuple(min(255, int(v * 1.16 + 8)) for v in c[:3]) + (255,)
    # quadro-negro
    ret(px, 298, 14, 396, 70, K)
    ret(px, 300, 16, 394, 68, PAU[3])
    ret(px, 304, 20, 390, 63, cor("#24403a"))
    for i, (y, l) in enumerate(((28, 60), (35, 70), (42, 46), (52, 64))):    # versos a giz
        for x in range(310, 310 + l):
            if (x * 7 + i * 13) % 11 > 2:
                px[x, y + (x * 3 + i) % 2] = cor("#c6d6cc")
    ret(px, 320, 64, 336, 65, cor("#ffffff"))
    # passagem escura atrás da estante secreta
    for y in range(26, 88):
        for x in range(194, 249):
            if y > 44 or math.hypot((x - 221) / 27, (y - 46) / 19) <= 1:
                px[x, y] = cor("#14101c") if y < 70 else cor("#241a2c")
    for i, y in enumerate((74, 79, 84)):
        ret(px, 200 - i * 2, y, 242 + i * 2, y + 1, PEDRA[2 + (i > 0)])
    # tapete comprido
    for y in range(150, 262):
        for x in range(8, 66):
            b = x in (8, 9, 64, 65) or y in (150, 151, 260, 261)
            f = x in (13, 60) or y in (155, 256)
            px[x, y] = cor("#f2b22b") if f else (cor("#5c1f2c") if b else cor("#7a2c3a"))
    for y in range(88, A):                              # paredes laterais, com a porta no oeste
        for x in list(range(0, 8)) + list(range(L - 8, L)):
            porta = x < 8 and 176 <= y <= 224
            px[x, y] = cor("#dfe8f8") if porta else (K if x in (7, L - 8) else PAU[1 + x % 2])
    ret(px, 0, A - 8, L - 1, A - 1, PAU[1])
    ret(px, 0, A - 8, L - 1, A - 8, K)
    im.save(g.caminho("assets", "academia", "sala.png"))


def estante(semente, brilho=False):
    im, px = nova(60, 70)
    ret(px, 1, 1, 58, 68, PAU[2])
    ret(px, 1, 1, 58, 5, PAU[3])
    ret(px, 4, 8, 55, 64, PAU[0])
    r = random.Random(semente)
    for f in range(4):
        base = 20 + f * 14
        x = 5
        while x < 53:
            l, a = r.choice((2, 3, 3, 4)), r.randint(7, 11)
            if x + l > 54:
                break
            c = r.choice(LIVROS)
            if r.random() > 0.08:
                ret(px, x, base - a, x + l - 1, base, c)
                px[x, base - a + 2] = tuple(min(255, v + 46) for v in c[:3]) + (255,)
            x += l + (r.random() > 0.86)
        ret(px, 4, base + 1, 55, base + 2, PAU[3])
    if brilho:                                          # o livro "Carpe Diem"
        ret(px, 30, 36, 34, 48, cor("#f8d239"))
        ret(px, 31, 37, 31, 47, cor("#fff0a0"))
        ret(px, 31, 41, 33, 41, cor("#9c3a3e"))
    return contorna(im)


def mesa_professor():
    im, px = nova(64, 42)
    ret(px, 2, 12, 61, 20, PAU[3])
    ret(px, 2, 12, 61, 13, cor("#b97e58"))
    ret(px, 4, 21, 59, 39, PAU[2])
    for x0 in (6, 42):
        ret(px, x0, 23, x0 + 15, 37, PAU[1])
        ret(px, x0 + 2, 25, x0 + 13, 35, PAU[2])
    im = contorna(im)
    px = im.load()
    for x0, y0, l, c in ((8, 7, 13, 0), (9, 4, 11, 3)):  # livros empilhados
        ret(px, x0, y0, x0 + l, y0 + 2, LIVROS[c])
        ret(px, x0, y0 + 3, x0 + l, y0 + 3, K)
    ret(px, 46, 6, 51, 12, cor("#c8404a"))              # maçã
    px[48, 4] = px[49, 5] = PAU[1]
    px[47, 7] = cor("#ffb0a0")
    ret(px, 26, 13, 38, 17, cor("#fff6dc"))
    ret(px, 28, 15, 36, 15, cor("#b4a48c"))
    return im


def carteira():
    im, px = nova(34, 26)
    ret(px, 2, 4, 31, 11, PAU[3])
    ret(px, 2, 4, 31, 5, cor("#b97e58"))
    ret(px, 2, 12, 31, 15, PAU[2])
    for x in (4, 27):
        ret(px, x, 16, x + 2, 23, PAU[1])
    im = contorna(im)
    px = im.load()
    ret(px, 8, 6, 17, 9, cor("#fff6dc"))
    ret(px, 10, 7, 15, 7, cor("#b4a48c"))
    ret(px, 24, 6, 25, 9, cor("#35506b"))
    return im


def globo():
    im, px = nova(22, 34)
    for y in range(34):
        for x in range(22):
            d = math.hypot(x - 10.5, y - 11)
            if d < 8.6:
                terra = math.sin(x * 0.7 + y * 0.5) + math.sin(y * 0.9 - x * 0.2) > 0.4
                px[x, y] = cor("#6fa060") if terra else (cor("#5a94b8") if x + y < 22 else cor("#406f96"))
            elif 9.2 < d < 10.6 and x > 8:
                px[x, y] = cor("#d99a2b")
    ret(px, 9, 21, 12, 29, PAU[2])
    ret(px, 5, 30, 16, 32, PAU[3])
    return contorna(im)


# ------------------------------------------------------------------ caverna
def caverna():
    W, H = 288, 208
    im, px = nova(W, H)
    r = random.Random(4)
    for y in range(H):
        for x in range(W):
            borda = 1 + 0.05 * math.sin(x / 9) + 0.04 * math.sin(y / 7 + x / 21)
            d = math.hypot((x - 144) / (128 * borda), (y - 124) / (74 * borda))
            if d <= 1:                                  # chão
                px[x, y] = PEDRA[3] if (x // 3 * 7 + y // 2 * 11) % 23 == 0 else (PEDRA[2] if d < 0.92 else PEDRA[1])
            else:
                k = (x // 7 * 13 + y // 5 * 29 + (x // 7) * (y // 5)) % 7
                px[x, y] = PEDRA[0] if d > 1.28 else (PEDRA[1] if k < 5 else PEDRA[2])
                if 1 < d < 1.035:
                    px[x, y] = cor("#1c1626")
    for y in range(12, 62):                             # parede lisa, onde o texto aparece
        for x in range(64, 226):
            if math.hypot((x - 144) / 82, (y - 40) / 27) <= 1:
                px[x, y] = PEDRA[3] if (x * 5 + y * 3) % 29 else PEDRA[4]
    for _ in range(26):                                 # estalactites
        x, a = r.randint(4, W - 8), r.randint(6, 20)
        for y in range(a):
            for d in range(max(1, (a - y) // 4)):
                px[min(W - 1, x + d), y] = PEDRA[3] if d == 0 else PEDRA[2]
    for y in range(190, H):                             # saída
        for x in range(126, 162):
            px[x, y] = cor("#e8c88a") if 129 <= x <= 158 else K
    im.save(g.caminho("assets", "academia", "caverna.png"))


def vela(estado):
    """0 apagada, 1 e 2 acesas."""
    im, px = nova(12, 24)
    ret(px, 3, 12, 8, 21, cor("#f4ead0"))
    ret(px, 7, 12, 8, 21, cor("#d8c8a0"))
    px[3, 15] = px[4, 11] = px[6, 14] = cor("#ffffff")
    ret(px, 1, 20, 10, 22, cor("#d8c8a0"))
    px[5, 10] = px[5, 11] = K
    im = contorna(im)
    if estado:
        px = im.load()
        for y, (a, b) in enumerate(((5, 5), (5, 6), (4, 6), (4, 7), (3, 7), (4, 7), (5, 6))):
            for x in range(a, b + 1):
                xx = x + (1 if estado == 2 and y < 3 else 0) - (1 if estado == 1 and y < 2 else 0)
                px[xx, 3 + y] = ACESA if 2 < y and a < x < b + 1 else (cor("#f8d239") if y > 1 else cor("#f8a832"))
    return im


def chama():
    im, px = nova(12, 16)
    for y, (a, b) in enumerate(((5, 5), (5, 6), (4, 6), (4, 7), (3, 7), (3, 8), (2, 9), (2, 9), (2, 9), (3, 8), (4, 7))):
        for x in range(a, b + 1):
            px[x, 2 + y] = ACESA if y > 4 and a + 1 < x < b - 1 else (cor("#f8d239") if y > 2 and a < x < b else cor("#f8a832"))
    return im


def pedestal(rasgado=False):
    im, px = nova(40, 40)
    ret(px, 10, 20, 29, 36, PEDRA[3])
    ret(px, 24, 20, 29, 36, PEDRA[2])
    ret(px, 6, 16, 33, 20, PEDRA[4])
    ret(px, 6, 35, 33, 38, PEDRA[3])
    im = contorna(im)
    px = im.load()
    for x in range(5, 35):                              # livro aberto
        alto = 8 + int(abs(x - 19.5) / 6)
        if rasgado:                                     # só a capa e uns restinhos de página
            ret(px, x, 14, x, 16, LIVROS[0])
            if x % 5 == 0:
                px[x, 13] = cor("#fff6dc")
            continue
        ret(px, x, alto, x, 15, cor("#fff6dc") if abs(x - 19.5) > 1 else cor("#c9b48a"))
        px[x, 16] = LIVROS[0]
        if x % 3 and abs(x - 19.5) > 3:
            px[x, alto + 2] = px[x, alto + 4] = cor("#b4a48c")
    return im


# ------------------------------------------------------------------ gente
g.TOPOS["onda"] = ["................", "....kkkkkkk.....", "..kk8888888kk...", ".k888899888899k.", ".k899999999999k.", "k99990999990999K", "K99900099900099K"]


def pessoas():
    uni = {"1": "#35506b", "2": "#283d55", "4": "#9c3a3e", "5": "#f2b22b", "6": "#565972", "7": "#46465e"}
    cab = lambda a, b, c: {"8": a, "9": b, "0": c}
    folha_s("professor", g.pessoa("onda", {"1": "#9a6446", "2": "#7a4c38", "4": "#4f7a52", "5": "#386458", "6": "#5c382e", "7": "#3f2624", **cab("#d8d0e0", "#bdb4c8", "#948ba3")}))
    folha_s("aluno1", g.pessoa("curto", {**uni, **cab("#f1ce8e", "#dba958", "#b5804a")}))
    folha_s("aluno2", g.pessoa("curto", {**uni, **cab("#6c6e85", "#555157", "#46434f"), "S": "#b5775a", "s": "#96593f", "B": "#b85a4c"}, oculos=True))
    folha_s("aluno3", g.pessoa("coque", {**uni, **cab("#ba8d5e", "#8d6a4c", "#6f4f43")}))
    folha_s("aluno4", g.pessoa("onda", {**uni, **cab("#f2a05a", "#d0743c", "#a5532f")}, longo=True))


# ------------------------------------------------------------------ cifra Pigpen
def fonte(tam):
    for nome in ("arialbd.ttf", "DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(nome, tam)
        except OSError:
            continue
    return ImageFont.load_default()


def simbolo(d, x, y, t, letra):
    """Desenha o símbolo Pigpen da letra num quadrado de lado t."""
    n = ord(letra) - 65
    tinta, grosso = "#3a3a50", max(4, t // 10)
    m = t // 2
    if n < 18:                                          # jogo da velha, sem e com ponto
        c, l = (n % 9) % 3, (n % 9) // 3
        if l > 0:
            d.line((x, y, x + t, y), fill=tinta, width=grosso)
        if l < 2:
            d.line((x, y + t, x + t, y + t), fill=tinta, width=grosso)
        if c > 0:
            d.line((x, y, x, y + t), fill=tinta, width=grosso)
        if c < 2:
            d.line((x + t, y, x + t, y + t), fill=tinta, width=grosso)
        ponto = n >= 9
        cx, cy = x + m, y + m
    else:                                               # X, sem e com ponto: S em cima, T esquerda, U direita, V embaixo
        k = (n - 18) % 4
        pontas = [((0, 0), (m, t), (t, 0)), ((0, 0), (t, m), (0, t)), ((t, 0), (0, m), (t, t)), ((0, t), (m, 0), (t, t))][k]
        d.line([(x + a, y + b) for a, b in pontas], fill=tinta, width=grosso, joint="curve")
        ponto = n >= 22
        cx, cy = [(x + m, y + t // 4), (x + t // 4, y + m), (x + 3 * t // 4, y + m), (x + m, y + 3 * t // 4)][k]
    if ponto:
        r = max(5, t // 9)
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill="#ba2d2f")


def cifra():
    cel, alt, t = 130, 190, 66
    im = Image.new("RGB", (cel * 9, alt * 3), "#fff6dc")
    d = ImageDraw.Draw(im)
    f = fonte(52)
    for i in range(26):
        c, l = i % 9, i // 9
        x0 = c * cel + (cel // 2 if l == 2 else 0)
        simbolo(d, x0 + (cel - t) // 2, l * alt + 24, t, chr(65 + i))
        d.text((x0 + cel // 2, l * alt + 138), chr(65 + i), fill="#3a3a50", font=f, anchor="mm")
    im.save(g.caminho("assets", "ui", "cifra.png"), optimize=True)


# ------------------------------------------------------------------ ícones e imagens do final
def icones():
    """Ícone do app: o rosto dela com as luzinhas, sobre o azul da noite."""
    ela = Image.open(g.caminho("assets", "sprites", "protagonista.png")).convert("RGBA").crop((0, 0, 16, 20))
    for tam, nome in ((192, "icone-192"), (512, "icone-512")):
        e = tam // 32                                   # o rosto ocupa a zona segura dos ícones redondos
        im = Image.new("RGBA", (tam, tam), cor("#2d3166"))
        px = im.load()
        for i in range(40):
            x, y = (i * 97) % 32, (i * 53) % 32
            for a in range(max(1, e // 2)):
                for b in range(max(1, e // 2)):
                    px[x * e + a, y * e + b] = cor("#ffffff")
        chao = ImageDraw.Draw(im)
        chao.rectangle((0, tam - e * 7, tam, tam), fill=cor("#eef3fb"))
        im.alpha_composite(ela.resize((16 * e, 20 * e), Image.NEAREST), (8 * e, 6 * e))
        im.convert("RGB").save(g.caminho("assets", "icones", nome + ".png"), optimize=True)


def imagens_finais():
    for f in sorted(glob.glob(os.path.join(g.RAIZ, "assets", "final", "*.jpg")) + glob.glob(os.path.join(g.RAIZ, "assets", "final", "*.png"))):
        nome = os.path.splitext(os.path.basename(f))[0]
        im = Image.open(f).convert("RGB").resize((1366, 762), Image.LANCZOS)
        if nome == "final-casa":                        # tira a chave da mesa: no jogo é ela quem monta
            x0, y0, x1, y1 = 492, 604, 676, 716
            remendo = im.crop((x0 - 186, y0, x1 - 186, y1))
            mascara = Image.new("L", remendo.size, 0)
            ImageDraw.Draw(mascara).rectangle((12, 8, remendo.width - 12, remendo.height - 8), fill=255)
            im.paste(remendo, (x0, y0), mascara.filter(ImageFilter.GaussianBlur(5)))
        im.save(g.caminho("assets", "final", "jogo", nome + ".jpg"), quality=86, optimize=True, progressive=True)


if __name__ == "__main__":
    sala()
    caverna()
    folha_s("estantes", [estante(1), estante(2), estante(7, True)], "academia")
    for nome, quadros in (("mesa_professor", [mesa_professor()]), ("carteira", [carteira()]), ("globo", [globo()]),
                          ("vela", [vela(0), vela(1), vela(2)]), ("pedestal", [pedestal(), pedestal(True)]), ("chama", [chama()])):
        folha_s(nome, quadros, "academia")
    pessoas()
    cifra()
    icones()
    imagens_finais()
    print("Arte da academia gerada")
