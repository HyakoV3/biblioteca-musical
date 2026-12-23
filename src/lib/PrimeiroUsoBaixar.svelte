<script lang="ts">
  import Aviso from "./Aviso.svelte";
  import BotaoInfo from "./BotaoInfo.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import PrimeiroUsoExtras from "./PrimeiroUsoExtras.svelte";
  import { biblioteca } from "./biblioteca.svelte";
  import { hinario } from "./hinario/hinario.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { traduzirErroDoDownload } from "./erros";
  import { porcentagemTotal, progressoTotal } from "./pacote";
  import { partituras } from "./partituras/partituras.svelte";
  import type { Tom } from "./partituras/tipos";
  import { formatarMB } from "./sons/formato";

  // O 3º passo do primeiro uso (I-71, I-74): uma SUGESTÃO de download baseada no que a pessoa escolheu antes. Cada item tem uma linha curta, o botão com o tamanho e um ⓘ que abre a explicação (o que é, por que baixar) abaixo do item;
  // nenhum vem marcado e não há botão que baixe tudo (os direitos do hinário completo estão em análise: nada de download num toque só). Sons gravados ficam só em Ajustes.
  // As partituras só entram em um hinário já instalado (o Rust recusa sem ele): o botão delas fica desabilitado, com o motivo escrito, até o hinário estar no aparelho.
  let { tom, ocupado, aoFechar, aoVoltar, titulo = $bindable(null) }: { tom: Tom | null; ocupado: boolean; aoFechar: () => void; aoVoltar: () => void; titulo?: HTMLElement | null } = $props();

  type Andamento = typeof hinario.andamento;
  type Item = { id: string; nome: string; texto: string; instalado: boolean; andamento: Andamento; nota?: string; botao: string; liberado: boolean; baixar: () => void };
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const tamanho = (bytes: number) => formatarMB(bytes, i18n.idioma);
  const FASES = ["baixando", "conferindo", "instalando"];
  /** Qual explicação (ⓘ) está aberta, por item: abre e recolhe abaixo do item, sem diálogo dentro do diálogo. */
  let abertos = $state<Record<string, boolean>>({ hinario: false, partituras: false });

  /** O botão que tinha o foco some quando o item vira "Instalado": a frase de status o recebe, para o foco não cair no <body> do diálogo modal. */
  function receberFoco(el: HTMLElement) {
    const atual = document.activeElement;
    if (!atual || atual === document.body || atual.tagName === "DIALOG") el.focus();
  }

  const hinarioInstalado = $derived(biblioteca.pacote?.exemplo === false);
  const loja = $derived(tom ? partituras.de(tom) : undefined);
  /** Ainda há algo a sugerir (o hinário ou as partituras do tom): só então a frase "depois, em Ajustes" faz sentido. */
  const faltaBaixar = $derived(!hinarioInstalado || (!!loja && !loja.instalado));
  const tomNome = $derived(tom ? t(`partituras.tom.${tom}`) : "");

  /** Marca e baixa as partituras do tom escolhido (o mesmo caminho de Ajustes); o erro, se houver, fica no andamento da loja do tom. */
  async function baixarPartiturasDoTom() {
    if (!tom || ocupado) return;
    partituras.marcar(tom, true);
    await partituras.baixarPendentes();
  }
  const baixarHinario = () => void (!ocupado && hinario.baixar());

  const itemHinario = $derived<Item>({
    id: "hinario", nome: t("primeirouso.hinario_nome"), texto: t("primeirouso.hinario_texto"), instalado: hinarioInstalado, andamento: hinario.andamento,
    botao: t("primeirouso.baixar_hinario", { tamanho: tamanho(hinario.bytes) }), liberado: !ocupado, baixar: baixarHinario,
  });
  const itemPartituras = $derived<Item | null>(
    tom && loja
      ? {
          id: "partituras", nome: t("primeirouso.partituras_nome", { tom: tomNome }), texto: t("primeirouso.partituras_texto"), instalado: loja.instalado, andamento: loja.andamento,
          nota: hinarioInstalado ? undefined : t("primeirouso.partituras_precisa_hinario"),
          botao: t("primeirouso.baixar_partituras", { tom: tomNome, tamanho: tamanho(loja.bytes) }), liberado: hinarioInstalado && !ocupado, baixar: () => void baixarPartiturasDoTom(),
        }
      : null,
  );
