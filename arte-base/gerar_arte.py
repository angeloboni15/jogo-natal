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
    congela_lago(im)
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


# ====================================================================
# ETAPA 2: moradores, cara de capuz, HB20, barraquinhas e mais enfeites
# ====================================================================
# Nas grades abaixo, os números são trocados pela cor de cada personagem:
# 1 2 roupa (clara/escura) · 4 5 detalhe (gorro/cachecol) · 6 calça · 7 bota · 8 9 0 cabelo (claro/médio/escuro)
PAL["Z"] = cor("#f8d239")


def grade_cores(linhas, cores):
    guardado = dict(PAL)
    PAL.update({k: cor(v) for k, v in cores.items()})
    im = grade(linhas)
    PAL.clear()
    PAL.update(guardado)
    return im


ROSTO = [
    "K9990SSSSSS0990K", "K990SSSSSSSS090K", "KK0SSSSSSSSSS0KK", ".KSSSESSSSESSSK.",
    ".KSSSESSSSESSSK.", ".KSBBSSSSSSBBSK.", "..KsSSSSSSSSsK..",
]
CORPO = [
    "...K44444444K...", "..K1445555441K..", ".K112144441211K.", ".K112111111211K.", ".KSK21111112KSK.",
    "..KK22222222KK..", "...K66666666K...", "...K666KK666K...", "...K77K..K77K...", "....KK....KK....",
]
TOPOS = {
    "curto": ["................", ".....kkkkkk.....", "...kk888888kk...", "..k8888889999k..", ".k888999999999k.",
              ".k899999999999k.", "k99999999999990K"],
    "noel": ["......KKKK......", "....KK4444KKKK..", "...K444444445WWK", "..K4444444455WWK", ".K44444444445KK.",
             "KWWWWWWWWWWWWWWK", "KwWWwWWwWWwWWwwK"],
    "gorro": ["......KWWK......", "....KKKWWKKK....", "...K44444444K...", "..K4445444544K..", ".K444544454445K.",
              ".K545454545454K.", "K55555555555555K"],
    "quepe": ["................", "....KKKKKKKK....", "..KK11111111KK..", ".K111111111112K.", ".K11111ZZ11112K.",
              "KK222222222222KK", ".KOOOOOOOOOOOOK."],
    "coque": ["......KKKK......", ".....K8999K.....", "...KKK8990KKK...", "..k8888889999k..", ".k888999999999k.",
              ".k899999999999k.", "k99999999999990K"],
}


def pessoa(topo, cores, longo=False, oculos=False, bigode=False, bolsa=False, crianca=False):
    rosto, corpo = list(ROSTO), list(CORPO)
    if longo:
        rosto = ["K990SSSSSSSS099K", "K990SSSSSSSS099K", "K90SSSSSSSSSS09K", "K90SSESSSSESS09K", "K90SSESSSSESS09K",
                 "K90BBSSSSSSBB09K", "K990sSSSSSSs099K"]
        corpo[0], corpo[1] = ".K904444444409K.", ".K914455554419K."
    if oculos:
        rosto[3] = ".KSqqqSSSSqqqSK."
        rosto[4] = ".KSqEqSSSSqEqSK."
    if bigode:
        rosto[5] = ".KSB88888888BSK."
    if crianca:
        corpo = corpo[:3] + corpo[4:6] + corpo[6:]
    if bolsa:
        corpo[2] = ".K1121444NN211K."
        corpo[3] = ".K11211NNNNN11K."
        corpo[4] = ".KSK211NnNnNKSK."
        corpo[5] = "..KK222NNNNNKK.."
    linhas = TOPOS[topo] + rosto + corpo
    linhas = [VAZIA] * (24 - len(linhas)) + linhas
    im = grade_cores(linhas, cores)
    desce = 24 - len(corpo)                  # onde a cabeça encontra o corpo
    respira = Image.new("RGBA", (16, 24))
    respira.alpha_composite(im.crop((0, desce + 1, 16, 24)), (0, desce + 1))
    respira.alpha_composite(im.crop((0, 0, 16, desce)), (0, 1))
    return [im, respira]


