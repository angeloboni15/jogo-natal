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

  // Easter eggs dos cachorros (GDD, seção 7)
  cachorros: {
    hachi: { nome: 'Hachi', falas: ['O Hachi está te olhando como se você devesse um petisco.'] },
    slinky: { nome: 'Slinky', falas: ['O Slinky está claramente tentando roubar uma trufa de maracujá.'] },
    doguinho: { nome: 'Doguinho', falas: ['O Doguinho está na frente da câmera e não pretende sair.'] },
  },

  // Só do mapinha de teste da Etapa 1. Sai do jogo na Etapa 2.
  teste: {
    placa: {
      nome: 'Placa',
      falas: [
        'Este é o mapinha de teste da Etapa 1.',
        'Ande por aí, esbarre nas casas e nas árvores e fale com o Hachi. Se fechar o jogo e abrir de novo, você volta para o mesmo lugar.',
      ],
    },
    arvore: { nome: 'Árvore de Natal', falas: ['A árvore de Natal da praça.'] },
  },
};
