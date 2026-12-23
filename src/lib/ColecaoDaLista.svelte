<script lang="ts">
  import type { Snippet } from "svelte";
  import Icone from "./Icone.svelte";

  // Uma coleção da lista de hinos (accordion): o cabeçalho é um botão com o nome e a contagem, `aria-expanded` e `aria-controls` do painel (que está sempre no
  // documento, vazio e oculto quando fechado, para o `aria-controls` nunca apontar para o nada). O título é um <h2> com o botão dentro, então o leitor de tela
  // acha as coleções pela navegação por títulos. Enter e Espaço abrem e fecham (é um <button>). O conteúdo só é montado aberto: fechada, a coleção não pesa.
  // O estado é de quem usa (`aberta` e `aoAlternar`), que o lembra.
  let { id, nome, contagem, aberta, aoAlternar, children }: { id: string; nome: string; contagem: string; aberta: boolean; aoAlternar: (aberta: boolean) => void; children: Snippet } = $props();
  const idPainel = $derived(`colecao-${id}`);
</script>

<section class="colecao">
  <h2>
    <button type="button" class="cabecalho" id={`${idPainel}-cab`} aria-expanded={aberta} aria-controls={idPainel} onclick={() => aoAlternar(!aberta)}>
      <span class="nome">{nome}</span>
      <span class="direita"><span class="contagem">{contagem}</span><Icone nome={aberta ? "fechar" : "abrir"} tamanho={24} /></span>
    </button>
  </h2>
  <div id={idPainel} class="painel" role="region" aria-labelledby={`${idPainel}-cab`} hidden={!aberta}>
    {#if aberta}{@render children()}{/if}
  </div>
</section>

<style>
  .colecao { margin-bottom: 0.6rem; }
  h2 { margin: 0; font: inherit; }
  .cabecalho {
    width: 100%; min-height: var(--toque-minimo); box-sizing: border-box; display: flex; justify-content: space-between; align-items: center; gap: var(--espaco);
    padding: 0.5rem 0.9rem; font: inherit; font-weight: 700; text-align: start; color: var(--texto); background: var(--superficie);
    border: var(--borda-padrao); border-radius: var(--raio); cursor: pointer;
  }
  .cabecalho[aria-expanded="true"] { border-color: var(--ouro-linha); }
  .nome { min-width: 0; overflow-wrap: anywhere; }
  .direita { flex: none; display: inline-flex; align-items: center; gap: 0.4rem; }
  .contagem { font-weight: 400; font-size: 0.9rem; color: var(--suave); }
  .painel { margin-top: 0.5rem; }
</style>
