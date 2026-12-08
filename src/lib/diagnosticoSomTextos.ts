// Os textos do resultado do "Diagnóstico de som" (cartão dos Ajustes), montados com o tradutor da tela. Separado de `DiagnosticoSom.svelte`: o tradutor é lido a cada chamada, então o texto acompanha a língua.
import type { Tr } from "./ajustesAcoes";
import { LACO_NOTAS } from "./diagnosticoLacoTipos";
import type { Relatorio } from "./diagnosticoRelatorio";
import type { CodigoDoVeredito } from "./diagnosticoSom";

type Laco = NonNullable<Relatorio["laco"]>;

/** O tipo da saída (a lista branca só deixa passar estes quatro) na língua da tela, pelas mesmas chaves do resumo da Saída de áudio. */
export const nomeDaSaida = (t: Tr, s: string): string => t(`saida.rota_curta.${s as "alto-falante" | "fio" | "usb" | "bluetooth"}`);

export const nomeDoVeredito = (t: Tr, c: CodigoDoVeredito): string => t(`diag.veredito.${c}`);

/** A frase do laço de gravação (fase 2): nada se o laço não rodou por causa dos bipes; "pulado" só se explica com fone. */
export const textoDoLaco = (t: Tr, l: Laco): string | null => (l.resultado !== "pulado" ? t(`diag.laco.${l.resultado}`) : l.motivo === "fone" ? t("diag.laco.pulado_fone") : null);

/** Uma nota do laço: "faixa: resultado"; null se a faixa não existe. */
function textoDaNota(t: Tr, n: NonNullable<Laco["notas"]>[number]): string | null {
  const faixa = LACO_NOTAS.find((a) => a.midi === n.midi)?.faixa;
  return faixa ? `${t(`diag.laco_faixa.${faixa}`)}: ${t(`diag.laco_nota.${n.resultado}`)}` : null;
}

/** As notas do laço, uma por faixa: "grave (220 Hz): não chegou à gravação; médio (440 Hz): reconhecida; ...". Sem a lista (relatório antigo), nada. */
export function textoDasNotas(t: Tr, l: Laco): string | null {
  const lista = (l.notas ?? []).map((n) => textoDaNota(t, n)).filter((x): x is string => x !== null).join("; ");
  return lista ? t("diag.det_laco_notas", { lista }) : null;
}

type Memoria = NonNullable<Relatorio["memoria"]>;
const mem = (t: Tr, chave: "diag.det_ram_livre" | "diag.det_ram_queda" | "diag.det_ram_app", mb: number | null): string[] => (mb === null ? [] : [t(chave, { mb })]);

/**
 * As frases da memória medida durante a música (LEVE-13), sem afirmar causa: a queda da RAM livre diz que não é só do app (a WebView, que o Android não deixa medir, entra junto com o resto do
 * aparelho), e a última lembra que memória apertada não prova o estalo e manda cruzar com a razão do relógio e a latência base. Relatório
 * antigo (sem `memoria`) ou sem nenhum número, nada.
 */
export function textosDaMemoria(t: Tr, r: Relatorio): string[] {
  const m: Memoria | null = r.memoria;
  const faixa = m?.ramTotalGb ? t(`diag.ram_faixa.${m.ramTotalGb as 3 | 4 | 6 | 8}`) : null;
  const linhas = [
    ...(faixa ? [faixa] : []),
    ...(m?.baixaRam ? [t("diag.det_ram_baixa")] : []),
    ...mem(t, "diag.det_ram_livre", m?.livreMinMb ?? null),
    ...mem(t, "diag.det_ram_queda", m?.quedaLivreMb ?? null),
    ...(m?.pocaMemoria ? [t("diag.det_ram_pouca")] : []),
    ...mem(t, "diag.det_ram_app", m?.appMb ?? null),
    ...(m?.trims !== null && m?.trims !== undefined ? [t("diag.det_ram_trims", { n: m.trims })] : []),
  ];
  const razao = r.contexto.razaoRelogio ?? "?";
  return linhas.length ? [...linhas, t("diag.det_ram_nota", { razao, lat: r.contexto.baseLatencyMs ?? "?" })] : [];
}

export const descDoVeredito =(t: Tr, r: Relatorio): string => (r.veredito === "tudo_ok" && r.musica?.resultado === "detectada" ? t("diag.veredito_desc.tudo_ok_musica") : t(`diag.veredito_desc.${r.veredito}`));
