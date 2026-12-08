# Projeto de Natal: Micro-RPG 2.5D

**Game Design Document — Versão 2.3** · Atualizado em 07/12/2026

Documento-mestre de concepção, narrativa, mecânicas e escopo técnico. É a fonte de verdade do projeto: o Claude Code deve ler este arquivo antes de cada etapa.

Gênero: Micro-RPG narrativo com puzzles | Plataforma: Android (Chrome) · PWA · GitHub Pages | Duração: 20–30 min

## 0. O que mudou da v2.0

- **Visual definido:** top-down com visão 3/4 (estilo Stardew Valley / Pokémon), pixel art fofa. Isométrico descartado.
- **Arte com custo zero (seção 3, v2.2):** cenários de pacotes gratuitos, personagens e itens desenhados pelo próprio Claude em código, ilustrações no Leonardo AI. Nenhuma ferramenta paga.
- **Plataforma:** Android (Chrome), instalável como app (PWA), com tela cheia e paisagem travada.
- **Carta física:** passa a ser lembrança. Ela não precisa decifrar nada; o jogo mostra a carta traduzida.
- **Cara de capuz (v2.3):** anônimo e discreto. Só duas pistas sobre ele: o manto do Corinthians e o HB20 estacionado torto.
- **Personagens (v2.3):** protagonista e cachorros redesenhados a partir das fotos reais. A base pronta está na pasta `arte-base/`.
- **Poema:** saem os versos prontos para escolher; ela escreve o próprio verso, como no filme.
- **Mapas:** cada mapa agora tem um layout (seção 6).
- **Trilha:** faixas geradas no Suno.
- **Novas seções:** cronograma até o Natal, checklist de teste no Android e lista de pendências.

## 1. Visão Geral e Pilares de Design

O projeto é um micro-RPG 2.5D narrativo com puzzles leves, feito como presente de Natal personalizado e integrado a uma caixa física. Não é um jogo comercial: é uma experiência curta, fofa e memorável, construída a partir dos gostos, dos cachorros e das piadas internas da presenteada.

**Sensação-alvo:** *"Ele fez isso pensando em mim."*

- **Personalização genuína:** cada região reflete uma faceta real dela, sem virar quiz de casal.
- **Fofo e leve:** humor gentil, só com piadas internas que ela conhece. Regra de ouro: se uma frase serviria para qualquer casal, ela sai do jogo.
- **Atmosfera natalina:** neve, luzinhas quentes, aconchego em toda a jornada.
- **Exploração leve, com a história em ordem (mudou em 07/12, a pedido do Angelo):** mapas pequenos e caprichados; maracujá → cinema → academia → casa, para o final ter peso. Os mundos terminados continuam abertos para passear.
- **Ponte físico + digital:** o jogo entrega a carta traduzida; o cartão impresso, com a carta em cifra, fica como lembrança.

## 2. Especificações Técnicas e Arquitetura

| Atributo | Definição |
|---|---|
| Perspectiva | Top-down com visão 3/4 (estilo Stardew Valley / Pokémon). Profundidade por ordenação: o que está mais embaixo na tela é desenhado na frente. Sem isométrico. |
| Estética | Pixel art fofa e aconchegante. Tiles de 16×16 px, personagens chibi com ~24 px de altura, paleta quente, contorno escuro suave. |
| Resolução | Interna de 480×270 (16:9), ampliada sem borrar (`pixelArt: true`). Escala FIT; a sobra da tela fica na cor de fundo da cena. |
| Plataforma alvo | Celular Android, navegador Chrome. Instalável como app (PWA): ícone na tela inicial, abre em tela cheia, funciona offline depois de instalado. |
| Orientação | Paisagem. Ao tocar em "Começar": tela cheia + trava em paisagem (Fullscreen API + `screen.orientation.lock`). Em retrato, mostra o aviso "Gira o celular". |
| Tela de título | Nome do jogo, "Toque para começar", "Continuar" (se houver save) e botão "Instalar jogo" (evento `beforeinstallprompt`). Se o botão não aparecer, instrução: menu (três pontinhos) → "Adicionar à tela inicial". |
| Controles | Joystick virtual no canto inferior esquerdo + botão de interação no inferior direito. Tocar no balão avança o diálogo. |
| Stack | Phaser 3 (última versão 3.x, arquivo local em `lib/`, sem CDN) + JavaScript puro em ES modules, sem etapa de build. |
| Textos | Todos os diálogos e textos ficam em um arquivo só (`src/data/textos.js`), para editar sem mexer no código. |
| Salvamento | LocalStorage automático: cena atual, itens, fragmentos, escolhas do trailer e o verso dela. Opção "Recomeçar" no menu. |
| Áudio | Faixas MP3 geradas no Suno, uma por mapa, em loop. Botão de mudo. O som só começa depois do primeiro toque (regra dos navegadores). |
| Hospedagem | GitHub Pages, repositório público (não há nada sensível no jogo). Acesso pelo QR code do livro-guia. |
| Duração alvo | 20 a 30 minutos (limite absoluto de 1 hora). |

