<script lang="ts">
  // Botão de pular para a parte anterior ou a próxima do hino todo (I-18), no miniplayer e no player. Só existe no hino todo com mais de uma
  // parte (em parte tocada sozinha, em hino de uma parte só e em gravação não há o que pular) e fica desabilitado enquanto a duração não é
  // conhecida ou não há para onde ir (a próxima, na última parte). O nome acessível e a dica dizem o destino: "Próxima parte: Segunda vez".
  import { i18n } from "#lib/i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import { reproducao, type DirecaoDoPulo } from "./reproducao.svelte";
  import { rotuloDaParte } from "./rotulo-vez";

  // `numero`: só aparece se é este o hino que toca (o player de um hino não mostra os botões de outro). `tamanho`: o do ícone.
  let { direcao, numero, tamanho = 24 }: { direcao: DirecaoDoPulo; numero?: number; tamanho?: number } = $props();

  const atual = $derived(reproducao.atual);
  const existe = $derived(reproducao.pulaPartes() && (numero === undefined || atual?.numero === numero));
  const destino = $derived(existe ? reproducao.destinoDoPulo(direcao) : null);
  const rotulo = $derived.by(() => {
    const base = direcao === "anterior" ? "audio.parte_anterior" : "audio.proxima_parte";
    if (destino === null || !atual) return i18n.t(base);
    const parte = rotuloDaParte(destino, destino !== "intro" && atual.comFinal && destino === atual.total);
    return i18n.t(`${base}_destino`, { parte });
  });
</script>

{#if existe}
  <button
    type="button"
    class="pular"
    data-direcao={direcao}
    disabled={reproducao.duracao === 0 || destino === null}
    aria-label={rotulo}
    title={rotulo}
    onclick={() => void reproducao.pularParte(direcao)}
  >
    <Icone nome={direcao} {tamanho} />
  </button>
{/if}

<style>
  /* O tamanho vem de quem usa (`--pular-tamanho`): 2.75rem (44 px) no miniplayer, 3rem (48 px) no player. */
  .pular {
    flex: none; display: inline-flex; align-items: center; justify-content: center;
    width: var(--pular-tamanho, var(--toque-minimo)); height: var(--pular-tamanho, var(--toque-minimo)); padding: 0;
    border: 0; border-radius: var(--raio); background: transparent; color: var(--texto); cursor: pointer;
  }
  .pular:disabled { opacity: 0.4; cursor: not-allowed; }
</style>
