<script lang="ts">
  import { onMount } from "svelte";
  import Aviso from "./Aviso.svelte";
  import Cartao from "./Cartao.svelte";
  import Icone from "./Icone.svelte";
  import TonalidadeDoInstrumento from "./TonalidadeDoInstrumento.svelte";
  import { classeDe, palavraDeAfinacao, posicaoNaTrilha } from "./afinador";
  import { aoSalvarInstrumento, lerInstrumento } from "./afinadorInstrumento";
  import { notaEscrita, type Transposicao } from "./afinadorTransposicao";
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
  // O instrumento é o deslocamento em semitons (0 a 11) da tonalidade dele, uma das 12 (I-61); a tela mostra só a linha do instrumento escolhido.
  // `instrumento` (o tom escolhido) é ligável: o pai o lê para avisar, em "Outra nota", que o tom dele é o som real (concerto), e o aviso acompanha a troca na hora.
  let {
    ativa,
    ouvindo = $bindable(false),
    instrumento = $bindable<Transposicao>(0),
    aoComecar,
  }: { ativa: boolean; ouvindo?: boolean; instrumento?: Transposicao; aoComecar: () => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const escuta = new EscutaDaNota({ definirOuvindo: (v) => (ouvindo = v), aoComecar: () => aoComecar() });
  /** Começa fechado, como os outros cartões da aba (o resumo mostra a nota enquanto ouve). */
  let aberto = $state(false);
  onMount(() => {
    instrumento = lerInstrumento();
    // O tom mudou em outro lugar (Ajustes → "Meu tom e minha voz") com esta aba já montada: acompanha na hora, sem reabrir.
    return aoSalvarInstrumento((v) => (instrumento = v));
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
  const nomeEscrito = (m: number) => (instrumento === 0 ? nomeDaMidi(m) : nomeDaNota(classeDe(m), i18n.idioma, notacao.atual));
  const extensoEscrito = (m: number) => (instrumento === 0 ? porExtensoDaMidi(m) : nomeDaNotaPorExtenso(classeDe(m), { idioma: i18n.idioma, notacao: notacao.atual }));

  const lida = $derived(escuta.estado.tipo === "silencio" ? null : escuta.estado);
    /** A nota que a pessoa lê (a que soa, somada à transposição do instrumento). */
  const escrita = $derived(lida ? notaEscrita(lida.leitura.midi, instrumento) : null);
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
      {#if lida && instrumento !== 0}<div class="soa meta">{t("afinador.soa", { nota: nomeDaMidi(lida.leitura.midi) })}</div>{/if}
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

  <TonalidadeDoInstrumento bind:instrumento />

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
</style>
