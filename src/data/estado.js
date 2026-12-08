// Progresso do jogo, salvo sozinho no próprio celular (LocalStorage).
const CHAVE = 'feliz-natal-rayh';

const CENAS = ['Vila', 'Casa', 'Pomar', 'Estudio', 'Academia', 'Caverna'];      // lugares em que dá para continuar o jogo

const novo = () => ({
  versao: 1,
  cena: null, x: null, y: null, direcao: 'baixo',
  itens: [],
  fragmentos: [],
  trailer: { clima: null, virada: null },
  verso: null,
  marcos: {},                        // coisas já feitas: bilhete, carteiro, pizza...
});

export let estado = novo();

export function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo && salvo.versao === 1 && CENAS.includes(salvo.cena)) estado = { ...novo(), ...salvo };
  } catch { /* save ilegível ou armazenamento bloqueado: começa do zero */ }
  return estado;
}

export function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sem armazenamento */ }
}

export const temSave = () => Boolean(estado.cena);

export function recomecar() {
  estado = novo();
  try { localStorage.removeItem(CHAVE); } catch { /* sem armazenamento */ }
}
