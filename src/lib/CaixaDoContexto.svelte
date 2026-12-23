<script lang="ts">
  // A caixa de código do contexto de uma gravação (o texto em Markdown que o envio leva): a prévia do diálogo de envio e o conteúdo aberto do card. Com `aoCopiar`, um botão só com o ícone
  // flutua no canto de cima, à direita (fora do `<pre>`, então o leitor de tela lê o texto sem ele).
  import Icone from "./Icone.svelte";

  let { texto, aoCopiar, rotuloCopiar }: { texto: string } & ({ aoCopiar?: undefined; rotuloCopiar?: string } | { aoCopiar: () => void; rotuloCopiar: string }) = $props();
</script>

<div class="caixa-contexto">
  <pre class="previa" class:com-botao={!!aoCopiar}>{texto}</pre>
  {#if aoCopiar}
    <button type="button" class="copiar" onclick={aoCopiar} aria-label={rotuloCopiar} title={rotuloCopiar}><Icone nome="copiar" tamanho={20} /></button>
  {/if}
</div>

<style>
  .caixa-contexto { position: relative; margin: 0.5rem 0 0.8rem; }
  .previa { margin: 0; padding: 0.6rem 0.7rem; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; font-size: 0.95rem; text-align: left; border: var(--borda-padrao); border-radius: 0.5rem; }
  /* Espaço para o botão (2.75rem, 44 px) não cobrir o texto: à direita e, se o texto for curto, embaixo também. */
  .previa.com-botao { padding-right: 3.5rem; min-height: 3.5rem; }
  .copiar { position: absolute; top: 0.25rem; right: 0.25rem; min-width: var(--toque-minimo); min-height: var(--toque-minimo); display: inline-flex; align-items: center; justify-content: center; padding: 0; border: none; border-radius: var(--raio); background: var(--superficie); color: var(--texto); cursor: pointer; }
  .copiar:focus-visible { outline: 0.125rem solid var(--texto); outline-offset: 0.125rem; } /* 2 px, foco de teclado visível sem a borda */
</style>
