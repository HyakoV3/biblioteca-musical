<script lang="ts">
  import { page } from "$app/state";
  import Aviso from "./Aviso.svelte";
  import { biblioteca } from "./biblioteca.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { i18n } from "./i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import { inicio } from "./inicio.svelte";
  import { irAoGravador } from "./irAoGravador";
  import { lugarDoHino } from "./lugarDoHino.svelte";
  import { reabrirHino } from "./reabrirHino";
  import { avisoDepoisDeMudar, passoDoChip } from "./saidaDoGravador";
  import { tituloDoHino } from "./titulo";
  import { destinoDaTroca, marcarRolagemDoApp, rolagemDoApp, rotaDaTroca, visivelAoRolar } from "./trocaRapida";

  // O botão flutuante de troca rápida (I-49): no hino leva ao Gravador; no Gravador reabre o último hino no mesmo lugar. Substitui a faixa "Gravador" do hino e o chip
  // "Voltar ao hino" (gastavam uma linha de tela em 20 rem, e o chip só existia depois de abrir um hino). Esconde ao rolar para baixo e volta ao rolar para cima.
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const hino = $derived(lugarDoHino.numero === null ? undefined : biblioteca.hino(lugarDoHino.numero));
  const rota = $derived(rotaDaTroca(page.url.pathname));
  const destino = $derived(destinoDaTroca(rota, inicio.aba, hino !== undefined));

  let rolando = $state(true);
  let avisando = $state(false);
  let altura = $state(0);
  // Sem o serviço do Android, sair do Gravador PARA a gravação: avisa antes. Se a gravação acabou com o aviso aberto, ele se fecha (uma gravação nova não o reabre sozinha).
  const aviso = $derived(destino === "hino" && avisoDepoisDeMudar(avisando, emCurso));
  const escondido = $derived(!rolando && !aviso);
  $effect(() => {
    if (avisando && !aviso) avisando = false;
  });
  // Trocou de tela ou de aba: recomeça à vista, sem aviso velho.
  $effect(() => {
    void rota;
    void inicio.aba;
    rolando = true;
    avisando = false;
    marcarRolagemDoApp(performance.now()); // a página nova restaura a rolagem por conta própria
  });
  $effect(() => {
    let anterior = window.scrollY;
    const aoRolar = () => {
      if (!rolagemDoApp(performance.now())) rolando = visivelAoRolar(rolando, window.scrollY, anterior);
      anterior = window.scrollY;
    };
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  });

  // Reserva espaço no fim das telas para o botão não cobrir o conteúdo (páginas curtas nunca rolam, então ele nunca se esconde), como o miniplayer faz.
  $effect(() => {
    document.documentElement.style.setProperty("--altura-troca", destino ? `${altura}px` : "0px");
    return () => document.documentElement.style.setProperty("--altura-troca", "0px");
  });

  function tocar() {
    if (destino === "gravador") return irAoGravador();
    if (!hino) return;
    if (passoDoChip(emCurso, aviso) === "avisar") {
      avisando = true;
      return;
    }
    avisando = false;
    reabrirHino(hino.numero);
  }
  const rotulo = $derived(destino === "gravador" ? t("hino.ir_gravador_aria") : hino ? t("gravador.voltar_ao_hino_aria", { n: hino.numero, titulo: tituloDoHino(hino, i18n.idioma) }) : "");
</script>

{#if destino}
  <div class="troca" class:escondido inert={escondido}>
    {#if aviso}
      <div class="balao" role="group" aria-label={rotulo}>
        <Aviso tipo="info"><span id="aviso-sair-gravando">{t("gravador.sair_para_a_gravacao")}</span></Aviso>
        <div class="acoes">
          <button class="botao" onclick={tocar}>{t("gravador.sair_e_parar")}</button>
          <button class="botao" onclick={() => (avisando = false)}>{t("gravador.ficar")}</button>
        </div>
      </div>
    {/if}
    <button id="troca-rapida" class="botao-troca" onclick={tocar} aria-label={rotulo} title={rotulo} bind:clientHeight={altura}>
      <Icone nome="trocar" tamanho={24} />
      <span class="selo"><Icone nome={destino === "gravador" ? "microfone" : "musica"} tamanho={12} /></span>
    </button>
  </div>
{/if}

<style>
  /* A posição mora só nestas variáveis (a fase seguinte, com encaixe em 6 posições e arrastar, troca apenas isto). Sobe acima da barra de abas (--altura-navegacao) e do miniplayer
     (--altura-miniplayer); com a barra lateral (celular deitado) a altura da barra vale 0 e o botão, no canto direito, já fica longe dela. */
  .troca {
    --troca-direita: max(0.75rem, env(safe-area-inset-right));
    --troca-baixo: calc(var(--altura-navegacao, 0rem) + var(--altura-miniplayer, 0rem) + var(--inset-miniplayer, env(safe-area-inset-bottom)) + 0.75rem);
    position: fixed; right: var(--troca-direita); bottom: var(--troca-baixo); z-index: 22;
    display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem;
    max-width: calc(100vw - 1.5rem - var(--largura-trilho, 0rem));
  }
  .botao-troca {
    position: relative; display: inline-flex; align-items: center; justify-content: center; min-width: var(--toque-minimo); min-height: var(--toque-minimo); padding: 0; box-sizing: border-box;
    border-radius: 50%; border: var(--borda-padrao); background: color-mix(in srgb, var(--superficie) 82%, transparent); color: var(--texto); cursor: pointer; opacity: 0.85;
  }
  .botao-troca:hover, .botao-troca:focus-visible { opacity: 1; }
  .selo { position: absolute; right: 0.1rem; bottom: 0.1rem; display: inline-flex; padding: 0.1rem; border-radius: 50%; background: var(--acento); color: var(--acento-texto); line-height: 0; }
  .balao { width: 18rem; max-width: 100%; padding: 0.5rem; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); }
  .acoes { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .acoes .botao { flex: 1 1 8rem; }
  .escondido { opacity: 0; pointer-events: none; }
  /* A transição e o deslocamento ao esconder ficam em movimento.css (desligados com movimento reduzido). */
</style>
