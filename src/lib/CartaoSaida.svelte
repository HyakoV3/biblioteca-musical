<script lang="ts">
  import { onMount } from "svelte";
  import Cartao from "./Cartao.svelte";
  import Icone from "./Icone.svelte";
  import Segmentado from "./Segmentado.svelte";
  import { i18n } from "./i18n/index.svelte";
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
      ? `${t("saida.medida_modo", { rota: t(`saida.rota_curta.${medida.rota}`), modo: t(`saida.${medida.modo}`) })} ${t("saida.medida", { taxa: medida.taxa, base: ms(medida.base), saida: ms(medida.saida) })}`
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
    <button
      type="button"
      class="info"
      aria-expanded={info}
      aria-controls={info ? "saida-info" : undefined}
      aria-label={t("ajustes.explicacao", { secao: t("ajustes.saida") })}
      onclick={() => (info = !info)}
    >
      <Icone nome="info" tamanho={20} />
    </button>
  </div>
  <fieldset class="grupo-segmentado" aria-labelledby="rotulo-saida">
    <Segmentado
      nome="modo-saida"
      valor={modo}
      opcoes={MODOS.map((id) => ({ valor: id, rotulo: t(`saida.${id}`), icone: id === "automatico" ? ("automatico" as const) : undefined }))}
      aoEscolher={(id) => escolherModo(id)}
    />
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
  .rotulo-grupo { margin: 0.9rem 0 0.35rem; font-size: 0.9rem; color: var(--suave); }
  .rotulo-grupo:first-of-type { margin-top: 0.4rem; }
  .grupo-segmentado { margin: 0; padding: 0; border: 0; min-width: 0; }
  /* O ⓘ ao lado do rótulo; o botão tem alvo de 2,75 rem, mas a margem negativa o deixa sem aumentar a linha. */
  .info {
    flex: none; min-width: 2.75rem; min-height: var(--toque-minimo); margin: -0.7rem -0.6rem -0.7rem 0; display: grid; place-items: center;
    background: transparent; border: 0; border-radius: var(--raio); color: var(--suave); cursor: pointer;
  }
  .info[aria-expanded="true"] { color: var(--ouro-linha); }
  /* O atalho para o Diagnóstico: o link ganha a altura de toque mínima sem mudar o desenho da linha. */
  .atalho a { display: inline-flex; align-items: center; min-height: var(--toque-minimo); }
</style>
