"""Gera a arte do jogo no estilo LimeZu (contorno azulado, sombras suaves).

Uso:  python arte-base/gerar_arte.py
Saída:
  assets/tiles/inverno/   Serene Village com grama -> neve e neve nos telhados
  assets/sprites/         protagonista (4 direções x 3 quadros) e cachorros (2 quadros)
  assets/natal/           árvore da praça, luzinhas, guirlanda, presentes, poste

As grades originais (sprites.json / personagens.py) continuam guardadas como referência.
Cada letra de uma grade é uma cor da paleta PAL.
"""
import math
import os

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def cor(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def caminho(*p):
    c = os.path.join(RAIZ, *p)
    os.makedirs(os.path.dirname(c), exist_ok=True)
    return c


# ------------------------------------------------------------------ paleta
PAL = {k: (None if v is None else cor(v)) for k, v in {
    ".": None,
    "K": "#3a3a50", "k": "#46465e", "q": "#565972",            # contornos LimeZu
    "H": "#94513c", "h": "#70403c", "L": "#b56a45", "l": "#d48f58",  # cachos
    "S": "#ffcbb0", "s": "#f6ae9f", "B": "#f28a80",            # pele e bochecha
    "E": "#4a3038", "e": "#ffffff",
    "G": "#4f9a72", "D": "#34594f",                            # flanela xadrez
    "R": "#e63f38", "r": "#ba2d2f",                            # cachecol
    "P": "#565972", "p": "#46465e", "N": "#b5754d", "n": "#8e5a41",  # calça e bota
    "X": "#504e5f", "x": "#6f6d80",                            # pelo preto
    "T": "#c78c59", "t": "#f1ce8e",                            # caramelo
    "W": "#f8f4f0", "w": "#b4afba", "O": "#2c2a3c",
    "A": "#9c5f3c", "Y": "#f0808c", "I": "#f6ae9f",
    "C": "#e63f38", "c": "#4f9a72",
}.items()}


def grade(linhas):
    larg = len(linhas[0])
    im = Image.new("RGBA", (larg, len(linhas)))
    for y, l in enumerate(linhas):
        assert len(l) == larg, (y, len(l), l)
        for x, c in enumerate(l):
            if PAL[c]:
                im.putpixel((x, y), PAL[c])
    return im


def espelha(metade):
    return [m + m[::-1] for m in metade]


# ------------------------------------------------------------ protagonista
VAZIA = "." * 16

FRENTE = [
    ".....kkkkkk.....",
    "...kkLllllLkk...",
    "..kLllLHHLllLk..",
    ".kLlLLHhhHLLlLk.",
    ".kLLHLHhhHLHLLk.",
    "kLHLHHSSSSHHLHLk",
    "kHLHLSSSSSSLHLHk",
    "KLHHSSSSSSSSHHLK",
    "KHLHSSSSSSSSHLHK",
    "KLHHSESSSSESHHLK",
    "KHHhSESSSSEShHHK",
    "KHLhBBSSSSBBhLHK",
    "KLHHhsSSSSshHHLK",
    "KHhLHRRRRRRHLhHK",
    ".KHhRRrRRrRRhHK.",
    "KHhKrRRRRRRrKhHK",
    ".KKGDGrRRrGDGKK.",
    ".KGDGGDRRDGGDGK.",
    ".KSKDGGRrGGDKSK.",
    "..KKGDDGGDDGKK..",
]
COSTAS = [
    ".....kkkkkk.....",
    "...kkLllllLkk...",
    "..kLllLLLLllLk..",
    ".kLlLLHLLHLLlLk.",
    ".kLLHLLHHLLHLLk.",
    "kLHLHLHLLHLHLHLk",
    "kHLHLHLHHLHLHLHk",
    "KLHHLHHLLHHLHHLK",
    "KHLHHLHHHHLHHLHK",
    "KLHHLHHLHHHLHHLK",
    "KHHLHHLHHLHHLHHK",
    "KHLHHhHHHHhHHLHK",
    "KLHhHHLhhLHHhHLK",
    "KHhLHhHHHHhHLhHK",
    ".KHhHLhHHhLHhHK.",
    "KHhHhhHhhHhhHhHK",
    ".KKhRhhRRhhRhKK.",
    ".KGDrRRRRRRrDGK.",
    ".KSKDGGDDGGDKSK.",
    "..KKGDDGGDDGKK..",
]
LADO = [   # olhando para a direita
    ".....kkkkkk.....",
    "...kkLllllLkk...",
    "..kLlllLLLLHLk..",
    ".kLllLHLLHLLHhk.",
    ".kLLHLLHLLHHhhk.",
    "kLHLHLHLHLHhSSk.",
    "kHLHLHHLHHhSSSk.",
    "KLHHLHLHHhSSSSK.",
    "KHLHHLHHLhSSSSK.",
    "KLHLHHLHHSSSESK.",
    "KHHLHLHHhSSSESK.",
    "KHLHHhHLHhSBBSK.",
    "KLHhHHLhHhsSSK..",
    "KHhLHhHHhRRRRK..",
    ".KHhHLhHRRrRRK..",
    ".KHhHhhHrRRrK...",
    "..KKhhKDGGDGK...",
]
LADO_TRONCO = {
    "parada": ["....KGDKGGKDK...", "....KDGKGDKGK...", "....KGGKSSKDK..."],
    "a":      ["....KGKGGKGDK...", "....KKGDKDGDK...", "....KKSSKGGDK..."],
    "b":      ["....KGDGKGGKK...", "....KDGDKGDGK...", "....KGGDGKSSK..."],
}
PERNAS_FRENTE = {
    "parada": ["...KPPPPPPPPK...", "...KPPpKKpPPK...", "...KNNK..KNNK...", "....KK....KK...."],
    "a":      ["...KPPPPPPPPK...", "...KPPpKKnnK....", "...KNNK..KK.....", "....KK.........."],
}
PERNAS_LADO = {
    "parada": ["....KPPPPPPK....", ".....KPPpPK.....", ".....KNNNNK.....", "......KKKK......"],
    "a":      ["....KPPPPPPK....", "...KpPKKPPPK....", "...KnnK.KNNNK...", "....KK...KKK...."],
    "b":      ["....KPPPPPPK....", "....KpPKPPPK....", "....KnnKNNNK....", ".....KK.KKK....."],
}


CACHO = ["LLLHH", "LHHHh", "HHhhH"]     # uma mecha: luz em cima à esquerda, sombra embaixo à direita
TONS = "hHLl"


def cacheia(linhas):
    """Troca o preenchimento do cabelo por mechas arredondadas com luz vindo de cima."""
    out = []
    for y, l in enumerate(linhas):
        n = ""
        for x, c in enumerate(l):
            if c in TONS and not (c == "h" and 2 < y < 5 and x in (7, 8) and linhas is FRENTE):
                fila = y // 3
                t = TONS.index(CACHO[y % 3][(x + fila * 2 + (x > 7) * 1) % 5])
                if y < 4 and 3 < x < 12:
                    t += 1
                if y > 12:
                    t -= 1
                c = TONS[max(0, min(3, t))]
            n += c
        out.append(n)
    return out


def ondula(linhas, lados):
    """Contorno ondulado nas laterais do cabelo."""
    out = list(linhas)
    for y in (8, 12):
        l = out[y]
        if "e" in lados:
            l = ".K" + l[2:]
        if "d" in lados:
            l = l[:-2] + "K."
        out[y] = l
    return out


def passo(tronco, pernas):
    """Quadro de passo: o corpo desce 1 pixel (balanço do andar)."""
    return [VAZIA] + tronco + pernas[1:]


def inverte(linhas):
    return [l[::-1] for l in linhas]


def braco(linhas, lado):
    """Balança os braços: sobe a mão de um dos lados."""
    l = list(linhas)
    if lado == "esq":
        l[17] = ".KSDG" + l[17][5:]
        l[18] = "..KKD" + l[18][5:]
    else:
        l[17] = l[17][:11] + "GDSK."
        l[18] = l[18][:11] + "DKK.."
    return l


def quadros_protagonista():
    FRENTE_, COSTAS_ = ondula(cacheia(FRENTE), "ed"), ondula(cacheia(COSTAS), "ed")
    LADO_ = ondula(cacheia(LADO), "e")
    pa, pb = PERNAS_FRENTE["a"], inverte(PERNAS_FRENTE["a"])
    frente = [FRENTE_ + PERNAS_FRENTE["parada"], passo(braco(FRENTE_, "esq"), pa), passo(braco(FRENTE_, "dir"), pb)]
    costas = [COSTAS_ + PERNAS_FRENTE["parada"], passo(braco(COSTAS_, "esq"), pa), passo(braco(COSTAS_, "dir"), pb)]
    lado = [LADO_ + LADO_TRONCO["parada"] + PERNAS_LADO["parada"]]
    for q in "ab":
        lado.append(passo(LADO_ + LADO_TRONCO[q], PERNAS_LADO[q]))
    esquerda = [inverte(q) for q in lado]
    return [frente, esquerda, lado, costas]   # baixo, esquerda, direita, cima


def gera_protagonista():
    folha = Image.new("RGBA", (16 * 3, 24 * 4))
    for y, linha in enumerate(quadros_protagonista()):
        for x, q in enumerate(linha):
            assert len(q) == 24, (y, x, len(q))
            folha.paste(grade(q), (x * 16, y * 24))
    folha.save(caminho("assets", "sprites", "protagonista.png"))


# --------------------------------------------------------------- cachorros
HACHI = espelha([
    ".KK.....",
    "KIXK....",
    "KIXXKKKK",
    ".KXXXXxx",
    ".KXXXXXX",
    ".KXtXXXX",
    ".KXKKXXX",
    ".KXeOXTT",
    ".KTTTTTO",
    "..KTTTtt",
    "..KCCCCC",
    ".KXXXTtt",
    ".KXXXXTt",
    ".KTTKXXX",
    ".KKKKKKK",
])
SLINKY = espelha([
    "KK.......",
    "KIKK.....",
    "KIIXK....",
    ".KIIXKKKK",
    "..KIXXXxx",
    "...KXXXXX",
    "...KXtXXX",
    "...KXeOXX",
    "...KXOOXX",
    "...KTTTTO",
    "....KWWWW",
    "...KccccG",
    "...KXXccc",
    "...KXXXTt",
    "...KTTKXX",
    "...KKKKKK",
])
DOGUINHO = espelha([
    "....KKKKK",
    "..KKXxxXX",
    ".KXXXXXXX",
    "KXXKXXXXX",
    "KXXKXXXXX",
    "KXXKXAeXX",
    "KXXKXAOXX",
    "KXXKXXXxx",
    ".KXKXwxxO",
    ".KKKwwwxO",
    "...KwwwYY",
    "...KKwwYY",
    "..KXXXWWW",
    ".KXXXXWWW",
    ".KXXXXXWW",
    ".KXXXXXXX",
    ".KWWKXXXX",
    ".KKKKKKKK",
])


def gera_cachorro(nome, linhas, pescoco, rabo):
    """2 quadros: normal e respirando (cabeça desce 1 px), com o rabo abanando."""
    larg, alt = len(linhas[0]) + 4, len(linhas)
    folha = Image.new("RGBA", (larg * 2, alt))
    corpo = grade(linhas)
    for q in range(2):
        f = Image.new("RGBA", (larg, alt))
        for x, y, c in rabo[q]:
            f.putpixel((larg - 1 + x, alt - 1 + y), PAL[c])
        if q == 0:
            f.alpha_composite(corpo, (2, 0))
        else:
            f.alpha_composite(corpo.crop((0, pescoco + 1, corpo.width, alt)), (2, pescoco + 1))
            f.alpha_composite(corpo.crop((0, 0, corpo.width, pescoco)), (2, 1))
        folha.paste(f, (q * larg, 0))
    folha.save(caminho("assets", "sprites", nome + ".png"))


def rabo(base, dx=0):
    alto = [(-2, base, "X"), (-1, base - 1, "X"), (-1, base - 2, "X"), (-1, base, "K"), (0, base - 1, "K"),
            (0, base - 2, "K"), (-1, base - 3, "K"), (-2, base - 2, "K"), (-2, base - 1, "K"), (-2, base + 1, "K")]
    baixo = [(-2, base, "X"), (-1, base, "X"), (-2, base - 1, "K"), (-1, base - 1, "K"), (0, base, "K"),
             (-2, base + 1, "K"), (-1, base + 1, "K")]
    return [[(x + dx, y, c) for x, y, c in q] for q in (alto, baixo)]


# --------------------------------------------------------- tiles de inverno
NEVE = {"luz": cor("#ffffff"), "a": cor("#f1f5fc"), "b": cor("#e9effa"), "sombra": cor("#c3d1ea"), "funda": cor("#a3b5d8")}
GRAMA = {
    cor("#76c564"): NEVE["b"], cor("#7bcb69"): NEVE["a"], cor("#69ad59"): NEVE["sombra"],
    cor("#55b14e"): NEVE["sombra"], cor("#8ccb92"): NEVE["sombra"], cor("#a0d396"): NEVE["b"],
}
TELHADO = {cor(c) for c in (
    "#e63f38 #fc5c46 #d93232 #ba2d2f #a82b2d #9e2b2d "
    "#568d61 #70a858 #4e6e61 #455c5b #50a7e8 #5ec8fc #4995e3 #406ac5").split()}
CONTORNO = {cor("#3a3a50"), cor("#46465e"), cor("#565972")}


def neve_nos_telhados(im):
    px = im.load()
    for faixa in range(6):                       # 3 cores x 2 fileiras de casas
        y0, y1 = 336 + faixa * 64, 336 + (faixa + 1) * 64
        cabanas = faixa % 2 == 1
        for x in range(0, 256 if cabanas else 240):
            ys = [y for y in range(y0, y1) if px[x, y] in TELHADO]
            if not ys:
                continue
            topo = ys[0]
            if cabanas and 160 <= x < 208:       # atrás da chaminé, usa o telhado da casa gêmea
                gemea = [y for y in range(y0, y1) if px[x + 48, y] in TELHADO]
                topo = gemea[0] if gemea else topo
            fim = ys[0]
            while fim + 1 < y1 and px[x, fim + 1] in TELHADO | CONTORNO:
                fim += 1
            altura = fim - topo + 1
            onda = [0, 1, 2, 2, 1, 0, -1, -1][(x // 2 + x // 11) % 8]
            esp = max(3, min(altura - 3, 9 + onda))
            if altura < 5:
                continue
            for y in range(topo, topo + esp):
                c = px[x, y]
                if c not in TELHADO:
                    continue
                lum = sum(c[:3])
                if y >= topo + esp - 1:
                    px[x, y] = NEVE["funda"]
                elif y >= topo + esp - 3:
                    px[x, y] = NEVE["sombra"]
                else:
                    px[x, y] = NEVE["luz"] if y <= topo + 1 else (NEVE["a"] if lum > 330 else NEVE["b"])


def gera_inverno():
    im = Image.open(caminho("assets", "tiles", "serene-village", "Serene_Village_16x16.png")).convert("RGBA")
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y] in GRAMA:
                px[x, y] = GRAMA[px[x, y]]
    neve_nos_telhados(im)
    im.save(caminho("assets", "tiles", "inverno", "Serene_Village_inverno_16x16.png"))


# ------------------------------------------------------------ itens de Natal
VERDES = [cor(c) for c in ("#455c5b", "#4e6e61", "#568d61", "#70a858")]
K, k = PAL["K"], PAL["k"]
LUZES = [(cor("#fc5c46"), cor("#ab4a36")), (cor("#f8d239"), cor("#c98a2c")),
         (cor("#5ec8fc"), cor("#406ac5")), (cor("#ff9ecb"), cor("#a8557f"))]
ACESA = cor("#fff6c8")


def contorna(im, c=K):
    px, out = im.load(), im.copy()
    po = out.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    a, b = x + dx, y + dy
                    if 0 <= a < im.width and 0 <= b < im.height and px[a, b][3]:
                        po[x, y] = c
                        break
    return out


def arvore(quadro):
    W, H = 64, 96
    im = Image.new("RGBA", (W, H))
    px = im.load()
    cx = 31.5
    # tronco e vaso
    for y in range(80, 90):
        for x in range(27, 37):
            px[x, y] = cor("#8e5a41") if x < 30 else (cor("#b5754d") if x < 33 else cor("#6b4c3c"))
    for y in range(85, 95):
        rec = (y - 85) // 4
        for x in range(21 + rec, 43 - rec):
            px[x, y] = cor("#fc5c46") if y < 87 else (cor("#e63f38") if x < 34 else cor("#ba2d2f"))
    # camadas, de baixo para cima
    camadas = [(52, 83, 29), (37, 67, 24), (23, 51, 18), (11, 34, 12)]
    for topo, base, meia in camadas:
        for x in range(W):
            d = abs(x - cx)
            if d > meia:
                continue
            onda = [0, 1, 2, 3, 3, 2, 1, 0][int(d + 2) % 8]
            fundo = base - int((d / meia) ** 2 * 5) - 3 + onda
            inicio = topo + int(d / meia * (base - topo - 8))
            for y in range(inicio, fundo):
                t = (y - topo) / (base - topo)
                tom = 2.5 - t * 1.6 - (x - cx) / meia * 0.9
                tom += [0.5, 0.4, 0.0, -0.4, -0.5, -0.1][(x + (y // 2) * 2) % 6]
                px[x, y] = VERDES[max(0, min(3, int(round(tom))))]
            px[x, fundo - 1] = VERDES[0]
            if meia > d > 1 and x % 8 not in (3,):       # neve acumulada nas bordas
                esp = 3 if x % 5 else 2
                for y in range(inicio, min(inicio + esp, fundo - 2)):
                    px[x, y] = NEVE["sombra"] if y == inicio + esp - 1 else (NEVE["luz"] if x < cx else NEVE["b"])
    im = contorna(im)
    px = im.load()
    # cordões de luzinhas
    n = 0
    for (topo, base, meia) in camadas:
        y_meio = base - 12
        for i in range(-meia + 5, meia - 4):
            x = int(cx + i)
            y = int(y_meio + 5 * math.cos(i / meia * 1.5))
            if px[x, y][3] and px[x, y] not in CONTORNO:
                px[x, y] = cor("#3f5652")
            if (i + meia) % 6 == 0:
                forte, fraca = LUZES[n % 4]
                on = (n + quadro) % 2 == 0
                for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
                    px[x + dx, y + dy] = forte if on else fraca
                if on:
                    px[x, y] = ACESA
                n += 1
    # bolas
    for bx, by, c1, c2 in ((18, 76, "#e63f38", "#ba2d2f"), (40, 75, "#f2b22b", "#c98a2c"), (30, 79, "#5ec8fc", "#406ac5"),
                           (24, 60, "#f2b22b", "#c98a2c"), (38, 60, "#e63f38", "#ba2d2f"), (28, 45, "#e63f38", "#ba2d2f"),
                           (36, 44, "#5ec8fc", "#406ac5"), (31, 29, "#f2b22b", "#c98a2c")):
        for dy, (a, b) in enumerate(((1, 3), (0, 4), (0, 4), (1, 3))):
            for dx in range(a, b):
                px[bx + dx, by + dy] = cor(c2) if dx + dy > 3 else cor(c1)
        px[bx + 1, by + 1] = cor("#ffffff")
    # estrela
    estrela = ["......K......", ".....KYK.....", ".....KYK.....", ".KKKKYYYKKKK.", "KYYYYWWYYYYOK", ".KYYYWYYYYOK.",
               "..KYYYYYYOK..", "..KYYYYYOOK..", ".KYYYOKYYOOK.", ".KYOKK.KKYOK.", "..KK.....KK.."]
    pe = {"K": cor("#7a4a3a"), "Y": cor("#f8d239"), "W": cor("#fffbe0"), "O": cor("#f2b22b")}
    for y, l in enumerate(estrela):
        for x, c in enumerate(l):
            if c in pe:
                px[25 + x, 2 + y] = pe[c]
    return im


def luzinhas(quadro):
    """Varal de luzinhas 16x9 que se repete lado a lado."""
    im = Image.new("RGBA", (16, 9))
    px = im.load()
    for x in range(16):
        px[x, int(round(2.6 * math.sin(math.pi * (x + 0.5) / 16)))] = K
    for i, x in enumerate((2, 6, 10, 14)):
        y = int(round(2.6 * math.sin(math.pi * (x + 0.5) / 16))) + 1
        on = (i + quadro) % 2 == 0
        forte, fraca = LUZES[i]
        for dx in (0, 1):
            if x + dx < 16:
                px[x + dx, y] = k
                px[x + dx, y + 1] = forte if on else fraca
                px[x + dx, y + 2] = forte if on else fraca
        if on:
            px[x, y + 1] = ACESA
    return im


def guirlanda():
    im = Image.new("RGBA", (14, 14))
    px = im.load()
    for y in range(14):
        for x in range(14):
            d = math.hypot(x - 6.5, y - 6.0)
            if 2.6 < d < 5.6:
                tom = 2 - (x - 6.5) / 5 - (y - 6) / 6 + (0.7 if (x * 3 + y * 5) % 4 == 0 else -0.2)
                px[x, y] = VERDES[max(0, min(3, int(round(tom))))]
    for x, y in ((3, 4), (9, 3), (10, 7), (2, 8), (6, 1)):
        px[x, y] = cor("#fc5c46")
    im = contorna(im)
    px = im.load()
    laco = ["RR.RR", "RrRrR", ".RRR.", ".R.R."]
    for y, l in enumerate(laco):
        for x, c in enumerate(l):
            if c != ".":
                px[4 + x, 9 + y] = PAL[c]
    return im


def presente(corpo, fita, larg, alt):
    """Caixa com tampa, fita e laço; fica apoiada na base de um quadro 16x16."""
    im = Image.new("RGBA", (16, 16))
    px = im.load()
    claro, medio, escuro = map(cor, corpo)
    f1, f2 = map(cor, fita)
    x0, y0 = (16 - larg) // 2, 15 - alt
    for y in range(y0, 15):
        for x in range(x0, x0 + larg):
            tampa = y < y0 + 4
            c = claro if tampa else (medio if x < x0 + larg - 3 else escuro)
            if y == y0 + 4:
                c = escuro
            px[x, y] = c
    m = x0 + larg // 2 - 1
    for y in range(y0, 15):
        px[m, y], px[m + 1, y] = f1, f2
    for dx, dy in ((-3, -2), (-2, -3), (-1, -2), (-2, -1), (-1, -1), (2, -2), (3, -3), (4, -2), (3, -1), (2, -1), (0, -1), (1, -1)):
        px[m + dx, y0 + dy] = f1 if dx < 2 else f2
    return contorna(im)


def poste():
    im = Image.new("RGBA", (16, 40))
    px = im.load()
    ferro, brilho = cor("#565972"), cor("#6c6e85")
    for y in range(14, 37):
        px[7, y], px[8, y] = brilho, ferro
    for x in range(5, 11):
        px[x, 37] = brilho if x < 8 else ferro
        px[x, 38] = ferro
    for y in range(5, 13):
        for x in range(5, 11):
            px[x, y] = cor("#ffe9a0") if 6 <= x <= 8 and 6 <= y <= 10 else cor("#f8c850")
    for x in range(4, 12):
        px[x, 13] = ferro
        px[x, 4] = NEVE["sombra"]
    for x in range(5, 11):
        px[x, 3] = NEVE["luz"]
    for x in range(6, 10):
        px[x, 2] = NEVE["luz"]
    return contorna(im)


def folha(nome, quadros):
    w, h = quadros[0].size
    f = Image.new("RGBA", (w * len(quadros), h))
    for i, q in enumerate(quadros):
        f.paste(q, (i * w, 0))
    f.save(caminho("assets", "natal", nome + ".png"))


def gera_natal():
    folha("arvore", [arvore(0), arvore(1)])
    folha("luzinhas", [luzinhas(0), luzinhas(1)])
    folha("guirlanda", [guirlanda()])
    folha("poste", [poste()])
    folha("presentes", [
        presente(("#fc5c46", "#e63f38", "#ba2d2f"), ("#f8d239", "#f2b22b"), 12, 10),
        presente(("#70a858", "#568d61", "#4e6e61"), ("#fc5c46", "#ba2d2f"), 10, 11),
        presente(("#5ec8fc", "#50a7e8", "#406ac5"), ("#ffffff", "#d8d0e0"), 14, 8),
    ])


if __name__ == "__main__":
    gera_protagonista()
    gera_cachorro("hachi", HACHI, 11, rabo(-4))
    gera_cachorro("slinky", SLINKY, 13, rabo(-4, -2))
    gera_cachorro("doguinho", DOGUINHO, 12, rabo(-5))
    gera_inverno()
    gera_natal()
    print("Arte gerada em assets/")
