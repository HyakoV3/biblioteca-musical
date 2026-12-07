<script lang="ts">
  import { biblioteca } from "./biblioteca.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { tonsInstalados, type partituraDoHino } from "./partitura";
  import { partituras } from "./partituras/partituras.svelte";
  import { escolhaDoTom } from "./partituras/escolha.svelte";
  import type { Tom } from "./partituras/tipos";

  // Os botões de troca de instrumento da aba Partitura: trocar de tom sem sair do hino; o "+" leva a Ajustes para baixar outros.
  let { numero, daPartitura }: { numero: number; daPartitura: ReturnType<typeof partituraDoHino> } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  // Os instrumentos (tons) em que ESTE hino tem partitura instalada (o escolhido fica lembrado, como em Ajustes).
  const tonsDoHino = $derived(daPartitura.estado === "tem" ? tonsInstalados(biblioteca.pacote?.partituras ?? {}).filter((tom) => biblioteca.pacote?.partituras[tom]?.includes(numero)) : []);
  // A barra mostra só o instrumento em uso e o anterior (ou, sem anterior, outro instalado que tem este hino): tocar no outro troca os dois. Os demais, em Ajustes.
  const tonsDaBarra = $derived.by(() => {
    const outros = tonsDoHino.filter((tom) => tom !== daPartitura.tom);
    const par = outros.includes(escolhaDoTom.anterior as Tom) ? (escolhaDoTom.anterior as Tom) : outros[0];
    return daPartitura.tom ? [daPartitura.tom, ...(par ? [par] : [])] : [];
  });
</script>

<div class="tons-partitura" role="group" aria-label={t("partituras.trocar")}>
  {#each tonsDaBarra as tom (tom)}
    <button class="botao-tom" aria-pressed={tom === daPartitura.tom} onclick={() => partituras.escolher(tom, daPartitura.tom)}>{t(`partituras.curto.${tom}`)}</button>
  {/each}
  <a class="botao-tom" href={biblioteca.pacote?.exemplo ? "/ajustes?abrir=hinario" : "/ajustes?abrir=partituras"} aria-label={t("partituras.mais")}>+</a>
</div>

<style>
  /* Os botões de instrumento: na linha do zoom, à direita, numa linha só (o instrumento em uso, o anterior e o "+", todos do mesmo tamanho). */
  .tons-partitura { display: flex; flex-wrap: nowrap; justify-content: flex-end; gap: 0.4rem; margin-left: auto; }
  .botao-tom { box-sizing: border-box; min-width: 2.5rem; height: 2.5rem; padding: 0 0.7rem; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); color: inherit; font: inherit; font-size: 0.95rem; line-height: 1; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
  .botao-tom[aria-pressed="true"] { border-color: var(--acento); background: var(--acento); color: var(--acento-texto); font-weight: 700; }
</style>
