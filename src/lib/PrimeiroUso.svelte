<script lang="ts">
  import Aviso from "./Aviso.svelte";
  import { biblioteca } from "./biblioteca.svelte";
  import { avisoDispensado, deveAvisar, dispensarAviso } from "./hinario/aviso";
  import { hinario } from "./hinario/hinario.svelte";
  import { instalando } from "./instalando.svelte";
  import { porcentagemTotal, progressoTotal } from "./pacote";
  import { i18n } from "./i18n/index.svelte";
  import { traduzirErroDoDownload } from "./erros";
  import { formatarMB } from "./sons/formato";
  import { escolherMeuTom, limparMeuTom } from "./meuTom";
  import { escolhaDoTom } from "./partituras/escolha.svelte";
  import { partituras } from "./partituras/partituras.svelte";
  import { TONS, type Tom } from "./partituras/tipos";
  import { TIPOS_DE_VOZ, gravarPadrao, lerPadrao, type SoloPadrao } from "./soloPadrao";
  import { reproducao } from "./reproducao.svelte";
  import { tick, type Snippet } from "svelte";
  import type { TipoVoz } from "./instrumentos";

  // I-71, a tela de primeiro uso: com só o pacote de exemplo e um hinário para baixar, três passos curtos (todos podem ser pulados com "Agora não"):
  // 1) em que TOM a pessoa lê (grava as partituras e o Afinador), 2) qual VOZ ela canta (vira o padrão do "Só a minha voz"), 3) baixar o hinário e as partituras desse tom, com o total.
  // Substitui o antigo aviso do hinário (a mesma chave `prefs.hinario_aviso`, o mesmo gatilho) para não haver duas janelas. Tudo se muda depois em Ajustes (Conteúdo e "Meu tom e minha voz").
  // É um <dialog> modal nativo: o foco fica nele e o Esc o dispensa (menos durante o download).
  type ChaveI18n = Parameters<typeof i18n.t>[0];
  const t = (c: ChaveI18n, p?: Record<string, string | number>) => i18n.t(c, p);
  type Passo = "tom" | "voz" | "baixar" | "fim";
  let passo = $state<Passo>("tom");
  let dispensado = $state(avisoDispensado());
  let janela = $state<HTMLDialogElement | null>(null);
  let tomEscolhido = $state<Tom | null>(escolhaDoTom.atual);
  let vozEscolhida = $state<TipoVoz | null>(lerPadrao()?.voz ?? null);
  /** O download encadeado (hinário e depois as partituras) está em curso: a janela não fecha sozinha nem se deixa dispensar. */
  let rodando = $state(false);
  let partiturasFalharam = $state(false);

  const aberto = $derived(rodando || passo === "fim" || deveAvisar(biblioteca.pacote, hinario.disponivel, dispensado));
  const lojaDoTom = $derived(tomEscolhido ? partituras.de(tomEscolhido) : undefined);
  const baixandoHinario = $derived(["baixando", "conferindo", "instalando"].includes(hinario.andamento.fase));
  // O erro do hinário aparece mesmo com tom escolhido: só passa a valer o andamento das partituras quando o hinário não está baixando nem deu erro.
  const andamento = $derived(baixandoHinario || hinario.andamento.fase === "erro" || !lojaDoTom ? hinario.andamento : lojaDoTom.andamento);
  const ocupado = $derived(rodando || baixandoHinario || instalando.ocupado);
  const tamanho = (bytes: number) => formatarMB(bytes, i18n.idioma);

  $effect(() => {
    if (!janela) return;
    if (aberto && !janela.open) janela.showModal();
    else if (!aberto && janela.open) janela.close();
  });

  const nomeDoTom = (tom: Tom) => t(`partituras.tom.${tom}`);
  const dica = (tom: Tom) => t(`partituras.instr.${tom}`);

  function dispensar() {
    if (rodando) return;
    dispensarAviso();
    dispensado = true;
    passo = "tom";
  }

  /** O título do passo de agora: recebe o foco a cada troca de passo (o botão que tinha o foco some com o passo, e o leitor de tela precisa ouvir a pergunta nova). */
  let titulo = $state<HTMLElement | null>(null);
  async function irPara(novo: Passo) {
    passo = novo;
    await tick();
    titulo?.focus();
  }

  function irParaVoz() {
    if (tomEscolhido) escolherMeuTom(tomEscolhido);
    else limparMeuTom(); // "Ainda não sei" também desfaz um tom que já tinha sido gravado (voltou e mudou de ideia)
    void irPara("voz");
  }

  function irParaBaixar() {
    const atual = lerPadrao();
    const novo: SoloPadrao | null = vozEscolhida ? { voz: vozEscolhida, modo: atual?.modo ?? "desligado" } : null;
    if (novo || atual) {
      gravarPadrao(novo);
      reproducao.reaplicarPadraoDeVoz(); // hinos já abertos nesta sessão e sem memória própria passam a valer o novo padrão
    }
    void irPara("baixar");
  }

  /** Marca e baixa as partituras do tom escolhido; `partiturasFalharam` diz se não ficaram instaladas. */
  async function baixarPartiturasDoTom(tom: Tom) {
    partituras.marcar(tom, true);
    await partituras.baixarPendentes();
    partiturasFalharam = !partituras.de(tom)?.instalado;
  }

  /** Baixa o hinário e, se deu certo e há tom escolhido, as partituras desse tom; no fim, mostra o resultado (a janela fica aberta até lá). */
  async function baixarTudo() {
    if (ocupado) return;
    rodando = true;
    partiturasFalharam = false;
    try {
      await hinario.baixar();
      if (biblioteca.pacote?.exemplo !== false) return; // o hinário não instalou: o erro aparece na janela e a pessoa tenta de novo
      if (tomEscolhido) await baixarPartiturasDoTom(tomEscolhido);
      dispensarAviso();
      dispensado = true;
      void irPara("fim");
    } finally {
      rodando = false;
    }
  }

  function fechar() {
    passo = "tom";
    dispensarAviso();
    dispensado = true;
  }

  const textoDoErro = $derived(traduzirErroDoDownload(andamento.erro, t));
  const passoNumero = $derived(passo === "tom" ? 1 : passo === "voz" ? 2 : 3);