**Estrutura de pastas sugerida:**

```text
index.html
manifest.webmanifest        sw.js (service worker, cache offline)
lib/phaser.min.js
src/main.js
src/scenes/   Boot, Titulo, Vila, Casa, Maracuja, Cinema, Academia, Caverna, Final, Creditos
src/ui/       Joystick, BotaoAcao, Dialogo, Escolha, TelaCheia
src/data/     textos.js, cifra.js, estado.js (save)
assets/       sprites/, tiles/, itens/, trailer/, audio/, ui/, icones/
arte-base/   sprites.json (grades + paleta), personagens.py, PNGs e prévia
```

> **Corte estrito de escopo:** sem combate, níveis/XP, árvore de habilidades, inventário complexo, ramificações de diálogo além de Sim/Não, nem IA de seguidores para os cachorros. O foco é exploração, diálogos curtos, minigames leves e descoberta.

## 3. Pipeline de Arte (custo zero)

Nenhuma ferramenta paga. A arte sai de três fontes gratuitas: pacotes de tiles, sprites desenhados pelo próprio Claude em código e ilustrações do Leonardo AI.

| Asset | Fonte | Observação |
|---|---|---|
| Cenários (vila, pomar, estúdio, sala, caverna) | Pacote gratuito top-down 16×16. Candidatos: Serene Village (LimeZu, itch.io), Tiny Town (Kenney, CC0) e packs de inverno grátis do itch.io (filtros "Free", "Top-Down", "16x16"). | Escolher uma família só e ler a licença de cada pacote. O que faltar (carteiras, refletor, forno), o Claude desenha na mesma paleta. |
| Protagonista | Base pronta em `arte-base/` (de frente); o Claude faz as outras direções | 18×24 px, chibi. Cachos volumosos castanho-avermelhados na altura dos ombros, risca no meio, bochechas bem rosadas, olhos castanhos, camisa de flanela xadrez verde e preta, cachecol vermelho. 4 direções × 3 quadros (parada + 2 passos). |
| Cachorros | Base pronta em `arte-base/` (sentados, de frente) | **Hachi:** pinscher pequeno preto e caramelo, sobrancelhas caramelo, olhar meio fechado de "julgamento", coleira vermelha. **Slinky:** preto e caramelo, orelhas enormes abertas pros lados, sorrisinho mostrando os dentes, bandana verde. **Doguinho:** maior, preto, orelhas caídas, olhos castanhos, queixo grisalho, mancha branca no peito, língua de fora. Animação: 2 quadros (respirando / abanando o rabo). |
| Figura de capuz e NPCs | Claude em código, no mesmo estilo e paleta da `arte-base/` | Só de frente, 2 quadros. |
| Itens e objetos | Claude em código | 16×16 px. |
| Slides do trailer (7) e fundo da tela final | Leonardo AI (plano grátis) | Ilustração única; mesmo prompt de estilo em todas. |
| Retratos nos balões (opcional) | Leonardo AI | Rosto do NPC ao lado do texto; imagem parada. |
| Ajustes manuais | Pixelorama ou Piskel (gratuitos, rodam no navegador) | Recolorir, corrigir pixel, montar spritesheet. |
| Fonte | Pixelify Sans (Google Fonts, gratuita) | Testar ç, ã, é, ô. |

**Como o Claude desenha os sprites.** Cada sprite é uma matriz de texto em que cada letra é uma cor da paleta (K = contorno, H = cabelo, S = pele, E = olho, B = bochecha...). Um script transforma as matrizes em PNG. É grátis, funciona na aba Code sem instalar nada, todos os personagens saem na mesma paleta, e mudar algo é só pedir ("cachos mais compridos", "gorro em vez de cachecol").

