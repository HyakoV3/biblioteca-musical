<script lang="ts">
  // I-16, parte 2: o botão de 3 estados do Player, logo abaixo dos tempos: "Marcar início" → "Marcar fim" → "Desligar repetição". Marca no instante
  // que se ouve e, com compassos na partitura, ajusta o trecho ao compasso (`lacoMarcar.ts`); o estado do botão está em `lacoMarcacao.svelte.ts`.
  // Só existe com este hino tocando ou pausado e sem gravação em curso (o laço não é oferecido ao gravar com o hino). Os avisos vão num `role=status`.
  // I-66: com o laço ligado, o interruptor "Acelerar" faz cada volta tocar mais depressa que a anterior, até 100%. Os ajustes (partida, degrau, voltas por
  // degrau) não são lembrados. A leitura "volta 3 · 80%" fica à vista, mas só a TROCA de degrau é anunciada (um `role=status` à parte, para não falar por cima da música).
  import { tick, type Snippet } from "svelte";
  import type { Hino } from "./biblioteca.svelte";
  import { i18n } from "#lib/i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import Interruptor from "./Interruptor.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import { abrirModal } from "./itemGravacaoEnvio.svelte";
  import Passo from "./Passo.svelte";
  import Segmentado from "./Segmentado.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { MarcacaoDoLaco, vigiarDesligamento } from "./lacoMarcacao.svelte";
  import { ajustarTrecho, batidaNoHino, divisasDoHino } from "./lacoMarcar";
  import { reproducao } from "./reproducao.svelte";
  import { DEGRAUS, PARTIDAS, SUBIDA_PADRAO, VOLTAS_POR_DEGRAU, type Subida } from "./reproducaoRampa";
  import { formatarTempo } from "./tempo";

  // `linha`: a linha dos tempos do Player ([⏮] 0:12 [botão] 1:40 [⏭]); o botão do laço fica entre os dois tempos, só com o ícone (a altura do Player é curta).
  let { hino, linha }: { hino: Hino; linha?: Snippet<[Snippet]> } = $props();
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

  // I-66: os ajustes do que se vai ligar; valem enquanto o componente existe (não são lembrados) e seguem a escolha ligada no motor.
  let escolha = $state<Subida>({ ...(reproducao.laco.subida ?? SUBIDA_PADRAO) }); // remontado com a subida ligada (o motor a guarda), os ajustes partem dela
  const subida = $derived(atual ? reproducao.laco.subida : null);
  const degrau = $derived(atual ? reproducao.laco.degrau : null);
  const leitura = $derived(degrau ? t("audio.subida_leitura", { volta: degrau.volta, percentual: degrau.percentual }) : "");
  // Só muda quando o degrau muda (não a cada volta): é o que o leitor de tela anuncia.
  const avisoDegrau = $derived(degrau ? t("audio.subida_aviso", { percentual: degrau.percentual }) : "");
  const porcento = (v: number) => `${Math.round(v * 100)}%`;

  /** Liga, desliga ou refaz a subida com os ajustes de agora; se o motor recusa (som sendo reagendado), os controles voltam ao que está ligado. */
  async function aplicar(ligar: boolean): Promise<boolean> {
    const ok = await reproducao.laco.subir(ligar ? { ...escolha } : null);
    if (!ok && reproducao.laco.subida) escolha = { ...reproducao.laco.subida };
    return ok;
  }
  // O interruptor só lê `ligado` (o navegador já inverteu o checkbox ao clicar): se o motor recusou, recria-o com o estado real.
  let reinicioDaChave = $state(0);
  async function alternar(ligar: boolean) {
    if (!(await aplicar(ligar))) reinicioDaChave++;
  }
  let modal = $state(false);
  let dialogo = $state<HTMLDialogElement | null>(null);
  let botaoResumo = $state<HTMLButtonElement | null>(null);
  // Ao fechar, o foco volta ao botão de resumo (o navegador só o faz se o botão tinha o foco ao abrir; no iOS o toque não o dá).
  function aoFechar() {
    modal = false;
    void tick().then(() => botaoResumo?.focus());
  }
  // A modal só existe com o interruptor ligado: se ele desliga (ou o laço some) com ela aberta, fecha.
  $effect(() => {
    if (!subida) modal = false;
  });
  const ids = $derived(`subida-${hino.numero}`); // os `name` dos rádios e os ids dos rótulos, próprios deste painel
  const VOLTAS_MIN = Math.min(...VOLTAS_POR_DEGRAU);
  const VOLTAS_MAX = Math.max(...VOLTAS_POR_DEGRAU);
  const voltasNome = $derived(t("audio.subida_voltas").toLowerCase());
  function mudar(campo: keyof Subida, valor: number) {
    if (campo === "voltas" && (valor < VOLTAS_MIN || valor > VOLTAS_MAX)) return;
    escolha[campo] = valor;
    if (subida) void aplicar(true);
  }

  function apertar() {
    desligado = false;
    void marcacao.apertar();
  }
