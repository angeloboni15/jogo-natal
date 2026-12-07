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
    pedacos: 'Pedaços da chave: {n}/3',
    voltar: 'Volte pra casa',
    pizzaiolo: 'Fale com o Pizzaiolo',
    ingredientes: 'Ingredientes: {n}/4',
    entregar: 'Leve tudo pro Pizzaiolo',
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
      'Pediu pra avisar que deixou coisas pra você: no pomar a oeste, no estúdio ao norte e na academia a leste. A ordem tanto faz.',
      'Não vi o rosto, mas por baixo do capuz tava com o manto do Corinthians.',
    ],
    falta1: ['Achou mais um? Falta 1. O pomar fica a oeste, o estúdio ao norte e a academia a leste.'],
    faltam2: ['Achou mais um? Faltam 2. O pomar fica a oeste, o estúdio ao norte e a academia a leste.'],
    todos: ['Achou os três! Ele mandou dizer pra você voltar pra casa.'],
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
    // Provisório: cada aviso sai quando o mundo ficar pronto.
    fechadoEstudio: { nome: '', falas: ['A neve fechou o caminho do estúdio. (Este mundo chega na Etapa 4.)'] },
    fechadoAcademia: { nome: '', falas: ['A neve fechou o caminho da academia. (Este mundo chega na Etapa 5.)'] },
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
    cama: { nome: 'Cama', falas: ['Ainda está quentinha. Mas hoje não é dia de ficar deitada.'] },
    estante: { nome: 'Estante', falas: ['Livros, muitos livros.'] },
    lareira: { nome: 'Lareira', falas: ['O fogo estala baixinho.'] },
    arvore: { nome: 'Arvorezinha', falas: ['Pequena, mas cheia de luzinhas.'] },
  },
};

export const LINKS = {
  playlist: 'https://open.spotify.com/playlist/2d1vHTsVRYSjldZR4cqS63',
};