def gera_moradores():
    azul = {"1": "#50a7e8", "2": "#406ac5", "4": "#f8d239", "5": "#d99a2b", "6": "#46465e", "7": "#8e5a41"}
    cab = {"preto": {"8": "#6c6e85", "9": "#555157", "0": "#46434f"}, "loiro": {"8": "#f1ce8e", "9": "#dba958", "0": "#b5804a"},
           "castanho": {"8": "#ba8d5e", "9": "#8d6a4c", "0": "#6f4f43"}, "branco": {"8": "#ffffff", "9": "#e4deea", "0": "#bdb4c8"},
           "ruivo": {"8": "#f2a05a", "9": "#d0743c", "0": "#a5532f"}}
    roupa = lambda a, b, c, d, calca="#565972", bota="#8e5a41": {"1": a, "2": b, "4": c, "5": d, "6": calca, "7": bota}
    negra = {"S": "#b5775a", "s": "#96593f", "B": "#b85a4c"}
    folha_s("carteiro", pessoa("quepe", {**azul, **cab["castanho"]}, bigode=True, bolsa=True))
    carteiro_andando({**azul, **cab["castanho"]})
    folha_s("vovo", pessoa("coque", {**roupa("#b57bc8", "#8a559e", "#f6ae9f", "#d98a80", "#8a559e"), **cab["branco"]}, oculos=True))
    folha_s("cantor", pessoa("noel", {**roupa("#e63f38", "#ba2d2f", "#e63f38", "#ba2d2f"), **cab["preto"], **negra}))
    folha_s("chocolate", pessoa("gorro", {**roupa("#f1ce8e", "#c78c59", "#e63f38", "#ba2d2f"), **cab["ruivo"]}, longo=True))
    folha_s("doceiro", pessoa("curto", {**roupa("#ffffff", "#c6bdd5", "#4f9a72", "#34594f"), **cab["preto"]}, bigode=True))
    folha_s("luzes", pessoa("gorro", {**roupa("#5dc2a3", "#3f8f80", "#f8d239", "#d99a2b"), **cab["preto"], **negra}, longo=True))
    folha_s("menino", pessoa("gorro", {**roupa("#f2a03d", "#cc7429", "#50a7e8", "#406ac5"), **cab["loiro"]}, crianca=True))
    folha_s("vizinho", pessoa("curto", {**roupa("#70a858", "#4e6e61", "#e63f38", "#ba2d2f"), **cab["castanho"]}))


QUEPE_LADO = [
    "................", "....KKKKKKK.....", "..KK1111111KK...", ".K1111111111ZK..", ".K1111111112ZK..", ".K222222222222KK",
    ".K99999KOOOOOOOK", "K9999990SSSSSK..", "K999990SSSSSSK..", "K99990SSSSSSSK..", ".K990SSSSSESSK..", ".KK0sSSSSSESSK..",
    "..KKsSSSS8888K..", "...KKsSSSSSSK...", "....K444444K....", "....K144441K....", "....K112112K....", "....KN12112K....",
    "....KNN2SS2K....", "....K222222K....",
]
QUEPE_COSTAS = [
    "................", "....KKKKKKKK....", "..KK11111111KK..", ".K111111111112K.", ".K111111111112K.", "KK222222222222KK",
    "K99999999999999K", "K99999999999990K", "K99999999999900K", "KK999999999900KK", ".K999999999900K.", ".K999999999900K.",
    ".KS9999999900SK.", "..KK00000000KK..", "...K44444444K...", "..K1444444441K..", ".K112111111211K.", ".K1121NNNN1211K.",
    ".KSK2NNNNNN2KSK.", "..KK22222222KK..",
]


