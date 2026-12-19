<script lang="ts">
  import type { Hino } from "./biblioteca.svelte";
  import { i18n } from "#lib/i18n/index.svelte";
  import { tipoDaVoz } from "./instrumentos";
  import { abrirModal } from "./itemGravacaoEnvio.svelte";
  import { reproducao } from "./reproducao.svelte";
  import { chaveDoSoloDe } from "./reproducaoEstado.svelte";
  import { lembradaInicial } from "./soloPadrao";
  import Segmentado from "./Segmentado.svelte";
  import { aposEscolherVoz, aposOpcao, inicialDaVoz, memoriaInicial, opcaoMarcada, pedeVoz, soloMudou, vozLembrada, type EstadoSolo, type MemoriaSolo, type OpcaoSolo } from "./soloSeletor";

  // I-67, "Só a minha voz": uma linha só, com a altura de um botão: [ Destacar | Desligado | Omitir ] e [ S › ]. O seletor liga o modo (Destacar põe a voz à frente e as outras baixas; Omitir a tira,
  // para a pessoa cantá-la; Desligado volta ao conjunto) e vale na hora, no sintetizado e no gravado, lembrado para este hino. O botão da direita mostra a INICIAL da voz lembrada (sem voz, só a seta, realçado)
  // e abre uma modal (<dialog>) com as vozes como botões de rádio: tocar numa aplica e fecha. Sem voz escolhida, Destacar e Omitir abrem a mesma modal. A modal não pausa o som. Os mudos e volumes do cartão Vozes não mudam.
  // O nome "Só a minha voz" não aparece na linha: é o nome acessível do grupo e o título da modal. O miniplayer não tem o atalho.
  let { hino }: { hino: Hino } = $props();
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  // O pai recria o Player (e este bloco) a cada hino com {#key}.
  // svelte-ignore state_referenced_locally
  const cfg = reproducao.config(hino);
  // O botão marcado é sempre o ESTADO (`opcaoMarcada`); a linha também LEMBRA o que tinha (`memoria`: o último modo, o modo preparado ainda sem voz e a última voz), para "Desligado" poder ser desfeito
  // tocando em Destacar ou Omitir. As regras estão em `soloSeletor.ts` (puras e testadas).
  // svelte-ignore state_referenced_locally
  let memoria = $state<MemoriaSolo>(memoriaInicial(cfg.solo, lembradaInicial(chaveDoSoloDe(hino), hino.vozes.map((v) => v.nome))));
  let modal = $state(false);
  let dialogo = $state<HTMLDialogElement | null>(null);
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

  const escolherOpcao = (o: OpcaoSolo) => {
    const semVoz = pedeVoz(estadoAtual, o);
    aplicar(aposOpcao(estadoAtual, o));
    if (semVoz) modal = true; // sem voz, não há o que destacar ou omitir: a pessoa escolhe uma
  };
  /** Fecha com `close()` (e não tirando o diálogo do DOM): só assim o navegador devolve o foco a quem abriu. O `onclose` tira o diálogo. */
  const fechar = () => dialogo?.close();
  const escolherVoz = (voz: number) => {
    aplicar(aposEscolherVoz(estadoAtual, voz));
    fechar();
  };
  /** Setas só movem a seleção entre os rádios (e disparam `click` sem ponteiro, `detail` 0): aplicar e fechar é só do toque (`detail` > 0) e de Espaço ou Enter. */
  const aoClicarNaVoz = (e: MouseEvent, voz: number) => {
    if (e.detail > 0) escolherVoz(voz);
  };
  const aoTecladaNaVoz = (e: KeyboardEvent, voz: number) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    escolherVoz(voz);
  };
  /** Fechou sem escolher voz: o modo que ficou só "preparado" (Destacar ou Omitir marcado, com o som ainda no conjunto) é desfeito, para o seletor não mentir. */
  const aoFecharModal = () => {
    modal = false;
    if (cfg.solo === null && memoria.preparado !== null) aplicar(aposOpcao(estadoAtual, "desligado"));
  };

  const lembrada = $derived(vozLembrada(estadoAtual));
  const nomeLembrada = $derived(lembrada === null ? "" : nomeVoz(hino.vozes[lembrada]?.nome ?? ""));
  const escolhida = $derived(cfg.solo ? nomeVoz(hino.vozes[cfg.solo.voz]?.nome ?? "") : "");
  const estado = $derived(!cfg.solo ? t("solo.estado_conjunto") : t(cfg.solo.modo === "frente" ? "solo.estado_frente" : "solo.estado_sem", { voz: escolhida }));
  const id = (parte: string) => `solo-${parte}-${hino.numero}`;
