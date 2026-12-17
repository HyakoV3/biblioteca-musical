<script lang="ts">
  import Segmentado from "./Segmentado.svelte";
  import { onMount } from "svelte";
  import Aviso from "./Aviso.svelte";
  import Cartao from "./Cartao.svelte";
  import Icone from "./Icone.svelte";
  import { DESLOCAMENTO_ESCRITO, classeDe, palavraDeAfinacao, posicaoNaTrilha, type Transposicao } from "./afinador";
  import { lerInstrumento, salvarInstrumento } from "./afinadorPrefs";
  import { EscutaDaNota } from "./escutaDaNota.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { escutaDoMicrofone } from "./escutaDoMicrofone.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { nomeDaNota, nomeDaNotaPorExtenso } from "./notacao";
  import { notacao } from "./notacao.svelte";
  import { formatarHz, nomeDaMidi, porExtensoDaMidi } from "./rotulosDaNota";
  import { reproducao } from "./reproducao.svelte";

  // "Qual nota é essa?" (I-35): o app ouve o microfone e diz a nota que está soando, com os cents e as duas vizinhas (a de baixo e a de cima). O microfone só abre no toque em "Ouvir" e fecha
  // ao parar, ao sair da aba, ao ir para segundo plano, quando um hino começa, quando o Gravador começa a gravar e depois de 2 minutos sem som. Nada é gravado e nada sai do aparelho. Um som de cada vez:
  // ouvir cala o tom de referência (`aoComecar`) e o tom, ao começar, desliga esta escuta (o pai muda `ouvindo`). Instrumento que transpõe: a nota mostrada é a que a pessoa LÊ na partitura
  // (a trompete em Si♭ que soa Sol lê Lá); a que soa fica numa linha pequena.
  // `instrumento` (o tom escolhido) é ligável: o pai o lê para avisar, em "Outra nota", que o tom dele é o som real (concerto), e o aviso acompanha a troca na hora.
  let {
    ativa,
    ouvindo = $bindable(false),
    instrumento = $bindable<Transposicao>("concerto"),
    aoComecar,
  }: { ativa: boolean; ouvindo?: boolean; instrumento?: Transposicao; aoComecar: () => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  /** Os 4 botões de tom, na ordem da tela (2 por linha): a nota de cada um (Dó, Si♭, Mi♭, Fá) e o que cada uma é. */
  const TONS: { id: Transposicao; classe: number }[] = [
    { id: "concerto", classe: 0 },
    { id: "si_bemol", classe: 10 },
    { id: "mi_bemol", classe: 3 },
    { id: "fa", classe: 5 },
  ];

  const escuta = new EscutaDaNota({ definirOuvindo: (v) => (ouvindo = v), aoComecar: () => aoComecar() });
  /** Começa fechado, como os outros cartões da aba (o resumo mostra a nota enquanto ouve). */
  let aberto = $state(false);
  /** Os instrumentos do tom escolhido (só informativos: o app guarda o tom, e não o instrumento), um por linha, em duas colunas quando cabe. */
  const instrumentosDoTom = $derived(t(`afinador.lista_${instrumento}`).split("|"));

  onMount(() => {
    instrumento = lerInstrumento();
  });

  // Avisa o resto do app (o botão "Gravar com este hino") enquanto o microfone está aberto aqui.
  $effect(() => {
    escutaDoMicrofone.ouvindo = ouvindo;
    return () => (escutaDoMicrofone.ouvindo = false);
  });
  // O microfone fecha ao sair da aba, ao ir para segundo plano, quando um hino começa e quando o Gravador começa.
  $effect(() => {
    if (!ativa && ouvindo) escuta.parar();
  });
  $effect(() => {
    if (ouvindo && reproducao.estado === "tocando") escuta.parar();
  });
  $effect(() => {
    if (ouvindo && emCurso.gravando) {
      escuta.parar();
      escuta.erro = "gravando";
    }
  });
  // `ouvindo` desligado (o pai, porque o tom de referência começou, ou esta tela): solta o microfone. Sempre, e não só com a escuta já ligada: `parar()` é idempotente e cancela um
  // pedido que ainda espera a permissão (senão o microfone abriria depois, com a tela em "Ouvir").
  $effect(() => {
    if (!ouvindo) escuta.parar();
  });
  $effect(() => {
    const aoEsconder = () => {
      if (document.hidden && ouvindo) escuta.parar();
    };
    document.addEventListener("visibilitychange", aoEsconder);
    return () => {
      document.removeEventListener("visibilitychange", aoEsconder);
      escuta.soltar();
    };
  });

  // Com um tom que transpõe a pessoa lê o NOME da nota: o número da oitava mudaria de instrumento para instrumento (o sax tenor lê uma oitava abaixo do trompete), então some. Em Dó (concerto) fica.
  const nomeEscrito = (m: number) => (instrumento === "concerto" ? nomeDaMidi(m) : nomeDaNota(classeDe(m), i18n.idioma, notacao.atual));
  const extensoEscrito = (m: number) => (instrumento === "concerto" ? porExtensoDaMidi(m) : nomeDaNotaPorExtenso(classeDe(m), { idioma: i18n.idioma, notacao: notacao.atual }));

  const lida = $derived(escuta.estado.tipo === "silencio" ? null : escuta.estado);
  const desl = $derived(DESLOCAMENTO_ESCRITO[instrumento]);
  /** A nota que a pessoa lê (a que soa, somada à transposição do instrumento). */
  const escrita = $derived(lida ? lida.leitura.midi + desl : null);
  // O número, a palavra, o `aria-valuenow` e o `aria-valuetext` vêm TODOS do valor calmo (o mesmo que a tela mostra); só a bola usa o suave contínuo.
  const cents = $derived(escuta.suave ? escuta.suave.mostrado : 0);
  const palavra = $derived(lida && escuta.suave ? palavraDeAfinacao(escuta.suave.mostrado) : null);
  const posicao = $derived(escuta.suave ? posicaoNaTrilha(escuta.suave.suave) : 0);
  const textoCents = $derived(lida ? `${cents > 0 ? "+" : cents < 0 ? "−" : ""}${Math.abs(cents)} ${t("afinador.cents")}` : "");
  const resumo = $derived(ouvindo ? (escrita !== null ? nomeEscrito(escrita) : t("afinador.escutando")) : "");

  // O leitor de tela: o nome por extenso e a palavra, no máximo uma vez por segundo e só quando mudam.
  let anuncio = $state("");
  let anunciadoEm = 0;
  $effect(() => {
    const novo = escrita !== null && palavra ? `${extensoEscrito(escrita)}, ${t(`afinador.${palavra}`)}` : "";
    if (!novo) {
      if (!ouvindo) anuncio = "";
      return;
    }
    if (novo === anuncio) return;
    // No máximo uma vez por segundo, e o ÚLTIMO valor sempre chega: o anúncio é adiado pelo tempo que falta, em vez de ser perdido.
    const espera = Math.max(0, 1000 - (performance.now() - anunciadoEm));
    const id = setTimeout(() => {
      anuncio = novo;
      anunciadoEm = performance.now();
    }, espera);
    return () => clearTimeout(id);
  });
</script>

<Cartao titulo={t("afinador.qual_nota")} {resumo} bind:aberto grade>
  <button class="botao primario ouvir" data-ativo={ouvindo} onclick={() => (ouvindo ? escuta.parar() : escuta.iniciar())}>
    <Icone nome={ouvindo ? "stop" : "play"} tamanho={24} />
    {ouvindo ? t("audio.parar") : t("afinador.ouvir")}
  </button>
  {#if escuta.erro}<Aviso tipo="erro">{t(`afinador.erro_${escuta.erro}`)}</Aviso>{/if}
  {#if escuta.metronomoParou}<Aviso>{t("afinador.metronomo_parou")}</Aviso>{/if}

  {#if ouvindo}
    <div class="leitura" class:esmaecida={escuta.estado.tipo !== "nota"}>
      <div class="nome" aria-hidden="true">{escrita !== null ? nomeEscrito(escrita) : "—"}</div>
      {#if lida && instrumento !== "concerto"}<div class="soa meta">{t("afinador.soa", { nota: nomeDaMidi(lida.leitura.midi) })}</div>{/if}
      <div
        class="medidor"
        role="meter"
        aria-label={t("afinador.qual_nota")}
        aria-valuemin={-50}
        aria-valuemax={50}
        aria-valuenow={lida ? Math.max(-50, Math.min(50, cents)) : undefined}
        aria-valuetext={lida && escrita !== null ? t("afinador.valor_texto", { cents: textoCents, nota: extensoEscrito(escrita) }) : t("afinador.toque")}
      >
        <div class="vizinhas" aria-hidden="true">
          <span>{escrita !== null ? nomeEscrito(escrita - 1) : ""}</span>
          <span>{escrita !== null ? nomeEscrito(escrita + 1) : ""}</span>
        </div>
        <div class="trilha trilha-pendulo" aria-hidden="true">
          <span class="faixa" data-zona={escuta.zona}></span>
          <span class="centro"></span>
          {#if lida}<span class="bola bola-afinador" style:left={`${50 + posicao * 50}%`}></span>{/if}
        </div>
      </div>
      <div class="detalhe" aria-hidden="true">
        {#if lida && palavra}<strong>{t(`afinador.${palavra}`)}</strong> · {textoCents} · {formatarHz(lida.freq)} Hz{:else}{t("afinador.toque")}{/if}
      </div>
    </div>
    <p class="meta">{t("afinador.microfone_ligado")}</p>
  {/if}

  <fieldset class="instrumentos">
    <legend class="meta">{t("afinador.instrumento")}</legend>
    <Segmentado
      nome="instrumento"
      valor={instrumento}
      opcoes={TONS.map((tom) => ({ valor: tom.id, rotulo: nomeDaNota(tom.classe, i18n.idioma, notacao.atual), aria: nomeDaNotaPorExtenso(tom.classe, { idioma: i18n.idioma, notacao: notacao.atual }) }))}
      aoEscolher={(id) => {
        instrumento = id;
        salvarInstrumento(id);
      }}
    />
    <ul class="lista-instrumentos" aria-label={t("afinador.neste_tom")}>
      {#each instrumentosDoTom as item (item)}
        {@const clave = item.match(/^(.*?) \[(fa|sol)\]$/)}
        <li>{clave ? clave[1] : item}{#if clave} <span class="clave {clave[2]}" role="img" aria-label={t(`afinador.clave_${clave[2]}` as "afinador.clave_fa")}>{clave[2] === "fa" ? "\uE062" : "\uE050"}</span>{/if}</li>
      {/each}
    </ul>
  </fieldset>

  <p class="so-leitor" aria-live="polite">{anuncio}</p>
</Cartao>

<style>
  .ouvir { min-height: var(--toque-grande); font-size: 1.15rem; gap: var(--espaco); }
  .leitura { display: grid; gap: var(--espaco); text-align: center; }
  /* Esmaecida (sem nota): só o nome e a trilha; o detalhe ("Toque uma nota") fica com opacidade 1 para manter o contraste mínimo de 4,5:1. */
  .esmaecida .nome, .esmaecida .trilha { opacity: 0.55; }
  .nome { font-size: 3.5rem; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
  .soa { margin: 0; }
  .vizinhas { display: flex; justify-content: space-between; font-size: 1.1rem; }
  /* A faixa "afinado" (±5 cents de ±50): uma faixa mais grossa no centro (a forma diz "aqui", e não só a cor). Ocupa 20% da trilha (o dobro dos 10% que ±5 de ±50 dariam; ver
     `posicaoNaTrilha`, que alarga a escala dentro dela) e tem 1,8 rem de altura (120% da bola, de 1,5 rem), centrada na trilha de 2,5 rem. */
  .faixa { position: absolute; left: 40%; width: 20%; top: calc(50% - 0.9rem); height: 1.8rem; border: var(--borda-destaque); border-radius: 0.25rem; box-sizing: border-box; }
  /* A cor por zona (I-50): 22% da cor sobre a superfície. Só reforça: a palavra, a bola e a borda mais grossa (dentro, em todas as paletas) dizem o mesmo sem cor. Sem leitura (sem data-zona), sem tinta. No alto contraste não há tinta: só a borda mais grossa quando dentro. */
  .faixa[data-zona="dentro"] { background: color-mix(in srgb, var(--sucesso) 22%, var(--superficie)); }
  .faixa[data-zona="perto"] { background: color-mix(in srgb, var(--aviso) 22%, var(--superficie)); }
  :global([data-tema="alto-contraste"]) .faixa[data-zona] { background: none; }
  .faixa[data-zona="dentro"] { border-width: 0.25rem; }
  /* A linha central: a trilha inteira de altura (2,5 rem), para aparecer acima e abaixo da bola, como uma mira, mesmo quando a bola a cobre. Só um traço, na cor de controle (3:1). */
  .centro { position: absolute; left: 50%; top: 0; bottom: 0; width: 0.125rem; margin-left: -0.0625rem; background: var(--borda-controle); }
  .bola { position: absolute; top: calc(50% - 0.75rem); width: 1.5rem; height: 1.5rem; margin-left: -0.75rem; box-sizing: border-box; border-radius: 50%; background: var(--ouro-linha); border: 0.125rem solid var(--texto); }
  .detalhe { font-variant-numeric: tabular-nums; }
  .instrumentos { display: grid; gap: 0.6rem; margin: 0; padding: 0; border: 0; }
  /* Os 4 tons em 2 por linha: [Dó] [Si♭] / [Mi♭] [Fá]. */
  /* A lista de instrumentos do tom: uma por linha, em até 3 colunas (cada uma com pelo menos 9,5 rem): uma coluna em tela estreita ou com fonte grande, duas no celular em pé e três deitado. */
  .lista-instrumentos { margin: 0; padding: 0 0 0 1.1rem; columns: 9.5rem 3; column-gap: 1rem; }
  /* A clave vem da Leipzig (SMuFL: E050 = clave de sol, E062 = clave de fá), a mesma fonte das partituras; o @font-face aqui garante que ela carregue na tela inicial. */
  @font-face { font-family: "Leipzig"; src: url("./fonts/Leipzig.woff2") format("woff2"); font-display: swap; }
  /* Os glifos da Leipzig se medem em "corpos" e ficam longe da linha do texto: a clave de sol vai de −0,66 a +1,08 e a de fá de −0,58 a +0,25 (a maior parte abaixo da linha de base). Cada uma tem o seu tamanho e a sua subida para ficar centrada na altura das letras; `line-height: 0` impede que a área enorme da fonte (cerca de 3 corpos) aumente a linha do item. */
  .clave { font-family: "Leipzig", serif; line-height: 0; margin-left: 0.3em; }
  .clave.sol { font-size: 0.6em; vertical-align: 0.34em; }
  .clave.fa { font-size: 1em; vertical-align: 0.5em; }
  .lista-instrumentos li { break-inside: avoid; padding: 0.15rem 0; line-height: 1.3; }
</style>
