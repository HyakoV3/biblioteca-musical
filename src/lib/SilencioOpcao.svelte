<script lang="ts">
  import Interruptor from "./Interruptor.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { escolherSilencio, estadoDoSilencio, pedirAcessoAoSilencio } from "./silencio";

  // "Silenciar o celular enquanto grava" (em Ajustes → Gravação): só no Android, onde a ponte existe. O acesso é concedido fora do app, então o estado é relido na volta.
  let { ocupado = false }: { ocupado?: boolean } = $props();
  let estado = $state(estadoDoSilencio());
  let semTela = $state(false);
  const reler = () => (estado = estadoDoSilencio());
  // A tela de acesso só "não abriu" se a escolha foi guardada (opção ligada); se a ponte falhou, o interruptor volta ao que o aparelho tem, sem a mensagem errada.
  // `refeito` recria o interruptor: se a ponte falhou, ele volta ao que o aparelho tem (o Svelte não reescreve o DOM quando o valor guardado não mudou).
  let refeito = $state(0);
  function escolher(ligar: boolean) {
    const abriu = escolherSilencio(ligar);
    reler();
    semTela = !abriu && !!estado?.ligado;
    if (estado?.ligado !== ligar) refeito++; // só recria quando o aparelho diverge da escolha: recriar a cada toque tiraria o foco do teclado e do leitor de tela
  }
</script>

<svelte:window onfocus={reler} />
<svelte:document onvisibilitychange={reler} />

{#if estado}
  {#key refeito}
    <label class="linha"><span>{i18n.t("gravador.silenciar")}</span><Interruptor ligado={estado.ligado} desabilitado={ocupado} descritoPor="ajuda-gravador-silenciar-curto" aoMudar={escolher} /></label>
  {/key}
  <LinhaComInfo curto={i18n.t("gravador.silenciar_ajuda_curto")} completo={i18n.t("gravador.silenciar_ajuda")} id="ajuda-gravador-silenciar" />
  {#if estado.ligado && !estado.permitido}
    <p class="meta">{i18n.t("gravador.silenciar_sem_acesso")}</p>
    <button type="button" class="botao" disabled={ocupado} onclick={() => (semTela = !pedirAcessoAoSilencio())}>{i18n.t("gravador.silenciar_permitir")}</button>
    {#if semTela}<p class="meta" role="alert">{i18n.t("gravador.silenciar_sem_tela")}</p>{/if}
  {/if}
{/if}

<style>
  .linha { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; min-height: 2.75rem; cursor: pointer; }
  button { justify-self: start; }
</style>
