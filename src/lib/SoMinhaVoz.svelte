<script lang="ts">
  import type { Hino } from "./biblioteca.svelte";
  import Cartao from "./Cartao.svelte";
  import { i18n } from "#lib/i18n/index.svelte";
  import { tipoDaVoz } from "./instrumentos";
  import { reproducao } from "./reproducao.svelte";
  import Segmentado from "./Segmentado.svelte";
  import { aposOpcao, aposToqueNaVoz, memoriaInicial, opcaoMarcada, soloMudou, type EstadoSolo, type MemoriaSolo, type OpcaoSolo } from "./soloSeletor";

  // I-67, "Só a minha voz": um toque numa voz a põe à frente (as outras ficam baixas) ou a tira, conforme o modo escolhido embaixo; outro toque na mesma voz
  // volta ao conjunto como estava (os mudos e volumes do cartão Vozes não mudam). Vale na hora, no sintetizado e no gravado, e fica lembrado para este hino.
  // É um cartão do acordeão do player (`name="cartoes-ouvir"`, como Ajustes, Vozes e Instrumentos: abrir um fecha os outros). Fechado, é uma linha: o título e,
  // sempre à vista, o seletor de 3 botões (Destacar | Desligado | Omitir: o botão marcado é o ESTADO, e "Desligado" volta a todas as vozes sem abrir o cartão; o snippet `acao` do Cartao, fora do <details>); mexer no modo não abre nem fecha o cartão. Aberto, traz os botões das
  // vozes e a frase de estado. O miniplayer não tem o atalho.
  let { hino, aberto = $bindable(false) }: { hino: Hino; aberto?: boolean } = $props();
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  // O pai recria o Player (e este bloco) a cada hino com {#key}.
  // svelte-ignore state_referenced_locally
  const cfg = reproducao.config(hino);
  // O botão marcado é sempre o ESTADO (`opcaoMarcada`); o cartão também LEMBRA o que tinha (`memoria`: o último modo, o modo preparado ainda sem voz e a última voz), para "Desligado" poder ser desfeito
  // tocando em Destacar ou Omitir. As regras estão em `soloPorHino.ts` (puras e testadas).
  // svelte-ignore state_referenced_locally
  let memoria = $state<MemoriaSolo>(memoriaInicial(cfg.solo));
  const estadoAtual = $derived<EstadoSolo>({ solo: cfg.solo ?? null, memoria });
  const marcado = $derived(opcaoMarcada(estadoAtual));
  const aplicar = (depois: EstadoSolo) => {
    memoria = depois.memoria;
    if (soloMudou(cfg.solo, depois.solo)) reproducao.definirSolo(hino, depois.solo); // só grava e reaplica o som quando o atalho mudou de fato
  };

  const nomeVoz = (nome: string) => {
    const tipo = tipoDaVoz(nome);
    return tipo ? t(`voz.${tipo}`) : nome;
  };

  const tocarNaVoz = (voz: number) => aplicar(aposToqueNaVoz(estadoAtual, voz));
  const escolherOpcao = (o: OpcaoSolo) => aplicar(aposOpcao(estadoAtual, o));

  const escolhida = $derived(cfg.solo ? nomeVoz(hino.vozes[cfg.solo.voz]?.nome ?? "") : "");
  const estado = $derived(!cfg.solo ? t("solo.estado_conjunto") : t(cfg.solo.modo === "frente" ? "solo.estado_frente" : "solo.estado_sem", { voz: escolhida }));
  const id = (parte: string) => `solo-${parte}-${hino.numero}`;
</script>

<Cartao titulo={t("solo.titulo")} name="cartoes-ouvir" bind:aberto grade>
  {#snippet acao()}
    <!-- O nome do grupo (que a tela não mostra) diz o sentido de Destacar, Desligado e Omitir; o estado do solo é anunciado pela região role="status" só para leitor de tela, fora do cartão. -->
    <fieldset class="modo" aria-label={t("solo.modo")}>
      <Segmentado
        nome={id("modo-opcao")}
        valor={marcado}
        opcoes={[
          { valor: "frente", rotulo: t("solo.frente") },
          { valor: "desligado", rotulo: t("solo.desligado") },
          { valor: "sem", rotulo: t("solo.sem") },
        ]}
        aoEscolher={escolherOpcao}
      />
    </fieldset>
  {/snippet}
  <!-- Botões de alternar (aria-pressed): o nome é o da voz, e o título do cartão dá o sentido. -->
  <div class="vozes" role="group" aria-label={t("solo.titulo")} aria-describedby={id("estado")}>
    {#each hino.vozes as v, i}
      <button type="button" class="botao voz" aria-pressed={cfg.solo?.voz === i} onclick={() => tocarNaVoz(i)}>{nomeVoz(v.nome)}</button>
    {/each}
  </div>
  <p class="meta" id={id("estado")}>{estado}</p>
</Cartao>
<!-- O anúncio do estado fica fora do <details>: com o cartão fechado, trocar o modo (com uma voz escolhida) muda o som e o leitor de tela precisa dizê-lo.
     A frase visível do cartão aberto não é role="status", para não ser anunciada em dobro. -->
<p class="so-leitor" role="status" data-solo-status>{estado}</p>

<style>
  /* Uma fatia por voz (o `.botao` do app, com a altura de toque de 3rem); numa tela estreita (320 px) as quatro quebram em duas linhas. */
  .vozes { display: flex; flex-wrap: wrap; gap: var(--espaco-p); }
  .voz { flex: 1 1 5.5rem; padding: 0 0.5rem; overflow-wrap: anywhere; font-weight: 600; }
  /* A voz escolhida: preenchida e com anel (o contorno muda, não só a cor). 0.125rem (2 px). */
  .voz[aria-pressed="true"] { background: var(--acento); color: var(--acento-texto); box-shadow: 0 0 0 0.125rem var(--ouro-linha); }
  .meta { margin: 0; }
  /* O fieldset sem moldura nem respiro: só dá o nome ao grupo Destacar | Desligado | Omitir. */
  .modo { margin: 0; padding: 0; border: 0; min-width: 0; }
</style>
