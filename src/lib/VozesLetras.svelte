<script lang="ts">
  import { i18n } from "./i18n/index.svelte";
  import type { Solo } from "./soloPorHino";
  import { resumoDasVozes } from "./vozesLetras";

  // Resumo do cartão Vozes, visível com o cartão fechado: uma letra por voz (S C T B; em inglês S A T B), cheia quando a voz está ligada e
  // só contorno, tracejada e riscada quando está desligada (não depende só de cor). É um indicador, não um botão: ligar e desligar
  // fica dentro do cartão. O leitor de tela lê o nome por extenso ("Soprano, ligada") e a letra é escondida dele. Com o atalho "Só a minha voz" (I-67), mostra o
  // que se ouve: a voz tirada desligada e a voz à frente com um anel dourado ("Tenor, à frente").
  let { vozes, mudas, solo = null }: { vozes: { nome: string }[]; mudas: boolean[]; solo?: Solo | null } = $props();
  const itens = $derived(resumoDasVozes(vozes, mudas, (c, p) => i18n.t(c, p), solo));
</script>

<span class="letras">
  {#each itens as item, i}
    <span class="letra" class:ligada={item.ligada} class:frente={item.frente} aria-hidden="true">{item.letra}</span>
    <span class="so-leitor">{item.nome}{i < itens.length - 1 ? "; " : ""}</span>
  {/each}
</span>

<style>
  .letras { display: inline-flex; gap: 0.25rem; }
  .letra {
    display: inline-flex; align-items: center; justify-content: center; min-width: 1.5rem; height: 1.5rem; box-sizing: border-box;
    font-size: 0.9rem; font-weight: 700; line-height: 1; border-radius: 0.375rem;
    border: 0.125rem dashed var(--borda-controle); color: var(--texto); background: transparent; text-decoration: line-through;
  }
  .letra.ligada { border-style: solid; border-color: var(--acento); background: var(--acento); color: var(--acento-texto); text-decoration: none; }
  /* A voz à frente: um anel dourado por fora, além da letra cheia (não depende só de cor: o anel muda o contorno). 0.125rem (2 px). */
  .letra.frente { box-shadow: 0 0 0 0.125rem var(--ouro-linha); }
</style>
