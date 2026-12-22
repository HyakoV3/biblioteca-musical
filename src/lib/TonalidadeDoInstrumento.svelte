<script lang="ts">
  import Icone from "./Icone.svelte";
  import { salvarInstrumento } from "./afinadorInstrumento";
  import { DESLOCAMENTO_ESCRITO, deslocamentoDaTonalidade, notaEscrita, tonalidadeDoDeslocamento, type Transposicao } from "./afinadorTransposicao";
  import { i18n } from "./i18n/index.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import { nomeDaNota, nomeDaNotaPorExtenso } from "./notacao";
  import { notacao } from "./notacao.svelte";
  import { nomeDaMidi } from "./rotulosDaNota";

  // "Meu instrumento" (I-61): a tonalidade do instrumento entre as 12, em botões de rádio, e uma linha só com o que o instrumento escolhido lê. Guarda a escolha no aparelho.
  // `instrumento` é o deslocamento em semitons (0 a 11); o cartão "Qual nota é essa?" o lê para mostrar a nota escrita.
  let { instrumento = $bindable<Transposicao>(0) }: { instrumento?: Transposicao } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  /** As 12 tonalidades, de Dó a Si (a classe da nota). */
  const TONALIDADES = Array.from({ length: 12 }, (_, classe) => classe);
  const nomeDoTom = (classe: number) => nomeDaNota(classe, i18n.idioma, notacao.atual);
  const extensoDoTom = (classe: number) => nomeDaNotaPorExtenso(classe, { idioma: i18n.idioma, notacao: notacao.atual });
  const tom = $derived(tonalidadeDoDeslocamento(instrumento));
  /** Os instrumentos conhecidos do tom escolhido (só informativos: o app guarda o tom, e não o instrumento), um por linha, em colunas quando cabe. Só os 4 tons com lista (Dó, Si♭, Mi♭ e Fá) têm; nos outros, a lista não aparece. */
  const nomeDaLista = $derived(Object.entries(DESLOCAMENTO_ESCRITO).find(([, d]) => d === instrumento)?.[0]);
  const instrumentosDoTom = $derived(nomeDaLista ? t(`afinador.lista_${nomeDaLista}` as "afinador.lista_fa").split("|") : []);
  /** Uma nota de exemplo (o Dó central, que soa) e a que o instrumento lê no lugar dela, com a oitava. */
  const exemplo = (chave: "afinador.le" | "afinador.le_curto") => t(chave, { tom: nomeDoTom(tom), soa: nomeDaMidi(60), le: nomeDaMidi(notaEscrita(60, instrumento)) });

  function escolher(deslocamento: Transposicao) {
    instrumento = deslocamento;
    salvarInstrumento(deslocamento);
  }
</script>

<fieldset class="instrumentos">
  <legend class="meta">{t("afinador.instrumento")}</legend>
  <div class="tonalidades">
    {#each TONALIDADES as classe (classe)}
      <label class:ativo={tom === classe}>
        <input
          class="radio-oculto"
          type="radio"
          name="instrumento"
          value={deslocamentoDaTonalidade(classe)}
          checked={tom === classe}
          aria-label={t("afinador.em_tom_aria", { tom: extensoDoTom(classe) })}
          onchange={() => escolher(deslocamentoDaTonalidade(classe))}
        />
        <span>{#if tom === classe}<Icone nome="ok" tamanho={16} />{/if}{nomeDoTom(classe)}</span>
      </label>
    {/each}
  </div>
  <div class="le" aria-live="polite"><LinhaComInfo curto={exemplo("afinador.le_curto")} completo={exemplo("afinador.le")} id="afinador-le-ajuda" /></div>
  {#if instrumentosDoTom.length > 0}
  <ul class="lista-instrumentos" aria-label={t("afinador.neste_tom")}>
    {#each instrumentosDoTom as item (item)}
      {@const clave = item.match(/^(.*?) \[(fa|sol)\]$/)}
      <li>{clave ? clave[1] : item}{#if clave} <span class="clave {clave[2]}" role="img" aria-label={t(`afinador.clave_${clave[2]}` as "afinador.clave_fa")}>{clave[2] === "fa" ? "\uE062" : "\uE050"}</span>{/if}</li>
    {/each}
  </ul>
  {/if}
</fieldset>

<style>
  .instrumentos { display: grid; gap: 0.6rem; margin: 0; padding: 0; border: 0; }
  /* As 12 tonalidades em grade (4 por linha em 320 px, 3 linhas): botões de rádio com alvo de 2.75 rem (44 px); a escolhida leva "✓", negrito e borda de acento (não só cor). */
  .tonalidades { display: grid; grid-template-columns: repeat(auto-fill, minmax(4rem, 1fr)); gap: 0.4rem; }
  .tonalidades label { position: relative; }
  .tonalidades span { display: flex; align-items: center; justify-content: center; gap: var(--espaco-p); min-height: var(--toque-minimo); box-sizing: border-box; padding: 0 0.4rem; border-radius: var(--raio); border: var(--borda-padrao); background: var(--superficie); color: var(--texto); }
  .tonalidades .ativo span { border: var(--borda-destaque); font-weight: 700; }
  .tonalidades input:focus-visible + span { outline: var(--anel-foco); outline-offset: var(--anel-foco-recuo); }
  .le { margin: 0; }
  /* A lista de instrumentos do tom: uma por linha, em até 3 colunas (cada uma com pelo menos 9,5 rem): uma coluna em tela estreita ou com fonte grande, duas no celular em pé e três deitado. */
  .lista-instrumentos { margin: 0; padding: 0 0 0 1.1rem; columns: 9.5rem 3; column-gap: 1rem; }
  /* A clave vem da Leipzig (SMuFL: E050 = clave de sol, E062 = clave de fá), a mesma fonte das partituras; o @font-face aqui garante que ela carregue na tela inicial. */
  @font-face { font-family: "Leipzig"; src: url("./fonts/Leipzig.woff2") format("woff2"); font-display: swap; }
  /* Os glifos da Leipzig se medem em "corpos" e ficam longe da linha do texto: a clave de sol vai de −0,66 a +1,08 e a de fá de −0,58 a +0,25 (a maior parte abaixo da linha de base). Cada uma tem o seu tamanho e a sua subida para ficar centrada na altura das letras; `line-height: 0` impede que a área enorme da fonte (cerca de 3 corpos) aumente a linha do item. */
  .clave { font-family: "Leipzig", serif; line-height: 0; margin-left: 0.3em; }
  .clave.sol { font-size: 0.6em; vertical-align: 0.34em; }
  .clave.fa { font-size: 1em; vertical-align: 0.5em; }
  .lista-instrumentos li { break-inside: avoid; padding: 0.15rem 0; line-height: 1.3; }
</style>