def carteiro_andando(cores):
    """Folha 4 direções x 3 quadros, igual à da protagonista (baixo, esquerda, direita, cima)."""
    rosto = list(ROSTO)
    rosto[5] = ".KSB88888888BSK."
    frente = TOPOS["quepe"] + rosto + CORPO[:2] + [".K1121444NN211K.", ".K11211NNNNN11K.", ".KSK211NnNnNKSK.", "..KK222NNNNNKK.."]
    F, S = PERNAS_FRENTE, PERNAS_LADO
    anda = lambda t: [t + F["parada"], passo(t, F["a"]), passo(t, inverte(F["a"]))]
    lado = [QUEPE_LADO + S["parada"], passo(QUEPE_LADO, S["a"]), passo(QUEPE_LADO, S["b"])]
    f = Image.new("RGBA", (48, 96))
    for y, l in enumerate([anda(frente), [inverte(q) for q in lado], lado, anda(QUEPE_COSTAS)]):
        for x, q in enumerate(l):
            f.paste(grade_cores(q, cores), (x * 16, y * 24))
    f.save(caminho("assets", "sprites", "carteiro_anda.png"))


def folha_s(nome, quadros, pasta="sprites"):
    w, h = quadros[0].size
    f = Image.new("RGBA", (w * len(quadros), h))
    for i, q in enumerate(quadros):
        f.paste(q, (i * w, 0))
    f.save(caminho("assets", pasta, nome + ".png"))


# -------------------------------------------------------- cara de capuz
CAPUZ_TOPO = [".....KKKKKK.....", "...KK111111KK..."]
CAPUZ_FRENTE = CAPUZ_TOPO + [
    "..K1111111122K..", ".K111111111122K.", ".K111222222112K.", "K1112OOOOOO2112K", "K112OOOOOOOO212K",
    "K12OOOOOOOOOO22K", "K12OOOOOOOOOO22K", "K12OOOOOOOOOO22K", "K12OOOOOOOOOO22K", "K112OOOOOOOO212K",
    ".K112OOOOOO212K.", "..K1122222212K..", "...K11111112K...", "..K1111WW1112K..", ".K112111111212K.",
    ".K112111111212K.", ".KOK21111112KOK.", "..KKWWOWWOWWKK..",
]
CAPUZ_COSTAS = CAPUZ_TOPO + [
    "..K1111111122K..", ".K111111111122K.", ".K111111111122K.", "K11111111111122K", "K11111111111122K",
    "K11111111111222K", "K11111111111222K", "K11111111111222K", "K11111111112222K", "K11111111122222K",
    ".K112222222222K.", "..K2222222222K..", "...K11111112K...", "..K1111111112K..", ".K112111111212K.",
    ".K112111111212K.", ".KOK21111112KOK.", "..KKWWOWWOWWKK..",
]
CAPUZ_LADO = CAPUZ_TOPO + [
    "..K1111111112K..", ".K11111111122K..", ".K111111111222K.", "K1111111112OOOK.", "K111111112OOOOK.",
    "K11111112OOOOOK.", "K11111112OOOOOK.", "K11111112OOOOOK.", "K11111112OOOOOK.", "K111111112OOOOK.",
    ".K11111112OOOK..", "..K111111222K...", "...K1111112K....", "....K111112K....", "....K112112K....",
    "....K112112K....", "....K112OO2K....", "....KWWOWWWK....",
]
# a barra branca por baixo do moletom é o manto do Corinthians
CAPUZ_PERNAS = {"parada": ["...K66666666K...", "...K66KKKK66K...", "...KOOK..KOOK...", "....KK....KK...."],
                "a": ["...K66666666K...", "...K66KKK66K....", "...KOOK..KK.....", "....KK.........."]}
CAPUZ_PERNAS_LADO = {"parada": ["....K666666K....", ".....K6666K.....", ".....KOOOOK.....", "......KKKK......"],
                     "a": ["....K666666K....", "...K66KK666K....", "...KOOK.KOOOK...", "....KK...KKK...."],
                     "b": ["....K666666K....", "....K66K666K....", "....KOOKOOOK....", ".....KK.KKK....."]}


