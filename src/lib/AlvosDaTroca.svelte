<script lang="ts">
  import { mesmaPosicao, TAMANHO_BOTAO, type Alvo, type Posicao } from "./posicaoTroca";

  // Os marcadores das 6 posições de encaixe do botão de troca rápida, mostrados só durante o arrasto. O mais próximo (onde o botão vai encaixar ao soltar) fica destacado.
  // Enfeite visual: o jeito acessível de escolher a posição é o de Ajustes.
  let { alvos, destaque }: { alvos: readonly Alvo[]; destaque: Posicao } = $props();
</script>

{#each alvos as a (a.lado + a.altura)}
  <div class="alvo" class:destaque={mesmaPosicao(a, destaque)} style:left="{a.x}rem" style:top="{a.y}rem" style:width="{TAMANHO_BOTAO}rem" style:height="{TAMANHO_BOTAO}rem" aria-hidden="true"></div>
{/each}

<style>
  .alvo {
    position: fixed; z-index: 21; box-sizing: border-box; border-radius: 50%; pointer-events: none;
    border: 0.125rem dashed var(--suave); opacity: 0.6;
  }
  .alvo.destaque { border-style: solid; border-color: var(--acento); background: color-mix(in srgb, var(--acento) 18%, transparent); opacity: 1; }
</style>