**Base pronta (`arte-base/`):** `sprites.json` traz a paleta e as grades da protagonista, do Hachi, do Slinky e do Doguinho, todos de frente; `personagens.py` gera os PNG; `previa_ampliada.png` mostra como ficaram. O Claude Code parte dessas grades para criar as outras direções, a animação de andar e os NPCs no mesmo estilo. Se o tileset escolhido tiver cores bem diferentes, ajustar a paleta, não o desenho.

**Prompt de estilo fixo para o Leonardo:**

```text
cute cozy pixel art, top-down 3/4 view, chibi proportions,
soft dark outline, warm winter palette, Stardew Valley inspired
```

**Cenário e estilo definidos (07/12):** o cenário é o Serene Village (LimeZu, CC BY 4.0) em `assets/tiles/serene-village` e os interiores vêm do Modern Interiors gratuito (LimeZu, uso não comercial) em `assets/tiles/modern-interiors`. A Vila Central usa a versão de inverno em `assets/tiles/inverno` (grama vira neve, neve nos telhados, resto da paleta igual), com árvore, luzinhas, guirlandas e presentes em `assets/natal`, neve caindo e brilho quente nas luzes. O Mundo do Maracujá usa uma versão dourada do Serene Village, em `assets/tiles/maracuja`. Os personagens foram redesenhados na proporção e paleta do LimeZu (protagonista com 16×24 px). Tudo isso é gerado por `arte-base/gerar_arte.py`. LimeZu entra na tela de créditos.

**Plano B para a protagonista:** o gerador LPC (Universal LPC Spritesheet Character Generator) é gratuito e já entrega andar em 4 direções, mas o estilo é maior e mais realista (64×64) e não combina tão bem com tiles 16×16 fofos. Exige créditos (CC-BY-SA).

**Placeholders:** enquanto a arte não fica pronta, cada etapa usa formas coloridas no lugar dos sprites. Trocar depois é só substituir arquivos. A arte nunca trava o código.

**Licenças:** os créditos dos pacotes (quando a licença pedir) entram na tela de créditos.

## 4. Integração Físico + Digital

| Elemento | Função na experiência |
|---|---|
| Caixa física com doces | Embalagem afetiva e recompensa sensorial do presente. |
| Livro-guia artesanal | 4 a 6 páginas: capa; "Como começar" (escanear o QR → tocar em "Instalar jogo" → abrir pelo ícone → girar o celular); controles; mapa da vila desenhado (opcional); última página com a tabela da cifra. |
| Jogo digital (web) | Conduz a coleta dos 3 fragmentos da chave e, no fim, mostra a carta traduzida. |
| Cartão de Natal com a carta cifrada | Lembrança física. Impresso, com a carta em Pigpen. Ela não precisa decifrar: o jogo mostra a tradução, e a chave aparece no jogo e no livro-guia para quem quiser conferir. |

**Mudou em 07/12:** a carta não será escrita à mão. É um **cartão de Natal impresso**, com o QR code na frente e a carta em Pigpen no verso. O PDF fica em `cartao/`, que não vai para o GitHub.

**Regras da cifra (Pigpen):**

- No cartão, a cifra vai sem acentos e com "c" no lugar de "ç"; números ficam em algarismos. A versão no jogo tem a acentuação normal.
- A tabela da cifra é feita uma vez (imagem em `assets/ui/cifra.png`) e usada no jogo e no livro-guia.
- O texto do jogo e o da carta física têm que ser idênticos: se mudar um, muda o outro.

## 5. Estrutura Narrativa e Loop de Gameplay

**Premissa:** a protagonista já vive na vila natalina, no estilo clássico de início de RPG, sem explicação de como chegou ali. O jogo abre com uma **cutscene curta**: noite nevada; uma figura de capuz caminha até a porta dela, deixa um bilhete brilhante e some na neve.

**Fluxo de progressão:**

1. **Despertar (Vila Central):** ela acorda em casa, sai, lê o bilhete na porta e conversa com o Carteiro na praça.
2. **Três mundos, nesta ordem:** Maracujá (oeste), Cinema (norte) e Academia / Sociedade dos Poetas Mortos (leste). Ela anda livre pela vila, sem seta no mapa (a seta tirava a ambientação). O Carteiro, na praça, conta o próximo passo para quem perguntar e só vem atrás dela se ela tentar ir fora de ordem. Com os três pedaços, ele vem dar a notícia e a câmera mostra a casa dela brilhando.
3. **Uma missão por mundo:** cada uma inspirada nos gostos dela; cada uma dá 1 dos 3 fragmentos da chave.
4. **Desfecho:** com os 3 fragmentos, ela volta para casa. Os fragmentos se encaixam na mesa da sala e abrem a tela final com a carta.

