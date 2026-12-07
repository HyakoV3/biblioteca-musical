<script lang="ts">
  import { tick } from "svelte";
  import { i18n } from "#lib/i18n/index.svelte";
  import Busca from "./Busca.svelte";
  import Icone from "./Icone.svelte";
  import PularParte from "./PularParte.svelte";
  import { gravacaoTocando, tituloDaGravacao } from "./gravacaoTocando.svelte";
  import { reproducao } from "./reproducao.svelte";
  import { rotuloDaParte } from "./rotulo-vez";
  import { irAoGravador } from "./irAoGravador";
  import { vigiarDesligamento } from "./lacoMarcacao.svelte";
  import { trechoEmSegundos } from "./lacoMarcar";
  import { formatarTempo } from "./tempo";

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  // Aparece enquanto há um hino tocando ou pausado, exceto na tela do próprio hino com o painel
  // Ouvir aberto (lá os controles completos já estão visíveis).
  // Uma gravação da lista (I-40) tem o mesmo miniplayer; hino e gravação nunca tocam juntos, e a gravação, por ser a mais recente, vence.
  const gravacao = $derived(gravacaoTocando.atual);
  const doHino = $derived(reproducao.atual);
  const atual = $derived(gravacao ? null : doHino);
  const visivel = $derived(gravacao !== null || (atual !== null && reproducao.painelNumero !== atual.numero));
  const estado = $derived(gravacao ? gravacaoTocando.estado : reproducao.estado);
  const tocando = $derived(estado === "tocando");
  const decorrido = $derived(gravacao ? gravacaoTocando.decorrido : reproducao.decorrido);
  const duracao = $derived(gravacao ? gravacaoTocando.duracao : reproducao.duracao);
  const alternar = () => (gravacao ? gravacaoTocando.alternar() : void reproducao.alternarAtual());
  const parar = () => (gravacao ? gravacaoTocando.parar() : reproducao.parar());
  const irPara = (s: number) => (gravacao ? gravacaoTocando.irPara(s) : void reproducao.irPara(s));
  // O ponto que a pessoa está arrastando na barra (nulo quando não arrasta).
  let previaBusca = $state<number | null>(null);
  // Diz qual parte está soando ("Introdução", "Terceira vez · final"), também dentro do "hino todo".
  const parte = $derived.by(() => {
    if (gravacao) return "";
    const p = reproducao.parteTocando;
    if (!atual || p === null || (p !== "intro" && atual.total <= 1)) return "";
    return rotuloDaParte(p, atual.comFinal && p === atual.total);
  });

  // I-16: aqui o laço só se MOSTRA (a faixa no fio da barra e o ícone de repetir no tempo); marcar e desligar ficam no Player.
  const lacoNaBarra = $derived(atual && reproducao.laco.trecho ? trechoEmSegundos(reproducao.laco.trecho, atual.andamento) : undefined);
  // Uma busca ou um pulo daqui para fora do trecho desligou o laço: avisa (com o Player à vista, quem avisa é ele).
  let avisoLaco = $state("");
  vigiarDesligamento(
    () => reproducao.laco.desligadoPelaBusca,
    () => {
      avisoLaco = ""; // esvazia antes: o mesmo aviso duas vezes seguidas é lido de novo
      void tick().then(() => (avisoLaco = visivel && atual ? t("audio.laco_aviso_desligado") : ""));
    },
  );
  // O miniplayer sumiu ou passou a mostrar outra coisa: o aviso antigo não volta junto com ele.
  $effect(() => {
    if (!visivel || !atual) avisoLaco = "";
  });

  /** O título da gravação leva à aba Gravador (sem recarregar a página). */
  function irAoGravadorDoMini(e: MouseEvent) {
    e.preventDefault();
    irAoGravador();
  }

  // Reserva espaço no fim das telas para o miniplayer não cobrir o conteúdo. Usa a altura medida
  // (cresce com fonte ampliada), em vez de um valor fixo.
  let altura = $state(0);
  $effect(() => {
    document.documentElement.style.setProperty("--altura-miniplayer", visivel ? `${altura}px` : "0px");
  });
</script>

