<script lang="ts">
  import type { Snippet } from "svelte";
  import { formatarTamanho } from "./gravador";
  import type { MetaGravacao } from "./gravacoes";
  import { i18n } from "./i18n/index.svelte";
  import { resumir } from "./organizar";

  // A confirmação de apagar VÁRIAS gravações (I-39): um diálogo modal com a quantidade e o espaço que serão liberados, ANTES de apagar. Não usa o prazo de 4 s dos dois toques de uma só gravação:
  // apagar várias não tem volta, então a pessoa lê e decide. O foco começa em "Cancelar" (o lado seguro); Esc e o fundo fecham. `children` traz os controles de quem abre (o prazo, as favoritas).
  let {
    titulo,
    itens,
    ocupado = false,
    aoConfirmar,
    aoFechar,
    children,
  }: {
    titulo: string;
    /** O que será apagado: dá a quantidade e o espaço mostrados. */
    itens: readonly MetaGravacao[];
    ocupado?: boolean;
    aoConfirmar: () => void;
    aoFechar: () => void;
    children?: Snippet;
  } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const resumo = $derived(resumir(itens));
  let dialogo = $state<HTMLDialogElement | null>(null);

  function abrir(el: HTMLDialogElement) {
    el.showModal();
  }
  /** Fecha com `close()` (e não tirando o diálogo do DOM): só assim o navegador devolve o foco a quem abriu. O `onclose` avisa quem usa. */
  function fechar() {
    if (ocupado) return;
    if (dialogo) dialogo.close();
    else aoFechar();
  }
</script>

<dialog bind:this={dialogo} use:abrir onclose={aoFechar} oncancel={(e) => ocupado && e.preventDefault()} class="apagar-lote caixa-modal" aria-labelledby="apagar-lote-titulo">
  <h2 id="apagar-lote-titulo">{titulo}</h2>
  {@render children?.()}
  <p class="resumo" id="apagar-lote-resumo" role="status">
    {#if resumo.quantidade > 0}
      {i18n.tn("plural.apagar_lote_resumo", { n: resumo.quantidade, params: { tamanho: formatarTamanho(resumo.bytes, i18n.idioma) } })}
    {:else}
      {t("gravador.apagar_lote_nenhuma")}
    {/if}
  </p>
  <div class="botoes">
    <!-- svelte-ignore a11y_autofocus -->
    <button class="botao" autofocus onclick={fechar} disabled={ocupado}>{t("gravador.cancelar")}</button>
    <button class="botao perigo" id="confirmar-apagar-lote" disabled={ocupado || resumo.quantidade === 0} onclick={aoConfirmar}>{t("gravador.apagar")}</button>
  </div>
</dialog>

<style>
  .apagar-lote h2 { margin: 0 0 0.5rem; font-size: 1.1rem; }
  .resumo { margin: 0.5rem 0 0.8rem; font-variant-numeric: tabular-nums; }
  .botoes { display: grid; gap: var(--espaco); }
  .botoes .botao { min-height: var(--toque-minimo); }
  .perigo { border-width: 0.125rem; border-color: var(--perigo); font-weight: 700; }
</style>