### O Cara de Capuz (anônimo)

Ninguém sabe quem é, e o jogo não insiste nisso. Só duas pistas discretas aparecem: o Carteiro viu o manto do Corinthians por baixo do capuz, e tem um HB20 estacionado torto na vila. A identidade fica para a carta e para os créditos.

## 6. Mapas, Mecânicas e Diálogos

### Mapa 1 — Vila Central (hub natalino)

**Ambientação:** 100% natalina: neve caindo, luzinhas quentes, árvore de Natal gigante na praça, casinhas, lojinhas e presentes. Contém a casa dela (início e fim), a praça e os três caminhos para os mundos. Tamanho aproximado: 40×28 tiles.

**Vila viva (pedido do Angelo, 07/12):** o mapa final tem que ser bem mais cheio e colorido que o mapinha de teste: muitas luzes de Natal coloridas (casas, árvores, cercas, caminhos), enfeites variados, lojinhas e moradores pela praça, além do Carteiro. Cachorros: um por mapa, nunca juntos. Na vila e na tela de título aparece só o Hachi. Os moradores conversam sobre o Natal e não precisam seguir a regra de ouro da seção 1 (se alguma fala ficar cringe, o Angelo pede para trocar). Um vizinho traz a única piada interna: o cara de capuz quieto que "parece autista" (a fala termina aí). Não usar "vovó" no jogo: a senhora da praça é a "Veinha simpática". As casas dos outros não abrem: "Essa casa não é sua. Xô, enxerida!"

```text
                 [ ESTÚDIO ]  (norte)
                      ||
     casinha  lojinha || lojinha  casinha
                      ||
 [POMAR] ======  PRAÇA: árvore de Natal  ====== [ACADEMIA]
 (oeste)           Carteiro    banco             (leste)
                      ||
   lago congelado     ||       HB20 torto
                      ||
                [ CASA DELA ]
                    Hachi
```

**Interior da casa** (12×9 tiles):

```text
 +------------------------------------------+
 |  cama          estante       arvorezinha |
 |                                          |
 |  rádio      sofá (lugar marcado)         |
 |               MESA DA SALA               |
 |  abajur com losango verde                |
 +----------------[ porta ]-----------------+
```

> **BILHETE NA PORTA**
>
> Tem uma carta esperando por você, mas ela tá trancada. A chave foi dividida em 3 pedaços e espalhada por aí. Dá uma volta pela vila.
>
> — Ass.: Anônimo

**Sem missão, ninguém sai da vila (pedido do Angelo, 07/12):** se ela tentar sair por qualquer caminho antes de ler o bilhete e falar com o Carteiro, ele vem correndo e para ela, como o Professor Oak em Pokémon FireRed. Se ela já leu o bilhete, ele dá o recado ali mesmo.

> **CARTEIRO — 0 FRAGMENTOS**
>
> Bom dia! Um cara de capuz passou aqui de madrugada.
>
> Pediu pra avisar que deixou três coisas pra você, cada uma num lugar. A primeira está no pomar, a oeste.
>
> Não vi o rosto, mas por baixo do capuz tava com o manto do Corinthians.

As falas com 1, 2 e 3 pedaços estão em `src/data/textos.js` (`carteiro`).

### Mapa 2 — Mundo do Maracujá (oeste)

**Visual (pedido do Angelo, com imagem de referência):** tudo amarelo e feito de maracujá. Chão com textura de casca, caminho calçado de sementes, lago e cascata de suco, maracujá gigante partido, gêiseres de suco, árvores douradas de tronco trançado, flores de maracujá, abelhas, forno e fonte em forma de fruta, luz dourada. A arte sai de `arte-base/arte_pomar.py`.

**Ambientação:** região tropical e fantástica, em contraste com a neve da vila. Pomar de maracujá, barraquinha de trufas, forno a lenha, mesa de piquenique e fonte. Tamanho aproximado: 32×22 tiles. A entrada fica na borda leste (de quem vem da vila).

