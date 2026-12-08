// Como se numeram as oitavas (Lá4 ou Lá3 para os 440 Hz), lembrado neste aparelho; sem nada guardado, a científica (c4). Ver `notacao.ts`.
import { CHAVE_NUMERACAO, ehNumeracao } from "./notacao";
import { preferenciaLembrada } from "./preferenciaLembrada.svelte";

export const oitavas = preferenciaLembrada(CHAVE_NUMERACAO, ehNumeracao, "c4");
