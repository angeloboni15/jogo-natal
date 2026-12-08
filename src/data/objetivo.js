import { estado } from './estado.js';
import { proximoMundo } from './ordem.js';
import { TEXTOS } from './textos.js';

const MUNDOS = { Pomar: 'maracuja', Estudio: 'cinema', Academia: 'academia', Caverna: 'academia' };

/** Frase de "o que fazer agora", mostrada no canto da tela. */
export function objetivoAtual(cena) {
  const t = TEXTOS.objetivos;
  const n = estado.fragmentos.length;
  if (estado.marcos.final) return t.fim;
  if (n >= 3) return cena === 'Casa' ? t.mesa : t.voltar;
  if (cena === 'Pomar' && !estado.fragmentos.includes('maracuja')) {
    if (!estado.marcos.pizza) return t.pizzaiolo;
    const tem = estado.itens.length;
    return tem < 4 ? t.ingredientes.replace('{n}', tem) : t.entregar;
  }
  if (cena === 'Estudio' && !estado.fragmentos.includes('cinema')) return estado.marcos.direcao ? t.cadeira : t.diretor;
  if (!estado.fragmentos.includes('academia')) {
    if (cena === 'Caverna') return t.livro;
    if (cena === 'Academia') return estado.marcos.livro ? t.passagem : estado.marcos.professor ? t.angulo : t.professor;
  }
  if (!estado.marcos.bilhete && n === 0) return cena === 'Casa' ? t.sair : t.bilhete;
  if (!estado.marcos.carteiro && n === 0) return t.carteiro;
  if (estado.fragmentos.includes(MUNDOS[cena])) return t.vila;         // já terminou o mundo em que está
  return t.ir[proximoMundo()].replace('{n}', n);
}