```text
  barraquinha de trufas          POMAR
       (Slinky)              (árvore brilhante)
       [cobertura]             [maracujá]

  mesa de piquenique       FORNO A LENHA         ==> volta à vila
       [massa]              Pizzaiolo                (leste)

                    fonte
                  [jarra d'água]
```

> **PIZZAIOLO**
>
> Ei! Um cara de capuz passou aqui e deixou uma coisa comigo. Disse que é pra quem me ajudar com um pedido que eu não faço há muito tempo.
>
> Vai me ajudar? [Sim] [Não]
>
> **Sim:** Então colete os ingredientes pelo pomar. São quatro.
>
> **Não:** Eita. Volta aqui se mudar de ideia. O forno fica quente.

**Mecânica principal (coleta + culinária):**

- **Coleta (4 itens):** Maracujá Fresco (árvore brilhante), Massa Artesanal (mesa de piquenique), Cobertura Especial (perto das trufas) e Jarra de Água Gelada (fonte). Contador "Ingredientes: X/4" no canto.
- **Minigame de preparo (pedido do Angelo, 07/12: tem que parecer que ela está cozinhando, não só clicando):**
    1. **Pizza de maracujá**, na ordem Massa → Cobertura → Maracujá (ingrediente fora de ordem balança e volta pro lugar). Cada um tem seu gesto: abrir a massa com o rolo nas duas direções, espalhar a cobertura com a colher (que precisa ser molhada de novo), cortar os maracujás no ar sem acertar a abelha e colocar os pedaços nos círculos antes que sumam.
    2. **Forno:** tirar a pizza no ponto certo, nem crua nem queimada.
    3. **Suco de maracujá sem açúcar:** segurar para despejar a água até a faixa, mexer em círculos e a pegadinha [Adicionar açúcar] / [Sem açúcar]. Se escolher açúcar, o Pizzaiolo reclama e ela corrige.
    - Errar nunca faz perder o progresso: só repete aquele gesto. No fim, um comentário conforme os tropeços.
- **Recompensa:** 1º fragmento da chave.

> **PIZZAIOLO — PEGADINHA DO AÇÚCAR**
>
> Opa! O pedido dizia bem claro: sem açúcar. Tenta de novo?

> **PIZZAIOLO — FIM DA MISSÃO**
>
> Perfeito, do jeitinho do pedido. Toma, isso é seu.

### Mapa 3 — Mundo do Cinema (norte)

**Ambientação:** estúdio e bastidores de uma produção natalina: cenário falso com árvore de papelão, câmeras, refletores, claquete, ilha de edição e cadeira de direção. Tamanho aproximado: 28×18 tiles. A entrada fica na borda sul.

```text
  refletor      CENÁRIO NATALINO FALSO       refletor
                (árvore de papelão)
     câmera     Doguinho         câmera
                                           ilha de edição
  claquete     CADEIRA DE DIREÇÃO   Diretor
                      ||
               volta à vila (sul)
```

> **DIRETOR**
>
> Você tem cara de quem entende de cinema. Preciso de alguém pra dirigir o teaser do nosso filme de Natal.
>
> Um cara de capuz deixou uma coisa aqui pra quem topasse. Me ajuda? [Sim] [Não]
>
> **Sim:** Senta na cadeira de direção.
>
> **Não:** Tudo bem. A cadeira fica te esperando.

**Mecânica principal (teaser, 3 × 3 = 9 filmes):** ela escolhe o clima e a reviravolta. Cada par é um **filme diferente, com fio condutor** (pedido do Angelo, 07/12: a primeira versão ficou desconexa). Os textos estão em `src/data/textos.js` (`trailer.roteiros`).

| Clima | Sumiço da ceia | A carta | Os cachorros |
|---|---|---|---|
| **Comédia romântica** | *A Última Fatia:* dois tímidos viram suspeitos debaixo da mesa e dividem a última fatia. | *Do Seu Lado:* ela procura o inverno todo quem escreveu a carta, e ele estava bem ali, do lado. | *Operação Cupido:* os cachorros cansam de esperar e amarram os dois com as coleiras. |
| **Suspense** | *Farelos:* a trilha de farelos leva a uma mesa posta para dois na floresta. | *O Cara do Capuz:* é a história do próprio jogo. "Ela acha que está assistindo a um filme." | *Faro Fino:* três cachorros detetives encurralam o suspeito, que tinha petisco no bolso. |
| **Bastidores** | *Corta!:* o roteiro perdido estava dentro do panetone. | *Improviso:* o roteiro que chega tem uma frase só, "Fala do seu jeito." | *Sem Crachá:* os cachorros invadem o set e terminam no tapete vermelho. |

