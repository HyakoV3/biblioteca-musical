<script lang="ts">
  import { goto } from "$app/navigation";
  import Aviso from "./Aviso.svelte";
  import { biblioteca } from "./biblioteca.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { i18n } from "./i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import { lugarDoHino, pedirRetomada } from "./lugarDoHino.svelte";
  import { avisoDepoisDeMudar, passoDoChip } from "./saidaDoGravador";
  import { tituloDoHino } from "./titulo";

  // O chip "Voltar ao hino N" no alto do Gravador (I-49, fase 1): reabre o último hino que a pessoa deixou, na mesma aba e na mesma rolagem. Só existe com
  // hino lembrado nesta sessão (e presente no hinário instalado). Sem o serviço do Android, sair do Gravador para a gravação: avisa antes, em vez de parar em silêncio.
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const hino = $derived(lugarDoHino.numero === null ? undefined : biblioteca.hino(lugarDoHino.numero));
  let avisando = $state(false);
  // Se a gravação acabou enquanto o aviso estava aberto, ele não tem mais o que dizer: zera o estado (senão uma gravação nova o reabriria sozinha e o toque pularia a confirmação).
  const aviso = $derived(avisoDepoisDeMudar(avisando, emCurso));
  $effect(() => {
    if (avisando && !aviso) avisando = false;
  });

  function ir() {
    if (!hino) return;
    if (passoDoChip(emCurso, aviso) === "avisar") {
      avisando = true;
      return;
    }
    avisando = false;
    pedirRetomada();
    // Se a navegação falhar, o pedido de retomada não pode ficar armado (abrir pela lista começa do zero).
    goto(`/hino/${hino.numero}`).catch(() => {
      lugarDoHino.retomar = false;
    });
  }
</script>

{#if hino}
  {@const nome = tituloDoHino(hino, i18n.idioma)}
  <button id="voltar-ao-hino" class="botao chip" onclick={ir} aria-label={t("gravador.voltar_ao_hino_aria", { n: hino.numero, titulo: nome })} title={nome}>
    <Icone nome="voltar" tamanho={20} />
    <span class="texto">{t("gravador.voltar_ao_hino", { n: hino.numero })} · {nome}</span>
  </button>
  {#if aviso}
    <Aviso tipo="info"><span id="aviso-sair-gravando">{t("gravador.sair_para_a_gravacao")}</span></Aviso>
    <div class="acoes">
      <button class="botao" onclick={ir}>{t("gravador.sair_e_parar")}</button>
      <button class="botao" onclick={() => (avisando = false)}>{t("gravador.ficar")}</button>
    </div>
  {/if}
{/if}

<style>
  .chip { display: flex; justify-content: flex-start; align-items: center; gap: var(--espaco); width: 100%; min-height: var(--toque-minimo); box-sizing: border-box; text-align: start; margin-bottom: var(--espaco-g); }
  .texto { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .acoes { display: flex; flex-wrap: wrap; gap: var(--espaco); margin-bottom: var(--espaco-g); }
  .acoes .botao { flex: 1 1 8rem; min-height: var(--toque); }
</style>
