// O resultado do "Diagnóstico de som" em Markdown (o texto da caixa de código, que a pessoa copia e cola numa conversa, numa issue do GitHub, num e-mail). Puro: o tradutor vem de fora, então o texto acompanha o idioma
// da tela. O arquivo .json completo (com a taxa, o nível e o contexto) continua sendo o que se compartilha e o que o desenvolvedor lê; aqui só o que a tela mostra.
import type { Tr } from "./ajustesAcoes";
import type { Relatorio } from "./diagnosticoRelatorio";
import { descDoVeredito, nomeDaSaida, nomeDoVeredito, textoDasNotas, textoDoLaco, textosDaMemoria } from "./diagnosticoSomTextos";

type Nativo = Relatorio["nativo"];
type Musica = Relatorio["musica"];

/** Volume de mídia, mudo e saídas do Android (só o que o aparelho informou). */
function itensNativos(t: Tr, nativo: Nativo): (string | null)[] {
  if (!nativo) return [];
  const comVolume = nativo.volumeMidia !== null && nativo.volumeMidia !== undefined && nativo.volumeMaximo;
  return [
    comVolume ? t("diag.det_volume", { v: nativo.volumeMidia as number, max: nativo.volumeMaximo as number }) : null,
    nativo.mudo ? t("diag.det_mudo") : null,
    nativo.saidas.length ? t("diag.det_saidas", { lista: nativo.saidas.map((x) => nomeDaSaida(t, x)).join(", ") }) : null,
  ];
}

const COM_CONTAGEM = ["detectada", "parcial", "nao"];

/** O resultado do teste com a música do app: quantas notas foram ouvidas, ou por que não deu. */
function itemMusica(t: Tr, musica: Musica): string | null {
  if (!musica) return null;
  if (COM_CONTAGEM.includes(musica.resultado)) return t("diag.det_musica", { x: musica.detectadas ?? 0, y: musica.validas ?? 0 });
  if (musica.resultado === "erro") return t("diag.det_musica_erro");
  return musica.resultado === "inconclusivo" ? t(musica.erro === "interrompido" ? "diag.det_musica_interrompida" : "diag.det_musica_inconclusiva") : null;
}

/** As linhas de detalhe do resultado, na ordem da tela (cada uma vira um item da lista). */
export function itensDoResultado(t: Tr, r: Relatorio): string[] {
  const { laco } = r;
  const doLaco = laco ? [textoDoLaco(t, laco), textoDasNotas(t, laco), laco.formato ? t("diag.det_laco_formato", { formato: laco.formato }) : null] : [];
  const repeticao = r.contexto.repeticaoPadrao === "detectado" ? t("diag.det_repeticao") : null;
  return [...itensNativos(t, r.nativo), itemMusica(t, r.musica), ...doLaco, ...textosDaMemoria(t, r), repeticao].filter((x): x is string => !!x);
}

/** O resultado em Markdown: o veredito como título, a explicação e os detalhes como lista. */
export function resultadoEmMarkdown(t: Tr, r: Relatorio): string {
  const itens = itensDoResultado(t, r).map((x) => `- ${x}`);
  return [`### ${nomeDoVeredito(t, r.veredito)}`, descDoVeredito(t, r), ...(itens.length ? [itens.join("\n")] : [])].join("\n\n");
}