Estrutura de cada teaser: 2 planos de abertura, 1 de virada, 2 de desfecho, título com chamada e "Direção: Rayh. Qualquer semelhança com a realidade não é coincidência."

**Dirigir de verdade (mesmo espírito da cozinha):** entre as escolhas ela põe a mão na massa. Ordem: escolher o clima → puxar a claquete com força → filmar (arrastar a câmera e manter a estrela no quadro, espantando o Doguinho quando ele entra na frente) → escolher a virada → montar (cortar o filme bem na linha) → exibição. Errar só repete o gesto. Depois da missão, a cadeira deixa dirigir outro teaser e a Editora deixa rever o último.

**Visual:** estúdio de madeira inspirado na ilustração da Rayh na cadeira de direção. A arte sai de `arte-base/arte_estudio.py`, que também gera as versões leves das ilustrações em `assets/trailer/jogo`.

**Apresentação do trailer:** contagem 3-2-1 de filme antigo, barras de cinema, câmera passeando pela ilustração, texto letra por letra. Cada gênero tem ritmo próprio: romance calmo com neve, suspense escuro e lento, bastidores rápido com câmera na mão. No fim, botão "Assistir de novo". Som de projetor na Etapa 6.

**Ilustrações:** 17, em `assets/trailer` (3 de clima, 4 de virada, 9 de desfecho e a da direção). Os movimentos de câmera de cada filme estão em `src/cinema/planos.js`.

**Recompensa:** 2º fragmento da chave, depois da exibição.

> **DIRETOR — FIM DA MISSÃO**
>
> Que teaser! Você leva jeito. Toma, isso é seu.

### Mapa 4 — Academia / Sociedade dos Poetas Mortos (leste)

**Ambientação:** academia clássica de inverno inspirada no filme favorito dela: carteiras de madeira, estantes de livros, luz quente e uma caverna secreta iluminada por velas. Sala com ~24×16 tiles e caverna com ~16×12. A entrada fica na borda oeste.

```text
  ESTANTE   ESTANTE   [livro "Carpe Diem"]*   ESTANTE

  vila <==   carteira  carteira  carteira     MESA DO PROFESSOR
  (oeste)    carteira  carteira  carteira        Professor

  * o livro só brilha depois que ela sobe na mesa

  CAVERNA: velas em círculo, livro do Pritchard no centro,
           passagem de volta para a sala
```

> **PROFESSOR**
>
> Bem-vinda. Um ex-aluno escondeu um pedaço de chave nesta sala. Ele escondia tudo muito bem.
>
> Talvez seja preciso olhar a sala de outro ângulo.

**Como ficou (07/12):** de cima da mesa, ela passa uma luz dourada pelos livros e acha as letras de CARPE DIEM, e a estante desliza. Na caverna, puxa e rasga 3 páginas do manual, leva a chama até 7 velas (cada uma revela um pedaço do poema) e escreve o verso, que fica gravado na parede. **Surpresa:** quando ela volta, os alunos sobem nas carteiras, um a um: "Ó capitã! Minha capitã!". A arte sai de `arte-base/arte_academia.py`.

**Mecânica principal (perspectiva + o verso dela):**

1. **Olhar de outro ângulo (sala):** andando pelo chão, as estantes parecem comuns. Ao interagir com a mesa do professor e escolher [Subir na mesa], a câmera dá um leve zoom out com luz dourada e revela um livro brilhante com a inscrição "Carpe Diem". Interagir com o livro abre a passagem para a caverna.
2. **Rasgar o manual (caverna):** no centro há um livro: *"Como Medir a Perfeição de um Natal — Dr. J. Evans Pritchard"*. A página aberta mostra um gráfico ridículo (Decoração no eixo X, Ceia no eixo Y, Perfeição = área). Ela toca 3 vezes para rasgar; folhas voam.
3. **O verso dela:** as velas se acendem uma a uma e aparece o texto:

> **NA PAREDE DA CAVERNA**
>
> Que você está aqui — que a vida existe, e a identidade. Que o poderoso drama continua, e você pode contribuir com um verso.
>
> — Walt Whitman, "Ó Eu! Ó Vida!" (1892, domínio público; tradução livre)
>
> Qual vai ser o seu verso?

