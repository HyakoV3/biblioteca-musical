<script lang="ts">
  import DialogoApagarLote from "./DialogoApagarLote.svelte";
    import type { MetaGravacao } from "./gravacoes";
  import type { ListaDeGravacoes } from "./gravadorLista.svelte";
  import { i18n } from "./i18n/index.svelte";

  // Os botões das ações em lote (I-39): fora da seleção, "Selecionar" (o "Liberar espaço" mora em Ajustes); na seleção, a contagem e as ações sobre as marcadas (só valem as que o filtro de agora mostra).
  let { lista, filtradas }: { lista: ListaDeGravacoes; filtradas: readonly MetaGravacao[] } = $props();
  const lote = $derived(lista.lote);
  const marcadas = $derived(filtradas.filter((m) => lote.selecionadas.has(m.id)));

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const ids = $derived(marcadas.map((m) => m.id));
</script>

{#if lote.selecionando}
  <div class="barra-lote" id="barra-lote" role="group" aria-label={t("gravador.selecionar")}>
    <p class="meta" id="selecionadas" role="status">{i18n.tn("plural.selecionadas", marcadas.length)}</p>
    <div class="botoes-lote">
      <button class="botao" id="selecionar-filtradas" onclick={() => lote.marcar(filtradas.map((m) => m.id))}>{t("gravador.selecao_todas")}</button>
      <button class="botao" id="limpar-selecao" disabled={marcadas.length === 0 || lote.ocupado} onclick={() => lote.marcar([])}>{t("gravador.selecao_limpar")}</button>
      <button class="botao" id="favoritar-lote" disabled={marcadas.length === 0 || lote.ocupado} onclick={() => lote.favoritar(ids, true)}>{t("gravador.lote_favoritar")}</button>
      <button class="botao" id="desfavoritar-lote" disabled={marcadas.length === 0 || lote.ocupado} onclick={() => lote.favoritar(ids, false)}>{t("gravador.lote_desfavoritar")}</button>
      <button class="botao perigo" id="apagar-lote" disabled={marcadas.length === 0 || lote.ocupado} onclick={() => (lote.confirmando = true)}>{t("gravador.lote_apagar", { n: marcadas.length })}</button>
    </div>
    <button class="botao sair" id="sair-selecao" onclick={() => lote.sair()}>{t("gravador.selecao_sair")}</button>
  </div>
{:else}
  <button class="botao selecionar" id="selecionar" onclick={() => lote.entrar()}>{t("gravador.selecionar")}</button>
{/if}

{#if lote.confirmando}
  <DialogoApagarLote titulo={t("gravador.apagar_lote_titulo")} itens={marcadas} ocupado={lote.ocupado} aoConfirmar={() => lote.apagarMarcadas(ids)} aoFechar={() => (lote.confirmando = false)} />
{/if}

<style>
  /* Os botões ocupam a largura toda da linha: um embaixo do outro no mínimo de 10 rem (160 px), lado a lado quando cabem. */
  .botoes-lote { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: var(--espaco); }
  .botao { min-height: var(--toque-minimo); }
  .selecionar { width: 100%; }
  .sair { justify-self: end; }
  .barra-lote { display: grid; gap: var(--espaco); padding: 0.6rem; border: var(--borda-padrao); border-radius: var(--raio); }
  .barra-lote p { margin: 0; }
  .perigo { border-width: 0.125rem; border-color: var(--perigo); font-weight: 700; }
</style>
