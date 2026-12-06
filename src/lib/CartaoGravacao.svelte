<script lang="ts">
  import Cartao from "./Cartao.svelte";
  import { avisoGuardada } from "./avisoGuardada.svelte";
  import Interruptor from "./Interruptor.svelte";
  import { i18n } from "./i18n/index.svelte";
  import LiberarEspaco from "./LiberarEspaco.svelte";
  import { gravacaoTocando } from "./gravacaoTocando.svelte";
  import { gravacoes, type MetaGravacao } from "./gravacoes";

  // O cartão "Gravação" de Ajustes: liga ou desliga o aviso "Gravação guardada" da tela do hino e guarda o "Liberar espaço" (I-39), que apaga as gravações mais antigas. `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes).
  let { aoAlternar }: { aoAlternar: (aberto: boolean) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0]) => i18n.t(c);
  let aberto = $state(false);
  let todas = $state.raw<readonly MetaGravacao[]>([]);
  let liberando = $state(false);
  let erro = $state(false);
  let botao = $state<HTMLButtonElement | null>(null);

  async function abrirLiberar() {
    erro = false;
    try {
      todas = await gravacoes.listarTodas(); // lê só os metadados, na hora de abrir
      liberando = true;
    } catch (e) {
      console.warn("ajustes: não foi possível ler as gravações", e);
      erro = true;
    }
  }
  async function apagar(ids: string[]): Promise<boolean> {
    if (ids.length === 0) return true;
    try {
      await gravacoes.apagarVarias(ids);
      gravacaoTocando.pararSeFor(ids);
      return true;
    } catch (e) {
      console.warn("ajustes: não foi possível apagar várias", e);
      erro = true;
      return false;
    }
  }
</script>

<Cartao name="ajustes" id="cartao-gravacao" titulo={t("ajustes.gravacao")} resumo={avisoGuardada.ligado ? t("ajustes.aviso_guardada_ligado") : t("ajustes.aviso_guardada_desligado")} bind:aberto aoAlternar={aoAlternar}>
  <label class="selecionar">
    <span>{t("ajustes.aviso_guardada")}</span>
    <Interruptor ligado={avisoGuardada.ligado} aoMudar={(v) => avisoGuardada.definir(v)} />
  </label>
  <p class="meta">{t("ajustes.aviso_guardada_ajuda")}</p>
  <button class="botao liberar" id="liberar-espaco" bind:this={botao} onclick={abrirLiberar}>{t("gravador.liberar")}</button>
  <p class="meta">{t("ajustes.liberar_ajuda")}</p>
  {#if erro}<p class="meta" id="liberar-erro" role="alert">{t("ajustes.liberar_erro")}</p>{/if}
</Cartao>
{#if liberando}
  <LiberarEspaco {todas} agora={Date.now()} aoApagar={apagar} aoFechar={() => (liberando = false)} aoConcluir={() => botao?.focus()} />
{/if}

<style>
  .selecionar { display: flex; align-items: center; justify-content: space-between; gap: var(--espaco); min-height: 2.75rem; cursor: pointer; }
  /* Ocupa a largura toda da linha, com o alvo de toque mínimo. */
  .liberar { width: 100%; min-height: var(--toque-minimo); margin-top: 0.5rem; }
</style>
