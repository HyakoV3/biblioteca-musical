<script lang="ts">
  // Ajustes > Conteúdo > Pacotes extras de hinos (docs/FORMATO.md): um cartão (LinhaPacote) por pacote, com nome, quantos hinos, tamanho e estado, e Baixar, Atualizar ou
  // Remover. Cada pacote é independente: baixar, atualizar ou remover um não toca o hinário principal nem os outros. O texto longo fica atrás do ⓘ (LinhaComInfo).
  import Aviso from "./Aviso.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import LinhaPacote from "./LinhaPacote.svelte";
  import { andamentoDe } from "./ajustesAcoes";
  import { traduzirErro, traduzirErroDoDownload } from "./erros";
  import { pacotesExtras, type VistaDoExtra } from "./hinario/extras.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { instalando } from "./instalando.svelte";
  import { formatarMB } from "./sons/formato";

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  /** "4 hinos · 1,2 MB · Instalado" (ou "Atualização disponível" / "Não instalado"): numa linha só, como as outras. */
  function detalhe(p: VistaDoExtra): string {
    const estado = p.instalado ? (p.desatualizado ? `${t("hinario.instalado")} · ${t("partituras.atualizacao")}` : t("hinario.instalado")) : t("hinario.nao_instalado");
    const hinos = p.hinos === null ? null : i18n.tn("plural.hinos", p.hinos);
    return [hinos, p.bytes > 0 ? formatarMB(p.bytes, i18n.idioma) : null, estado].filter(Boolean).join(" · ");
  }
  const tamanho = (p: VistaDoExtra) => formatarMB(p.bytes, i18n.idioma);
</script>

{#if pacotesExtras.lista.length > 0}
  <div id="pacotes-extras">
    <h3 class="sub" id="titulo-pacotes-extras">{t("extras.titulo")}</h3>
    <LinhaComInfo id="explica-extras" curto={t("extras.curto")} completo={t("extras.explica")} />
    {#each pacotesExtras.lista as p (p.id)}
      {@const and = pacotesExtras.andamento(p.id)}
      <LinhaPacote
        titulo={p.nome}
        detalhe={detalhe(p)}
        {...andamentoDe(t, "hinario", and)}
        instalado={p.instalado}
        rotuloRemover={t("hinario.remover")}
        aoRemover={() => pacotesExtras.remover(p.id)}
        confirmarRemocao={{ titulo: t("extras.remover_titulo", { nome: p.nome }), texto: t("extras.remover_texto") }}
        desabilitarRemover={instalando.ocupado}
        rotuloAtualizar={p.instalado && p.desatualizado && p.oferecido ? t("pacote.atualizar", { tamanho: tamanho(p) }) : undefined}
        aoAtualizar={() => pacotesExtras.baixar(p.id)}
        rotuloBaixar={p.oferecido ? t("hinario.baixar", { tamanho: tamanho(p) }) : undefined}
        aoBaixar={() => pacotesExtras.baixar(p.id)}
        desabilitarBaixar={instalando.ocupado}
      />
      {#if and.fase === "erro"}<Aviso tipo="erro">{traduzirErroDoDownload(and.erro, t)}</Aviso>{/if}
      {#if p.erro}<Aviso tipo="erro">{t("extras.erro_leitura", { nome: p.nome, erro: traduzirErro(p.erro, t) })}</Aviso>{/if}
    {/each}
  </div>
{/if}

<style>
  .sub { margin: 1.1rem 0 0.2rem; font-size: 0.85rem; letter-spacing: 0.05em; text-transform: uppercase; color: var(--suave); }
</style>
