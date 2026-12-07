<script lang="ts">
  import "#lib/tema.css";
  import "#lib/movimento.css";
  import "#lib/comum.css";
  import { onMount, untrack } from "svelte";
  import { biblioteca } from "#lib/biblioteca.svelte";
  import { i18n } from "#lib/i18n/index.svelte";
  import BotaoTroca from "#lib/BotaoTroca.svelte";
  import Miniplayer from "#lib/Miniplayer.svelte";
  import { reproducao } from "#lib/reproducao.svelte";
  import { alternarPelaNotificacao, tocarVizinhoPelaNotificacao, vizinhosDoHinoAtual } from "#lib/alternarMidia";
  import { textoDoMetronomo } from "#lib/midiaVizinhos";
  import { hinoPausadoDeveParar } from "#lib/alvoDoAlternar";
  import { gravacaoTocando, tituloDaGravacao } from "#lib/gravacaoTocando.svelte";
  import { aoAlternarPelaNotificacao, aoHinoAnteriorPelaNotificacao, aoHinoProximoPelaNotificacao, aoIrParaPelaNotificacao, aoPararPelaNotificacao, foneConectado, informarNavegacaoDoHino, informarProgressoDoHino, informarTextoDoMetronomo, manterTelaLigada, sincronizarServico } from "#lib/servico";
  import { emCurso } from "#lib/gravacaoEmCurso.svelte";
  import { limparEscolhaAntigaDoFormato } from "#lib/preferencias";
  import { telaLigada } from "#lib/telaLigada.svelte";
  import { metronomo } from "#lib/metronomo.svelte";
  import { sons } from "#lib/sons/pacotes.svelte";
  import { indice } from "#lib/indice/indice.svelte";
  import { acompanharBarras } from "#lib/barrasDoSistema";
  import { aplicarEstilo, aplicarTema, estilo, tema } from "#lib/tema.svelte";

  let { children } = $props();

  // O conteúdo é carregado uma vez, para todas as telas.
  onMount(() => {
    biblioteca.carregar();
    limparEscolhaAntigaDoFormato(); // o interruptor .webm | .weba saiu
    sons.atualizar(); // quais sons gravados já estão instalados
    void indice.verificar().then((novo) => {
      if (novo) void sons.atualizar();
    }); // I-25: há pacote novo publicado? (uma vez por dia; falha em silêncio)
    aoPararPelaNotificacao(() => {
      reproducao.parar();
      gravacaoTocando.parar();
    }); // o botão "Parar" da notificação do Android (I-22)
    const soltarAlternar = aoAlternarPelaNotificacao(alternarPelaNotificacao); // o "Tocar ou Pausar" da notificação e do fone (I-47)
    const soltarIrPara = aoIrParaPelaNotificacao((s) => (gravacaoTocando.atual ? gravacaoTocando.irPara(s) : void reproducao.irPara(s))); // arrastar a bolinha da barra da notificação
    const soltarAnterior = aoHinoAnteriorPelaNotificacao(() => tocarVizinhoPelaNotificacao("anterior")); // hino anterior da lista (I-47)
    const soltarProximo = aoHinoProximoPelaNotificacao(() => tocarVizinhoPelaNotificacao("proximo")); // hino seguinte; o duplo toque do fone chega aqui
    return () => {
      soltarAlternar();
      soltarIrPara();
      soltarAnterior();
      soltarProximo();
    };
  });

  // No Android, o serviço em primeiro plano segura o app vivo enquanto um hino toca (I-22); fora dele a ponte não existe e isto não faz nada.
  $effect(() => {
    // Hino e gravação da lista nunca tocam juntos: um único efeito liga o serviço para o que estiver à mão (chamar de dois lugares faria um desligar o do outro).
    const gravacao = gravacaoTocando.atual;
    const daGravacao = gravacao !== null && gravacaoTocando.estado !== "parado" && gravacaoTocando.estado !== "carregando";
    if (daGravacao) sincronizarServico({ tocando: gravacaoTocando.estado === "tocando", titulo: tituloDaGravacao(gravacao), pausado: gravacaoTocando.estado === "pausado" });
    else sincronizarServico({ tocando: reproducao.estado === "tocando", titulo: reproducao.atual?.titulo ?? "", pausado: reproducao.estado === "pausado" });
  });

  // Um hino ou o metrônomo que começa a tocar cala a gravação da lista (um som de cada vez; o play da gravação já cala os dois).
  $effect(() => {
    if (reproducao.estado !== "tocando" && !metronomo.ligado) return;
    untrack(() => {
      if (gravacaoTocando.atual) gravacaoTocando.parar();
    });
  });

  // Uma gravação nova (inclusive "Gravar com o hino") não captura a da lista que tocava no alto-falante.
  $effect(() => {
    if (emCurso.gravando && gravacaoTocando.estado === "tocando") untrack(() => gravacaoTocando.parar());
  });

  // A barra da notificação para a gravação: posição e duração ao começar, pausar e saltar (o Android anda a bolinha entre uma chamada e outra).
  $effect(() => {
    const g = gravacaoTocando;
    void g.revisao;
    if (g.atual === null || (g.estado !== "tocando" && g.estado !== "pausado")) return;
    informarProgressoDoHino(untrack(() => g.decorrido), g.duracao);
  });

  // Os botões "anterior" e "seguinte" da notificação: só aparecem se o hino que toca tem vizinho na lista. Vem DEPOIS do efeito do serviço (que o liga).
  $effect(() => {
    if (reproducao.estado === "parado") return informarNavegacaoDoHino(false, false); // sem hino (ou com uma gravação da lista tocando): nada de anterior nem seguinte
    const v = vizinhosDoHinoAtual();
    informarNavegacaoDoHino(v.anterior !== null, v.proximo !== null);
  });

  // A segunda linha da notificação com o metrônomo (andamento e compasso), atualizada ao mudar um deles.
  $effect(() => {
    if (metronomo.ligado || metronomo.pausado) informarTextoDoMetronomo(textoDoMetronomo(metronomo.bpm, metronomo.compasso));
  });

  // A barra de progresso da notificação: manda a posição e a duração ao começar, pausar, saltar (`revisaoDoPonto`) e mudar o andamento (a duração muda); entre uma chamada e outra o próprio Android
  // anda a bolinha. Vem DEPOIS do efeito acima (o serviço liga antes de receber o progresso). A posição é lida sem depender dela: o `decorrido` anda a cada 200 ms e não deve disparar isto.
  $effect(() => {
    const estado = reproducao.estado;
    const duracao = reproducao.duracao;
    void reproducao.revisaoDoPonto;
    void reproducao.atual; // outro hino (ou a mesma vez de novo) recomeça em 0 sem passar por "parado": o Android esqueceu o progresso ao iniciar e precisa do novo
    if (estado === "parado") return;
    informarProgressoDoHino(untrack(() => reproducao.decorrido), duracao);
  });

  // Com "manter a tela ligada" escolhido, a tela não apaga enquanto o hino toca; ao parar (ou ao desligar a opção) volta ao tempo do sistema.
  $effect(() => {
    manterTelaLigada(telaLigada.manter && (reproducao.estado === "tocando" || gravacaoTocando.estado === "tocando"));
  });

  // O metrônomo que liga com um hino pausado esquece o hino: o botão Tocar da notificação passa a valer para o metrônomo (I-47).
  $effect(() => {
    if (hinoPausadoDeveParar(reproducao.estado, metronomo.ligado)) reproducao.parar();
  });

  // Um hino que começa a tocar cala o metrônomo (um som de cada vez).
  $effect(() => {
    if (reproducao.estado === "tocando") metronomo.parar();
  });

  // Um hino ou o metrônomo que começa com a gravação em curso: sem fone, a gravação para e é guardada (o alto-falante entraria nela); com fone, os dois seguem.
  // Mora aqui, e não na tela do Gravador, porque a gravação pode seguir com a tela do hino aberta.
  $effect(() => {
    if (emCurso.gravando && (reproducao.estado === "tocando" || metronomo.ligado) && !foneConectado()) void emCurso.parar();
  });

  // Mantém o atributo lang do documento em sintonia com o idioma escolhido.
  $effect(() => {
    document.documentElement.lang = i18n.idioma;
  });

  // Aplica a aparência escolhida: o modo (Automático, Claro ou Escuro) e o estilo de cor (normal, pergaminho, marinho).
  $effect(() => {
    aplicarTema(tema.atual);
    aplicarEstilo(estilo.atual);
    return acompanharBarras(); // a cor dos ícones das barras do Android acompanha o fundo de agora (e o modo do sistema, no Automático)
  });