</script>

{#snippet progresso(andamento: Andamento)}
  {#if FASES.includes(andamento.fase)}
    {@const texto = andamento.fase === "baixando" ? t("hinario.baixando", { n: porcentagemTotal(andamento.fase, andamento.progresso) }) : andamento.fase === "conferindo" ? t("hinario.conferindo") : t("hinario.instalando")}
    <progress value={progressoTotal(andamento.fase, andamento.progresso)} max="1" aria-label={texto}></progress>
    <p class="meta" role="status">{texto}</p>
  {:else if andamento.fase === "erro"}
    <Aviso tipo="erro">{traduzirErroDoDownload(andamento.erro, t)}</Aviso>
  {/if}
{/snippet}

{#snippet item(i: Item)}
  <li class="item" data-item={i.id}>
    <div class="cab">
      <h3>{i.nome}</h3>
      <BotaoInfo bind:aberto={abertos[i.id]} controla={`primeiro-uso-info-${i.id}`} rotulo={t("ajustes.explicacao", { secao: i.nome })} />
    </div>
    {#if abertos[i.id]}<p class="meta" id={`primeiro-uso-info-${i.id}`}>{i.texto}</p>{/if}
    {#if i.instalado}
      <p class="meta instalado" role="status" tabindex="-1" use:receberFoco>{t("primeirouso.instalado")}</p>
    {:else}
      {#if i.nota}<p class="meta" id={`primeiro-uso-nota-${i.id}`}>{i.nota}</p>{/if}
      <button class="botao primario" id={`primeiro-uso-baixar-${i.id}`} disabled={!i.liberado} aria-describedby={i.nota ? `primeiro-uso-nota-${i.id}` : undefined} onclick={i.baixar}>{i.botao}</button>
    {/if}
    {@render progresso(i.andamento)}
  </li>
{/snippet}

<h2 id="primeiro-uso-titulo" bind:this={titulo} tabindex="-1">{t("primeirouso.baixar_titulo")}</h2>
<LinhaComInfo curto={t("primeirouso.baixar_curto")} completo={t("primeirouso.baixar_ajuda")} id="primeiro-uso-baixar-ajuda" />
<ul class="itens">
  {@render item(itemHinario)}
  {#if itemPartituras}
    {@render item(itemPartituras)}
  {:else}
    <li class="item" data-item="sem-tom"><p class="meta">{t("primeirouso.sem_tom")}</p></li>
  {/if}
  <PrimeiroUsoExtras {ocupado} />
</ul>
{#if faltaBaixar}<p class="meta">{t("primeirouso.depois")}</p>{/if}

<div class="acoes">
  <button class="botao" id="primeiro-uso-voltar" disabled={ocupado} onclick={aoVoltar}>{t("primeirouso.voltar")}</button>
  <button class="botao" id="hinario-agora-nao" disabled={ocupado} onclick={aoFechar}>{hinarioInstalado ? t("primeirouso.fechar") : t("primeirouso.agora_nao")}</button>
</div>

<style>
  h2 { margin: 0 0 0.75rem; font-size: 1.2rem; }
  h2:focus { outline: none; }
  .instalado:focus { outline: none; }
  .cab { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.25rem; }
  h3 { margin: 0; font-size: 1rem; }
  p { margin: 0 0 0.75rem; }
  .itens { list-style: none; margin: 0 0 0.75rem; padding: 0; display: grid; gap: 0.5rem; max-height: 50vh; overflow-y: auto; }
  .item { padding: 0.5rem 0.75rem; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); }
  .item .botao { min-height: var(--toque); }
  progress { width: 100%; height: 0.625rem; accent-color: var(--acento); margin: 0.5rem 0; }
  /* Voltar pequeno (largura do texto) e "Agora não" com o resto da linha; o texto longo quebra em linhas. Com fonte muito grande, o Voltar passa para cima (flex-wrap). */
  .acoes { display: flex; flex-wrap: wrap; gap: var(--espaco); margin-top: 0.5rem; }
  .acoes .botao { min-height: var(--toque); padding-block: 0.25rem; text-align: center; }
  .acoes #primeiro-uso-voltar { flex: none; }
  .acoes #hinario-agora-nao { flex: 1 1 10rem; min-width: 0; }
</style>
