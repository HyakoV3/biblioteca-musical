<script lang="ts">
  import { onMount } from "svelte";
  import Cartao from "./Cartao.svelte";
  import BotaoInfo from "./BotaoInfo.svelte";
  import Segmentado from "./Segmentado.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { opcoesComAutomatico } from "./opcoesSegmentadas";
  import { MODOS, aoMedir, lerModo, rotaAtual, salvarModo, ultimaMedida, type Modo } from "./saidaAudio";

  // O cartão "Saída de áudio" de Ajustes: de onde o som sai e o modo do AudioContext para essa saída (o fone USB-C estala diferente do alto-falante). O modo é guardado POR rota
  // (alto-falante, fio, USB-C, Bluetooth). A rota é relida ao abrir o cartão e ao voltar ao app (a pessoa pode ligar o fone com o app aberto); as medidas vêm do último contexto
  // criado (hino, metrônomo ou afinador). `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes). `aoIrAoDiagnostico` é o atalho do fim do cartão
  // ("Ainda com estalos?"): quem trocou o buffer e o som segue falhando vai direto ao Diagnóstico de som, o cartão de baixo (I-65).
  let { aoAlternar, aoIrAoDiagnostico }: { aoAlternar: (aberto: boolean) => void; aoIrAoDiagnostico: () => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  let aberto = $state(false);
  /** A explicação e a medida, escondidas até a pessoa pedir pelo ⓘ. */
  let info = $state(false);
  const rotaInicial = rotaAtual();
  let rota = $state(rotaInicial);
  let modo = $state<Modo>(lerModo(rotaInicial));
  let medida = $state(ultimaMedida());
  const reler = () => {
    rota = rotaAtual();
    modo = lerModo(rota);
    medida = ultimaMedida();
  };
  onMount(() => {
    const cancelar = aoMedir(() => (medida = ultimaMedida()));
    const aoVoltar = () => document.visibilityState === "visible" && reler();
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      cancelar();
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  });
  const escolherModo = (m: Modo) => {
    modo = m;
    salvarModo(rota, m);
  };
  const ms = (v: number | null) => (v === null ? t("saida.nao_informa") : `${v} ms`);
  const textoDaMedida = $derived(
    medida
      ? `${t("saida.medida_modo", { rota: t(`saida.rota_curta.${medida.rota}`), modo: t(`saida.${medida.modo}`) })} ${t("saida.medida", { taxa: medida.taxa, base: ms(medida.base), saida: ms(medida.saida) })}${medida.taxaPedida !== null && medida.taxaPedida !== medida.taxa ? ` ${t("saida.medida_pedida", { pedida: medida.taxaPedida })}` : ""}`
      : t("saida.sem_medida"),
  );
</script>

<Cartao
  name="ajustes"
  id="cartao-saida"
  titulo={t("ajustes.saida")}
  resumo={t(`saida.rota_curta.${rota}`)}
  bind:aberto
  aoAlternar={(a) => {
    aoAlternar(a);
    if (a) reler();
  }}
>
  <div class="cab-secao linha-entre">
    <p class="rotulo-grupo" id="rotulo-saida">{t("saida.agora", { rota: t(`saida.rota.${rota}`) })}</p>
    <BotaoInfo bind:aberto={info} controla="saida-info" rotulo={t("ajustes.explicacao", { secao: t("ajustes.saida") })} />
  </div>
  <fieldset class="grupo-segmentado" aria-labelledby="rotulo-saida">
    <Segmentado nome="modo-saida" valor={modo} opcoes={opcoesComAutomatico(MODOS, (id) => t(`saida.${id}`), "automatico")} aoEscolher={(id) => escolherModo(id)} />
  </fieldset>
  <p class="meta" id="saida-descricao">{t(`saida.desc.${modo}`)}</p>
  {#if info}
    <div id="saida-info">
      <p class="meta">{t("saida.explica")}</p>
      <p class="meta">{t("saida.vale_so")}</p>
      <p class="meta" id="saida-medida">{textoDaMedida}</p>
    </div>
  {/if}
  <p class="meta atalho">
    {t("saida.ainda_estalos")}
    <a
      href="#cartao-diagnostico"
      id="saida-ir-diagnostico"
      onclick={(e) => {
        e.preventDefault();
        aoIrAoDiagnostico();
      }}>{t("diag.titulo")}</a
    >
  </p>
</Cartao>

<style>
  /* O primeiro rótulo do cartão encosta no título (o resto do .rotulo-grupo e o .grupo-segmentado vêm de comum.css). */
  .rotulo-grupo:first-of-type { margin-top: 0.4rem; }
  /* O atalho para o Diagnóstico: o link ganha a altura de toque mínima sem mudar o desenho da linha. */
  .atalho a { display: inline-flex; align-items: center; min-height: var(--toque-minimo); }
</style>
