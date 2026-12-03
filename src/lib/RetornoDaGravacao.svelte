<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import Aviso from "./Aviso.svelte";
  import { avisoGuardada } from "./avisoGuardada.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { irAoGravador } from "./irAoGravador";

  // O retorno ao parar fora da aba Gravador (I-49, fase 2): "Guardada · Ver no Gravador", e o aviso de uma gravação perdida (que antes só aparecia na tela inicial). Sem isto, gravar na tela do hino terminava em silêncio.
  // Com o aviso desligado em Ajustes (ou pelo "Não avisar mais"), só o aviso visual some: o texto para o leitor de tela continua sendo anunciado.
  // A região de status fica sempre na tela (só o texto muda), porque o leitor de tela só anuncia de forma confiável o que muda dentro de uma região que já existia.
  const t = (c: Parameters<typeof i18n.t>[0]) => i18n.t(c);
  // O retorno é desta visita a ESTE hino: a página o põe num {#key hino.numero} (ir de um hino a outro o remonta) e, ao montar, esquece um retorno que sobrou de outra rota
  // (a gravação parada em Ajustes, por exemplo), a menos que haja gravação em curso.
  if (!emCurso.gravando) emCurso.guardada = false;
  onDestroy(() => (emCurso.guardada = false));

  // "Não avisar mais" muda uma preferência guardada, então o próprio aviso vira a confirmação (e leva o foco, que senão cairia no <body> junto com o botão apertado) até a pessoa dizer "Entendi".
  let confirmou = $state(false);
  let confirmacao = $state<HTMLElement>();
  $effect(() => {
    if (!emCurso.guardada) confirmou = false;
  });
  async function naoAvisarMais() {
    avisoGuardada.definir(false);
    confirmou = true;
    await tick();
    confirmacao?.focus();
  }
</script>

<p class="so-leitor" role="status">{emCurso.guardada && (avisoGuardada.ligado || confirmou) ? t(confirmou ? "gravarhino.aviso_desligado" : "gravarhino.guardada_anuncio") : emCurso.guardada ? t("gravarhino.guardada_anuncio") : ""}</p>
{#if emCurso.guardada && (avisoGuardada.ligado || confirmou)}
  <Aviso tipo="sucesso">
    {#if confirmou}
      <span id="aviso-desligado" tabindex="-1" bind:this={confirmacao}>{t("gravarhino.aviso_desligado")}</span>
    {:else}
      <span id="gravacao-guardada">{t("gravarhino.guardada")}</span>
    {/if}
    {#snippet acao()}
      <span class="botoes">
        {#if !confirmou}<button class="botao" onclick={irAoGravador}>{t("gravarhino.ver_no_gravador")}</button>{/if}
        <button class="botao" onclick={() => (emCurso.guardada = false)}>{t("gravador.fechar_aviso")}</button>
        {#if !confirmou}<button class="botao" onclick={naoAvisarMais}>{t("gravarhino.nao_avisar")}</button>{/if}
      </span>
    {/snippet}
  </Aviso>
{/if}
{#if emCurso.perdida}
  <Aviso tipo="erro">
    <span id="gravacao-perdida">{t(emCurso.perdida === "incerta" ? "gravador.perdida_incerta" : "gravador.perdida")}</span>
    {#snippet acao()}
      <button class="botao" onclick={() => (emCurso.perdida = null)}>{t("gravador.fechar_aviso")}</button>
    {/snippet}
  </Aviso>
{/if}

<style>
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco); justify-content: flex-end; }
</style>
