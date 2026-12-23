<script lang="ts">
  // Parte do 3º passo do primeiro uso: os pacotes extras de hinos que o índice remoto oferece, um por pacote (nome, hinos, tamanho e Baixar), SEM nada marcado. Reaproveita a
  // linha de Ajustes (LinhaPacote) e a frase curta com ⓘ (LinhaComInfo), que traz a licença e o aviso de direitos. Sem `pacotes[]` no índice (ou sem rede), nada aparece: sem erro.
  import Aviso from "./Aviso.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import LinhaPacote from "./LinhaPacote.svelte";
  import { andamentoDe } from "./ajustesAcoes";
  import { traduzirErroDoDownload } from "./erros";
  import { pacotesExtras, type VistaDoExtra } from "./hinario/extras.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { indice } from "./indice/indice.svelte";
  import { instalando } from "./instalando.svelte";
  import { formatarMB } from "./sons/formato";

  let { ocupado = false }: { ocupado?: boolean } = $props();
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const tamanho = (p: VistaDoExtra) => formatarMB(p.bytes, i18n.idioma);
  /** Só o que o índice oferece ou já está instalado e legível; o que o índice não traz e falhou ao ler fica para Ajustes. */
  const lista = $derived(pacotesExtras.lista.filter((p) => p.oferecido || p.instalado));
  const licenca = (id: string) => indice.atual?.pacotes?.find((p) => p.id === id)?.licenca;
  const detalhe = (p: VistaDoExtra) => [p.hinos === null ? null : i18n.tn("plural.hinos", p.hinos), p.bytes > 0 ? tamanho(p) : null].filter(Boolean).join(" · ");
  const direitos = (p: VistaDoExtra) => t("primeirouso.extras_direitos", { licenca: licenca(p.id) ?? t("creditos.extras_sem_licenca") });
</script>

{#if lista.length > 0}
  <li class="extras" data-item="extras" aria-labelledby="primeiro-uso-extras-titulo">
    <h3 id="primeiro-uso-extras-titulo">{t("primeirouso.extras_titulo")}</h3>
    {#each lista as p (p.id)}
      {@const and = pacotesExtras.andamento(p.id)}
      <div data-extra={p.id}>
        <LinhaComInfo id={`primeiro-uso-extra-${p.id}`} curto={t("primeirouso.extras_curto")} completo={`${t("primeirouso.extras_texto")} ${direitos(p)}`} />
        <LinhaPacote
          titulo={p.nome}
          detalhe={detalhe(p)}
          {...andamentoDe(t, "hinario", and)}
          instalado={p.instalado}
          rotuloRemover={t("hinario.remover")}
          aoRemover={() => pacotesExtras.remover(p.id)}
          confirmarRemocao={{ titulo: t("extras.remover_titulo", { nome: p.nome }), texto: t("extras.remover_texto") }}
          desabilitarRemover={ocupado || instalando.ocupado}
          rotuloBaixar={p.oferecido ? t("hinario.baixar", { tamanho: tamanho(p) }) : undefined}
          aoBaixar={() => pacotesExtras.baixar(p.id)}
          desabilitarBaixar={ocupado || instalando.ocupado}
        />
        {#if and.fase === "erro"}<Aviso tipo="erro">{traduzirErroDoDownload(and.erro, t)}</Aviso>{/if}
      </div>
    {/each}
  </li>
{/if}

<style>
  .extras { list-style: none; }
  h3 { margin: 0.25rem 0 0; font-size: 1rem; }
</style>
