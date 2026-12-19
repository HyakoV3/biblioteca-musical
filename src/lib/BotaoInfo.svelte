<script lang="ts">
  import Icone from "./Icone.svelte";

  // O botão ⓘ que mostra ou esconde uma explicação: aria-expanded sempre, aria-controls só enquanto o texto existe (quem usa renderiza o texto com o mesmo id).
  // `abinha`: em vez do círculo solto, uma aba pequena colada na borda de cima do controle que vem logo abaixo (quem usa a põe logo antes dele, alinhada à direita).
  let { aberto = $bindable(false), controla, rotulo, abinha = false }: { aberto?: boolean; controla: string; rotulo: string; abinha?: boolean } = $props();
</script>

<button type="button" class="info" class:abinha aria-expanded={aberto} aria-controls={aberto ? controla : undefined} aria-label={rotulo} onclick={() => (aberto = !aberto)}>
  {#if abinha}
    <svg width="16" height="16" viewBox="6 6 12 12" aria-hidden="true" focusable="false"><path fill="currentColor" d="M11 7h2v2h-2zm0 4h2v6h-2z" /></svg>
  {:else}
    <Icone nome="info" tamanho={20} />
  {/if}
</button>

<style>
  /* Alvo de toque de 2,75 rem; a margem negativa o deixa sem aumentar a linha em que está. */
  .info {
    flex: none; min-width: 2.75rem; min-height: var(--toque-minimo); margin: -0.7rem -0.6rem -0.7rem 0; display: grid; place-items: center;
    background: transparent; border: 0; border-radius: var(--raio); color: var(--suave); cursor: pointer;
  }
  .info[aria-expanded="true"] { color: var(--ouro-linha); }
  /* A abinha: 1.5rem de altura visível, o "i" sem o círculo, só os cantos de CIMA arredondados, colada (sobrepõe a borda de cima) na pílula que vem logo abaixo; 1.75rem de largura (quase quadrada, não achatada); a área de toque de 2.75rem vem do ::before, para cima e para os lados. */
  /* Sem borda de baixo: as bordas dos lados descem retas e terminam rente à face de baixo da borda da pílula (sobreposição de 0.0625rem, a espessura da borda; com mais, as bordas passavam para dentro da pílula), sem a quina inclinada que a borda de baixo fazia; o respiro de baixo (0.0625rem) centra o "i" na parte que se vê. A margem da direita (1.25rem) deixa a aba sobre o trecho reto da pílula, longe da curva do canto (raio de 0.75rem). */
  .info.abinha {
    position: relative; min-width: 0; width: 1.75rem; min-height: 1.5rem; height: 1.5rem; margin: 0 1.25rem -0.0625rem auto; padding: 0 0 0.0625rem;
    background: var(--superficie); border: var(--borda-padrao); border-bottom: 0; border-radius: var(--raio) var(--raio) 0 0;
  }
  .info.abinha svg { display: block; }
  .info.abinha::before { content: ""; position: absolute; inset: -1.25rem -0.5rem 0 -0.5rem; }
  .info.abinha[aria-expanded="true"] { border-color: var(--ouro-linha); }
</style>
