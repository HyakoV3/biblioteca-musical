<script lang="ts">
  import { onMount, tick } from "svelte";
  import DialogoApagarLote from "./DialogoApagarLote.svelte";
  import { formatarTamanho } from "./gravador";
    import type { MetaGravacao } from "./gravacoes";
  import { i18n } from "./i18n/index.svelte";
  import { PRAZOS_DE_LIMPEZA, maisAntigasQue } from "./organizar";
  import { estimarEspaco, type Espaco } from "./persistencia";

  // "Liberar espaço" (I-39; mora no cartão Gravação de Ajustes): apagar as gravações mais antigas que 30, 90 ou 180 dias. As favoritas ficam de fora, a não ser que a pessoa marque o contrário. O diálogo mostra a quantidade e o espaço
  // ANTES de apagar (e o espaço que o app usa no aparelho, quando o sistema informa).
  let { todas, agora, aoApagar, aoFechar, aoConcluir, erro = false }: { todas: readonly MetaGravacao[]; agora: number; aoApagar: (ids: string[]) => Promise<boolean>; aoFechar: () => void; aoConcluir?: () => void; erro?: boolean } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  let dias = $state<number>(PRAZOS_DE_LIMPEZA[1]);
  let comFavoritas = $state(false);
  let ocupado = $state(false);
  let espaco = $state<Espaco | null>(null);
  const alvo = $derived(maisAntigasQue(todas, { dias, agora, comFavoritas }));
  const favoritasPoupadas = $derived(comFavoritas ? 0 : maisAntigasQue(todas, { dias, agora, comFavoritas: true }).length - alvo.length);

  onMount(() => {
    void estimarEspaco().then((e) => (espaco = e));
  });

  async function confirmar() {
    ocupado = true;
    const ok = await aoApagar(alvo.map((m) => m.id));
    ocupado = false;
    if (!ok) return;
    aoFechar();
    await tick(); // o diálogo saiu do DOM: quem abriu devolve o foco (o botão que o abriu)
    aoConcluir?.();
  }
</script>

<DialogoApagarLote titulo={t("gravador.liberar_titulo")} itens={alvo} {ocupado} aoConfirmar={confirmar} {aoFechar}>
  <div class="controles">
    <label class="prazo">
      <span>{t("gravador.liberar_prazo")}</span>
      <select class="campo-texto" id="prazo-limpeza" bind:value={dias} disabled={ocupado}>
        {#each PRAZOS_DE_LIMPEZA as d (d)}<option value={d}>{t("gravador.liberar_dias", { n: d })}</option>{/each}
      </select>
    </label>
    <label class="favoritas">
      <input type="checkbox" id="limpeza-favoritas" bind:checked={comFavoritas} disabled={ocupado} />
      <span>{t("gravador.liberar_favoritas")}</span>
    </label>
    {#if favoritasPoupadas > 0}<p class="meta">{i18n.tn("plural.liberar_poupadas", favoritasPoupadas)}</p>{/if}
    {#if erro}<p class="meta" id="liberar-erro-apagar" role="alert">{t("ajustes.liberar_erro")}</p>{/if}
    {#if espaco}<p class="meta" id="espaco-do-app">{t("gravador.liberar_espaco_app", { usado: formatarTamanho(espaco.usado, i18n.idioma), cota: formatarTamanho(espaco.cota, i18n.idioma) })}</p>{/if}
  </div>
</DialogoApagarLote>

<style>
  .controles { display: grid; gap: var(--espaco); }
  .controles p { margin: 0; }
  .prazo { display: grid; gap: var(--espaco-p); }
  .favoritas { display: flex; align-items: center; gap: var(--espaco); min-height: var(--toque-minimo); }
  .favoritas input { width: 1.5rem; height: 1.5rem; flex: none; }
</style>