</script>

{@render children()}
<Miniplayer />
<BotaoTroca />

<style>
  :global(:root) {
    font-family: system-ui, sans-serif;
    color: var(--texto);
    background: var(--fundo);
  }
  /* --largura-trilho: a barra lateral de abas (celular deitado) ocupa o lado esquerdo; a página inteira se afasta dela. */
  /* Sem o azul do WebView ao tocar (realce do toque) nem ao segurar o dedo em botões, abas e links (seleção de texto de controle). O texto de leitura (letras, notas, avisos) continua selecionável;
     o anel de foco do teclado (:focus-visible) não muda. */
  :global(*) { -webkit-tap-highlight-color: transparent; }
  :global(button, [role="tab"], [role="button"], summary, label, nav a, .botao) { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  /* Sem puxar para atualizar nem o elástico/brilho de fim de rolagem na página (o app não recarrega assim). As listas que rolam por conta própria usam `overscroll-behavior-y: contain` (a rolagem delas
     não vaza para a página). */
  :global(html, body) { overscroll-behavior: none; }
  :global(body) { margin: 0; -webkit-text-size-adjust: 100%; padding-left: var(--largura-trilho, 0rem); }
  /* Anel de foco visível para teclado e leitores de tela com navegação por foco. */
  :global(:focus-visible) { outline: var(--anel-foco); outline-offset: var(--anel-foco-recuo); }
  :global(a) { color: var(--acento); }
  /* Alto contraste (I-06): foco e bordas mais grossos e links sempre sublinhados, para nada depender só de cor. */
  :global(:root[data-tema="alto-contraste"] :focus-visible) { outline-width: 0.25rem; }
  :global(:root[data-tema="alto-contraste"] .botao) { border-width: 0.125rem; }
  :global(:root[data-tema="alto-contraste"] a) { text-decoration: underline; }
  /* Coluna central; respeita o recorte da câmera e a barra de gestos (viewport-fit=cover). */
  :global(.coluna) {
    max-width: 40rem; margin: 0 auto; box-sizing: border-box;
    padding-left: max(1rem, env(safe-area-inset-left)); padding-right: max(1rem, env(safe-area-inset-right));
  }
  :global(.conteudo) {
    padding-top: 1rem;
    /* --altura-miniplayer, --altura-navegacao (barra de abas) e --altura-troca (botão de troca rápida) são definidas por quem as mostra. */
    padding-bottom: calc(
      var(--altura-miniplayer, 0rem) + var(--altura-navegacao, 0rem) + var(--altura-troca, 0rem) + max(1.5rem, env(safe-area-inset-bottom))
    );
  }
  :global(.meta) { color: var(--suave); font-size: 0.9rem; }
  /* Texto só para leitores de tela. */
  :global(.so-leitor) {
    position: absolute; width: 0.0625rem; height: 0.0625rem; margin: -0.0625rem; padding: 0; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap; border: 0;
  }
  :global(.botao) {
    display: inline-flex; align-items: center; justify-content: center; min-height: var(--toque); box-sizing: border-box;
    padding: 0 1rem; font-size: 1rem; text-decoration: none; border-radius: var(--raio);
    border: var(--borda-padrao); background: var(--superficie); color: var(--texto); cursor: pointer;
  }
  :global(.botao.primario) { background: var(--acento); color: var(--acento-texto); border-color: var(--acento); font-weight: 600; }
  /* A parte do hino que está tocando: dourado. O contorno escuro dá contraste também no tema claro. */
  :global(.botao.tocando) { background: var(--ouro); color: var(--ouro-sobre); border: 0.125rem solid var(--ouro-linha); font-weight: 600; }
  :global(.bandeira-final) { color: var(--ouro-linha); font-weight: 700; }
  :global(.botao.tocando .bandeira-final) { color: inherit; }
  :global(.botao.perigo) { color: var(--perigo); border-color: var(--perigo); }
  :global(.botao:disabled) { opacity: 0.5; cursor: not-allowed; }
  /* Cartão: a moldura dos cartões do player e de Ajustes (Cartao.svelte e o cartão fixo "Tocar"). */
  :global(.cartao) { border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); }
  /* Botão quadrado das barras de controle (tamanho e alinhamento da letra, tamanho da partitura): 2,75 rem (o mínimo de toque), só ícone;
     o que está ligado (aria-pressed) leva borda dourada. Com 2,75 rem os dois grupos de 3 cabem lado a lado na largura de 20 rem (18 rem úteis). */
  :global(.botao-barra) {
    display: inline-flex; align-items: center; justify-content: center; padding: 0; min-width: 2.75rem; height: 2.75rem;
    border-radius: var(--raio); line-height: 1; cursor: pointer;
    border: var(--borda-padrao); background: var(--superficie); color: var(--texto);
  }
  :global(.botao-barra:disabled) { opacity: 0.5; cursor: default; }
  :global(.botao-barra[aria-pressed="true"]) { border: 0.125rem solid var(--ouro-linha); }
</style>