- Caixa de texto de até 120 caracteres, com os botões [Guardar verso] e [Pular].
- O verso fica salvo e aparece na tela final. Se ela pular, a tela final mostra "Carpe Diem." no lugar.
- **Recompensa:** 3º fragmento da chave.

## 7. Personagens, Referências e Easter Eggs

| Elemento | Localização | Papel / interação |
|---|---|---|
| Protagonista | Jogável em todo o mapa | Inspirada nela: cachos castanho-avermelhados, bochechas rosadas, camisa de flanela xadrez verde, cachecol vermelho. |
| Figura de capuz | Cutscene inicial | Nunca reaparece. Pistas: o manto do Corinthians (Carteiro) e o HB20 torto. |
| Hachi | Vila, perto da casa | "O Hachi está te olhando como se você devesse um petisco." |
| Slinky | Mundo do Maracujá | "O Slinky está claramente tentando roubar uma trufa de maracujá." |
| Doguinho | Mundo do Cinema | "O Doguinho está na frente da câmera e não pretende sair." |
| The Big Bang Theory | Casa dela | Sofá com almofada e bilhete do Dr. Sheldon Cooper: "Esse é o MEU lugar.", seguido de "Bazinga!" |
| The Sims | Casa dela | Abajur com o losango verde flutuando em cima. Só visual, sem interação. |
| Rádio | Casa dela | Abre a playlist de vocês no Spotify: https://open.spotify.com/playlist/2d1vHTsVRYSjldZR4cqS63 . A trilha do jogo são as versões feitas no Suno. |
| HB20 torto | Vila | "Um HB20 estacionado torto na neve. O dono deve estar ocupado com algo muito importante." |

## 8. Áudio

- **9 faixas do Suno (lista ampliada a pedido do Angelo):** `vila`, `maracuja`, `cozinha`, `estudio`, `filme-romance`, `filme-suspense`, `filme-bastidores`, `academia` e `final`. A filmagem usa `estudio`, e a casa usa `vila` mais baixinha. Essenciais, se faltar tempo: vila, maracuja, estudio, academia e final. Cada faixa só carrega quando ela chega naquele lugar.
- **Formato:** MP3 a 128 kbps; total abaixo de ~15 MB para carregar rápido no 4G.
- **Efeitos curtos** (passos na neve, coleta, papel rasgando, claquete, brilho dos fragmentos): pacotes gratuitos de efeitos sonoros.
- **Mudo** no canto da tela; o jogo lembra a escolha.
- **Plano B:** se o Suno recusar alguma música, gerar uma faixa original com o mesmo clima.

## 9. Desfecho e Tela Final

Ao pegar o 3º fragmento, o objetivo muda para **"Volte pra casa"**. Em casa, ao interagir com a mesa da sala, os três fragmentos se encaixam com uma animação de brilho e abrem a tela final, em sequência:

1. **A carta:** o texto em português, idêntico ao da carta física, com rolagem suave.
2. **O verso dela:** o que ela escreveu na caverna (ou "Carpe Diem.").
3. **Botão [Ver a chave da cifra]:** a tabela Pigpen → letra, para quem quiser conferir a carta física.
4. **Mensagem final:** "A carta de verdade tá na caixa. Essa aqui é só a tradução."
5. **Créditos:** "Feito por Angelo, pra você.", seguido dos créditos de assets.

**Como ficou (07/12):** em casa, ela arrasta os três pedaços até formar a chave, a chave abre o envelope e a carta desce devagar no papel (dá para arrastar com o dedo). Depois vêm o verso, a imagem dos dois com a mensagem final e os créditos. A mesa da sala deixa reler. A carta já é a definitiva. Falta a ilustração **`final-nos`** (colocar em `assets/final`, rodar `python arte-base/arte_academia.py` e trocar `TEM_FOTO` para `true` em `src/scenes/Final.js`); até lá aparece um desenho com os personagens do jogo.

> **Sobre a carta:** pronta em 07/12. O texto está em `final.carta`, no `textos.js`, e o cartão impresso tem o mesmo texto em Pigpen.

## 10. Roteiro de Desenvolvimento e Cronograma

Cada etapa é uma sessão independente na aba Code. Modelo de pedido para colar:

