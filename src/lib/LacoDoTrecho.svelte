<script lang="ts">
  // I-16, parte 2: o botão de 3 estados do Player, logo abaixo dos tempos: "Marcar início" → "Marcar fim" → "Desligar repetição". Marca no instante
  // que se ouve e, com compassos na partitura, ajusta o trecho ao compasso (`lacoMarcar.ts`); o estado do botão está em `lacoMarcacao.svelte.ts`.
  // Só existe com este hino tocando ou pausado e sem gravação em curso (o laço não é oferecido ao gravar com o hino). Os avisos vão num `role=status`.
  import { tick } from "svelte";
  import type { Hino } from "./biblioteca.svelte";
  import { i18n } from "#lib/i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { MarcacaoDoLaco, vigiarDesligamento } from "./lacoMarcacao.svelte";
  import { ajustarTrecho, batidaNoHino, divisasDoHino } from "./lacoMarcar";
  import { reproducao } from "./reproducao.svelte";
  import { formatarTempo } from "./tempo";

  let { hino }: { hino: Hino } = $props();
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  const atual = $derived(reproducao.atual?.numero === hino.numero ? reproducao.atual : null);
  const gravando = $derived(emCurso.gravando);
  const existe = $derived(atual !== null && reproducao.estado !== "parado" && !gravando);
  const trecho = $derived(atual ? reproducao.laco.trecho : null);

  const marcacao = new MarcacaoDoLaco({
    trecho: () => reproducao.laco.trecho,
    agora: () => {
      const a = reproducao.atual;
      const p = reproducao.ponto(hino.numero);
      return a && p ? batidaNoHino(a, p) : null;
    },
    ajustar: (a, b) => {
      const r = reproducao.atual;
      return r ? ajustarTrecho({ a, b }, divisasDoHino(r, hino.compassos)) : null;
    },
    definir: (a, b) => reproducao.laco.definir(a, b),
    limpar: () => reproducao.laco.limpar(),
  });

  // Uma busca ou um pulo para fora do trecho desligou o laço (aviso abaixo).
  let desligado = $state(false);
  // O hino parou ou trocou (outro hino, outra parte, o metrônomo), ou o botão sumiu: o início marcado e os avisos não valem mais.
  let tocandoVisto = reproducao.atual;
  $effect(() => {
    const a = reproducao.atual;
    if (a === tocandoVisto && existe) return;
    tocandoVisto = a;
    marcacao.esquecer();
    desligado = false;
  });
  // Uma gravação com o hino começou com o laço ligado: o laço não é oferecido durante a gravação, então desliga.
  $effect(() => {
    if (gravando && trecho) void reproducao.laco.limpar();
  });

  // Avisa só se este hino é o que toca e o painel dele está à vista (senão quem avisa é o miniplayer).
  vigiarDesligamento(
    () => reproducao.laco.desligadoPelaBusca,
    () => {
      marcacao.esquecer();
      desligado = false; // esvazia antes: o mesmo aviso duas vezes seguidas é lido de novo
      void tick().then(() => (desligado = existe && reproducao.painelNumero === hino.numero));
    },
  );

  // Batidas do hino em "m:ss" da barra, no andamento em que o hino está agendado.
  const tempo = (batida: number) => formatarTempo((batida * 60) / Math.max(atual?.andamento ?? 60, 1));
  const estado = $derived(marcacao.estado);
  const rotulo = $derived(t(estado === "inicio" ? "audio.laco_marcar_inicio" : estado === "fim" ? "audio.laco_marcar_fim" : "audio.laco_desligar"));
  const nome = $derived.by(() => {
    if (estado === "desligar" && trecho) return t("audio.laco_desligar_nome", { inicio: tempo(trecho.a), fim: tempo(trecho.b) });
    if (estado === "fim" && marcacao.inicio !== null) return t("audio.laco_marcar_fim_nome", { inicio: tempo(marcacao.inicio) });
    return t("audio.laco_marcar_inicio_nome");
  });
  // O início vem do que foi marcado ("Início marcado em …") ou do trecho ligado ("Repetindo de … a …").
  const aviso = $derived.by(() => {
    if (desligado) return t("audio.laco_aviso_desligado");
    if (!marcacao.aviso) return "";
    return t(`audio.laco_aviso_${marcacao.aviso}`, { inicio: tempo(marcacao.inicio ?? trecho?.a ?? 0), fim: tempo(trecho?.b ?? 0) });
  });

  function apertar() {
    desligado = false;
    void marcacao.apertar();
  }
</script>

<div class="laco-do-trecho">
  {#if existe}
    <button type="button" class="botao laco" data-estado={estado} aria-label={nome} onclick={apertar}>
      <Icone nome="repetir" tamanho={20} />
      <span>{rotulo}</span>
    </button>
  {/if}
  <!-- Fica no DOM mesmo sem o botão: um `role=status` só anuncia o que muda dentro dele depois de existir. -->
  <p class="aviso-laco" role="status">{aviso}</p>
</div>

<style>
  .laco-do-trecho { display: grid; justify-items: center; }
  /* Alvo de 3rem (48 px), como os de pular parte ao lado dos tempos. O estado não depende só da cor: o texto muda, "Marcar fim" tem a borda
     tracejada (à espera do fim) e "Desligar repetição" a borda dupla do laço ligado, em negrito. */
  .laco { min-height: var(--toque); gap: var(--espaco); padding-inline: 1rem; font-size: 0.95rem; }
  .laco[data-estado="fim"] { border-style: dashed; }
  .laco[data-estado="desligar"] { border: 0.1875rem double var(--ouro-linha); font-weight: 700; }
  /* Vazio, não ocupa altura (e continua no DOM, para o leitor de tela anunciar o próximo aviso). */
  .aviso-laco { margin: 0; font-size: 0.85rem; color: var(--suave); text-align: center; }
  .aviso-laco:not(:empty) { margin-top: 0.25rem; }
</style>
