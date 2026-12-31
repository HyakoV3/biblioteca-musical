<script lang="ts">
  import { tick } from "svelte";
  import Abas from "#lib/Abas.svelte";
  import Afinador from "#lib/Afinador.svelte";
  import Gravador from "#lib/Gravador.svelte";
  import Metronomo from "#lib/PainelMetronomo.svelte";
  import Aviso from "#lib/Aviso.svelte";
  import AvisoGravando from "#lib/AvisoGravando.svelte";
  import PrimeiroUso from "#lib/PrimeiroUso.svelte";
  import Barra from "#lib/Barra.svelte";
  import { biblioteca } from "#lib/biblioteca.svelte";
  import { reproducao } from "#lib/reproducao.svelte";
  import { nomeDaTonalidade } from "#lib/notacao";
  import { notacao } from "#lib/notacao.svelte";
  import Icone from "#lib/Icone.svelte";
  import Estado from "#lib/Estado.svelte";
  import { traduzirErro } from "#lib/erros";
  import { i18n } from "#lib/i18n/index.svelte"; import { tituloDoHino } from "#lib/titulo";
  import { zerosAEsquerda } from "#lib/numero";
  import { tituloComNumero } from "#lib/numeroNaTela";
    import { pacotesExtras } from "#lib/hinario/extras.svelte";
  import { buscar, indiceDe, type Destaque } from "#lib/busca-hinos";
  import type { Hino } from "#lib/biblioteca.svelte";
  import ColecaoDaLista from "#lib/ColecaoDaLista.svelte";
  import { colecoesAbertas } from "#lib/colecoesAbertas.svelte";
  import { colecoesDe, nomeDaColecao, numeroVisivel } from "#lib/hinario/colecoes";
  import { comAcordeao } from "#lib/hinario/colecoes-modelo";
  import { afterNavigate, goto } from "$app/navigation";
  import { emCurso } from "#lib/gravacaoEmCurso.svelte";
  import { inicio, type AbaInicio } from "#lib/inicio.svelte";
  import { rolarPeloApp } from "#lib/trocaRapida";
  import { ultimoHino } from "#lib/ultimoHino.svelte";

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  /** O índice oferece algum pacote extra ainda não instalado: o aviso do pacote de exemplo cita também os extras (sem índice ou sem `pacotes[]`, fica o aviso de sempre). */
  const ofereceExtras = $derived(pacotesExtras.lista.some((p) => p.oferecido && !p.instalado));

  // As abas da tela inicial (I-28): a lista de hinos e as ferramentas. A rolagem é da página (não de um contêiner): ao trocar de aba, ela guarda a
  // posição da que sai e restaura a da que entra, senão a aba curta cortaria a rolagem da lista longa.
  const ABAS: AbaInicio[] = ["hinos", "afinador", "gravador", "metronomo"];
  const ROTULOS = { hinos: "inicio.aba_hinos", afinador: "inicio.aba_afinador", gravador: "inicio.aba_gravador", metronomo: "inicio.aba_metronomo" } as const;
  async function trocarAba(id: string) {
    const nova = id as AbaInicio;
    if (nova === inicio.aba) return;
    inicio.rolagem[inicio.aba] = window.scrollY;
    inicio.aba = nova;
    await tick();
    rolarPeloApp(inicio.rolagem[nova]);
    medirContinuar(); // a rolagem da aba que entra já foi restaurada
  }

  // As coleções (accordion) valem sem busca; com busca a lista é uma só, com os resultados (a busca olha todas as coleções).
  const colecoes = $derived(biblioteca.pacote ? colecoesDe(i18n.idioma) : []);
  const abertas = $derived(colecoes.map((c) => colecoesAbertas.esta(c.id, c.abertaPorPadrao)).join());
  const acordeao = $derived(comAcordeao(colecoes));
  const emBusca = $derived(biblioteca.busca.trim() !== "");
  // A busca (I-37, motor em `busca-hinos.ts`): número (o exato primeiro e fixo, depois os que começam pelos mesmos dígitos), tom, e texto em título, autoria e letra.
  // O que se busca é o que a lista mostra: os hinos das coleções (os Exemplos somem quando há um pacote importado). O texto procura em todas; o número, só nas numeradas.
  const indice = $derived(biblioteca.pacote ? indiceDe(colecoes.flatMap((c) => c.hinos)) : null);
  const colecaoDe = $derived(/* o nome da coleção de cada hino, para rotular o resultado da busca */ new Map(colecoes.flatMap((c) => c.hinos.map((h) => [h.numero, nomeDaColecao(c, t)] as const))));
  /** A consulta para a qual "e mais N" foi tocado: mostra todos os hinos que começam pelos dígitos digitados. Mudou a consulta, deixa de valer (voltar a ela reexpande). Derivado, e não resetado num `$effect`, para não calcular a lista inteira uma vez à toa a cada tecla. */
  let expandidoPara = $state<string | null>(null);
  const expandir = $derived(expandidoPara === biblioteca.busca);
  let listaEl = $state<HTMLElement>();
  const busca = $derived(indice ? buscar(indice, biblioteca.busca, { expandirPrefixo: expandir, numerado: numeroVisivel }) : null);
  const resultados = $derived(busca?.resultados ?? []);

  /** Enter num número abre o hino exato (o caminho rápido de quem já sabe o número); se o número não existe, não faz nada. */
  function aoTeclar(e: KeyboardEvent) {
    // `isComposing` e o código 229: o Enter que só confirma a composição de um teclado de entrada (IME) não deve abrir o hino
    if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229 && busca?.exato) {
      e.preventDefault();
      void goto(`/hino/${busca.exato.numero}`);
    }
  }

  /** O "e mais N" tocado: mostra todos e leva o foco ao primeiro hino que acabou de aparecer (o botão some, e o foco iria para o corpo da página). */
  async function mostrarTodos() {
    const jaMostrados = resultados.length;
    expandidoPara = biblioteca.busca;
    await tick();
    listaEl?.querySelectorAll<HTMLElement>("li > a")[jaMostrados]?.focus();
  }

  // Quantos hinos casaram, para o leitor de tela: só depois de uma pausa na digitação (anunciar a cada tecla atropelaria a fala). Conta também os que ficaram
  // atrás do "e mais N" e limpa antes de preencher, senão duas consultas com a mesma contagem ("12" e "13") não seriam anunciadas de novo.
  let anuncio = $state("");
  $effect(() => {
    const n = resultados.length + (busca?.maisNumeros ?? 0);
    const consulta = biblioteca.busca.trim();
    anuncio = "";
    if (!consulta) return;
    const espera = setTimeout(() => (anuncio = n === 0 ? t("busca.nenhum") : i18n.tn("plural.hinos", n)), 600);
    return () => clearTimeout(espera);
  });

  // O último hino aberto (I-17), só se o hinário instalado o tem: marca a linha na lista e dá o atalho "Continuar de onde parou".
  const ultimo = $derived(ultimoHino.numero === null ? undefined : biblioteca.hino(ultimoHino.numero));

  // O atalho só aparece quando o último hino NÃO está à vista na tela: se a linha dele já está ali (com o anel dourado), o atalho só repetiria e empurraria a lista. A conferência é feita ao abrir a lista, ao
  // voltar de um hino (depois de a rolagem ser restaurada), ao trocar de aba e quando muda o último hino ou o resultado, e NÃO a cada rolagem: um atalho que pisca enquanto se rola desloca a lista sob o dedo.
  // "À vista" é a faixa entre o fim do cabeçalho e o começo do miniplayer e das abas de baixo; sem o atalho a lista fica mais acima, então o que está à vista aqui continua à vista depois.
  let mostrarContinuar = $state(false);
  function medirContinuar() {
    if (!ultimo || biblioteca.busca) {
      mostrarContinuar = false; // com busca o atalho nem é exibido; zerar aqui evita que ele reapareça com o valor velho ao limpar a busca
      return;
    }
    if (inicio.aba !== "hinos") return; // o painel está oculto (display: none) e não há o que medir; mede de novo ao voltar para a aba
    const linha = listaEl?.querySelector<HTMLElement>("li > a.ultimo");
    if (!linha) {
      mostrarContinuar = true;
      return;
    }
    const css = getComputedStyle(document.documentElement);
    const embaixo = (parseFloat(css.getPropertyValue("--altura-navegacao")) || 0) + (parseFloat(css.getPropertyValue("--altura-miniplayer")) || 0);
    // A busca fixa fica logo abaixo da barra: o que passa por baixo dela também conta como fora da tela.
    const topo = (buscaEl ?? document.querySelector("header.barra"))?.getBoundingClientRect().bottom ?? 0;
    const r = linha.getBoundingClientRect();
    mostrarContinuar = r.top < topo || r.bottom > window.innerHeight - embaixo;
  }
  // A busca fica fixa no topo da lista (os hinos passam por baixo dela): `top` = altura da barra, que também é fixa e muda com a fonte do sistema e com a área do recorte da tela.
  let buscaEl: HTMLElement | undefined = $state();
  $effect(() => {
    const barra = document.querySelector("header.barra");
    const alvo = buscaEl;
    if (!barra || !alvo) return;
    // A altura vem fracionada (`getBoundingClientRect`, não o `offsetHeight` arredondado) e a busca sobe 1 px por baixo da barra (que tem `z-index` maior): sem isso sobrava uma fresta de 1 px entre as duas, por onde o texto dos hinos aparecia.
    const medir = () => alvo.style.setProperty("top", `${Math.max(0, barra.getBoundingClientRect().height - 1)}px`);
    medir();
    if (typeof ResizeObserver === "undefined") return;
    const olho = new ResizeObserver(medir);
    olho.observe(barra);
    return () => olho.disconnect();
  });
  $effect(() => {
    void resultados;
    void ultimo;
    void inicio.aba;
    void biblioteca.busca;
    void abertas;
    void tick().then(medirContinuar);
  });
  // Ao voltar de um hino, o SvelteKit restaura a rolagem DEPOIS de montar a página: só então a posição da linha vale.
  afterNavigate(() => {
    void tick().then(() => requestAnimationFrame(medirContinuar));
  });

