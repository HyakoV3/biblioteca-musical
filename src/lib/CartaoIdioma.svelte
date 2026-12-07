<script lang="ts">
  import BotaoInfo from "./BotaoInfo.svelte";
  import Cartao from "./Cartao.svelte";
  import Segmentado from "./Segmentado.svelte";
  import { IDIOMAS, i18n, type Idioma } from "./i18n/index.svelte";
  import { NOTACOES, NUMERACOES } from "./notacao";
  import { notacao } from "./notacao.svelte";
  import { oitavas } from "./oitavas.svelte";

  // O cartão "Idioma" de Ajustes: o idioma da interface, os nomes das notas e a numeração das oitavas. `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes).
  let { aberto = $bindable(false), aoAlternar }: { aberto?: boolean; aoAlternar: (aberto: boolean) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  let infoOitavas = $state(false);
</script>

<Cartao name="ajustes" id="cartao-idioma" titulo={t("ajustes.idioma")} resumo={IDIOMAS[i18n.idioma].nome} bind:aberto {aoAlternar}>
  <select
    aria-label={t("ajustes.idioma")}
    value={i18n.idioma}
    onchange={(e) => (i18n.idioma = e.currentTarget.value as Idioma)}
  >
    <!-- Cada nome está na própria língua: o lang faz o leitor de tela pronunciar certo. -->
    {#each Object.entries(IDIOMAS) as [id, l]}<option value={id} lang={id}>{l.nome}</option>{/each}
  </select>
  <!-- Os nomes das notas (Afinador e tonalidade dos hinos): em sílabas (Dó, Ré, Mi… e Si♭), em letras (C, D, E… e B♭) ou automático (segue o idioma). -->
  <p class="rotulo-grupo" id="rotulo-notas">{t("ajustes.notas")}</p>
  <fieldset class="grupo-segmentado" aria-labelledby="rotulo-notas">
    <Segmentado
      nome="notacao"
      valor={notacao.atual}
      opcoes={NOTACOES.map((id) => ({ valor: id, rotulo: t(`notacao.${id}`), icone: id === "auto" ? ("automatico" as const) : undefined }))}
      aoEscolher={(id) => (notacao.atual = id)}
    />
  </fieldset>
  <!-- A numeração das oitavas (Afinador): na científica o Dó central é o Dó4 e os 440 Hz são o Lá4; nos teclados Yamaha o Dó central é o Dó3 e os 440 Hz são o Lá3. A nota é a mesma. -->
  <div class="linha-info">
    <p class="rotulo-grupo" id="rotulo-oitavas">{t("ajustes.oitavas")}</p>
    <BotaoInfo bind:aberto={infoOitavas} controla="nota-oitavas" rotulo={t("ajustes.explicacao", { secao: t("ajustes.oitavas") })} />
  </div>
  <fieldset class="grupo-segmentado" aria-labelledby="rotulo-oitavas" aria-describedby={infoOitavas ? "nota-oitavas" : undefined}>
    <Segmentado nome="oitavas" valor={oitavas.atual} opcoes={NUMERACOES.map((id) => ({ valor: id, rotulo: t(`oitavas.${id}`), subtitulo: t(`oitavas.${id}_sub`) }))} aoEscolher={(id) => (oitavas.atual = id)} />
  </fieldset>
  {#if infoOitavas}<p class="meta" id="nota-oitavas">{t("ajustes.oitavas_nota")}</p>{/if}
</Cartao>

<style>
  select {
    width: 100%; box-sizing: border-box; /* ocupa toda a largura, como as opções de aparência */
    min-height: var(--toque); font-size: 1rem; padding: 0 0.6rem; border-radius: var(--raio);
    border: var(--borda-padrao); background: var(--superficie); color: var(--texto);
  }
  .rotulo-grupo { margin: 0.9rem 0 0.35rem; font-size: 0.9rem; color: var(--suave); }
  .rotulo-grupo:first-of-type { margin-top: 0.4rem; }
  /* O grupo do controle segmentado (o <fieldset> com a legenda é o rótulo-grupo de cima): sem a moldura padrão do fieldset. */
  .grupo-segmentado { margin: 0; padding: 0; border: 0; min-width: 0; }
  /* O rótulo com o ⓘ à direita; o ⓘ tem margem negativa e não aumenta a linha. */
  .linha-info { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
</style>
