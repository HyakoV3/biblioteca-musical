<script lang="ts">
  // Ajustes > Conteúdo, antes dos pacotes extras: "Verificar agora" consulta o índice dos pacotes na hora (sem esperar as 48 h da consulta automática), no máximo
  // uma vez a cada 15 min. O resultado vai numa linha curta (região aria-live); sem conexão ou com índice ruim, nunca há erro além dessa linha.
  import { onMount } from "svelte";
  import { sons } from "./sons/pacotes.svelte";
  import { esperaManual, indice, type Resultado } from "./indice/indice.svelte";
  import { i18n } from "./i18n/index.svelte";

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const TEXTOS = { novos: "verificar.novos", "em-dia": "verificar.em_dia", "sem-conexao": "verificar.sem_conexao" } as const;

  let agora = $state(Date.now());
  let consultando = $state(false);
  let resultado = $state<Resultado | null>(null);
  const espera = $derived(esperaManual(agora));
  const minutos = $derived(Math.ceil(espera / 60_000));

  onMount(() => {
    const id = setInterval(() => (agora = Date.now()), 15_000); // o texto "Disponível em N min" acompanha o relógio
    return () => clearInterval(id);
  });

  async function verificar() {
    consultando = true;
    agora = Date.now(); // o clique já abre o intervalo: o botão não volta a habilitar antes de 15 min
    const r = await indice.verificarAgora();
    consultando = false;
    agora = Date.now();
    if (r === null) return;
    resultado = r;
    if (r === "novos") void sons.atualizar(); // o índice novo já alimenta a lista de pacotes (é reativo); os sons conferem o que está instalado
  }
</script>

<div id="verificar-pacotes" class="verificar">
  <button class="botao" disabled={consultando || espera > 0} onclick={verificar}>
    {consultando ? t("verificar.consultando") : espera > 0 ? t("verificar.espera", { n: minutos }) : t("verificar.botao")}
  </button>
  <span class="meta" id="verificar-resultado" role="status" aria-live="polite">{resultado ? t(TEXTOS[resultado]) : ""}</span>
</div>

<style>
  .verificar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin: 0.6rem 0; }
</style>
