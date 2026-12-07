<script lang="ts">
  import Aviso from "./Aviso.svelte";
  import LinhaPacote from "./LinhaPacote.svelte";
  import { andamentoDe } from "./ajustesAcoes";
  import { estadoDoTom, type acaoDasPartituras as montarAcaoDasPartituras } from "./ajustesTextos";
  import { traduzirErro, traduzirErroDoDownload } from "./erros";
  import { i18n } from "./i18n/index.svelte";
  import { instalando } from "./instalando.svelte";
  import { formatarMB } from "./sons/formato";
  import { listaCurta } from "./pacote";
  import { partituras } from "./partituras/partituras.svelte";

  // A lista dos instrumentos (um pacote de partituras por tom) de Ajustes, com a escolha múltipla, o erro de cada download, as partituras recusadas e o botão único
  // que baixa os marcados e atualiza os que têm pacote novo.
  let { hinarioInstalado, embutidas, acao }: { hinarioInstalado: boolean; embutidas: boolean; acao: ReturnType<typeof montarAcaoDasPartituras> } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
</script>

<div id="partituras-lista">
  {#each partituras.tons as l (l.tom)}
    <LinhaPacote
      titulo={t(`partituras.tom.${l.tom}`)}
      detalhe={estadoDoTom(t, { loja: l, embutidas })}
      {...andamentoDe(t, "partituras", l.andamento)}
      instalado={l.instalado && !embutidas}
      rotuloRemover={t("partituras.remover")}
      aoRemover={() => l.remover()}
      confirmarRemocao={{ titulo: t("partituras.remover_titulo", { tom: t(`partituras.tom.${l.tom}`) }), texto: t("partituras.remover_texto") }}
      desabilitarRemover={instalando.ocupado}
      rotuloBaixar={t("partituras.baixar", { tamanho: formatarMB(l.bytes, i18n.idioma) })}
      aoBaixar={() => l.baixar()}
      desabilitarBaixar={instalando.ocupado || !hinarioInstalado}
      selecionavel
      selecionado={partituras.marcado(l.tom)}
      aoSelecionar={(sim) => partituras.marcar(l.tom, sim)}
    />
    {#if l.andamento.fase === "erro"}
      <Aviso tipo="erro">{traduzirErroDoDownload(l.andamento.erro, t)}</Aviso>
    {/if}
    {#if l.recusadas.length > 0}
      <Aviso tipo="info">
        {t("partituras.recusadas", {
          total: l.recusadas.length,
          lista: listaCurta(l.recusadas.map((x) => x.numero)),
          motivo: traduzirErro(l.recusadas[0].motivo, t),
        })}
      </Aviso>
    {/if}
  {/each}
  {#if acao && hinarioInstalado}
    <!-- O botão único: baixa os instrumentos marcados e atualiza os que têm pacote novo, um de cada vez. -->
    <div class="acao-partituras" id="partituras-acao">
      <span class="meta">{acao.resumo}</span>
      <button class="botao primario" disabled={instalando.ocupado} onclick={() => partituras.baixarPendentes()}>{acao.rotulo}</button>
    </div>
  {/if}
</div>

<style>
  .acao-partituras { display: grid; gap: var(--espaco); margin: 0.6rem 0; }
</style>
