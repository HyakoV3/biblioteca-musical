<script lang="ts">
  // I-16, parte 2: o botão de 3 estados do Player, logo abaixo dos tempos: "Marcar início" → "Marcar fim" → "Desligar repetição". Marca no instante
  // que se ouve e, com compassos na partitura, ajusta o trecho ao compasso (`lacoMarcar.ts`); o estado do botão está em `lacoMarcacao.svelte.ts`.
  // Só existe com este hino tocando ou pausado e sem gravação em curso (o laço não é oferecido ao gravar com o hino). Os avisos vão num `role=status`.
  // I-66: com o laço ligado, o interruptor "Subir aos poucos" faz cada volta tocar mais depressa que a anterior, até 100%. Os ajustes (partida, degrau, voltas por
  // degrau) não são lembrados. A leitura "volta 3 · 80%" fica à vista, mas só a TROCA de degrau é anunciada (um `role=status` à parte, para não falar por cima da música).
  import { tick, type Snippet } from "svelte";
  import type { Hino } from "./biblioteca.svelte";
  import { i18n } from "#lib/i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import Interruptor from "./Interruptor.svelte";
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
  function mudar(campo: keyof Subida, valor: string) {
    escolha[campo] = Number(valor);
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
        <label class="subir">
          <span>{t("audio.subida_interruptor")}</span>
          {#key reinicioDaChave}<Interruptor ligado={subida !== null} aoMudar={(ligar) => void alternar(ligar)} />{/key}
        </label>
        {#if subida}
          <div class="ajustes-subida" role="group" aria-label={t("audio.subida_grupo")}>
            <label>
              <span>{t("audio.subida_partida")}</span>
              <select value={escolha.partida} onchange={(e) => mudar("partida", e.currentTarget.value)}>
                {#each PARTIDAS as p}<option value={p}>{porcento(p)}</option>{/each}
              </select>
            </label>
            <label>
              <span>{t("audio.subida_degrau")}</span>
              <select value={escolha.degrau} onchange={(e) => mudar("degrau", e.currentTarget.value)}>
                {#each DEGRAUS as d}<option value={d}>{porcento(d)}</option>{/each}
              </select>
            </label>
            <label>
              <span>{t("audio.subida_voltas")}</span>
              <select value={escolha.voltas} onchange={(e) => mudar("voltas", e.currentTarget.value)}>
                {#each VOLTAS_POR_DEGRAU as n}<option value={n}>{n}</option>{/each}
              </select>
            </label>
          </div>
          <p class="leitura-degrau">{leitura}</p>
          <p class="ajuda-subida">{t("audio.subida_ajuda")}</p>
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
  /* Alvo de 3rem (48 px), como os de pular parte ao lado dos tempos. O estado não depende só da cor: o ícone muda ([ início, ] fim), "Marcar fim" tem a borda
     tracejada (à espera do fim) e "Desligar repetição" a borda dupla do laço ligado, em negrito. */
  .laco { min-height: var(--toque-minimo); min-width: var(--toque-minimo); padding-inline: 0.5rem; display: inline-flex; align-items: center; justify-content: center; }
  .marca { width: 1.5rem; height: 1.5rem; flex: none; }
  .laco-do-trecho > :global(.linha-tempos) { justify-self: stretch; }
  .laco[data-estado="fim"] { border-style: dashed; }
  .laco[data-estado="desligar"] { border: 0.1875rem double var(--ouro-linha); font-weight: 700; }
  /* Vazio, não ocupa altura (e continua no DOM, para o leitor de tela anunciar o próximo aviso). */
  .aviso-laco { margin: 0; font-size: 0.85rem; color: var(--suave); text-align: center; }
  .aviso-laco:not(:empty) { margin-top: 0.25rem; }
  .subida { display: grid; justify-items: center; gap: 0.25rem; width: 100%; margin-top: 0.25rem; }
  .subir { display: flex; align-items: center; justify-content: center; gap: 0.75rem; min-height: var(--toque-minimo); font-size: 0.95rem; }
  .ajustes-subida { display: grid; grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr)); gap: 0.5rem; width: 100%; max-width: 24rem; }
  .ajustes-subida label { display: grid; gap: 0.125rem; font-size: 0.85rem; color: var(--suave); }
  .ajustes-subida select {
    box-sizing: border-box; width: 100%; min-height: var(--toque-minimo); font-size: 1rem; padding: 0 0.5rem;
    border-radius: var(--raio); border: var(--borda-padrao); background: var(--superficie); color: var(--texto);
  }
  .leitura-degrau { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; }
  .ajuda-subida { margin: 0; font-size: 0.85rem; color: var(--suave); text-align: center; }
</style>