</script>

{#snippet item(h: Hino, d: Destaque | null)}
          {@const colecao = emBusca && acordeao ? colecaoDe.get(h.numero) : undefined}
  {@const estado = reproducao.atual?.numero === h.numero ? reproducao.estado : "parado"}
  <li>
    <a href={`/hino/${h.numero}`} class:tocando={estado === "tocando"} class:pausado={estado === "pausado"} class:ultimo={ultimo?.numero === h.numero} aria-current={ultimo?.numero === h.numero ? "true" : undefined}>
      {#if numeroVisivel(h.numero)}<span class="num"><span aria-hidden="true" class="zeros">{zerosAEsquerda(h.numero)}</span>{h.numero}</span>{/if}
      <span class="titulo">
        <span>{tituloDoHino(h, i18n.idioma)}</span>
        {#if h.autoria}
          <span class="autoria">{#if d?.onde === "autoria"}{d.antes}<mark>{d.achado}</mark>{d.depois}{:else}{h.autoria}{/if}</span>
        {/if}
        {#if colecao}<span class="pacote-rotulo">{colecao}</span>{/if}
        {#if d?.onde === "letra"}<span class="trecho-letra">{d.antes}<mark>{d.achado}</mark>{d.depois}</span>{/if}
      </span>
      {#if estado !== "parado"}
        <!-- O hino que está tocando (ou pausado) leva a borda de destaque E um ícone (não só a cor); o leitor de tela ouve o estado. -->
        <span class="estado"><Icone nome={estado === "tocando" ? "som" : "pause"} tamanho={18} /><span class="so-leitor">{t(estado === "tocando" ? "biblioteca.tocando" : "biblioteca.pausado")}</span></span>
      {/if}
      {#if ultimo?.numero === h.numero && estado === "parado"}<span class="so-leitor">{t("biblioteca.ultimo")}</span>{/if}
      {#if h.tonalidade}<small>{nomeDaTonalidade(h.tonalidade, { idioma: i18n.idioma, notacao: notacao.atual })}</small>{/if}
    </a>
  </li>
{/snippet}

<!-- O título do documento é o que leitores de tela anunciam a cada troca de tela. -->
<svelte:head><title>{t("biblioteca.titulo")} · Biblioteca Musical</title></svelte:head>

<Barra titulo={t("app.nome_curto")} logo="/favicon.png">
  {#snippet acao()}
    <!-- Botão só de ícone (engrenagem); o nome "Ajustes" vai no rótulo de acessibilidade e na dica. -->
    <a class="botao botao-icone" href="/ajustes" aria-label={t("nav.ajustes")} title={t("nav.ajustes")}>
      <Icone nome="ajustes" tamanho={26} />
    </a>
  {/snippet}
</Barra>

<PrimeiroUso />

<main class="coluna conteudo">
  <!-- A gravação segue em outra aba (gravar com o metrônomo no fone): o aviso fica à vista fora da aba Gravador, com o Parar. O tempo é só visual; o leitor de tela
       ouve apenas que há uma gravação em curso (nada de anunciar segundo a segundo). -->
  {#if emCurso.perdida}
    <Aviso tipo="erro"><span id="gravacao-perdida">{t(emCurso.perdida === "incerta" ? "gravador.perdida_incerta" : "gravador.perdida")}</span></Aviso>
    <button class="botao" onclick={() => (emCurso.perdida = null)}>{t("gravador.fechar_aviso")}</button>
  {/if}
  <AvisoGravando oculto={inicio.aba === "gravador"} />
  <!-- Os dois painéis ficam montados (só um visível): a busca e a rolagem da lista não se perdem ao trocar de aba. A aba Afinador não depende
       do hinário carregado. -->
  <div role="tabpanel" id="painel-hinos" aria-labelledby="aba-hinos" hidden={inicio.aba !== "hinos"}>
  {#if biblioteca.erro}
    <Aviso tipo="erro">{t("erro.carregar", { erro: traduzirErro(biblioteca.erro, t) })}</Aviso>
    <button class="botao" onclick={() => biblioteca.carregar()}>{t("erro.tentar")}</button>
  {:else if !biblioteca.pacote}
    <Estado tipo="carregando" texto={t("carregando")} />
  {:else}
    <div class="busca" bind:this={buscaEl}>
      <input
        type="search"
        inputmode="search"
        enterkeyhint="search"
        placeholder={t("lista.buscar")}
        aria-label={t("lista.buscar_aria")}
        bind:value={biblioteca.busca}
        onkeydown={aoTeclar}
      />
      {#if biblioteca.busca}
        <button class="limpar" aria-label={t("biblioteca.limpar_busca")} onclick={() => (biblioteca.busca = "")}>✕</button>
      {/if}
    </div>

    {#if ultimo && mostrarContinuar && !biblioteca.busca}
      <a class="continuar" href={`/hino/${ultimo.numero}`}>
        <span class="continuar-rotulo">{t("biblioteca.continuar")}</span>
        <span class="continuar-hino">{tituloComNumero(ultimo.numero, tituloDoHino(ultimo, i18n.idioma))}</span>
      </a>
    {/if}

    <!-- Só para o leitor de tela: quantos hinos casaram, depois de uma pausa na digitação. -->
    <p class="so-leitor" role="status" aria-live="polite">{anuncio}</p>

    {#if emBusca ? resultados.length : colecoes.length}
      <div class="lista" bind:this={listaEl}>
        {#if emBusca}
          <ul>
            {#each resultados as r (r.item.numero)}
              {@render item(r.item, r.destaque)}
            {/each}
          </ul>
        {:else if !acordeao}
          <!-- Uma coleção só: a lista direta, sem cabeçalho (o accordion só aparece com duas ou mais). -->
          <ul>
            {#each colecoes[0].hinos as h (h.numero)}
              {@render item(h, null)}
            {/each}
          </ul>
        {:else}
          {#each colecoes as c (c.id)}
            <ColecaoDaLista
              id={c.id}
              nome={nomeDaColecao(c, t)}
              contagem={i18n.tn("plural.hinos", c.hinos.length)}
              aberta={colecoesAbertas.esta(c.id, c.abertaPorPadrao)}
              aoAlternar={(aberta) => colecoesAbertas.definir(c.id, aberta)}
            >
              <ul>
                {#each c.hinos as h (h.numero)}
                  {@render item(h, null)}
                {/each}
              </ul>
            </ColecaoDaLista>
          {/each}
        {/if}
      </div>
      {#if busca && busca.maisNumeros > 0}
        <button class="botao mais" onclick={mostrarTodos}>{t("busca.mais", { n: busca.maisNumeros })}</button>
      {/if}
    {:else}
      <Estado tipo="vazio" texto={t("biblioteca.sem_resultado", { termo: biblioteca.busca })}>
        {#snippet acao()}
          <button class="botao" onclick={() => (biblioteca.busca = "")}>{t("biblioteca.limpar_busca")}</button>
        {/snippet}
      </Estado>
    {/if}

    <p class="fonte meta">
      {#if biblioteca.pacote.exemplo}
        {t(ofereceExtras ? "biblioteca.aviso_exemplo_extras" : "biblioteca.aviso_exemplo")} <a href="/ajustes">{t("nav.ajustes")}</a>
      {:else if acordeao}
        <!-- O accordion só existe com duas ou mais coleções (pacotes extras instalados): a fonte são todas elas, então só o total (cada cartão já traz o nome e a contagem da sua). -->
        {t("biblioteca.fontes", { n: colecoes.length, total: i18n.tn("plural.hinos", colecoes.reduce((soma, c) => soma + c.hinos.length, 0)) })}
      {:else}
        {t("biblioteca.fonte", {
          nome: biblioteca.pacote.hinario.hinario.nome,
          total: i18n.tn("plural.hinos", biblioteca.pacote.hinario.hinos.length),
        })}
      {/if}
    </p>
  {/if}
  </div>
  <div role="tabpanel" id="painel-afinador" aria-labelledby="aba-afinador" hidden={inicio.aba !== "afinador"}>
    <Afinador ativa={inicio.aba === "afinador"} />
  </div>
  <div role="tabpanel" id="painel-gravador" aria-labelledby="aba-gravador" hidden={inicio.aba !== "gravador"}>
    <Gravador ativa={inicio.aba === "gravador"} />
  </div>
  <div role="tabpanel" id="painel-metronomo" aria-labelledby="aba-metronomo" hidden={inicio.aba !== "metronomo"}>
    <Metronomo ativa={inicio.aba === "metronomo"} />
  </div>
</main>

<!-- As abas ficam embaixo (ao alcance do polegar); com o celular deitado, numa barra lateral à esquerda. -->
<Abas
  abas={ABAS.map((id) => ({ id, rotulo: t(ROTULOS[id]) }))}
  selecionada={inicio.aba}
  aoSelecionar={trocarAba}
  rotulo={t("inicio.abas")}
/>

<style>
  /* Fixa abaixo da barra (o `top` vem do script, que mede a barra): a lista rola por baixo. Fundo opaco e um respiro de 0.4rem em cima e embaixo; o z-index fica abaixo da barra (10). */
  .busca { position: sticky; top: 0; z-index: 5; background: var(--fundo); padding: 0.4rem 0; margin-bottom: 0.4rem; }
  input[type="search"] {
    width: 100%; box-sizing: border-box; min-height: var(--toque); padding: 0.7rem 3rem 0.7rem 0.9rem;
    font-size: 1rem; color: var(--texto); background: var(--superficie);
    border: var(--borda-padrao); border-radius: var(--raio);
    -webkit-appearance: none; appearance: none;
  }
  input[type="search"]::placeholder { color: var(--suave); opacity: 1; }
  input[type="search"]::-webkit-search-cancel-button { display: none; }
  .limpar {
    position: absolute; right: 0; top: 0; width: 3rem; height: 3rem; font-size: 1.1rem;
    background: transparent; border: 0; color: var(--suave); cursor: pointer;
  }
  ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.4rem; }
  /* A lista tem os 480 hinos e é remontada a cada volta de um hino: o navegador pula o layout e a pintura das linhas fora da tela. O tamanho de reserva é o da linha (a altura mínima de toque) e `auto` lembra a medida real depois da 1ª vez, para a barra de rolagem não pular. As linhas seguem na árvore de acessibilidade e focáveis. */
  /* `content-visibility: auto` põe contenção de pintura no `li`, que CORTA o que passa da caixa dele: o anel dourado do último hino (0.125rem, 2 px), o fio do que toca (0.0625rem, 1 px) e, sobretudo, o ANEL DE FOCO do teclado (`outline` de 0.1875rem, 3 px, a 0.125rem, 2 px, do `a`, e 0.25rem, 4 px, no alto contraste: até 0.375rem, 6 px, por fora) ficavam cortados. O `padding` de 0.375rem (6 px) dá a folga do maior deles (e é menor que o `gap` de 0.4rem, 6,4 px, então não cobre o link vizinho); a margem negativa devolve o espaço, então a linha não muda de lugar nem de tamanho. */
  li { content-visibility: auto; contain-intrinsic-block-size: auto var(--toque-grande); padding: 0.375rem; margin: -0.375rem; }
  li > a {
    min-height: var(--toque-grande); box-sizing: border-box; display: flex; align-items: center; gap: 0.8rem;
    padding: 0.5rem 0.9rem; text-decoration: none; color: var(--texto);
    background: var(--superficie); border: var(--borda-padrao); border-radius: var(--raio);
  }
  /* O hino que toca: borda na cor de destaque (um fio a mais por fora, sem mexer no tamanho da caixa) e o ícone de som; pausado, a borda fica mais fraca e o ícone é o de pausa. */
  li > a.tocando { border-color: var(--acento); box-shadow: 0 0 0 0.0625rem var(--acento); }
  li > a.pausado { border-color: color-mix(in srgb, var(--acento) 55%, var(--borda-controle)); }
  /* O último hino aberto: um anel dourado de 0.125rem (2 px) por fora (o formato diz "este", e não só a cor; sem mexer no tamanho da caixa). Vem DEPOIS das regras de tocando e pausado (mesma especificidade); por isso as duas combinações `.ultimo.tocando` e `.ultimo.pausado` repetem a cor delas, que manda quando o hino soa ou está pausado. */
  li > a.ultimo { border-color: var(--ouro-linha); box-shadow: 0 0 0 0.125rem var(--ouro-linha); }
  li > a.ultimo.tocando { border-color: var(--acento); box-shadow: 0 0 0 0.125rem var(--acento); }
  li > a.ultimo.pausado { border-color: color-mix(in srgb, var(--acento) 55%, var(--borda-controle)); box-shadow: 0 0 0 0.125rem color-mix(in srgb, var(--acento) 55%, var(--borda-controle)); }
  .continuar {
    display: flex; flex-direction: column; gap: 0.1rem; min-height: var(--toque); box-sizing: border-box; padding: 0.5rem 0.9rem; margin-bottom: 0.8rem;
    text-decoration: none; color: var(--texto); background: var(--superficie); border: 0.0625rem solid var(--ouro-linha); border-radius: var(--raio);
  }
  .continuar-rotulo { font-size: 0.85rem; color: var(--suave); }
  .continuar-hino { font-weight: 700; overflow-wrap: anywhere; }
  .estado { flex: none; display: inline-flex; color: var(--acento); }
  /* Três dígitos com zeros à esquerda e algarismos de mesma largura: os números alinham em coluna. */
  .botao-icone { min-width: 3rem; padding: 0; }
  .num { font-weight: 700; min-width: 2.8rem; font-variant-numeric: tabular-nums; }
  .zeros { color: var(--suave); font-weight: 400; }
  .titulo { flex: 1; min-width: 0; overflow-wrap: anywhere; display: flex; flex-direction: column; }
  .autoria { font-size: 0.85rem; color: var(--suave); }
  /* A coleção de onde o resultado da busca vem (só com mais de uma coleção): sem número, o nome é o que distingue um hino de outro com o mesmo título. */
  .pacote-rotulo { font-size: 0.75rem; font-weight: 600; color: var(--suave); }
  /* O trecho do verso em que a busca achou o termo, e o que casou em negrito e sublinhado (o texto da linha é o mesmo para o leitor de tela). */
  .trecho-letra { font-size: 0.85rem; color: var(--suave); font-style: italic; }
  mark { background: transparent; color: var(--texto); font-weight: 700; text-decoration: underline; text-underline-offset: 0.15em; }
  .mais { margin-top: 0.6rem; width: 100%; }
  small { color: var(--suave); }
  .fonte { margin-top: 1.2rem; }
</style>
