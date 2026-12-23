<script lang="ts">
  // A atribuição de UMA obra (`hino.creditos`, docs/FORMATO.md, "Pacotes extras de hinos"): quem fez a letra, a música e a tradução, a edição e a licença. O risco avaliado
  // NÃO aparece aqui (fica nas docs e nas fichas do pacote), salvo o "alto", que leva um aviso sempre visível (nada de esconder o que importa).
  // Na aba Ouvir da ficha é um Cartao FECHADO (o estado não é lembrado) do mesmo grupo `cartoes-ouvir` do Player: abrir um fecha os outros. O título e a licença curta ficam numa
  // linha. O aviso de risco alto (`AvisoDeRisco`) fica FORA do cartão; na ficha quem o usa passa `semAviso` e o põe fora das abas. Só aparece com ao menos um campo preenchido. `compacto` (Ajustes > Créditos) mostra só os campos: quem o usa põe o
  // item recolhível em volta.
  import AvisoDeRisco from "./AvisoDeRisco.svelte";
  import type { Hino } from "./biblioteca.svelte";
  import Cartao from "./Cartao.svelte";
  import { camposDaObra } from "./creditosDaObra";
  import { i18n } from "./i18n/index.svelte";
  import type { Chave } from "./i18n/pt";

  let { hino, compacto = false, semAviso = false }: { hino: Hino; compacto?: boolean; semAviso?: boolean } = $props();
  const t = (c: Chave, p?: Record<string, string | number>) => i18n.t(c, p);
  let aberto = $state(false);

  const c = $derived(hino.creditos);
  const campos = $derived(camposDaObra(c));
</script>

{#snippet corpo()}
  <section class="obra" class:compacto>
    <dl>
      {#each campos as campo (campo.rotulo)}
        <div><dt>{t(campo.rotulo)}</dt><dd>{campo.texto}</dd></div>
      {/each}
    </dl>
  </section>
{/snippet}

{#if c && campos.length > 0}
  {#if compacto}
    {@render corpo()}
  {:else}
    <div class="ficha">
      <Cartao titulo={t("creditos.obra_titulo")} resumo={c.licenca?.trim() || undefined} bind:aberto name="cartoes-ouvir">
        {@render corpo()}
      </Cartao>
    </div>
  {/if}
{/if}
{#if !semAviso}<AvisoDeRisco {hino} />{/if}

<style>
  .ficha { margin-top: var(--espaco-g); }
  dl { margin: 0; display: grid; gap: 0.3rem; }
  dl > div { display: grid; gap: 0.1rem; }
  dt { font-size: 0.8rem; color: var(--suave); }
  dd { margin: 0; line-height: 1.45; overflow-wrap: anywhere; }
</style>
