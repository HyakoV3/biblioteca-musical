// O TEXTO do contexto de uma gravação (I-38): as linhas (na tela do app), o Markdown enviado e o resumo do card. Puro: recebe o tradutor pronto. Os dados e a leitura ficam em contexto.ts.

import { ehFiltroDeRuido, type FiltroDeRuido } from "./filtroDeRuido";
import { descreverTransposicao, linhaSo, linhasDoHino, linhasDoMetronomo, type Ambiente, type LinhaDoContexto, type Tradutor } from "./contexto-linhas";
import type { Notacao } from "./notacao";
import { numeroNaTela } from "./numeroNaTela";
import type { ContextoGravacao, ContextoHino } from "./contexto";

export type { LinhaDoContexto, Tradutor } from "./contexto-linhas";

/** O título do hino entra entre aspas dentro de uma linha: sem os caracteres que o WhatsApp e o Telegram leem como formatação. */
export function limparParaMarkdown(s: string): string {
  return s.replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim();
}

/** `paraMarkdown`: o texto sai para o envio (sem `* _ ~` e crases no título e no tom). `notacao`: o nome das notas do tom. */
export type OpcoesDasLinhas = { paraMarkdown?: boolean; notacao?: Notacao };

/** As linhas do contexto no idioma de `t`, sem formatação nenhuma (a tela do app mostra assim; o texto enviado as põe em Markdown, com `paraMarkdown`). Linhas que não se aplicam não aparecem. */
export function linhasDoContexto(c: ContextoGravacao, t: Tradutor, idioma: string, { paraMarkdown = false, notacao = "auto" }: OpcoesDasLinhas = {}): LinhaDoContexto[] {
  // Só o texto ENVIADO tira `* _ ~` e crases do título e do tom (os apps de mensagem os leriam como formatação); na tela do app não há Markdown a escapar.
  const amb: Ambiente = { t, idioma, notacao, limpo: (x) => (paraMarkdown ? limparParaMarkdown(x) : x) };
  if (c.origem === "metronomo" && c.metronomo) return linhasDoMetronomo(c.metronomo, amb);
  if (c.origem === "hino" && c.hino) return linhasDoHino(c.hino, amb);
  return [];
}

/** A linha do filtro de ruído que valeu na gravação (I-48), com o nome que Ajustes e o Gravador usam (Baixo, Médio, Alto); sem filtro, "Sem filtro de ruído". Gravação antiga, sem o dado, não tem a linha. */
export function linhaDoFiltro(filtro: FiltroDeRuido | undefined, t: Tradutor): LinhaDoContexto[] {
  if (!filtro || !ehFiltroDeRuido(filtro)) return [];
  if (filtro === "desligado") return [linhaSo(t("ctx.sem_filtro"))];
  const nome = t(`gravador.ruido_${filtro}`);
  return [linhaSo(t("ctx.filtro", { nome }))];
}

/** O texto em Markdown (só `*negrito*`, `_itálico_` e `- ` de lista: o que os apps de mensagem entendem), no idioma de `t`. Linhas que não se aplicam não aparecem. */
export function textoDoContexto(c: ContextoGravacao, { t, idioma, notacao = "auto" }: { t: Tradutor; idioma: string; notacao?: Notacao }): string {
  return textoDoEnvio(c, t, idioma, { notacao });
}

/** O texto enviado: o do contexto e, no fim, a linha do filtro de ruído que valeu na gravação (I-48), quando se sabe qual foi. */
export function textoDoEnvio(c: ContextoGravacao, t: Tradutor, idioma: string, { notacao = "auto", filtro }: { notacao?: Notacao; filtro?: FiltroDeRuido } = {}): string {
  const linhas: string[] = [`*${t("ctx.titulo")}*`];
  for (const l of [...linhasDoContexto(c, t, idioma, { paraMarkdown: true, notacao }), ...linhaDoFiltro(filtro, t)]) linhas.push(`- ${l.texto}${l.nota ? ` _(${l.nota})_` : ""}`);
  if (c.mudouDurante) linhas.push(`_${t("ctx.mudou")}_`);
  return linhas.join("\n");
}

function textoDaTransposicao(transposicao: number, t: Tradutor): string {
  const { n, unidade } = descreverTransposicao(transposicao, t);
  return `${n} ${unidade}`;
}

function resumoDoHino(h: ContextoHino, t: Tradutor): string {
  const partes = [numeroNaTela(h.numero) ? t("gravador.resumo_hino", { numero: h.numero }) : h.titulo, `${h.andamento} bpm`];
  if (h.transposicao !== 0) partes.push(textoDaTransposicao(h.transposicao, t));
  return partes.join(" · ");
}

/** O resumo de uma linha para o card da gravação: "hino 10 · 60 bpm · +1 semitom" ou "metrônomo, 65 bpm". Os detalhes ficam nas linhas. */
export function resumoDoContexto(c: ContextoGravacao, t: Tradutor): string {
  if (c.origem === "hino" && c.hino) return resumoDoHino(c.hino, t);
  if (c.metronomo) return t("gravador.resumo_metronomo", { bpm: c.metronomo.bpm });
  return "";
}