</script>

<!-- Uma opção de escolha única (rádio escondido dentro de um rótulo grande): o tom e a voz usam o mesmo desenho. -->
{#snippet opcao(o: { grupo: string; valor: string; marcada: boolean; escolher: () => void; nome: string; dica?: string })}
  <label class="opcao" class:marcada={o.marcada}>
    <input class="radio-oculto" type="radio" name={`primeiro-uso-${o.grupo}`} value={o.valor} checked={o.marcada} onchange={o.escolher} />
    <span class="nome">{o.nome}</span>
    {#if o.dica}<span class="dica">{o.dica}</span>{/if}
  </label>
{/snippet}

<!-- Título, ajuda e grupo de opções de um passo de escolha. -->
{#snippet escolha(chaveTitulo: ChaveI18n, ajuda: ChaveI18n, opcoes: Snippet)}
  <h2 id="primeiro-uso-titulo" bind:this={titulo} tabindex="-1">{t(chaveTitulo)}</h2>
  <p>{t(ajuda)}</p>
  <fieldset class="opcoes">
    <legend class="so-leitor">{t(chaveTitulo)}</legend>
    {@render opcoes()}
  </fieldset>
{/snippet}

{#snippet opcoesDoTom()}
  {#each TONS as tom}
    {@render opcao({ grupo: "tom", valor: tom, marcada: tomEscolhido === tom, escolher: () => (tomEscolhido = tom), nome: nomeDoTom(tom), dica: dica(tom) })}
  {/each}
  {@render opcao({ grupo: "tom", valor: "", marcada: tomEscolhido === null, escolher: () => (tomEscolhido = null), nome: t("primeirouso.tom_nenhum") })}
{/snippet}

{#snippet opcoesDaVoz()}
  {#each TIPOS_DE_VOZ as voz}
    {@render opcao({ grupo: "voz", valor: voz, marcada: vozEscolhida === voz, escolher: () => (vozEscolhida = voz), nome: t(`voz.${voz}`) })}
  {/each}
  {@render opcao({ grupo: "voz", valor: "", marcada: vozEscolhida === null, escolher: () => (vozEscolhida = null), nome: t("primeirouso.voz_nenhuma") })}
{/snippet}

<dialog bind:this={janela} class="aviso-hinario primeiro-uso caixa-modal" aria-labelledby="primeiro-uso-titulo" oncancel={(e) => (e.preventDefault(), passo === "fim" ? fechar() : dispensar())}>
  {#if passo !== "fim"}<p class="meta passo">{t("primeirouso.passo", { n: passoNumero, total: 3 })}</p>{/if}

  {#if passo === "tom"}
    {@render escolha("primeirouso.tom_titulo", "primeirouso.tom_ajuda", opcoesDoTom)}
    <div class="acoes">
      <button class="botao" id="hinario-agora-nao" onclick={dispensar}>{t("hinario.aviso_agora_nao")}</button>
      <button class="botao primario" id="primeiro-uso-continuar" onclick={irParaVoz}>{t("primeirouso.continuar")}</button>
    </div>
  {:else if passo === "voz"}
    {@render escolha("primeirouso.voz_titulo", "primeirouso.voz_ajuda", opcoesDaVoz)}
    <div class="acoes">
      <button class="botao" onclick={() => void irPara("tom")}>{t("primeirouso.voltar")}</button>
      <button class="botao primario" id="primeiro-uso-continuar" onclick={irParaBaixar}>{t("primeirouso.continuar")}</button>
    </div>
  {:else if passo === "baixar"}
    <h2 id="primeiro-uso-titulo" bind:this={titulo} tabindex="-1">{t("hinario.aviso_titulo")}</h2>
    {#if tomEscolhido && lojaDoTom}
      <p>{t("primeirouso.baixar_com_tom", { hinario: tamanho(hinario.bytes), tom: nomeDoTom(tomEscolhido), partituras: tamanho(lojaDoTom.bytes), total: tamanho(hinario.bytes + lojaDoTom.bytes) })}</p>
    {:else}
      <p>{t("hinario.aviso_texto")}</p>
    {/if}
    <p class="meta">{t("hinario.aviso_depois")}</p>

    {#if ocupado || andamento.fase !== "ocioso"}
      {#if ["baixando", "conferindo", "instalando"].includes(andamento.fase)}
        <progress value={progressoTotal(andamento.fase, andamento.progresso)} max="1" aria-label={andamento.fase === "baixando" ? t("hinario.baixando", { n: porcentagemTotal(andamento.fase, andamento.progresso) }) : andamento.fase === "conferindo" ? t("hinario.conferindo") : t("hinario.instalando")}></progress>
        <p class="meta" role="status">
          {andamento.fase === "baixando" ? t("hinario.baixando", { n: porcentagemTotal(andamento.fase, andamento.progresso) }) : andamento.fase === "conferindo" ? t("hinario.conferindo") : t("hinario.instalando")}
        </p>
      {/if}
    {/if}
    {#if andamento.fase === "erro"}<Aviso tipo="erro">{textoDoErro}</Aviso>{/if}

    <div class="acoes">
      <button class="botao" id="hinario-agora-nao" disabled={rodando} onclick={dispensar}>{t("hinario.aviso_agora_nao")}</button>
      <button class="botao primario" id="hinario-baixar" disabled={ocupado} onclick={baixarTudo}>
        {tomEscolhido && lojaDoTom ? t("primeirouso.baixar_tudo", { total: tamanho(hinario.bytes + lojaDoTom.bytes) }) : t("hinario.baixar", { tamanho: tamanho(hinario.bytes) })}
      </button>
    </div>
  {:else}
    <h2 id="primeiro-uso-titulo" bind:this={titulo} tabindex="-1">{t("primeirouso.pronto_titulo")}</h2>
    <p role="status">{partiturasFalharam || !tomEscolhido ? (tomEscolhido ? t("primeirouso.pronto_so_hinario") : t("primeirouso.pronto_sem_tom")) : t("primeirouso.pronto_texto", { tom: nomeDoTom(tomEscolhido) })}</p>
    <div class="acoes">
      <button class="botao primario" id="primeiro-uso-fechar" onclick={fechar}>{t("primeirouso.fechar")}</button>
    </div>
  {/if}
</dialog>

<style>
  h2 { margin: 0 0 0.75rem; font-size: 1.2rem; }
  h2:focus { outline: none; }
  p { margin: 0 0 0.75rem; }
  .passo { margin-bottom: 0.25rem; }
  progress { width: 100%; height: 0.625rem; accent-color: var(--acento); margin-bottom: 0.5rem; }
  .opcoes { border: 0; margin: 0 0 0.75rem; padding: 0; display: grid; grid-auto-rows: max-content; align-content: start; gap: 0.5rem; max-height: 50vh; overflow-y: auto; }
  .opcao {
    position: relative; display: flex; flex-wrap: wrap; align-items: center; align-content: center; gap: 0.1rem 0.6rem; min-height: var(--toque); padding: 0.5rem 0.75rem; box-sizing: border-box;
    border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); cursor: pointer;
  }
  .opcao.marcada { background: color-mix(in srgb, var(--acento) 18%, var(--superficie)); border-color: var(--acento); box-shadow: inset 0 0 0 0.125rem var(--acento); }
  .opcao:has(:focus-visible) { outline: var(--anel-foco); outline-offset: var(--anel-foco-recuo); }
  .radio-oculto { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  .nome { font-weight: 700; }
  .dica { font-size: 0.85rem; color: var(--suave); flex-basis: 100%; }
  .acoes { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--espaco); margin-top: 0.5rem; }
  .acoes .botao { min-height: var(--toque); }
</style>
