// Preferências do último hino aberto e do filtro de ruído do Gravador, guardadas no aparelho (localStorage).

import { gravarTexto, lerTexto } from "./armazenamento";
import { FILTRO_PADRAO, lerFiltro, type FiltroDeRuido } from "./filtroDeRuido";

const ehTexto = (x: unknown): x is string => typeof x === "string";

/** O interruptor ".webm | .weba" do Enviar saiu (a gravação em WebM agora vai como Ogg): apaga a escolha que ele guardava. */
export function limparEscolhaAntigaDoFormato(): void {
  gravarTexto("prefs.compartilhar", null);
}

const CHAVE_ULTIMO = "prefs.ultimo-hino";

/** O número do último hino aberto (I-17), ou `null` se não há nenhum ou o valor guardado é inválido. */
export function lerUltimoHino(): number | null {
  const bruto = lerTexto(CHAVE_ULTIMO, ehTexto, null);
  if (bruto === null) return null;
  const n = Number(bruto);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function salvarUltimoHino(numero: number): void {
  gravarTexto(CHAVE_ULTIMO, String(numero));
}

const CHAVE_RUIDO = "prefs.reduzir-ruido";

/** O filtro de ruído do Gravador (I-29). Padrão: desligado, para o som sair como foi tocado ou cantado. O formato antigo (uma caixa: "1" ligada) vale "android". */
export function lerFiltroDeRuido(): FiltroDeRuido {
  return lerFiltro(lerTexto(CHAVE_RUIDO, ehTexto, null));
}

export function salvarFiltroDeRuido(filtro: FiltroDeRuido): void {
  gravarTexto(CHAVE_RUIDO, filtro);
}
