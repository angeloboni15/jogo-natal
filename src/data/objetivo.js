import { estado } from './estado.js';
import { TEXTOS } from './textos.js';

/** Frase de "o que fazer agora", mostrada no canto da tela. */
export function objetivoAtual(cena) {
  const t = TEXTOS.objetivos;
  const n = estado.fragmentos.length;
  if (n >= 3) return t.voltar;
  if (!estado.marcos.bilhete && n === 0) return cena === 'Casa' ? t.sair : t.bilhete;
  if (!estado.marcos.carteiro && n === 0) return t.carteiro;
  return t.pedacos.replace('{n}', n);
}
