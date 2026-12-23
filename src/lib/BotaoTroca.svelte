<script lang="ts">
  import { page } from "$app/state";
  import AlvosDaTroca from "./AlvosDaTroca.svelte";
  import { chamadaDaTroca } from "./chamadaDaTroca.svelte";
  import { arrastavel } from "./arrastoTroca";
  import Aviso from "./Aviso.svelte";
  import { biblioteca } from "./biblioteca.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { i18n } from "./i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import { inicio } from "./inicio.svelte";
  import { irAoGravador } from "./irAoGravador";
  import { numeroNaTela } from "./numeroNaTela";
  import { lugarDoHino } from "./lugarDoHino.svelte";
  import { observarEspaco, observarFaixaGravando } from "./espacoLivre";
  import { maisProxima, pontoDa, posicoes, type EspacoLivre, type Ponto } from "./posicaoTroca";
  import { alvosComFaixa, pontoComFaixa, type FaixaGravando } from "./trocaFaixaGravando";
  import { posicaoTroca } from "./posicaoTroca.svelte";
  import { reabrirHino } from "./reabrirHino";
  import { avisoDepoisDeMudar, passoDoChip } from "./saidaDoGravador";
  import { tituloDoHino } from "./titulo";
  import { destinoDaTroca, marcarRolagemDoApp, rolagemDoApp, rotaDaTroca, visivelAoRolar } from "./trocaRapida";

  // O botão flutuante de troca rápida (I-49): no hino leva ao Gravador; no Gravador reabre o último hino no mesmo lugar. Substitui a faixa "Gravador" do hino e o chip
  // "Voltar ao hino" (gastavam uma linha de tela em 20 rem, e o chip só existia depois de abrir um hino). Esconde ao rolar para baixo e volta ao rolar para cima.
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const hino = $derived(lugarDoHino.numero === null ? undefined : biblioteca.hino(lugarDoHino.numero));
  const rota = $derived(rotaDaTroca(page.url.pathname));
  const destino = $derived(destinoDaTroca(rota, { aba: inicio.aba, hinoLembradoExiste: hino !== undefined }));

  let rolando = $state(true);
  let avisando = $state(false);
  let chamando = $state(false);
  let altura = $state(0);
  // Sem o serviço do Android, sair do Gravador PARA a gravação: avisa antes. Se a gravação acabou com o aviso aberto, ele se fecha (uma gravação nova não o reabre sozinha).
  const aviso = $derived(destino === "hino" && avisoDepoisDeMudar(avisando, emCurso));
  const escondido = $derived(!rolando && !aviso);
  $effect(() => {
    if (avisando && !aviso) avisando = false;
  });
  // Chamado pelo círculo de gravar desligado (sem fone): aparece, se estava escondido, e pisca por um instante (a cor muda além do movimento, para quem pediu menos movimento).
  $effect(() => {
    if (chamadaDaTroca.vezes === 0) return;
    rolando = true;
    chamando = false; // um toque durante o piscar recomeça o pulso: a classe sai e volta no quadro seguinte
    const quadro = requestAnimationFrame(() => (chamando = true));
    const id = setTimeout(() => (chamando = false), 1800);
    return () => {
      cancelAnimationFrame(quadro);
      clearTimeout(id);
    };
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
    const rolagem = { atual: window.scrollY, anterior: window.scrollY };
    const aoRolar = () => {
      rolagem.atual = window.scrollY;
      if (!rolagemDoApp(performance.now())) rolando = visivelAoRolar(rolando, rolagem);
      rolagem.anterior = rolagem.atual;
    };
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  });

  // Reserva espaço no fim das telas para o botão não cobrir o conteúdo (páginas curtas nunca rolam, então ele nunca se esconde), como o miniplayer faz.
  $effect(() => {
    document.documentElement.style.setProperty("--altura-troca", destino ? `${altura}px` : "0px");
    return () => document.documentElement.style.setProperty("--altura-troca", "0px");
  });

  // Onde o botão fica (I-49, fase 3): encaixa numa das 6 posições, medidas no espaço livre atual (muda ao girar, ao aparecer o miniplayer, com a barra lateral). Durante o arrasto
  // (toque longo) o botão segue o dedo e `alvo` é o encaixe mais próximo; ao soltar, a posição escolhida é guardada (o mesmo estado que Ajustes altera).
  let espaco = $state<EspacoLivre | null>(null);
  let arrasto = $state<Ponto | null>(null);
  $effect(() => observarEspaco((e) => (espaco = e)));
  const alvos = $derived(espaco ? posicoes(espaco) : []);
  const alvo = $derived(arrasto && alvos.length ? maisProxima(arrasto, alvos) : null);
  // A faixa "Gravando" (fora do Gravador) é da página e rola; o botão, fixo, não pode ficar por cima dela: enquanto ela estiver à vista, o botão desvia para o lado livre (só a posição
  // mostrada; a preferência guardada não muda e volta sozinha quando a faixa some).
  let faixa = $state<FaixaGravando | null>(null);
  $effect(() => observarFaixaGravando((f) => (faixa = f)));
  // Os marcadores do arrasto mostram onde o botão de fato pousa (já desviado da faixa); a escolha da posição segue nas 6 posições de verdade (a preferência é {lado, altura}).
  const alvosMostrados = $derived(espaco ? alvosComFaixa(alvos, { espaco, faixaGravando: faixa }) : alvos);
  const encaixada = $derived(espaco ? pontoComFaixa(posicaoTroca.atual, { espaco, faixaGravando: faixa }) : null);
  const ponto = $derived(arrasto ?? encaixada);
  const gesto = {
    aoComecar: () => (avisando = false),
    aoMover: (p: Ponto) => (arrasto = p),
    aoSoltar: (p: Ponto) => {
      if (alvos.length) {
        const { lado, altura } = maisProxima(p, alvos);
        posicaoTroca.atual = { lado, altura };
      }
      arrasto = null;
    },
    aoCancelar: () => (arrasto = null),
  };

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
  const rotulo = $derived(destino === "gravador" ? t("hino.ir_gravador_aria") : hino ? t(numeroNaTela(hino.numero) ? "gravador.voltar_ao_hino_aria" : "gravador.voltar_ao_hino_sem_numero_aria", { n: hino.numero, titulo: tituloDoHino(hino, i18n.idioma) }) : "");