</script>

{#snippet botao()}
  {#if existe}
    <button type="button" class="botao laco" data-estado={estado} aria-label={nome} title={rotulo} onclick={apertar}>
      {#if estado === "inicio"}
        <svg class="marca" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4H5v16h4v-3H8V7h1z" fill="currentColor" /><path d="M11 9l6 3-6 3z" fill="currentColor" /></svg>
      {:else if estado === "fim"}
        <svg class="marca" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 4h4v16h-4v-3h1V7h-1z" fill="currentColor" /><path d="M13 9l-6 3 6 3z" fill="currentColor" /></svg>
      {:else}
        <Icone nome="repetir" tamanho={20} />
      {/if}
    </button>
  {/if}
{/snippet}

<div class="laco-do-trecho">
  {@render linha?.(botao)}
  {#if existe}
    {#if trecho}
      <div class="subida">
        <!-- Uma linha só: o interruptor e, com ele ligado, o botão de resumo (partida · degrau · voltas) que abre a modal com os ajustes. -->
        <div class="linha-subida">
          <label class="subir">
            <span>{t("audio.subida_interruptor")}</span>
            {#key reinicioDaChave}<Interruptor ligado={subida !== null} aoMudar={(ligar) => void alternar(ligar)} />{/key}
          </label>
          {#if subida}
            <button
              type="button"
              class="botao resumo-subida"
              bind:this={botaoResumo}
              aria-haspopup="dialog"
              aria-label={t("audio.subida_resumo_nome", { partida: porcento(escolha.partida), degrau: porcento(escolha.degrau), voltas: escolha.voltas })}
              onclick={() => (modal = true)}
            >
              <span>{porcento(escolha.partida)} · {porcento(escolha.degrau)} · {escolha.voltas}×</span><span class="seta" aria-hidden="true">›</span>
            </button>
          {/if}
        </div>
        {#if subida && modal}
          <dialog bind:this={dialogo} use:abrirModal onclose={aoFechar} class="subida-modal caixa-modal" aria-labelledby="{ids}-titulo">
            <h2 id="{ids}-titulo">{t("audio.subida_interruptor")}</h2>
            <p class="leitura-degrau">{leitura}</p>
            <div class="ajustes-subida" role="group" aria-label={t("audio.subida_grupo")}>
            <div class="ajuste">
              <span class="rotulo-ajuste" id="{ids}-partida">{t("audio.subida_partida")}</span>
              <div role="group" aria-labelledby="{ids}-partida">
                <Segmentado nome="{ids}-partida" valor={escolha.partida} opcoes={PARTIDAS.map((p) => ({ valor: p, rotulo: porcento(p) }))} aoEscolher={(v) => mudar("partida", v)} />
              </div>
            </div>
            <div class="ajuste">
              <span class="rotulo-ajuste" id="{ids}-degrau">{t("audio.subida_degrau")}</span>
              <div role="group" aria-labelledby="{ids}-degrau">
                <Segmentado nome="{ids}-degrau" valor={escolha.degrau} opcoes={DEGRAUS.map((d) => ({ valor: d, rotulo: porcento(d) }))} aoEscolher={(v) => mudar("degrau", v)} />
              </div>
            </div>
            <div class="ajuste">
              <span class="rotulo-ajuste">{t("audio.subida_voltas")}</span>
              <Passo
                rotulo={t("audio.subida_voltas")}
                esquerda={[{ icone: "menos", aria: t("player.diminuir", { item: voltasNome }), desabilitado: escolha.voltas <= VOLTAS_MIN, aoClicar: () => mudar("voltas", escolha.voltas - 1) }]}
                direita={[{ icone: "mais", aria: t("player.aumentar", { item: voltasNome }), desabilitado: escolha.voltas >= VOLTAS_MAX, aoClicar: () => mudar("voltas", escolha.voltas + 1) }]}
                valor={String(escolha.voltas)}
              />
            </div>
            </div>
            <div class="ajuda-subida"><LinhaComInfo curto={t("audio.subida_ajuda_curto")} completo={t("audio.subida_ajuda")} id="{ids}-ajuda" /></div>
            <button type="button" class="botao fechar" onclick={() => dialogo?.close()}>{t("audio.subida_fechar")}</button>
          </dialog>
        {/if}
      </div>
    {/if}
  {/if}
  <!-- Fica no DOM mesmo sem o botão: um `role=status` só anuncia o que muda dentro dele depois de existir. -->
  <p class="aviso-laco" role="status">{aviso}</p>
  <!-- I-66: o anúncio da troca de degrau, à parte do aviso do laço (que não deve ser interrompido nem repetido a cada volta). -->
  <p class="so-leitor" role="status">{avisoDegrau}</p>
</div>

<style>
  .laco-do-trecho { display: grid; justify-items: center; }
  /* Alvo de 2.75rem (44 px), o mínimo de toque. O estado não depende só da cor: o ícone muda ([ início, ] fim), "Marcar fim" tem a borda
     tracejada (à espera do fim) e "Desligar repetição" a borda dupla do laço ligado. */
  .laco { min-height: var(--toque-minimo); min-width: var(--toque-minimo); padding-inline: 0.5rem; display: inline-flex; align-items: center; justify-content: center; }
  .marca { width: 1.5rem; height: 1.5rem; flex: none; }
  .laco-do-trecho > :global(.linha-tempos) { justify-self: stretch; }
  .laco[data-estado="fim"] { border-style: dashed; }
  .laco[data-estado="desligar"] { border: 0.1875rem double var(--ouro-linha); }
  /* Vazio, não ocupa altura (e continua no DOM, para o leitor de tela anunciar o próximo aviso). */
  .aviso-laco { margin: 0; font-size: 0.85rem; color: var(--suave); text-align: center; }
  .aviso-laco:not(:empty) { margin-top: 0.25rem; }
  .subida { display: grid; justify-items: center; gap: 0.25rem; width: 100%; margin-top: 0.25rem; }
  /* Uma linha: o interruptor e o botão de resumo; a 320 px, se apertar, o botão passa para a linha de baixo. */
  .linha-subida { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.25rem 0.75rem; }
  .subir { display: flex; align-items: center; justify-content: center; gap: 0.75rem; min-height: var(--toque-minimo); font-size: 0.95rem; }
  .resumo-subida { display: inline-flex; align-items: center; gap: 0.35rem; min-height: var(--toque-minimo); padding: 0 0.6rem; width: auto; font-weight: 700; font-variant-numeric: tabular-nums; }
  .seta { font-size: 1.4rem; line-height: 1; }
  .subida-modal h2 { margin: 0 0 0.5rem; font-size: 1.1rem; }
  .fechar { min-height: var(--toque-minimo); width: 100%; margin-top: 0.8rem; }
  /* Cada ajuste: o rótulo em cima e o controle numa linha inteira embaixo (como Andamento e Transposição no Player). As 9 opções da partida quebram em linhas (flex-wrap do Segmentado), cada uma com alvo >= 2.75rem, sem rolagem lateral a 320 px. */
  .ajustes-subida { display: grid; gap: 0.5rem; width: 100%; max-width: 24rem; }
  .ajuste { display: grid; gap: 0.25rem; min-width: 0; }
  .rotulo-ajuste { font-size: 0.95rem; }
  .leitura-degrau { margin: 0 0 0.5rem; font-weight: 700; font-variant-numeric: tabular-nums; }
  .ajuda-subida { margin: 0.8rem 0 0; color: var(--suave); }
</style>