</script>

<div class="linha">
  <!-- O nome do grupo (que a tela não mostra) é "Só a minha voz"; o estado do solo é anunciado pela região role="status", só para leitor de tela. -->
  <fieldset class="modo" aria-label={t("solo.titulo")}>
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
  <button
    type="button"
    class="botao escolher"
    class:primario={lembrada === null}
    aria-haspopup="dialog"
    aria-label={lembrada === null ? t("solo.escolher") : t("solo.escolher_atual", { voz: nomeLembrada })}
    title={t("solo.titulo")}
    onclick={() => (modal = true)}
  >
    {#if lembrada !== null}<span class="inicial">{inicialDaVoz(nomeLembrada)}</span>{/if}<span class="seta" aria-hidden="true">›</span>
  </button>
</div>
<p class="so-leitor" role="status" data-solo-status>{estado}</p>

{#if modal}
  <dialog bind:this={dialogo} use:abrirModal onclose={aoFecharModal} class="solo-modal caixa-modal" aria-labelledby={id("titulo")}>
    <h2 id={id("titulo")}>{t("solo.titulo")}</h2>
    <p class="ajuda">{t("solo.ajuda")}</p>
    <!-- Botões de rádio de verdade (setas, Tab e leitor de tela): as setas movem a seleção; o toque, o Espaço e o Enter aplicam e fecham, também na voz que já era a escolhida. -->
    <fieldset class="vozes" aria-label={t("player.vozes")}>
      {#each hino.vozes as v, i}
        <label class:ativo={lembrada === i}>
          <input class="radio-oculto" type="radio" name={id("voz")} value={i} checked={lembrada === i} onclick={(e) => aoClicarNaVoz(e, i)} onkeydown={(e) => aoTecladaNaVoz(e, i)} />
          <span>{nomeVoz(v.nome)}</span>
        </label>
      {/each}
    </fieldset>
    <button type="button" class="botao fechar" onclick={fechar}>{t("solo.fechar")}</button>
  </dialog>
{/if}

<style>
  /* Uma linha só: os três botões ocupam o que sobra e o botão da voz fica do lado, com a mesma altura. Em 320 px os três encolhem um pouco (letra e respiro menores), sem rolar para o lado. */
  .linha { display: flex; align-items: stretch; gap: var(--espaco-p); }
  .modo { flex: 1 1 0; min-width: 0; margin: 0; padding: 0; border: 0; }
  .modo :global(.segmentado) { flex-wrap: nowrap; gap: 0.0625rem; padding: 0.125rem; }
  /* Cada botão cresce pelo tamanho do próprio rótulo ("Desactivado" é o mais largo), e não em partes iguais. */
  .modo :global(label) { flex: 1 1 auto; min-width: 0; }
  .modo :global(label > span) { padding: 0 0.15rem; font-size: 0.85rem; overflow-wrap: normal; }
  .escolher { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; gap: 0.25rem; width: auto; min-width: var(--toque-minimo); padding: 0 0.6rem; font-weight: 700; }
  /* A inicial da voz na mesma caixinha das letras S C T B do título do cartão Vozes (VozesLetras.svelte): 1.5rem, cantos de 0.375rem, cheia na cor de acento. */
  .inicial {
    display: inline-flex; align-items: center; justify-content: center; min-width: 1.5rem; height: 1.5rem; box-sizing: border-box;
    font-size: 0.9rem; font-weight: 700; line-height: 1; border-radius: 0.375rem; background: var(--acento); color: var(--acento-texto);
  }
  .seta { font-size: 1.4rem; line-height: 1; }

  .solo-modal h2 { margin: 0 0 0.5rem; font-size: 1.1rem; }
  .ajuda { margin: 0 0 0.8rem; color: var(--suave); }
  .vozes { display: grid; gap: var(--espaco-p); margin: 0 0 0.8rem; padding: 0; border: 0; min-width: 0; }
  .vozes label { position: relative; }
  .vozes span { display: flex; align-items: center; justify-content: center; min-height: var(--toque-minimo); box-sizing: border-box; padding: 0 0.6rem; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); font-weight: 600; }
  /* A voz escolhida: preenchida e com anel (o contorno muda, não só a cor). 0.125rem (2 px). */
  .vozes .ativo span { background: var(--acento); color: var(--acento-texto); box-shadow: 0 0 0 0.125rem var(--ouro-linha); }
  .vozes input:focus-visible + span { outline: var(--anel-foco); outline-offset: 0.0625rem; }
  .fechar { min-height: var(--toque-minimo); }
</style>
