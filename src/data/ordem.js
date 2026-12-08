import { estado } from './estado.js';

// A história tem ordem: cada mundo só abre depois do anterior, e a volta pra casa fecha tudo.
export const ORDEM = ['maracuja', 'cinema', 'academia'];

/** O mundo da vez, ou null quando ela já tem os três pedaços. */
export const proximoMundo = () => ORDEM.find((m) => !estado.fragmentos.includes(m)) ?? null;

/** Pode entrar? Vale o mundo da vez e os que ela já terminou (para passear). */
export const liberado = (mundo) => estado.fragmentos.includes(mundo) || mundo === proximoMundo();