</script>

{#if destino && ponto}
  {#if arrasto && alvo}<AlvosDaTroca alvos={alvosMostrados} destaque={alvo} />{/if}
  <div
    class="troca"
    class:direita={posicaoTroca.atual.lado === "direita"}
    class:esquerda={posicaoTroca.atual.lado === "esquerda"}
    class:alta={posicaoTroca.atual.altura === "alta"}
    class:escondido
    class:chamando
    class:seguindo={faixa !== null}
    class:arrastando={arrasto !== null}
    inert={escondido}
    style:left="{ponto.x}rem"
    style:top="{ponto.y}rem"
  >
    {#if aviso}
      <div class="balao" role="group" aria-label={rotulo}>
        <Aviso tipo="info"><span id="aviso-sair-gravando">{t("gravador.sair_para_a_gravacao")}</span></Aviso>
        <div class="acoes">
          <button class="botao" onclick={tocar}>{t("gravador.sair_e_parar")}</button>
          <button class="botao" onclick={() => (avisando = false)}>{t("gravador.ficar")}</button>
        </div>
      </div>
    {/if}
    <button
      id="troca-rapida"
      class="botao-troca"
      onclick={tocar}
      use:arrastavel={gesto}
      aria-label={rotulo}
      aria-describedby="troca-dica"
      title={rotulo}
      bind:clientHeight={altura}>
      <Icone nome="trocar" tamanho={24} />
      <span id="troca-dica" class="so-leitor">{t("troca.arrastar_dica")}</span>
      <span class="selo"><Icone nome={destino === "gravador" ? "microfone" : "musica"} tamanho={12} /></span>
    </button>
  </div>
{/if}

<style>
  /* A posição (left e top, em rem) vem do script: encaixe numa das 6 posições medidas no espaço livre (acima da barra de abas e do miniplayer, abaixo do cabeçalho, fora da barra lateral e das
     áreas seguras). O contêiner tem o tamanho do botão; o balão do aviso se ancora nele, para o lado em que o botão estiver. */
  .troca { position: fixed; z-index: 22; width: var(--toque-minimo); height: var(--toque-minimo); }
  .botao-troca {
    position: relative; display: inline-flex; align-items: center; justify-content: center; width: 100%; height: 100%; padding: 0; box-sizing: border-box;
    border-radius: 50%; border: var(--borda-padrao); background: color-mix(in srgb, var(--superficie) 82%, transparent); color: var(--texto); cursor: pointer; opacity: 0.85;
    -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
  }
  .botao-troca:hover, .botao-troca:focus-visible { opacity: 1; }
  /* Chamada de atenção (sem fone, o círculo de gravar levou o toque para cá): fundo de alerta; o pulso em movimento.css. */
  .chamando .botao-troca { opacity: 1; background: var(--acento); color: var(--acento-texto); border-color: var(--acento); }
  .arrastando .botao-troca { opacity: 1; border-color: var(--acento); box-shadow: 0 0.25rem 0.75rem color-mix(in srgb, var(--texto) 30%, transparent); cursor: grabbing; }
  .selo { position: absolute; right: 0.1rem; bottom: 0.1rem; display: inline-flex; padding: 0.1rem; border-radius: 50%; background: var(--acento); color: var(--acento-texto); line-height: 0; }
  .balao {
    position: absolute; bottom: calc(100% + 0.5rem); width: 18rem; max-width: calc(100vw - 1.5rem - var(--largura-trilho, 0rem)); box-sizing: border-box; padding: 0.5rem;
    border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie);
  }
  .direita .balao { right: 0; }
  .esquerda .balao { left: 0; }
  /* Na posição alta o balão desce, para não sair pelo topo. */
  .alta .balao { bottom: auto; top: calc(100% + 0.5rem); }
  .acoes { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .acoes .botao { flex: 1 1 8rem; }
  .escondido { opacity: 0; pointer-events: none; }
  /* A transição, o encaixe animado e o deslocamento ao esconder ficam em movimento.css (desligados com movimento reduzido). */
</style>
