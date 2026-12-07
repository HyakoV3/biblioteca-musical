<script lang="ts">
  import Aviso from "./Aviso.svelte";
  import ControleDeTamanho from "./ControleDeTamanho.svelte";
  import Estado from "./Estado.svelte";
  import Icone from "./Icone.svelte";
  import { propsControleTamanho, rotulosControleTamanho } from "./controleTamanho";
  import { i18n } from "./i18n/index.svelte";
  import type { Aceso } from "./karaoke";
  import { ESCALAS_LETRA, PASSO_PADRAO, escalaDoPasso, limitarPasso, type Alinhamento } from "./leitura";
  import type { estrofes } from "./letra";
  import { lerLeitura, salvarLeitura } from "./preferencias";

  // O painel da aba Letra: a barra de tamanho e alinhamento (I-04, lembrados no aparelho e iguais em todos os hinos) e as estrofes, com a da vez
  // (karaokê) acesa. `aceso` e o resto do karaokê ficam na página.
  let { partes, idioma, aceso, temAudio }: { partes: ReturnType<typeof estrofes>; idioma: string | undefined; aceso: Aceso | null; temAudio: boolean } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  const leituraSalva = lerLeitura();
  let passoLetra = $state(leituraSalva.passo);
  let alinhamento = $state<Alinhamento>(leituraSalva.alinhamento);
  const escalaLetra = $derived(escalaDoPasso(passoLetra));

  function tamanhoLetra(acao: "menos" | "padrao" | "mais") {
    passoLetra = acao === "padrao" ? PASSO_PADRAO : limitarPasso(passoLetra + (acao === "mais" ? 1 : -1));
    salvarLeitura({ passo: passoLetra, alinhamento });
  }
  function alinharLetra(a: Alinhamento) {
    alinhamento = a;
    salvarLeitura({ passo: passoLetra, alinhamento });
  }
</script>

{#if !temAudio}
  <Aviso tipo="info">{t("hino.sem_audio")}</Aviso>
{/if}
{#if partes.length > 0}
  <div class="barra-letra" role="group" aria-label={t("letra.aparencia")}>
    <ControleDeTamanho
      rotulos={rotulosControleTamanho(t, { chaves: { grupo: "letra.tamanho", diminuir: "letra.diminuir", restaurar: "letra.restaurar", aumentar: "letra.aumentar" }, escalaNormal: ESCALAS_LETRA[PASSO_PADRAO] })}
      {...propsControleTamanho({ passo: passoLetra, passos: ESCALAS_LETRA.length, padrao: PASSO_PADRAO, aoMudar: tamanhoLetra })}
    />
    <div class="grupo" role="group" aria-label={t("letra.alinhamento")}>
      <button class="botao-barra" aria-label={t("letra.alinhar_esquerda")} aria-pressed={alinhamento === "esquerda"} onclick={() => alinharLetra("esquerda")}>
        <Icone nome="alinhar_esquerda" tamanho={24} />
      </button>
      <button class="botao-barra" aria-label={t("letra.alinhar_centro")} aria-pressed={alinhamento === "centro"} onclick={() => alinharLetra("centro")}>
        <Icone nome="centralizar" tamanho={24} />
      </button>
      <button class="botao-barra" aria-label={t("letra.alinhar_direita")} aria-pressed={alinhamento === "direita"} onclick={() => alinharLetra("direita")}>
        <Icone nome="alinhar_direita" tamanho={24} />
      </button>
    </div>
  </div>
{/if}
<div lang={idioma} class={`letra alinha-${alinhamento}`} style:--escala-letra={escalaLetra}>
  {#each partes as e}
    <div class="estrofe" class:da-vez={aceso !== null && aceso.estrofe === e.numero} class:coro-final={e.coro || e.final}>
      {#if e.coro}<h2 lang={i18n.idioma}>{t("hino.coro")}</h2>{:else if e.final}<h2 lang={i18n.idioma}>{t("hino.final")}</h2>{:else if e.numero !== null}<h2 lang={i18n.idioma}>{t("hino.estrofe", { n: e.numero })}</h2>{/if}
      {#each e.linhas as linha, i}
        {@const acesa = aceso !== null && aceso.estrofe === e.numero && aceso.linha === i}
        <p id={`linha-${e.numero}-${i}`} class:acesa>
          {#if acesa && aceso}{linha.slice(0, aceso.de)}<span class="trecho">{linha.slice(aceso.de, aceso.ate)}</span>{linha.slice(aceso.ate)}{:else}{linha}{/if}
        </p>
      {/each}
    </div>
  {:else}
    <Estado tipo="vazio" texto={t("hino.sem_letra")} />
  {/each}
</div>

<style>
  /* A estrofe que soa leva uma barra dourada na borda (o recuo negativo mantém o texto no mesmo lugar). */
  .estrofe { margin-bottom: 1.4rem; margin-left: -1rem; padding-left: calc(1rem - 0.25rem); border-left: 0.25rem solid transparent; }
  .estrofe.da-vez { border-left-color: var(--ouro-linha); }
  /* O coro e o final em negrito, como no hinário impresso (I-33). O negrito já vale antes de acender, então o destaque da sílaba não muda a largura do texto. */
  .estrofe.coro-final p { font-weight: 700; }
  /* Tocando o karaokê, as outras linhas da estrofe esmaecem; a linha atual fica normal e o trecho que soa, em
     destaque dourado com sublinhado (sem mudar o tamanho do texto, para nada "pular"). */
  .estrofe.da-vez p:not(.acesa) { color: var(--suave); }
  .trecho {
    background: var(--ouro); color: var(--ouro-sobre); border-radius: 0.25rem; box-shadow: 0 0 0 0.125rem var(--ouro);
    text-decoration: underline; text-decoration-thickness: 0.125rem; text-underline-offset: 0.1875rem;
  }
  .estrofe h2 { margin: 0 0 0.3rem; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--suave); }
  /* O tamanho multiplica o de base (em rem, que já segue a fonte do sistema), e não o substitui. */
  .estrofe p { margin: 0; font-size: calc(1.15rem * var(--escala-letra, 1)); line-height: 1.7; overflow-wrap: anywhere; }
  .alinha-direita { text-align: right; }
  .alinha-centro { text-align: center; }

  /* Barra de tamanho e alinhamento da letra (os botões são o `.botao-barra` global). */
  .barra-letra { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--espaco); margin: 0 0 1.2rem; }
  .barra-letra .grupo { display: flex; gap: 0.2rem; }
</style>
