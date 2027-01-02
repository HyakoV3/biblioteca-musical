<script lang="ts">
  // Ajustes > Conteúdo, no topo do cartão: "Verificar agora" consulta o índice dos pacotes na hora (sem esperar as 48 h da consulta automática), no máximo
  // uma vez a cada 15 min. É um botão de largura total com um círculo de estado à esquerda: a cor vem SEMPRE com um símbolo (vazio, girando, visto,
  // alerta ou traço), então não depende só da cor, e o resultado também vai escrito na segunda linha do botão. A região aria-live (fora do botão, escondida
  // da vista) é quem anuncia o resultado ao leitor de tela; sem conexão ou com índice ruim, nunca há erro além dessa linha. O resultado não é guardado:
  // ao reabrir a tela o círculo volta a vazio.
  import { onMount } from "svelte";
  import { sons } from "./sons/pacotes.svelte";
  import { esperaManual, indice, type Resultado } from "./indice/indice.svelte";
  import { i18n } from "./i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import type { IconeNome } from "./icones";

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const TEXTOS = { novos: "verificar.novos", "em-dia": "verificar.em_dia", "sem-conexao": "verificar.sem_conexao" } as const;
  // O símbolo de dentro do círculo de cada resultado (a cor fica no CSS, pela classe): visto = em dia, alerta = há novidade (o mesmo do resumo do cartão), traço = sem conexão.
  const SIMBOLOS: Record<Resultado, IconeNome> = { "em-dia": "ok", novos: "alerta", "sem-conexao": "menos" };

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
  <button class="botao verificar-botao" disabled={consultando || espera > 0} onclick={verificar}>
    <span class="bolinha {consultando ? 'consultando' : (resultado ?? '')}" aria-hidden="true">
      {#if !consultando && resultado}<Icone nome={SIMBOLOS[resultado]} tamanho={16} />{/if}
    </span>
    <span class="textos">
      <span class="rotulo">{consultando ? t("verificar.consultando") : espera > 0 ? t("verificar.espera", { n: minutos }) : t("verificar.botao")}</span>
      {#if resultado && !consultando}<span class="meta linha-resultado" aria-hidden="true">{t(TEXTOS[resultado])}</span>{/if}
    </span>
  </button>
  <!-- Fora do botão de propósito: o conteúdo de um botão não é anunciado como mudança; aqui o resultado é dito uma vez, sem aparecer em duplicata. -->
  <span class="so-leitor" id="verificar-resultado" role="status" aria-live="polite">{resultado ? t(TEXTOS[resultado]) : ""}</span>
</div>

<style>
  .verificar { margin: 0 0 0.8rem; }
  /* Largura total do cartão; o texto fica à esquerda, ao lado do círculo. Altura mínima = a de toque do app. */
  .verificar-botao { display: flex; justify-content: flex-start; gap: 0.75rem; width: 100%; padding: 0.4rem 0.9rem; text-align: start; }
  .textos { display: flex; flex-direction: column; min-width: 0; }
  .rotulo { font-weight: 600; }
  .linha-resultado { font-size: 0.875rem; }
  /* O círculo (1.5rem = 24 px): vazio = ainda não verificou; a cor e o símbolo dizem o resultado. */
  .bolinha {
    flex: none; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
    width: 1.5rem; height: 1.5rem; border-radius: 50%; border: 0.125rem solid var(--borda-controle); color: var(--superficie);
  }
  .bolinha.em-dia { background: var(--sucesso); border-color: var(--sucesso); }
  .bolinha.novos { background: var(--aviso); border-color: var(--aviso); }
  .bolinha.sem-conexao { background: var(--suave); border-color: var(--suave); }
  /* Consultando: o anel gira (com movimento reduzido, fica parado e só mais forte, e o texto "Verificando…" segue dizendo o que acontece). */
  .bolinha.consultando { border-color: var(--borda-controle); border-top-color: var(--acento); animation: gira 0.9s linear infinite; }
  @keyframes gira { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .bolinha.consultando { animation: none; border-color: var(--acento); } }
</style>
