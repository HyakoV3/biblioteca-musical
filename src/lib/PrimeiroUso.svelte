<script lang="ts">
  import { biblioteca } from "./biblioteca.svelte";
  import { avisoDispensado, deveAvisar, dispensarAviso } from "./hinario/aviso";
  import { hinario } from "./hinario/hinario.svelte";
  import { instalando } from "./instalando.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { escolherMeuTom, limparMeuTom } from "./meuTom";
  import { escolhaDoTom } from "./partituras/escolha.svelte";
  import { partituras } from "./partituras/partituras.svelte";
  import { TONS, type Tom } from "./partituras/tipos";
  import { TIPOS_DE_VOZ, gravarPadrao, lerPadrao, type SoloPadrao } from "./soloPadrao";
  import { reproducao } from "./reproducao.svelte";
  import BotaoInfo from "./BotaoInfo.svelte";
  import PrimeiroUsoBaixar from "./PrimeiroUsoBaixar.svelte";
  import { tick, type Snippet } from "svelte";
  import type { TipoVoz } from "./instrumentos";

  // I-71, a tela de primeiro uso: com só o pacote de exemplo e um hinário para baixar, três passos curtos (todos podem ser pulados com "Agora não"):
  // 1) em que TOM a pessoa lê (grava as partituras e o Afinador), 2) qual VOZ ela canta (vira o padrão do "Só a minha voz"), 3) uma SUGESTÃO de download (hinário e, se há tom, as partituras dele), cada item com o seu botão e nenhum marcado: não há "Baixar tudo" (I-74).
  // Substitui o antigo aviso do hinário (a mesma chave `prefs.hinario_aviso`, o mesmo gatilho) para não haver duas janelas. Tudo se muda depois em Ajustes (Conteúdo e "Meu tom e minha voz").
  // É um <dialog> modal nativo: o foco fica nele e o Esc o dispensa (menos durante o download).
  type ChaveI18n = Parameters<typeof i18n.t>[0];
  const t = (c: ChaveI18n, p?: Record<string, string | number>) => i18n.t(c, p);
  type Passo = "tom" | "voz" | "baixar";
  let passo = $state<Passo>("tom");
  let dispensado = $state(avisoDispensado());
  let janela = $state<HTMLDialogElement | null>(null);
  let tomEscolhido = $state<Tom | null>(escolhaDoTom.atual);
  let vozEscolhida = $state<TipoVoz | null>(lerPadrao()?.voz ?? null);

  const baixandoHinario = $derived(["baixando", "conferindo", "instalando"].includes(hinario.andamento.fase));
  /** Algum download em curso (hinário, partituras ou outro): a janela não fecha sozinha nem se deixa dispensar. */
  const ocupado = $derived(baixandoHinario || partituras.ocupado || instalando.ocupado);
  // No 3º passo a janela fica aberta mesmo com o hinário já instalado (o exemplo acabou), para a pessoa ver o resultado e escolher as partituras.
  const aberto = $derived((passo === "baixar" && !dispensado) || deveAvisar(biblioteca.pacote, hinario.disponivel, dispensado));

  $effect(() => {
    if (!janela) return;
    if (aberto && !janela.open) janela.showModal();
    else if (!aberto && janela.open) janela.close();
  });

  const nomeDoTom = (tom: Tom) => t(`partituras.tom.${tom}`);
  const dica = (tom: Tom) => t(`partituras.instr.${tom}`);

  /** Fecha e lembra a escolha (o caminho segue em Ajustes → Conteúdo); durante um download não faz nada. */
  function fechar() {
    if (ocupado) return;
    dispensarAviso();
    dispensado = true;
    passo = "tom";
  }

  /** A explicação completa do passo (o ⓘ), fechada a cada passo. */
  let ajudaAberta = $state(false);
  /** O título do passo de agora: recebe o foco a cada troca de passo (o botão que tinha o foco some com o passo, e o leitor de tela precisa ouvir a pergunta nova). */
  let titulo = $state<HTMLElement | null>(null);
  async function irPara(novo: Passo) {
    passo = novo;
    ajudaAberta = false;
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
{#snippet escolha(c: { titulo: ChaveI18n; curto: ChaveI18n; ajuda: ChaveI18n }, opcoes: Snippet)}
  <h2 id="primeiro-uso-titulo" bind:this={titulo} tabindex="-1">{t(c.titulo)}</h2>
  <div class="cab">
    <p>{t(c.curto)}</p>
    <BotaoInfo bind:aberto={ajudaAberta} controla="primeiro-uso-ajuda" rotulo={t("ajustes.explicacao", { secao: t(c.titulo) })} />
  </div>
  {#if ajudaAberta}<p class="meta" id="primeiro-uso-ajuda">{t(c.ajuda)}</p>{/if}
  <fieldset class="opcoes">
    <legend class="so-leitor">{t(c.titulo)}</legend>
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

<dialog bind:this={janela} class="aviso-hinario primeiro-uso caixa-modal" aria-labelledby="primeiro-uso-titulo" oncancel={(e) => (e.preventDefault(), fechar())}>
  <p class="meta passo">{t("primeirouso.passo", { n: passoNumero, total: 3 })}</p>

  {#if passo === "tom"}
    {@render escolha({ titulo: "primeirouso.tom_titulo", curto: "primeirouso.tom_curto", ajuda: "primeirouso.tom_ajuda" }, opcoesDoTom)}
    <div class="acoes">
      <button class="botao" id="hinario-agora-nao" onclick={fechar}>{t("hinario.aviso_agora_nao")}</button>
      <button class="botao primario" id="primeiro-uso-continuar" onclick={irParaVoz}>{t("primeirouso.continuar")}</button>
    </div>
  {:else if passo === "voz"}
    {@render escolha({ titulo: "primeirouso.voz_titulo", curto: "primeirouso.voz_curto", ajuda: "primeirouso.voz_ajuda" }, opcoesDaVoz)}
    <div class="acoes">
      <button class="botao" onclick={() => void irPara("tom")}>{t("primeirouso.voltar")}</button>
      <button class="botao primario" id="primeiro-uso-continuar" onclick={irParaBaixar}>{t("primeirouso.continuar")}</button>
    </div>
  {:else}
    <PrimeiroUsoBaixar tom={tomEscolhido} {ocupado} aoFechar={fechar} bind:titulo />
  {/if}
</dialog>

<style>
  h2 { margin: 0 0 0.75rem; font-size: 1.2rem; }
  h2:focus { outline: none; }
  p { margin: 0 0 0.75rem; }
  .passo { margin-bottom: 0.25rem; }
  .cab { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .cab p { margin: 0 0 0.75rem; }
  .opcoes { border: 0; margin: 0 0 0.75rem; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: max-content; align-content: start; gap: 0.5rem; max-height: 50vh; overflow-y: auto; }
  /* Duas colunas para a lista ficar mais baixa; com número ímpar de opções, a última ocupa a linha inteira (a legenda escondida não conta: por isso of-type). */
  .opcoes > :global(label.opcao:last-of-type:nth-of-type(odd)) { grid-column: 1 / -1; }
  .opcao {
    position: relative; display: flex; flex-wrap: wrap; align-items: center; align-content: center; gap: 0.1rem 0.6rem; min-height: var(--toque); padding: 0.5rem 0.75rem; box-sizing: border-box;
    border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); cursor: pointer;
  }
  .opcao.marcada { background: color-mix(in srgb, var(--acento) 18%, var(--superficie)); border-color: var(--acento); box-shadow: inset 0 0 0 0.125rem var(--acento); }
  .opcao:has(:focus-visible) { outline: var(--anel-foco); outline-offset: var(--anel-foco-recuo); }
  .radio-oculto { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  .nome { font-weight: 700; min-width: 0; overflow-wrap: anywhere; }
  .dica { min-width: 0; overflow-wrap: anywhere; font-size: 0.85rem; color: var(--suave); flex-basis: 100%; }
  .acoes { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--espaco); margin-top: 0.5rem; }
  .acoes .botao { min-height: var(--toque); }
</style>
