<script lang="ts">
  import Cartao from "./Cartao.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import Segmentado from "./Segmentado.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { escolherMeuTom, limparMeuTom } from "./meuTom";
  import { reproducao } from "./reproducao.svelte";
  import { escolhaDoTom } from "./partituras/escolha.svelte";
  import { TONS, ehTom } from "./partituras/tipos";
  import { TIPOS_DE_VOZ, ehModoPadrao, ehTipoDeVoz, gravarPadrao, lerPadrao, type ModoPadrao, type SoloPadrao } from "./soloPadrao";

  // O cartão "Meu tom e minha voz" de Ajustes (I-71): o mesmo que a tela de primeiro uso pergunta, para quem pulou ou quer mudar. O tom grava as partituras e o Afinador; a voz (e o que fazer com ela ao
  // abrir um hino) é o padrão do "Só a minha voz". Começa fechado e não é lembrado; `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes).
  let { aoAlternar }: { aoAlternar: (aberto: boolean) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  let aberto = $state(false);
  let padrao = $state<SoloPadrao | null>(lerPadrao());
  const SEM = "";
  const tom = $derived(escolhaDoTom.atual);
  const resumo = $derived(
    tom || padrao
      ? t("ajustes.mm_resumo", { tom: tom ? t(`partituras.tom.${tom}`) : "—", voz: padrao ? t(`voz.${padrao.voz}`) : "—" })
      : t("ajustes.mm_resumo_vazio"),
  );

  function mudarTom(v: string) {
    if (ehTom(v)) escolherMeuTom(v);
    else limparMeuTom();
  }
  function mudarVoz(v: string) {
    padrao = ehTipoDeVoz(v) ? { voz: v, modo: padrao?.modo ?? "desligado" } : null;
    gravarPadrao(padrao);
    reproducao.reaplicarPadraoDeVoz();
  }
  function mudarModo(modo: ModoPadrao) {
    if (!padrao || !ehModoPadrao(modo)) return;
    padrao = { ...padrao, modo };
    gravarPadrao(padrao);
    reproducao.reaplicarPadraoDeVoz();
  }
</script>

<Cartao name="ajustes" id="cartao-minha-musica" titulo={t("ajustes.minha_musica")} {resumo} bind:aberto {aoAlternar}>
  <div class="ajuda"><LinhaComInfo curto={t("ajustes.mm_ajuda_curto")} completo={t("ajustes.mm_ajuda")} id="mm-ajuda" /></div>

  <label class="rotulo-grupo" for="mm-tom">{t("ajustes.mm_tom")}</label>
  <select id="mm-tom" value={tom ?? SEM} onchange={(e) => mudarTom(e.currentTarget.value)}>
    <option value={SEM}>{t("ajustes.mm_tom_nenhum")}</option>
    {#each TONS as id}<option value={id}>{t(`partituras.tom.${id}`)}</option>{/each}
  </select>

  <label class="rotulo-grupo" for="mm-voz">{t("ajustes.mm_voz")}</label>
  <select id="mm-voz" value={padrao?.voz ?? SEM} onchange={(e) => mudarVoz(e.currentTarget.value)}>
    <option value={SEM}>{t("ajustes.mm_voz_nenhuma")}</option>
    {#each TIPOS_DE_VOZ as id}<option value={id}>{t(`voz.${id}`)}</option>{/each}
  </select>

  {#if padrao}
    <p class="rotulo-grupo" id="mm-rotulo-modo">{t("ajustes.mm_modo")}</p>
    <fieldset class="grupo-segmentado" aria-labelledby="mm-rotulo-modo">
      <Segmentado
        nome="mm-modo"
        valor={padrao.modo}
        opcoes={[
          { valor: "desligado", rotulo: t("solo.desligado"), aria: t("ajustes.mm_modo_desligado") },
          { valor: "frente", rotulo: t("solo.frente"), aria: t("ajustes.mm_modo_frente") },
          { valor: "sem", rotulo: t("solo.sem"), aria: t("ajustes.mm_modo_sem") },
        ]}
        aoEscolher={mudarModo}
      />
    </fieldset>
    <p class="meta">{t(`ajustes.mm_modo_${padrao.modo}`)}</p>
  {/if}
</Cartao>

<style>
  .ajuda { margin: 0.4rem 0 0.75rem; }
  .rotulo-grupo:first-of-type { margin-top: 0.4rem; }
  label.rotulo-grupo { display: block; }
  select {
    width: 100%; box-sizing: border-box; min-height: var(--toque); font-size: 1rem; padding: 0 0.6rem; border-radius: var(--raio);
    border: var(--borda-padrao); background: var(--superficie); color: var(--texto);
  }
</style>
