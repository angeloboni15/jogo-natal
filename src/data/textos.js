// TODOS os textos do jogo ficam aqui. Pode mudar o que está entre aspas à vontade.
// Cada item de "falas" é um balão de diálogo.
export const TEXTOS = {
  jogo: {
    tituloLinha1: 'Feliz Natal,',
    tituloLinha2: 'Rayh',
    nomeDela: 'Rayh',
  },

  titulo: {
    tocar: 'Toque para começar',
    continuar: 'Continuar',
    recomecar: 'Recomeçar',
    confirmar: 'Apagar o progresso e começar de novo?',
    sim: 'Sim',
    nao: 'Não',
    instalar: 'Instalar jogo',
    comoInstalar: 'Pra instalar: menu do Chrome (três pontinhos) e "Adicionar à tela inicial"',
  },

  avisos: {
    girar: 'Gira o celular',
    menu: 'Menu',
    telaCheia: 'Tela cheia',
  },

  objetivos: {
    sair: 'Saia de casa',
    bilhete: 'Leia o bilhete na sua porta',
    carteiro: 'Fale com o Carteiro na praça',
    vila: 'Volte pra vila',
    // para onde ir agora; {n} é quantos pedaços ela já tem
    ir: {
      maracuja: 'Vá ao pomar, a oeste ({n}/3)',
      cinema: 'Vá ao estúdio, ao norte ({n}/3)',
      academia: 'Vá à academia, a leste ({n}/3)',
    },
    voltar: 'Volte pra casa',
    pizzaiolo: 'Fale com o Pizzaiolo',
    ingredientes: 'Ingredientes: {n}/4',
    entregar: 'Leve tudo pro Pizzaiolo',
    diretor: 'Fale com o Diretor',
    cadeira: 'Sente na cadeira de direção',
    professor: 'Fale com o Professor',
    angulo: 'Olhe a sala de outro ângulo',
    passagem: 'Entre na passagem secreta',
    livro: 'Veja o livro no centro',
    mesa: 'Vá até a mesa da sala',
    fim: 'Feliz Natal!',
  },

  abertura: {
    pular: 'Toque para pular',
  },

  bilhete: {
    nome: 'Bilhete',
    falas: [
      'Tem uma carta esperando por você, mas ela tá trancada.',
      'A chave foi dividida em 3 pedaços e espalhada por aí. Dá uma volta pela vila.',
      '— Ass.: Anônimo',
    ],
  },

  carteiro: {
    nome: 'Carteiro',
    // antes de ela ler o bilhete
    antes: ['Bom dia! Tem um bilhete esperando por você na porta da sua casa.', 'Dá uma lida e depois volta aqui pra falar comigo.'],
    // quando ela tenta sair da vila sem pegar a missão
    impede: [
      'Ei! Espera aí! Não vai saindo da vila assim!',
      'Tem um bilhete esperando por você na porta da sua casa. Lê primeiro e depois vem falar comigo na praça.',
    ],
    alcancou: 'Ei! Espera! Ufa... Você já leu o bilhete, né? Tenho um recado pra você.',
    nenhum: [
      'Bom dia! Um cara de capuz passou aqui de madrugada.',
      'Pediu pra avisar que deixou três coisas pra você, cada uma num lugar. A primeira está no pomar, a oeste.',
      'Não vi o rosto, mas por baixo do capuz tava com o manto do Corinthians.',
    ],
    // o próximo passo, quando ela fala com ele na praça (com os três pedaços, ele vem até ela)
    faltam2: [
      'Opa, que cheiro bom de maracujá! Então você achou o primeiro pedaço.',
      'O segundo está no estúdio, ao norte. O cara de capuz disse que lá ninguém entende mais de cinema do que você.',
    ],
    falta1: [
      'Dois pedaços! Já tem gente na praça falando do seu teaser.',
      'O último está na academia, a leste. Ele me pediu pra deixar esse por fim. Disse que era o mais importante.',
    ],
    todos: [
      'Você achou os três!',
      'Ele mandou um último recado: volta pra casa.',
      'E olha, entrego carta há trinta anos. Nunca vi ninguém tão nervoso por causa de uma.',
    ],
    // quando ela tenta ir a um mundo que ainda não é a vez
    foraDeOrdem: {
      maracuja: ['Ei, por aí ainda não! O cara de capuz foi bem claro: primeiro, o pomar. Fica a oeste.'],
      cinema: ['Ei, por aí ainda não! Agora é a vez do estúdio. Fica ao norte.'],
    },
  },

  // Easter eggs dos cachorros (GDD, seção 7)
  cachorros: {
    hachi: { nome: 'Hachi', falas: ['O Hachi está te olhando como se você devesse um petisco.'] },
    slinky: { nome: 'Slinky', falas: ['O Slinky está claramente tentando roubar uma trufa de maracujá.'] },
    doguinho: { nome: 'Doguinho', falas: ['O Doguinho está na frente da câmera e não pretende sair.'] },
  },

  // Moradores da vila: conversa leve de Natal. Pode trocar à vontade.
  moradores: {
    chocolate: {
      nome: 'Moça do chocolate',
      falas: ['Chocolate quente, bem cremoso! Em dezembro ele fica mais gostoso. É científico.', 'Toma um golinho. No Natal é por conta da casa.'],
    },
    doceiro: {
      nome: 'Doceiro',
      falas: ['Panetone, biscoito, rabanada! Tudo quentinho!', 'Só não me pergunta se panetone é melhor com fruta ou com chocolate. Essa vila já brigou por menos.'],
    },
    cantor: {
      nome: 'Cantor da praça',
      falas: ['Jingle bell, jingle bell, jingle jingle bell! Me apresento, sou o Teteu, o seu Papai Noel!', 'Seu presente é *censurado*.'],
    },
    vovo: {
      nome: 'Veinha simpática',
      falas: ['Que época boa, né, minha filha? Fica todo mundo mais bonzinho.', 'Pelo menos até o dia 26.'],
    },
    luzes: {
      nome: 'Moça das luzinhas',
      falas: ['Gostou das luzes? Fui eu que pendurei. Todas. Uma por uma.', 'Quando liguei na tomada, só uma não acendeu. Adivinha se não era a primeira.'],
    },
    menino: {
      nome: 'Menino',
      falas: ['Olha, moça! Sem as mãos!', 'Eu pedi neve pro Papai Noel. Funcionou MUITO.'],
    },
    vizinho: {
      nome: 'Vizinho',
      falas: [
        'O cara de capuz? Ficou dez minutos do meu lado vendo a neve cair. Não deu um pio.',
        'Contei pra uma moça e ela riu: "ih, conheço um assim, parece autista".',
      ],
    },
  },

  vila: {
    hb20: { nome: 'HB20', falas: ['Um HB20 estacionado torto na neve. O dono deve estar ocupado com algo muito importante.'] },
    arvore: { nome: 'Árvore de Natal', falas: ['A árvore de Natal da praça. Dá pra ver a estrela de qualquer canto da vila.'] },
    boneco: { nome: 'Boneco de neve', falas: ['Ele parece feliz. Faz sentido, com esse frio.'] },
    casaAlheia: { nome: 'Toc, toc', falas: ['Essa casa não é sua. Xô, enxerida!'] },
    placaPomar: { nome: 'Placa', falas: ['Pomar, a oeste.'] },
    placaEstudio: { nome: 'Placa', falas: ['Estúdio, ao norte.'] },
    placaAcademia: { nome: 'Placa', falas: ['Academia, a leste.'] },
  },

  // Mundo do Maracujá
  pomar: {
    pedido: {
      nome: 'Pizzaiolo',
      falas: [
        'Ei! Um cara de capuz passou aqui e deixou uma coisa comigo. Disse que é pra quem me ajudar com um pedido que eu não faço há muito tempo.',
        'Vai me ajudar?',
      ],
    },
    aceitou: { nome: 'Pizzaiolo', falas: ['Então colete os ingredientes pelo pomar. São quatro.'] },
    recusou: { nome: 'Pizzaiolo', falas: ['Eita. Volta aqui se mudar de ideia. O forno fica quente.'] },
    falta: { nome: 'Pizzaiolo', inicio: 'Ainda falta: ' },
    cozinhar: { nome: 'Pizzaiolo', falas: ['Trouxe tudo! Então lava a mão e vem pra cozinha.'] },
    fim: { nome: 'Pizzaiolo', falas: ['Perfeito, do jeitinho do pedido. Toma, isso é seu.'] },
    depois: { nome: 'Pizzaiolo', falas: ['Pizza de maracujá com suco sem açúcar. Nunca vi um pedido tão certeiro.'] },
    itens: {
      maracuja: { nome: 'Maracujá Fresco', dica: 'o maracujá da árvore brilhante' },
      massa: { nome: 'Massa Artesanal', dica: 'a massa na mesa de piquenique' },
      cobertura: { nome: 'Cobertura Especial', dica: 'a cobertura perto das trufas' },
      agua: { nome: 'Jarra de Água Gelada', dica: 'a água gelada da fonte' },
    },
    pegou: 'Pronto, peguei! Agora são {n} de 4.',
    pegouTudo: 'Pronto, peguei! Era o último ingrediente.',
    trufeira: {
      nome: 'Moça das trufas',
      falas: ['Trufa de maracujá, fresquinha! Hoje eu fiz doze.', 'Agora só tem onze. E tem um cachorro orelhudo fazendo cara de inocente.'],
    },
    gigante: { nome: 'Maracujá gigante', falas: ['Dá pra fazer suco pra vila inteira com um só.'] },
    placa: { nome: 'Placa', falas: ['Vila, a leste. Leve casaco.'] },
  },

  // Minigame da cozinha
  cozinha: {
    proximo: ['O que vai primeiro na pizza?', 'E agora?', 'Pra finalizar...'],
    massa: 'Massa', cobertura: 'Cobertura', maracuja: 'Maracujá',
    erros: { massa: 'Opa, a massa vem primeiro!', cobertura: 'Calma, antes vem a cobertura!', maracuja: 'Agora é a vez do maracujá!' },
    abrir: 'Passe o rolo pra abrir a massa',
    abrirLados: 'Agora pros lados!',
    abrirAltura: 'Agora pra cima e pra baixo!',
    molhar: 'Molhe a colher na cobertura',
    espalhar: 'Espalhe por toda a massa',
    acabou: 'Acabou! Molhe a colher de novo',
    cortar: 'Corte os maracujás no ar!',
    abelha: 'A abelha não!',
    distribuir: 'Toque nos círculos antes que sumam',
    escapou: 'Escapou! Mais rápido!',
    forno: 'Tire quando estiver no ponto',
    tirar: 'Tirar do forno',
    crua: 'crua', ponto: 'no ponto', queimada: 'queimou',
    cedo: 'Ainda está pálida. Volta pro forno!',
    tarde: 'Passou do ponto! Raspa e tenta de novo',
    pronta: 'Que cheiro bom!',
    encher: 'Segure pra despejar a água até a faixa',
    maisAgua: 'Só mais um pouquinho...',
    transbordou: 'Passou da faixa! De novo',
    mexer: 'Agora mexa, fazendo círculos',
    pergunta: 'E o açúcar?',
    comAcucar: 'Adicionar açúcar', semAcucar: 'Sem açúcar',
    reclama: { nome: 'Pizzaiolo', falas: ['Opa! O pedido dizia bem claro: sem açúcar. Tenta de novo?'] },
    // comentário final, conforme os tropeços no caminho
    notas: ['Nota 10! Nem eu faço assim.', 'Ficou uma delícia!', 'Com cara de caseira. Adorei!'],
  },

  // Mundo do Cinema
  estudio: {
    pedido: {
      nome: 'Diretor',
      falas: [
        'Você tem cara de quem entende de cinema. Preciso de alguém pra dirigir o teaser do nosso filme de Natal.',
        'Um cara de capuz deixou uma coisa aqui pra quem topasse. Me ajuda?',
      ],
    },
    aceitou: { nome: 'Diretor', falas: ['Senta na cadeira de direção.'] },
    recusou: { nome: 'Diretor', falas: ['Tudo bem. A cadeira fica te esperando.'] },
    fim: { nome: 'Diretor', falas: ['Que teaser! Você leva jeito. Toma, isso é seu.'] },
    depois: { nome: 'Diretor', falas: ['O estúdio inteiro já viu o seu teaser. Teve gente que pediu bis.'] },
    cadeira: { nome: 'Cadeira de direção', falas: ['Está vazia. Melhor falar com o Diretor antes de sentar.'] },
    outro: { nome: 'Cadeira de direção', falas: ['Quer dirigir outro teaser?'] },
    cinegrafista: {
      nome: 'Cinegrafista',
      falas: ['Faz três horas que o cachorro não sai da frente da câmera.', 'A gente desistiu e colocou ele no elenco.'],
    },
    figurinista: {
      nome: 'Figurinista',
      falas: ['Tenho roupa de Papai Noel, de duende e de rena.', 'Essa sua camisa xadrez já está perfeita pro filme. Nem mexe.'],
    },
    editora: { nome: 'Editora', falas: ['Quando o teaser ficar pronto, ele passa por aqui. Já fiz até pipoca.'] },
    rever: { nome: 'Editora', falas: ['O seu teaser está aqui, guardadinho. Quer assistir de novo?'] },
    arvore: { nome: 'Árvore de papelão', falas: ['De frente, é uma árvore de Natal. De lado, é um papelão.'] },
    claquete: { nome: 'Claquete', falas: ['Cena 1, tomada 47. O motivo das outras 46 está escrito embaixo: "cachorro".'] },
    lanche: { nome: 'Mesa do lanche', falas: ['Chocolate quente, panetone e biscoito. Cinema é coisa séria.'] },
  },

  // Dirigindo o teaser
  filmagem: {
    escolhaClima: 'Qual é o clima do filme?',
    escolhaVirada: 'E qual é a reviravolta?',
    claquete: 'Puxe a claquete pra baixo, com força!',
    maisForte: 'Mais força! Quero ouvir o barulho',
    direcao: 'Direção', filme: 'Filme de Natal', cena: 'Cena 1', tomada: 'Tomada 48',
    acao: 'AÇÃO!',
    filmar: 'Arraste a câmera e siga a estrela',
    rec: 'REC',
    doguinho: 'O Doguinho! Toque nele pra ele sair',
    corta: 'Corta! Ficou lindo!',
    montar: 'Toque pra cortar bem na linha',
    foraDaLinha: 'Fora da linha!',
    cartaz: 'O filme vai se chamar...',
    pronto: 'Teaser pronto! Apaguem as luzes...',
  },

  // O teaser: 3 climas x 3 viradas = 9 filmes diferentes.
  trailer: {
    clima: { romance: 'Comédia romântica', suspense: 'Suspense', bastidores: 'Bastidores' },
    apresenta: 'A Vila Filmes apresenta',
    estreia: 'Neste Natal, num estúdio perto de você',
    direcao: 'Direção: {nome}.',
    semelhanca: 'Qualquer semelhança com a realidade não é coincidência.',
    deNovo: 'Assistir de novo',
    continuar: 'Continuar',

    // pitch: o que aparece no cartaz da reviravolta. falas: uma por plano (2 de abertura, 1 de virada, 2 de desfecho).
    roteiros: {
      romance: {
        ceia: {
          pitch: 'Sobrou só uma fatia',
          titulo: 'A Última Fatia',
          chamada: 'Uma história de amor com recheio.',
          falas: [
            'Ele nunca puxou assunto.',
            'Ela nunca olhou pro lado.',
            'Até que, na noite da ceia, todas as sobremesas sumiram.',
            'Sobrou uma fatia. E dois suspeitos debaixo da mesa.',
            '"Se você não contar, eu divido."',
          ],
        },
        carta: {
          pitch: 'Chega uma carta sem nome',
          titulo: 'Do Seu Lado',
          chamada: 'Tem gente que fala pouco. E escreve muito.',
          falas: [
            'Todo dia, o mesmo banco.',
            'Todo dia, a mesma falta de coragem.',
            'Então apareceu uma carta. Sem nome. Sem remetente.',
            'Ela passou o inverno inteiro procurando quem escreveu.',
            'Ele passou o inverno inteiro bem ali, do lado.',
          ],
        },
        cachorros: {
          pitch: 'Três cachorros têm um plano',
          titulo: 'Operação Cupido',
          chamada: 'Eles não mordem. Eles juntam.',
          falas: [
            'Duas pessoas. Um banco. Nenhuma palavra.',
            'Já fazia três invernos.',
            'Os cachorros cansaram de esperar.',
            'O plano era simples: três coleiras e muita correria.',
            'O nó, até hoje, ninguém conseguiu desfazer.',
          ],
        },
      },
      suspense: {
        ceia: {
          pitch: 'Uma trilha de farelos',
          titulo: 'Farelos',
          chamada: 'Siga a trilha. Leve um garfo.',
          falas: [
            'Meia-noite. Alguém anda pela vila.',
            'Ninguém sabe o nome. Ninguém viu o rosto.',
            'De manhã, não sobrou uma sobremesa.',
            'Só uma trilha de farelos, entrando na floresta.',
            'E, no fim dela, uma mesa posta. Pra dois.',
          ],
        },
        carta: {
          pitch: 'Ele deixou uma carta trancada',
          titulo: 'O Cara do Capuz',
          chamada: 'Baseado em fatos que ainda estão acontecendo.',
          falas: [
            'Ele veio de madrugada.',
            'Entrou na vila. Não levou nada.',
            'Deixou uma carta. E trancou.',
            'Três pistas espalhadas. Só uma pessoa capaz de juntar.',
            'Ela acha que está assistindo a um filme.',
          ],
        },
        cachorros: {
          pitch: 'Três detetives de quatro patas',
          titulo: 'Faro Fino',
          chamada: 'Caso encerrado. De barriga pra cima.',
          falas: [
            'Um vulto na neve.',
            'Uma vila inteira de porta trancada.',
            'E os três melhores detetives que o orçamento permitiu.',
            'Eles seguiram cada pegada, até encurralar o suspeito.',
            'Ele confessou tudo: tinha petisco no bolso.',
          ],
        },
      },
      bastidores: {
        ceia: {
          pitch: 'Comeram o cenário',
          titulo: 'Corta!',
          chamada: 'Nunca uma fatia salvou tanta gente.',
          falas: [
            'Dez minutos pra estreia.',
            'O roteiro sumiu.',
            'E alguém comeu a ceia do cenário.',
            'Sobrou um panetone. E uma equipe inteira de suspeitos.',
            'O roteiro estava no recheio.',
          ],
        },
        carta: {
          pitch: 'O roteiro tem uma frase só',
          titulo: 'Improviso',
          chamada: 'As melhores falas não estavam escritas.',
          falas: [
            'Dez minutos pra estreia. Nenhum roteiro.',
            'Ninguém no estúdio sabia o que dizer.',
            'Aí chegou um envelope. Dentro, uma frase só.',
            '"Fala do seu jeito."',
            'Ela largou o papel. E o estúdio inteiro parou pra ouvir.',
          ],
        },
        cachorros: {
          pitch: 'O elenco late',
          titulo: 'Sem Crachá',
          chamada: 'O elenco trabalhou por petisco.',
          falas: [
            'Um roteiro perdido.',
            'Um elenco em fuga.',
            'E três cachorros que entraram sem crachá.',
            'Ninguém conseguiu tirar eles da frente da câmera.',
            'Na estreia, ninguém conseguiu tirar do tapete vermelho.',
          ],
        },
      },
    },
  },

  // Academia / Sociedade dos Poetas Mortos
  academia: {
    professor: {
      nome: 'Professor',
      falas: [
        'Bem-vinda. Um ex-aluno escondeu um pedaço de chave nesta sala. Ele escondia tudo muito bem.',
        'Talvez seja preciso olhar a sala de outro ângulo.',
      ],
    },
    achou: { nome: 'Professor', falas: ['Você viu o que ninguém vê do chão. A passagem é sua.'] },
    depois: { nome: 'Professor', falas: ['A turma não fala de outra coisa. Só do seu verso.'] },
    mesaAntes: { nome: 'Mesa do Professor', falas: ['A mesa do Professor. Melhor falar com ele antes de mexer aqui.'] },
    mesa: { nome: 'Mesa do Professor', falas: ['Subir na mesa?'] },
    mesaDepois: { nome: 'Mesa do Professor', falas: ['Ficou a marca da sua bota. O Professor disse pra não limpar.'] },
    deCima: { nome: '', falas: ['Daqui de cima, a sala é outra.', 'Tem alguma coisa escrita nos livros...'] },
    estante: { nome: 'Estante', falas: ['Livros, do chão ao teto. Daqui, parecem todos iguais.'] },
    quadro: { nome: 'Quadro', falas: ['Está escrito: "A poesia não é enfeite. É motivo."'] },
    aluno1: { nome: 'Aluno', falas: ['Eu ia ler um poema pra turma. Fiquei com vergonha e li o cardápio. Aplaudiram.'] },
    aluno2: { nome: 'Aluno', falas: ['O Professor mandou cada um achar a própria voz. A minha está meio rouca, é o frio.'] },
    aluno3: { nome: 'Aluna', falas: ['Reparou que o Professor nunca fica atrás da mesa?', 'Ele diz que o melhor lugar é em cima dela.'] },
    aluno4: { nome: 'Aluna', falas: ['Escrevi um poema de Natal. Rimei "panetone" com "telefone". Estou muito orgulhosa.'] },
    // quando ela volta da caverna
    capita: { nome: 'Aluno', falas: ['Ó capitã! Minha capitã!'] },
    despedida: { nome: 'Professor', falas: ['Obrigado, capitã.', 'Agora vai. Tem alguém esperando você voltar pra casa.'] },
    ateLogo: { nome: 'Professor', falas: ['Obrigado, capitã.', 'Agora vai. Ainda tem coisa esperando por você lá fora.'] },
  },
  perspectiva: {
    aviso: 'Passe a luz pelos livros e ache as letras',
    palavra: 'CARPE DIEM',
    traducao: 'Aproveite o dia.',
  },
  caverna: {
    livro: { nome: 'Livro', falas: ['"Como Medir a Perfeição de um Natal", do Dr. J. Evans Pritchard.', 'Alguém deixou um recado na capa: "Rasga."'] },
    depois: { nome: 'Pedestal', falas: ['Só sobrou a capa. As velas continuam acesas.'] },
  },
  ritual: {
    avisos: ['Segure a página e puxe com vontade!', 'Mais uma!', 'Essa aqui merece!'],
    livre: 'Agora sim!',
    paginas: [
      { titulo: 'Como Medir a Perfeição de um Natal', sub: 'Dr. J. Evans Pritchard', eixoX: 'Decoração', eixoY: 'Ceia', area: 'Perfeição' },
      { titulo: 'Tabela 1: limites recomendados', linhas: ['Abraços por visita: 2 (dois).', 'Duração de cada abraço: 1,5 s.', 'Risadas altas: evitar.', 'Filme repetido todo ano: proibido.'] },
      { titulo: 'Tabela 2: pontos perdidos', linhas: ['Repetir a sobremesa: menos 10.', 'Cachorro embaixo da mesa: menos 20.', 'Presente feito à mão: não pontua.', 'Chorar de emoção: eliminação.'] },
    ],
    acender: 'Leve a chama até cada vela',
    poema: ['Que você está aqui,', 'que a vida existe,', 'e a identidade.', 'Que o poderoso drama', 'continua,', 'e você pode contribuir', 'com um verso.'],
    autor: '— Walt Whitman, "Ó Eu! Ó Vida!"',
    pergunta: 'Qual vai ser o seu verso?',
    dica: 'Escreva aqui o seu verso',
    guardar: 'Guardar verso',
    pular: 'Pular',
  },

  // O final, na mesa da sala
  final: {
    montar: 'Junte os três pedaços da chave',
    // A carta do Angelo. Cada item é um parágrafo. O cartão impresso, em cifra, tem este mesmo texto:
    // se mudar aqui, tem que mudar lá.
    carta: [
      '2026 finalmente chega ao fim, um ano que poderia ter sido extremamente normal, estressante e que só serviria pra cumprir tabela. Se não fosse por um detalhe: eu conheci você.',
      'Desde o primeiro momento que te vi, conforme já comentei, te achei radiante. Com um brilho e um carisma únicos, um jeito incrível de ver o mundo e com um senso de responsabilidade que admirei desde o primeiro momento.',
      'Conversar com você me acalma, adoro te incluir no meu mundo e amo também quando você me inclui no seu.',
      'Espero que tenha gostado desse pequeno jogo que fiz pra você, pra sempre se recordar desse nosso primeiro Natal namorando, mesmo quando estivermos velhinhos, com 80 anos, brigando com os gatos.',
      'Agradeço por estar comigo, por ser essa pessoa maravilhosa.',
      'Angelo',
    ],
    verCifra: 'Ver a chave da cifra',
    seguir: 'Continuar',
    cifra: 'A chave do seu cartão de Natal',
    fechar: 'Voltar pra carta',
    seuVerso: 'O seu verso:',
    semVerso: 'Carpe Diem.',
    mensagem: 'A carta de verdade tá na caixa. Essa aqui é só a tradução.',
    feitoPor: 'Feito por Angelo, pra você.',
    creditos: [
      'Estrelando: Rayh, Hachi, Slinky e Doguinho',
      'Cenários: Serene Village (CC BY 4.0, adaptado) e Modern Interiors, de LimeZu',
      'Ilustrações: Leonardo AI  ·  Músicas: Suno',
      'Poema: Walt Whitman, em tradução livre',
      'Feito com Phaser  ·  Letras: Pixelify Sans',
      'Programação e pixel art: Claude, dirigido pelo Angelo',
    ],
    voltar: 'Voltar pra casa',
  },

  chave: {
    ganhou: ['1º pedaço da chave!', '2º pedaço da chave!', '3º pedaço da chave!'],
    continuar: 'Toque para continuar',
  },

  casa: {
    sofa: {
      nome: 'Sofá',
      falas: [
        'Tem um bilhete na almofada: "Esse é o MEU lugar. Nem perto demais da lareira, nem longe demais. Ass.: Dr. Sheldon Cooper."',
        'Bazinga!',
      ],
    },
    radio: { nome: 'Rádio', falas: ['Está sintonizado na playlist "Doce Caos". Quer ouvir no Spotify?'] },
    mesa: { nome: 'Mesa da sala', falas: ['A mesa da sala. Está vazia, por enquanto.'] },
    mesaPronta: { nome: 'Mesa da sala', falas: ['Os três pedaços da chave começaram a brilhar.'] },
    mesaDeNovo: { nome: 'Mesa da sala', falas: ['A carta está aqui. Quer ler de novo?'] },
    cama: { nome: 'Cama', falas: ['Ainda está quentinha. Mas hoje não é dia de ficar deitada.'] },
    estante: { nome: 'Estante', falas: ['Livros, muitos livros.'] },
    lareira: { nome: 'Lareira', falas: ['O fogo estala baixinho.'] },
    arvore: { nome: 'Arvorezinha', falas: ['Pequena, mas cheia de luzinhas.'] },
  },
};

export const LINKS = {
  playlist: 'https://open.spotify.com/playlist/2d1vHTsVRYSjldZR4cqS63',
};
