// Progresso do jogo, salvo sozinho no próprio celular (LocalStorage).
const CHAVE = 'feliz-natal-rayh';

const novo = () => ({
  versao: 1,
  cena: null, x: null, y: null, direcao: 'baixo',
  itens: [],
  fragmentos: [],
  trailer: { clima: null, virada: null },
  verso: null,
});

export let estado = novo();

export function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo && salvo.versao === 1) estado = { ...novo(), ...salvo };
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