```text
Leia o GDD.md na raiz do repositório. Implemente somente a Etapa N.
Use formas coloridas no lugar da arte que ainda não existe.
Não comece as etapas seguintes. No fim, me diga como testar no celular.
```

| Etapa | Conteúdo | Datas |
|---|---|---|
| 0. Preparação (você) | Seguir o guia "Como começar": instalar o app do Claude e o Git, criar a conta no GitHub, montar a pasta do projeto com o kit, baixar o pacote de tiles. | 07–09/12 |
| 1. Fundação mobile-first | Sprites a partir da `arte-base/` (protagonista em 4 direções). Phaser com resolução 480×270, tela de título, "Toque para começar", tela cheia + paisagem, aviso de girar, joystick, botão de ação, colisão, caixa de diálogo, `textos.js`, salvamento. | 08–09/12 |
| 2. Vila + casa + cutscene | Mapa hub, interior da casa, cutscene do capuz, bilhete, Carteiro (falas por progresso), Hachi, sofá, abajur, rádio, HB20, transições entre mapas. | 10–11/12 |
| 3. Mundo do Maracujá | Mapa, Pizzaiolo com Sim/Não, coleta dos 4 itens, minigame da pizza e do suco, Slinky. | 12–13/12 |
| 4. Mundo do Cinema | Mapa, Diretor, seleção 3 × 3, player do trailer, Doguinho. | 14–15/12 |
| 5. Academia + caverna | Sala, Professor, subir na mesa com camada oculta, caverna, rasgar o livro, caixa de texto do verso. | 16–17/12 |
| 6. Final, áudio, PWA e deploy | Retorno à casa, tela final, créditos, faixas do Suno, manifest + service worker + botão "Instalar jogo", publicação no GitHub Pages, gerar o QR code. | 18–20/12 |
| 7. Teste e montagem | Teste no Android dela (ou num igual), ajustes, imprimir o QR, montar o livro-guia, imprimir o cartão de Natal. | 21–23/12 |

**Ordem de corte se atrasar:** easter eggs da casa → animação dos slides do trailer → música (fica só o botão da playlist). Os 3 mundos e a tela final não saem.

**Antes de cada envio para o GitHub:** rodar `node ferramentas/gerar_offline.mjs`. Ele atualiza o `sw.js`, que guarda o jogo no celular e avisa que há versão nova. Sem isso, quem já abriu o jogo continua vendo a versão antiga.

**Checklist de teste no Android:**

- [ ] O QR abre o jogo pela câmera do celular dela (ou de um Android igual).
- [ ] O botão "Instalar jogo" aparece e o ícone vai para a tela inicial.
- [ ] Abre em paisagem e em tela cheia. (Tela cheia ok no S23 do Angelo em 07/12; falta conferir no celular dela.)
- [ ] O som começa depois do toque; o mudo funciona.
- [ ] Fechar no meio e abrir de novo mantém o progresso.
- [ ] O joystick é confortável e os textos são legíveis sem zoom.
- [ ] A jogada completa leva de 20 a 30 minutos.
- [ ] Depois de instalado, funciona sem internet.

## 11. Pendências (só você pode fornecer)

O Claude avisa o Angelo no começo de cada etapa do que ela precisa, e de novo quando o prazo estiver perto.

- [x] **Nome do jogo:** Feliz Natal, Rayh.
- [x] **Nome dela no jogo:** Rayh (slide 3 do trailer e tela final).
- [x] **Pacote de tiles:** Serene Village + Modern Interiors (LimeZu).
- [x] **Conta no GitHub** criada.
- [x] **Link da playlist** no Spotify, para o rádio da casa (está na seção 7).
- [x] **Falas dos moradores da vila:** conversa leve de Natal, em `src/data/textos.js`.
- [x] **Cor do HB20:** o de verdade é branco, mas o desenho prata fica como está (decisão do Angelo).
- [x] **7 ilustrações do trailer** no Leonardo AI (em `assets/trailer`).
- [x] **Texto da carta** (em `src/data/textos.js`, `final.carta`).
- [x] **9 faixas do Suno**, em `assets/audio` (o jogo usa as versões leves de `assets/audio/jogo`).
- [x] **Ilustração `final-casa`.**
- [ ] **Ilustração `final-nos`** (a foto dos dois em pixel art): o Angelo vai tirar a foto na semana de 07/12 e gerar.
- [ ] **Celular Android** para o teste final (Etapa 7, 21/12).