{#if visivel && (gravacao || atual)}
  <div class="mini" role="region" aria-label={t("mini.regiao")} bind:clientHeight={altura}>
    <!-- O slider fica EM CIMA: embaixo, o dourado dele ficava a ~0,5rem do traço dourado da aba ativa e parecia parte da barra de abas. -->
    <Busca
      fino
      decorrido={decorrido}
      duracao={duracao}
      habilitado={duracao > 0 && estado !== "carregando"}
      aoBuscar={irPara}
      laco={lacoNaBarra}
      rotulo={gravacao ? t("gravador.posicao", { nome: tituloDaGravacao(gravacao) }) : undefined}
      bind:previa={previaBusca}
    />
    <div class="coluna linha">
      <!-- [⏮ ▶ ⏭]: os botões de pular parte (I-18) ficam juntos do play, e só existem no hino todo com várias partes (não numa gravação). -->
      <div class="controles">
        {#if atual}<PularParte direcao="anterior" />{/if}
        <button
          class="acao"
          onclick={alternar}
          aria-label={tocando ? t("audio.pausar") : t("audio.continuar")}
        >
          <Icone nome={tocando ? "pause" : "play"} tamanho={24} />
        </button>
        {#if atual}<PularParte direcao="proxima" />{/if}
      </div>
      {#if gravacao}
        <!-- v1: o toque no título leva à aba Gravador, onde a lista e a barra da gravação estão. -->
        <a class="info" href="/" onclick={irAoGravadorDoMini}>
          <span class="titulo">{tituloDaGravacao(gravacao)}</span>
          <span class="tempo">{formatarTempo(previaBusca ?? decorrido)} / {formatarTempo(duracao)}</span>
        </a>
      {:else if atual}
        <a class="info" href={`/hino/${atual.numero}`}>
          <span class="titulo">{atual.numero} · {atual.titulo}</span>
          <!-- A parte e o tempo não se partem no meio: com a linha estreita (os botões de pular ao lado), o tempo desce inteiro. -->
          <span class="tempo"
            >{#if parte}<span class="inteiro">{parte} ·</span>{" "}{/if}<span class="inteiro"
              >{#if lacoNaBarra}<span class="repetindo"
                  ><Icone nome="repetir" tamanho={14} /><span class="so-leitor"
                    >{t("audio.laco_repetindo", { inicio: formatarTempo(lacoNaBarra.inicio), fim: formatarTempo(lacoNaBarra.fim) })}</span
                  ></span
                >{" "}{/if}{formatarTempo(previaBusca ?? decorrido)} / {formatarTempo(duracao)}</span
            ></span
          >
        </a>
      {/if}
      <button class="acao" onclick={parar} aria-label={t("audio.parar")}><Icone nome="stop" tamanho={24} /></button>
    </div>
    <p class="so-leitor" role="status">{avisoLaco}</p>
  </div>
{/if}

<style>
  .mini {
    /* Sobe acima da barra de abas (--altura-navegacao) ou se afasta da barra lateral (--largura-trilho), quando existem. */
    position: fixed; left: var(--largura-trilho, 0rem); right: 0; bottom: var(--altura-navegacao, 0rem); z-index: 20;
    /* Sem linha de separação em cima: a divisa é a própria trilha do slider (0,25rem, na largura toda), que fica no topo. */
    background: var(--superficie);
    padding-bottom: var(--inset-miniplayer, env(safe-area-inset-bottom));
  }
  .linha { display: flex; align-items: center; gap: var(--espaco); min-height: var(--toque-grande); } /* + 1,25rem do slider (em cima) = 4,75rem */
  .acao {
    flex: none; width: 3rem; height: 3rem; font-size: 1.2rem; border-radius: var(--raio);
    border: 0; background: transparent; color: var(--texto); cursor: pointer;
  }
  /* Play e pular parte num grupo só, sem espaço entre eles; os de pular medem 2.75rem (44 px), o mínimo de toque. */
  .controles { flex: none; display: flex; align-items: center; --pular-tamanho: var(--toque-minimo); }
  .info { flex: 1; min-width: 0; display: flex; flex-direction: column; text-decoration: none; color: var(--texto); }
  /* No máximo duas linhas (com reticências): com os botões de pular, sobram ~8rem (128 px) num celular de 22.5rem (360 px), e um título
     longo ocuparia 3 ou 4 linhas. O nome inteiro continua no link (o leitor de tela lê tudo). */
  .titulo {
    overflow-wrap: anywhere; font-weight: 600;
    display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden;
  }
  .inteiro { white-space: nowrap; }
  /* O ícone de repetir (I-16) vai na cor do texto do tempo, antes dele. */
  .repetindo { display: inline-flex; vertical-align: middle; }
  .tempo { font-size: 0.8rem; color: var(--suave); font-variant-numeric: tabular-nums; }
</style>
