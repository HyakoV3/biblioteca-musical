<script lang="ts">
  import DialogoApagarLote from "./DialogoApagarLote.svelte";
  import LiberarEspaco from "./LiberarEspaco.svelte";
  import type { MetaGravacao } from "./gravacoes";
  import type { ListaDeGravacoes } from "./gravadorLista.svelte";
  import { i18n } from "./i18n/index.svelte";

  // Os botões das ações em lote (I-39): fora da seleção, "Selecionar" e "Liberar espaço"; na seleção, a contagem e as ações sobre as marcadas (só valem as que o filtro de agora mostra).
  let { lista, filtradas, agora }: { lista: ListaDeGravacoes; filtradas: readonly MetaGravacao[]; agora: number } = $props();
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
      <button class="botao" id="sair-selecao" onclick={() => lote.sair()}>{t("gravador.selecao_sair")}</button>
    </div>
  </div>
{:else}
  <div class="botoes-lote">
    <button class="botao" id="selecionar" onclick={() => lote.entrar()}>{t("gravador.selecionar")}</button>
    <button class="botao" id="liberar-espaco" onclick={() => (lote.liberando = true)}>{t("gravador.liberar")}</button>
  </div>
{/if}

{#if lote.confirmando}
  <DialogoApagarLote titulo={t("gravador.apagar_lote_titulo")} itens={marcadas} ocupado={lote.ocupado} aoConfirmar={() => lote.apagarMarcadas(ids)} aoFechar={() => (lote.confirmando = false)} />
{/if}
{#if lote.liberando}
  <LiberarEspaco todas={lista.todas} {agora} aoApagar={(alvo) => lote.apagar(alvo)} aoFechar={() => (lote.liberando = false)} />
{/if}

<style>
  .botoes-lote { display: flex; flex-wrap: wrap; gap: var(--espaco); }
  .botoes-lote .botao { min-height: var(--toque-minimo); }
  .barra-lote { display: grid; gap: var(--espaco); padding: 0.6rem; border: var(--borda-padrao); border-radius: var(--raio); }
  .barra-lote p { margin: 0; }
  .perigo { border-width: 0.125rem; border-color: var(--perigo); font-weight: 700; }
</style>