def gera_capuz():
    cores = {"1": "#5d6296", "2": "#454a78", "6": "#46465e"}
    P, L = CAPUZ_PERNAS, CAPUZ_PERNAS_LADO
    linhas = []
    for tronco in (CAPUZ_FRENTE, CAPUZ_COSTAS):
        linhas.append([tronco + P["parada"], passo(tronco, P["a"]), passo(tronco, inverte(P["a"]))])
    lado = [CAPUZ_LADO + L["parada"], passo(CAPUZ_LADO, L["a"]), passo(CAPUZ_LADO, L["b"])]
    ordem = [linhas[0], [inverte(q) for q in lado], lado, linhas[1]]
    f = Image.new("RGBA", (48, 96))
    for y, l in enumerate(ordem):
        for x, q in enumerate(l):
            f.paste(grade_cores(q, cores), (x * 16, y * 24))
    f.save(caminho("assets", "sprites", "capuz.png"))


# ------------------------------------------------------------------ HB20
def hb20():
    """Hatch visto de frente/cima, entortado linha por linha: estacionado na diagonal."""
    W, H = 30, 50
    im = Image.new("RGBA", (W, H))
    px = im.load()
    claro, medio, escuro, vidro, vidro2 = map(cor, ("#e4e6f0", "#c2c6d8", "#9297b0", "#4b5a80", "#7f9cc4"))

    def ret(x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px[x, y] = c
    ret(3, 3, 26, 42, medio)
    ret(4, 2, 25, 2, medio)
    ret(3, 3, 5, 40, claro)
    ret(24, 3, 26, 42, escuro)
    ret(6, 3, 23, 5, vidro)                    # vidro de trás
    ret(7, 7, 22, 20, NEVE["a"])               # neve acumulada no teto
    ret(7, 18, 22, 20, NEVE["sombra"])
    ret(9, 6, 19, 6, NEVE["a"])
    for y in range(21, 28):                    # para-brisa
        a = 7 - (y - 21) // 3
        ret(a, y, 29 - a, y, vidro)
    for d in range(5):
        px[11 + d, 26 - d] = px[12 + d, 26 - d] = vidro2
    ret(4, 8, 4, 19, vidro)
    ret(25, 8, 25, 19, vidro)
    ret(6, 29, 23, 36, claro)                  # capô
    ret(14, 29, 14, 36, medio)
    ret(3, 37, 26, 37, escuro)
    ret(4, 38, 25, 45, medio)                  # frente
    ret(9, 39, 20, 42, cor("#2c2a3c"))         # grade
    ret(13, 40, 16, 41, claro)
    ret(4, 38, 7, 40, ACESA)                   # faróis
    ret(22, 38, 25, 40, ACESA)
    ret(11, 44, 18, 45, cor("#ffffff"))        # placa
    ret(1, 22, 2, 24, escuro)                  # retrovisores
    ret(27, 22, 28, 24, escuro)
    for y0 in (9, 33):                         # pneus
        ret(2, y0, 2, y0 + 7, cor("#2c2a3c"))
        ret(27, y0, 27, y0 + 7, cor("#2c2a3c"))
    ret(4, 46, 8, 47, cor("#2c2a3c"))
    ret(21, 46, 25, 47, cor("#2c2a3c"))
    im = contorna(im)
    torto = Image.new("RGBA", (W + 18, H))
    for y in range(H):
        torto.paste(im.crop((0, y, W, y + 1)), (int(round(16 - y * 0.32)) + 1, y))
    return torto


# -------------------------------------------------------- barracas e enfeites
def barraca(c1, c2, itens, neve=True):
    """Barraquinha 48x46 com vão aberto para o vendedor aparecer atrás do balcão."""
    W, H = 48, 46
    im = Image.new("RGBA", (W, H))
    px = im.load()
    a, b, sa, sb = cor(c1[0]), cor(c2[0]), cor(c1[1]), cor(c2[1])
    for x in (3, 4, 43, 44):
        for y in range(12, 44):
            px[x, y] = cor("#b5754d") if x in (3, 43) else cor("#8e5a41")
    for y in range(28, 44):
        for x in range(2, 46):
            if y < 32:
                px[x, y] = cor("#e0b870") if y < 31 else cor("#b5754d")
            else:
                px[x, y] = cor("#8e5a41") if x % 8 == 1 else (cor("#c78c59") if y < 41 else cor("#b5754d"))
    for y in range(1, 15):
        for x in range(1, 47):
            faixa = (x - 1) // 6 % 2
            if y >= 12 and (y - 12) > [1, 2, 2, 2, 2, 1][(x - 1) % 6]:
                continue
            px[x, y] = (b if faixa else a) if y < 11 else (sb if faixa else sa)
    for x in range(1, 47) if neve else ():     # neve no toldo
        for y in range(1, 4 + [0, 1, 1, 2, 1, 0, 0][x % 7]):
            px[x, y] = NEVE["luz"] if y < 3 else NEVE["sombra"]
    im = contorna(im)
    px = im.load()
    for x0, desenho, cores in itens:
        for y, l in enumerate(desenho):
            for x, c in enumerate(l):
                if c != ".":
                    px[x0 + x, 31 - len(desenho) + y] = cor(cores[c])
    for i, x in enumerate(range(5, 44, 6)):    # luzinhas no balcão
        c = LUZES[i % 4][0]
        for dx in (0, 1):
            px[x + dx, 34], px[x + dx, 35] = K, c
    return im


CANECA = (["KKKK..", "KNNKK.", "KRRK.K", "KRRKK.", "KKKK.."], {"K": "#3a3a50", "N": "#6b3b26", "R": "#ffffff"})
PANETONE = ([".KKKK.", "KTTTTK", "KTrTTK", "KNNNNK", "KNNNNK", ".KKKK."], {"K": "#3a3a50", "T": "#e0a45c", "r": "#ba2d2f", "N": "#b5754d"})
BISCOITO = ([".KK.", "KTTK", "KWTK", ".KK."], {"K": "#3a3a50", "T": "#c78c59", "W": "#ffffff"})


def pinheirinho(quadro):
    W, H = 24, 38
    im = Image.new("RGBA", (W, H))
    px = im.load()
    for y in range(31, 36):
        for x in range(10, 14):
            px[x, y] = cor("#b5754d") if x < 12 else cor("#8e5a41")
    for topo, base, meia in ((17, 33, 10), (9, 24, 8), (3, 15, 5)):
        for x in range(W):
            d = abs(x - 11.5)
            if d > meia:
                continue
            ini = topo + int(d / meia * (base - topo - 4))
            fim = base - int((d / meia) ** 2 * 2) - (x % 3 == 0)
            for y in range(ini, fim):
                tom = 2.6 - (y - topo) / (base - topo) * 1.5 - (x - 11.5) / meia * 0.8
                px[x, y] = VERDES[max(0, min(3, int(round(tom))))]
            px[x, ini] = NEVE["luz"]
            if x % 2 == 0:
                px[x, ini + 1] = NEVE["sombra"]
    im = contorna(im)
    px = im.load()
    for i, (x, y) in enumerate(((11, 9), (8, 14), (14, 15), (6, 21), (11, 20), (16, 22), (4, 29), (9, 28), (14, 29), (18, 29))):
        forte, fraca = LUZES[i % 4]
        on = (i + quadro) % 2 == 0
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
            px[x + dx, y + dy] = forte if on else fraca
        if on:
            px[x, y] = ACESA
    for dx, dy in ((0, -1), (-1, 0), (0, 0), (1, 0), (0, 1)):
        px[12 + dx, 2 + dy] = cor("#f8d239")
    return im


def luzes_da_arvore(quadro):
    """Pisca-pisca para colocar por cima das árvores 32x48 do Serene Village."""
    im = Image.new("RGBA", (32, 48))
    px = im.load()
    n = 0
    for k0, amp in ((13, 9), (21, 13), (29, 12)):
        for i in range(-amp, amp + 1):
            x, y = 16 + i, k0 + int(round(3 * math.cos(i / amp * 1.5)))
            if i % 2:
                px[x, y] = cor("#455c5b")
            if (i + amp) % 5 == 0 and x < 31:
                forte, fraca = LUZES[n % 4]
                on = (n + quadro) % 2 == 0
                for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
                    px[x + dx, y + dy] = forte if on else fraca
                if on:
                    px[x, y] = ACESA
                n += 1
    return im


def lampadinhas():
    """Lâmpadas coloridas de jardim, uma cor por quadro (8x12)."""
    out = []
    for forte, fraca in LUZES:
        im = Image.new("RGBA", (8, 12))
        px = im.load()
        for y, (a, b) in enumerate(((3, 4), (2, 5), (2, 5), (2, 5), (3, 4))):
            for x in range(a, b + 1):
                px[x, y + 1] = forte if x < 5 else fraca
        px[3, 2] = ACESA
        for y in range(6, 11):
            px[3, y], px[4, y] = cor("#6c6e85"), cor("#565972")
        out.append(contorna(im))
    return out


def bengala():
    im = Image.new("RGBA", (12, 22))
    px = im.load()
    pontos = [(3, y) for y in range(20, 5, -1)] + [(3, 5), (4, 3), (5, 2), (6, 2), (7, 3), (8, 4), (8, 5), (8, 6)]
    for i, (x, y) in enumerate(pontos):
        c = cor("#e63f38") if i // 2 % 2 else cor("#ffffff")
        for dx in (0, 1):
            for dy in (0, 1):
                if y + dy < 21:
                    px[x + dx - 1, y + dy] = c
    im = contorna(im)
    px = im.load()
    for x, y in ((2, 9), (3, 10), (4, 10), (5, 9), (3, 11), (5, 11), (2, 11)):
        px[x, y] = cor("#4f9a72")
    return im


def boneco():
    im = Image.new("RGBA", (22, 30))
    px = im.load()
    for cy, r in ((22, 7.2), (12, 5.6)):
        for y in range(30):
            for x in range(22):
                d = math.hypot(x - 10.5, (y - cy) * 1.05)
                if d < r:
                    lado = (x - 10.5) / r + (y - cy) / r
                    px[x, y] = NEVE["luz"] if lado < 0.2 else (NEVE["b"] if lado < 0.8 else NEVE["sombra"])
    for x in range(6, 16):
        px[x, 17] = PAL["R"]
        px[x, 16] = PAL["R"] if x % 3 else PAL["r"]
    for y in range(18, 22):
        px[13, y], px[14, y] = PAL["R"], PAL["r"]
    for x in range(5, 17):
        px[x, 7] = cor("#46465e")
    for y in range(1, 7):
        for x in range(7, 15):
            px[x, y] = cor("#565972") if x < 10 else cor("#46465e")
    for x in range(7, 15):
        px[x, 6] = PAL["R"]
    im = contorna(im)
    px = im.load()
    px[8, 11] = px[13, 11] = px[8, 12] = px[13, 12] = K
    for x in (10, 11, 12, 13):
        px[x, 13] = cor("#f28c28")
    px[10, 21] = px[10, 24] = K
    for i in range(4):
        px[3 - i if i < 3 else 1, 19 - i] = cor("#8e5a41")
        px[18 + min(i, 2), 19 - i] = cor("#8e5a41")
    return im


def rena(quadro):
    """Rena feita de arame com luzinhas douradas."""
    desenho = [
        "..G.G......G.G..........", "..G.G.G..G.G.G..........", "...GGG....GGG...........", ".....G....G.............",
        ".....GGGGGG.............", "....GG....GG............", "...GG.K....G............", "..RR.......G............",
        "..RR......GG............", "...GGGGG..G.............", ".......G..GGGGGGGGGGGG..", ".......G.............GG.",
        ".......G..............GG", ".......G..............G.", ".......G..............G.", ".......GG............GG.",
        "........GGGGGGGGGGGGGG..", "........G.G........G.G..", "........G.G........G.G..", "........G.G........G.G..",
        "........G.G........G.G..", "........G.G........G.G..", "........GGG........GGG..",
    ]
    im = Image.new("RGBA", (24, 24))
    n = 0
    for y, l in enumerate(desenho):
        for x, c in enumerate(l):
            if c == "G":
                im.putpixel((x, y + 1), ACESA if (n + quadro) % 3 == 0 else cor("#f2b22b"))
                n += 1
            elif c == "R":
                im.putpixel((x, y + 1), cor("#fc5c46"))
            elif c == "K":
                im.putpixel((x, y + 1), K)
    return im


def arco(quadro):
    """Arco de festão e luzes por cima do caminho (64x56)."""
    W, H = 64, 56
    im = Image.new("RGBA", (W, H))
    px = im.load()
    pts = [(4, y) for y in range(53, 24, -1)]
    pts += [(31.5 - 27.5 * math.cos(t * math.pi / 60), 24 - 19 * math.sin(t * math.pi / 60)) for t in range(61)]
    pts += [(59, y) for y in range(25, 54)]
    for i, (x, y) in enumerate(pts):
        for dx in range(-2, 3):
            for dy in range(-2, 3):
                if dx * dx + dy * dy <= 5 and 0 <= x + dx < W and 0 <= y + dy < H:
                    px[int(x + dx), int(y + dy)] = VERDES[max(0, min(3, 2 - (dx + dy) // 2 + (i % 3 == 0)))]
    im = contorna(im)
    px = im.load()
    for n, i in enumerate(range(2, len(pts) - 1, 5)):
        x, y = int(pts[i][0]), int(pts[i][1])
        forte, fraca = LUZES[n % 4]
        on = (n + quadro) % 2 == 0
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
            px[x + dx - 1, y + dy] = forte if on else fraca
        if on:
            px[x - 1, y] = ACESA
    laco = ["RRR...RRR", "RrRRRRRrR", "RRRrrrRRR", "..RR.RR..", ".RR...RR."]
    for y, l in enumerate(laco):
        for x, c in enumerate(l):
            if c != ".":
                px[27 + x, 4 + y] = PAL[c]
    return im


def toldo(c1, c2):
    """Toldo de lojinha 18x9 para pôr em cima das janelas."""
    im = Image.new("RGBA", (20, 10))
    px = im.load()
    for x in range(1, 19):
        faixa = (x - 1) // 3 % 2
        for y in range(1, 8 + (1 if (x - 1) % 3 == 1 else 0)):
            px[x, y] = cor(c2 if faixa else c1)
        px[x, 1] = NEVE["luz"]
    return contorna(im)


def banco():
    im = Image.new("RGBA", (30, 18))
    px = im.load()
    for x in range(2, 28):
        for y in (2, 3, 6, 7):
            px[x, y] = cor("#c78c59") if y % 2 == 0 else cor("#b5754d")
        for y in range(9, 13):
            px[x, y] = cor("#e0b870") if y < 11 else cor("#b5754d")
        px[x, 1] = NEVE["luz"] if x % 9 < 6 else (0, 0, 0, 0)
    for x in (4, 5, 24, 25):
        for y in range(4, 16):
            if px[x, y][3] == 0:
                px[x, y] = cor("#565972")
    return contorna(im)


# ---------------------------------------------------------- casa da Rayh
def cama():
    W, H = 30, 42
    im = Image.new("RGBA", (W, H))
    px = im.load()
    for y in range(1, 41):
        for x in range(1, 29):
            if y < 8 or y > 35:
                px[x, y] = cor("#c78c59") if y in (1, 2, 36) else cor("#b5754d")
            elif y < 17:
                px[x, y] = cor("#ffffff") if 2 < x < 27 else cor("#d8d0e0")
            elif y < 21:
                px[x, y] = cor("#ffffff") if y < 20 else cor("#c6bdd5")
            else:                                  # colcha xadrez
                h, v = x // 4 % 2, y // 4 % 2
                px[x, y] = cor(["#4f9a72", "#3f7d62", "#3f7d62", "#34594f"][h + 2 * v])
    for y in range(9, 15):
        for x in range(7, 23):
            px[x, y] = cor("#f6f1fa") if y < 13 else cor("#c6bdd5")
    return contorna(im)


def radio():
    return grade_cores([
        "............K...", "...........K....", "..........K.....", ".KKKKKKKKKKKKKK.", "KNNNNNNNNNNNNNNK", "KNKKKKKNttttttNK",
        "KNKxKxKNtRtttZNK", "KNKKxKKNttttttNK", "KNKxKxKNNNNNNNNK", "KNKKKKKNWNWNZZNK", "KnnnnnnnnnnnnnnK", ".KKKKKKKKKKKKKK.",
    ], {})


def losango():
    """O losango verde do The Sims."""
    linhas = ["....K....", "...K1K...", "...K1K...", "..K112K..", "..K112K..", ".K11223K.", ".K11223K.", "K1112233K"[:9],
              ".K22233K.", ".K22233K.", "..K223K..", "..K223K..", "...K3K...", "...K3K...", "....K...."]
    return grade_cores(linhas, {"1": "#b7f58a", "2": "#62d84e", "3": "#3aa04a"})


def bilhete():
    return grade_cores(["KKKKKKKKKK", "KttttttttK", "KtNNNNNNtK", "KttttttttK", "KtNNNNNttK", "KttttttttK", "KtNNNNttRK", "KtttttttrK",
                        "KKKKKKKKKK"], {"t": "#fff6dc"})


def nota():
    return grade(["...KKKK.", "...KRRK.", "...KRKK.", "...KRK..", "KKKKRK..", "KRRRRK..", "KRRRK...", ".KKK...."])


def congela_lago(im):
    """O lago da vila congelado: só a água do laguinho 3x3 muda de cor."""
    troca = {cor(a): cor(b) for a, b in (("#50a7e8", "#cdeaf7"), ("#4280dd", "#a9d3ec"), ("#4582c7", "#b6dcef"), ("#4d869b", "#93bfdc"),
                                         ("#54dbf6", "#e6f7fd"), ("#bbeee9", "#ffffff"))}
    px = im.load()
    for y in range(0, 48):
        for x in range(176, 224):
            px[x, y] = troca.get(px[x, y], px[x, y])
    for x0, y0, n in ((197, 20, 7), (203, 24, 4), (194, 29, 3)):       # riscos de patins
        for i in range(n):
            px[x0 + i, y0 - i // 2] = cor("#ffffff")


def gera_etapa2():
    gera_moradores()
    gera_capuz()
    folha("hb20", [hb20()])
    verm, bege = ("#e63f38", "#ba2d2f"), ("#ffffff", "#d8d0e0")
    folha("barraca_chocolate", [barraca(verm, bege, [(8, *CANECA), (16, *CANECA), (34, *CANECA)])])
    folha("barraca_doces", [barraca(("#4f9a72", "#3a7558"), ("#fff0c8", "#e0c890"), [(7, *PANETONE), (14, *BISCOITO), (32, *BISCOITO), (37, *PANETONE)])])
    folha("pinheirinho", [pinheirinho(0), pinheirinho(1)])
    folha("luzes_arvore", [luzes_da_arvore(0), luzes_da_arvore(1)])
    folha("lampadinhas", lampadinhas())
    folha("bengala", [bengala()])
    folha("boneco", [boneco()])
    folha("rena", [rena(0), rena(1)])
    folha("arco", [arco(0), arco(1)])
    folha("toldos", [toldo("#e63f38", "#ffffff"), toldo("#5ec8fc", "#ffffff")])
    folha("banco", [banco()])
    folha("nota", [nota()])
    folha("bilhete", [bilhete()])
    for nome, im in (("cama", cama()), ("radio", radio()), ("losango", losango())):
        folha_s(nome, [im], "casa")


if __name__ == "__main__":
    gera_protagonista()
    gera_cachorro("hachi", HACHI, 11, rabo(-4))
    gera_cachorro("slinky", SLINKY, 13, rabo(-4, -2))
    gera_cachorro("doguinho", DOGUINHO, 12, rabo(-5))
    gera_inverno()
    gera_natal()
    gera_etapa2()
    print("Arte gerada em assets/")
