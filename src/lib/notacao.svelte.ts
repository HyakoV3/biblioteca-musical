// A escolha dos nomes das notas (sílabas, letras ou automático), lembrada neste aparelho; sem nada guardado, automático. Ver `notacao.ts`.
import { CHAVE_NOTACAO, ehNotacao } from "./notacao";
import { preferenciaLembrada } from "./preferenciaLembrada.svelte";

export const notacao = preferenciaLembrada(CHAVE_NOTACAO, ehNotacao, "auto");
