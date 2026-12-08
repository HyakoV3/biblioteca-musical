// A mistura do filtro neural com o original (I-51): `fonte → filtro → molhado → soma` e `fonte → atraso → seco → soma`. A soma vai ao gravador e ao medidor.
// Os pesos saem da escala interna (`misturaDoFiltro`, em `filtroDeRuido.ts`); o atraso do original copia o do filtro, senão a soma soa oca (filtro de pente).

import { ATRASO_DO_FILTRO, TAXA_NEURAL, misturaDoFiltro, type Neural } from "./filtroDeRuido";

/** O maior atraso que o `DelayNode` aceita (os filtros ficam bem abaixo, ~21 e ~32 ms). */
const ATRASO_MAXIMO_S = 0.1;

/** A soma (o que se grava e se mede) e os nós novos da mistura, para desligar depois. */
export type Mistura = { soma: AudioNode; nos: AudioNode[] };

function ganho(ctx: BaseAudioContext, valor: number): GainNode {
  const g = ctx.createGain();
  g.gain.value = valor;
  return g;
}

/** O caminho do original: atrasado como o filtro e no peso `1 − m`, até a soma. */
function ligarSeco(ctx: BaseAudioContext, { fonte, soma, qual, m }: { fonte: AudioNode; soma: AudioNode; qual: Neural; m: number }): AudioNode[] {
  const atraso = ctx.createDelay(ATRASO_MAXIMO_S);
  atraso.delayTime.value = ATRASO_DO_FILTRO[qual] / TAXA_NEURAL;
  const seco = ganho(ctx, 1 - m);
  fonte.connect(atraso);
  atraso.connect(seco);
  seco.connect(soma);
  return [atraso, seco];
}

/** Liga a mistura. No nível 12 (`m` = 1, só filtrado) o caminho do original nem é criado: o som é o mesmo de antes da I-51. */
export function ligarMistura(ctx: BaseAudioContext, { fonte, filtro, qual }: { fonte: AudioNode; filtro: AudioNode; qual: Neural }, m = misturaDoFiltro(qual)): Mistura {
  const molhado = ganho(ctx, m);
  const soma = ctx.createGain();
  fonte.connect(filtro);
  filtro.connect(molhado);
  molhado.connect(soma);
  const seco = m < 1 ? ligarSeco(ctx, { fonte, soma, qual, m }) : [];
  return { soma, nos: [molhado, soma, ...seco] };
}
